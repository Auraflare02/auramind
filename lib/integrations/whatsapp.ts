import crypto from "crypto";
import { getAdminClient } from "@/lib/supabase/admin";
import { AI_CALLING_CONFIG } from "@/lib/subscription/config";
import { getUserSubscription } from "@/lib/subscription/client";
import {
  getSpendingState,
  inMemorySpendingState,
  inMemoryWhatsAppLogs,
  WhatsAppRecord,
} from "@/lib/spending/controls";
import { chatWithAuraMindAI } from "@/lib/gemini";
import {
  findUserByPhoneNumber,
  getUserCommunicationPreferences,
  isQuietHoursActive,
  loadUserActiveGoalContext,
  normalizeE164Phone,
  saveUserCommunicationPreferences,
  toWhatsAppDigits,
} from "./accountability";
import { getAppBaseUrl } from "./bolna";

export interface WhatsAppConfigStatus {
  configured: boolean;
  missing: string[];
  accessToken: string;
  phoneNumberId: string;
  verifyToken: string;
  appSecret: string;
  apiVersion: string;
  defaultTemplateName: string;
  defaultTemplateLang: string;
  templateWithParams: boolean;
  webhookUrl: string;
}

export function getWhatsAppConfig(): WhatsAppConfigStatus {
  const accessToken = (
    process.env.WHATSAPP_ACCESS_TOKEN ||
    process.env.META_WHATSAPP_TOKEN ||
    process.env.META_WA_ACCESS_TOKEN ||
    ""
  ).trim();

  const phoneNumberId = (
    process.env.WHATSAPP_PHONE_NUMBER_ID ||
    process.env.META_PHONE_NUMBER_ID ||
    process.env.META_WA_PHONE_NUMBER_ID ||
    ""
  ).trim();

  const verifyToken = (
    process.env.WHATSAPP_VERIFY_TOKEN ||
    process.env.META_WEBHOOK_VERIFY_TOKEN ||
    process.env.META_VERIFY_TOKEN ||
    "auramind_meta_verify"
  ).trim();

  const appSecret = (process.env.WHATSAPP_APP_SECRET || process.env.META_APP_SECRET || "").trim();
  const apiVersion = (process.env.WHATSAPP_API_VERSION || "v21.0").trim();
  const defaultTemplateName = (process.env.WHATSAPP_TEMPLATE_NAME || "").trim();
  const defaultTemplateLang = (process.env.WHATSAPP_TEMPLATE_LANG || "en").trim();
  const templateWithParams = process.env.WHATSAPP_TEMPLATE_HAS_PARAMS === "true";

  const missing: string[] = [];
  if (!accessToken) missing.push("WHATSAPP_ACCESS_TOKEN");
  if (!phoneNumberId) missing.push("WHATSAPP_PHONE_NUMBER_ID");

  return {
    configured: missing.length === 0,
    missing,
    accessToken,
    phoneNumberId,
    verifyToken,
    appSecret,
    apiVersion,
    defaultTemplateName,
    defaultTemplateLang,
    templateWithParams,
    webhookUrl: `${getAppBaseUrl()}/api/webhooks/whatsapp`,
  };
}

/**
 * Checks whether the 24-hour Meta customer care window is open for a phone number via wa_contacts.
 */
export async function isWhatsApp24hWindowOpen(phone: string): Promise<{
  open: boolean;
  lastUserMessageAt: string | null;
}> {
  const digits = toWhatsAppDigits(phone);
  if (!digits) return { open: false, lastUserMessageAt: null };

  const admin = getAdminClient();
  try {
    const { data } = await admin
      .from("wa_contacts")
      .select("last_user_message_at")
      .in("phone", [digits, `+${digits}`])
      .order("last_user_message_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (data?.last_user_message_at) {
      const elapsedMs = Date.now() - Date.parse(data.last_user_message_at);
      return {
        open: elapsedMs >= 0 && elapsedMs < 24 * 60 * 60 * 1000,
        lastUserMessageAt: data.last_user_message_at,
      };
    }
  } catch {
    // Non-blocking
  }
  return { open: false, lastUserMessageAt: null };
}

export interface SendWhatsAppCheckInParams {
  userId: string;
  phoneOverride?: string;
  customMessage?: string;
  templateNameOverride?: string;
  mode?: "auto" | "text" | "template";
  bypassOptInCheck?: boolean;
  bypassTierCheck?: boolean;
  messageType?: string;
}

export interface SendWhatsAppResult {
  ok: boolean;
  code?:
    | "NOT_CONFIGURED"
    | "BLOCKED_TIER"
    | "BLOCKED_OPT_OUT"
    | "NO_PHONE"
    | "QUIET_HOURS"
    | "BLOCKED_BUDGET"
    | "WINDOW_CLOSED_NO_TEMPLATE"
    | "API_ERROR";
  message: string;
  wamid?: string;
  deliveryMode?: "text" | "template";
}

function buildCheckinText(params: {
  userName: string;
  goalTitle: string;
  currentDay: number;
  pendingTasks: string[];
  language: "hi" | "en";
}): string {
  const topTask = params.pendingTasks[0] || "your scheduled focus block";
  if (params.language === "hi") {
    return (
      `Namaste ${params.userName}! ⚡ AuraMind Check-in (Day ${params.currentDay})\n\n` +
      `🎯 Goal: ${params.goalTitle}\n` +
      `📌 Abhi ka task: ${topTask}\n\n` +
      `Kya aapne yeh block complete kiya? Reply karein:\n` +
      `• "done" (complete)\n` +
      `• "partial" (thoda hua)\n` +
      `• Ya apna update likhein — AI coach turant madad karega.`
    );
  }
  return (
    `Hey ${params.userName}! ⚡ AuraMind Check-in (Day ${params.currentDay})\n\n` +
    `🎯 Goal: ${params.goalTitle}\n` +
    `📌 Next scheduled focus block: ${topTask}\n\n` +
    `How is it going? Reply with "done", "partial", or tell me what's blocking you.`
  );
}

/**
 * Raw low-level sender to Meta WhatsApp Cloud API (`POST /{version}/{phone_number_id}/messages`).
 */
async function postMetaWhatsAppPayload(config: WhatsAppConfigStatus, body: Record<string, any>): Promise<{
  ok: boolean;
  wamid?: string;
  error?: string;
  raw?: any;
}> {
  const endpoint = `https://graph.facebook.com/${config.apiVersion}/${config.phoneNumberId}/messages`;
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const text = await res.text();
  let json: any = {};
  try {
    json = text ? JSON.parse(text) : {};
  } catch {
    json = { raw: text };
  }

  if (!res.ok) {
    const errMsg = json?.error?.message || json?.message || `Meta Graph API HTTP ${res.status}`;
    return { ok: false, error: errMsg, raw: json };
  }

  const wamid = json?.messages?.[0]?.id;
  return { ok: true, wamid, raw: json };
}

/**
 * Sends a Meta WhatsApp check-in message while enforcing plan tier, consent, quiet hours (22:00-08:00), and ₹30K budget guards.
 */
export async function sendWhatsAppCheckIn(params: SendWhatsAppCheckInParams): Promise<SendWhatsAppResult> {
  const config = getWhatsAppConfig();
  if (!config.configured) {
    return {
      ok: false,
      code: "NOT_CONFIGURED",
      message: `Meta WhatsApp Cloud API is not configured on the server. Missing environment variable(s): ${config.missing.join(", ")}.`,
    };
  }

  const spending = await getSpendingState();
  if (spending.emergencyWhatsappKillSwitch) {
    return {
      ok: false,
      code: "BLOCKED_BUDGET",
      message: "WhatsApp messaging is currently paused by the administrator kill switch.",
    };
  }
  if (spending.status === "hard_stop_100") {
    return {
      ok: false,
      code: "BLOCKED_BUDGET",
      message: "Global beta budget ceiling (₹30,000) reached. WhatsApp messages paused.",
    };
  }

  const sub = await getUserSubscription(params.userId);
  if (!params.bypassTierCheck) {
    if (sub.status === "expired") {
      return {
        ok: false,
        code: "BLOCKED_TIER",
        message: "Your 20-day Platinum Beta access has expired. Upgrade to re-enable WhatsApp check-ins.",
      };
    }
    if (!sub.plan.whatsAppCheckins) {
      return {
        ok: false,
        code: "BLOCKED_TIER",
        message: `${sub.plan.name} includes in-app notifications only. Upgrade to Platinum Beta, Platinum, or Diamond for WhatsApp check-ins.`,
      };
    }
  }

  const prefs = await getUserCommunicationPreferences(params.userId);
  if (!params.bypassOptInCheck && !prefs.whatsappOptIn) {
    return {
      ok: false,
      code: "BLOCKED_OPT_OUT",
      message: "WhatsApp check-ins require explicit user opt-in. Enable WhatsApp Check-ins in Account Settings first.",
    };
  }

  const targetPhone = normalizeE164Phone(params.phoneOverride || prefs.phoneNumber);
  if (!targetPhone) {
    return {
      ok: false,
      code: "NO_PHONE",
      message: "No valid WhatsApp phone number saved. Add your number in Account Settings first.",
    };
  }

  const quiet = isQuietHoursActive(prefs.timezone, prefs.quietHoursStart, prefs.quietHoursEnd);
  if (quiet.active) {
    return {
      ok: false,
      code: "QUIET_HOURS",
      message: `Quiet hours active (${quiet.localHHMM} in ${prefs.timezone}). Messages are blocked between ${prefs.quietHoursStart} and ${prefs.quietHoursEnd}.`,
    };
  }

  const admin = getAdminClient();
  const goalCtx = await loadUserActiveGoalContext(params.userId);
  let userName = "there";
  try {
    const { data: prof } = await admin.from("profiles").select("full_name, email").eq("id", params.userId).maybeSingle();
    userName = prof?.full_name?.split(" ")[0] || prof?.email?.split("@")[0] || "there";
  } catch {}

  const waTo = toWhatsAppDigits(targetPhone);
  const windowInfo = await isWhatsApp24hWindowOpen(targetPhone);
  const templateName = (params.templateNameOverride || prefs.whatsappTemplateName || config.defaultTemplateName || "").trim();

  const messageText =
    params.customMessage?.trim() ||
    buildCheckinText({
      userName,
      goalTitle: goalCtx.goalTitle,
      currentDay: goalCtx.currentDay,
      pendingTasks: goalCtx.pendingTasks,
      language: prefs.preferredLanguage,
    });

  let deliveryMode: "text" | "template" = "text";
  if (params.mode === "template") {
    deliveryMode = "template";
  } else if (params.mode === "text") {
    deliveryMode = "text";
  } else {
    // Auto mode: use rich free-form text if 24h Meta session window is open, otherwise use approved template if set
    deliveryMode = windowInfo.open || !templateName ? "text" : "template";
  }

  if (deliveryMode === "template" && !templateName) {
    return {
      ok: false,
      code: "WINDOW_CLOSED_NO_TEMPLATE",
      message: "Meta requires an approved template outside the 24-hour user reply window, and no WHATSAPP_TEMPLATE_NAME is configured.",
    };
  }

  let payload: Record<string, any>;
  if (deliveryMode === "template") {
    const templateObj: Record<string, any> = {
      name: templateName,
      language: { code: config.defaultTemplateLang || "en_US" },
    };
    if (config.templateWithParams) {
      templateObj.components = [
        {
          type: "body",
          parameters: [
            { type: "text", text: userName },
            { type: "text", text: goalCtx.goalTitle.slice(0, 60) },
            { type: "text", text: (goalCtx.pendingTasks[0] || "Daily focus block").slice(0, 60) },
          ],
        },
      ];
    }
    payload = {
      messaging_product: "whatsapp",
      to: waTo,
      type: "template",
      template: templateObj,
    };
  } else {
    payload = {
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: waTo,
      type: "text",
      text: {
        preview_url: false,
        body: messageText,
      },
    };
  }

  const sendResult = await postMetaWhatsAppPayload(config, payload);

  // If auto mode tried free-form text outside 24h window and Meta returned 131047 / re-engagement error while template exists, retry with template!
  if (!sendResult.ok && params.mode !== "text" && deliveryMode === "text" && templateName) {
    deliveryMode = "template";
    const retryPayload = {
      messaging_product: "whatsapp",
      to: waTo,
      type: "template",
      template: {
        name: templateName,
        language: { code: config.defaultTemplateLang || "en_US" },
      },
    };
    const retryRes = await postMetaWhatsAppPayload(config, retryPayload);
    if (retryRes.ok) {
      return await finalizeSuccessfulWhatsAppLog({
        userId: params.userId,
        tier: sub.tier,
        waTo,
        userName,
        goalCtx,
        wamid: retryRes.wamid,
        content: `[Template: ${templateName}] ${messageText}`,
        messageType: params.messageType || "checkin_template",
        deliveryMode: "template",
      });
    }
  }

  if (!sendResult.ok) {
    const isWindowErr = String(sendResult.error || "").includes("131047") || String(sendResult.error || "").toLowerCase().includes("24 hour");
    return {
      ok: false,
      code: isWindowErr ? "WINDOW_CLOSED_NO_TEMPLATE" : "API_ERROR",
      message: isWindowErr
        ? "Meta 24-hour session window is closed for this number. Send 'Hi' once from your WhatsApp to AuraMind's WhatsApp Business number (or configure WHATSAPP_TEMPLATE_NAME)."
        : `Meta WhatsApp API error: ${sendResult.error}`,
    };
  }

  return await finalizeSuccessfulWhatsAppLog({
    userId: params.userId,
    tier: sub.tier,
    waTo,
    userName,
    goalCtx,
    wamid: sendResult.wamid,
    content: deliveryMode === "template" ? `[Template: ${templateName}] ${messageText}` : messageText,
    messageType: params.messageType || "checkin_prompt",
    deliveryMode,
  });
}

async function finalizeSuccessfulWhatsAppLog(params: {
  userId: string;
  tier: string;
  waTo: string;
  userName: string;
  goalCtx: { requestId?: string; goalTitle: string };
  wamid?: string;
  content: string;
  messageType: string;
  deliveryMode: "text" | "template";
}): Promise<SendWhatsAppResult> {
  const admin = getAdminClient();
  const nowIso = new Date().toISOString();
  const cost = AI_CALLING_CONFIG.costPerWhatsappMsgInr;
  const logId = `wa_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

  const memRec: WhatsAppRecord = {
    id: logId,
    userId: params.userId,
    tier: params.tier,
    messageType: params.messageType,
    costInr: cost,
    status: "delivered",
    createdAt: nowIso,
  };
  inMemoryWhatsAppLogs.unshift(memRec);
  inMemorySpendingState.totalWhatsappCost += cost;

  // 1. Update existing wa_contacts & wa_messages tables
  try {
    await admin.from("wa_contacts").upsert(
      {
        phone: params.waTo,
        name: params.userName,
        goal: params.goalCtx.goalTitle,
      },
      { onConflict: "phone" }
    );

    await admin.from("wa_messages").insert({
      wamid: params.wamid || null,
      phone: params.waTo,
      role: "assistant",
      content: params.content,
      created_at: nowIso,
    });
  } catch (err) {
    console.warn("[whatsapp] wa_contacts/wa_messages sync notice:", err);
  }

  // 2. Log into whatsapp_logs & update spending / beta usage
  try {
    await admin.from("whatsapp_logs").insert({
      id: logId,
      user_id: params.userId,
      goal_request_id: params.goalCtx.requestId || null,
      external_message_id: params.wamid || null,
      recipient_phone: `+${params.waTo}`,
      tier: params.tier,
      message_type: params.messageType,
      delivery_status: "sent",
      cost_inr: cost,
      status: "delivered",
      created_at: nowIso,
      updated_at: nowIso,
    });

    const currentSpending = await getSpendingState();
    await admin.from("system_spending_state").upsert({
      id: "global_beta",
      total_whatsapp_cost: Math.round((currentSpending.totalWhatsappCost + cost) * 100) / 100,
      updated_at: nowIso,
    });

    if (params.tier === "beta" || params.tier === "platinum_beta") {
      const { data: pb } = await admin
        .from("platinum_beta_access")
        .select("whatsapp_messages_sent")
        .eq("user_id", params.userId)
        .maybeSingle();
      if (pb) {
        await admin
          .from("platinum_beta_access")
          .update({
            whatsapp_messages_sent: (pb.whatsapp_messages_sent || 0) + 1,
            updated_at: nowIso,
          })
          .eq("user_id", params.userId);
      }
    }
  } catch (err) {
    console.warn("[whatsapp] DB log notice:", err);
  }

  try {
    await saveUserCommunicationPreferences(params.userId, { lastCheckinSentAt: nowIso });
  } catch {}

  return {
    ok: true,
    message: `WhatsApp ${params.deliveryMode} check-in sent to +${params.waTo}.`,
    wamid: params.wamid,
    deliveryMode: params.deliveryMode,
  };
}

/**
 * Verifies Meta X-Hub-Signature-256 header when WHATSAPP_APP_SECRET is configured.
 */
export function verifyMetaSignature(rawBody: string, signatureHeader: string | null): boolean {
  const { appSecret } = getWhatsAppConfig();
  if (!appSecret) return true; // Optional if user has not set app secret
  if (!signatureHeader || !signatureHeader.startsWith("sha256=")) return false;

  const expected = crypto.createHmac("sha256", appSecret).update(rawBody).digest("hex");
  const received = signatureHeader.slice("sha256=".length);
  try {
    return crypto.timingSafeEqual(Buffer.from(expected, "hex"), Buffer.from(received, "hex"));
  } catch {
    return false;
  }
}

/**
 * Processes incoming Meta WhatsApp Cloud API webhook events (messages & delivery statuses).
 */
export async function processMetaWhatsAppWebhook(body: any): Promise<{
  processedMessages: number;
  processedStatuses: number;
}> {
  if (body?.object !== "whatsapp_business_account" || !Array.isArray(body?.entry)) {
    return { processedMessages: 0, processedStatuses: 0 };
  }

  const admin = getAdminClient();
  const config = getWhatsAppConfig();
  let processedMessages = 0;
  let processedStatuses = 0;

  for (const entry of body.entry) {
    const changes = Array.isArray(entry?.changes) ? entry.changes : [];
    for (const change of changes) {
      const val = change?.value;
      if (!val) continue;

      const contactsMap = new Map<string, string>();
      if (Array.isArray(val.contacts)) {
        for (const c of val.contacts) {
          if (c?.wa_id && c?.profile?.name) {
            contactsMap.set(String(c.wa_id), String(c.profile.name));
          }
        }
      }

      // 1. Delivery Status Updates
      if (Array.isArray(val.statuses)) {
        for (const st of val.statuses) {
          processedStatuses++;
          const wamid = st?.id ? String(st.id) : null;
          const deliveryStatus = st?.status ? String(st.status) : "sent";
          if (wamid) {
            try {
              await admin
                .from("whatsapp_logs")
                .update({
                  delivery_status: deliveryStatus,
                  status: deliveryStatus === "failed" ? "failed" : "delivered",
                  failure_reason: deliveryStatus === "failed" ? JSON.stringify(st?.errors || "Meta delivery failed") : null,
                  updated_at: new Date().toISOString(),
                })
                .eq("external_message_id", wamid);
            } catch {}
          }
        }
      }

      // 2. Incoming User Messages
      if (Array.isArray(val.messages)) {
        for (const msg of val.messages) {
          processedMessages++;
          const fromDigits = String(msg?.from || "").replace(/\D/g, "");
          const wamid = msg?.id ? String(msg.id) : null;
          const textBody =
            msg?.text?.body ||
            msg?.button?.text ||
            msg?.interactive?.button_reply?.title ||
            msg?.interactive?.list_reply?.title ||
            "[Non-text message]";

          const nowIso = new Date().toISOString();
          const contactName = contactsMap.get(fromDigits) || "AuraMind User";

          if (!fromDigits) continue;

          const matchedUser = await findUserByPhoneNumber(`+${fromDigits}`);
          const goalCtx = matchedUser ? await loadUserActiveGoalContext(matchedUser.userId) : null;

          // Record contact window & inbound message in existing Supabase tables
          try {
            await admin.from("wa_contacts").upsert(
              {
                phone: fromDigits,
                name: matchedUser?.fullName || contactName,
                goal: goalCtx?.goalTitle || null,
                last_user_message_at: nowIso,
              },
              { onConflict: "phone" }
            );

            await admin.from("wa_messages").insert({
              wamid,
              phone: fromDigits,
              role: "user",
              content: String(textBody),
              created_at: nowIso,
            });
          } catch (err) {
            console.warn("[whatsapp webhook] wa_contacts/wa_messages error:", err);
          }

          // Auto-record quick check-in if user has an active goal and replied with status keywords
          const lower = String(textBody).trim().toLowerCase();
          if (matchedUser && goalCtx?.requestId) {
            const isDone = /^(done|complete|completed|finished|yes|haan|ho gaya|hogaya)\b/.test(lower);
            const isPartial = /^(partial|half|thoda|somewhat)\b/.test(lower);
            const isMissed = /^(missed|skip|skipped|nahi|no)\b/.test(lower);

            if (isDone || isPartial || isMissed) {
              try {
                await admin.from("checkins").insert({
                  request_id: goalCtx.requestId,
                  day: goalCtx.currentDay,
                  planned: goalCtx.pendingTasks[0] || goalCtx.todayTasks[0] || "Scheduled focus block",
                  actual: String(textBody).slice(0, 240),
                  status: isDone ? "done" : isPartial ? "partial" : "missed",
                  focused_min: isDone ? 45 : isPartial ? 20 : 0,
                  distraction_min: isMissed ? 30 : 5,
                  period: "afternoon",
                  notes: "Logged via Meta WhatsApp reply",
                });
              } catch {}
            }
          }

          // Reply intelligently inside the open 24h window if configured & kill switch off
          if (config.configured) {
            const spending = await getSpendingState();
            if (!spending.emergencyWhatsappKillSwitch && spending.status !== "hard_stop_100") {
              let replyText = "";
              try {
                const aiReply = await chatWithAuraMindAI({
                  userMessage: `User replied on WhatsApp: "${textBody}". Give a concise, warm 2-3 sentence accountability response suitable for WhatsApp.`,
                  goalContext: goalCtx
                    ? {
                        goal: goalCtx.goalTitle,
                        category: goalCtx.category,
                        currentDay: goalCtx.currentDay,
                        todayTasks: goalCtx.todayTasks,
                      }
                    : undefined,
                });
                replyText = aiReply.reply;
              } catch {
                replyText = goalCtx
                  ? `Got it! Logged for Day ${goalCtx.currentDay} of "${goalCtx.goalTitle}". Stay focused on: ${goalCtx.pendingTasks[0] || "your next block"} ⚡`
                  : "Got your message! Open https://auramind-vert.vercel.app/settings to link your phone number to your AuraMind account.";
              }

              const sendRes = await postMetaWhatsAppPayload(config, {
                messaging_product: "whatsapp",
                recipient_type: "individual",
                to: fromDigits,
                type: "text",
                text: { preview_url: false, body: replyText.slice(0, 1000) },
              });

              if (sendRes.ok) {
                try {
                  await admin.from("wa_messages").insert({
                    wamid: sendRes.wamid || null,
                    phone: fromDigits,
                    role: "assistant",
                    content: replyText.slice(0, 1000),
                    created_at: new Date().toISOString(),
                  });
                } catch {}
              }
            }
          }
        }
      }
    }
  }

  return { processedMessages, processedStatuses };
}

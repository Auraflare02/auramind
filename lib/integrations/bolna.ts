import { getAdminClient } from "@/lib/supabase/admin";
import { AI_CALLING_CONFIG } from "@/lib/subscription/config";
import { getUserSubscription, recordCallUsage } from "@/lib/subscription/client";
import {
  checkCallEligibility,
  getSpendingState,
  inMemoryCallLogs,
  inMemorySpendingState,
  CallRecord,
} from "@/lib/spending/controls";
import {
  getUserCommunicationPreferences,
  isQuietHoursActive,
  isWithinTimeWindow,
  getUserLocalTime,
  loadUserActiveGoalContext,
  normalizeE164Phone,
  saveUserCommunicationPreferences,
} from "./accountability";

export interface BolnaConfigStatus {
  configured: boolean;
  missing: string[];
  apiKey: string;
  agentId: string;
  fromPhoneNumber: string;
  apiBaseUrl: string;
  webhookUrl: string;
}

export function getAppBaseUrl(): string {
  const url =
    process.env.NEXT_PUBLIC_APP_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : null) ||
    "https://theauramind.dpdns.org";
  return url.replace(/\/+$/, "");
}

export function getBolnaConfig(): BolnaConfigStatus {
  const apiKey = (process.env.BOLNA_API_KEY || "").trim();
  const agentId = (process.env.BOLNA_AGENT_ID || "").trim();
  const fromPhoneNumber = normalizeE164Phone(process.env.BOLNA_FROM_PHONE_NUMBER) || "";
  const apiBaseUrl = (process.env.BOLNA_API_BASE_URL || "https://api.bolna.ai").replace(/\/+$/, "");
  const webhookSecret = (process.env.BOLNA_WEBHOOK_SECRET || "").trim();

  const missing: string[] = [];
  if (!apiKey) missing.push("BOLNA_API_KEY");
  if (!agentId) missing.push("BOLNA_AGENT_ID");

  const baseWebhook = `${getAppBaseUrl()}/api/webhooks/bolna`;
  const webhookUrl = webhookSecret
    ? `${baseWebhook}?secret=${encodeURIComponent(webhookSecret)}`
    : baseWebhook;

  return {
    configured: missing.length === 0,
    missing,
    apiKey,
    agentId,
    fromPhoneNumber,
    apiBaseUrl,
    webhookUrl,
  };
}

export interface TriggerBolnaCallParams {
  userId: string;
  phoneOverride?: string;
  enforceWindow?: boolean;
  bypassOptInCheck?: boolean;
  reason?: string;
}

export interface TriggerBolnaCallResult {
  ok: boolean;
  code?: "NOT_CONFIGURED" | "BLOCKED_QUOTA" | "BLOCKED_OPT_OUT" | "NO_PHONE" | "QUIET_HOURS" | "OUTSIDE_WINDOW" | "API_ERROR";
  message: string;
  executionId?: string;
  callRecordId?: string;
  maxDurationSeconds?: number;
  callsRemaining?: number;
}

/**
 * Places an outbound accountability voice call via Bolna.ai REST API (POST /call).
 */
export async function triggerBolnaCall(params: TriggerBolnaCallParams): Promise<TriggerBolnaCallResult> {
  const config = getBolnaConfig();
  if (!config.configured) {
    return {
      ok: false,
      code: "NOT_CONFIGURED",
      message: `Bolna.ai is not configured on the server. Missing environment variable(s): ${config.missing.join(", ")}.`,
    };
  }

  const eligibility = await checkCallEligibility(params.userId);
  if (!eligibility.allowed) {
    return {
      ok: false,
      code: "BLOCKED_QUOTA",
      message: eligibility.reason || "User is not currently eligible for AI calling.",
      maxDurationSeconds: eligibility.maxDurationSeconds,
      callsRemaining: eligibility.callsRemaining,
    };
  }

  const prefs = await getUserCommunicationPreferences(params.userId);
  if (!params.bypassOptInCheck && !prefs.callingOptIn) {
    return {
      ok: false,
      code: "BLOCKED_OPT_OUT",
      message: "AI Voice Calling requires explicit user opt-in. Enable AI Calling in Account Settings first.",
    };
  }

  const targetPhone = normalizeE164Phone(params.phoneOverride || prefs.phoneNumber);
  if (!targetPhone) {
    return {
      ok: false,
      code: "NO_PHONE",
      message: "No valid phone number found. Please save your phone number with country code (e.g. +919876543210) in Settings.",
    };
  }

  const quiet = isQuietHoursActive(prefs.timezone, prefs.quietHoursStart, prefs.quietHoursEnd);
  if (quiet.active) {
    return {
      ok: false,
      code: "QUIET_HOURS",
      message: `Quiet hours active (${quiet.localHHMM} in ${prefs.timezone}). Calls are paused between ${prefs.quietHoursStart} and ${prefs.quietHoursEnd}.`,
    };
  }

  if (params.enforceWindow) {
    const local = getUserLocalTime(prefs.timezone);
    if (!isWithinTimeWindow(local.hhmm, prefs.preferredCallingStart, prefs.preferredCallingEnd)) {
      return {
        ok: false,
        code: "OUTSIDE_WINDOW",
        message: `Current local time (${local.hhmm}) is outside user's preferred calling window (${prefs.preferredCallingStart} - ${prefs.preferredCallingEnd}).`,
      };
    }
  }

  const admin = getAdminClient();
  const sub = await getUserSubscription(params.userId);
  const goalCtx = await loadUserActiveGoalContext(params.userId);

  let userName = "AuraMind Member";
  try {
    const { data: prof } = await admin.from("profiles").select("full_name, email").eq("id", params.userId).maybeSingle();
    if (prof?.full_name) userName = prof.full_name;
    else if (prof?.email) userName = prof.email.split("@")[0];
  } catch {}

  const payload: Record<string, any> = {
    agent_id: config.agentId,
    recipient_phone_number: targetPhone,
    user_data: {
      user_id: params.userId,
      user_name: userName,
      tier: sub.tier,
      goal: goalCtx.goalTitle,
      category: goalCtx.category,
      current_day: `Day ${goalCtx.currentDay}`,
      today_tasks: goalCtx.todayTasks.slice(0, 5).join(" | "),
      pending_tasks: goalCtx.pendingTasks.slice(0, 4).join(" | "),
      recent_checkins: goalCtx.recentCheckinsSummary,
      preferred_language: prefs.preferredLanguage === "en" ? "English" : "Hindi",
      max_duration_seconds: eligibility.maxDurationSeconds,
      trigger_reason: params.reason || "accountability_checkin",
    },
    webhook: config.webhookUrl,
  };

  if (config.fromPhoneNumber) {
    payload.from_phone_number = config.fromPhoneNumber;
  }

  let responseData: any = null;
  try {
    const res = await fetch(`${config.apiBaseUrl}/call`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const text = await res.text();
    try {
      responseData = text ? JSON.parse(text) : {};
    } catch {
      responseData = { raw: text };
    }

    if (!res.ok) {
      const errMsg = responseData?.message || responseData?.error || responseData?.detail || `Bolna API HTTP ${res.status}`;
      await logFailedBolnaAttempt({
        userId: params.userId,
        tier: sub.tier,
        agentId: config.agentId,
        recipientPhone: targetPhone,
        goalRequestId: goalCtx.requestId,
        maxAllowedSeconds: eligibility.maxDurationSeconds,
        failureReason: errMsg,
      });

      return {
        ok: false,
        code: "API_ERROR",
        message: `Bolna.ai rejected call request: ${errMsg}`,
      };
    }
  } catch (err: any) {
    const msg = err?.message || "Network error contacting Bolna.ai.";
    await logFailedBolnaAttempt({
      userId: params.userId,
      tier: sub.tier,
      agentId: config.agentId,
      recipientPhone: targetPhone,
      goalRequestId: goalCtx.requestId,
      maxAllowedSeconds: eligibility.maxDurationSeconds,
      failureReason: msg,
    });

    return {
      ok: false,
      code: "API_ERROR",
      message: msg,
    };
  }

  const executionId =
    responseData?.execution_id ||
    responseData?.call_id ||
    responseData?.id ||
    `bolna_${Date.now()}`;

  const callId = `call_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const nowIso = new Date().toISOString();

  const record: CallRecord = {
    id: callId,
    userId: params.userId,
    tier: sub.tier,
    durationSeconds: 0,
    maxAllowedSeconds: eligibility.maxDurationSeconds,
    costInr: 0,
    provider: "bolna_ai",
    status: "completed",
    createdAt: nowIso,
  };
  inMemoryCallLogs.unshift(record);

  try {
    await recordCallUsage(params.userId, 1);
  } catch {}

  try {
    await admin.from("call_logs").insert({
      id: callId,
      user_id: params.userId,
      goal_request_id: goalCtx.requestId || null,
      external_call_id: String(executionId),
      agent_id: config.agentId,
      recipient_phone: targetPhone,
      tier: sub.tier,
      duration_seconds: 0,
      max_allowed_seconds: eligibility.maxDurationSeconds,
      cost_inr: 0,
      provider: "bolna_ai",
      status: "initiated",
      created_at: nowIso,
      updated_at: nowIso,
    });

    const { data: prof } = await admin.from("profiles").select("ai_calls_used_this_month").eq("id", params.userId).maybeSingle();
    await admin
      .from("profiles")
      .update({ ai_calls_used_this_month: (prof?.ai_calls_used_this_month || 0) + 1 })
      .eq("id", params.userId);

    if (sub.tier === "beta" || sub.tier === "platinum_beta") {
      const { data: pb } = await admin.from("platinum_beta_access").select("ai_calls_consumed").eq("user_id", params.userId).maybeSingle();
      await admin
        .from("platinum_beta_access")
        .update({ ai_calls_consumed: (pb?.ai_calls_consumed || 0) + 1, updated_at: nowIso })
        .eq("user_id", params.userId);
    }
  } catch (err) {
    console.warn("[bolna] DB call initiation notice:", err);
  }

  try {
    await saveUserCommunicationPreferences(params.userId, { lastCallTriggeredAt: nowIso });
  } catch {}

  return {
    ok: true,
    message: `Bolna.ai accountability call queued to ${targetPhone} (Execution ID: ${executionId}).`,
    executionId: String(executionId),
    callRecordId: callId,
    maxDurationSeconds: eligibility.maxDurationSeconds,
    callsRemaining: Math.max(0, eligibility.callsRemaining - 1),
  };
}

async function logFailedBolnaAttempt(params: {
  userId: string;
  tier: string;
  agentId: string;
  recipientPhone: string;
  goalRequestId?: string;
  maxAllowedSeconds: number;
  failureReason: string;
}) {
  const admin = getAdminClient();
  const callId = `call_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const nowIso = new Date().toISOString();

  inMemoryCallLogs.unshift({
    id: callId,
    userId: params.userId,
    tier: params.tier,
    durationSeconds: 0,
    maxAllowedSeconds: params.maxAllowedSeconds,
    costInr: 0,
    provider: "bolna_ai",
    status: "failed",
    failureReason: params.failureReason,
    createdAt: nowIso,
  });

  try {
    await admin.from("call_logs").insert({
      id: callId,
      user_id: params.userId,
      goal_request_id: params.goalRequestId || null,
      agent_id: params.agentId,
      recipient_phone: params.recipientPhone,
      tier: params.tier,
      duration_seconds: 0,
      max_allowed_seconds: params.maxAllowedSeconds,
      cost_inr: 0,
      provider: "bolna_ai",
      status: "failed",
      failure_reason: params.failureReason,
      created_at: nowIso,
      updated_at: nowIso,
    });
  } catch {}
}

/**
 * Attempts to stop a live Bolna call if it exceeds the user's max duration limit.
 */
async function stopBolnaCallIfPossible(executionId: string) {
  const config = getBolnaConfig();
  if (!config.apiKey || !executionId) return;
  try {
    await fetch(`${config.apiBaseUrl}/call/${encodeURIComponent(executionId)}/stop`, {
      method: "POST",
      headers: { Authorization: `Bearer ${config.apiKey}` },
    });
  } catch {
    // Best-effort call termination
  }
}

/**
 * Reconciles Bolna.ai webhook events (status, duration, transcript, cost) idempotently.
 */
export async function reconcileBolnaWebhook(payload: any): Promise<{
  ok: boolean;
  executionId: string;
  status: string;
  durationSeconds: number;
}> {
  const executionId = String(
    payload?.execution_id || payload?.id || payload?.call_id || payload?.data?.id || ""
  ).trim();

  const rawStatus = String(payload?.status || payload?.call_status || "completed").toLowerCase();
  const rawDuration = Number(
    payload?.conversation_duration ??
      payload?.telephony_data?.duration ??
      payload?.duration ??
      0
  );
  const durationSeconds = Number.isFinite(rawDuration) && rawDuration > 0 ? Math.round(rawDuration) : 0;

  const transcript =
    typeof payload?.transcript === "string"
      ? payload.transcript
      : Array.isArray(payload?.transcript)
      ? payload.transcript.map((t: any) => `${t.role || "speaker"}: ${t.content || t.text || ""}`).join("\n")
      : null;

  const summary =
    typeof payload?.summary === "string"
      ? payload.summary
      : payload?.extracted_data
      ? JSON.stringify(payload.extracted_data)
      : null;

  const userData = payload?.context_details?.recipient_data || payload?.user_data || {};
  const admin = getAdminClient();
  const nowIso = new Date().toISOString();

  // Map Bolna statuses to AuraMind status enum
  let mappedStatus: "initiated" | "in_progress" | "completed" | "failed" | "terminated_limit" | "no_answer" = "in_progress";
  if (rawStatus === "completed" || rawStatus === "call-disconnected" || rawStatus === "ended") {
    mappedStatus = "completed";
  } else if (rawStatus === "no-answer" || rawStatus === "no_answer" || rawStatus === "busy") {
    mappedStatus = "no_answer";
  } else if (rawStatus === "failed" || rawStatus === "error" || rawStatus === "canceled") {
    mappedStatus = "failed";
  } else if (rawStatus === "stopped") {
    mappedStatus = "terminated_limit";
  }

  if (!executionId) {
    return { ok: false, executionId: "", status: mappedStatus, durationSeconds };
  }

  try {
    const { data: existingLog } = await admin
      .from("call_logs")
      .select("*")
      .eq("external_call_id", executionId)
      .maybeSingle();

    const maxAllowed = existingLog?.max_allowed_seconds || Number(userData?.max_duration_seconds) || 90;
    const isActivePhase = mappedStatus === "in_progress";

    if (isActivePhase && durationSeconds >= maxAllowed) {
      await stopBolnaCallIfPossible(executionId);
      mappedStatus = "terminated_limit";
    } else if (mappedStatus === "completed" && durationSeconds > maxAllowed) {
      mappedStatus = "terminated_limit";
    }

    const billedDuration = Math.min(durationSeconds, maxAllowed);
    const totalCost = Math.round(((billedDuration / 60) * AI_CALLING_CONFIG.costPerCallMinuteInr) * 100) / 100;
    const prevCost = Number(existingLog?.cost_inr || 0);
    const prevDuration = Number(existingLog?.duration_seconds || 0);
    const costDelta = Math.max(0, Math.round((totalCost - prevCost) * 100) / 100);
    const durationDelta = Math.max(0, billedDuration - prevDuration);

    if (existingLog) {
      await admin
        .from("call_logs")
        .update({
          duration_seconds: billedDuration,
          cost_inr: totalCost,
          status: mappedStatus,
          transcript: transcript || existingLog.transcript,
          summary: summary || existingLog.summary,
          webhook_payload: payload,
          updated_at: nowIso,
        })
        .eq("id", existingLog.id);

      if (costDelta > 0) {
        inMemorySpendingState.totalCallCost += costDelta;
        const currentSpending = await getSpendingState();
        await admin.from("system_spending_state").upsert({
          id: "global_beta",
          total_call_cost: Math.round((currentSpending.totalCallCost + costDelta) * 100) / 100,
          updated_at: nowIso,
        });
      }

      if (durationDelta > 0 && existingLog.user_id && (existingLog.tier === "beta" || existingLog.tier === "platinum_beta")) {
        const { data: pb } = await admin
          .from("platinum_beta_access")
          .select("total_call_duration_seconds")
          .eq("user_id", existingLog.user_id)
          .maybeSingle();

        if (pb) {
          await admin
            .from("platinum_beta_access")
            .update({
              total_call_duration_seconds: (pb.total_call_duration_seconds || 0) + durationDelta,
              updated_at: nowIso,
            })
            .eq("user_id", existingLog.user_id);
        }
      }
    } else if (userData?.user_id) {
      // Call was initiated directly outside AuraMind app (e.g. Bolna dashboard) but carried AuraMind user_id
      const callId = `call_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      await admin.from("call_logs").insert({
        id: callId,
        user_id: userData.user_id,
        external_call_id: executionId,
        agent_id: payload?.agent_id || null,
        recipient_phone: payload?.telephony_data?.to_number || payload?.user_number || null,
        tier: userData.tier || "platinum_beta",
        duration_seconds: billedDuration,
        max_allowed_seconds: maxAllowed,
        cost_inr: totalCost,
        provider: "bolna_ai",
        status: mappedStatus,
        transcript,
        summary,
        webhook_payload: payload,
        created_at: nowIso,
        updated_at: nowIso,
      });
    }
  } catch (err) {
    console.warn("[bolna] Webhook DB reconciliation notice:", err);
  }

  return { ok: true, executionId, status: mappedStatus, durationSeconds };
}

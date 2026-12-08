import { J, guard, isAdmin } from "@/lib/http";
import { getAdminClient } from "@/lib/supabase/admin";
import { getSpendingState } from "@/lib/spending/controls";
import { getBolnaConfig, triggerBolnaCall } from "@/lib/integrations/bolna";
import { getWhatsAppConfig, sendWhatsAppCheckIn } from "@/lib/integrations/whatsapp";
import {
  getUserCommunicationPreferences,
  isQuietHoursActive,
  isWithinTimeWindow,
  getUserLocalTime,
} from "@/lib/integrations/accountability";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

function isAuthorizedCron(req: Request): boolean {
  if (isAdmin(req)) return true;

  const cronSecret = (process.env.CRON_SECRET || "").trim();
  const authHeader = req.headers.get("authorization") || "";
  if (cronSecret && authHeader === `Bearer ${cronSecret}`) {
    return true;
  }
  return false;
}

async function runAccountabilityCycle() {
  const spending = await getSpendingState();
  const bolnaConfig = getBolnaConfig();
  const waConfig = getWhatsAppConfig();
  const admin = getAdminClient();

  const summary = {
    whatsappAttempted: 0,
    whatsappSent: 0,
    callsAttempted: 0,
    callsTriggered: 0,
    skippedQuietHours: 0,
    errors: [] as string[],
  };

  if (spending.status === "hard_stop_100") {
    return {
      ok: true,
      pausedReason: "Global beta budget ceiling (₹30,000) reached.",
      summary,
    };
  }

  // Collect opted-in users from user_communication_preferences table (or fallback to auth metadata)
  const candidateUserIds = new Set<string>();

  try {
    const { data } = await admin
      .from("user_communication_preferences")
      .select("user_id")
      .or("whatsapp_opt_in.eq.true,calling_opt_in.eq.true")
      .limit(200);
    if (data) {
      for (const row of data) {
        if (row.user_id) candidateUserIds.add(row.user_id);
      }
    }
  } catch {
    // Table might not exist yet; scan recent Auth users
    try {
      const { data: usersPage } = await admin.auth.admin.listUsers({ page: 1, perPage: 200 });
      for (const u of usersPage?.users || []) {
        const comm = u.user_metadata?.communication_preferences;
        if (comm?.whatsappOptIn || comm?.callingOptIn) {
          candidateUserIds.add(u.id);
        }
      }
    } catch {}
  }

  const nowMs = Date.now();
  const fiftyMinutesMs = 50 * 60 * 1000;
  const twentyHoursMs = 20 * 60 * 60 * 1000;

  for (const userId of Array.from(candidateUserIds)) {
    const prefs = await getUserCommunicationPreferences(userId);
    if (!prefs.phoneNumber) continue;

    const quiet = isQuietHoursActive(prefs.timezone, prefs.quietHoursStart, prefs.quietHoursEnd);
    if (quiet.active) {
      summary.skippedQuietHours++;
      continue;
    }

    // 1. Hourly Meta WhatsApp Check-in
    if (waConfig.configured && prefs.whatsappOptIn && !spending.emergencyWhatsappKillSwitch) {
      const lastWaMs = prefs.lastCheckinSentAt ? Date.parse(prefs.lastCheckinSentAt) : 0;
      if (!lastWaMs || nowMs - lastWaMs >= fiftyMinutesMs) {
        summary.whatsappAttempted++;
        const waRes = await sendWhatsAppCheckIn({
          userId,
          messageType: "hourly_checkin",
        });
        if (waRes.ok) {
          summary.whatsappSent++;
        } else if (waRes.code === "API_ERROR") {
          summary.errors.push(`WA[${userId.slice(0, 8)}]: ${waRes.message}`);
        }
      }
    }

    // 2. Scheduled Bolna.ai Accountability Call inside preferred window (max 1 per 20h)
    if (
      bolnaConfig.configured &&
      prefs.callingOptIn &&
      !spending.emergencyCallingKillSwitch &&
      spending.status !== "suspended_90"
    ) {
      const local = getUserLocalTime(prefs.timezone);
      const inWindow = isWithinTimeWindow(
        local.hhmm,
        prefs.preferredCallingStart,
        prefs.preferredCallingEnd
      );
      const lastCallMs = prefs.lastCallTriggeredAt ? Date.parse(prefs.lastCallTriggeredAt) : 0;

      if (inWindow && (!lastCallMs || nowMs - lastCallMs >= twentyHoursMs)) {
        summary.callsAttempted++;
        const callRes = await triggerBolnaCall({
          userId,
          enforceWindow: true,
          reason: "scheduled_daily_accountability",
        });
        if (callRes.ok) {
          summary.callsTriggered++;
        } else if (callRes.code === "API_ERROR") {
          summary.errors.push(`Bolna[${userId.slice(0, 8)}]: ${callRes.message}`);
        }
      }
    }
  }

  return {
    ok: true,
    candidatesEvaluated: candidateUserIds.size,
    providers: {
      bolnaConfigured: bolnaConfig.configured,
      whatsappConfigured: waConfig.configured,
    },
    summary,
  };
}

export const GET = guard(async (req) => {
  if (!isAuthorizedCron(req)) {
    return J({ error: "Unauthorized: Invalid CRON_SECRET or AURAMIND_ADMIN_KEY." }, 401);
  }
  const result = await runAccountabilityCycle();
  return J(result);
});

export const POST = guard(async (req) => {
  if (!isAuthorizedCron(req)) {
    return J({ error: "Unauthorized: Invalid CRON_SECRET or AURAMIND_ADMIN_KEY." }, 401);
  }
  const result = await runAccountabilityCycle();
  return J(result);
});

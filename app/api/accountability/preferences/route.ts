import { J, guard } from "@/lib/http";
import { createClient as createServerClient } from "@/lib/supabase/server";
import { getAdminClient } from "@/lib/supabase/admin";
import {
  getUserCommunicationPreferences,
  saveUserCommunicationPreferences,
} from "@/lib/integrations/accountability";
import { getBolnaConfig } from "@/lib/integrations/bolna";
import { getWhatsAppConfig, isWhatsApp24hWindowOpen } from "@/lib/integrations/whatsapp";
import { checkCallEligibility, inMemoryCallLogs, inMemoryWhatsAppLogs } from "@/lib/spending/controls";
import { getUserSubscription } from "@/lib/subscription/client";
import { z } from "zod";

export const dynamic = "force-dynamic";

export const GET = guard(async () => {
  const supabase = createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return J({ error: "Authentication required." }, 401);
  }

  const [prefs, sub, callEligibility] = await Promise.all([
    getUserCommunicationPreferences(user.id),
    getUserSubscription(user.id),
    checkCallEligibility(user.id),
  ]);

  const bolnaConfig = getBolnaConfig();
  const whatsappConfig = getWhatsAppConfig();
  const waWindow = prefs.phoneNumber
    ? await isWhatsApp24hWindowOpen(prefs.phoneNumber)
    : { open: false, lastUserMessageAt: null };

  const admin = getAdminClient();
  let recentCalls: any[] = [];
  let recentWhatsapp: any[] = [];

  try {
    const { data } = await admin
      .from("call_logs")
      .select("id, external_call_id, duration_seconds, max_allowed_seconds, provider, status, summary, failure_reason, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(8);
    if (data) recentCalls = data;
  } catch {
    recentCalls = inMemoryCallLogs.filter((c) => c.userId === user.id).slice(0, 8);
  }

  try {
    const { data } = await admin
      .from("whatsapp_logs")
      .select("id, external_message_id, message_type, delivery_status, status, failure_reason, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(8);
    if (data) recentWhatsapp = data;
  } catch {
    recentWhatsapp = inMemoryWhatsAppLogs.filter((w) => w.userId === user.id).slice(0, 8);
  }

  return J({
    ok: true,
    preferences: prefs,
    subscription: {
      tier: sub.tier,
      planName: sub.plan.name,
      status: sub.status,
      whatsAppEnabled: sub.plan.whatsAppCheckins && sub.status !== "expired",
      aiCallsAllowance: sub.usage.aiCallsAllowance,
      aiCallsUsed: sub.usage.aiCallsUsedThisMonth,
    },
    callEligibility,
    providers: {
      bolnaConfigured: bolnaConfig.configured,
      bolnaMissing: bolnaConfig.missing,
      whatsappConfigured: whatsappConfig.configured,
      whatsappMissing: whatsappConfig.missing,
      whatsappWindowOpen: waWindow.open,
      whatsappLastReplyAt: waWindow.lastUserMessageAt,
      whatsappHasTemplate: Boolean(whatsappConfig.defaultTemplateName || prefs.whatsappTemplateName),
    },
    recentCalls,
    recentWhatsapp,
  });
});

const PreferencesSchema = z.object({
  phoneNumber: z.string().max(24).optional().nullable(),
  whatsappOptIn: z.boolean().optional(),
  callingOptIn: z.boolean().optional(),
  preferredCallingStart: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  preferredCallingEnd: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  preferredLanguage: z.enum(["hi", "en"]).optional(),
  timezone: z.string().min(2).max(64).optional(),
  whatsappTemplateName: z.string().max(120).optional().nullable(),
});

export const POST = guard(async (req) => {
  const supabase = createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return J({ error: "Authentication required." }, 401);
  }

  const body = await req.json().catch(() => null);
  const parsed = PreferencesSchema.safeParse(body);
  if (!parsed.success) {
    return J({ error: "Invalid communication preferences payload.", details: parsed.error.issues }, 400);
  }

  try {
    const saved = await saveUserCommunicationPreferences(user.id, parsed.data);
    return J({ ok: true, preferences: saved, message: "Communication preferences saved." });
  } catch (err: any) {
    return J({ error: err?.message || "Failed to save preferences." }, 400);
  }
});

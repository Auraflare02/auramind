import { J, guard, isAdmin } from "@/lib/http";
import {
  getSpendingDashboardData,
  toggleEmergencyKillSwitch,
} from "@/lib/spending/controls";
import { getBolnaConfig, getAppBaseUrl } from "@/lib/integrations/bolna";
import { getWhatsAppConfig } from "@/lib/integrations/whatsapp";
import { z } from "zod";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

export const GET = guard(async (req) => {
  if (!isAdmin(req)) {
    return J({ error: "Unauthorized: Invalid or missing AURAMIND_ADMIN_KEY." }, 401);
  }

  const rawData = await getSpendingDashboardData();
  const bolna = getBolnaConfig();
  const whatsapp = getWhatsAppConfig();
  const thresholdState =
    rawData.spending.status === "suspended_90"
      ? "calling_suspended_90"
      : rawData.spending.status;

  const data = {
    ...rawData,
    spending: {
      ...rawData.spending,
      percentSpent: rawData.spending.budgetPercentUsed,
      thresholdState,
      callingKillSwitchActive: rawData.spending.emergencyCallingKillSwitch,
      whatsappKillSwitchActive: rawData.spending.emergencyWhatsappKillSwitch,
    },
    integrations: {
      bolna: {
        configured: bolna.configured,
        missing: bolna.missing,
        agentIdPreview: bolna.agentId ? `${bolna.agentId.slice(0, 8)}...` : null,
        webhookUrl: `${getAppBaseUrl()}/api/webhooks/bolna`,
      },
      whatsapp: {
        configured: whatsapp.configured,
        missing: whatsapp.missing,
        phoneNumberIdPreview: whatsapp.phoneNumberId ? `...${whatsapp.phoneNumberId.slice(-6)}` : null,
        apiVersion: whatsapp.apiVersion,
        hasTemplate: Boolean(whatsapp.defaultTemplateName),
        webhookUrl: whatsapp.webhookUrl,
      },
      cronEndpoint: `${getAppBaseUrl()}/api/cron/accountability`,
      cronSecretConfigured: Boolean(process.env.CRON_SECRET),
    },
  };

  return J({ ok: true, data });
});

export const POST = guard(async (req) => {
  if (!isAdmin(req)) {
    return J({ error: "Unauthorized: Invalid or missing AURAMIND_ADMIN_KEY." }, 401);
  }

  const body = await req.json().catch(() => null);
  const actionSchema = z.object({
    action: z.enum(["toggle_kill_switch"]),
    target: z.enum(["calling", "whatsapp"]),
    enabled: z.boolean(),
  });

  const parsed = actionSchema.safeParse(body);
  if (!parsed.success) {
    return J({ error: "Invalid financial control action payload." }, 400);
  }

  const { target, enabled } = parsed.data;
  const result = await toggleEmergencyKillSwitch(target, enabled);

  return J({ ok: true, result });
});

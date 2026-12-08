import { J, guard } from "@/lib/http";
import { getBolnaConfig, reconcileBolnaWebhook } from "@/lib/integrations/bolna";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

export const GET = guard(async () => {
  const config = getBolnaConfig();
  return J({
    ok: true,
    service: "bolna_ai_webhook",
    configured: config.configured,
  });
});

export const POST = guard(async (req) => {
  const configuredSecret = (process.env.BOLNA_WEBHOOK_SECRET || "").trim();
  if (configuredSecret) {
    const url = new URL(req.url);
    const querySecret = url.searchParams.get("secret") || "";
    const headerSecret = req.headers.get("x-bolna-secret") || req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") || "";
    if (querySecret !== configuredSecret && headerSecret !== configuredSecret) {
      return J({ error: "Invalid Bolna webhook secret." }, 401);
    }
  }

  const payload = await req.json().catch(() => null);
  if (!payload || typeof payload !== "object") {
    return J({ error: "Invalid JSON webhook payload." }, 400);
  }

  const result = await reconcileBolnaWebhook(payload);
  return J(result);
});

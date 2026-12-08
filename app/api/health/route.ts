import { J } from "@/lib/http";
import { testDbConnection, isDbConfigured } from "@/lib/db";
import { isGeminiConfigured, getGeminiModel } from "@/lib/gemini";
import { getBolnaConfig } from "@/lib/integrations/bolna";
import { getWhatsAppConfig } from "@/lib/integrations/whatsapp";

export async function GET() {
  const dbHealth = await testDbConnection();
  const bolna = getBolnaConfig();
  const whatsapp = getWhatsAppConfig();

  const status = {
    app: "AuraMind",
    status: dbHealth.ok ? "healthy" : "degraded",
    timestamp: new Date().toISOString(),
    services: {
      supabase: {
        configured: isDbConfigured(),
        status: dbHealth.ok ? "connected" : "error",
        message: dbHealth.message,
        host: process.env.SUPABASE_URL && process.env.SUPABASE_URL.startsWith("http")
          ? new URL(process.env.SUPABASE_URL).hostname
          : "unconfigured",
      },
      gemini: {
        configured: isGeminiConfigured(),
        model: getGeminiModel(),
        status: isGeminiConfigured() ? "ready" : "missing_key",
      },
      tavily: {
        configured: Boolean(process.env.TAVILY_API_KEY),
        status: Boolean(process.env.TAVILY_API_KEY) ? "ready" : "optional_not_configured",
      },
      bolna_ai: {
        configured: bolna.configured,
        status: bolna.configured ? "ready" : "missing_env",
        missing: bolna.missing,
      },
      meta_whatsapp: {
        configured: whatsapp.configured,
        status: whatsapp.configured ? "ready" : "missing_env",
        missing: whatsapp.missing,
      },
      admin_access: {
        configured: Boolean(process.env.AURAMIND_ADMIN_KEY),
      },
    },
  };

  return J(status, dbHealth.ok ? 200 : 503);
}

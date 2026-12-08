import { J, guard, isAdmin } from "@/lib/http";
import { createClient as createServerClient } from "@/lib/supabase/server";
import { sendWhatsAppCheckIn } from "@/lib/integrations/whatsapp";
import { z } from "zod";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

const CheckinPayloadSchema = z
  .object({
    userId: z.string().uuid().optional(),
    phoneNumber: z.string().max(24).optional(),
    customMessage: z.string().max(1000).optional(),
    templateName: z.string().max(120).optional(),
    mode: z.enum(["auto", "text", "template"]).optional(),
  })
  .optional();

export const POST = guard(async (req) => {
  const body = await req.json().catch(() => ({}));
  const parsed = CheckinPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return J({ error: "Invalid WhatsApp check-in payload." }, 400);
  }

  const adminAccess = isAdmin(req);
  let targetUserId = parsed.data?.userId;

  if (!adminAccess || !targetUserId) {
    const supabase = createServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return J({ error: "Authentication required to send a WhatsApp check-in." }, 401);
    }
    targetUserId = user.id;
  }

  const result = await sendWhatsAppCheckIn({
    userId: targetUserId,
    phoneOverride: parsed.data?.phoneNumber,
    customMessage: parsed.data?.customMessage,
    templateNameOverride: parsed.data?.templateName,
    mode: parsed.data?.mode || "auto",
    bypassOptInCheck: adminAccess && Boolean(parsed.data?.userId),
    bypassTierCheck: adminAccess && Boolean(parsed.data?.userId),
  });

  if (!result.ok) {
    const status =
      result.code === "NOT_CONFIGURED"
        ? 503
        : result.code === "NO_PHONE" || result.code === "BLOCKED_OPT_OUT" || result.code === "WINDOW_CLOSED_NO_TEMPLATE"
        ? 400
        : result.code === "BLOCKED_TIER" || result.code === "QUIET_HOURS" || result.code === "BLOCKED_BUDGET"
        ? 403
        : 502;
    return J({ ok: false, code: result.code, error: result.message }, status);
  }

  return J(result);
});

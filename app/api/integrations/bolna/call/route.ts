import { J, guard, isAdmin } from "@/lib/http";
import { createClient as createServerClient } from "@/lib/supabase/server";
import { triggerBolnaCall } from "@/lib/integrations/bolna";
import { z } from "zod";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

const CallRequestSchema = z
  .object({
    userId: z.string().uuid().optional(),
    phoneNumber: z.string().max(24).optional(),
    enforceWindow: z.boolean().optional(),
    reason: z.string().max(100).optional(),
  })
  .optional();

export const POST = guard(async (req) => {
  const body = await req.json().catch(() => ({}));
  const parsed = CallRequestSchema.safeParse(body);
  if (!parsed.success) {
    return J({ error: "Invalid call trigger payload." }, 400);
  }

  const adminAccess = isAdmin(req);
  let targetUserId = parsed.data?.userId;

  if (!adminAccess || !targetUserId) {
    const supabase = createServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return J({ error: "Authentication required to trigger an AI accountability call." }, 401);
    }
    targetUserId = user.id;
  }

  const result = await triggerBolnaCall({
    userId: targetUserId,
    phoneOverride: parsed.data?.phoneNumber,
    enforceWindow: parsed.data?.enforceWindow ?? false,
    bypassOptInCheck: adminAccess && Boolean(parsed.data?.userId),
    reason: parsed.data?.reason || "manual_trigger",
  });

  if (!result.ok) {
    const status =
      result.code === "NOT_CONFIGURED"
        ? 503
        : result.code === "NO_PHONE" || result.code === "BLOCKED_OPT_OUT"
        ? 400
        : result.code === "BLOCKED_QUOTA" || result.code === "QUIET_HOURS"
        ? 403
        : 502;
    return J({ ok: false, code: result.code, error: result.message }, status);
  }

  return J(result);
});

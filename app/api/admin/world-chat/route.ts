import { J, guard, isAdmin } from "@/lib/http";
import {
  clearAllWorldMessages,
  deleteWorldMessage,
  getWorldMessages,
} from "@/lib/chat/client";
import { z } from "zod";

export const dynamic = "force-dynamic";

const ModerationSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("delete_one"),
    id: z.string().trim().min(1, "Message ID is required."),
  }),
  z.object({
    action: z.literal("clear_all"),
  }),
]);

export const GET = guard(async (req) => {
  if (!isAdmin(req)) {
    return J({ error: "Unauthorized: Invalid or missing AURAMIND_ADMIN_KEY." }, 401);
  }

  const messages = await getWorldMessages(150);
  return J({ ok: true, messages });
});

async function handleModeration(req: Request) {
  if (!isAdmin(req)) {
    return J({ error: "Unauthorized: Invalid or missing AURAMIND_ADMIN_KEY." }, 401);
  }

  const body = await req.json().catch(() => null);
  const parsed = ModerationSchema.safeParse(body);

  if (!parsed.success) {
    return J(
      { error: "Invalid world chat moderation payload.", details: parsed.error.issues },
      400
    );
  }

  const result =
    parsed.data.action === "delete_one"
      ? await deleteWorldMessage(parsed.data.id)
      : await clearAllWorldMessages();

  const messages = await getWorldMessages(150);
  return J({ ...result, messages });
}

export const DELETE = guard(handleModeration);
export const POST = guard(handleModeration);

import { NextResponse } from "next/server";
import {
  getWhatsAppConfig,
  processMetaWhatsAppWebhook,
  verifyMetaSignature,
} from "@/lib/integrations/whatsapp";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

/**
 * Meta WhatsApp Cloud API Webhook Verification (GET)
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const mode = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token");
  const challenge = url.searchParams.get("hub.challenge");

  const config = getWhatsAppConfig();

  if (mode === "subscribe" && token && token === config.verifyToken) {
    return new Response(challenge || "", {
      status: 200,
      headers: { "Content-Type": "text/plain" },
    });
  }

  return NextResponse.json({ error: "Webhook verification failed." }, { status: 403 });
}

/**
 * Meta WhatsApp Cloud API Event Receiver (POST)
 */
export async function POST(req: Request) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-hub-signature-256");

  if (!verifyMetaSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid Meta webhook signature." }, { status: 401 });
  }

  let body: any = null;
  try {
    body = rawBody ? JSON.parse(rawBody) : null;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (!body) {
    return NextResponse.json({ ok: true, processedMessages: 0, processedStatuses: 0 });
  }

  const summary = await processMetaWhatsAppWebhook(body);
  return NextResponse.json({ ok: true, ...summary });
}

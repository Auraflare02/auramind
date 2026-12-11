import { getAdminClient } from "@/lib/supabase/admin";

export const KV_CATEGORIES = {
  PAYMENT: "__auramind_payment__",
  SUBSCRIPTION: "__auramind_subscription__",
  PLATINUM_BETA: "__auramind_platinum_beta__",
  FEEDBACK: "__auramind_feedback__",
  SPENDING_STATE: "__auramind_spending_state__",
  CALL_LOG: "__auramind_call_log__",
  WHATSAPP_LOG: "__auramind_wa_log__",
} as const;

/**
 * Inserts or updates a structured record inside public.auramind_knowledge
 * so critical operational data persists across serverless invocations even before
 * optional extension migrations are applied.
 */
export async function kvUpsert(
  category: string,
  key: string,
  source: string,
  payload: Record<string, any>
): Promise<boolean> {
  const admin = getAdminClient();
  const serialized = JSON.stringify(payload);

  try {
    const { data: existing, error: selectErr } = await admin
      .from("auramind_knowledge")
      .select("id")
      .eq("goal_category", category)
      .eq("query", key)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!selectErr && existing?.id) {
      const { error: updateErr } = await admin
        .from("auramind_knowledge")
        .update({
          source,
          content: serialized,
          metadata: payload,
        })
        .eq("id", existing.id);

      return !updateErr;
    }

    const { error: insertErr } = await admin.from("auramind_knowledge").insert({
      query: key,
      goal_category: category,
      source,
      content: serialized,
      metadata: payload,
    });

    return !insertErr;
  } catch (err) {
    console.warn(`[kv-fallback] kvUpsert failed for ${category}/${key}:`, err);
    return false;
  }
}

/**
 * Retrieves a single record by category and key.
 */
export async function kvGet<T = Record<string, any>>(
  category: string,
  key: string
): Promise<T | null> {
  const admin = getAdminClient();
  try {
    const { data, error } = await admin
      .from("auramind_knowledge")
      .select("content, metadata")
      .eq("goal_category", category)
      .eq("query", key)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error || !data) return null;
    if (data.metadata && typeof data.metadata === "object") {
      return data.metadata as T;
    }
    if (typeof data.content === "string") {
      return JSON.parse(data.content) as T;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Lists stored records for a given category, optionally filtered by source (e.g., userId).
 */
export async function kvList<T = Record<string, any>>(
  category: string,
  options?: { source?: string; limit?: number }
): Promise<T[]> {
  const admin = getAdminClient();
  try {
    let q = admin
      .from("auramind_knowledge")
      .select("query, source, content, metadata, created_at")
      .eq("goal_category", category)
      .order("created_at", { ascending: false })
      .limit(options?.limit || 300);

    if (options?.source) {
      q = q.eq("source", options.source);
    }

    const { data, error } = await q;
    if (error || !Array.isArray(data)) return [];

    const seenKeys = new Set<string>();
    const results: T[] = [];

    for (const row of data) {
      const key = String(row.query || "");
      if (key && seenKeys.has(key)) continue;
      if (key) seenKeys.add(key);

      try {
        if (row.metadata && typeof row.metadata === "object") {
          results.push(row.metadata as T);
        } else if (typeof row.content === "string") {
          results.push(JSON.parse(row.content) as T);
        }
      } catch {
        // Skip malformed entry
      }
    }

    return results;
  } catch {
    return [];
  }
}

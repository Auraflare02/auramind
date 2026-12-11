import { getAdminClient } from "@/lib/supabase/admin";
import { updateUserSubscription, activatePlatinumBeta } from "@/lib/subscription/client";
import { SubscriptionTier, BillingCycle } from "@/lib/subscription/types";
import { SUBSCRIPTION_PLANS } from "@/lib/subscription/config";
import { KV_CATEGORIES, kvGet, kvList, kvUpsert } from "@/lib/supabase/kv-fallback";

export interface PaymentRequest {
  id: string;
  userId: string;
  userEmail: string;
  userName?: string;
  username?: string;
  auramindId?: string;
  tier: SubscriptionTier;
  billingCycle: BillingCycle;
  amount: number;
  currency: string;
  transactionId: string;
  status: "pending" | "approved" | "rejected";
  notes?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
  updatedAt: string;
}

// In-memory store for offline development, automated tests, and fast local reads
export const inMemoryPaymentRequests = new Map<string, PaymentRequest>();

function rowToPaymentRequest(row: any): PaymentRequest {
  return {
    id: row.id,
    userId: row.user_id,
    userEmail: row.user_email,
    userName: row.user_name || undefined,
    username: row.username || undefined,
    auramindId: row.auramind_id || undefined,
    tier: row.tier,
    billingCycle: row.billing_cycle || "monthly",
    amount: Number(row.amount) || 0,
    currency: row.currency || "INR",
    transactionId: row.transaction_id,
    status: row.status,
    notes: row.notes || undefined,
    reviewedBy: row.reviewed_by || undefined,
    reviewedAt: row.reviewed_at || undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at || row.created_at,
  };
}

function mergePaymentRequests(lists: PaymentRequest[][]): PaymentRequest[] {
  const byId = new Map<string, PaymentRequest>();
  for (const list of lists) {
    for (const item of list) {
      if (!item?.id) continue;
      const prev = byId.get(item.id);
      if (!prev) {
        byId.set(item.id, item);
      } else {
        const prevTime = Date.parse(prev.updatedAt || prev.createdAt) || 0;
        const nextTime = Date.parse(item.updatedAt || item.createdAt) || 0;
        if (nextTime >= prevTime) {
          byId.set(item.id, item);
        }
      }
    }
  }
  const merged = Array.from(byId.values());
  merged.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  return merged;
}

/**
 * Submits a new payment request with UPI transaction ID.
 */
export async function submitPaymentRequest(params: {
  userId: string;
  userEmail: string;
  tier: SubscriptionTier;
  billingCycle?: BillingCycle;
  amount?: number;
  transactionId: string;
  notes?: string;
}): Promise<{ ok: boolean; request: PaymentRequest; message: string }> {
  const admin = getAdminClient();
  const cleanTxId = (params.transactionId || "").trim();

  if (!cleanTxId || cleanTxId.length < 4) {
    throw new Error("A valid UPI Transaction ID / UTR reference number is required.");
  }

  const tier = params.tier;
  if (!SUBSCRIPTION_PLANS[tier]) {
    throw new Error(`Invalid plan tier: ${tier}`);
  }

  const plan = SUBSCRIPTION_PLANS[tier];
  const billingCycle = params.billingCycle || "monthly";
  const isBeta = tier === "beta" || tier === "platinum_beta";
  const defaultAmount = isBeta
    ? 99
    : billingCycle === "annual"
    ? plan.annualPriceMonthly * 12
    : plan.monthlyPriceIntro || plan.monthlyPriceRegular;
  const amount = params.amount && params.amount > 0 ? params.amount : defaultAmount;

  // Enforce server-side 100-user limit for Beta Programme
  if (isBeta) {
    const existingAll = await getAllPaymentRequests();
    const betaCount = existingAll.filter(
      (item) =>
        (item.tier === "beta" || item.tier === "platinum_beta") &&
        (item.status === "pending" || item.status === "approved")
    ).length;

    const maxBetaUsers = 100;
    if (betaCount >= maxBetaUsers) {
      throw new Error(
        `The AuraMind 100-User Platinum Beta Programme has reached maximum capacity (${maxBetaUsers}/${maxBetaUsers} slots reserved). Please select Gold, Platinum, or Diamond.`
      );
    }
  }

  // Resolve user profile info safely (only select core columns guaranteed to exist)
  let userName = "";
  try {
    const { data: profile } = await admin
      .from("profiles")
      .select("full_name, email")
      .eq("id", params.userId)
      .maybeSingle();

    if (profile?.full_name) {
      userName = profile.full_name;
    } else {
      const { data: authData } = await admin.auth.admin.getUserById(params.userId);
      userName = authData?.user?.user_metadata?.full_name || authData?.user?.user_metadata?.name || "";
    }
  } catch (err) {
    console.warn("[payment] Error loading profile details:", err);
  }

  const nowIso = new Date().toISOString();
  const generatedId = `pay_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;

  const newRequest: PaymentRequest = {
    id: generatedId,
    userId: params.userId,
    userEmail: params.userEmail,
    userName: userName || params.userEmail.split("@")[0],
    tier,
    billingCycle,
    amount,
    currency: "INR",
    transactionId: cleanTxId,
    status: "pending",
    notes: params.notes || undefined,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  inMemoryPaymentRequests.set(generatedId, newRequest);

  let savedToPrimaryTable = false;
  try {
    const { data, error } = await admin
      .from("payment_requests")
      .insert({
        id: generatedId,
        user_id: params.userId,
        user_email: params.userEmail,
        user_name: newRequest.userName,
        tier,
        billing_cycle: billingCycle,
        amount,
        currency: "INR",
        transaction_id: cleanTxId,
        status: "pending",
        notes: params.notes,
        created_at: nowIso,
        updated_at: nowIso,
      })
      .select("*")
      .maybeSingle();

    if (!error && data) {
      const mapped = rowToPaymentRequest(data);
      inMemoryPaymentRequests.set(mapped.id, mapped);
      savedToPrimaryTable = true;
      return {
        ok: true,
        request: mapped,
        message: "Payment submitted successfully! Admin will verify and activate your plan within 6 hours.",
      };
    }
  } catch (err) {
    console.warn("[payment] Primary table insert notice, using durable Supabase fallback:", err);
  }

  if (!savedToPrimaryTable) {
    await kvUpsert(KV_CATEGORIES.PAYMENT, generatedId, params.userId, newRequest);
  }

  return {
    ok: true,
    request: newRequest,
    message: "Payment submitted successfully! Admin will verify and activate your plan within 6 hours.",
  };
}

/**
 * Retrieves payment requests for a specific user across primary table, KV fallback, and memory.
 */
export async function getUserPaymentRequests(userId: string): Promise<PaymentRequest[]> {
  const admin = getAdminClient();
  const tableRows: PaymentRequest[] = [];

  try {
    const { data, error } = await admin
      .from("payment_requests")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (!error && Array.isArray(data)) {
      for (const row of data) tableRows.push(rowToPaymentRequest(row));
    }
  } catch (err) {
    console.warn("[payment] Error reading user requests from DB:", err);
  }

  const kvRows = await kvList<PaymentRequest>(KV_CATEGORIES.PAYMENT, { source: userId });
  const memRows = Array.from(inMemoryPaymentRequests.values()).filter((item) => item.userId === userId);

  return mergePaymentRequests([tableRows, kvRows, memRows]);
}

/**
 * Retrieves all payment requests for Admin console across primary table, KV fallback, and memory.
 */
export async function getAllPaymentRequests(filterStatus?: string): Promise<PaymentRequest[]> {
  const admin = getAdminClient();
  const tableRows: PaymentRequest[] = [];

  try {
    const { data, error } = await admin
      .from("payment_requests")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);

    if (!error && Array.isArray(data)) {
      for (const row of data) tableRows.push(rowToPaymentRequest(row));
    }
  } catch (err) {
    console.warn("[payment] Error reading all requests from DB:", err);
  }

  const kvRows = await kvList<PaymentRequest>(KV_CATEGORIES.PAYMENT, { limit: 300 });
  const memRows = Array.from(inMemoryPaymentRequests.values());
  const allMerged = mergePaymentRequests([tableRows, kvRows, memRows]);

  if (filterStatus && filterStatus !== "all") {
    return allMerged.filter((item) => item.status === filterStatus);
  }
  return allMerged;
}

async function findPaymentRequestById(requestId: string): Promise<PaymentRequest | null> {
  const mem = inMemoryPaymentRequests.get(requestId);
  if (mem) return mem;

  const admin = getAdminClient();
  try {
    const { data, error } = await admin
      .from("payment_requests")
      .select("*")
      .eq("id", requestId)
      .maybeSingle();

    if (!error && data) return rowToPaymentRequest(data);
  } catch {}

  const kvItem = await kvGet<PaymentRequest>(KV_CATEGORIES.PAYMENT, requestId);
  return kvItem;
}

/**
 * Approves a payment request and instantly activates the user's plan.
 */
export async function approvePaymentRequest(
  requestId: string,
  adminIdentifier: string = "Admin"
): Promise<{ ok: boolean; request: PaymentRequest; message: string }> {
  const admin = getAdminClient();
  const nowIso = new Date().toISOString();

  const existing = await findPaymentRequestById(requestId);
  if (!existing) {
    throw new Error(`Payment request ${requestId} not found.`);
  }

  const req: PaymentRequest = { ...existing };

  // 1. Activate the subscription for the user
  const isBeta = req.tier === "beta" || req.tier === "platinum_beta";
  if (isBeta) {
    await activatePlatinumBeta(req.userId, "approved", req.transactionId);
  } else {
    await updateUserSubscription(req.userId, req.tier, req.billingCycle);
  }

  // 2. Mark payment request as approved in memory, primary table, and KV fallback
  req.status = "approved";
  req.reviewedBy = adminIdentifier;
  req.reviewedAt = nowIso;
  req.updatedAt = nowIso;
  inMemoryPaymentRequests.set(req.id, req);

  try {
    await admin
      .from("payment_requests")
      .update({
        status: "approved",
        reviewed_by: adminIdentifier,
        reviewed_at: nowIso,
        updated_at: nowIso,
      })
      .eq("id", requestId);
  } catch {}

  await kvUpsert(KV_CATEGORIES.PAYMENT, req.id, req.userId, req);

  const successMessage = isBeta
    ? `Platinum Beta activated! User ${req.userEmail} has 20 days of complete Platinum access (up to 3 goals, 15 friends, 20 AI calls capped at 90s, WhatsApp check-ins, and Google Calendar).`
    : `Plan activated successfully! User ${req.userEmail} upgraded to ${SUBSCRIPTION_PLANS[req.tier].name}.`;

  return {
    ok: true,
    request: req,
    message: successMessage,
  };
}

/**
 * Rejects a payment request.
 */
export async function rejectPaymentRequest(
  requestId: string,
  notes?: string,
  adminIdentifier: string = "Admin"
): Promise<{ ok: boolean; request: PaymentRequest; message: string }> {
  const admin = getAdminClient();
  const nowIso = new Date().toISOString();

  const existing = await findPaymentRequestById(requestId);
  if (!existing) {
    throw new Error(`Payment request ${requestId} not found.`);
  }

  const req: PaymentRequest = {
    ...existing,
    status: "rejected",
    notes: notes || existing.notes || "Invalid transaction ID or payment not received.",
    reviewedBy: adminIdentifier,
    reviewedAt: nowIso,
    updatedAt: nowIso,
  };
  inMemoryPaymentRequests.set(req.id, req);

  try {
    await admin
      .from("payment_requests")
      .update({
        status: "rejected",
        notes: req.notes,
        reviewed_by: adminIdentifier,
        reviewed_at: nowIso,
        updated_at: nowIso,
      })
      .eq("id", requestId);
  } catch {}

  await kvUpsert(KV_CATEGORIES.PAYMENT, req.id, req.userId, req);

  return {
    ok: true,
    request: req,
    message: "Payment request marked as rejected.",
  };
}

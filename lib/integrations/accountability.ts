import { getAdminClient } from "@/lib/supabase/admin";

export interface UserCommPreferences {
  userId: string;
  phoneNumber: string | null;
  whatsappOptIn: boolean;
  callingOptIn: boolean;
  preferredCallingStart: string; // "10:00"
  preferredCallingEnd: string;   // "20:00"
  quietHoursStart: string;       // "22:00"
  quietHoursEnd: string;         // "08:00"
  preferredLanguage: "hi" | "en";
  timezone: string;              // "Asia/Kolkata"
  whatsappTemplateName?: string | null;
  lastCheckinSentAt?: string | null;
  lastCallTriggeredAt?: string | null;
}

export interface ActiveGoalContext {
  requestId?: string;
  goalTitle: string;
  category: string;
  currentDay: number;
  todayTasks: string[];
  pendingTasks: string[];
  recentCheckinsSummary: string;
}

export const inMemoryCommPrefs = new Map<string, UserCommPreferences>();

/**
 * Normalizes a phone number string into E.164 format (+[country][number]).
 * Defaults 10-digit Indian numbers to +91.
 */
export function normalizeE164Phone(raw?: string | null): string | null {
  if (!raw || typeof raw !== "string") return null;
  let cleaned = raw.trim().replace(/[\s\-\(\)\.]/g, "");
  if (!cleaned) return null;

  if (!cleaned.startsWith("+")) {
    if (/^\d{10}$/.test(cleaned)) {
      cleaned = `+91${cleaned}`;
    } else if (/^91\d{10}$/.test(cleaned)) {
      cleaned = `+${cleaned}`;
    } else {
      cleaned = `+${cleaned}`;
    }
  }

  return /^\+[1-9]\d{7,14}$/.test(cleaned) ? cleaned : null;
}

/**
 * Converts E.164 (+919876543210) or local digits to Meta WhatsApp numeric format (919876543210).
 */
export function toWhatsAppDigits(phone: string): string {
  const normalized = normalizeE164Phone(phone);
  if (normalized) return normalized.slice(1);
  return phone.replace(/\D/g, "");
}

/**
 * Computes current local hour, minute, and HH:MM in the user's IANA timezone (default: Asia/Kolkata).
 */
export function getUserLocalTime(timezone: string = "Asia/Kolkata"): {
  hour: number;
  minute: number;
  hhmm: string;
} {
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: timezone || "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).formatToParts(new Date());

    const hourRaw = Number(parts.find((p) => p.type === "hour")?.value ?? "12");
    const minuteRaw = Number(parts.find((p) => p.type === "minute")?.value ?? "0");
    const hour = hourRaw === 24 ? 0 : hourRaw;
    const minute = Number.isFinite(minuteRaw) ? minuteRaw : 0;
    const hhmm = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
    return { hour, minute, hhmm };
  } catch {
    const d = new Date();
    const hour = d.getHours();
    const minute = d.getMinutes();
    return {
      hour,
      minute,
      hhmm: `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`,
    };
  }
}

function toMinutes(hhmm: string, fallbackMinutes: number): number {
  const match = /^(\d{1,2}):(\d{2})$/.exec((hhmm || "").trim());
  if (!match) return fallbackMinutes;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h < 0 || h > 23 || m < 0 || m > 59) return fallbackMinutes;
  return h * 60 + m;
}

/**
 * Checks whether current HH:MM falls inside [start, end] (supports overnight ranges).
 */
export function isWithinTimeWindow(currentHHMM: string, startHHMM: string, endHHMM: string): boolean {
  const cur = toMinutes(currentHHMM, 12 * 60);
  const start = toMinutes(startHHMM, 10 * 60);
  const end = toMinutes(endHHMM, 20 * 60);

  if (start <= end) {
    return cur >= start && cur <= end;
  }
  return cur >= start || cur <= end;
}

/**
 * Checks whether local time is inside quiet hours (default 22:00 - 08:00).
 */
export function isQuietHoursActive(
  timezone: string = "Asia/Kolkata",
  quietStart: string = "22:00",
  quietEnd: string = "08:00"
): { active: boolean; localHour: number; localHHMM: string } {
  const { hour, hhmm } = getUserLocalTime(timezone);
  const cur = toMinutes(hhmm, hour * 60);
  const qStart = toMinutes(quietStart, 22 * 60);
  const qEnd = toMinutes(quietEnd, 8 * 60);

  const active = qStart > qEnd ? cur >= qStart || cur < qEnd : cur >= qStart && cur < qEnd;
  return { active, localHour: hour, localHHMM: hhmm };
}

function defaultPrefs(userId: string): UserCommPreferences {
  return {
    userId,
    phoneNumber: null,
    whatsappOptIn: false,
    callingOptIn: false,
    preferredCallingStart: "10:00",
    preferredCallingEnd: "20:00",
    quietHoursStart: "22:00",
    quietHoursEnd: "08:00",
    preferredLanguage: "hi",
    timezone: "Asia/Kolkata",
    whatsappTemplateName: null,
    lastCheckinSentAt: null,
    lastCallTriggeredAt: null,
  };
}

/**
 * Retrieves user communication preferences from Postgres, falling back cleanly to Auth user_metadata & memory.
 */
export async function getUserCommunicationPreferences(userId: string): Promise<UserCommPreferences> {
  const mem = inMemoryCommPrefs.get(userId);
  const admin = getAdminClient();

  try {
    const { data, error } = await admin
      .from("user_communication_preferences")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();

    if (!error && data) {
      const prefs: UserCommPreferences = {
        userId,
        phoneNumber: normalizeE164Phone(data.phone_number) || data.phone_number || null,
        whatsappOptIn: Boolean(data.whatsapp_opt_in),
        callingOptIn: Boolean(data.calling_opt_in),
        preferredCallingStart: data.preferred_calling_start || "10:00",
        preferredCallingEnd: data.preferred_calling_end || "20:00",
        quietHoursStart: data.quiet_hours_start || "22:00",
        quietHoursEnd: data.quiet_hours_end || "08:00",
        preferredLanguage: data.preferred_language === "en" ? "en" : "hi",
        timezone: data.timezone || "Asia/Kolkata",
        whatsappTemplateName: data.whatsapp_template_name || null,
        lastCheckinSentAt: data.last_checkin_sent_at || null,
        lastCallTriggeredAt: data.last_call_triggered_at || null,
      };
      inMemoryCommPrefs.set(userId, prefs);
      return prefs;
    }
  } catch {
    // Table may not be migrated yet; fall back to auth metadata
  }

  try {
    const { data: authData } = await admin.auth.admin.getUserById(userId);
    const meta = authData?.user?.user_metadata || {};
    const stored = meta.communication_preferences || {};
    const phone =
      normalizeE164Phone(stored.phoneNumber || meta.phone_number || authData?.user?.phone) ||
      null;

    const merged: UserCommPreferences = {
      ...defaultPrefs(userId),
      ...mem,
      phoneNumber: phone || mem?.phoneNumber || null,
      whatsappOptIn: typeof stored.whatsappOptIn === "boolean" ? stored.whatsappOptIn : (mem?.whatsappOptIn ?? false),
      callingOptIn: typeof stored.callingOptIn === "boolean" ? stored.callingOptIn : (mem?.callingOptIn ?? false),
      preferredCallingStart: stored.preferredCallingStart || mem?.preferredCallingStart || "10:00",
      preferredCallingEnd: stored.preferredCallingEnd || mem?.preferredCallingEnd || "20:00",
      quietHoursStart: stored.quietHoursStart || mem?.quietHoursStart || "22:00",
      quietHoursEnd: stored.quietHoursEnd || mem?.quietHoursEnd || "08:00",
      preferredLanguage: stored.preferredLanguage === "en" ? "en" : (mem?.preferredLanguage || "hi"),
      timezone: stored.timezone || mem?.timezone || "Asia/Kolkata",
      whatsappTemplateName: stored.whatsappTemplateName ?? mem?.whatsappTemplateName ?? null,
      lastCheckinSentAt: stored.lastCheckinSentAt ?? mem?.lastCheckinSentAt ?? null,
      lastCallTriggeredAt: stored.lastCallTriggeredAt ?? mem?.lastCallTriggeredAt ?? null,
    };

    inMemoryCommPrefs.set(userId, merged);
    return merged;
  } catch {
    return mem || defaultPrefs(userId);
  }
}

/**
 * Persists user communication preferences to Postgres, Auth user_metadata, and wa_contacts.
 */
export async function saveUserCommunicationPreferences(
  userId: string,
  patch: Partial<Omit<UserCommPreferences, "userId">>
): Promise<UserCommPreferences> {
  const existing = await getUserCommunicationPreferences(userId);
  const normalizedPhone =
    patch.phoneNumber !== undefined
      ? patch.phoneNumber
        ? normalizeE164Phone(patch.phoneNumber)
        : null
      : existing.phoneNumber;

  if (patch.phoneNumber && !normalizedPhone) {
    throw new Error("Please enter a valid phone number with country code (e.g. +919876543210).");
  }

  const next: UserCommPreferences = {
    ...existing,
    ...patch,
    userId,
    phoneNumber: normalizedPhone,
  };

  inMemoryCommPrefs.set(userId, next);
  const admin = getAdminClient();
  const nowIso = new Date().toISOString();

  // 1. Persist in user_communication_preferences table if available
  try {
    await admin.from("user_communication_preferences").upsert(
      {
        user_id: userId,
        phone_number: next.phoneNumber,
        whatsapp_opt_in: next.whatsappOptIn,
        calling_opt_in: next.callingOptIn,
        preferred_calling_start: next.preferredCallingStart,
        preferred_calling_end: next.preferredCallingEnd,
        quiet_hours_start: next.quietHoursStart,
        quiet_hours_end: next.quietHoursEnd,
        preferred_language: next.preferredLanguage,
        timezone: next.timezone,
        whatsapp_template_name: next.whatsappTemplateName || null,
        last_checkin_sent_at: next.lastCheckinSentAt || null,
        last_call_triggered_at: next.lastCallTriggeredAt || null,
        updated_at: nowIso,
      },
      { onConflict: "user_id" }
    );
  } catch {
    // Non-blocking fallback
  }

  // 2. Sync phone number onto profiles if column exists
  if (next.phoneNumber) {
    try {
      await admin
        .from("profiles")
        .update({ phone_number: next.phoneNumber, updated_at: nowIso })
        .eq("id", userId);
    } catch {
      // Non-blocking
    }
  }

  // 3. Always mirror into auth.users.user_metadata so settings survive even before DDL migration
  try {
    const { data: authData } = await admin.auth.admin.getUserById(userId);
    const prevMeta = authData?.user?.user_metadata || {};
    await admin.auth.admin.updateUserById(userId, {
      user_metadata: {
        ...prevMeta,
        phone_number: next.phoneNumber,
        communication_preferences: {
          phoneNumber: next.phoneNumber,
          whatsappOptIn: next.whatsappOptIn,
          callingOptIn: next.callingOptIn,
          preferredCallingStart: next.preferredCallingStart,
          preferredCallingEnd: next.preferredCallingEnd,
          quietHoursStart: next.quietHoursStart,
          quietHoursEnd: next.quietHoursEnd,
          preferredLanguage: next.preferredLanguage,
          timezone: next.timezone,
          whatsappTemplateName: next.whatsappTemplateName,
          lastCheckinSentAt: next.lastCheckinSentAt,
          lastCallTriggeredAt: next.lastCallTriggeredAt,
        },
      },
    });
  } catch {
    // Non-blocking
  }

  // 4. Sync contact into existing wa_contacts table so Meta WhatsApp knows user's name & active goal
  if (next.phoneNumber) {
    try {
      const waPhone = toWhatsAppDigits(next.phoneNumber);
      const goalCtx = await loadUserActiveGoalContext(userId);
      const { data: profile } = await admin
        .from("profiles")
        .select("full_name, email")
        .eq("id", userId)
        .maybeSingle();

      await admin.from("wa_contacts").upsert(
        {
          phone: waPhone,
          name: profile?.full_name || profile?.email?.split("@")[0] || "AuraMind User",
          goal: goalCtx.goalTitle,
        },
        { onConflict: "phone" }
      );
    } catch {
      // Non-blocking if wa_contacts constraints differ
    }
  }

  return next;
}

/**
 * Loads the user's most recent active goal, current day, scheduled blocks, and recent check-ins.
 */
export async function loadUserActiveGoalContext(userId: string): Promise<ActiveGoalContext> {
  const admin = getAdminClient();

  try {
    const { data: reqRow } = await admin
      .from("requests")
      .select("id, category, started_at, context, plan, status")
      .eq("user_id", userId)
      .in("status", ["ready", "pending"])
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!reqRow) {
      return {
        goalTitle: "Build daily consistency with AuraMind",
        category: "Productivity",
        currentDay: 1,
        todayTasks: ["Complete your priority deep-focus block", "Log today's progress check-in"],
        pendingTasks: ["Complete your priority deep-focus block"],
        recentCheckinsSummary: "No check-ins recorded yet.",
      };
    }

    let currentDay = 1;
    if (reqRow.started_at) {
      currentDay = Math.min(30, Math.max(1, Math.floor((Date.now() - Date.parse(reqRow.started_at)) / 864e5) + 1));
    }

    const dayPlan = reqRow.plan?.days?.[currentDay - 1] || reqRow.plan?.days?.[0];
    const blocks: any[] = Array.isArray(dayPlan?.blocks) ? dayPlan.blocks : [];
    const todayTasks = blocks.map((b) => `${b.start || ""}${b.end ? `-${b.end}` : ""}: ${b.activity || "Focus block"}`.trim());

    const { data: checkins } = await admin
      .from("checkins")
      .select("day, planned, actual, status, focused_min")
      .eq("request_id", reqRow.id)
      .order("created_at", { ascending: false })
      .limit(5);

    const recent = Array.isArray(checkins) ? checkins : [];
    const completedNames = new Set(
      recent.filter((c) => c.day === currentDay && c.status === "done").map((c) => String(c.planned || "").toLowerCase())
    );
    const pendingTasks = blocks
      .filter((b) => !completedNames.has(String(b.activity || "").toLowerCase()))
      .map((b) => String(b.activity || "Focus block"));

    const summary =
      recent.length > 0
        ? recent
            .map((c) => `Day ${c.day}: ${c.planned} (${c.status}${c.focused_min ? `, ${c.focused_min}m` : ""})`)
            .join("; ")
        : "No check-ins recorded yet today.";

    return {
      requestId: reqRow.id,
      goalTitle: reqRow.context?.goal || "Your 30-Day AuraMind Goal",
      category: reqRow.category || "Productivity",
      currentDay,
      todayTasks: todayTasks.length > 0 ? todayTasks : ["Work on your scheduled Day " + currentDay + " milestone"],
      pendingTasks: pendingTasks.length > 0 ? pendingTasks : ["Review today's completed tasks and plan tomorrow"],
      recentCheckinsSummary: summary,
    };
  } catch {
    return {
      goalTitle: "Your 30-Day AuraMind Goal",
      category: "Productivity",
      currentDay: 1,
      todayTasks: ["Complete today's core focus block"],
      pendingTasks: ["Complete today's core focus block"],
      recentCheckinsSummary: "No check-ins recorded yet.",
    };
  }
}

/**
 * Finds an AuraMind user by incoming phone number (for Meta WhatsApp webhook attribution).
 */
export async function findUserByPhoneNumber(phone: string): Promise<{ userId: string; fullName?: string } | null> {
  const normalized = normalizeE164Phone(phone);
  const digits = toWhatsAppDigits(phone);
  if (!normalized && !digits) return null;

  const admin = getAdminClient();

  try {
    const candidates = [normalized, digits, `+${digits}`].filter(Boolean) as string[];
    const { data: prefRow } = await admin
      .from("user_communication_preferences")
      .select("user_id")
      .in("phone_number", candidates)
      .limit(1)
      .maybeSingle();

    if (prefRow?.user_id) {
      const { data: prof } = await admin.from("profiles").select("full_name").eq("id", prefRow.user_id).maybeSingle();
      return { userId: prefRow.user_id, fullName: prof?.full_name || undefined };
    }
  } catch {
    // Table might not exist yet
  }

  try {
    const candidates = [normalized, digits, `+${digits}`].filter(Boolean) as string[];
    const { data: profRow } = await admin
      .from("profiles")
      .select("id, full_name")
      .in("phone_number", candidates)
      .limit(1)
      .maybeSingle();

    if (profRow?.id) {
      return { userId: profRow.id, fullName: profRow.full_name || undefined };
    }
  } catch {
    // Ignore
  }

  // Fallback: check in-memory preferences
  for (const [uid, prefs] of Array.from(inMemoryCommPrefs.entries())) {
    if (prefs.phoneNumber && toWhatsAppDigits(prefs.phoneNumber) === digits) {
      return { userId: uid };
    }
  }

  return null;
}

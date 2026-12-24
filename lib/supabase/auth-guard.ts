import type { User } from "@supabase/supabase-js";
import { db, maybeOk } from "@/lib/db";
import { J, isRequestCode, isUuid } from "@/lib/http";
import { createClient as createServerClient } from "@/lib/supabase/server";

type AuthSuccess = { ok: true; user: User };
type AuthFailure = { ok: false; response: Response };

/**
 * Verifies the caller has an active Supabase Auth session.
 * Returns 401 J response if unauthenticated.
 */
export async function requireAuthUser(): Promise<AuthSuccess | AuthFailure> {
  try {
    const supabaseServer = createServerClient();
    const {
      data: { user },
      error,
    } = await supabaseServer.auth.getUser();

    if (error || !user) {
      return {
        ok: false,
        response: J({ error: "Authentication required. Please sign in to continue." }, 401),
      };
    }

    return { ok: true, user };
  } catch {
    return {
      ok: false,
      response: J({ error: "Authentication check failed. Please sign in." }, 401),
    };
  }
}

type GoalAuthSuccess<T = any> = { ok: true; user: User; goal: T };

export function isGoalFrozen(goal: any): boolean {
  return Boolean(goal?.context?.is_frozen);
}

/**
 * Deletes a goal and its dependent child rows cleanly.
 */
export async function deleteGoalCascade(requestId: string): Promise<void> {
  const client = db();
  const childTables = [
    "checkins",
    "auramind_focus_sessions",
    "auramind_messages",
    "auramind_run_reports",
    "auramind_goal_runs",
  ];

  await Promise.all(
    childTables.map(async (table) => {
      try {
        await client.from(table).delete().eq("request_id", requestId);
      } catch {
        // Ignore if optional child table is absent
      }
    })
  );

  const { error } = await client.from("requests").delete().eq("id", requestId);
  if (error) {
    throw new Error(error.message || "Failed to delete goal.");
  }
}

/**
 * Verifies the caller is signed in AND owns the target goal request
 * (or is an accepted friend when `allowFriendShared` is enabled).
 */
export async function requireAuthorizedGoal(
  idOrCode: string,
  options: {
    select?: string;
    allowCodeLookup?: boolean;
    allowFriendShared?: boolean;
    blockIfFrozen?: boolean;
    deniedMessage?: string;
  } = {}
): Promise<GoalAuthSuccess | AuthFailure> {
  const auth = await requireAuthUser();
  if (!auth.ok) return auth;

  const client = db();
  const selectCols = options.select || "*";
  let query = client.from("requests").select(selectCols);

  if (isUuid(idOrCode)) {
    query = query.eq("id", idOrCode);
  } else if (options.allowCodeLookup && isRequestCode(idOrCode)) {
    query = query.eq("request_code", idOrCode);
  } else if (options.allowCodeLookup) {
    query = query.or(`id.eq.${idOrCode},request_code.eq.${idOrCode}`);
  } else {
    return { ok: false, response: J({ error: "Invalid request ID." }, 400) };
  }

  const res = await query.maybeSingle();
  const goal = maybeOk(res);
  if (!goal) {
    return { ok: false, response: J({ error: "Goal request not found." }, 404) };
  }

  const ownerId = (goal as any).user_id as string | null | undefined;
  if (ownerId === auth.user.id) {
    if (options.blockIfFrozen && isGoalFrozen(goal)) {
      return {
        ok: false,
        response: J(
          {
            error:
              "This goal is currently frozen by an administrator and cannot be modified right now.",
          },
          403
        ),
      };
    }
    return { ok: true, user: auth.user, goal };
  }

  if (options.allowFriendShared && ownerId && (goal as any).is_shared_with_friends) {
    try {
      const { data: friendship } = await client
        .from("friendships")
        .select("id")
        .or(`and(user_id.eq.${ownerId},friend_id.eq.${auth.user.id}),and(user_id.eq.${auth.user.id},friend_id.eq.${ownerId})`)
        .eq("status", "accepted")
        .maybeSingle();

      if (friendship) {
        return { ok: true, user: auth.user, goal };
      }
    } catch {
      // Fail closed on friendship lookup failure
    }
  }

  return {
    ok: false,
    response: J(
      {
        error:
          options.deniedMessage ||
          "Access denied. This goal belongs to another account.",
      },
      403
    ),
  };
}

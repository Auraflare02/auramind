import type { CookieOptions } from "@supabase/ssr";

// 400 days (maximum cookie persistence allowed by modern browsers per RFC 6265bis)
export const PERSISTENT_SESSION_MAX_AGE = 400 * 24 * 60 * 60;

export function buildPersistentCookieOptions(
  name: string,
  value: string,
  options?: CookieOptions,
  isSecure?: boolean
): CookieOptions {
  const resolveSecure =
    isSecure !== undefined
      ? isSecure
      : options?.secure !== undefined
        ? options.secure
        : process.env.NODE_ENV === "production";

  const isRemoving = value === "" || options?.maxAge === 0;
  if (isRemoving) {
    return {
      ...options,
      path: options?.path ?? "/",
      sameSite: options?.sameSite ?? "lax",
      secure: resolveSecure,
      maxAge: 0,
    };
  }

  // Keep short-lived PKCE code verifiers untouched except path/sameSite/secure defaults
  if (name.includes("code-verifier")) {
    return {
      ...options,
      path: options?.path ?? "/",
      sameSite: options?.sameSite ?? "lax",
      secure: resolveSecure,
    };
  }

  return {
    ...options,
    path: options?.path ?? "/",
    sameSite: options?.sameSite ?? "lax",
    secure: resolveSecure,
    maxAge: Math.max(options?.maxAge ?? 0, PERSISTENT_SESSION_MAX_AGE),
  };
}

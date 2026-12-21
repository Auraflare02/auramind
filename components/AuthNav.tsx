"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { IconUsers } from "@/components/ui/Icons";

interface UserInfo {
  id: string;
  email: string | null;
  name: string;
  avatarUrl: string | null;
}

export default function AuthNav() {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [pendingRequests, setPendingRequests] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch("/api/auth/user");
        if (!res.ok) {
          setUser(null);
          return;
        }

        const data = await res.json();
        const u = data.user;

        if (u) {
          const name =
            data.profile?.full_name ||
            u.user_metadata?.full_name ||
            u.user_metadata?.name ||
            u.email?.split("@")[0] ||
            "Pioneer";
          const avatarUrl =
            data.profile?.avatar_url ||
            u.user_metadata?.avatar_url ||
            u.user_metadata?.picture ||
            null;

          setUser({
            id: u.id,
            email: u.email || null,
            name,
            avatarUrl,
          });

          try {
            const fRes = await fetch("/api/friends/data");
            if (fRes.ok) {
              const fData = await fRes.json();
              if (Array.isArray(fData.incomingRequests)) {
                setPendingRequests(fData.incomingRequests.length);
              }
            }
          } catch {
            // Silently ignore network warning
          }
        } else {
          setUser(null);
        }
      } catch {
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    }

    checkAuth();
  }, []);

  if (isLoading) {
    return (
      <div
        className="skeleton"
        style={{
          width: "88px",
          height: "40px",
          borderRadius: "9999px",
        }}
      />
    );
  }

  if (user) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <Link
          href="/friends"
          aria-label="Friends & Social Accountability"
          title="Friends & Social Accountability"
          style={{
            position: "relative",
            width: "40px",
            height: "40px",
            borderRadius: "9999px",
            backgroundColor: "var(--glass-2)",
            border: "1px solid var(--border-subtle)",
            color: "var(--text-display)",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            textDecoration: "none",
            transition: "all var(--transition-fast)",
          }}
        >
          <IconUsers size={16} />
          {pendingRequests > 0 && (
            <span
              style={{
                position: "absolute",
                top: "-3px",
                right: "-3px",
                backgroundColor: "var(--accent-solid)",
                color: "var(--accent-solid-text)",
                fontSize: "0.65rem",
                fontWeight: 800,
                borderRadius: "9999px",
                minWidth: "17px",
                height: "17px",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "0 4px",
                lineHeight: 1,
              }}
            >
              {pendingRequests}
            </span>
          )}
        </Link>

        <Link
          href="/dashboard"
          className="am-btn am-btn-primary am-btn-glow"
          style={{
            minHeight: "40px",
            padding: "6px 16px",
            fontSize: "0.84rem",
            gap: "8px",
          }}
        >
          {user.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt={user.name}
              referrerPolicy="no-referrer"
              style={{
                width: "20px",
                height: "20px",
                borderRadius: "50%",
                objectFit: "cover",
              }}
            />
          ) : (
            <span className="am-pulse-dot" />
          )}
          <span>Dashboard</span>
        </Link>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
      <Link
        href="/login"
        className="am-btn am-btn-primary am-btn-glow"
        style={{
          minHeight: "40px",
          padding: "7px 20px",
          fontSize: "0.86rem",
        }}
      >
        Login
      </Link>
    </div>
  );
}

"use client";

import { useEffect, useRef } from "react";

const PING_INTERVAL_MS = 15 * 60 * 1000; // Check/refresh every 15 minutes
const MIN_RESUME_GAP_MS = 90 * 1000; // Throttle focus/visibility checks to once per 90s

export default function SessionKeepAlive() {
  const lastPingRef = useRef<number>(0);
  const inFlightRef = useRef<boolean>(false);

  useEffect(() => {
    let active = true;

    async function keepSessionAlive(force = false) {
      if (!active || inFlightRef.current) return;
      const now = Date.now();
      if (!force && now - lastPingRef.current < MIN_RESUME_GAP_MS) {
        return;
      }

      inFlightRef.current = true;
      lastPingRef.current = now;
      try {
        await fetch("/api/auth/keepalive", {
          method: "GET",
          cache: "no-store",
          credentials: "same-origin",
        });
      } catch {
        // Ignore transient network drops; next focus/interval retries silently
      } finally {
        inFlightRef.current = false;
      }
    }

    const initialTimer = setTimeout(() => {
      keepSessionAlive(true);
    }, 2500);

    const intervalId = setInterval(() => {
      keepSessionAlive(false);
    }, PING_INTERVAL_MS);

    const handleResume = () => {
      if (document.visibilityState === "visible") {
        keepSessionAlive(false);
      }
    };

    const handleFocus = () => {
      keepSessionAlive(false);
    };

    document.addEventListener("visibilitychange", handleResume);
    window.addEventListener("focus", handleFocus);
    window.addEventListener("online", handleFocus);

    return () => {
      active = false;
      clearTimeout(initialTimer);
      clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleResume);
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("online", handleFocus);
    };
  }, []);

  return null;
}

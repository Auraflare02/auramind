"use client";

import { useEffect, useState } from "react";
import { AuraMindSymbol } from "@/components/AuraMindBrand";

/**
 * First-visit branded entrance curtain inspired by nocturnal editorial loaders.
 * Plays at most once per browser session (~1.4s total) and stays disabled under prefers-reduced-motion.
 */
export function IntroCurtain() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const alreadyShown = sessionStorage.getItem("auramind_intro_seen");
      if (reduced || alreadyShown) return;

      sessionStorage.setItem("auramind_intro_seen", "1");
      setVisible(true);
      const timer = setTimeout(() => setVisible(false), 1650);
      return () => clearTimeout(timer);
    } catch {
      // Ignore storage errors silently
    }
  }, []);

  if (!visible) return null;

  return (
    <div className="am-intro-curtain" aria-hidden="true">
      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        <AuraMindSymbol size={36} alt="" />
        <span
          className="font-display"
          style={{
            fontSize: "1.45rem",
            fontWeight: 800,
            letterSpacing: "-0.03em",
            color: "var(--text-display)",
          }}
        >
          AURA<span style={{ color: "var(--accent-primary)" }}>MIND</span>
        </span>
      </div>
      <div className="am-intro-bar-track">
        <div className="am-intro-bar-fill" />
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { IconSun, IconMoon } from "@/components/ui/Icons";

export default function ThemeToggle() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    try {
      const storedTheme = localStorage.getItem("auramind_theme");
      const initialTheme: "dark" | "light" =
        storedTheme === "light" || storedTheme === "dark" ? storedTheme : "dark";
      setTheme(initialTheme);
      document.documentElement.setAttribute("data-theme", initialTheme);
      document.documentElement.classList.remove("dark", "light");
      document.documentElement.classList.add(initialTheme);
    } catch {
      // Storage blocked fallback
    }
    setMounted(true);
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    try {
      localStorage.setItem("auramind_theme", nextTheme);
      document.documentElement.setAttribute("data-theme", nextTheme);
      document.documentElement.classList.remove("dark", "light");
      document.documentElement.classList.add(nextTheme);
      const bg = getComputedStyle(document.documentElement).getPropertyValue("--bg-primary").trim();
      const metaThemeColor = document.querySelector('meta[name="theme-color"]');
      if (metaThemeColor && bg) {
        metaThemeColor.setAttribute("content", bg);
      }
    } catch {
      // Ignore storage errors
    }
  };

  if (!mounted) {
    return (
      <div
        style={{
          width: "40px",
          height: "40px",
          borderRadius: "9999px",
          backgroundColor: "var(--glass-2)",
          border: "1px solid var(--border-subtle)",
          opacity: 0,
        }}
        aria-hidden="true"
      />
    );
  }

  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      aria-pressed={!isDark}
      title={isDark ? "Switch to Warm Bone Light mode" : "Switch to Nocturnal Dark mode"}
      className="am-btn-glass"
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: "40px",
        height: "40px",
        borderRadius: "9999px",
        backgroundColor: "var(--glass-2)",
        border: "1px solid var(--border-subtle)",
        color: "var(--accent-primary)",
        cursor: "pointer",
        flexShrink: 0,
        transition: "all var(--transition-fast)",
      }}
    >
      {isDark ? <IconSun size={16} /> : <IconMoon size={16} />}
    </button>
  );
}

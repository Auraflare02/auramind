import React from "react";
import Link from "next/link";
import { AuraMindLogo } from "@/components/AuraMindBrand";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer
      className="workspace-footer"
      style={{
        borderTop: "1px solid var(--border-subtle)",
        backgroundColor: "var(--bg-primary)",
        paddingTop: "72px",
        paddingBottom: "36px",
        marginTop: "auto",
        overflow: "hidden",
      }}
    >
      <div className="container-wide">
        {/* Top 4-Column Store/Platform Directory matching Kaze Scripts proportions */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "40px",
            marginBottom: "56px",
          }}
        >
          {/* Brand Column */}
          <div style={{ maxWidth: "340px" }}>
            <div style={{ marginBottom: "14px" }}>
              <AuraMindLogo height={26} compactOnMobile={false} />
            </div>
            <p
              style={{
                fontSize: "0.875rem",
                color: "var(--text-secondary)",
                lineHeight: 1.65,
                marginBottom: "16px",
              }}
            >
              Your Personal AI Accountability Assistant. Built for consistent execution with 30-day adaptive plans, WhatsApp check-ins, and AI calling in Hindi &amp; English.
            </p>
            <span
              className="am-badge am-badge-accent"
              style={{ fontSize: "0.72rem" }}
            >
              <span className="am-pulse-dot" />
              <span>Beta Cohort Live &bull; India-First</span>
            </span>
          </div>

          {/* Platform Column */}
          <div>
            <div
              style={{
                fontSize: "0.76rem",
                fontWeight: 700,
                color: "var(--text-display)",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                marginBottom: "14px",
              }}
            >
              Platform
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <Link href="/beta" style={{ color: "var(--accent-primary)", fontSize: "0.875rem", textDecoration: "none", fontWeight: 700 }}>
                ₹99 Platinum Beta
              </Link>
              <Link href="/features" style={{ color: "var(--text-secondary)", fontSize: "0.875rem", textDecoration: "none" }}>
                Features Overview
              </Link>
              <Link href="/ai-goal-planner" style={{ color: "var(--text-secondary)", fontSize: "0.875rem", textDecoration: "none" }}>
                AI Goal Planner
              </Link>
              <Link href="/ai-accountability" style={{ color: "var(--text-secondary)", fontSize: "0.875rem", textDecoration: "none" }}>
                AI Accountability
              </Link>
              <Link href="/pricing" style={{ color: "var(--text-secondary)", fontSize: "0.875rem", textDecoration: "none" }}>
                Pricing &amp; Plans
              </Link>
            </div>
          </div>

          {/* Workspace Column */}
          <div>
            <div
              style={{
                fontSize: "0.76rem",
                fontWeight: 700,
                color: "var(--text-display)",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                marginBottom: "14px",
              }}
            >
              Workspace
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <Link href="/#create-goal" style={{ color: "var(--text-secondary)", fontSize: "0.875rem", textDecoration: "none" }}>
                Create 30-Day Goal
              </Link>
              <Link href="/dashboard" style={{ color: "var(--text-secondary)", fontSize: "0.875rem", textDecoration: "none" }}>
                Dashboard
              </Link>
              <Link href="/chat" style={{ color: "var(--text-secondary)", fontSize: "0.875rem", textDecoration: "none" }}>
                AI Assistant
              </Link>
              <Link href="/friends" style={{ color: "var(--text-secondary)", fontSize: "0.875rem", textDecoration: "none" }}>
                Friends Circle
              </Link>
              <Link href="/community" style={{ color: "var(--text-secondary)", fontSize: "0.875rem", textDecoration: "none" }}>
                Live Community
              </Link>
            </div>
          </div>

          {/* Resources & Legal Column */}
          <div>
            <div
              style={{
                fontSize: "0.76rem",
                fontWeight: 700,
                color: "var(--text-display)",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                marginBottom: "14px",
              }}
            >
              Company &amp; Help
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <Link href="/about" style={{ color: "var(--text-secondary)", fontSize: "0.875rem", textDecoration: "none" }}>
                About AuraMind
              </Link>
              <Link href="/blog" style={{ color: "var(--text-secondary)", fontSize: "0.875rem", textDecoration: "none" }}>
                Productivity Blog
              </Link>
              <Link href="/faq" style={{ color: "var(--text-secondary)", fontSize: "0.875rem", textDecoration: "none" }}>
                FAQ &amp; Help
              </Link>
              <Link href="/contact" style={{ color: "var(--text-secondary)", fontSize: "0.875rem", textDecoration: "none" }}>
                Contact Support
              </Link>
              <Link href="/terms" style={{ color: "var(--text-secondary)", fontSize: "0.875rem", textDecoration: "none" }}>
                Terms &amp; Privacy
              </Link>
            </div>
          </div>
        </div>

        {/* Full-Width Atmospheric Outlined Wordmark (Kaze Bottom Signature) */}
        <div
          aria-hidden="true"
          style={{
            position: "relative",
            width: "100%",
            paddingTop: "12px",
            paddingBottom: "28px",
            userSelect: "none",
            pointerEvents: "none",
          }}
        >
          <svg
            viewBox="0 0 1200 185"
            width="100%"
            preserveAspectRatio="xMidYMid meet"
            style={{ display: "block", overflow: "visible" }}
          >
            <defs>
              <linearGradient id="auramindWordmarkFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.22" />
                <stop offset="55%" stopColor="var(--text-display)" stopOpacity="0.06" />
                <stop offset="100%" stopColor="var(--bg-primary)" stopOpacity="0.01" />
              </linearGradient>
              <linearGradient id="auramindWordmarkStroke" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.5" />
                <stop offset="50%" stopColor="var(--text-display)" stopOpacity="0.2" />
                <stop offset="100%" stopColor="var(--accent-primary)" stopOpacity="0.35" />
              </linearGradient>
            </defs>
            <text
              x="50%"
              y="156"
              textAnchor="middle"
              fill="url(#auramindWordmarkFill)"
              stroke="url(#auramindWordmarkStroke)"
              strokeWidth="1.5"
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 900,
                fontSize: "194px",
                letterSpacing: "-0.04em",
              }}
            >
              AURAMIND
            </text>
          </svg>
        </div>

        {/* Bottom Legal & Motto Bar */}
        <div
          style={{
            borderTop: "1px solid var(--border-subtle)",
            paddingTop: "24px",
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "16px",
            fontSize: "0.8rem",
            color: "var(--text-muted)",
          }}
        >
          <div>
            &copy; {year} AuraMind &bull; &ldquo;Don&rsquo;t plan a perfect day. Build a system that learns your real one.&rdquo;
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "20px" }}>
            <Link href="/privacy-policy" style={{ color: "var(--text-muted)", textDecoration: "none" }}>
              Privacy Policy
            </Link>
            <Link href="/refund-policy" style={{ color: "var(--text-muted)", textDecoration: "none" }}>
              Refund Policy
            </Link>
            <Link href="/terms" style={{ color: "var(--text-muted)", textDecoration: "none" }}>
              Terms &amp; Conditions
            </Link>
            <Link href="/login" style={{ color: "var(--text-muted)", textDecoration: "none" }}>
              Account Login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

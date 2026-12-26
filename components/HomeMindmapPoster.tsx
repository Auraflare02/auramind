"use client";

import Link from "next/link";
import { AuraMindSymbol } from "@/components/AuraMindBrand";
import {
  Badge,
  ButtonLink,
  IconCalendar,
  IconPhone,
  IconSparkles,
  IconZap,
} from "@/components/ui";

const MINDMAP_NODES = [
  {
    id: "plan",
    step: "01",
    title: "30-Day AI Plan",
    desc: "Small 20–35 min daily tasks built around your real schedule.",
    icon: <IconSparkles size={18} />,
    side: "left",
  },
  {
    id: "checkins",
    step: "02",
    title: "WhatsApp & AI Calls",
    desc: "Friendly reminders in Hindi & English so you never drift.",
    icon: <IconPhone size={18} />,
    side: "left",
  },
  {
    id: "recovery",
    step: "03",
    title: "Missed-Task Recovery",
    desc: "Busy day? Your plan rebalances automatically without guilt.",
    icon: <IconCalendar size={18} />,
    side: "right",
  },
  {
    id: "progress",
    step: "04",
    title: "Focus, XP & Friends",
    desc: "Built-in focus timer, daily reports & accountability partners.",
    icon: <IconZap size={18} />,
    side: "right",
  },
];

export default function HomeMindmapPoster() {
  const leftNodes = MINDMAP_NODES.filter((n) => n.side === "left");
  const rightNodes = MINDMAP_NODES.filter((n) => n.side === "right");

  return (
    <section
      className="am-section-glow"
      style={{
        paddingTop: "56px",
        paddingBottom: "64px",
        borderBottom: "1px solid var(--border-subtle)",
      }}
    >
      <div className="container-wide">
        {/* Clean Centered Header */}
        <div style={{ textAlign: "center", maxWidth: "680px", margin: "0 auto 40px" }}>
          <div
            className="am-eyebrow"
            style={{ justifyContent: "center", marginBottom: "16px", flexWrap: "wrap" }}
          >
            <span className="am-pulse-dot" />
            <span style={{ color: "var(--accent-primary)" }}>AuraMind AI</span>
            <span style={{ color: "var(--text-dim)" }}>/</span>
            <span>Personal Accountability</span>
          </div>

          <h1
            className="display-title"
            style={{
              fontSize: "clamp(2rem, 4.8vw, 3.6rem)",
              lineHeight: 1.02,
              letterSpacing: "-0.03em",
              marginBottom: "14px",
            }}
          >
            Stop setting goals.{" "}
            <span style={{ color: "var(--accent-primary)" }}>Follow through daily.</span>
          </h1>

          <p
            style={{
              margin: "0 auto",
              fontSize: "1rem",
              color: "var(--text-secondary)",
              maxWidth: "540px",
              lineHeight: 1.6,
            }}
          >
            Turn any goal into small daily steps with AI planning, WhatsApp &amp; phone check-ins, and instant recovery.
          </p>
        </div>

        {/* Mindmap Poster Card */}
        <div
          className="am-card-glass"
          style={{
            padding: "clamp(20px, 4vw, 40px)",
            borderRadius: "24px",
            border: "1px solid rgba(255, 214, 0, 0.22)",
            background:
              "radial-gradient(circle at 50% 50%, rgba(255, 214, 0, 0.08) 0%, rgba(16, 16, 22, 0.92) 62%)",
            maxWidth: "1060px",
            margin: "0 auto",
          }}
        >
          <div className="am-mindmap-poster">
            {/* Left Branches */}
            <div className="am-mindmap-col">
              {leftNodes.map((node) => (
                <div key={node.id} className="am-mindmap-node">
                  <div className="am-mindmap-node-head">
                    <span className="am-mindmap-icon">{node.icon}</span>
                    <span className="font-mono text-xs" style={{ color: "var(--accent-primary)", fontWeight: 700 }}>
                      {node.step}
                    </span>
                  </div>
                  <h2 style={{ fontSize: "1.05rem", margin: "0 0 6px", color: "var(--text-display)" }}>
                    {node.title}
                  </h2>
                  <p style={{ margin: 0, fontSize: "0.86rem", color: "var(--text-secondary)", lineHeight: 1.5 }}>
                    {node.desc}
                  </p>
                </div>
              ))}
            </div>

            {/* Center Hub */}
            <div className="am-mindmap-hub">
              <div className="am-mindmap-hub-ring">
                <AuraMindSymbol size={52} alt="AuraMind AI" />
              </div>
              <Badge variant="accent" dot>
                Your Goal Hub
              </Badge>
              <div
                style={{
                  fontSize: "1.18rem",
                  fontWeight: 800,
                  color: "var(--text-display)",
                  textAlign: "center",
                }}
              >
                1 Goal &rarr; Daily Action
              </div>
              <p
                style={{
                  margin: 0,
                  fontSize: "0.82rem",
                  color: "var(--text-muted)",
                  textAlign: "center",
                  maxWidth: "200px",
                  lineHeight: 1.5,
                }}
              >
                Everything connects to keep you consistent every single day.
              </p>
            </div>

            {/* Right Branches */}
            <div className="am-mindmap-col">
              {rightNodes.map((node) => (
                <div key={node.id} className="am-mindmap-node">
                  <div className="am-mindmap-node-head">
                    <span className="am-mindmap-icon">{node.icon}</span>
                    <span className="font-mono text-xs" style={{ color: "var(--accent-primary)", fontWeight: 700 }}>
                      {node.step}
                    </span>
                  </div>
                  <h2 style={{ fontSize: "1.05rem", margin: "0 0 6px", color: "var(--text-display)" }}>
                    {node.title}
                  </h2>
                  <p style={{ margin: 0, fontSize: "0.86rem", color: "var(--text-secondary)", lineHeight: 1.5 }}>
                    {node.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Poster Footer CTAs */}
          <div
            style={{
              marginTop: "32px",
              paddingTop: "24px",
              borderTop: "1px solid var(--border-subtle)",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: "14px",
              flexWrap: "wrap",
            }}
          >
            <ButtonLink href="#create-goal" variant="primary" size="lg" arrowBadge>
              Create Your Goal
            </ButtonLink>
            <ButtonLink href="/chat" variant="glass" size="lg">
              24/7 AI Chatbot
            </ButtonLink>
            <ButtonLink href="/beta" variant="glass" size="lg">
              Join ₹99 Beta
            </ButtonLink>
            <Link
              href="/pricing"
              style={{
                fontSize: "0.88rem",
                fontWeight: 600,
                color: "var(--text-secondary)",
                textDecoration: "none",
                padding: "8px 6px",
              }}
            >
              View Plans &rarr;
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

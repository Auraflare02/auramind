"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Badge,
  ButtonLink,
  Card,
  IconBarChart,
  IconCalendar,
  IconClock,
  IconMessage,
  IconPhone,
  IconPlus,
  IconShield,
  IconTarget,
  IconUsers,
  IconZap,
  SectionHeader,
} from "@/components/ui";

const BETA_FAQS = [
  {
    q: "What features are included in the ₹99 Beta Programme?",
    a: "Every approved beta participant receives the complete AuraMind Platinum experience for 20 days: up to 3 concurrent active goals, up to 15 accountability friends, hourly WhatsApp check-ins, AI voice calling agent (up to 20 calls in Hindi/English, max 90s each), basic Google Calendar scheduling, focus timer with distraction logging, XP levels, and advanced weekly reports. Access does not include Diamond-level quotas (25 goals, 50 friends, 25 calls).",
  },
  {
    q: "What happens after the 20 days are over?",
    a: "There are zero auto-renewals or unexpected charges. After 20 days, your Platinum Beta access expires automatically while your goal history, check-in logs, and records stay safely saved in your account. You can choose Gold (₹199/mo), Platinum (₹399/mo), or Diamond (₹1,299/mo) anytime.",
  },
  {
    q: "How does payment verification work?",
    a: "You scan our official Google Pay UPI QR code for ₹99 and submit your 12-digit UPI Transaction ID (UTR). Our team verifies the bank transaction within 6 hours and activates your 20-day Platinum Beta access.",
  },
  {
    q: "What is the status of AI voice calling and WhatsApp check-ins?",
    a: "WhatsApp check-ins activate for beta participants with valid numbers and explicit opt-in during active hours (08:00–22:00). AI voice calling is capped at 20 calls per beta user with an automatic 90-second cutoff.",
  },
  {
    q: "What if I encounter a bug or confusing screen?",
    a: "Use the integrated Feedback dialog right inside your Dashboard. Submissions go directly to engineering with priority triage.",
  },
];

export default function BetaPageClient() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [authChecked, setAuthChecked] = useState<boolean>(false);

  useEffect(() => {
    let mounted = true;
    async function checkSession() {
      try {
        const res = await fetch("/api/auth/user");
        if (mounted && res.ok) {
          const data = await res.json();
          setIsAuthenticated(Boolean(data?.user?.id));
        }
      } catch {
        if (mounted) setIsAuthenticated(false);
      } finally {
        if (mounted) setAuthChecked(true);
      }
    }
    checkSession();
    return () => {
      mounted = false;
    };
  }, []);

  const betaCheckoutHref =
    authChecked && !isAuthenticated ? `/login?next=${encodeURIComponent("/beta/checkout")}` : "/beta/checkout";

  return (
    <div style={{ minHeight: "100vh" }}>
      {/* 1. HERO SECTION */}
      <section
        className="am-section-glow"
        style={{
          paddingTop: "76px",
          paddingBottom: "72px",
          borderBottom: "1px solid var(--border-subtle)",
        }}
      >
        <div className="container-wide" style={{ maxWidth: "1020px", textAlign: "center" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", marginBottom: "20px", flexWrap: "wrap", justifyContent: "center" }}>
            <Badge variant="urgent">100 Users Max</Badge>
            <Badge variant="accent" dot>
              20 Days Full Platinum Experience
            </Badge>
          </div>

          <h1
            className="display-title"
            style={{
              fontSize: "clamp(2.4rem, 5.8vw, 4.75rem)",
              marginBottom: "22px",
            }}
          >
            <span style={{ color: "var(--text-display)" }}>Get 20 days of Platinum</span>{" "}
            <span style={{ color: "var(--accent-primary)" }}>for just ₹99.</span>
          </h1>

          <p
            className="lead"
            style={{
              maxWidth: "740px",
              margin: "0 auto 36px",
              color: "var(--text-secondary)",
            }}
          >
            Experience the full AuraMind Platinum workflow: up to 3 active goals, 15 accountability friends, hourly WhatsApp check-ins, up to 20 Hindi &amp; English AI voice calls (90s max), Google Calendar sync, and weekly progress reports.
          </p>

          {/* Architectural Summary Bar */}
          <Card
            variant="featured"
            padding="20px 28px"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
              gap: "20px",
              textAlign: "left",
              marginBottom: "36px",
            }}
          >
            <div>
              <div className="text-xs text-muted" style={{ textTransform: "uppercase", fontWeight: 700 }}>
                One-Time Fee
              </div>
              <div className="font-display" style={{ fontSize: "1.95rem", fontWeight: 800, color: "var(--accent-primary)" }}>
                ₹99
              </div>
            </div>
            <div>
              <div className="text-xs text-muted" style={{ textTransform: "uppercase", fontWeight: 700 }}>
                Duration
              </div>
              <div style={{ fontSize: "1.15rem", fontWeight: 700, color: "var(--text-display)", marginTop: "6px" }}>
                20 Days Access
              </div>
            </div>
            <div>
              <div className="text-xs text-muted" style={{ textTransform: "uppercase", fontWeight: 700 }}>
                Cohort Limit
              </div>
              <div style={{ fontSize: "1.15rem", fontWeight: 700, color: "var(--text-display)", marginTop: "6px" }}>
                100 Participants
              </div>
            </div>
            <div>
              <div className="text-xs text-muted" style={{ textTransform: "uppercase", fontWeight: 700 }}>
                Auto-Renewal
              </div>
              <div style={{ fontSize: "1.15rem", fontWeight: 700, color: "var(--success)", marginTop: "6px" }}>
                None (One-Time)
              </div>
            </div>
          </Card>

          <div style={{ display: "flex", justifyContent: "center", gap: "14px", flexWrap: "wrap" }}>
            <ButtonLink href={betaCheckoutHref} variant="primary" size="lg" arrowBadge>
              {authChecked && !isAuthenticated ? "Sign In to Claim ₹99 Beta Pass" : "Claim Your ₹99 Beta Pass"}
            </ButtonLink>
            <ButtonLink href="/pricing" variant="glass" size="lg">
              Compare All Tiers
            </ButtonLink>
          </div>
          <div style={{ marginTop: "14px", fontSize: "0.82rem", color: "var(--text-muted)" }}>
            Manual UPI verification within 6 hours &bull; Zero hidden billing
          </div>
        </div>
      </section>

      {/* 2. HOW IT WORKS */}
      <section style={{ padding: "84px 0", borderBottom: "1px solid var(--border-subtle)" }}>
        <div className="container-wide">
          <SectionHeader
            eyebrow="How It Works"
            titlePrimary="A system built for"
            titleHighlight="real schedules."
            description="Static checklists fail the moment a workday shifts. AuraMind adjusts around your energy and keeps you progressing."
          />

          <div className="grid-3">
            {[
              {
                num: "01",
                title: "AI Goal Planning",
                desc: "Submit exams, coding sprints, career transitions, or fitness habits. The AI decomposes your target against your daily free hours.",
              },
              {
                num: "02",
                title: "30-Day Daily Timetable",
                desc: "Every day receives scheduled sessions with realistic durations, priorities, and clear expected deliverables.",
              },
              {
                num: "03",
                title: "Check-Ins & Recovery",
                desc: "Respond during your scheduled hours. When life interrupts, AuraMind rebalances upcoming days cleanly without guilt.",
              },
            ].map((step) => (
              <div key={step.num} className="am-pillar-card" style={{ paddingTop: "8px" }}>
                <div className="am-pillar-rule" />
                <div className="font-mono text-xs" style={{ color: "var(--accent-primary)", fontWeight: 700, marginBottom: "8px" }}>
                  STEP {step.num}
                </div>
                <h3 style={{ fontSize: "1.35rem", marginBottom: "10px", color: "var(--text-display)" }}>
                  {step.title}
                </h3>
                <p style={{ margin: 0 }}>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. WHAT'S INCLUDED IN THE ₹99 BETA */}
      <section style={{ padding: "84px 0", backgroundColor: "var(--bg-secondary)", borderBottom: "1px solid var(--border-subtle)" }}>
        <div className="container-wide">
          <SectionHeader
            eyebrow="Platinum Deliverables"
            titlePrimary="What you unlock"
            titleHighlight="for 20 days."
            description="Full Platinum productivity and accountability stack capped safely for our initial 100-user beta cohort."
          />

          <div className="grid-2">
            {[
              {
                icon: <IconTarget size={18} />,
                title: "Up to 3 Active Goals + Deep AI Research",
                desc: "Break down 3 concurrent targets into structured learning phases with milestone checkpoints.",
              },
              {
                icon: <IconCalendar size={18} />,
                title: "Personalised 30-Day Timetables + Calendar Sync",
                desc: "Saved to Supabase with Google Calendar event scheduling so every session is visible.",
              },
              {
                icon: <IconMessage size={18} />,
                title: "Hourly WhatsApp Check-Ins & Prompts",
                desc: "Opt-in WhatsApp prompts during your focus hours to log completion or distraction blockers.",
              },
              {
                icon: <IconPhone size={18} />,
                title: "AI Calling Agent (20 Calls, 90s Cutoff)",
                desc: "Conversational Hindi & English check-in calls capped strictly at 20 calls and 90 seconds per call.",
              },
              {
                icon: <IconUsers size={18} />,
                title: "15 Accountability Friends & Live Community",
                desc: "Private friend DMs plus World Chat safeguarded by automated moderation.",
              },
              {
                icon: <IconClock size={18} />,
                title: "Focus Timer, XP & Adaptive Recovery",
                desc: "Track verified focus blocks, log distractions, earn XP, and regenerate missed-task schedules.",
              },
              {
                icon: <IconBarChart size={18} />,
                title: "Daily & Advanced Weekly Reports",
                desc: "Real metrics calculated directly from completed tasks and logged focus duration.",
              },
              {
                icon: <IconShield size={18} />,
                title: "Strict Cost Safety & Zero Auto-Renewal",
                desc: "Explicit opt-ins, quiet hours respected, and automatic 20-day expiry with zero surprise bills.",
              },
            ].map((item) => (
              <Card key={item.title} variant="interactive" padding="24px" style={{ display: "flex", gap: "16px", alignItems: "flex-start" }}>
                <div className="bento-card-icon">{item.icon}</div>
                <div>
                  <h4 style={{ fontSize: "1.05rem", marginBottom: "6px", color: "var(--text-display)" }}>
                    {item.title}
                  </h4>
                  <p style={{ margin: 0, fontSize: "0.875rem", color: "var(--text-secondary)" }}>
                    {item.desc}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 4. TARGET COHORTS & EXPECTATIONS */}
      <section style={{ padding: "84px 0", borderBottom: "1px solid var(--border-subtle)" }}>
        <div className="container-wide">
          <SectionHeader
            eyebrow="Built For"
            titlePrimary="Focused students,"
            titleHighlight="builders & learners."
          />

          <div className="grid-3" style={{ marginBottom: "48px" }}>
            {[
              {
                icon: <IconTarget size={18} />,
                title: "Competitive Exam Aspirants",
                subtitle: "UPSC, JEE, NEET, GATE & CA",
                desc: "Maintain 8–12h revision structure with calm hourly check-ins and recovery buffers.",
              },
              {
                icon: <IconZap size={18} />,
                title: "Engineers & Self-Taught Devs",
                subtitle: "Full-Stack, AI Systems & DSA",
                desc: "Turn long roadmaps into daily focused build sessions and verified shipping consistency.",
              },
              {
                icon: <IconUsers size={18} />,
                title: "Founders & Working Learners",
                subtitle: "Morning & Evening Deep Work",
                desc: "Protect early mornings or post-work hours and hold streaks with peers.",
              },
            ].map((cohort) => (
              <Card key={cohort.title} variant="panel" padding="28px">
                <div className="bento-card-icon" style={{ marginBottom: "18px" }}>
                  {cohort.icon}
                </div>
                <h3 style={{ fontSize: "1.2rem", marginBottom: "6px", color: "var(--text-display)" }}>
                  {cohort.title}
                </h3>
                <div style={{ fontSize: "0.78rem", color: "var(--accent-primary)", fontWeight: 700, marginBottom: "10px" }}>
                  {cohort.subtitle}
                </div>
                <p style={{ margin: 0, fontSize: "0.88rem" }}>{cohort.desc}</p>
              </Card>
            ))}
          </div>

          <Card variant="glass" padding="28px" style={{ maxWidth: "820px", margin: "0 auto", textAlign: "center" }}>
            <h3 style={{ fontSize: "1.25rem", marginBottom: "10px" }}>
              What we ask from our 100 beta participants
            </h3>
            <p style={{ marginBottom: "22px", fontSize: "0.92rem" }}>
              Pick one genuine 20–30 day goal, log daily sessions honestly, and submit bug reports using the Feedback button so we make the final public launch bulletproof.
            </p>
            <ButtonLink href={betaCheckoutHref} variant="primary" size="lg" arrowBadge>
              {authChecked && !isAuthenticated ? "Sign In to Reserve Beta Spot" : "Reserve Your ₹99 Beta Spot"}
            </ButtonLink>
          </Card>
        </div>
      </section>

      {/* 5. BETA FAQ (Kaze Sticky Split Accordion) */}
      <section style={{ padding: "84px 0" }}>
        <div className="container-wide">
          <div className="am-split-12" style={{ gap: "48px" }}>
            <div className="am-sticky-col">
              <div className="am-eyebrow" style={{ marginBottom: "14px" }}>
                <span className="am-pulse-dot" />
                <span>Beta Questions</span>
              </div>
              <h2 style={{ fontSize: "clamp(2rem, 4vw, 3.2rem)", lineHeight: 0.96, marginBottom: "16px" }}>
                <span style={{ color: "var(--text-display)" }}>Everything about</span>{" "}
                <span style={{ color: "var(--accent-primary)" }}>the beta.</span>
              </h2>
              <p style={{ marginBottom: "24px" }}>
                Clear pricing, transparent calling caps, and no automatic renewals.
              </p>
              <Link href={betaCheckoutHref} className="am-btn am-btn-primary am-btn-glow">
                {authChecked && !isAuthenticated ? "Sign In to Proceed to ₹99 Checkout →" : "Proceed to ₹99 Checkout →"}
              </Link>
            </div>

            <div>
              {BETA_FAQS.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={faq.q}
                    className={`am-faq-item ${isOpen ? "open" : ""}`}
                    style={
                      idx === BETA_FAQS.length - 1
                        ? { borderBottom: "1px solid var(--border-subtle)" }
                        : undefined
                    }
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      style={{
                        width: "100%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "16px",
                        background: "transparent",
                        border: "none",
                        textAlign: "left",
                        cursor: "pointer",
                        padding: 0,
                      }}
                    >
                      <span
                        style={{
                          fontFamily: "var(--font-display)",
                          fontSize: "1.12rem",
                          fontWeight: 700,
                          color: "var(--text-display)",
                        }}
                      >
                        {faq.q}
                      </span>
                      <span className="am-faq-toggle" aria-hidden="true">
                        <IconPlus size={15} />
                      </span>
                    </button>
                    {isOpen && (
                      <p style={{ marginTop: "12px", marginBottom: 0, fontSize: "0.92rem", paddingRight: "48px" }}>
                        {faq.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

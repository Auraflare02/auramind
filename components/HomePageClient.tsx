"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GOAL_CATEGORIES, getCategoryConfig, formatLevel } from "@/lib/categories";
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  IconArrowRight,
  IconBarChart,
  IconCalendar,
  IconCheck,
  IconClock,
  IconMessage,
  IconPhone,
  IconPlus,
  IconShield,
  IconSparkles,
  IconTarget,
  IconZap,
  PricingCard,
  SectionHeader,
} from "@/components/ui";

const WIZARD_STEPS = [
  { id: 1, label: "Goal" },
  { id: 2, label: "Level" },
  { id: 3, label: "Schedule" },
  { id: 4, label: "Context" },
  { id: 5, label: "Launch" },
];

const GOAL_QUICK_PRESETS: Array<{
  label: string;
  goal: string;
  category: string;
  language?: string;
}> = [
  {
    label: "Full-Stack Web Dev",
    goal: "Build and deploy 2 production full-stack apps with TypeScript & Next.js",
    category: "coding_technology",
  },
  {
    label: "Exam Prep",
    goal: "Complete daily syllabus revision and solve 100 timed practice questions per day",
    category: "education_exams",
  },
  {
    label: "Spoken English",
    goal: "Speak English fluently in daily 20-minute conversations and expand vocabulary",
    category: "language_learning",
    language: "English",
  },
  {
    label: "Fitness Consistency",
    goal: "Complete 45-minute strength & cardio sessions 5 days a week with zero skipped weeks",
    category: "fitness_personal",
  },
];

const FOCUS_WINDOWS: Array<{
  id: "morning" | "afternoon" | "evening" | "night";
  label: string;
  time: string;
  hint: string;
}> = [
  { id: "morning", label: "Morning", time: "06:00 – 11:00", hint: "Peak clarity before distractions" },
  { id: "afternoon", label: "Afternoon", time: "12:00 – 17:00", hint: "Steady structured execution" },
  { id: "evening", label: "Evening", time: "17:00 – 21:00", hint: "Post-work or classes momentum" },
  { id: "night", label: "Night", time: "21:00 – 01:00", hint: "Quiet late-night deep work" },
];

const COMMITMENT_QUICK_TAGS = [
  "9–5 Work",
  "College Classes",
  "Daily Commute",
  "Evening Family Time",
];

const DISTRACTION_QUICK_TAGS = [
  "Phone notifications",
  "Social media",
  "Afternoon fatigue",
  "Procrastinating hard tasks",
];

const HOME_FAQS = [
  {
    q: "How does AuraMind keep me accountable after generating my plan?",
    a: "Instead of leaving you with a static checklist, AuraMind runs hourly in-app check-ins, optional WhatsApp prompts, Hindi & English AI calling reminders (Platinum/Diamond & Beta), and missed-task recovery rebalancing whenever life gets busy.",
  },
  {
    q: "What makes the 30-day timetable realistic for Indian schedules?",
    a: "Every plan calibrates to your exact daily free hours, fixed commitments (classes, commute, work), and preferred focus window (morning, afternoon, evening, or night) instead of unrealistic textbook expectations.",
  },
  {
    q: "What do I unlock with the ₹99 Beta Programme?",
    a: "A one-time ₹99 pass gives you 20 days of full Platinum-level access — up to 3 concurrent goals, 15 accountability friends, hourly WhatsApp check-ins, up to 20 AI calls (90s max), Google Calendar sync, Focus Timer, and daily reports — with zero auto-renewals.",
  },
  {
    q: "Can I use AuraMind only with email login and Google Sign-In?",
    a: "Yes. Your goals, 30-day timetables, check-ins, focus sessions, and messages are stored privately under your authenticated account via Google Sign-In or Email, backed by database Row Level Security.",
  },
];

function toggleTagInCommaList(currentValue: string, tag: string): string {
  const parts = currentValue
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
  const exists = parts.some((p) => p.toLowerCase() === tag.toLowerCase());
  if (exists) {
    return parts.filter((p) => p.toLowerCase() !== tag.toLowerCase()).join(", ");
  }
  return [...parts, tag].join(", ");
}

function hasTagInCommaList(currentValue: string, tag: string): boolean {
  return currentValue
    .split(",")
    .map((p) => p.trim().toLowerCase())
    .includes(tag.toLowerCase());
}

export default function HomePageClient() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [authChecked, setAuthChecked] = useState(false);

  // Goal creation form state
  const [goal, setGoal] = useState("");
  const [category, setCategory] = useState("coding_technology");
  const [deadline, setDeadline] = useState("");
  const [currentLevel, setCurrentLevel] = useState("beginner");
  const [targetLevel, setTargetLevel] = useState("intermediate");
  const [customCurrentLevel, setCustomCurrentLevel] = useState("");
  const [customTargetLevel, setCustomTargetLevel] = useState("");
  const [language, setLanguage] = useState("");
  const [currentScore, setCurrentScore] = useState("");
  const [targetScore, setTargetScore] = useState("");
  const [hours, setHours] = useState(2.5);
  const [focus, setFocus] = useState<"morning" | "afternoon" | "evening" | "night">("morning");
  const [fixed, setFixed] = useState("");
  const [distractions, setDistractions] = useState("");
  const [previous, setPrevious] = useState("");
  const [constraints, setConstraints] = useState("");
  const [timezone, setTimezone] = useState("UTC");

  const [formStep, setFormStep] = useState(1);

  // Interactive Product Preview Tab State
  const [previewTab, setPreviewTab] = useState<"timetable" | "timer" | "checkin" | "ai">("timetable");
  const [previewTimerSec, setPreviewTimerSec] = useState(25 * 60);
  const [previewTimerActive, setPreviewTimerActive] = useState(false);

  // FAQ interactive state
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  // Submission state
  const [busy, setBusy] = useState(false);
  const [generationStep, setGenerationStep] = useState(0);
  const [err, setErr] = useState("");
  const [createdRequest, setCreatedRequest] = useState<{
    id: string;
    requestCode: string;
    plan?: any;
    researchData?: any;
  } | null>(null);
  const [isStartingDirectly, setIsStartingDirectly] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (tz) setTimezone(tz);
    } catch {
      // Fallback UTC
    }
  }, []);

  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch("/api/auth/user");
        if (res.ok) {
          const data = await res.json();
          setCurrentUser(data.user || null);
        } else {
          setCurrentUser(null);
        }
      } catch {
        setCurrentUser(null);
      } finally {
        setAuthChecked(true);
      }
    }
    checkAuth();
  }, []);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;
    if (previewTimerActive) {
      interval = setInterval(() => {
        setPreviewTimerSec((prev) => (prev > 0 ? prev - 1 : 25 * 60));
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [previewTimerActive]);

  useEffect(() => {
    if (!busy) {
      setGenerationStep(0);
      return;
    }
    const interval = setInterval(() => {
      setGenerationStep((prev) => (prev < 3 ? prev + 1 : prev));
    }, 1800);
    return () => clearInterval(interval);
  }, [busy]);

  const activeCategoryConfig = getCategoryConfig(category);

  const handleCategoryChange = (newCat: string) => {
    setCategory(newCat);
    const newConfig = getCategoryConfig(newCat);
    if (newConfig.levels.length > 0) {
      setCurrentLevel(newConfig.levels[0].id);
      setTargetLevel(newConfig.levels[Math.min(3, newConfig.levels.length - 1)].id);
    }
    setHours(newConfig.defaultFocusHours);
  };

  async function submitGoal(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (!currentUser) {
      setErr("Authentication required. Please sign in or create an account before creating a goal plan.");
      router.push("/login?next=%2F%23create-goal");
      return;
    }
    if (busy) return;
    setBusy(true);
    setErr("");
    setGenerationStep(0);

    try {
      const payload = {
        goal: goal.trim(),
        category,
        deadline: deadline || undefined,
        current_level: currentLevel === "custom" ? customCurrentLevel.trim() || "Custom Level" : currentLevel,
        target_level: targetLevel === "custom" ? customTargetLevel.trim() || "Custom Target" : targetLevel,
        custom_current_level: customCurrentLevel ? customCurrentLevel.trim() : undefined,
        custom_target_level: customTargetLevel ? customTargetLevel.trim() : undefined,
        language: language ? language.trim() : undefined,
        current_score: currentScore ? currentScore.trim() : undefined,
        target_score: targetScore ? targetScore.trim() : undefined,
        hours: Number(hours),
        focus,
        fixed: fixed.trim(),
        distractions: distractions.trim(),
        previous: previous.trim(),
        constraints: constraints.trim(),
        timezone,
      };

      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });

      const rawText = await res.text();
      let data: any = null;
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        throw new Error(
          res.status >= 500
            ? "Goal generation took longer than expected on the server. Please click Generate again."
            : "Unexpected server response while generating your timetable."
        );
      }

      if (!res.ok) {
        throw new Error(data?.error || "Failed to generate goal timetable.");
      }

      setCreatedRequest({
        id: data.id,
        requestCode: data.request_code,
        plan: data.plan,
        researchData: data.research_data,
      });
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "An unexpected error occurred. Please check your connection.";
      setErr(message);
    } finally {
      setBusy(false);
    }
  }

  async function launchDay1Now(id: string) {
    if (isStartingDirectly) return;
    setIsStartingDirectly(true);
    try {
      const res = await fetch("/api/start", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (data.session_token) {
        localStorage.setItem(`auramind_session_${id}`, data.session_token);
      }
      window.location.href = `/goal/${id}`;
    } catch {
      window.location.href = `/goal/${id}`;
    }
  }

  const copyCodeToClipboard = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2500);
  };

  const GEN_STEPS = [
    {
      title: "Analyzing Your Goal & Schedule",
      desc: `Calibrating ${hours}h daily budget inside your peak ${focus} window.`,
    },
    {
      title: "Synthesizing Goal Intelligence Blueprint",
      desc: "Isolating key milestones, required skills, and practical checkpoints.",
    },
    {
      title: "Building 30-Day Execution Timetable",
      desc: "Constructing daily focus blocks with clear, actionable criteria.",
    },
    {
      title: "Running Quality & Feasibility Check",
      desc: "Ensuring tasks are realistic, personalized, and structured for daily consistency.",
    },
  ];

  const formatTimerDigits = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div>
      {/* 1. NOCTURNAL HERO (Kaze Two-Column Architecture + Interactive Studio Console) */}
      <section
        className="am-section-glow futuristic-rings-container"
        style={{
          paddingTop: "68px",
          paddingBottom: "72px",
          position: "relative",
        }}
      >
        <div
          className="futuristic-rings"
          style={{ top: "18%", left: "82%", opacity: 0.5 }}
          aria-hidden="true"
        />
        <div className="container-wide" style={{ position: "relative", zIndex: 1 }}>
          <div className="am-split-12" style={{ alignItems: "center", marginBottom: "56px" }}>
            {/* Left Copy & CTAs */}
            <div>
              <div className="am-eyebrow" style={{ marginBottom: "22px", flexWrap: "wrap" }}>
                <span className="am-pulse-dot" />
                <span style={{ color: "var(--accent-primary)" }}>Beta cohort</span>
                <span style={{ color: "var(--text-dim)" }}>/</span>
                <span>30-day adaptive plans</span>
                <span style={{ color: "var(--text-dim)" }}>/</span>
                <span>India-first AI accountability</span>
              </div>

              <h1
                className="display-title"
                style={{
                  fontSize: "clamp(2.15rem, 6vw, 5.15rem)",
                  lineHeight: 0.96,
                  letterSpacing: "-0.038em",
                  marginBottom: "24px",
                }}
              >
                <span style={{ display: "block", color: "var(--text-display)" }}>
                  Stop setting goals.
                </span>
                <span style={{ display: "block", color: "var(--text-dim)" }}>
                  Follow through daily.
                </span>
              </h1>

              <p
                className="lead"
                style={{
                  maxWidth: "560px",
                  marginBottom: "32px",
                  color: "var(--text-secondary)",
                }}
              >
                AuraMind researches your goal, builds a personalized 30-day timetable around your real schedule, checks in via WhatsApp and Hindi AI phone calls, and rebalances your week whenever you fall behind.
              </p>

              {/* Primary Bone Pill CTA + Glass Secondary CTA */}
              <div
                style={{
                  display: "flex",
                  gap: "16px",
                  flexWrap: "wrap",
                  alignItems: "center",
                  marginBottom: "28px",
                }}
              >
                <ButtonLink href="/beta" variant="primary" size="lg" arrowBadge>
                  Join ₹99 Beta Pass
                </ButtonLink>
                <ButtonLink href="#create-goal" variant="glass" size="lg">
                  Create 30-Day Plan
                </ButtonLink>
                <Link
                  href="/pricing"
                  style={{
                    fontSize: "0.9rem",
                    fontWeight: 600,
                    color: "var(--text-display)",
                    textDecoration: "none",
                    padding: "6px 4px",
                  }}
                >
                  Compare Plans &rarr;
                </Link>
              </div>

              {/* Kaze-Inspired Compact Featured Promo Pill */}
              <Link
                href="/beta"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "14px",
                  padding: "10px 18px",
                  borderRadius: "9999px",
                  backgroundColor: "var(--glass-2)",
                  border: "1px solid var(--border-subtle)",
                  textDecoration: "none",
                  transition: "all var(--transition-fast)",
                  maxWidth: "100%",
                }}
              >
                <span
                  style={{
                    width: "34px",
                    height: "34px",
                    borderRadius: "50%",
                    backgroundColor: "var(--accent-muted)",
                    border: "1px solid var(--accent-border)",
                    color: "var(--accent-primary)",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <IconSparkles size={15} />
                </span>
                <span style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
                  <span style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--accent-primary)", display: "inline-flex", alignItems: "center", gap: "6px" }}>
                    <span className="am-pulse-dot" style={{ width: "5px", height: "5px" }} />
                    <span>Featured Cohort Pass</span>
                  </span>
                  <span style={{ fontSize: "0.86rem", fontWeight: 700, color: "var(--text-display)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    20 Days AuraMind Platinum &bull; No Auto-Renewal
                  </span>
                </span>
                <span className="font-mono" style={{ fontWeight: 800, color: "var(--text-display)", fontSize: "0.92rem", paddingLeft: "6px" }}>
                  ₹99
                </span>
                <span style={{ color: "var(--text-muted)" }}>
                  <IconArrowRight size={14} />
                </span>
              </Link>
            </div>

            {/* Right Visual Focal Block: Live Obsidian Focus Preview Console */}
            <Card
              id="product-preview"
              variant="featured"
              padding="0"
              style={{ overflow: "hidden" }}
            >
              {/* Window Top Bar */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "16px 20px",
                  borderBottom: "1px solid var(--border-subtle)",
                  backgroundColor: "var(--bg-secondary)",
                  flexWrap: "wrap",
                  gap: "10px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
                  <Badge variant="accent" dot>
                    Live Workspace
                  </Badge>
                  <span
                    style={{
                      fontSize: "0.82rem",
                      fontWeight: 600,
                      color: "var(--text-display)",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    Day 1 &bull; Full-Stack &amp; Python Track
                  </span>
                </div>

                <div className="tabs-nav">
                  {(
                    [
                      { id: "timetable", label: "Timetable" },
                      { id: "timer", label: "Focus Timer" },
                      { id: "checkin", label: "Check-in" },
                      { id: "ai", label: "AI Coach" },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      className={`tabs-nav-btn ${previewTab === tab.id ? "active" : ""}`}
                      onClick={() => setPreviewTab(tab.id)}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ padding: "24px" }}>
                {previewTab === "timetable" && (
                  <div>
                    <div className="flex-between" style={{ marginBottom: "16px", flexWrap: "wrap" }}>
                      <div>
                        <h3 style={{ margin: 0, fontSize: "1.05rem" }}>Today&rsquo;s Morning Window</h3>
                        <p style={{ margin: "4px 0 0", fontSize: "0.82rem" }}>
                          Calibrated to your 07:00 &ndash; 11:00 high-clarity hours.
                        </p>
                      </div>
                      <Badge variant="glass">3 Blocks &bull; 2.5h</Badge>
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                      <div className="task-item active-current priority-high">
                        <div className="flex-between" style={{ marginBottom: "6px", flexWrap: "wrap" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                            <span className="font-mono text-xs text-yellow font-bold">07:00 &ndash; 07:50</span>
                            <Badge variant="accent">High Priority</Badge>
                            <Badge variant="success">Active</Badge>
                          </div>
                          <span className="text-xs text-muted">50 min</span>
                        </div>
                        <strong style={{ fontSize: "0.94rem", color: "var(--text-display)" }}>
                          Core Runtime Mechanics: Event Loops &amp; Memory
                        </strong>
                        <div className="text-xs text-secondary" style={{ marginTop: "4px" }}>
                          Expected outcome: Build clean async patterns with zero blocking I/O.
                        </div>
                      </div>

                      <div className="task-item priority-medium">
                        <div className="flex-between" style={{ marginBottom: "6px", flexWrap: "wrap" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <span className="font-mono text-xs text-secondary font-bold">08:00 &ndash; 08:50</span>
                            <Badge variant="glass">Practice Drill</Badge>
                          </div>
                          <span className="text-xs text-muted">50 min</span>
                        </div>
                        <strong style={{ fontSize: "0.94rem", color: "var(--text-display)" }}>
                          Concurrency Implementation Drills
                        </strong>
                        <div className="text-xs text-secondary" style={{ marginTop: "4px" }}>
                          Apply core concepts inside timed benchmark tasks.
                        </div>
                      </div>

                      <div className="task-item priority-low" style={{ marginBottom: 0 }}>
                        <div className="flex-between" style={{ marginBottom: "6px", flexWrap: "wrap" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <span className="font-mono text-xs text-muted font-bold">09:00 &ndash; 09:30</span>
                            <Badge variant="glass">Review</Badge>
                          </div>
                          <span className="text-xs text-muted">30 min</span>
                        </div>
                        <strong style={{ fontSize: "0.94rem", color: "var(--text-display)" }}>
                          Active Recall &amp; Check-In Reflection
                        </strong>
                      </div>
                    </div>
                  </div>
                )}

                {previewTab === "timer" && (
                  <div style={{ textAlign: "center", padding: "20px 0" }}>
                    <div style={{ marginBottom: "14px" }}>
                      <Badge variant="accent">Deep Work Sprint &bull; 25m</Badge>
                    </div>
                    <div
                      className="font-mono font-bold"
                      style={{
                        fontSize: "clamp(3rem, 7vw, 4.4rem)",
                        letterSpacing: "-0.04em",
                        color: previewTimerActive ? "var(--accent-primary)" : "var(--text-display)",
                        marginBottom: "20px",
                        lineHeight: 1,
                      }}
                    >
                      {formatTimerDigits(previewTimerSec)}
                    </div>
                    <div style={{ display: "flex", justifyContent: "center", gap: "10px", marginBottom: "16px", flexWrap: "wrap" }}>
                      <Button
                        variant={previewTimerActive ? "accent" : "primary"}
                        onClick={() => setPreviewTimerActive(!previewTimerActive)}
                      >
                        {previewTimerActive ? "Pause Sprint" : "Start Sprint"}
                      </Button>
                      <Button
                        variant="glass"
                        onClick={() => {
                          setPreviewTimerActive(false);
                          setPreviewTimerSec(25 * 60);
                        }}
                      >
                        Reset
                      </Button>
                    </div>
                    <p className="text-xs text-muted" style={{ margin: 0 }}>
                      Completed sprints award XP and update your verified daily focus report.
                    </p>
                  </div>
                )}

                {previewTab === "checkin" && (
                  <div>
                    <div className="flex-between" style={{ marginBottom: "16px", flexWrap: "wrap" }}>
                      <h3 style={{ margin: 0, fontSize: "1.05rem" }}>Hourly Check-in Verification</h3>
                      <Badge variant="success">Signal, Not Shame</Badge>
                    </div>
                    <div className="am-card-glass" style={{ padding: "18px" }}>
                      <div className="grid-2" style={{ marginBottom: "14px" }}>
                        <div>
                          <div className="text-xs text-muted">Scheduled Block</div>
                          <strong style={{ fontSize: "0.9rem", color: "var(--text-display)" }}>
                            07:00 &ndash; 07:50 Runtime Mechanics
                          </strong>
                        </div>
                        <div>
                          <div className="text-xs text-muted">Status Log</div>
                          <Badge variant="success">45m Focused / 5m Break</Badge>
                        </div>
                      </div>
                      <div style={{ borderTop: "1px solid var(--border-subtle)", paddingTop: "12px" }}>
                        <div className="text-xs" style={{ fontWeight: 700, color: "var(--accent-primary)", marginBottom: "4px" }}>
                          AI Coach Adjustment:
                        </div>
                        <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                          &ldquo;Strong focus rhythm. Keeping short breaks between deep coding sprints preserves recall cleanly.&rdquo;
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {previewTab === "ai" && (
                  <div>
                    <div className="flex-between" style={{ marginBottom: "16px", flexWrap: "wrap" }}>
                      <h3 style={{ margin: 0, fontSize: "1.05rem" }}>Ask AuraMind Tutor</h3>
                      <Badge variant="accent">Context-Aware</Badge>
                    </div>
                    <div className="am-card-glass" style={{ padding: "18px", marginBottom: "12px" }}>
                      <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--accent-primary)", marginBottom: "6px" }}>
                        AuraMind AI
                      </div>
                      <p style={{ margin: 0, fontSize: "0.88rem", color: "var(--text-primary)" }}>
                        &ldquo;For Block 1 on Python decorators, preserve the wrapped function metadata with <code>@functools.wraps</code> and forward <code>*args, **kwargs</code> cleanly.&rdquo;
                      </p>
                    </div>
                    <div className="text-xs text-muted">
                      Connected to Google Gemini models with awareness of your live 30-day timetable.
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* 2. KAZE-INSPIRED DIAGONAL ELECTRIC YELLOW MARQUEE RIBBON */}
      <section className="am-marquee-section" aria-hidden="true">
        <div className="am-marquee-band">
          <div className="am-marquee-track">
            <span>AI Goal Research</span>
            <span>&bull;</span>
            <span>30-Day Timetable</span>
            <span>&bull;</span>
            <span>WhatsApp Check-Ins</span>
            <span>&bull;</span>
            <span>Hindi AI Calling</span>
            <span>&bull;</span>
            <span>Missed-Task Recovery</span>
            <span>&bull;</span>
            <span>AI Goal Research</span>
            <span>&bull;</span>
            <span>30-Day Timetable</span>
            <span>&bull;</span>
            <span>WhatsApp Check-Ins</span>
            <span>&bull;</span>
            <span>Hindi AI Calling</span>
            <span>&bull;</span>
            <span>Missed-Task Recovery</span>
            <span>&bull;</span>
          </div>
        </div>
      </section>

      {/* 3. ARCHITECTURAL PLATFORM STRIP (Factual Metrics Only) */}
      <section style={{ padding: "48px 0", borderBottom: "1px solid var(--border-subtle)" }}>
        <div className="container-wide">
          <dl className="grid-4" style={{ textAlign: "left" }}>
            {[
              { value: "30 Days", label: "Structured Daily Timetable" },
              { value: "₹99", label: "One-Time 20-Day Platinum Beta" },
              { value: "100", label: "Strict Beta Cohort Capacity" },
              { value: "24/7", label: "Gemini Tutor & Progress Insights" },
            ].map((stat) => (
              <div
                key={stat.label}
                style={{
                  padding: "16px 20px",
                  borderLeft: "1px solid var(--border-subtle)",
                }}
              >
                <dd
                  className="font-display"
                  style={{
                    fontSize: "clamp(1.85rem, 3.4vw, 2.75rem)",
                    fontWeight: 800,
                    color: "var(--text-display)",
                    letterSpacing: "-0.04em",
                    marginBottom: "6px",
                  }}
                >
                  {stat.value}
                </dd>
                <dt style={{ fontSize: "0.85rem", color: "var(--text-secondary)", fontWeight: 500 }}>
                  {stat.label}
                </dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 4. WHY AURAMIND STATEMENT + 3 HOVER-RULE PILLARS */}
      <section className="am-section-glow" style={{ padding: "88px 0", borderBottom: "1px solid var(--border-subtle)" }}>
        <div className="container-wide">
          <SectionHeader
            eyebrow="Why AuraMind"
            titlePrimary="Built to keep"
            titleHighlight="you consistent."
            description="Traditional apps hand you a blank checklist that collapses the moment one day gets hectic. AuraMind actively adjusts around your real life."
            actionHref="/features"
            actionLabel="Explore all features"
          />

          <div
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(1.6rem, 3.6vw, 3rem)",
              fontWeight: 700,
              lineHeight: 1.15,
              letterSpacing: "-0.028em",
              color: "var(--text-display)",
              maxWidth: "980px",
              marginBottom: "56px",
            }}
          >
            &ldquo;Don&rsquo;t plan a perfect day. Build an intelligent accountability system that{' '}
            <span style={{ color: "var(--accent-primary)" }}>learns your real one</span>.&rdquo;
          </div>

          <div className="grid-3">
            {[
              {
                title: "Adapts when life happens",
                desc: "Missed a morning study block? Log what interrupted you and let AuraMind rebalance upcoming sessions cleanly without guilt.",
              },
              {
                title: "Real check-ins, not noise",
                desc: "Respects quiet hours and preferred schedules with focused in-app reminders, hourly WhatsApp prompts, and Hindi/English AI calls.",
              },
              {
                title: "Verified daily execution",
                desc: "Every completed focus sprint, check-in reflection, and weekly report is backed directly by your saved progress records.",
              },
            ].map((pillar) => (
              <div key={pillar.title} className="am-pillar-card" style={{ paddingTop: "8px" }}>
                <div className="am-pillar-rule" />
                <h3 style={{ fontSize: "1.45rem", marginBottom: "10px", color: "var(--text-display)" }}>
                  {pillar.title}
                </h3>
                <p style={{ margin: 0, fontSize: "0.94rem", color: "var(--text-secondary)" }}>
                  {pillar.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. CORE ACCOUNTABILITY LOOP & CAPABILITIES */}
      <section id="how-it-works" style={{ padding: "88px 0", borderBottom: "1px solid var(--border-subtle)" }}>
        <div className="container-wide">
          <SectionHeader
            eyebrow="Accountability Loop"
            titlePrimary="Six steps to daily"
            titleHighlight="follow-through."
            description="Submit your target once, then follow a structured loop engineered for exams, coding sprints, careers, and habits."
            actionHref="/ai-accountability"
            actionLabel="See Accountability System"
          />

          <div className="grid-3" style={{ marginBottom: "28px" }}>
            {[
              { step: "01", title: "Submit Your Goal", icon: <IconTarget size={18} />, desc: "Enter your target, experience level, daily hours, and peak focus window." },
              { step: "02", title: "30-Day Timetable", icon: <IconCalendar size={18} />, desc: "AI sequences realistic daily tasks into 4 clear progression phases." },
              { step: "03", title: "Activate Day 1", icon: <IconZap size={18} />, desc: "Start tracking progress in one click and sync tasks to Google Calendar." },
              { step: "04", title: "Scheduled Check-Ins", icon: <IconMessage size={18} />, desc: "Receive timely in-app prompts and WhatsApp check-ins during focus blocks." },
              { step: "05", title: "AI Voice Calling", icon: <IconPhone size={18} />, desc: "Opt in for conversational Hindi & English check-in calls that review next steps." },
              { step: "06", title: "Reports & Recovery", icon: <IconBarChart size={18} />, desc: "Track completion trends, earned XP, and rebalance skipped blocks smoothly." },
            ].map((item) => (
              <Card key={item.step} variant="interactive" padding="28px">
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
                  <div className="bento-card-icon">{item.icon}</div>
                  <Badge variant="glass" className="font-mono">
                    STEP {item.step}
                  </Badge>
                </div>
                <h3 className="bento-card-title">{item.title}</h3>
                <p className="bento-card-desc" style={{ margin: 0 }}>
                  {item.desc}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 6. 5-STEP GOAL ONBOARDING WIZARD (#create-goal) */}
      <section
        id="create-goal"
        style={{
          padding: "88px 0",
          borderBottom: "1px solid var(--border-subtle)",
          backgroundColor: "var(--bg-secondary)",
        }}
      >
        <div className="container-narrow">
          {createdRequest ? (
            <Card variant="featured" padding="36px 32px">
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px", flexWrap: "wrap" }}>
                <Badge variant="success" dot>
                  Synthesis Complete
                </Badge>
                <span className="text-xs text-muted">Saved securely to your account database</span>
              </div>

              <h2 style={{ fontSize: "clamp(1.6rem, 3vw, 2.2rem)", marginBottom: "10px" }}>
                Your 30-Day Timetable is Ready
              </h2>
              <p style={{ marginBottom: "24px" }}>
                AuraMind analyzed your timeline, sequenced practical milestones, and structured daily sessions around your schedule.
              </p>

              <div
                className="am-card-glass"
                style={{
                  padding: "16px 20px",
                  marginBottom: "24px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: "12px",
                }}
              >
                <div>
                  <div className="text-xs text-muted" style={{ textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "2px" }}>
                    Persistent Request Reference
                  </div>
                  <div className="font-mono" style={{ fontSize: "1.25rem", fontWeight: 800, color: "var(--accent-primary)" }}>
                    {createdRequest.requestCode}
                  </div>
                </div>

                <Button
                  variant="glass"
                  size="sm"
                  onClick={() => copyCodeToClipboard(createdRequest.requestCode)}
                >
                  {copiedCode ? "Copied" : "Copy Reference"}
                </Button>
              </div>

              {createdRequest.plan && (
                <div style={{ marginBottom: "28px" }}>
                  <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--text-display)", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                    Curriculum Summary
                  </div>
                  <div className="am-card-glass" style={{ padding: "16px", marginBottom: "14px" }}>
                    <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--text-primary)" }}>
                      {createdRequest.plan.goal_summary}
                    </p>
                  </div>

                  <div className="grid-2" style={{ gap: "10px" }}>
                    {createdRequest.plan.weekly_focus?.map((wf: any) => (
                      <div
                        key={wf.week}
                        style={{
                          backgroundColor: "var(--glass-1)",
                          padding: "14px",
                          borderRadius: "14px",
                          border: "1px solid var(--border-subtle)",
                        }}
                      >
                        <strong style={{ fontSize: "0.85rem", color: "var(--accent-primary)" }}>
                          Week {wf.week}: {wf.title}
                        </strong>
                        <div className="text-xs text-secondary" style={{ marginTop: "4px" }}>
                          {wf.expected_outcome}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                <Button
                  variant="primary"
                  size="lg"
                  arrowBadge
                  disabled={isStartingDirectly}
                  onClick={() => launchDay1Now(createdRequest.id)}
                >
                  {isStartingDirectly ? "Opening Workspace..." : "Start Day 1 Now"}
                </Button>
                <ButtonLink href={`/goal/${createdRequest.id}`} variant="glass" size="lg">
                  Inspect Full Schedule
                </ButtonLink>
                <Button
                  variant="ghost"
                  size="lg"
                  onClick={() => {
                    setCreatedRequest(null);
                    setGoal("");
                    setFormStep(1);
                  }}
                >
                  Create Another Goal
                </Button>
              </div>
            </Card>
          ) : busy ? (
            <Card variant="featured" padding="42px 28px" style={{ textAlign: "center" }}>
              <div style={{ marginBottom: "16px" }}>
                <Badge variant="accent" dot>
                  AI Synthesis Active
                </Badge>
              </div>
              <h2 style={{ fontSize: "clamp(1.6rem, 3vw, 2.2rem)", marginBottom: "8px" }}>
                Engineering Your 30-Day Timetable
              </h2>
              <p style={{ maxWidth: "540px", margin: "0 auto 28px" }}>
                Analyzing baseline, sequencing practice blocks, and placing daily recovery buffers.
              </p>

              <div style={{ maxWidth: "520px", margin: "0 auto 28px", textAlign: "left" }}>
                {GEN_STEPS.map((step, idx) => {
                  const isDone = idx < generationStep;
                  const isCurrent = idx === generationStep;
                  return (
                    <div
                      key={idx}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: "12px",
                        padding: "12px 16px",
                        borderRadius: "14px",
                        marginBottom: "8px",
                        backgroundColor: isCurrent ? "var(--glass-3)" : "transparent",
                        border: isCurrent ? "1px solid var(--border-accent)" : "1px solid transparent",
                      }}
                    >
                      <div
                        style={{
                          width: "24px",
                          height: "24px",
                          borderRadius: "50%",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "0.75rem",
                          fontWeight: 800,
                          backgroundColor: isDone
                            ? "var(--accent-solid)"
                            : isCurrent
                            ? "var(--accent-muted)"
                            : "var(--glass-2)",
                          color: isDone
                            ? "var(--accent-solid-text)"
                            : isCurrent
                            ? "var(--accent-primary)"
                            : "var(--text-muted)",
                          flexShrink: 0,
                        }}
                      >
                        {isDone ? <IconCheck size={13} /> : idx + 1}
                      </div>
                      <div>
                        <strong
                          style={{
                            fontSize: "0.9rem",
                            color: isCurrent
                              ? "var(--accent-primary)"
                              : isDone
                              ? "var(--text-display)"
                              : "var(--text-muted)",
                          }}
                        >
                          {step.title}
                        </strong>
                        <div className="text-xs text-secondary" style={{ marginTop: "2px" }}>
                          {step.desc}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="text-xs text-muted">
                Synthesizing with Google Gemini models... usually finishes within a few seconds.
              </div>
            </Card>
          ) : authChecked && !currentUser ? (
            <Card
              variant="panel"
              padding="48px 32px"
              style={{ textAlign: "center", maxWidth: "640px", margin: "0 auto" }}
            >
              <div style={{ marginBottom: "18px" }}>
                <Badge variant="accent" dot>
                  Sign In Required
                </Badge>
              </div>
              <h2 style={{ fontSize: "clamp(1.6rem, 3.2vw, 2.25rem)", marginBottom: "12px" }}>
                Sign in to create your 30-day plan
              </h2>
              <p style={{ maxWidth: "460px", margin: "0 auto 28px" }}>
                AuraMind saves your 30-day roadmap privately under your account and syncs milestones with Google Calendar.
              </p>

              <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
                <ButtonLink href="/login?next=%2F%23create-goal" variant="primary" size="lg" arrowBadge>
                  Sign In to Continue
                </ButtonLink>
                <ButtonLink href="/signup?next=%2F%23create-goal" variant="glass" size="lg">
                  Create Account
                </ButtonLink>
              </div>

              <div style={{ marginTop: "20px", fontSize: "0.8rem", color: "var(--text-muted)" }}>
                Instant access with Google Sign-In or Email &bull; Protected by Supabase Auth
              </div>
            </Card>
          ) : (
            <div className="wizard-card">
              <div style={{ marginBottom: "28px" }}>
                <div className="flex-between" style={{ marginBottom: "8px", flexWrap: "wrap" }}>
                  <div>
                    <div style={{ marginBottom: "10px" }}>
                      <Badge variant="accent" dot>
                        Goal Setup Wizard
                      </Badge>
                    </div>
                    <h2 style={{ fontSize: "clamp(1.5rem, 3vw, 2rem)", margin: 0 }}>
                      Plan your 30-day trajectory
                    </h2>
                  </div>
                  <Badge variant="glass">Step {formStep} of 5</Badge>
                </div>

                <div className="wizard-stepper" role="tablist" aria-label="Goal setup steps">
                  {WIZARD_STEPS.map((s) => {
                    const isActive = formStep === s.id;
                    const isCompleted = s.id < formStep;
                    const canClick = s.id === 1 || goal.trim().length > 0;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        disabled={!canClick}
                        onClick={() => canClick && setFormStep(s.id)}
                        className={`wizard-step-pill ${isActive ? "active" : isCompleted ? "completed" : ""}`}
                      >
                        <span className="wizard-step-dot">
                          {isCompleted ? <IconCheck size={11} /> : s.id}
                        </span>
                        <span>{s.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="wizard-progress-track" aria-hidden="true">
                  <div className="wizard-progress-fill" style={{ width: `${(formStep / 5) * 100}%` }} />
                </div>
              </div>

              <form onSubmit={(e) => e.preventDefault()}>
                {formStep === 1 && (
                  <div className="wizard-step-enter">
                    <div style={{ marginBottom: "22px" }}>
                      <h3 style={{ fontSize: "1.15rem", marginBottom: "4px" }}>Step 1: Define Your Target Outcome</h3>
                      <p className="text-sm" style={{ margin: 0 }}>
                        Describe what you want to achieve, or pick an example template below.
                      </p>
                    </div>

                    <div className="form-group">
                      <label className="form-label" htmlFor="goal">
                        Goal Statement <span style={{ color: "var(--accent-primary)" }}>*</span>
                        <span className="form-hint">(Specific &amp; measurable)</span>
                      </label>
                      <input
                        id="goal"
                        type="text"
                        className="form-input"
                        required
                        placeholder="e.g. Master Python async services and deploy a backend API"
                        value={goal}
                        onChange={(e) => setGoal(e.target.value)}
                      />

                      <div style={{ marginTop: "10px" }}>
                        <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginBottom: "6px" }}>
                          Quick fill examples:
                        </div>
                        <div className="wizard-pill-group">
                          {GOAL_QUICK_PRESETS.map((preset) => (
                            <button
                              key={preset.label}
                              type="button"
                              className={`wizard-pill-btn ${goal === preset.goal ? "selected" : ""}`}
                              onClick={() => {
                                setGoal(preset.goal);
                                handleCategoryChange(preset.category);
                                if (preset.language) setLanguage(preset.language);
                              }}
                            >
                              + {preset.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">
                        Domain Category <span style={{ color: "var(--accent-primary)" }}>*</span>
                        <span className="form-hint">(Tailors level benchmarks)</span>
                      </label>
                      <div className="wizard-pill-group" role="group" aria-label="Domain category">
                        {GOAL_CATEGORIES.map((cat) => (
                          <button
                            key={cat.id}
                            type="button"
                            className={`wizard-pill-btn ${category === cat.id ? "selected" : ""}`}
                            onClick={() => handleCategoryChange(cat.id)}
                          >
                            {cat.name}
                          </button>
                        ))}
                      </div>
                    </div>

                    {activeCategoryConfig.hasLanguageField && (
                      <div className="form-group">
                        <label className="form-label" htmlFor="language">
                          Target Language <span style={{ color: "var(--accent-primary)" }}>*</span>
                        </label>
                        <input
                          id="language"
                          type="text"
                          className="form-input"
                          placeholder="e.g. English, German, Japanese, Spanish"
                          value={language}
                          onChange={(e) => setLanguage(e.target.value)}
                        />
                      </div>
                    )}

                    <div className="form-group">
                      <label className="form-label" htmlFor="deadline">
                        Target Completion Date <span className="form-hint">(Optional)</span>
                      </label>
                      <input
                        id="deadline"
                        type="date"
                        className="form-input"
                        value={deadline}
                        onChange={(e) => setDeadline(e.target.value)}
                      />
                    </div>

                    <div className="wizard-footer-nav" style={{ justifyContent: "flex-end" }}>
                      <Button
                        variant="primary"
                        size="lg"
                        arrowBadge
                        disabled={!goal.trim()}
                        onClick={() => setFormStep(2)}
                      >
                        Next: Starting Level
                      </Button>
                    </div>
                  </div>
                )}

                {formStep === 2 && (
                  <div className="wizard-step-enter">
                    <div style={{ marginBottom: "22px" }}>
                      <h3 style={{ fontSize: "1.15rem", marginBottom: "4px" }}>Step 2: Starting Point &amp; Milestone</h3>
                      <p className="text-sm" style={{ margin: 0 }}>
                        Accurate baselines keep your daily schedule challenging yet sustainable.
                      </p>
                    </div>

                    <div className="grid-2">
                      <div className="form-group">
                        <label className="form-label" htmlFor="currentLevel">
                          Current Starting Level <span style={{ color: "var(--accent-primary)" }}>*</span>
                        </label>
                        <select
                          id="currentLevel"
                          className="form-select"
                          value={currentLevel}
                          onChange={(e) => setCurrentLevel(e.target.value)}
                        >
                          {activeCategoryConfig.levels.map((lvl) => (
                            <option key={lvl.id} value={lvl.id}>
                              {lvl.label}
                            </option>
                          ))}
                        </select>
                        {currentLevel === "custom" && (
                          <input
                            type="text"
                            className="form-input"
                            style={{ marginTop: "8px" }}
                            placeholder="Specify current capability"
                            value={customCurrentLevel}
                            onChange={(e) => setCustomCurrentLevel(e.target.value)}
                          />
                        )}
                      </div>

                      <div className="form-group">
                        <label className="form-label" htmlFor="targetLevel">
                          30-Day Target Milestone <span style={{ color: "var(--accent-primary)" }}>*</span>
                        </label>
                        <select
                          id="targetLevel"
                          className="form-select"
                          value={targetLevel}
                          onChange={(e) => setTargetLevel(e.target.value)}
                        >
                          {activeCategoryConfig.levels.map((lvl) => (
                            <option key={lvl.id} value={lvl.id}>
                              {lvl.label}
                            </option>
                          ))}
                        </select>
                        {targetLevel === "custom" && (
                          <input
                            type="text"
                            className="form-input"
                            style={{ marginTop: "8px" }}
                            placeholder="Specify target milestone"
                            value={customTargetLevel}
                            onChange={(e) => setCustomTargetLevel(e.target.value)}
                          />
                        )}
                      </div>
                    </div>

                    {activeCategoryConfig.hasScoreFields && (
                      <div className="grid-2">
                        <div className="form-group">
                          <label className="form-label" htmlFor="currentScore">Current Score / Percentile</label>
                          <input
                            id="currentScore"
                            type="text"
                            className="form-input"
                            placeholder="e.g. 580 / 800 or 65%"
                            value={currentScore}
                            onChange={(e) => setCurrentScore(e.target.value)}
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label" htmlFor="targetScore">Target Score / Milestone</label>
                          <input
                            id="targetScore"
                            type="text"
                            className="form-input"
                            placeholder="e.g. 750 / 800 or 95th percentile"
                            value={targetScore}
                            onChange={(e) => setTargetScore(e.target.value)}
                          />
                        </div>
                      </div>
                    )}

                    <div className="wizard-footer-nav">
                      <Button variant="glass" onClick={() => setFormStep(1)}>
                        &larr; Back
                      </Button>
                      <Button variant="primary" size="lg" arrowBadge onClick={() => setFormStep(3)}>
                        Next: Schedule &amp; Time
                      </Button>
                    </div>
                  </div>
                )}

                {formStep === 3 && (
                  <div className="wizard-step-enter">
                    <div style={{ marginBottom: "22px" }}>
                      <h3 style={{ fontSize: "1.15rem", marginBottom: "4px" }}>Step 3: Real Time Availability</h3>
                      <p className="text-sm" style={{ margin: 0 }}>
                        High-cognitive sessions are anchored directly into your preferred daily window.
                      </p>
                    </div>

                    <div className="form-group">
                      <label className="form-label" htmlFor="hours">
                        Available Daily Hours <span style={{ color: "var(--accent-primary)" }}>*</span>
                      </label>
                      <input
                        id="hours"
                        type="number"
                        step="0.5"
                        min="0.5"
                        max="16"
                        className="form-input"
                        value={hours}
                        onChange={(e) => setHours(parseFloat(e.target.value) || 0.5)}
                      />
                      <div className="wizard-hours-grid">
                        {[1.5, 2.0, 2.5, 3.5, 4.0].map((h) => (
                          <button
                            key={h}
                            type="button"
                            className={`wizard-hour-pill ${hours === h ? "selected" : ""}`}
                            onClick={() => setHours(h)}
                          >
                            {h}h
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">
                        Peak Focus Window <span style={{ color: "var(--accent-primary)" }}>*</span>
                      </label>
                      <div className="wizard-focus-grid" role="group" aria-label="Peak focus window">
                        {FOCUS_WINDOWS.map((win) => {
                          const isSelected = focus === win.id;
                          return (
                            <button
                              key={win.id}
                              type="button"
                              className={`wizard-focus-card ${isSelected ? "selected" : ""}`}
                              onClick={() => setFocus(win.id)}
                            >
                              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
                                <span
                                  style={{
                                    fontWeight: 700,
                                    fontSize: "0.94rem",
                                    color: isSelected ? "var(--accent-primary)" : "var(--text-display)",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "8px",
                                  }}
                                >
                                  <IconClock size={15} />
                                  <span>{win.label}</span>
                                </span>
                                <span className="font-mono" style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                                  {win.time}
                                </span>
                              </div>
                              <span style={{ fontSize: "0.78rem", color: "var(--text-secondary)" }}>
                                {win.hint}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label" htmlFor="timezone">
                        Your Timezone <span className="form-hint">(Auto-detected)</span>
                      </label>
                      <input
                        id="timezone"
                        type="text"
                        className="form-input font-mono"
                        value={timezone}
                        onChange={(e) => setTimezone(e.target.value)}
                        required
                      />
                    </div>

                    <div className="wizard-footer-nav">
                      <Button variant="glass" onClick={() => setFormStep(2)}>
                        &larr; Back
                      </Button>
                      <Button variant="primary" size="lg" arrowBadge onClick={() => setFormStep(4)}>
                        Next: Daily Context
                      </Button>
                    </div>
                  </div>
                )}

                {formStep === 4 && (
                  <div className="wizard-step-enter">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px", flexWrap: "wrap", marginBottom: "22px" }}>
                      <div>
                        <h3 style={{ fontSize: "1.15rem", marginBottom: "4px" }}>Step 4: Daily Context &amp; Notes</h3>
                        <p className="text-sm" style={{ margin: 0 }}>
                          Select quick tags or skip straight to review — all fields are optional.
                        </p>
                      </div>
                      <Button variant="ghost" size="sm" onClick={() => setFormStep(5)}>
                        Skip to Review &rarr;
                      </Button>
                    </div>

                    <div className="form-group">
                      <label className="form-label" htmlFor="fixed">
                        Fixed Commitments <span className="form-hint">(Work, classes, commute)</span>
                      </label>
                      <div className="wizard-pill-group" style={{ marginBottom: "8px" }}>
                        {COMMITMENT_QUICK_TAGS.map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            className={`wizard-pill-btn ${hasTagInCommaList(fixed, tag) ? "selected" : ""}`}
                            onClick={() => setFixed((prev) => toggleTagInCommaList(prev, tag))}
                          >
                            {hasTagInCommaList(fixed, tag) ? "✓" : "+"} {tag}
                          </button>
                        ))}
                      </div>
                      <textarea
                        id="fixed"
                        className="form-textarea"
                        rows={2}
                        placeholder="e.g. Work 9am-5pm Mon-Fri, family dinner 7pm."
                        value={fixed}
                        onChange={(e) => setFixed(e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label" htmlFor="distractions">
                        Common Distractions <span className="form-hint">(Helps AI add recovery buffers)</span>
                      </label>
                      <div className="wizard-pill-group" style={{ marginBottom: "8px" }}>
                        {DISTRACTION_QUICK_TAGS.map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            className={`wizard-pill-btn ${hasTagInCommaList(distractions, tag) ? "selected" : ""}`}
                            onClick={() => setDistractions((prev) => toggleTagInCommaList(prev, tag))}
                          >
                            {hasTagInCommaList(distractions, tag) ? "✓" : "+"} {tag}
                          </button>
                        ))}
                      </div>
                      <textarea
                        id="distractions"
                        className="form-textarea"
                        rows={2}
                        placeholder="e.g. Phone notifications, late-afternoon brain fog."
                        value={distractions}
                        onChange={(e) => setDistractions(e.target.value)}
                      />
                    </div>

                    <details
                      style={{
                        borderRadius: "14px",
                        border: "1px solid var(--border-subtle)",
                        backgroundColor: "var(--glass-1)",
                        padding: "12px 16px",
                        marginBottom: "8px",
                      }}
                    >
                      <summary
                        style={{
                          cursor: "pointer",
                          fontSize: "0.86rem",
                          fontWeight: 600,
                          color: "var(--text-secondary)",
                          userSelect: "none",
                        }}
                      >
                        + Add Previous Attempts or Preferences (Optional)
                      </summary>
                      <div style={{ marginTop: "14px" }}>
                        <div className="form-group">
                          <label className="form-label" htmlFor="previous">
                            Previous Attempts &amp; What Stalled
                          </label>
                          <textarea
                            id="previous"
                            className="form-textarea"
                            rows={2}
                            placeholder="e.g. Burned out on Day 5 without flexible scheduling."
                            value={previous}
                            onChange={(e) => setPrevious(e.target.value)}
                          />
                        </div>

                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <label className="form-label" htmlFor="constraints">
                            Learning Preferences
                          </label>
                          <textarea
                            id="constraints"
                            className="form-textarea"
                            rows={2}
                            placeholder="e.g. Prefer hands-on exercises over passive videos."
                            value={constraints}
                            onChange={(e) => setConstraints(e.target.value)}
                          />
                        </div>
                      </div>
                    </details>

                    <div className="wizard-footer-nav">
                      <Button variant="glass" onClick={() => setFormStep(3)}>
                        &larr; Back
                      </Button>
                      <Button variant="primary" size="lg" arrowBadge onClick={() => setFormStep(5)}>
                        Review &amp; Generate
                      </Button>
                    </div>
                  </div>
                )}

                {formStep === 5 && (
                  <div className="wizard-step-enter">
                    <div style={{ marginBottom: "22px" }}>
                      <h3 style={{ fontSize: "1.15rem", marginBottom: "4px" }}>Step 5: Review &amp; Generate</h3>
                      <p className="text-sm" style={{ margin: 0 }}>
                        Confirm your settings to generate and persist your 30-day timetable.
                      </p>
                    </div>

                    <div className="wizard-summary-box">
                      <div className="flex-between" style={{ marginBottom: "14px" }}>
                        <span className="text-xs text-muted" style={{ textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700 }}>
                          Plan Blueprint
                        </span>
                        <Button variant="ghost" size="sm" onClick={() => setFormStep(1)}>
                          Edit Details
                        </Button>
                      </div>

                      <div style={{ display: "flex", flexDirection: "column", gap: "12px", fontSize: "0.9rem" }}>
                        <div>
                          <span className="text-muted">Target Goal: </span>
                          <strong style={{ color: "var(--text-display)" }}>{goal}</strong>
                        </div>
                        <div className="grid-2">
                          <div>
                            <span className="text-muted">Category: </span>
                            <span style={{ color: "var(--text-primary)", fontWeight: 500 }}>
                              {activeCategoryConfig.name}
                            </span>
                          </div>
                          <div>
                            <span className="text-muted">Progression: </span>
                            <span style={{ color: "var(--accent-primary)", fontWeight: 600 }}>
                              {formatLevel(category, currentLevel, customCurrentLevel)} &rarr;{" "}
                              {formatLevel(category, targetLevel, customTargetLevel)}
                            </span>
                          </div>
                        </div>
                        <div className="grid-2">
                          <div>
                            <span className="text-muted">Daily Budget: </span>
                            <span style={{ color: "var(--text-primary)", fontWeight: 500 }}>
                              {hours} hours / day
                            </span>
                          </div>
                          <div>
                            <span className="text-muted">Focus Window: </span>
                            <span style={{ color: "var(--text-primary)", textTransform: "capitalize", fontWeight: 500 }}>
                              {focus}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {err && <div className="alert alert-error">{err}</div>}

                    <div className="wizard-footer-nav">
                      <Button variant="glass" onClick={() => setFormStep(4)}>
                        &larr; Back
                      </Button>
                      <Button
                        variant="primary"
                        size="lg"
                        arrowBadge
                        disabled={busy}
                        onClick={() => submitGoal()}
                      >
                        Generate My 30-Day Timetable
                      </Button>
                    </div>
                  </div>
                )}
              </form>
            </div>
          )}
        </div>
      </section>

      {/* 7. STORE-STYLE PRICING SHOWCASE (Gold ₹199 / Platinum ₹399 / Diamond ₹1,299) */}
      <section className="am-section-glow" style={{ padding: "88px 0", borderBottom: "1px solid var(--border-subtle)" }}>
        <div className="container-wide">
          <SectionHeader
            eyebrow="Subscriptions"
            titlePrimary="Simple tiers for"
            titleHighlight="every discipline level."
            description="Start with the 20-day ₹99 Platinum Beta or choose a monthly plan aligned with your goals, WhatsApp check-ins, and AI calling allowance."
            actionHref="/pricing"
            actionLabel="Full plan comparison"
          />

          <div className="grid-3" style={{ alignItems: "stretch" }}>
            <PricingCard
              kicker="Essential"
              name="Gold Plan"
              tagline="Organise your daily focus and build lasting momentum."
              priceDisplay="₹199"
              pricePeriod="/month"
              chips={["1 Goal", "5 Friends", "App Alerts"]}
              features={[
                "Personalised 30-day AI goal planning",
                "Hourly in-app check-in notifications",
                "Focus timer & XP progression system",
                "Daily and weekly reports",
              ]}
              ctaLabel={authChecked && !currentUser ? "Sign In for Gold" : "Choose Gold"}
              onSelect={() =>
                router.push(
                  authChecked && !currentUser
                    ? `/login?next=${encodeURIComponent("/checkout?plan=gold")}`
                    : "/checkout?plan=gold"
                )
              }
            />

            <PricingCard
              kicker="Smart Accountability"
              name="Platinum Plan"
              tagline="WhatsApp prompts and Hindi AI phone calls that keep you on schedule."
              priceDisplay="₹399"
              pricePeriod="/month"
              statusLabel="Popular"
              featured={true}
              chips={["3 Goals", "15 Friends", "15 AI Calls", "WhatsApp"]}
              features={[
                "Everything in Gold + enhanced AI research",
                "Hourly WhatsApp check-in notifications",
                "15 conversational AI calls/month (Hindi & English)",
                "Google Calendar integration & recovery",
              ]}
              ctaLabel={authChecked && !currentUser ? "Sign In for Platinum" : "Choose Platinum"}
              onSelect={() =>
                router.push(
                  authChecked && !currentUser
                    ? `/login?next=${encodeURIComponent("/checkout?plan=platinum")}`
                    : "/checkout?plan=platinum"
                )
              }
            />

            <PricingCard
              kicker="Complete Power"
              name="Diamond Plan"
              tagline="Multi-goal orchestration with maximum check-ins and calling allowance."
              priceDisplay="₹1,299"
              pricePeriod="/month"
              statusLabel="Complete"
              chips={["25 Goals", "50 Friends", "25 AI Calls", "2-Way Cal"]}
              features={[
                "Up to 25 concurrent goals with cross-planning",
                "WhatsApp messages for scheduled check-ins",
                "25 AI calls/month on custom preferred windows",
                "Full Google Calendar & comparative reports",
              ]}
              ctaLabel={authChecked && !currentUser ? "Sign In for Diamond" : "Choose Diamond"}
              onSelect={() =>
                router.push(
                  authChecked && !currentUser
                    ? `/login?next=${encodeURIComponent("/checkout?plan=diamond")}`
                    : "/checkout?plan=diamond"
                )
              }
            />
          </div>
        </div>
      </section>

      {/* 8. 2-COLUMN STICKY FAQ ACCORDION (Kaze Good-to-Know Pattern) */}
      <section style={{ padding: "88px 0", borderBottom: "1px solid var(--border-subtle)" }}>
        <div className="container-wide">
          <div className="am-split-12" style={{ gap: "48px" }}>
            <div className="am-sticky-col">
              <div className="am-eyebrow" style={{ marginBottom: "14px" }}>
                <span className="am-pulse-dot" />
                <span>Questions</span>
              </div>
              <h2
                style={{
                  fontSize: "clamp(2.4rem, 4.5vw, 3.75rem)",
                  lineHeight: 0.96,
                  marginBottom: "16px",
                }}
              >
                <span style={{ color: "var(--text-display)" }}>Good to</span>{" "}
                <span style={{ color: "var(--accent-primary)" }}>know.</span>
              </h2>
              <p style={{ maxWidth: "380px", marginBottom: "24px" }}>
                Can&rsquo;t find what you need? Reach our team directly or explore the complete help directory.
              </p>
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                <ButtonLink href="/contact" variant="glass">
                  Contact Support
                </ButtonLink>
                <ButtonLink href="/faq" variant="ghost">
                  All FAQs &rarr;
                </ButtonLink>
              </div>
            </div>

            <div>
              {HOME_FAQS.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div
                    key={faq.q}
                    className={`am-faq-item ${isOpen ? "open" : ""}`}
                    style={
                      idx === HOME_FAQS.length - 1
                        ? { borderBottom: "1px solid var(--border-subtle)" }
                        : undefined
                    }
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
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
                          fontSize: "clamp(1.05rem, 1.8vw, 1.25rem)",
                          fontWeight: 700,
                          color: "var(--text-display)",
                          lineHeight: 1.35,
                        }}
                      >
                        {faq.q}
                      </span>
                      <span className="am-faq-toggle" aria-hidden="true">
                        <IconPlus size={15} />
                      </span>
                    </button>

                    {isOpen && (
                      <p
                        style={{
                          marginTop: "14px",
                          marginBottom: 0,
                          fontSize: "0.94rem",
                          color: "var(--text-secondary)",
                          lineHeight: 1.65,
                          paddingRight: "48px",
                        }}
                      >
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

      {/* 9. SECURE ACCOUNT RESUME + FINAL FULL-BLEED CTA */}
      <section
        id="account-access"
        style={{
          padding: "104px 0",
          background: "radial-gradient(ellipse at 50% 50%, var(--ambient-glow) 0%, transparent 65%)",
          textAlign: "center",
        }}
      >
        <div className="container" style={{ maxWidth: "820px" }}>
          <div style={{ marginBottom: "18px" }}>
            <Badge variant="accent" dot>
              <IconShield size={13} />
              <span>Private Member Access</span>
            </Badge>
          </div>

          <h2
            className="display-title"
            style={{
              fontSize: "clamp(2.5rem, 6.2vw, 5.2rem)",
              lineHeight: 0.94,
              marginBottom: "20px",
            }}
          >
            <span style={{ color: "var(--text-display)" }}>Ready when</span>{" "}
            <span style={{ color: "var(--accent-primary)" }}>you are.</span>
          </h2>

          <p
            className="lead"
            style={{
              maxWidth: "560px",
              margin: "0 auto 36px",
              color: "var(--text-secondary)",
            }}
          >
            Start your 20-day ₹99 Platinum Beta pass or sign in to continue your active 30-day timetable right where you left off.
          </p>

          <div
            style={{
              display: "flex",
              gap: "14px",
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            <ButtonLink href="/beta" variant="primary" size="lg" arrowBadge>
              Claim ₹99 Beta Slot
            </ButtonLink>
            <ButtonLink href="/login" variant="glass" size="lg">
              Sign In to Dashboard
            </ButtonLink>
          </div>
        </div>
      </section>
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GOAL_CATEGORIES, getCategoryConfig, formatLevel } from "@/lib/categories";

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
  icon: string;
  time: string;
  hint: string;
}> = [
  { id: "morning", label: "Morning", icon: "🌅", time: "06:00 – 11:00", hint: "Peak clarity before distractions" },
  { id: "afternoon", label: "Afternoon", icon: "☀️", time: "12:00 – 17:00", hint: "Steady structured execution" },
  { id: "evening", label: "Evening", icon: "🌆", time: "17:00 – 21:00", hint: "Post-work or classes momentum" },
  { id: "night", label: "Night", icon: "🌙", time: "21:00 – 01:00", hint: "Quiet late-night deep work" },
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

  // Multi-step onboarding state (Steps 1 to 5)
  const [formStep, setFormStep] = useState(1);

  // Interactive Product Preview Tab State
  const [previewTab, setPreviewTab] = useState<"timetable" | "timer" | "checkin" | "ai">("timetable");
  const [previewTimerSec, setPreviewTimerSec] = useState(25 * 60);
  const [previewTimerActive, setPreviewTimerActive] = useState(false);

  // Request lookup state
  const [lookupCode, setLookupCode] = useState("");

  // Submission state & AI Synthesis state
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

  // Auto-detect timezone
  useEffect(() => {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (tz) setTimezone(tz);
    } catch {
      // Default to UTC
    }
  }, []);

  // Check user authentication status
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

  // Mini timer runner for interactive hero preview
  useEffect(() => {
    let interval: any;
    if (previewTimerActive) {
      interval = setInterval(() => {
        setPreviewTimerSec((prev) => (prev > 0 ? prev - 1 : 25 * 60));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [previewTimerActive]);

  // Animate generation steps while busy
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

  // Update level defaults when category changes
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
      router.push("/login?redirect=/#create-goal");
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

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate goal timetable.");
      }

      setCreatedRequest({
        id: data.id,
        requestCode: data.request_code,
        plan: data.plan,
        researchData: data.research_data,
      });
    } catch (e: any) {
      setErr(e.message || "An unexpected error occurred. Please check your connection.");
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
    { title: "Analyzing Your Goal & Schedule", desc: `Calibrating ${hours}h daily budget inside your peak ${focus} window.` },
    { title: "Synthesizing Goal Intelligence Blueprint", desc: "Isolating key milestones, required skills, and practical checkpoints." },
    { title: "Building 30-Day Execution Timetable", desc: "Constructing daily focus blocks with clear, actionable criteria." },
    { title: "Running Quality & Feasibility Check", desc: "Ensuring tasks are realistic, personalized, and structured for daily consistency." },
  ];

  const formatTimerDigits = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section className="futuristic-rings-container" style={{ paddingTop: "80px", paddingBottom: "72px" }}>
        <div className="futuristic-rings" style={{ top: "25%", left: "75%", opacity: 0.6 }} aria-hidden="true" />
        <div className="container" style={{ position: "relative", zIndex: 1 }}>
          <div style={{ maxWidth: "820px", marginBottom: "48px" }}>
            <div
              className="badge badge-yellow"
              style={{
                marginBottom: "20px",
                padding: "6px 14px",
                fontSize: "0.82rem",
                fontWeight: 700,
              }}
            >
              <span className="badge-dot" />
              <span>AuraMind &bull; Your Personal AI Accountability Assistant</span>
            </div>

            <h1 className="display-title" style={{ marginBottom: "16px" }}>
              Your Personal AI Accountability Assistant.
            </h1>

            <p style={{ maxWidth: "760px", marginBottom: "18px", fontSize: "1.35rem", color: "#FFFFFF", fontWeight: 700, lineHeight: 1.4 }}>
              &ldquo;Stop setting goals and abandoning them. Start following through with AI-powered accountability.&rdquo;
            </p>

            <p className="lead" style={{ maxWidth: "700px", marginBottom: "32px", fontSize: "1.05rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>
              Most productivity apps are just passive to-do lists. AuraMind doesn&apos;t just help you create goals — it researches your goal with AI, builds a personalized 30-day timetable, sends scheduled hourly check-ins, tracks your focus time, and helps you recover whenever you fall behind.
            </p>

            <div style={{ display: "flex", gap: "14px", flexWrap: "wrap", alignItems: "center" }}>
              <Link href="/beta" className="btn btn-primary btn-lg" style={{ fontWeight: 800 }}>
                🚀 JOIN THE ₹99 BETA
              </Link>
              <a href="#how-it-works" className="btn btn-secondary btn-lg">
                See How It Works &darr;
              </a>
              <a href="#create-goal" className="btn btn-secondary btn-lg">
                Create 30-Day Plan &rarr;
              </a>
              <Link href="/pricing" className="btn btn-secondary btn-lg">
                View Pricing
              </Link>
            </div>
          </div>

          {/* REAL APPLICATION DEMONSTRATION WORKSPACE */}
          <div id="product-preview" className="surface-elevated" style={{ padding: "0", overflow: "hidden" }}>
            {/* Top Workspace Bar */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "14px 20px",
                borderBottom: "1px solid var(--border-default)",
                backgroundColor: "var(--bg-secondary)",
                flexWrap: "wrap",
                gap: "10px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <span className="badge badge-yellow">Live Preview</span>
                <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-primary)" }}>
                  Goal: Full-Stack Cloud Architecture &amp; Python Services
                </span>
                <span className="text-xs text-muted" style={{ display: "inline-block" }}>
                  Day 1 of 30 &bull; Foundation Phase
                </span>
              </div>

              {/* Workspace Navigation Tabs */}
              <div className="tabs-nav" style={{ margin: 0 }}>
                <button
                  type="button"
                  className={`tabs-nav-btn ${previewTab === "timetable" ? "active" : ""}`}
                  onClick={() => setPreviewTab("timetable")}
                >
                  Timetable
                </button>
                <button
                  type="button"
                  className={`tabs-nav-btn ${previewTab === "timer" ? "active" : ""}`}
                  onClick={() => setPreviewTab("timer")}
                >
                  Focus Timer
                </button>
                <button
                  type="button"
                  className={`tabs-nav-btn ${previewTab === "checkin" ? "active" : ""}`}
                  onClick={() => setPreviewTab("checkin")}
                >
                  Hourly Check-in
                </button>
                <button
                  type="button"
                  className={`tabs-nav-btn ${previewTab === "ai" ? "active" : ""}`}
                  onClick={() => setPreviewTab("ai")}
                >
                  Ask AuraMind
                </button>
              </div>
            </div>

            {/* Preview Tab Contents */}
            <div style={{ padding: "24px" }}>
              {previewTab === "timetable" && (
                <div>
                  <div className="flex-between" style={{ marginBottom: "16px" }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: "1.05rem" }}>Today&rsquo;s Scheduled Blocks &bull; Day 1</h3>
                      <p style={{ margin: "2px 0 0", fontSize: "0.825rem" }}>
                        Scheduled during your preferred 07:00 &ndash; 11:00 morning focus window.
                      </p>
                    </div>
                    <span className="badge badge-neutral">3 Blocks &bull; 2.5h Total</span>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    <div className="task-item active-current priority-high">
                      <div className="flex-between" style={{ marginBottom: "4px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <span className="font-mono text-xs text-yellow font-bold">07:00 &ndash; 07:50</span>
                          <span className="badge badge-yellow">Learn &bull; High Priority</span>
                          <span className="badge badge-success" style={{ fontSize: "0.7rem", padding: "2px 6px" }}>In Progress</span>
                        </div>
                        <span className="text-xs text-muted">50m duration</span>
                      </div>
                      <strong style={{ fontSize: "0.95rem", color: "var(--text-primary)" }}>
                        Core Runtime Mechanics: Event Loops &amp; Memory Models
                      </strong>
                      <div className="text-xs text-secondary" style={{ marginTop: "4px" }}>
                        Goal: Understand core async execution and build confidence with clean, working code.
                      </div>
                    </div>

                    <div className="task-item priority-medium">
                      <div className="flex-between" style={{ marginBottom: "4px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <span className="font-mono text-xs text-secondary font-bold">08:00 &ndash; 08:50</span>
                          <span className="badge badge-neutral">Practice &bull; Medium Priority</span>
                        </div>
                        <span className="text-xs text-muted">50m duration</span>
                      </div>
                      <strong style={{ fontSize: "0.95rem", color: "var(--text-primary)" }}>
                        Guided Implementation Drills: Concurrency Benchmarking
                      </strong>
                      <div className="text-xs text-secondary" style={{ marginTop: "4px" }}>
                        Goal: Hands-on exercises and practical drills to apply what you learned.
                      </div>
                    </div>

                    <div className="task-item priority-low">
                      <div className="flex-between" style={{ marginBottom: "4px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <span className="font-mono text-xs text-muted font-bold">09:00 &ndash; 09:30</span>
                          <span className="badge badge-neutral">Review &bull; Low Priority</span>
                        </div>
                        <span className="text-xs text-muted">30m duration</span>
                      </div>
                      <strong style={{ fontSize: "0.95rem", color: "var(--text-primary)" }}>
                        Active Retrieval &amp; Check-In Reflection
                      </strong>
                      <div className="text-xs text-secondary" style={{ marginTop: "4px" }}>
                        Goal: Quick review and hourly check-in to confirm today&apos;s progress.
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {previewTab === "timer" && (
                <div style={{ textAlign: "center", padding: "16px 0" }}>
                  <span className="badge badge-yellow" style={{ marginBottom: "12px" }}>
                    Active Sprint: Core Runtime Mechanics
                  </span>
                  <div
                    className="font-mono font-bold"
                    style={{
                      fontSize: "4.2rem",
                      letterSpacing: "-0.04em",
                      color: previewTimerActive ? "var(--accent-primary)" : "var(--text-primary)",
                      marginBottom: "16px",
                      lineHeight: 1,
                    }}
                  >
                    {formatTimerDigits(previewTimerSec)}
                  </div>
                  <div style={{ display: "flex", justifyContent: "center", gap: "10px", marginBottom: "16px" }}>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => setPreviewTimerActive(!previewTimerActive)}
                    >
                      {previewTimerActive ? "Pause Sprint" : "Start Sprint"}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => {
                        setPreviewTimerActive(false);
                        setPreviewTimerSec(25 * 60);
                      }}
                    >
                      Reset
                    </button>
                  </div>
                  <p className="text-xs text-muted" style={{ margin: 0 }}>
                    Distraction-free focus sprint. Completed sessions automatically award XP and update daily metrics.
                  </p>
                </div>
              )}

              {previewTab === "checkin" && (
                <div>
                  <div className="flex-between" style={{ marginBottom: "14px" }}>
                    <h3 style={{ margin: 0, fontSize: "1.05rem" }}>Hourly Check-in &bull; Session Verification</h3>
                    <span className="badge badge-neutral">Signal, Not Shame</span>
                  </div>
                  <div className="surface" style={{ padding: "16px", backgroundColor: "var(--bg-secondary)" }}>
                    <div className="grid-2" style={{ marginBottom: "12px" }}>
                      <div>
                        <div className="text-xs text-muted">Planned Task</div>
                        <strong style={{ fontSize: "0.875rem" }}>07:00 &ndash; 07:50: Core Runtime Mechanics</strong>
                      </div>
                      <div>
                        <div className="text-xs text-muted">Verified Execution</div>
                        <span className="badge badge-success">Completed &bull; 45m Focused / 5m Friction</span>
                      </div>
                    </div>
                    <div style={{ borderTop: "1px solid var(--border-subtle)", paddingTop: "10px" }}>
                      <div className="text-xs text-yellow" style={{ fontWeight: 600, marginBottom: "2px" }}>
                        AuraMind AI Feedback:
                      </div>
                      <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                        &ldquo;High retention observed. The 5-minute break prevented fatigue accumulation before Block 2.&rdquo;
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {previewTab === "ai" && (
                <div>
                  <div className="flex-between" style={{ marginBottom: "12px" }}>
                    <h3 style={{ margin: 0, fontSize: "1.05rem" }}>Ask AuraMind &bull; Live Technical Tutor</h3>
                    <span className="badge badge-yellow">Context-Aware AI</span>
                  </div>
                  <div className="surface" style={{ padding: "16px", backgroundColor: "var(--bg-secondary)", marginBottom: "10px" }}>
                    <div style={{ display: "flex", gap: "10px", marginBottom: "8px" }}>
                      <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--accent-primary)" }}>AuraMind AI:</span>
                      <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--text-primary)" }}>
                        &ldquo;For today&rsquo;s Block 1 on Python decorators, remember the golden rule: a decorator is a function returning another callable. Avoid modifying internal function signatures unless you preserve <code>*args, **kwargs</code> with <code>@functools.wraps</code>.&rdquo;
                      </p>
                    </div>
                  </div>
                  <div className="text-xs text-muted">
                    Connected to Google Gemini learning-science models. Integrated with your live schedule and check-in history.
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. THE 6-STEP ACCOUNTABILITY USER JOURNEY */}
      <section id="how-it-works" style={{ padding: "80px 0", borderTop: "1px solid var(--border-default)", backgroundColor: "#0C0C0C" }}>
        <div className="container" style={{ maxWidth: "1080px" }}>
          <div style={{ textAlign: "center", maxWidth: "760px", margin: "0 auto 52px" }}>
            <span className="badge badge-yellow" style={{ marginBottom: "12px" }}>
              HOW AURAMIND WORKS
            </span>
            <h2 style={{ fontSize: "2.4rem", fontWeight: 800, margin: "0 0 14px", letterSpacing: "-0.02em" }}>
              The 6-Step Daily Accountability Loop
            </h2>
            <p style={{ color: "var(--text-secondary)", fontSize: "1.05rem", lineHeight: 1.6, margin: 0 }}>
              AuraMind doesn&apos;t just help you create goals. It keeps you accountable every single day until you finish them.
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(310px, 1fr))",
              gap: "24px",
            }}
          >
            {[
              {
                step: "01",
                title: "Submit Your Goal",
                desc: "Tell AuraMind what you want to achieve, your current experience level, and how much daily time you have.",
                icon: "🎯",
              },
              {
                step: "02",
                title: "Get a Personalised 30-Day Plan",
                desc: "Our AI breaks down your goal into achievable, step-by-step daily activities calibrated to your schedule.",
                icon: "📅",
              },
              {
                step: "03",
                title: "Start Your Goal",
                desc: "Activate your plan with one click to initialize progress tracking and open your Day 1 schedule.",
                icon: "🚀",
              },
              {
                step: "04",
                title: "Receive Scheduled Check-ins",
                desc: "In-app notifications and scheduled reminders prompt you during your focus window so you never lose momentum.",
                icon: "⏰",
              },
              {
                step: "05",
                title: "Track Your Focus Time",
                desc: "Use the built-in focus timer, log completed blocks, earn XP, and review your daily consistency reports.",
                icon: "⚡",
              },
              {
                step: "06",
                title: "Recover When You Miss a Task",
                desc: "Life happens. When you fall behind, AuraMind suggests a recovery plan and rebalances future days without guilt.",
                icon: "🔄",
              },
            ].map((s) => (
              <div
                key={s.step}
                className="card"
                style={{
                  padding: "28px",
                  backgroundColor: "var(--bg-card)",
                  border: "1px solid var(--border-default)",
                  borderRadius: "16px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: "1.8rem" }}>{s.icon}</span>
                  <span
                    style={{
                      fontFamily: "monospace",
                      fontSize: "0.78rem",
                      fontWeight: 700,
                      color: "var(--accent-primary)",
                      backgroundColor: "rgba(255, 214, 0, 0.08)",
                      padding: "4px 10px",
                      borderRadius: "9999px",
                    }}
                  >
                    STEP {s.step}
                  </span>
                </div>
                <h3 style={{ fontSize: "1.15rem", fontWeight: 800, margin: 0, color: "#FFFFFF" }}>
                  {s.title}
                </h3>
                <p style={{ margin: 0, fontSize: "0.88rem", color: "var(--text-secondary)", lineHeight: 1.55 }}>
                  {s.desc}
                </p>
              </div>
            ))}
          </div>

          {/* Central Differentiator Callout Box */}
          <div
            style={{
              marginTop: "48px",
              padding: "28px 32px",
              background: "linear-gradient(135deg, rgba(255, 214, 0, 0.06) 0%, rgba(255, 214, 0, 0.02) 100%)",
              border: "1px solid rgba(255, 214, 0, 0.24)",
              borderRadius: "20px",
              textAlign: "center",
            }}
          >
            <div style={{ fontSize: "0.82rem", fontWeight: 800, color: "var(--accent-primary)", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: "8px" }}>
              THE AURAMIND DIFFERENCE
            </div>
            <div style={{ fontSize: "1.35rem", fontWeight: 800, color: "#FFFFFF", maxWidth: "800px", margin: "0 auto 8px" }}>
              &ldquo;AuraMind doesn&apos;t just help users create goals. It helps them stay accountable while working towards them.&rdquo;
            </div>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.92rem", margin: 0 }}>
              No fake metrics. No overwhelming dashboards. Just real daily progress and follow-through.
            </p>
          </div>
        </div>
      </section>

      {/* 3. CORE PRODUCT CAPABILITIES - BENTO 2-3-2 ARCHITECTURE */}
      <section className="futuristic-rings-container" style={{ padding: "96px 0", borderTop: "1px solid var(--border-default)" }}>
        <div className="futuristic-rings" aria-hidden="true" />
        <div className="container" style={{ position: "relative", zIndex: 1 }}>
          <div style={{ maxWidth: "780px", marginBottom: "56px" }}>
            <div className="badge badge-yellow" style={{ marginBottom: "16px", textTransform: "uppercase", letterSpacing: "0.08em" }}>
              <span className="badge-dot" />
              <span>Core Features</span>
            </div>
            <h2 style={{ fontSize: "2.5rem", fontWeight: 800, letterSpacing: "-0.03em", marginBottom: "16px", color: "var(--text-primary)" }}>
              Engineered for Real Follow-Through
            </h2>
            <p className="lead" style={{ fontSize: "1.05rem", color: "var(--text-secondary)", lineHeight: 1.6, maxWidth: "700px" }}>
              Traditional productivity tools rely entirely on unbroken willpower. AuraMind combines structured daily planning with proactive check-ins to make consistency automatic.
            </p>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {/* Bento Row 1: 2 Columns */}
            <div className="bento-row-2" style={{ margin: 0 }}>
              <div className="bento-card">
                <div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
                    <span className="bento-card-tag" style={{ margin: 0 }}>01 / SMART GOAL BREAKDOWN</span>
                    <div className="dot-matrix" aria-hidden="true">
                      <span className="dot-matrix-dot" />
                      <span className="dot-matrix-dot" />
                      <span className="dot-matrix-dot" />
                      <span className="dot-matrix-dot" />
                      <span className="dot-matrix-dot" />
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: "16px", marginBottom: "14px" }}>
                    <div className="bento-card-icon">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="11" cy="11" r="8" />
                        <line x1="21" y1="21" x2="16.65" y2="16.65" />
                        <line x1="11" y1="8" x2="11" y2="14" />
                        <line x1="8" y1="11" x2="14" y2="11" />
                      </svg>
                    </div>
                    <h3 className="bento-card-title" style={{ margin: "4px 0 0" }}>From Overwhelmed to Clear Steps</h3>
                  </div>
                </div>
                <p className="bento-card-desc" style={{ margin: 0 }}>
                  Before writing your schedule, AuraMind analyzes your current level and daily available hours to break complex ambitions into achievable daily tasks.
                </p>
              </div>

              <div className="bento-card">
                <div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
                    <span className="bento-card-tag" style={{ margin: 0 }}>02 / 30-DAY TIMETABLE</span>
                    <div className="dot-matrix" aria-hidden="true">
                      <span className="dot-matrix-dot" />
                      <span className="dot-matrix-dot" />
                      <span className="dot-matrix-dot" />
                      <span className="dot-matrix-dot" />
                      <span className="dot-matrix-dot" />
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: "16px", marginBottom: "14px" }}>
                    <div className="bento-card-icon">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                        <line x1="16" y1="2" x2="16" y2="6" />
                        <line x1="8" y1="2" x2="8" y2="6" />
                        <line x1="3" y1="10" x2="21" y2="10" />
                        <path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01" />
                      </svg>
                    </div>
                    <h3 className="bento-card-title" style={{ margin: "4px 0 0" }}>Personalized Daily Schedule</h3>
                  </div>
                </div>
                <p className="bento-card-desc" style={{ margin: 0 }}>
                  Generates an exact 30-day schedule divided into 4 clear stages: Foundation, Skill Building, Practical Application, and Final Milestone, calibrated to your preferred focus window.
                </p>
              </div>
            </div>

            {/* Bento Row 2: 3 Columns */}
            <div className="bento-row-3" style={{ margin: 0 }}>
              <div className="bento-card">
                <div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
                    <span className="bento-card-tag" style={{ margin: 0 }}>03 / FOCUS TIMER</span>
                    <div className="dot-matrix" aria-hidden="true">
                      <span className="dot-matrix-dot" />
                      <span className="dot-matrix-dot" />
                      <span className="dot-matrix-dot" />
                      <span className="dot-matrix-dot" />
                      <span className="dot-matrix-dot" />
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: "16px", marginBottom: "14px" }}>
                    <div className="bento-card-icon">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="13" r="8" />
                        <line x1="12" y1="9" x2="12" y2="13" />
                        <line x1="12" y1="13" x2="15" y2="15" />
                        <path d="M12 2v3M9 2h6" />
                      </svg>
                    </div>
                    <h3 className="bento-card-title" style={{ margin: "4px 0 0" }}>Distraction-Free Focus</h3>
                  </div>
                </div>
                <p className="bento-card-desc" style={{ margin: 0 }}>
                  Built-in productivity timer supporting 25m, 50m, 90m, and custom intervals. Tracks deep-work minutes and awards XP upon completion.
                </p>
              </div>

              <div className="bento-card">
                <div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
                    <span className="bento-card-tag" style={{ margin: 0 }}>04 / HOURLY CHECK-INS</span>
                    <div className="dot-matrix" aria-hidden="true">
                      <span className="dot-matrix-dot" />
                      <span className="dot-matrix-dot" />
                      <span className="dot-matrix-dot" />
                      <span className="dot-matrix-dot" />
                      <span className="dot-matrix-dot" />
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: "16px", marginBottom: "14px" }}>
                    <div className="bento-card-icon">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
                        <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
                        <path d="M9 14l2 2 4-4" />
                      </svg>
                    </div>
                    <h3 className="bento-card-title" style={{ margin: "4px 0 0" }}>Real-Time Accountability</h3>
                  </div>
                </div>
                <p className="bento-card-desc" style={{ margin: 0 }}>
                  Log what you actually completed. If you get distracted or tired, AuraMind records the reason and helps you get back on track without judgment.
                </p>
              </div>

              <div className="bento-card">
                <div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
                    <span className="bento-card-tag" style={{ margin: 0 }}>05 / 24/7 AI COACH</span>
                    <div className="dot-matrix" aria-hidden="true">
                      <span className="dot-matrix-dot" />
                      <span className="dot-matrix-dot" />
                      <span className="dot-matrix-dot" />
                      <span className="dot-matrix-dot" />
                      <span className="dot-matrix-dot" />
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: "16px", marginBottom: "14px" }}>
                    <div className="bento-card-icon">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 2a4 4 0 0 1 4 4c0 1.25-.57 2.37-1.47 3.1A7.002 7.002 0 0 1 19 16v1a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-1a7.002 7.002 0 0 1 4.47-6.9A4.002 4.002 0 0 1 8 6a4 4 0 0 1 4-4z" />
                        <path d="M9 12h6M12 9v6" />
                      </svg>
                    </div>
                    <h3 className="bento-card-title" style={{ margin: "4px 0 0" }}>Ask AuraMind Anytime</h3>
                  </div>
                </div>
                <p className="bento-card-desc" style={{ margin: 0 }}>
                  Ask questions whenever you get stuck. Your AI assistant has full access to your timetable, notes, and check-in history to give direct, actionable advice.
                </p>
              </div>
            </div>

            {/* Bento Row 3: 2 Columns */}
            <div className="bento-row-2" style={{ margin: 0 }}>
              <div className="bento-card">
                <div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
                    <span className="bento-card-tag" style={{ margin: 0 }}>06 / PROGRESS REPORTS</span>
                    <div className="dot-matrix" aria-hidden="true">
                      <span className="dot-matrix-dot" />
                      <span className="dot-matrix-dot" />
                      <span className="dot-matrix-dot" />
                      <span className="dot-matrix-dot" />
                      <span className="dot-matrix-dot" />
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: "16px", marginBottom: "14px" }}>
                    <div className="bento-card-icon">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="18" y1="20" x2="18" y2="10" />
                        <line x1="12" y1="20" x2="12" y2="4" />
                        <line x1="6" y1="20" x2="6" y2="14" />
                        <path d="M4 20h16" />
                      </svg>
                    </div>
                    <h3 className="bento-card-title" style={{ margin: "4px 0 0" }}>Clear Daily &amp; Weekly Analytics</h3>
                  </div>
                </div>
                <p className="bento-card-desc" style={{ margin: 0 }}>
                  Real metrics calculate focus vs distraction time, identifying your most productive time of day and common hurdles.
                </p>
              </div>

              <div className="bento-card">
                <div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
                    <span className="bento-card-tag" style={{ margin: 0 }}>07 / MISSED-TASK RECOVERY</span>
                    <div className="dot-matrix" aria-hidden="true">
                      <span className="dot-matrix-dot" />
                      <span className="dot-matrix-dot" />
                      <span className="dot-matrix-dot" />
                      <span className="dot-matrix-dot" />
                      <span className="dot-matrix-dot" />
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: "16px", marginBottom: "14px" }}>
                    <div className="bento-card-icon">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21.5 2v6h-6M2.5 22v-6h6" />
                        <path d="M22 11.5A10 10 0 0 0 3.2 7.2L2.5 8M2 12.5a10 10 0 0 0 18.8 4.3l.7.7" />
                      </svg>
                    </div>
                    <h3 className="bento-card-title" style={{ margin: "4px 0 0" }}>Schedule Recovery Without Guilt</h3>
                  </div>
                </div>
                <p className="bento-card-desc" style={{ margin: 0 }}>
                  Life happens. When you fall behind, AuraMind suggests an adaptive recovery plan to rebalance future days so you stay on track.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. MULTI-STEP GOAL ONBOARDING EXPERIENCE */}
      <section id="create-goal" style={{ padding: "80px 0", borderTop: "1px solid var(--border-subtle)" }}>
        <div className="container-narrow">
          {/* STATE 1: INSTANT TIMETABLE READY */}
          {createdRequest ? (
            <div className="surface-accent" style={{ padding: "36px 28px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
                <span className="badge badge-success">
                  <span className="badge-dot" />
                  Synthesis Complete
                </span>
                <span className="text-xs text-muted">Ready in memory &amp; saved to database</span>
              </div>

              <h2 style={{ fontSize: "1.9rem", marginBottom: "8px" }}>Your 30-Day Timetable is Ready</h2>
              <p style={{ marginBottom: "24px" }}>
                AuraMind has researched your learning trajectory, resolved common bottlenecks, and structured an exact day-by-day plan calibrated to your real availability.
              </p>

              {/* ACCESS CODE CARD */}
              <div
                style={{
                  backgroundColor: "var(--bg-secondary)",
                  border: "1px solid var(--border-default)",
                  borderRadius: "var(--radius-sm)",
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
                    Your Persistent Access Code
                  </div>
                  <div className="font-mono" style={{ fontSize: "1.25rem", fontWeight: 800, color: "var(--accent-primary)" }}>
                    {createdRequest.requestCode}
                  </div>
                </div>

                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => copyCodeToClipboard(createdRequest.requestCode)}
                >
                  {copiedCode ? "Copied!" : "Copy Access Code"}
                </button>
              </div>

              {/* ROADMAP OVERVIEW */}
              {createdRequest.plan && (
                <div style={{ marginBottom: "28px" }}>
                  <div style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                    Executive Curriculum Summary:
                  </div>
                  <div className="surface" style={{ padding: "16px", backgroundColor: "var(--bg-secondary)", marginBottom: "16px" }}>
                    <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--text-primary)" }}>
                      {createdRequest.plan.goal_summary}
                    </p>
                  </div>

                  <div className="grid-2" style={{ gap: "10px" }}>
                    {createdRequest.plan.weekly_focus?.map((wf: any) => (
                      <div
                        key={wf.week}
                        style={{
                          backgroundColor: "var(--bg-secondary)",
                          padding: "12px 14px",
                          borderRadius: "var(--radius-sm)",
                          border: "1px solid var(--border-subtle)",
                        }}
                      >
                        <strong style={{ fontSize: "0.85rem", color: "var(--accent-primary)" }}>
                          Week {wf.week}: {wf.title}
                        </strong>
                        <div className="text-xs text-secondary" style={{ marginTop: "3px" }}>
                          {wf.expected_outcome}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ACTION BUTTONS */}
              <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="btn btn-primary btn-lg"
                  disabled={isStartingDirectly}
                  onClick={() => launchDay1Now(createdRequest.id)}
                  style={{ minWidth: "200px" }}
                >
                  {isStartingDirectly ? "Opening Workspace..." : "Start Day 1 Now \u2192"}
                </button>
                <Link href={`/goal/${createdRequest.id}`} className="btn btn-secondary btn-lg">
                  Inspect Full Schedule
                </Link>
                <button
                  type="button"
                  className="btn btn-ghost btn-lg"
                  onClick={() => {
                    setCreatedRequest(null);
                    setGoal("");
                    setFormStep(1);
                  }}
                >
                  Create Another Goal
                </button>
              </div>
            </div>
          ) : busy ? (
            /* STATE 2: SYNTHESIS IN PROGRESS */
            <div className="surface-accent" style={{ padding: "40px 28px", textAlign: "center" }}>
              <span className="badge badge-yellow pulse" style={{ marginBottom: "16px" }}>
                AI Synthesis Active
              </span>

              <h2 style={{ fontSize: "1.9rem", marginBottom: "8px" }}>Engineering Your 30-Day Timetable</h2>
              <p style={{ maxWidth: "540px", margin: "0 auto 28px" }}>
                Analyzing baseline, sequencing deliberate practice blocks, and calculating cognitive recovery windows.
              </p>

              {/* Step Telemetry */}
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
                        padding: "10px 14px",
                        borderRadius: "var(--radius-sm)",
                        marginBottom: "8px",
                        backgroundColor: isCurrent ? "var(--bg-elevated)" : "transparent",
                        border: isCurrent ? "1px solid var(--accent-border)" : "1px solid transparent",
                        transition: "all var(--transition-fast)",
                      }}
                    >
                      <div
                        style={{
                          width: "22px",
                          height: "22px",
                          borderRadius: "50%",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "0.75rem",
                          fontWeight: 700,
                          backgroundColor: isDone ? "var(--accent-primary)" : isCurrent ? "var(--accent-muted)" : "var(--bg-secondary)",
                          color: isDone ? "#0A0A0A" : isCurrent ? "var(--accent-primary)" : "var(--text-muted)",
                          border: isCurrent ? "1px solid var(--accent-primary)" : "1px solid var(--border-default)",
                          flexShrink: 0,
                        }}
                      >
                        {isDone ? "\u2713" : idx + 1}
                      </div>
                      <div>
                        <strong
                          style={{
                            fontSize: "0.9rem",
                            color: isCurrent ? "var(--accent-primary)" : isDone ? "var(--text-primary)" : "var(--text-muted)",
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
                Connecting with Gemini learning-science models... takes only a few seconds.
              </div>
            </div>
          ) : authChecked && !currentUser ? (
            /* STATE: AUTHENTICATION REQUIRED TO CREATE GOAL */
            <div
              className="wizard-card wizard-step-enter"
              style={{
                padding: "44px 32px",
                textAlign: "center",
                maxWidth: "600px",
                margin: "0 auto",
              }}
            >
              <div style={{ display: "inline-flex", justifyContent: "center", marginBottom: "16px" }}>
                <span className="badge badge-yellow">Sign In Required</span>
              </div>

              <h2 style={{ fontSize: "1.8rem", fontWeight: 800, marginBottom: "12px", color: "var(--text-primary)" }}>
                Sign In to Create Your 30-Day Plan
              </h2>

              <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem", lineHeight: 1.6, maxWidth: "460px", margin: "0 auto 28px" }}>
                AuraMind crafts personalized 30-day goal timetables and syncs your daily milestones to Google Calendar. Log in or create an account to build yours.
              </p>

              <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
                <Link
                  href="/login?redirect=/#create-goal"
                  className="btn btn-primary btn-lg"
                  style={{ minWidth: "190px" }}
                >
                  Sign In to Continue →
                </Link>
                <Link
                  href="/signup?redirect=/#create-goal"
                  className="btn btn-secondary btn-lg"
                  style={{ minWidth: "170px" }}
                >
                  Create Account
                </Link>
              </div>

              <div style={{ marginTop: "22px", fontSize: "0.8rem", color: "var(--text-muted)" }}>
                Instant access with Google or Email. All progress automatically saved.
              </div>
            </div>
          ) : (
            /* STATE 3: MULTI-STEP GOAL CREATION WIZARD */
            <div className="wizard-card">
              {/* Header & Interactive Stepper */}
              <div style={{ marginBottom: "28px" }}>
                <div className="flex-between" style={{ marginBottom: "6px", flexWrap: "wrap", gap: "8px" }}>
                  <div>
                    <span className="badge badge-yellow" style={{ marginBottom: "8px" }}>Goal Setup Wizard</span>
                    <h2 style={{ fontSize: "1.65rem", margin: 0, letterSpacing: "-0.025em" }}>
                      Plan Your 30-Day Trajectory
                    </h2>
                  </div>
                  <span
                    className="badge badge-neutral"
                    style={{ fontSize: "0.78rem", fontWeight: 600 }}
                  >
                    Step {formStep} of 5
                  </span>
                </div>

                {/* Clickable Pill Stepper */}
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
                          {isCompleted ? "✓" : s.id}
                        </span>
                        <span>{s.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Smooth Progress Track */}
                <div className="wizard-progress-track" aria-hidden="true">
                  <div
                    className="wizard-progress-fill"
                    style={{ width: `${(formStep / 5) * 100}%` }}
                  />
                </div>
              </div>

              <form onSubmit={(e) => e.preventDefault()}>
                {/* STEP 1: DEFINE YOUR GOAL */}
                {formStep === 1 && (
                  <div className="wizard-step-enter">
                    <div style={{ marginBottom: "22px" }}>
                      <h3 style={{ fontSize: "1.12rem", marginBottom: "4px" }}>Step 1: Define Your Target Outcome</h3>
                      <p className="text-sm" style={{ margin: 0 }}>
                        Describe what you want to achieve, or tap an inspiration below to get started quickly.
                      </p>
                    </div>

                    <div className="form-group">
                      <label className="form-label" htmlFor="goal">
                        Goal Statement <span style={{ color: "var(--accent-primary)" }}>*</span>
                        <span className="form-hint">(Be specific and measurable)</span>
                      </label>
                      <input
                        id="goal"
                        type="text"
                        className="form-input"
                        required
                        placeholder="e.g. Master Python async services and build a production API"
                        value={goal}
                        onChange={(e) => setGoal(e.target.value)}
                      />

                      {/* Quick Goal Presets for Effortless Start */}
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
                      <label className="form-label" htmlFor="category">
                        Domain Category <span style={{ color: "var(--accent-primary)" }}>*</span>
                        <span className="form-hint">(Tailors level benchmarks &amp; schedule)</span>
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
                          placeholder="e.g. German, Japanese, Spanish, English"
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
                      <button
                        type="button"
                        className="btn btn-primary btn-lg"
                        disabled={!goal.trim()}
                        onClick={() => setFormStep(2)}
                      >
                        Next: Starting Level →
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 2: STARTING POINT & BENCHMARKS */}
                {formStep === 2 && (
                  <div className="wizard-step-enter">
                    <div style={{ marginBottom: "22px" }}>
                      <h3 style={{ fontSize: "1.12rem", marginBottom: "4px" }}>Step 2: Calibrate Starting Point &amp; Milestone</h3>
                      <p className="text-sm" style={{ margin: 0 }}>
                        Accurate levels ensure your daily tasks feel balanced and realistic.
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
                          <label className="form-label" htmlFor="currentScore">Current Score / Practice Percentile</label>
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
                      <button type="button" className="btn btn-secondary" onClick={() => setFormStep(1)}>
                        ← Back
                      </button>
                      <button type="button" className="btn btn-primary btn-lg" onClick={() => setFormStep(3)}>
                        Next: Schedule &amp; Time →
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 3: AVAILABILITY & FOCUS WINDOW */}
                {formStep === 3 && (
                  <div className="wizard-step-enter">
                    <div style={{ marginBottom: "22px" }}>
                      <h3 style={{ fontSize: "1.12rem", marginBottom: "4px" }}>Step 3: Define Real Time Availability</h3>
                      <p className="text-sm" style={{ margin: 0 }}>
                        Hardest deep work will be placed right inside your peak energy hours.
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
                                <span style={{ fontWeight: 700, fontSize: "0.94rem", color: isSelected ? "var(--accent-primary)" : "var(--text-primary)" }}>
                                  {win.icon} {win.label}
                                </span>
                                <span style={{ fontSize: "0.75rem", fontFamily: "monospace", opacity: 0.85 }}>
                                  {win.time}
                                </span>
                              </div>
                              <span style={{ fontSize: "0.76rem", color: "var(--text-muted)" }}>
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
                      <button type="button" className="btn btn-secondary" onClick={() => setFormStep(2)}>
                        ← Back
                      </button>
                      <button type="button" className="btn btn-primary btn-lg" onClick={() => setFormStep(4)}>
                        Next: Daily Context →
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 4: IDENTIFY CHALLENGES & FRICTION */}
                {formStep === 4 && (
                  <div className="wizard-step-enter">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px", flexWrap: "wrap", marginBottom: "22px" }}>
                      <div>
                        <h3 style={{ fontSize: "1.12rem", marginBottom: "4px" }}>Step 4: Daily Context &amp; Optional Notes</h3>
                        <p className="text-sm" style={{ margin: 0 }}>
                          Tap quick tags or skip straight to review — all fields here are optional.
                        </p>
                      </div>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        style={{ color: "var(--accent-primary)" }}
                        onClick={() => setFormStep(5)}
                      >
                        Skip to Review →
                      </button>
                    </div>

                    <div className="form-group">
                      <label className="form-label" htmlFor="fixed">
                        Fixed Commitments
                        <span className="form-hint">(Work, classes, commute)</span>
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
                        Common Distractions
                        <span className="form-hint">(Helps AI add recovery buffers)</span>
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
                        backgroundColor: "rgba(255, 255, 255, 0.02)",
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
                            placeholder="e.g. Tried reading a textbook for 2 hours daily, burned out after Day 5."
                            value={previous}
                            onChange={(e) => setPrevious(e.target.value)}
                          />
                        </div>

                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <label className="form-label" htmlFor="constraints">
                            Learning Preferences or Notes
                          </label>
                          <textarea
                            id="constraints"
                            className="form-textarea"
                            rows={2}
                            placeholder="e.g. Prefer hands-on exercises over long video lectures."
                            value={constraints}
                            onChange={(e) => setConstraints(e.target.value)}
                          />
                        </div>
                      </div>
                    </details>

                    <div className="wizard-footer-nav">
                      <button type="button" className="btn btn-secondary" onClick={() => setFormStep(3)}>
                        ← Back
                      </button>
                      <button type="button" className="btn btn-primary btn-lg" onClick={() => setFormStep(5)}>
                        Review &amp; Generate →
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 5: REVIEW & SYNTHESIZE */}
                {formStep === 5 && (
                  <div className="wizard-step-enter">
                    <div style={{ marginBottom: "22px" }}>
                      <h3 style={{ fontSize: "1.12rem", marginBottom: "4px" }}>Step 5: Review &amp; Generate Your Plan</h3>
                      <p className="text-sm" style={{ margin: 0 }}>
                        Everything looks good? Hit generate to build your saved 30-day timetable.
                      </p>
                    </div>

                    {/* Parameter Summary Box */}
                    <div className="wizard-summary-box">
                      <div className="flex-between" style={{ marginBottom: "14px" }}>
                        <span className="text-xs text-muted" style={{ textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700 }}>
                          Your Plan Blueprint
                        </span>
                        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setFormStep(1)}>
                          Edit Details
                        </button>
                      </div>

                      <div style={{ display: "flex", flexDirection: "column", gap: "12px", fontSize: "0.9rem" }}>
                        <div>
                          <span className="text-muted">Target Goal: </span>
                          <strong style={{ color: "var(--text-primary)" }}>{goal}</strong>
                        </div>
                        <div className="grid-2">
                          <div>
                            <span className="text-muted">Category: </span>
                            <span style={{ color: "var(--text-primary)", fontWeight: 500 }}>{activeCategoryConfig.name}</span>
                          </div>
                          <div>
                            <span className="text-muted">Progression: </span>
                            <span style={{ color: "var(--accent-primary)", fontWeight: 600 }}>
                              {formatLevel(category, currentLevel, customCurrentLevel)} → {formatLevel(category, targetLevel, customTargetLevel)}
                            </span>
                          </div>
                        </div>
                        <div className="grid-2">
                          <div>
                            <span className="text-muted">Daily Time: </span>
                            <span style={{ color: "var(--text-primary)", fontWeight: 500 }}>{hours} hours / day</span>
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
                      <button type="button" className="btn btn-secondary" onClick={() => setFormStep(4)}>
                        ← Back
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary btn-lg"
                        disabled={busy}
                        onClick={() => submitGoal()}
                        style={{ flex: 1, maxWidth: "340px" }}
                      >
                        Generate My 30-Day Timetable →
                      </button>
                    </div>
                  </div>
                )}
              </form>
            </div>
          )}
        </div>
      </section>

      {/* 4. SECURE ACCOUNT ACCESS & RESUME SECTION */}
      <section id="account-access" style={{ padding: "64px 0", borderTop: "1px solid var(--border-subtle)", backgroundColor: "var(--bg-secondary)" }}>
        <div className="container-narrow text-center" style={{ textAlign: "center", maxWidth: "640px", margin: "0 auto" }}>
          <span className="badge badge-yellow" style={{ marginBottom: "10px" }}>
            🔒 Authenticated Member Access
          </span>
          <h2 style={{ fontSize: "1.8rem", fontWeight: 800, margin: "0 0 10px", color: "#FFFFFF" }}>
            Already on an AuraMind Goal Journey?
          </h2>
          <p style={{ margin: "0 auto 28px", color: "var(--text-secondary)", fontSize: "0.95rem", lineHeight: 1.6 }}>
            Sign in to your authenticated account to open your active 30-day timetable, track verified focus sessions, and review daily accountability check-in logs.
          </p>

          <div style={{ display: "flex", gap: "14px", justifyContent: "center", flexWrap: "wrap", marginBottom: "18px" }}>
            <Link
              href="/login"
              className="btn btn-primary"
              style={{ padding: "12px 28px", fontWeight: 800, fontSize: "0.95rem" }}
            >
              Sign In to Your Dashboard &rarr;
            </Link>
            <Link
              href="/signup"
              className="btn btn-secondary"
              style={{ padding: "12px 28px", fontWeight: 700, fontSize: "0.95rem" }}
            >
              Create Account
            </Link>
          </div>

          <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
            Your personal goals, check-ins, and timetable adjustments are securely isolated to your authenticated account.
          </div>
        </div>
      </section>

      {/* 5. SUBSCRIPTION PLANS CALLOUT SECTION */}
      <section style={{ padding: "64px 0", borderTop: "1px solid var(--border-default)", backgroundColor: "#0C0C0C" }}>
        <div className="container" style={{ maxWidth: "1080px", textAlign: "center" }}>
          <span className="badge badge-yellow" style={{ marginBottom: "12px" }}>
            Accountability Subscriptions
          </span>
          <h2 style={{ fontSize: "2rem", fontWeight: 800, margin: "0 0 12px" }}>
            Gold, Platinum, and Diamond Plans
          </h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "1rem", maxWidth: "600px", margin: "0 auto 32px" }}>
            Tailored for individuals and high-achievers. Unlock WhatsApp check-in messages, Hindi conversational AI calls, and up to 25 goals.
          </p>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: "20px",
              marginBottom: "36px",
              textAlign: "left",
            }}
          >
            {/* Gold Preview */}
            <div
              className="card"
              style={{
                backgroundColor: "#141414",
                border: "1px solid var(--border-subtle)",
                borderRadius: "20px",
                padding: "26px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div>
                <div style={{ fontSize: "0.8rem", fontWeight: 800, color: "#EAB308", marginBottom: "4px" }}>
                  🥇 GOLD PLAN
                </div>
                <div style={{ fontSize: "1.25rem", fontWeight: 800, color: "#FFFFFF", marginBottom: "6px" }}>
                  Essential Productivity
                </div>
                <div style={{ fontSize: "1.6rem", fontWeight: 900, color: "var(--accent-primary)", marginBottom: "14px" }}>
                  ₹199<span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>/month</span>
                </div>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", lineHeight: 1.5, margin: "0 0 16px" }}>
                  Up to 1 goal, 5 friends, focus timer, XP levels, daily/weekly reports, and hourly in-app check-ins.
                </p>
              </div>
              <Link href="/pricing" className="btn btn-secondary btn-sm" style={{ width: "100%", justifyContent: "center" }}>
                View Gold →
              </Link>
            </div>

            {/* Platinum Preview */}
            <div
              className="card"
              style={{
                backgroundColor: "#161616",
                border: "1px solid rgba(255, 214, 0, 0.35)",
                borderRadius: "20px",
                padding: "26px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                boxShadow: "0 12px 36px -12px rgba(255, 214, 0, 0.16)",
                position: "relative",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: "-11px",
                  right: "20px",
                  backgroundColor: "var(--accent-primary)",
                  color: "#000",
                  fontSize: "0.68rem",
                  fontWeight: 900,
                  padding: "3px 12px",
                  borderRadius: "9999px",
                  boxShadow: "0 4px 12px rgba(255, 214, 0, 0.3)",
                }}
              >
                POPULAR
              </div>
              <div>
                <div style={{ fontSize: "0.8rem", fontWeight: 800, color: "var(--accent-primary)", marginBottom: "4px" }}>
                  🥈 PLATINUM PLAN
                </div>
                <div style={{ fontSize: "1.25rem", fontWeight: 800, color: "#FFFFFF", marginBottom: "6px" }}>
                  Smart Accountability
                </div>
                <div style={{ fontSize: "1.6rem", fontWeight: 900, color: "var(--accent-primary)", marginBottom: "14px" }}>
                  ₹399<span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>/month</span>
                </div>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", lineHeight: 1.5, margin: "0 0 16px" }}>
                  Up to 3 goals, 15 friends, hourly WhatsApp check-ins, 15 AI calls per month, and Google Calendar.
                </p>
              </div>
              <Link href="/pricing" className="btn btn-primary btn-sm" style={{ width: "100%", justifyContent: "center" }}>
                View Platinum →
              </Link>
            </div>

            {/* Diamond Preview */}
            <div
              className="card"
              style={{
                backgroundColor: "#141414",
                border: "1px solid rgba(56, 189, 248, 0.28)",
                borderRadius: "20px",
                padding: "26px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                boxShadow: "0 12px 36px -12px rgba(56, 189, 248, 0.12)",
              }}
            >
              <div>
                <div style={{ fontSize: "0.8rem", fontWeight: 800, color: "#38BDF8", marginBottom: "4px" }}>
                  💎 DIAMOND PLAN
                </div>
                <div style={{ fontSize: "1.25rem", fontWeight: 800, color: "#FFFFFF", marginBottom: "6px" }}>
                  Complete AI Accountability
                </div>
                <div style={{ fontSize: "1.6rem", fontWeight: 900, color: "#38BDF8", marginBottom: "14px" }}>
                  ₹1,299<span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>/month</span>
                </div>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", lineHeight: 1.5, margin: "0 0 16px" }}>
                  Up to 25 goals, 50 friends, WhatsApp check-ins for every scheduled milestone, 25 AI calls per month, and full Google Calendar integration.
                </p>
              </div>
              <Link href="/pricing" className="btn btn-secondary btn-sm" style={{ width: "100%", justifyContent: "center" }}>
                View Diamond →
              </Link>
            </div>
          </div>

          <Link href="/pricing" className="btn btn-primary btn-lg" style={{ padding: "12px 32px", fontWeight: 800 }}>
            Compare All Plans &amp; Features →
          </Link>
        </div>
      </section>
    </div>
  );
}

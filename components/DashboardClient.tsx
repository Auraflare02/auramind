"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import FeedbackModal from "@/components/FeedbackModal";
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  IconBarChart,
  IconCalendar,
  IconClock,
  IconMessage,
  IconPhone,
  IconShield,
  IconTarget,
  IconUsers,
  Modal,
} from "@/components/ui";

interface UserProfile {
  id: string;
  full_name: string | null;
  email: string | null;
  avatar_url: string | null;
  created_at: string;
  username?: string | null;
  auramind_id?: string | null;
}

interface GoalRequest {
  id: string;
  request_code: string;
  status: string;
  category: string;
  current_level: string;
  target_level: string;
  context: {
    goal?: string;
    hours?: number;
    focus?: string;
    deadline?: string;
    constraints?: string;
    is_frozen?: boolean;
    frozen_reason?: string | null;
  };
  plan?: {
    goal_summary?: string;
    phases?: any[];
    weekly_focus?: any[];
    days?: Array<{
      day?: number;
      day_number?: number;
      day_label?: string;
      calendar_date?: string;
      phase?: string;
      theme?: string;
      blocks?: Array<{
        start?: string;
        end?: string;
        time?: string;
        activity?: string;
        task?: string;
        category?: string;
        reason?: string;
        duration_minutes?: number;
        priority?: string;
        deliverable?: string;
        [key: string]: any;
      }>;
      [key: string]: any;
    }>;
    [key: string]: any;
  };
  created_at: string;
  started_at: string | null;
}

interface DashboardClientProps {
  profile: UserProfile;
  goals: GoalRequest[];
  stats: {
    totalGoals: number;
    activeGoals: number;
    totalFocusMin: number;
    totalXp: number;
  };
}

export default function DashboardClient({ profile, goals, stats }: DashboardClientProps) {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [filter, setFilter] = useState<"all" | "active" | "completed">("all");
  const [pendingFriendsCount, setPendingFriendsCount] = useState<number>(0);
  const [friendsCount, setFriendsCount] = useState<number>(0);
  const [subData, setSubData] = useState<any>(null);
  const [copiedId, setCopiedId] = useState(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);

  // Goal Management & Delete State
  const [goalList, setGoalList] = useState<GoalRequest[]>(goals);
  const [editingGoal, setEditingGoal] = useState<GoalRequest | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editCategory, setEditCategory] = useState("other");
  const [editHours, setEditHours] = useState(2);
  const [editFocus, setEditFocus] = useState<"morning" | "afternoon" | "evening" | "night">("morning");
  const [editDeadline, setEditDeadline] = useState("");
  const [editConstraints, setEditConstraints] = useState("");
  const [isSavingGoal, setIsSavingGoal] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingGoalId, setDeletingGoalId] = useState<string | null>(null);
  const [goalActionNotice, setGoalActionNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    setGoalList(goals);
  }, [goals]);

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.hash === "#create-goal") {
      router.replace("/create-goal");
    }
  }, [router]);

  useEffect(() => {
    async function loadFriendsMeta() {
      try {
        const res = await fetch("/api/friends/data");
        if (res.ok) {
          const data = await res.json();
          setPendingFriendsCount(data.incomingRequests?.length || 0);
          setFriendsCount(data.friends?.length || 0);
        }
      } catch {
        // Non-blocking
      }
    }
    async function loadSubMeta() {
      try {
        const res = await fetch("/api/subscription");
        if (res.ok) {
          const data = await res.json();
          setSubData(data.userSubscription);
        }
      } catch {
        // Non-blocking
      }
    }
    loadFriendsMeta();
    loadSubMeta();
  }, []);

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } catch {
      window.location.href = "/login";
    }
  };

  const copyAuraMindId = () => {
    if (profile.auramind_id) {
      navigator.clipboard.writeText(profile.auramind_id);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    }
  };

  const filteredGoals = goalList.filter((g) => {
    if (filter === "active") return g.status !== "completed" && g.status !== "archived";
    if (filter === "completed") return g.status === "completed";
    return true;
  });

  const openManageGoalModal = (g: GoalRequest) => {
    setGoalActionNotice(null);
    setEditingGoal(g);
    setEditTitle(g.context?.goal || "");
    setEditCategory(g.category || "other");
    setEditHours(Number(g.context?.hours) || 2);
    const f = g.context?.focus;
    setEditFocus(f === "afternoon" || f === "evening" || f === "night" ? f : "morning");
    setEditDeadline(g.context?.deadline || "");
    setEditConstraints(g.context?.constraints || "");
  };

  const handleSaveGoalEdits = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGoal || isSavingGoal) return;
    setIsSavingGoal(true);
    setGoalActionNotice(null);

    try {
      const res = await fetch("/api/requests", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingGoal.id,
          goal: editTitle.trim(),
          category: editCategory,
          hours: Number(editHours),
          focus: editFocus,
          deadline: editDeadline.trim() || null,
          constraints: editConstraints.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update goal.");

      setGoalList((prev) =>
        prev.map((item) =>
          item.id === editingGoal.id
            ? {
                ...item,
                category: data.goal?.category || editCategory,
                context: {
                  ...item.context,
                  goal: data.goal?.goal || editTitle.trim(),
                  hours: Number(editHours),
                  focus: editFocus,
                  deadline: editDeadline.trim() || undefined,
                  constraints: editConstraints.trim(),
                },
              }
            : item
        )
      );
      setEditingGoal(null);
      setGoalActionNotice({ type: "success", text: "Goal updated cleanly." });
      router.refresh();
    } catch (err: any) {
      setGoalActionNotice({ type: "error", text: err?.message || "Failed to update goal." });
    } finally {
      setIsSavingGoal(false);
    }
  };

  const handleDeleteGoal = async (id: string) => {
    if (deletingGoalId) return;
    setDeletingGoalId(id);
    setGoalActionNotice(null);

    try {
      const res = await fetch(`/api/requests?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete goal.");

      setGoalList((prev) => prev.filter((item) => item.id !== id));
      setConfirmDeleteId(null);
      setGoalActionNotice({ type: "success", text: "Goal permanently deleted." });
      router.refresh();
    } catch (err: any) {
      setGoalActionNotice({ type: "error", text: err?.message || "Failed to delete goal." });
    } finally {
      setDeletingGoalId(null);
    }
  };

  const displayName = profile.full_name || profile.email?.split("@")[0] || "AuraMind Pioneer";
  const initials = displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const tierLabel = subData
    ? subData.tier === "beta" || subData.tier === "platinum_beta"
      ? subData.status === "expired"
        ? "Platinum Beta (Expired)"
        : "Platinum Beta (20 Days)"
      : subData.tier === "diamond"
      ? "Diamond Plan"
      : subData.tier === "platinum"
      ? "Platinum Plan"
      : "Gold Plan"
    : null;

  const tierBadgeVariant =
    subData?.status === "expired"
      ? "error"
      : subData?.tier === "diamond"
      ? "bone"
      : subData?.tier === "platinum" || subData?.tier === "platinum_beta" || subData?.tier === "beta"
      ? "accent"
      : "glass";

  return (
    <div className="container-wide" style={{ paddingTop: "40px", paddingBottom: "84px" }}>
      {/* 1. USER PROFILE HEADER */}
      <div className="dashboard-profile-card">
        <div className="dashboard-profile-user">
          {profile.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt={displayName}
              referrerPolicy="no-referrer"
              style={{
                width: "64px",
                height: "64px",
                borderRadius: "50%",
                objectFit: "cover",
                border: "2px solid var(--accent-primary)",
                flexShrink: 0,
              }}
            />
          ) : (
            <div
              style={{
                width: "64px",
                height: "64px",
                borderRadius: "50%",
                backgroundColor: "var(--accent-muted)",
                border: "1px solid var(--border-accent)",
                color: "var(--accent-primary)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "1.25rem",
                fontWeight: 800,
                flexShrink: 0,
              }}
            >
              {initials}
            </div>
          )}

          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", marginBottom: "4px" }}>
              <h1 style={{ fontSize: "1.6rem", margin: 0 }}>{displayName}</h1>
              {profile.username && (
                <Badge variant="glass" className="font-mono">
                  @{profile.username}
                </Badge>
              )}
              {profile.auramind_id && (
                <button
                  type="button"
                  onClick={copyAuraMindId}
                  title="Copy your AuraMind ID"
                  style={{
                    background: "var(--glass-2)",
                    border: "1px solid var(--border-subtle)",
                    borderRadius: "9999px",
                    padding: "4px 10px",
                    color: "var(--accent-primary)",
                    fontSize: "0.72rem",
                    fontFamily: "var(--font-mono)",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {copiedId ? "Copied" : profile.auramind_id}
                </button>
              )}
              {tierLabel && (
                <Link href="/pricing" style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "6px" }}>
                  <Badge variant={tierBadgeVariant}>{tierLabel}</Badge>
                  <span className="text-xs text-muted">
                    ({goals.length}/{subData?.plan?.maxGoals ?? 1} Goals)
                  </span>
                </Link>
              )}
            </div>
            <p style={{ margin: 0, fontSize: "0.86rem", color: "var(--text-secondary)" }}>
              {profile.email} &bull; Member since{" "}
              {new Date(profile.created_at).toLocaleDateString(undefined, { month: "short", year: "numeric" })}
            </p>
          </div>
        </div>

        <div className="dashboard-profile-actions">
          <Button variant="glass" size="sm" onClick={() => setIsFeedbackOpen(true)}>
            Beta Feedback
          </Button>
          <ButtonLink href="/pricing" variant="glass" size="sm">
            Plans
          </ButtonLink>
          <ButtonLink href="/create-goal" variant="primary" size="sm">
            + New Goal
          </ButtonLink>
          <ButtonLink href="/friends" variant="glass" size="sm">
            <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
              <IconUsers size={14} />
              <span>Friends</span>
              {pendingFriendsCount > 0 ? (
                <span className="am-badge am-badge-urgent" style={{ padding: "1px 6px", fontSize: "0.68rem" }}>
                  {pendingFriendsCount}
                </span>
              ) : friendsCount > 0 ? (
                <span className="text-muted">({friendsCount})</span>
              ) : null}
            </span>
          </ButtonLink>
          <ButtonLink href="/settings" variant="glass" size="sm">
            Settings
          </ButtonLink>
          <Button variant="ghost" size="sm" onClick={handleLogout} disabled={isLoggingOut}>
            {isLoggingOut ? "Signing out..." : "Log Out"}
          </Button>
        </div>
      </div>

      {/* 2. STATS GRID */}
      <div className="dashboard-stats-grid">
        <Card variant="panel" padding="22px">
          <div className="text-xs text-muted" style={{ textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700 }}>
            Active Goals
          </div>
          <div className="font-display" style={{ fontSize: "2.25rem", fontWeight: 800, color: "var(--accent-primary)", margin: "6px 0" }}>
            {stats.activeGoals}
          </div>
          <div className="text-xs text-secondary">{stats.totalGoals} enrolled</div>
        </Card>

        <Card variant="panel" padding="22px">
          <div className="text-xs text-muted" style={{ textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700 }}>
            Focus Minutes
          </div>
          <div className="font-display" style={{ fontSize: "2.25rem", fontWeight: 800, color: "var(--text-display)", margin: "6px 0" }}>
            {stats.totalFocusMin}m
          </div>
          <div className="text-xs text-secondary">Verified sprint sessions</div>
        </Card>

        <Card variant="panel" padding="22px">
          <div className="text-xs text-muted" style={{ textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700 }}>
            Consistency Level
          </div>
          <div className="font-display" style={{ fontSize: "2.25rem", fontWeight: 800, color: "var(--accent-primary)", margin: "6px 0" }}>
            Level {Math.floor(stats.totalXp / 100) + 1}
          </div>
          <div className="text-xs text-secondary">{stats.totalXp} XP accumulated</div>
        </Card>

        <Card variant="panel" padding="22px">
          <div className="text-xs text-muted" style={{ textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700 }}>
            Check-Ins
          </div>
          <div style={{ fontSize: "1.15rem", fontWeight: 700, color: "var(--success)", margin: "10px 0 6px" }}>
            In-App Active
          </div>
          <div className="text-xs text-secondary">Scheduled hourly reminders</div>
        </Card>
      </div>

      {/* 3. NEXT ACTION SPOTLIGHT CARD */}
      {goals.length > 0 ? (
        (() => {
          const primaryGoal = goals.find((g) => g.status !== "completed" && g.status !== "archived") || goals[0];
          const primaryDay = primaryGoal.started_at
            ? Math.min(30, Math.max(1, Math.floor((Date.now() - Date.parse(primaryGoal.started_at)) / 864e5) + 1))
            : 1;
          const primaryDayBlocks = primaryGoal.plan?.days?.[primaryDay - 1]?.blocks || [];

          return (
            <Card
              variant="featured"
              padding="28px"
              style={{
                marginBottom: "32px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "20px",
              }}
            >
              <div style={{ maxWidth: "680px" }}>
                <div style={{ display: "inline-flex", alignItems: "center", gap: "10px", marginBottom: "10px", flexWrap: "wrap" }}>
                  <Badge variant="accent" dot>
                    Next Action Today
                  </Badge>
                  <span className="text-xs text-muted font-mono">
                    Day {primaryDay} of 30 &bull; {primaryGoal.started_at ? "In Progress" : "Ready to Start"}
                  </span>
                </div>
                <h2 style={{ fontSize: "1.4rem", margin: "0 0 8px" }}>
                  {primaryGoal.context?.goal || "Your Active Goal"}
                </h2>
                <p style={{ margin: 0, fontSize: "0.92rem" }}>
                  {primaryDayBlocks.length > 0
                    ? `Today's priority block: ${primaryDayBlocks[0].activity || primaryDayBlocks[0].task || "Scheduled Session"}${primaryDayBlocks[0].start && primaryDayBlocks[0].end ? ` (${primaryDayBlocks[0].start} - ${primaryDayBlocks[0].end})` : ""}`
                    : primaryGoal.started_at
                    ? `Day ${primaryDay} schedule is active. Open your focus timer or submit a check-in.`
                    : "Activate Day 1 now to begin tracking progress and check-ins."}
                </p>
              </div>
              <ButtonLink href={`/goal/${primaryGoal.id}`} variant="primary" size="lg" arrowBadge>
                {primaryGoal.started_at ? "Open Today's Timetable" : "Start Day 1 Now"}
              </ButtonLink>
            </Card>
          );
        })()
      ) : (
        <Card
          variant="featured"
          padding="28px"
          style={{
            marginBottom: "32px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "20px",
          }}
        >
          <div>
            <div style={{ marginBottom: "10px" }}>
              <Badge variant="accent" dot>
                Get Started
              </Badge>
            </div>
            <h2 style={{ fontSize: "1.35rem", margin: "0 0 6px" }}>
              Create Your First AI 30-Day Timetable
            </h2>
            <p style={{ margin: 0, fontSize: "0.9rem" }}>
              Submit one goal to receive a realistic 30-day plan calibrated to your daily free hours.
            </p>
          </div>
          <ButtonLink href="/create-goal" variant="primary" size="lg" arrowBadge>
            Create New Goal
          </ButtonLink>
        </Card>
      )}

      {/* 4. USER GOALS LIST */}
      <div style={{ marginBottom: "48px" }}>
        <div className="flex-between" style={{ marginBottom: "20px", flexWrap: "wrap", gap: "12px" }}>
          <div>
            <h2 style={{ fontSize: "1.5rem", margin: 0 }}>Your 30-Day Goal Plans</h2>
            <p style={{ margin: "4px 0 0", fontSize: "0.86rem" }}>
              All saved plans and accountability schedules linked to your account.
            </p>
          </div>

          <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
            <div className="tabs-nav">
              <button type="button" className={`tabs-nav-btn ${filter === "all" ? "active" : ""}`} onClick={() => setFilter("all")}>
                All Goals ({goalList.length})
              </button>
              <button type="button" className={`tabs-nav-btn ${filter === "active" ? "active" : ""}`} onClick={() => setFilter("active")}>
                Active ({goalList.filter((g) => g.status !== "completed" && g.status !== "archived").length})
              </button>
            </div>
            <ButtonLink href="/create-goal" variant="primary" size="sm">
              + New Goal
            </ButtonLink>
          </div>
        </div>

        {goalActionNotice && (
          <div className={`alert ${goalActionNotice.type === "success" ? "alert-success" : "alert-error"}`} style={{ marginBottom: "16px" }}>
            {goalActionNotice.text}
          </div>
        )}

        {filteredGoals.length === 0 ? (
          <Card variant="glass" padding="48px 24px" style={{ textAlign: "center" }}>
            <h3 style={{ fontSize: "1.2rem", marginBottom: "8px" }}>No Goals Matching Filter</h3>
            <p style={{ maxWidth: "440px", margin: "0 auto 20px", fontSize: "0.9rem" }}>
              Create a new 30-day trajectory to start tracking focus sessions and check-ins.
            </p>
            <ButtonLink href="/create-goal" variant="primary" arrowBadge>
              Create Your First Goal
            </ButtonLink>
          </Card>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            {filteredGoals.map((g) => {
              const goalTitle = g.context?.goal || "30-Day Structured Plan";
              const isStarted = Boolean(g.started_at);
              const isFrozen = Boolean(g.context?.is_frozen);

              return (
                <Card
                  key={g.id}
                  variant="interactive"
                  padding="24px 28px"
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "18px",
                  }}
                >
                  <div style={{ maxWidth: "660px", flex: "1 1 320px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "10px", flexWrap: "wrap" }}>
                      <Badge variant="accent">{g.category.replace("_", " ").toUpperCase()}</Badge>
                      <Badge variant="glass" className="font-mono">{g.request_code}</Badge>
                      <Badge variant={isStarted ? "success" : "glass"}>{isStarted ? "In Progress" : "Ready to Start"}</Badge>
                      {isFrozen && (
                        <Badge variant="urgent">Frozen by Admin</Badge>
                      )}
                    </div>

                    <h3 style={{ fontSize: "1.2rem", margin: "0 0 6px" }}>{goalTitle}</h3>

                    {isFrozen && (
                      <p style={{ margin: "0 0 8px", fontSize: "0.82rem", color: "var(--warning)" }}>
                        Locked by administrator{g.context?.frozen_reason ? `: ${g.context.frozen_reason}` : "."}
                      </p>
                    )}

                    {g.plan?.goal_summary && (
                      <p
                        style={{
                          margin: 0,
                          fontSize: "0.875rem",
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                        }}
                      >
                        {g.plan.goal_summary}
                      </p>
                    )}

                    <div style={{ marginTop: "10px", display: "flex", gap: "18px", fontSize: "0.78rem", color: "var(--text-muted)", flexWrap: "wrap" }}>
                      <span>Level: {g.current_level} &rarr; {g.target_level}</span>
                      <span>Commitment: {g.context?.hours || 2}h / day</span>
                      <span>Window: {g.context?.focus || "morning"}</span>
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                    <Button
                      variant="glass"
                      size="sm"
                      disabled={isFrozen}
                      onClick={() => openManageGoalModal(g)}
                      title={isFrozen ? "Cannot edit a frozen goal" : "Edit goal settings"}
                    >
                      Manage
                    </Button>

                    {confirmDeleteId === g.id ? (
                      <>
                        <Button
                          variant="danger"
                          size="sm"
                          disabled={deletingGoalId === g.id}
                          onClick={() => handleDeleteGoal(g.id)}
                        >
                          {deletingGoalId === g.id ? "Deleting..." : "Confirm Delete"}
                        </Button>
                        <Button
                          variant="glass"
                          size="sm"
                          disabled={deletingGoalId === g.id}
                          onClick={() => setConfirmDeleteId(null)}
                        >
                          Cancel
                        </Button>
                      </>
                    ) : (
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => setConfirmDeleteId(g.id)}
                      >
                        Delete
                      </Button>
                    )}

                    <ButtonLink href={`/goal/${g.id}`} variant="primary" size="sm" arrowBadge>
                      {isStarted ? "Open Workspace" : "Start Day 1"}
                    </ButtonLink>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* 5. QUICK PLATFORM ACCESS */}
      <div style={{ borderTop: "1px solid var(--border-subtle)", paddingTop: "36px" }}>
        <div className="flex-between" style={{ marginBottom: "20px", flexWrap: "wrap" }}>
          <div>
            <div className="am-eyebrow" style={{ marginBottom: "6px" }}>
              <span className="am-pulse-dot" />
              <span>Workspace Tools</span>
            </div>
            <h2 style={{ fontSize: "1.45rem", margin: 0 }}>Accountability Channels &amp; AI Coaches</h2>
          </div>
          <div style={{ display: "flex", gap: "10px" }}>
            <ButtonLink href="/about" variant="glass" size="sm">About AuraMind</ButtonLink>
            <ButtonLink href="/features" variant="glass" size="sm">All Features</ButtonLink>
          </div>
        </div>

        <div className="grid-4">
          {[
            { icon: <IconTarget size={18} />, title: "30-Day Builder", desc: "Generate personalized roadmaps around real commitments.", href: "/create-goal", label: "New Goal" },
            { icon: <IconMessage size={18} />, title: "24/7 AI Chatbot", desc: "24/7 context-aware answers tuned to your timetable.", href: "/chat", label: "Open 24/7 AI Chatbot" },
            { icon: <IconPhone size={18} />, title: "WhatsApp & Calls", desc: "Configure Meta check-ins and Bolna Hindi voice calls.", href: "/settings#accountability", label: "Configure" },
            { icon: <IconShield size={18} />, title: "Friends Circle", desc: "Share streaks privately or join World Chat safely.", href: "/friends", label: "Open Friends" },
          ].map((item) => (
            <Card key={item.title} variant="interactive" padding="22px" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "14px" }}>
              <div>
                <div className="bento-card-icon" style={{ marginBottom: "14px" }}>{item.icon}</div>
                <h3 style={{ fontSize: "1.05rem", marginBottom: "6px" }}>{item.title}</h3>
                <p style={{ margin: 0, fontSize: "0.84rem" }}>{item.desc}</p>
              </div>
              <Link href={item.href} style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--accent-primary)", textDecoration: "none" }}>
                {item.label} &rarr;
              </Link>
            </Card>
          ))}
        </div>
      </div>

      <FeedbackModal
        isOpen={isFeedbackOpen}
        onClose={() => setIsFeedbackOpen(false)}
        defaultCategory="other"
        defaultFeature="Dashboard"
      />

      {/* MANAGE GOAL MODAL */}
      <Modal
        isOpen={Boolean(editingGoal)}
        onClose={() => setEditingGoal(null)}
        title="Manage Goal Settings"
        subtitle="Update your goal title, daily hours, focus window, or target deadline."
      >
        {editingGoal && (
          <form onSubmit={handleSaveGoalEdits} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="editGoalTitle" className="form-label">Goal Title</label>
              <input
                id="editGoalTitle"
                type="text"
                required
                minLength={3}
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="am-input"
              />
            </div>

            <div className="grid-2" style={{ gap: "12px" }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label htmlFor="editGoalHours" className="form-label">Daily Hours</label>
                <input
                  id="editGoalHours"
                  type="number"
                  min={0.5}
                  max={16}
                  step={0.5}
                  required
                  value={editHours}
                  onChange={(e) => setEditHours(Number(e.target.value))}
                  className="am-input"
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label htmlFor="editGoalFocus" className="form-label">Focus Window</label>
                <select
                  id="editGoalFocus"
                  value={editFocus}
                  onChange={(e) => setEditFocus(e.target.value as "morning" | "afternoon" | "evening" | "night")}
                  className="am-select"
                >
                  <option value="morning">Morning</option>
                  <option value="afternoon">Afternoon</option>
                  <option value="evening">Evening</option>
                  <option value="night">Night</option>
                </select>
              </div>
            </div>

            <div className="grid-2" style={{ gap: "12px" }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label htmlFor="editGoalCategory" className="form-label">Category</label>
                <input
                  id="editGoalCategory"
                  type="text"
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                  className="am-input"
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label htmlFor="editGoalDeadline" className="form-label">Target Deadline</label>
                <input
                  id="editGoalDeadline"
                  type="date"
                  value={editDeadline}
                  onChange={(e) => setEditDeadline(e.target.value)}
                  className="am-input"
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="editGoalConstraints" className="form-label">Schedule Notes / Constraints</label>
              <textarea
                id="editGoalConstraints"
                rows={3}
                value={editConstraints}
                onChange={(e) => setEditConstraints(e.target.value)}
                className="am-textarea"
                placeholder="Any fixed classes, work hours, or personal constraints..."
              />
            </div>

            <div style={{ display: "flex", gap: "10px", marginTop: "6px" }}>
              <Button type="submit" variant="primary" fullWidth disabled={isSavingGoal}>
                {isSavingGoal ? "Saving Changes..." : "Save Changes"}
              </Button>
              <Button variant="glass" fullWidth onClick={() => setEditingGoal(null)} disabled={isSavingGoal}>
                Cancel
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}

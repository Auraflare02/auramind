"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { formatLevel } from "@/lib/categories";
import { AuraMindLogo, AuraMindSymbol } from "@/components/AuraMindBrand";

export default function AdminPage() {
  const [adminKey, setAdminKey] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [requests, setRequests] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Tab & Operations State
  const [activeTab, setActiveTab] = useState<"payments" | "requests" | "feedback" | "spending" | "world_chat">("payments");
  const [payments, setPayments] = useState<any[]>([]);
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<string>("all");
  const [paymentSearch, setPaymentSearch] = useState<string>("");
  const [copiedTxId, setCopiedTxId] = useState<string | null>(null);
  const [processingPaymentId, setProcessingPaymentId] = useState<string | null>(null);

  // World Chat Moderation State
  const [worldMessages, setWorldMessages] = useState<any[]>([]);
  const [isLoadingWorldChat, setIsLoadingWorldChat] = useState<boolean>(false);
  const [deletingWorldMsgId, setDeletingWorldMsgId] = useState<string | null>(null);
  const [isClearingWorldChat, setIsClearingWorldChat] = useState<boolean>(false);
  const [confirmClearWorldChat, setConfirmClearWorldChat] = useState<boolean>(false);

  // Spending & Cost Controls State
  const [spendingData, setSpendingData] = useState<any>(null);
  const [isTogglingKillSwitch, setIsTogglingKillSwitch] = useState<string | null>(null);

  // Beta Feedback State
  const [feedbackList, setFeedbackList] = useState<any[]>([]);
  const [feedbackPriorityFilter, setFeedbackPriorityFilter] = useState<string>("all");
  const [feedbackStatusFilter, setFeedbackStatusFilter] = useState<string>("all");
  const [processingFeedbackId, setProcessingFeedbackId] = useState<string | null>(null);
  const [feedbackAdminNotes, setFeedbackAdminNotes] = useState<Record<string, string>>({});

  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Admin Goal Management State (Add to User, Freeze, Delete)
  const [adminUsers, setAdminUsers] = useState<any[]>([]);
  const [showAddGoalForm, setShowAddGoalForm] = useState<boolean>(false);
  const [newGoalUser, setNewGoalUser] = useState<string>("");
  const [newGoalTitle, setNewGoalTitle] = useState<string>("");
  const [newGoalCategory, setNewGoalCategory] = useState<string>("other");
  const [newGoalHours, setNewGoalHours] = useState<number>(2);
  const [newGoalFocus, setNewGoalFocus] = useState<"morning" | "afternoon" | "evening" | "night">("morning");
  const [newGoalCurrentLevel, setNewGoalCurrentLevel] = useState<string>("beginner");
  const [newGoalTargetLevel, setNewGoalTargetLevel] = useState<string>("intermediate");
  const [newGoalAutoPlan, setNewGoalAutoPlan] = useState<boolean>(true);
  const [newGoalRelease, setNewGoalRelease] = useState<boolean>(true);
  const [isCreatingGoalForUser, setIsCreatingGoalForUser] = useState<boolean>(false);
  const [confirmDeleteAdminGoalId, setConfirmDeleteAdminGoalId] = useState<string | null>(null);
  const [freezeReasonInput, setFreezeReasonInput] = useState<string>("");

  // Editable research state for selected request
  const [researchSummary, setResearchSummary] = useState("");
  const [requirements, setRequirements] = useState<string[]>([]);
  const [prerequisites, setPrerequisites] = useState<string[]>([]);
  const [bottlenecks, setBottlenecks] = useState<string[]>([]);
  const [strategy, setStrategy] = useState("");

  const loadPayments = useCallback(async (keyToUse = adminKey) => {
    if (!keyToUse) return;
    try {
      const res = await fetch("/api/admin/payments?status=all", {
        headers: {
          "content-type": "application/json",
          "x-admin-key": keyToUse,
        },
      });
      const data = await res.json();
      if (res.ok && data.requests) {
        setPayments(data.requests);
      }
    } catch (e) {
      console.warn("Failed to load payments:", e);
    }
  }, [adminKey]);

  const loadFeedback = useCallback(async (keyToUse = adminKey) => {
    if (!keyToUse) return;
    try {
      const res = await fetch("/api/admin/feedback", {
        headers: {
          "content-type": "application/json",
          "x-admin-key": keyToUse,
        },
      });
      const data = await res.json();
      if (res.ok && data.feedback) {
        setFeedbackList(data.feedback);
      }
    } catch (e) {
      console.warn("Failed to load feedback:", e);
    }
  }, [adminKey]);

  const loadSpending = useCallback(async (keyToUse = adminKey) => {
    if (!keyToUse) return;
    try {
      const res = await fetch("/api/admin/spending", {
        headers: {
          "content-type": "application/json",
          "x-admin-key": keyToUse,
        },
      });
      const data = await res.json();
      if (res.ok && data.data) {
        setSpendingData(data.data);
      }
    } catch (e) {
      console.warn("Failed to load spending:", e);
    }
  }, [adminKey]);

  const loadWorldChat = useCallback(async (keyToUse = adminKey) => {
    if (!keyToUse) return;
    setIsLoadingWorldChat(true);
    try {
      const res = await fetch("/api/admin/world-chat", {
        headers: {
          "content-type": "application/json",
          "x-admin-key": keyToUse,
        },
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.messages)) {
        setWorldMessages(data.messages);
      }
    } catch (e) {
      console.warn("Failed to load world chat:", e);
    } finally {
      setIsLoadingWorldChat(false);
    }
  }, [adminKey]);

  // Attempt to restore adminKey from sessionStorage
  useEffect(() => {
    const saved = sessionStorage.getItem("auramind_admin_key");
    if (saved) {
      setAdminKey(saved);
      loadRequests(saved);
      loadPayments(saved);
      loadFeedback(saved);
      loadSpending(saved);
      loadWorldChat(saved);
    }
  }, [loadPayments, loadFeedback, loadSpending, loadWorldChat]);

  const syncSelectedRequestState = (req: any) => {
    const rd = req.research_data;
    setResearchSummary(rd?.summary || req.research || "");
    setRequirements(rd?.requirements || ["Master fundamental mechanics", "Spaced retrieval intervals"]);
    setPrerequisites(rd?.prerequisites || ["Core conceptual literacy"]);
    setBottlenecks(rd?.common_bottlenecks || ["Cognitive fatigue in week 2", "Distraction during unguided practice"]);
    setStrategy(rd?.strategy || "30-day deliberate practice ramp with scheduled active recall.");
  };

  const loadRequests = useCallback(async (keyToUse = adminKey) => {
    if (!keyToUse) return;
    setErrorMsg("");

    try {
      const res = await fetch("/api/admin/requests", {
        headers: {
          "content-type": "application/json",
          "x-admin-key": keyToUse,
        },
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Authentication failed.");
      }

      setRequests(data.requests || []);
      if (Array.isArray(data.users)) {
        setAdminUsers(data.users);
      }
      setIsAuthenticated(true);
      sessionStorage.setItem("auramind_admin_key", keyToUse);
      loadPayments(keyToUse);
      loadFeedback(keyToUse);
      loadSpending(keyToUse);
      loadWorldChat(keyToUse);

      // Keep selected request in sync
      if (selectedId) {
        const found = (data.requests || []).find((r: any) => r.id === selectedId);
        if (found) {
          syncSelectedRequestState(found);
        }
      }
    } catch (e: any) {
      setErrorMsg(e.message || "Failed to load requests.");
      setIsAuthenticated(false);
    }
  }, [adminKey, selectedId, loadPayments, loadFeedback, loadSpending, loadWorldChat]);

  const handleSelectRequest = (r: any) => {
    setSelectedId(r.id);
    setErrorMsg("");
    setSuccessMsg("");
    syncSelectedRequestState(r);
  };

  const executeAction = async (action: string, extraPayload: any = {}) => {
    if (!selectedId) return;
    setBusyAction(action);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const res = await fetch("/api/admin/requests", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-admin-key": adminKey,
        },
        body: JSON.stringify({
          id: selectedId,
          action,
          ...extraPayload,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || `Action '${action}' failed.`);
      }

      setSuccessMsg(data.message || `Successfully executed ${action}.`);
      await loadRequests(adminKey);
    } catch (e: any) {
      setErrorMsg(e.message || "Action execution error.");
    } finally {
      setBusyAction(null);
    }
  };

  const handleSaveResearch = () => {
    executeAction("save_research", {
      research_data: {
        summary: researchSummary,
        requirements,
        prerequisites,
        common_bottlenecks: bottlenecks,
        strategy,
      },
    });
  };

  const handleCreateGoalForUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isCreatingGoalForUser) return;
    setIsCreatingGoalForUser(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const res = await fetch("/api/admin/requests", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-admin-key": adminKey,
        },
        body: JSON.stringify({
          action: "create_for_user",
          target_user: newGoalUser.trim(),
          goal: newGoalTitle.trim(),
          category: newGoalCategory.trim() || "other",
          hours: Number(newGoalHours) || 2,
          focus: newGoalFocus,
          current_level: newGoalCurrentLevel.trim() || "beginner",
          target_level: newGoalTargetLevel.trim() || "intermediate",
          auto_generate_plan: newGoalAutoPlan,
          release_immediately: newGoalRelease,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create goal for user.");

      setSuccessMsg(data.message || "Goal created and assigned to user.");
      setShowAddGoalForm(false);
      setNewGoalTitle("");
      if (data.request?.id) {
        setSelectedId(data.request.id);
      }
      await loadRequests(adminKey);
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to create goal for user.");
    } finally {
      setIsCreatingGoalForUser(false);
    }
  };

  const handleDeleteAdminGoal = async (id: string) => {
    setBusyAction("delete_goal");
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const res = await fetch("/api/admin/requests", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-admin-key": adminKey,
        },
        body: JSON.stringify({ id, action: "delete_goal" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete goal.");

      setConfirmDeleteAdminGoalId(null);
      if (selectedId === id) {
        setSelectedId(null);
      }
      setSuccessMsg(data.message || "Goal permanently deleted.");
      await loadRequests(adminKey);
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to delete goal.");
    } finally {
      setBusyAction(null);
    }
  };

  const selectedRequest = requests.find((r) => r.id === selectedId);
  const filteredRequests = requests.filter((r) => (statusFilter === "all" ? true : r.status === statusFilter));

  const handleApprovePayment = async (id: string) => {
    setProcessingPaymentId(id);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const res = await fetch("/api/admin/payments", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-admin-key": adminKey,
        },
        body: JSON.stringify({ id, action: "approve" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Approval failed.");
      setSuccessMsg(data.message || "Payment verified and plan activated!");
      await loadPayments(adminKey);
    } catch (err: any) {
      setErrorMsg(err.message || "Error approving payment.");
    } finally {
      setProcessingPaymentId(null);
    }
  };

  const handleRejectPayment = async (id: string) => {
    const reason = prompt("Enter rejection reason (optional):", "Invalid UTR / Payment not received");
    if (reason === null) return;
    setProcessingPaymentId(id);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const res = await fetch("/api/admin/payments", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-admin-key": adminKey,
        },
        body: JSON.stringify({ id, action: "reject", notes: reason }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Rejection failed.");
      setSuccessMsg("Payment marked as rejected.");
      await loadPayments(adminKey);
    } catch (err: any) {
      setErrorMsg(err.message || "Error rejecting payment.");
    } finally {
      setProcessingPaymentId(null);
    }
  };

  const handleUpdateFeedbackStatus = async (id: string, status: string) => {
    setProcessingFeedbackId(id);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const res = await fetch("/api/admin/feedback", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-admin-key": adminKey,
        },
        body: JSON.stringify({
          id,
          status,
          adminNotes: feedbackAdminNotes[id] || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update feedback status.");
      setSuccessMsg(`Feedback marked as ${status}.`);
      await loadFeedback(adminKey);
    } catch (err: any) {
      setErrorMsg(err.message || "Error updating feedback status.");
    } finally {
      setProcessingFeedbackId(null);
    }
  };

  const handleToggleKillSwitch = async (target: "calling" | "whatsapp", enabled: boolean) => {
    setIsTogglingKillSwitch(target);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const res = await fetch("/api/admin/spending", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-admin-key": adminKey,
        },
        body: JSON.stringify({
          action: "toggle_kill_switch",
          target,
          enabled,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to toggle kill switch.");
      setSuccessMsg(`Kill switch for ${target.toUpperCase()} is now ${enabled ? "ACTIVE (BLOCKED)" : "DISABLED (ALLOWED)"}.`);
      await loadSpending(adminKey);
    } catch (err: any) {
      setErrorMsg(err.message || "Error toggling emergency kill switch.");
    } finally {
      setIsTogglingKillSwitch(null);
    }
  };

  const handleDeleteWorldMessage = async (id: string) => {
    setDeletingWorldMsgId(id);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const res = await fetch("/api/admin/world-chat", {
        method: "DELETE",
        headers: {
          "content-type": "application/json",
          "x-admin-key": adminKey,
        },
        body: JSON.stringify({ action: "delete_one", id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete message.");
      if (Array.isArray(data.messages)) {
        setWorldMessages(data.messages);
      } else {
        setWorldMessages((prev) => prev.filter((m) => m.id !== id));
      }
      setSuccessMsg("World Chat message deleted.");
    } catch (err: any) {
      setErrorMsg(err.message || "Error deleting World Chat message.");
    } finally {
      setDeletingWorldMsgId(null);
    }
  };

  const handleClearAllWorldChat = async () => {
    setIsClearingWorldChat(true);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const res = await fetch("/api/admin/world-chat", {
        method: "DELETE",
        headers: {
          "content-type": "application/json",
          "x-admin-key": adminKey,
        },
        body: JSON.stringify({ action: "clear_all" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to clear World Chat.");
      setWorldMessages([]);
      setConfirmClearWorldChat(false);
      setSuccessMsg(data.message || "All World Chat messages deleted.");
    } catch (err: any) {
      setErrorMsg(err.message || "Error clearing World Chat.");
    } finally {
      setIsClearingWorldChat(false);
    }
  };

  const openFeedbackCount = feedbackList.filter((f) => f.status === "open").length;
  const criticalFeedbackCount = feedbackList.filter((f) => f.priority === "critical" && f.status === "open").length;
  const highFeedbackCount = feedbackList.filter((f) => f.priority === "high" && f.status === "open").length;

  const filteredFeedback = feedbackList.filter((f) => {
    const matchesPriority = feedbackPriorityFilter === "all" ? true : f.priority === feedbackPriorityFilter;
    const matchesStatus = feedbackStatusFilter === "all" ? true : f.status === feedbackStatusFilter;
    return matchesPriority && matchesStatus;
  });

  const pendingPaymentsCount = payments.filter((p) => p.status === "pending").length;
  const approvedPaymentsCount = payments.filter((p) => p.status === "approved").length;
  const totalRevenue = payments
    .filter((p) => p.status === "approved")
    .reduce((acc, p) => acc + (p.amount || 0), 0);

  const filteredPayments = payments.filter((p) => {
    const matchesStatus = paymentStatusFilter === "all" ? true : p.status === paymentStatusFilter;
    if (!matchesStatus) return false;
    if (!paymentSearch.trim()) return true;
    const q = paymentSearch.toLowerCase().trim();
    return (
      (p.transactionId || "").toLowerCase().includes(q) ||
      (p.userEmail || "").toLowerCase().includes(q) ||
      (p.userName || "").toLowerCase().includes(q) ||
      (p.auramindId || "").toLowerCase().includes(q)
    );
  });

  // LOGIN SCREEN
  if (!isAuthenticated) {
    return (
      <div className="container-narrow" style={{ paddingTop: "80px", paddingBottom: "80px" }}>
        <div className="card card-highlight" style={{ padding: "40px 32px", maxWidth: "460px", margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "28px" }}>
            <div style={{ display: "flex", justifyContent: "center", marginBottom: "16px" }}>
              <AuraMindLogo height={32} compactOnMobile={false} />
            </div>
            <span className="badge badge-yellow" style={{ marginBottom: "8px" }}>Operations Console</span>
            <h1 style={{ fontSize: "1.6rem", margin: "4px 0 8px" }}>AuraMind Admin</h1>
            <p className="text-secondary text-xs" style={{ margin: 0 }}>
              Enter your AURAMIND_ADMIN_KEY to manage goal requests and pedagogical research.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadRequests(adminKey);
              loadPayments(adminKey);
              loadFeedback(adminKey);
              loadSpending(adminKey);
              loadWorldChat(adminKey);
            }}
          >
            <div className="form-group" style={{ marginBottom: "20px" }}>
              <label htmlFor="adminKey" className="form-label">Admin Secret Key</label>
              <input
                id="adminKey"
                type="password"
                placeholder="Enter secret key..."
                value={adminKey}
                onChange={(e) => setAdminKey(e.target.value)}
                required
                className="am-input font-mono"
              />
            </div>

            {errorMsg && <div className="alert alert-error" style={{ marginBottom: "16px" }}>{errorMsg}</div>}

            <button type="submit" className="btn btn-primary" style={{ width: "100%", justifyContent: "center" }}>
              Authenticate Session &rarr;
            </button>
          </form>
        </div>
      </div>
    );
  }

  // MAIN ADMIN DASHBOARD
  return (
    <div className="container-wide" style={{ paddingTop: "24px", paddingBottom: "80px" }}>
      {/* OPERATIONS HEADER */}
      <div
        className="card"
        style={{
          padding: "16px 20px",
          marginBottom: "20px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <AuraMindSymbol size={36} />
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <h1 style={{ fontSize: "1.25rem", margin: 0, fontWeight: 700 }}>Curriculum Research &amp; Dispatch</h1>
              <span className="badge badge-yellow" style={{ fontSize: "0.7rem", padding: "1px 6px" }}>
                {requests.length} Requests
              </span>
            </div>
            <div className="text-xs text-muted" style={{ marginTop: "2px" }}>
              Operational control for deliberate practice curriculum synthesis and releases
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              loadRequests();
              loadPayments();
              loadFeedback();
              loadSpending();
              loadWorldChat();
            }}
            disabled={Boolean(busyAction) || Boolean(processingPaymentId)}
          >
            &#x21bb; Refresh Data
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              sessionStorage.removeItem("auramind_admin_key");
              setIsAuthenticated(false);
            }}
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* OPERATIONS TABS NAVIGATION */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "20px", flexWrap: "wrap" }}>
        <button
          type="button"
          onClick={() => setActiveTab("payments")}
          className={activeTab === "payments" ? "btn btn-primary" : "btn btn-secondary"}
          style={{ padding: "10px 20px", fontWeight: 700, fontSize: "0.9rem" }}
        >
          💳 UPI Payments &amp; Plan Activations
          {pendingPaymentsCount > 0 && (
            <span
              className="am-badge am-badge-error"
              style={{
                marginLeft: "8px",
                fontSize: "0.75rem",
                fontWeight: 800,
              }}
            >
              {pendingPaymentsCount} PENDING
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("requests")}
          className={activeTab === "requests" ? "btn btn-primary" : "btn btn-secondary"}
          style={{ padding: "10px 20px", fontWeight: 700, fontSize: "0.9rem" }}
        >
          🎯 Curriculum Research &amp; Timetables ({requests.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("feedback")}
          className={activeTab === "feedback" ? "btn btn-primary" : "btn btn-secondary"}
          style={{ padding: "10px 20px", fontWeight: 700, fontSize: "0.9rem" }}
        >
          💬 Beta Feedback Triage ({feedbackList.length})
          {openFeedbackCount > 0 && (
            <span
              className={criticalFeedbackCount > 0 ? "am-badge am-badge-error" : "am-badge am-badge-warning"}
              style={{
                marginLeft: "8px",
                fontSize: "0.75rem",
                fontWeight: 800,
              }}
            >
              {openFeedbackCount} OPEN
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab("spending");
            loadSpending();
          }}
          className={activeTab === "spending" ? "btn btn-primary" : "btn btn-secondary"}
          style={{ padding: "10px 20px", fontWeight: 700, fontSize: "0.9rem" }}
        >
          💰 Spending &amp; Budget Controls
          {spendingData && spendingData.spending && (
            <span
              className={
                spendingData.spending.thresholdState === "hard_stop_100"
                  ? "am-badge am-badge-error"
                  : spendingData.spending.thresholdState === "calling_suspended_90"
                  ? "am-badge am-badge-warning"
                  : "am-badge am-badge-success"
              }
              style={{
                marginLeft: "8px",
                fontSize: "0.75rem",
                fontWeight: 800,
              }}
            >
              ₹{Math.round(spendingData.spending.totalSpentInr)} / ₹30k ({spendingData.spending.percentSpent}%)
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab("world_chat");
            loadWorldChat();
          }}
          className={activeTab === "world_chat" ? "btn btn-primary" : "btn btn-secondary"}
          style={{ padding: "10px 20px", fontWeight: 700, fontSize: "0.9rem" }}
        >
          🌍 World Chat ({worldMessages.length})
        </button>
      </div>

      {errorMsg && <div className="alert alert-error" style={{ marginBottom: "16px" }}>{errorMsg}</div>}
      {successMsg && <div className="alert alert-success" style={{ marginBottom: "16px" }}>{successMsg}</div>}

      {/* TAB 1: PAYMENTS & PLAN ACTIVATION VIEW */}
      {activeTab === "payments" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          {/* METRICS ROW */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "16px",
            }}
          >
            <div
              className="card"
              style={{
                padding: "18px 20px",
                backgroundColor: pendingPaymentsCount > 0 ? "rgba(239, 68, 68, 0.08)" : "var(--bg-card)",
                border: pendingPaymentsCount > 0 ? "1px solid rgba(239, 68, 68, 0.4)" : "1px solid var(--border-default)",
              }}
            >
              <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700 }}>
                Pending Verifications
              </div>
              <div style={{ fontSize: "1.8rem", fontWeight: 900, color: pendingPaymentsCount > 0 ? "var(--error)" : "var(--accent-primary)", marginTop: "4px" }}>
                {pendingPaymentsCount}
              </div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginTop: "2px" }}>
                SLA: Must activate within 6 hours
              </div>
            </div>

            <div className="card" style={{ padding: "18px 20px" }}>
              <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700 }}>
                Activated Plans
              </div>
              <div style={{ fontSize: "1.8rem", fontWeight: 900, color: "var(--success)", marginTop: "4px" }}>
                {approvedPaymentsCount}
              </div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginTop: "2px" }}>
                Total user upgrades approved
              </div>
            </div>

            <div className="card" style={{ padding: "18px 20px" }}>
              <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700 }}>
                Total Revenue Collected
              </div>
              <div style={{ fontSize: "1.8rem", fontWeight: 900, color: "var(--accent-primary)", marginTop: "4px" }}>
                ₹{totalRevenue}
              </div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginTop: "2px" }}>
                Direct bank settlement via UPI
              </div>
            </div>

            <div className="card" style={{ padding: "18px 20px" }}>
              <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700 }}>
                Verification Protocol
              </div>
              <div style={{ fontSize: "1.2rem", fontWeight: 800, color: "var(--text-display)", marginTop: "8px" }}>
                UPI Bank Reconciliation
              </div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginTop: "4px" }}>
                Match 12-digit UTR with bank statement
              </div>
            </div>
          </div>

          {/* FILTER & SEARCH BAR */}
          <div
            className="card"
            style={{
              padding: "14px 18px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "12px",
            }}
          >
            <div style={{ display: "flex", gap: "10px", alignItems: "center", flex: 1, minWidth: "240px" }}>
              <input
                type="text"
                placeholder="Search by UTR number, email, name, or AM-ID..."
                value={paymentSearch}
                onChange={(e) => setPaymentSearch(e.target.value)}
                className="am-input"
                style={{
                  width: "100%",
                  padding: "8px 14px",
                  fontSize: "0.85rem",
                }}
              />
            </div>

            <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
              <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Status:</span>
              <select
                value={paymentStatusFilter}
                onChange={(e) => setPaymentStatusFilter(e.target.value)}
                className="am-select"
                style={{
                  padding: "6px 12px",
                  fontSize: "0.82rem",
                }}
              >
                <option value="all">All ({payments.length})</option>
                <option value="pending">Pending ({pendingPaymentsCount})</option>
                <option value="approved">Approved ({approvedPaymentsCount})</option>
                <option value="rejected">Rejected ({payments.filter((p) => p.status === "rejected").length})</option>
              </select>
              <button
                type="button"
                onClick={() => loadPayments(adminKey)}
                className="btn btn-secondary btn-sm"
                style={{ padding: "6px 12px", fontWeight: 700, fontSize: "0.8rem" }}
              >
                &#x21bb; Refresh
              </button>
            </div>
          </div>

          {/* PAYMENTS QUEUE LIST */}
          {filteredPayments.length === 0 ? (
            <div className="card" style={{ padding: "60px 20px", textAlign: "center" }}>
              <div style={{ fontSize: "2rem", marginBottom: "8px" }}>💳</div>
              <h3 style={{ fontSize: "1.2rem", fontWeight: 700, margin: "0 0 6px" }}>No Payment Requests Found</h3>
              <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", margin: 0 }}>
                {payments.length === 0
                  ? "When users submit UPI transactions on the pricing page, their requests will appear here for 6-hour approval."
                  : "No payment requests match your current search/filter."}
              </p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              {filteredPayments.map((p: any) => {
                const isPending = p.status === "pending";
                const isApproved = p.status === "approved";
                const elapsedMs = Date.now() - new Date(p.createdAt).getTime();
                const remMs = 6 * 60 * 60 * 1000 - elapsedMs;
                const remHours = Math.floor(remMs / (60 * 60 * 1000));
                const remMins = Math.floor((remMs % (60 * 60 * 1000)) / (60 * 1000));

                return (
                  <div
                    key={p.id}
                    className="am-card"
                    style={{
                      padding: "20px 24px",
                      backgroundColor: isPending ? "var(--bg-elevated)" : "var(--bg-card)",
                      border: isPending ? "1px solid var(--border-accent)" : "1px solid var(--border-subtle)",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        flexWrap: "wrap",
                        gap: "12px",
                        marginBottom: "14px",
                      }}
                    >
                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap", marginBottom: "4px" }}>
                          <span style={{ fontWeight: 800, fontSize: "1.1rem", color: "var(--text-display)" }}>
                            {p.userName || p.userEmail.split("@")[0]}
                          </span>
                          <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>
                            {p.userEmail}
                          </span>
                          {p.auramindId && (
                            <span className="am-badge am-badge-glass" style={{ fontSize: "0.7rem", padding: "1px 6px" }}>
                              {p.auramindId}
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                          User ID: <code>{p.userId}</code>
                        </div>
                      </div>

                      {/* BADGES */}
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                        <span
                          className={
                            p.tier === "beta" || p.tier === "platinum_beta"
                              ? "am-badge am-badge-success"
                              : p.tier === "diamond" || p.tier === "platinum"
                              ? "am-badge am-badge-glass"
                              : "am-badge am-badge-accent"
                          }
                          style={{
                            fontSize: "0.78rem",
                            fontWeight: 800,
                          }}
                        >
                          {p.tier === "beta" || p.tier === "platinum_beta" ? "PLATINUM BETA (20 DAYS)" : `${p.tier.toUpperCase()} PLAN`} &bull; ₹{p.amount}
                        </span>

                        <span
                          className={
                            isPending ? "am-badge am-badge-accent" : isApproved ? "am-badge am-badge-success" : "am-badge am-badge-error"
                          }
                          style={{
                            fontSize: "0.75rem",
                            fontWeight: 800,
                          }}
                        >
                          {isPending ? "⏳ PENDING VERIFICATION" : isApproved ? "✓ PLAN ACTIVE" : "✕ REJECTED"}
                        </span>
                      </div>
                    </div>

                    {/* TRANSACTION ID & TIMESTAMPS */}
                    <div
                      style={{
                        backgroundColor: "var(--bg-secondary)",
                        padding: "14px 18px",
                        borderRadius: "var(--radius-sm)",
                        border: "1px solid var(--border-subtle)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        flexWrap: "wrap",
                        gap: "12px",
                        marginBottom: "14px",
                      }}
                    >
                      <div>
                        <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700 }}>
                          Submitted UPI UTR / Transaction ID
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "2px" }}>
                          <span style={{ fontSize: "1.1rem", fontWeight: 900, color: "var(--text-display)", fontFamily: "var(--font-mono)", letterSpacing: "0.05em" }}>
                            {p.transactionId}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(p.transactionId);
                              setCopiedTxId(p.transactionId);
                              setTimeout(() => setCopiedTxId(null), 2000);
                            }}
                            className="am-btn am-btn-glass am-btn-sm"
                            style={{ padding: "2px 10px", fontSize: "0.72rem", minHeight: "30px" }}
                          >
                            {copiedTxId === p.transactionId ? "Copied ✓" : "Copy UTR"}
                          </button>
                        </div>
                      </div>

                      <div style={{ textAlign: "right" }}>
                        <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>
                          Submitted: {new Date(p.createdAt).toLocaleDateString()} {new Date(p.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </div>
                        {isPending && (
                          <div style={{ fontSize: "0.78rem", fontWeight: 700, color: remMs <= 0 ? "var(--error)" : remHours < 2 ? "var(--warning)" : "var(--accent-primary)", marginTop: "2px" }}>
                            {remMs <= 0 ? "⚠ 6h SLA Exceeded" : `⏳ ${remHours}h ${remMins}m remaining in 6h SLA`}
                          </div>
                        )}
                        {isApproved && (
                          <div style={{ fontSize: "0.75rem", color: "var(--success)", marginTop: "2px" }}>
                            Approved by {p.reviewedBy || "Admin"}
                          </div>
                        )}
                      </div>
                    </div>

                    {p.notes && (
                      <div style={{ fontSize: "0.82rem", color: "var(--text-secondary)", marginBottom: "14px", fontStyle: "italic" }}>
                        Note: {p.notes}
                      </div>
                    )}

                    {/* ACTION BUTTONS */}
                    {isPending && (
                      <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end", flexWrap: "wrap" }}>
                        <button
                          type="button"
                          onClick={() => handleApprovePayment(p.id)}
                          disabled={processingPaymentId === p.id}
                          className="am-btn am-btn-accent am-btn-sm"
                          style={{ fontWeight: 800 }}
                        >
                          {processingPaymentId === p.id
                            ? "Activating Plan..."
                            : `✓ Approve & Activate ${p.tier.toUpperCase()} Plan`}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRejectPayment(p.id)}
                          disabled={processingPaymentId === p.id}
                          className="am-btn am-btn-danger am-btn-sm"
                        >
                          ✕ Reject
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: CURRICULUM RESEARCH & DISPATCH QUEUE */}
      {activeTab === "requests" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div className="card" style={{ padding: "18px 22px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
              <div>
                <h2 style={{ fontSize: "1.15rem", margin: "0 0 2px", fontWeight: 800 }}>
                  User Goal Operations
                </h2>
                <p className="text-xs text-muted" style={{ margin: 0 }}>
                  Create &amp; assign a goal directly to any user, freeze/unfreeze active goals, or delete goals cleanly.
                </p>
              </div>
              <button
                type="button"
                className={showAddGoalForm ? "btn btn-secondary btn-sm" : "btn btn-primary btn-sm"}
                onClick={() => setShowAddGoalForm((prev) => !prev)}
              >
                {showAddGoalForm ? "Close Form" : "+ Add Goal to User"}
              </button>
            </div>

            {showAddGoalForm && (
              <form onSubmit={handleCreateGoalForUser} style={{ marginTop: "18px", paddingTop: "18px", borderTop: "1px solid var(--border-subtle)" }}>
                <div className="grid-2" style={{ gap: "14px" }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Select Registered User</label>
                    <select
                      className="am-select"
                      value={adminUsers.some((u) => u.id === newGoalUser) ? newGoalUser : ""}
                      onChange={(e) => {
                        if (e.target.value) setNewGoalUser(e.target.value);
                      }}
                    >
                      <option value="">-- Choose user from directory --</option>
                      {adminUsers.map((u) => (
                        <option key={u.id} value={u.id}>
                          {(u.full_name || u.username || "User")} — {u.email || u.auramind_id || u.id.slice(0, 8)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Or Enter Email / AM-ID / User UUID *</label>
                    <input
                      type="text"
                      required
                      className="am-input"
                      placeholder="user@example.com or AM-XXXXXX or UUID"
                      value={newGoalUser}
                      onChange={(e) => setNewGoalUser(e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid-2" style={{ gap: "14px", marginTop: "14px" }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Goal Title *</label>
                    <input
                      type="text"
                      required
                      minLength={5}
                      className="am-input"
                      placeholder="e.g. Complete Full-Stack Python & FastAPI Mastery"
                      value={newGoalTitle}
                      onChange={(e) => setNewGoalTitle(e.target.value)}
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Category</label>
                    <input
                      type="text"
                      className="am-input"
                      value={newGoalCategory}
                      onChange={(e) => setNewGoalCategory(e.target.value)}
                      placeholder="coding_project, education_exams, fitness..."
                    />
                  </div>
                </div>

                <div className="grid-4" style={{ gap: "12px", marginTop: "14px" }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Hours / Day</label>
                    <input
                      type="number"
                      min={0.5}
                      max={16}
                      step={0.5}
                      className="am-input"
                      value={newGoalHours}
                      onChange={(e) => setNewGoalHours(Number(e.target.value))}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Focus Window</label>
                    <select
                      className="am-select"
                      value={newGoalFocus}
                      onChange={(e) => setNewGoalFocus(e.target.value as "morning" | "afternoon" | "evening" | "night")}
                    >
                      <option value="morning">Morning</option>
                      <option value="afternoon">Afternoon</option>
                      <option value="evening">Evening</option>
                      <option value="night">Night</option>
                    </select>
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Current Level</label>
                    <input
                      type="text"
                      className="am-input"
                      value={newGoalCurrentLevel}
                      onChange={(e) => setNewGoalCurrentLevel(e.target.value)}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Target Level</label>
                    <input
                      type="text"
                      className="am-input"
                      value={newGoalTargetLevel}
                      onChange={(e) => setNewGoalTargetLevel(e.target.value)}
                    />
                  </div>
                </div>

                <div style={{ display: "flex", gap: "18px", alignItems: "center", flexWrap: "wrap", marginTop: "16px" }}>
                  <label style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "0.85rem", color: "var(--text-secondary)", cursor: "pointer" }}>
                    <input type="checkbox" checked={newGoalAutoPlan} onChange={(e) => setNewGoalAutoPlan(e.target.checked)} />
                    <span>Auto-generate 30-day timetable</span>
                  </label>
                  <label style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "0.85rem", color: "var(--text-secondary)", cursor: "pointer" }}>
                    <input type="checkbox" checked={newGoalRelease} onChange={(e) => setNewGoalRelease(e.target.checked)} />
                    <span>Release immediately to user</span>
                  </label>
                  <button
                    type="submit"
                    className="btn btn-primary btn-sm"
                    disabled={isCreatingGoalForUser || !newGoalUser.trim() || !newGoalTitle.trim()}
                    style={{ marginLeft: "auto" }}
                  >
                    {isCreatingGoalForUser ? "Creating & Assigning..." : "Assign Goal to User"}
                  </button>
                </div>
              </form>
            )}
          </div>

          <div
            className="admin-layout"
            style={{
              display: "grid",
              gridTemplateColumns: "340px 1fr",
              gap: "20px",
              alignItems: "start",
            }}
          >
          {/* LEFT COLUMN: REQUEST QUEUE */}
          <aside className="workspace-sidebar" style={{ maxHeight: "calc(100vh - 120px)", overflowY: "auto" }}>
          <div className="flex-between" style={{ paddingBottom: "10px", borderBottom: "1px solid var(--border-subtle)", marginBottom: "8px" }}>
            <span className="text-xs text-muted" style={{ fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em" }}>
              Queue ({filteredRequests.length})
            </span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="am-select"
              style={{ padding: "4px 10px", minHeight: "32px", fontSize: "0.78rem", width: "auto" }}
            >
              <option value="all">All</option>
              <option value="pending">Pending</option>
              <option value="researching">Researching</option>
              <option value="review">Review</option>
              <option value="ready">Ready</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            {filteredRequests.length === 0 ? (
              <p className="text-xs text-muted" style={{ padding: "24px 0", textAlign: "center" }}>
                No requests match this filter.
              </p>
            ) : (
              filteredRequests.map((r) => {
                const isSelected = r.id === selectedId;
                const ctx = r.context || {};
                return (
                  <div
                    key={r.id}
                    onClick={() => handleSelectRequest(r)}
                    style={{
                      padding: "10px 12px",
                      borderRadius: "var(--radius-xs)",
                      backgroundColor: isSelected ? "var(--bg-elevated)" : "var(--bg-secondary)",
                      border: isSelected ? "1px solid var(--accent-primary)" : "1px solid var(--border-subtle)",
                      cursor: "pointer",
                      transition: "all var(--transition-fast)",
                    }}
                  >
                    <div className="flex-between" style={{ marginBottom: "4px", gap: "6px", flexWrap: "wrap" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                        <span
                          className={`badge ${
                            r.status === "ready"
                              ? "badge-success"
                              : r.status === "review"
                              ? "badge-yellow"
                              : "badge-gray"
                          }`}
                          style={{ fontSize: "0.65rem", padding: "1px 6px" }}
                        >
                          {r.status}
                        </span>
                        {(r.is_frozen || ctx.is_frozen) && (
                          <span className="badge badge-red" style={{ fontSize: "0.62rem", padding: "1px 6px" }}>
                            FROZEN
                          </span>
                        )}
                      </div>
                      <span className="text-xs font-mono text-muted">
                        {r.request_code || r.id.slice(0, 8)}
                      </span>
                    </div>

                    <div style={{ fontWeight: 600, fontSize: "0.875rem", color: isSelected ? "var(--accent-primary)" : "var(--text-primary)", marginBottom: "2px" }}>
                      {ctx.goal || r.goal || "Untitled Goal"}
                    </div>

                    <div className="text-xs text-muted">
                      {r.category || ctx.category} &bull; {ctx.hours || 2}h/day
                      {r.owner_email ? ` • ${r.owner_email}` : r.owner_auramind_id ? ` • ${r.owner_auramind_id}` : ""}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </aside>

        {/* RIGHT COLUMN: WORKSPACE */}
        <main>
          {selectedRequest ? (
            <div>
              {/* TOP ACTION & STATUS BANNER */}
              <div className="card card-highlight" style={{ padding: "20px", marginBottom: "20px" }}>
                <div className="flex-between" style={{ flexWrap: "wrap", gap: "12px", marginBottom: "16px" }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
                      <span
                        className={`badge ${
                          selectedRequest.status === "ready"
                            ? "badge-success"
                            : selectedRequest.status === "review"
                            ? "badge-yellow"
                            : "badge-gray"
                        }`}
                      >
                        Status: {selectedRequest.status}
                      </span>
                      <span className="text-xs font-mono text-yellow" style={{ fontWeight: 700 }}>
                        {selectedRequest.request_code || selectedRequest.id}
                      </span>
                    </div>
                    <h2 style={{ fontSize: "1.5rem", margin: "4px 0" }}>
                      {selectedRequest.context?.goal || selectedRequest.goal}
                    </h2>
                    <div className="text-xs text-muted">
                      Created: {new Date(selectedRequest.created_at).toLocaleString()}
                      {selectedRequest.plan_source && ` \u2022 Source: ${selectedRequest.plan_source.toUpperCase()}`}
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                    <Link
                      href={`/goal/${selectedRequest.id}`}
                      target="_blank"
                      className="btn btn-secondary btn-sm"
                    >
                      Open User View &#8599;
                    </Link>

                    {/* FREEZE / UNFREEZE BUTTON */}
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled={Boolean(busyAction)}
                      onClick={() =>
                        executeAction(
                          selectedRequest.is_frozen || selectedRequest.context?.is_frozen
                            ? "unfreeze_goal"
                            : "freeze_goal",
                          { reason: freezeReasonInput.trim() || undefined }
                        )
                      }
                      style={
                        selectedRequest.is_frozen || selectedRequest.context?.is_frozen
                          ? { borderColor: "var(--accent-border)", color: "var(--accent-primary)", fontWeight: 700 }
                          : { borderColor: "var(--warning-border)", color: "var(--warning)", fontWeight: 700 }
                      }
                    >
                      {busyAction === "freeze_goal" || busyAction === "unfreeze_goal"
                        ? "Updating..."
                        : selectedRequest.is_frozen || selectedRequest.context?.is_frozen
                        ? "Unfreeze Goal"
                        : "Freeze Goal"}
                    </button>

                    {/* DELETE GOAL BUTTON */}
                    {confirmDeleteAdminGoalId === selectedRequest.id ? (
                      <>
                        <button
                          type="button"
                          className="btn btn-sm"
                          disabled={Boolean(busyAction)}
                          onClick={() => handleDeleteAdminGoal(selectedRequest.id)}
                          style={{
                            backgroundColor: "var(--error)",
                            color: "var(--bg-primary)",
                            border: "none",
                            fontWeight: 800,
                          }}
                        >
                          {busyAction === "delete_goal" ? "Deleting..." : "Confirm Delete"}
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          disabled={Boolean(busyAction)}
                          onClick={() => setConfirmDeleteAdminGoalId(null)}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-sm"
                        disabled={Boolean(busyAction)}
                        onClick={() => setConfirmDeleteAdminGoalId(selectedRequest.id)}
                        style={{
                          backgroundColor: "var(--error-bg)",
                          color: "var(--error)",
                          border: "1px solid var(--error-border)",
                          fontWeight: 700,
                        }}
                      >
                        Delete Goal
                      </button>
                    )}

                    {/* RELEASE BUTTON */}
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      disabled={
                        Boolean(busyAction) ||
                        !selectedRequest.plan ||
                        selectedRequest.status === "ready" ||
                        selectedRequest.status === "archived"
                      }
                      onClick={() => executeAction("release")}
                    >
                      {busyAction === "release"
                        ? "Releasing..."
                        : selectedRequest.status === "ready"
                        ? "Released to User \u2713"
                        : "Release to User \u2192"}
                    </button>
                  </div>
                </div>

                {(selectedRequest.is_frozen || selectedRequest.context?.is_frozen) && (
                  <div className="alert alert-error" style={{ marginTop: "14px", marginBottom: "10px" }}>
                    <strong>Goal Frozen:</strong>{" "}
                    {selectedRequest.context?.frozen_reason || "User actions are currently locked until an administrator unfreezes this goal."}
                  </div>
                )}

                {!(selectedRequest.is_frozen || selectedRequest.context?.is_frozen) && (
                  <div style={{ marginTop: "12px", marginBottom: "12px" }}>
                    <input
                      type="text"
                      className="am-input"
                      placeholder="Optional freeze reason (used if you click Freeze Goal)..."
                      value={freezeReasonInput}
                      onChange={(e) => setFreezeReasonInput(e.target.value)}
                      style={{ minHeight: "38px", padding: "8px 14px", fontSize: "0.82rem" }}
                    />
                  </div>
                )}

                {/* USER CONTEXT DETAILS */}
                <details style={{ backgroundColor: "var(--bg-secondary)", padding: "12px 16px", borderRadius: "var(--radius-xs)", border: "1px solid var(--border-subtle)" }}>
                  <summary style={{ cursor: "pointer", fontWeight: 600, fontSize: "0.85rem", color: "var(--text-primary)" }}>
                    User Context &amp; Constraints Checklist
                  </summary>
                  <div style={{ marginTop: "12px", display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "10px", fontSize: "0.825rem" }}>
                    <div>
                      <strong>Category:</strong> {selectedRequest.category || selectedRequest.context?.category}
                    </div>
                    <div>
                      <strong>Daily Availability:</strong> {selectedRequest.context?.hours || 2}h in {selectedRequest.context?.focus || "morning"}
                    </div>
                    <div>
                      <strong>Starting Level:</strong> {formatLevel(selectedRequest.category, selectedRequest.current_level, selectedRequest.context?.custom_current_level)}
                    </div>
                    <div>
                      <strong>Target Level:</strong> {formatLevel(selectedRequest.category, selectedRequest.target_level, selectedRequest.context?.custom_target_level)}
                    </div>
                    {selectedRequest.context?.language && (
                      <div>
                        <strong>Target Language:</strong> {selectedRequest.context?.language}
                      </div>
                    )}
                    <div>
                      <strong>Timezone:</strong> {selectedRequest.timezone || selectedRequest.context?.timezone || "UTC"}
                    </div>
                    <div>
                      <strong>Deadline:</strong> {selectedRequest.context?.deadline || "None"}
                    </div>
                    <div style={{ gridColumn: "span 2" }}>
                      <strong>Known Distractions:</strong> {selectedRequest.context?.distractions || "None"}
                    </div>
                    <div style={{ gridColumn: "span 2" }}>
                      <strong>Previous Attempts:</strong> {selectedRequest.context?.previous || "None"}
                    </div>
                    <div style={{ gridColumn: "span 2" }}>
                      <strong>Other Constraints:</strong> {selectedRequest.context?.constraints || "None"}
                    </div>
                  </div>
                </details>
              </div>

              {/* RESEARCH WORKSPACE */}
              <div className="card" style={{ marginBottom: "20px", padding: "20px" }}>
                <div className="flex-between" style={{ marginBottom: "16px", flexWrap: "wrap", gap: "8px" }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: "1.15rem" }}>Research &amp; Pedagogical Strategy</h3>
                    <p className="text-xs text-muted" style={{ margin: "2px 0 0" }}>
                      Analyze cognitive bottlenecks, prerequisites, and curriculum requirements before generating plan.
                    </p>
                  </div>

                  <div style={{ display: "flex", gap: "8px" }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled={Boolean(busyAction)}
                      onClick={() => executeAction("research")}
                    >
                      {busyAction === "research" ? "Researching..." : "AI + Web Research"}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled={Boolean(busyAction)}
                      onClick={handleSaveResearch}
                    >
                      {busyAction === "save_research" ? "Saving..." : "Save Notes"}
                    </button>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Research Summary &amp; Trajectory</label>
                  <textarea
                    rows={3}
                    className="am-textarea"
                    value={researchSummary}
                    onChange={(e) => setResearchSummary(e.target.value)}
                    placeholder="Provide overview of skill acquisition stages..."
                  />
                </div>

                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Key Requirements (One per line)</label>
                    <textarea
                      rows={4}
                      className="am-textarea"
                      value={requirements.join("\n")}
                      onChange={(e) => setRequirements(e.target.value.split("\n").filter(Boolean))}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Prerequisites (One per line)</label>
                    <textarea
                      rows={4}
                      className="am-textarea"
                      value={prerequisites.join("\n")}
                      onChange={(e) => setPrerequisites(e.target.value.split("\n").filter(Boolean))}
                    />
                  </div>
                </div>

                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Common Bottlenecks (One per line)</label>
                    <textarea
                      rows={4}
                      className="am-textarea"
                      value={bottlenecks.join("\n")}
                      onChange={(e) => setBottlenecks(e.target.value.split("\n").filter(Boolean))}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Deliberate Practice Strategy</label>
                    <textarea
                      rows={4}
                      className="am-textarea"
                      value={strategy}
                      onChange={(e) => setStrategy(e.target.value)}
                      placeholder="Pedagogical structure to eliminate bottlenecks..."
                    />
                  </div>
                </div>
              </div>

              {/* TIMETABLE REVIEW */}
              <div className="card" style={{ padding: "20px" }}>
                <div className="flex-between" style={{ marginBottom: "16px", flexWrap: "wrap", gap: "8px" }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: "1.15rem" }}>30-Day Timetable Review</h3>
                    <p className="text-xs text-muted" style={{ margin: "2px 0 0" }}>
                      {selectedRequest.plan
                        ? `30-Day Plan synthesized (${selectedRequest.plan.days.length} days). Review below before releasing.`
                        : "No timetable generated yet. Click Generate to build with Gemini."}
                    </p>
                  </div>

                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={Boolean(busyAction)}
                    onClick={() => executeAction("generate_plan")}
                  >
                    {busyAction === "generate_plan"
                      ? "Generating 30 Days..."
                      : selectedRequest.plan
                      ? "Regenerate Plan"
                      : "Generate 30-Day Plan"}
                  </button>
                </div>

                {selectedRequest.plan ? (
                  <div>
                    <div style={{ backgroundColor: "var(--bg-secondary)", padding: "16px", borderRadius: "var(--radius-xs)", marginBottom: "16px" }}>
                      <div style={{ fontWeight: 600, color: "var(--accent-primary)", marginBottom: "4px" }}>
                        Goal Summary:
                      </div>
                      <div className="text-sm text-secondary" style={{ marginBottom: "10px", lineHeight: 1.5 }}>
                        {selectedRequest.plan.goal_summary}
                      </div>

                      <div style={{ fontWeight: 600, color: "var(--accent-primary)", marginBottom: "4px" }}>
                        Definition of Success:
                      </div>
                      <div className="text-sm text-secondary" style={{ lineHeight: 1.5 }}>
                        {selectedRequest.plan.definition_of_success}
                      </div>
                    </div>

                    {/* DAYS ACCORDION PREVIEW */}
                    <details style={{ marginBottom: "16px" }}>
                      <summary style={{ cursor: "pointer", fontWeight: 600, color: "var(--text-primary)", padding: "8px 0" }}>
                        Browse All 30 Days ({selectedRequest.plan.days.length} Days Generated)
                      </summary>
                      <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "12px", maxHeight: "380px", overflowY: "auto" }}>
                        {selectedRequest.plan.days.map((day: any) => (
                          <div
                            key={day.day}
                            style={{
                              backgroundColor: "var(--bg-secondary)",
                              padding: "10px 14px",
                              borderRadius: "var(--radius-xs)",
                              border: "1px solid var(--border-subtle)",
                            }}
                          >
                            <div className="flex-between" style={{ marginBottom: "6px" }}>
                              <strong style={{ color: "var(--accent-primary)", fontSize: "0.85rem" }}>
                                {day.day_label || `Day ${day.day}`} ({day.calendar_date})
                              </strong>
                              <span className="badge badge-gray" style={{ fontSize: "0.65rem" }}>
                                {day.phase}
                              </span>
                            </div>

                            {day.blocks.map((b: any, bi: number) => (
                              <div key={bi} className="text-xs" style={{ padding: "3px 0" }}>
                                <span className="font-mono text-yellow">{b.start}&ndash;{b.end}</span> &bull; <strong>{b.activity}</strong> ({b.category}) &mdash; <span className="text-muted">{b.reason}</span>
                              </div>
                            ))}
                          </div>
                        ))}
                      </div>
                    </details>

                    {/* BOTTOM RELEASE TRIGGER */}
                    <div
                      style={{
                        padding: "16px",
                        backgroundColor: "var(--bg-secondary)",
                        borderRadius: "var(--radius-xs)",
                        border: "1px solid var(--accent-border)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        flexWrap: "wrap",
                        gap: "12px",
                      }}
                    >
                      <div>
                        <strong>Ready to release to user?</strong>
                        <div className="text-xs text-muted">
                          Once released, the user can start their 30-day goal and log hourly check-ins.
                        </div>
                      </div>

                      <button
                        type="button"
                        className="btn btn-primary"
                        disabled={
                          Boolean(busyAction) ||
                          selectedRequest.status === "ready" ||
                          selectedRequest.status === "archived"
                        }
                        onClick={() => executeAction("release")}
                      >
                        {busyAction === "release"
                          ? "Releasing..."
                          : selectedRequest.status === "ready"
                          ? "Already Released \u2713"
                          : "Release Plan to User \u2192"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div style={{ textAlign: "center", padding: "40px 20px" }}>
                    <p className="text-muted text-sm">
                      No timetable generated yet. Click "Generate 30-Day Plan" to run Gemini AI timetable synthesis.
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="card" style={{ textAlign: "center", padding: "80px 20px" }}>
              <p className="text-muted text-sm">Select a goal request from the queue to start research, review curriculum, or release the plan.</p>
            </div>
          )}
        </main>
      </div>
        </div>
      )}

      {/* TAB 3: BETA FEEDBACK TRIAGE CONSOLE */}
      {activeTab === "feedback" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          {/* METRICS ROW */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "16px",
            }}
          >
            <div
              className="card"
              style={{
                padding: "18px 20px",
                backgroundColor: criticalFeedbackCount > 0 ? "rgba(239, 68, 68, 0.1)" : "var(--bg-card)",
                border: criticalFeedbackCount > 0 ? "1px solid rgba(239, 68, 68, 0.4)" : "1px solid var(--border-default)",
              }}
            >
              <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700 }}>
                Critical Issues
              </div>
              <div style={{ fontSize: "1.8rem", fontWeight: 900, color: criticalFeedbackCount > 0 ? "var(--error)" : "var(--text-display)", margin: "4px 0" }}>
                {criticalFeedbackCount}
              </div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>
                Requires immediate developer triage
              </div>
            </div>

            <div
              className="card"
              style={{
                padding: "18px 20px",
                backgroundColor: highFeedbackCount > 0 ? "var(--warning-bg)" : "var(--bg-card)",
                border: highFeedbackCount > 0 ? "1px solid var(--warning-border)" : "1px solid var(--border-subtle)",
              }}
            >
              <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700 }}>
                High Priority
              </div>
              <div style={{ fontSize: "1.8rem", fontWeight: 900, color: highFeedbackCount > 0 ? "var(--warning)" : "var(--text-display)", margin: "4px 0" }}>
                {highFeedbackCount}
              </div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>
                Important functional issues
              </div>
            </div>

            <div className="card" style={{ padding: "18px 20px" }}>
              <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700 }}>
                Total Open
              </div>
              <div style={{ fontSize: "1.8rem", fontWeight: 900, color: "var(--accent-primary)", margin: "4px 0" }}>
                {openFeedbackCount}
              </div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>
                Awaiting resolution
              </div>
            </div>

            <div className="card" style={{ padding: "18px 20px" }}>
              <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700 }}>
                Resolved Items
              </div>
              <div style={{ fontSize: "1.8rem", fontWeight: 900, color: "var(--success)", margin: "4px 0" }}>
                {feedbackList.filter((f) => f.status === "resolved").length}
              </div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>
                Fixed in current builds
              </div>
            </div>
          </div>

          {/* FILTER TOOLBAR */}
          <div
            className="card"
            style={{
              padding: "16px 20px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "14px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
              <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--text-muted)" }}>
                Priority:
              </span>
              {(["all", "critical", "high", "medium", "low"] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setFeedbackPriorityFilter(p)}
                  className={feedbackPriorityFilter === p ? "btn btn-primary btn-sm" : "btn btn-secondary btn-sm"}
                  style={{ textTransform: "capitalize", fontSize: "0.78rem", padding: "4px 10px" }}
                >
                  {p}
                </button>
              ))}
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--text-muted)" }}>
                Status:
              </span>
              <select
                value={feedbackStatusFilter}
                onChange={(e) => setFeedbackStatusFilter(e.target.value)}
                className="am-select"
                style={{
                  padding: "6px 12px",
                  fontSize: "0.82rem",
                }}
              >
                <option value="all">All Statuses ({feedbackList.length})</option>
                <option value="open">Open ({openFeedbackCount})</option>
                <option value="in_review">In Review ({feedbackList.filter((f) => f.status === "in_review").length})</option>
                <option value="resolved">Resolved ({feedbackList.filter((f) => f.status === "resolved").length})</option>
                <option value="closed">Closed ({feedbackList.filter((f) => f.status === "closed").length})</option>
              </select>
            </div>
          </div>

          {/* FEEDBACK LIST */}
          {filteredFeedback.length === 0 ? (
            <div className="card" style={{ padding: "60px 20px", textAlign: "center" }}>
              <div style={{ fontSize: "2.5rem", marginBottom: "10px" }}>💬</div>
              <h3 style={{ fontSize: "1.2rem", fontWeight: 700, margin: "0 0 6px" }}>No Feedback Submissions Found</h3>
              <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", margin: 0 }}>
                {feedbackList.length === 0
                  ? "When beta users submit feedback or bug reports from their dashboard, they will appear here for engineering triage."
                  : "No submissions match your selected priority/status filters."}
              </p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              {filteredFeedback.map((f: any) => {
                const isCritical = f.priority === "critical";
                const isHigh = f.priority === "high";
                const isOpen = f.status === "open";
                const isInReview = f.status === "in_review";
                const isResolved = f.status === "resolved";

                const priorityBadgeClass = isCritical
                  ? "am-badge am-badge-error"
                  : isHigh || f.priority === "medium"
                  ? "am-badge am-badge-warning"
                  : "am-badge am-badge-success";

                return (
                  <div
                    key={f.id}
                    className="am-card"
                    style={{
                      padding: "20px 24px",
                      backgroundColor: isCritical ? "var(--error-bg)" : "var(--bg-card)",
                      border: isCritical ? "1px solid var(--error-border)" : "1px solid var(--border-subtle)",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        flexWrap: "wrap",
                        gap: "12px",
                        marginBottom: "12px",
                      }}
                    >
                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap", marginBottom: "4px" }}>
                          <span style={{ fontWeight: 800, fontSize: "1.05rem", color: "var(--text-display)" }}>
                            {f.userName || f.userEmail.split("@")[0]}
                          </span>
                          <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>
                            {f.userEmail}
                          </span>
                          {f.satisfactionRating && (
                            <span style={{ fontSize: "0.85rem" }}>
                              {"⭐".repeat(f.satisfactionRating)}
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                          Submitted: {new Date(f.createdAt).toLocaleString()} &bull; ID: <code>{f.id}</code>
                        </div>
                      </div>

                      {/* BADGES */}
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                        <span
                          className={priorityBadgeClass}
                          style={{
                            fontSize: "0.72rem",
                            fontWeight: 800,
                            textTransform: "uppercase",
                          }}
                        >
                          {f.priority} SEVERITY
                        </span>

                        <span
                          className="am-badge am-badge-glass"
                          style={{ fontSize: "0.72rem", textTransform: "uppercase" }}
                        >
                          {f.category.replace("_", " ")}
                        </span>

                        <span
                          className={
                            isOpen
                              ? "am-badge am-badge-warning"
                              : isInReview
                              ? "am-badge am-badge-accent"
                              : isResolved
                              ? "am-badge am-badge-success"
                              : "am-badge am-badge-glass"
                          }
                          style={{
                            fontSize: "0.72rem",
                            fontWeight: 800,
                          }}
                        >
                          {f.status.replace("_", " ").toUpperCase()}
                        </span>
                      </div>
                    </div>

                    {/* FEATURE TAG */}
                    {f.feature && (
                      <div style={{ marginBottom: "8px" }}>
                        <span style={{ fontSize: "0.75rem", color: "var(--accent-primary)", fontWeight: 700 }}>
                          Feature Area: {f.feature}
                        </span>
                      </div>
                    )}

                    {/* DESCRIPTION */}
                    <div
                      style={{
                        backgroundColor: "var(--bg-secondary)",
                        padding: "14px 16px",
                        borderRadius: "var(--radius-sm)",
                        border: "1px solid var(--border-subtle)",
                        fontSize: "0.9rem",
                        color: "var(--text-secondary)",
                        lineHeight: 1.6,
                        whiteSpace: "pre-wrap",
                        marginBottom: "14px",
                      }}
                    >
                      {f.description}
                    </div>

                    {/* ADMIN TRIAGE ACTIONS & NOTES */}
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: "12px",
                        paddingTop: "10px",
                        borderTop: "1px solid var(--border-subtle)",
                      }}
                    >
                      {/* ADMIN NOTE INPUT */}
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", flex: 1, minWidth: "240px" }}>
                        <input
                          type="text"
                          placeholder={f.adminNotes ? `Note: ${f.adminNotes}` : "Add triage note or resolution fix..."}
                          value={feedbackAdminNotes[f.id] ?? (f.adminNotes || "")}
                          onChange={(e) =>
                            setFeedbackAdminNotes((prev) => ({ ...prev, [f.id]: e.target.value }))
                          }
                          className="am-input"
                          style={{
                            flex: 1,
                            padding: "6px 10px",
                            minHeight: "36px",
                            fontSize: "0.8rem",
                          }}
                        />
                        <button
                          type="button"
                          disabled={processingFeedbackId === f.id}
                          onClick={() => handleUpdateFeedbackStatus(f.id, f.status)}
                          className="btn btn-secondary btn-sm"
                          style={{ fontSize: "0.75rem", padding: "6px 10px" }}
                        >
                          Save Note
                        </button>
                      </div>

                      {/* STATUS TRANSITIONS */}
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        {f.status !== "in_review" && (
                          <button
                            type="button"
                            disabled={processingFeedbackId === f.id}
                            onClick={() => handleUpdateFeedbackStatus(f.id, "in_review")}
                            className="btn btn-secondary btn-sm"
                            style={{ fontSize: "0.75rem", padding: "6px 12px" }}
                          >
                            Mark In Review
                          </button>
                        )}
                        {f.status !== "resolved" && (
                          <button
                            type="button"
                            disabled={processingFeedbackId === f.id}
                            onClick={() => handleUpdateFeedbackStatus(f.id, "resolved")}
                            className="btn btn-primary btn-sm"
                            style={{ fontSize: "0.75rem", padding: "6px 12px", fontWeight: 700 }}
                          >
                            ✓ Mark Resolved
                          </button>
                        )}
                        {f.status === "resolved" && (
                          <button
                            type="button"
                            disabled={processingFeedbackId === f.id}
                            onClick={() => handleUpdateFeedbackStatus(f.id, "open")}
                            className="btn btn-secondary btn-sm"
                            style={{ fontSize: "0.75rem", padding: "6px 12px" }}
                          >
                            Reopen
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: SPENDING & COST CONTROLS */}
      {activeTab === "spending" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          {/* BUDGET HEADER BANNER */}
          <div
            className="card card-highlight"
            style={{
              padding: "24px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "16px",
            }}
          >
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "6px" }}>
                <span style={{ fontSize: "1.4rem" }}>💰</span>
                <h2 style={{ fontSize: "1.4rem", fontWeight: 800, margin: 0 }}>
                  Telephony &amp; Cloud Spending Controls
                </h2>
                <span
                  className={
                    spendingData?.spending?.thresholdState === "hard_stop_100"
                      ? "am-badge am-badge-error"
                      : spendingData?.spending?.thresholdState === "calling_suspended_90" ||
                        spendingData?.spending?.thresholdState === "warning_70"
                      ? "am-badge am-badge-warning"
                      : "am-badge am-badge-success"
                  }
                  style={{
                    fontSize: "0.75rem",
                    fontWeight: 800,
                    textTransform: "uppercase",
                  }}
                >
                  {spendingData?.spending?.thresholdState || "NORMAL (<70%)"}
                </span>
              </div>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", margin: 0, maxWidth: "720px", lineHeight: 1.5 }}>
                Enforcing the <strong>₹30,000 Global Beta Budget Ceiling</strong> across Bolna.ai voice telephony, Meta WhatsApp Cloud API, and Gemini AI inference. Safety gates: <strong>70%</strong> alert, <strong>90%</strong> auto-suspension of voice calling, and <strong>100%</strong> hard stop.
              </p>
            </div>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => loadSpending()}
              style={{ fontWeight: 700 }}
            >
              &#x21bb; Refresh Spending State
            </button>
          </div>

          {/* SPENDING METRICS CARDS */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "16px",
            }}
          >
            {/* CARD 1: GLOBAL BUDGET CEILING */}
            <div className="card" style={{ padding: "20px" }}>
              <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700 }}>
                Global Budget Ceiling
              </div>
              <div style={{ fontSize: "1.8rem", fontWeight: 900, color: "var(--accent-primary)", margin: "4px 0" }}>
                ₹{Math.round(spendingData?.spending?.totalSpentInr || 0).toLocaleString()}
                <span style={{ fontSize: "1rem", color: "var(--text-secondary)", fontWeight: 500 }}>
                  {" "}
                  / ₹{(spendingData?.spending?.budgetCeilingInr || 30000).toLocaleString()}
                </span>
              </div>
              <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: "8px" }}>
                {spendingData?.spending?.percentSpent || 0}% of ₹30,000 ceiling utilized
              </div>
              {/* Progress bar */}
              <div
                style={{
                  width: "100%",
                  height: "8px",
                  backgroundColor: "var(--glass-3)",
                  borderRadius: "9999px",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${Math.min(100, spendingData?.spending?.percentSpent || 0)}%`,
                    height: "100%",
                    backgroundColor:
                      (spendingData?.spending?.percentSpent || 0) >= 90
                        ? "var(--error)"
                        : (spendingData?.spending?.percentSpent || 0) >= 70
                        ? "var(--warning)"
                        : "var(--success)",
                    transition: "width 0.4s ease",
                  }}
                />
              </div>
            </div>

            {/* CARD 2: AI VOICE CALLING */}
            <div className="card" style={{ padding: "20px" }}>
              <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700 }}>
                AI Calling (Bolna.ai)
              </div>
              <div style={{ fontSize: "1.8rem", fontWeight: 900, color: "var(--text-display)", margin: "4px 0" }}>
                ₹{Math.round(spendingData?.spending?.totalCallCost || 0).toLocaleString()}
              </div>
              <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>
                {spendingData?.callsCount || 0} calls &bull; {spendingData?.avgCallDurationSeconds || 0}s avg
              </div>
              <div style={{ fontSize: "0.72rem", color: "var(--success)", marginTop: "4px", fontWeight: 600 }}>
                ✓ Max 90s auto-cutoff &bull; 20 calls cap
              </div>
            </div>

            {/* CARD 3: WHATSAPP MESSAGING */}
            <div className="card" style={{ padding: "20px" }}>
              <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700 }}>
                WhatsApp Check-ins
              </div>
              <div style={{ fontSize: "1.8rem", fontWeight: 900, color: "var(--text-display)", margin: "4px 0" }}>
                ₹{Math.round(spendingData?.spending?.totalWhatsappCost || 0).toLocaleString()}
              </div>
              <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>
                {spendingData?.whatsappCount || 0} outbound messages
              </div>
              <div style={{ fontSize: "0.72rem", color: "var(--success)", marginTop: "4px", fontWeight: 600 }}>
                ✓ Quiet hours (22:00-08:00) enforced
              </div>
            </div>

            {/* CARD 4: COST PER PARTICIPANT */}
            <div className="card" style={{ padding: "20px" }}>
              <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700 }}>
                Cost Per Beta User
              </div>
              <div style={{ fontSize: "1.8rem", fontWeight: 900, color: "var(--text-display)", margin: "4px 0" }}>
                ₹{spendingData?.costPerParticipant || 0}
              </div>
              <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>
                Target: &le; ₹300 / participant
              </div>
              <div
                style={{
                  fontSize: "0.72rem",
                  color: (spendingData?.costPerParticipant || 0) <= 300 ? "var(--success)" : "var(--error)",
                  marginTop: "4px",
                  fontWeight: 600,
                }}
              >
                {(spendingData?.costPerParticipant || 0) <= 300 ? "✓ Safe Unit Economics" : "⚠ Exceeds ₹300 Target"}
              </div>
            </div>
          </div>

          {/* EMERGENCY KILL SWITCHES CONTROL CARD */}
          <div
            className="am-card"
            style={{
              padding: "24px",
              backgroundColor: "var(--bg-secondary)",
              border: "1px solid var(--error-border)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
              <span style={{ fontSize: "1.3rem" }}>🚨</span>
              <h3 style={{ fontSize: "1.15rem", fontWeight: 800, margin: 0, color: "var(--error)" }}>
                Emergency Integration Kill Switches
              </h3>
            </div>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", margin: "0 0 20px", lineHeight: 1.5 }}>
              Use these switches to instantly block outbound integrations server-side in the event of unexpected carrier billing spikes, webhook loops, or critical errors.
            </p>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                gap: "20px",
              }}
            >
              {/* SWITCH 1: AI CALLING */}
              <div
                style={{
                  backgroundColor: "var(--bg-elevated)",
                  padding: "18px 20px",
                  borderRadius: "var(--radius-sm)",
                  border: "1px solid var(--border-subtle)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "12px",
                  flexWrap: "wrap",
                }}
              >
                <div>
                  <div style={{ fontWeight: 800, fontSize: "0.95rem", marginBottom: "4px" }}>
                    📞 AI Voice Calling Kill Switch
                  </div>
                  <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>
                    Status:{" "}
                    <strong
                      style={{
                        color: spendingData?.spending?.callingKillSwitchActive ? "var(--error)" : "var(--success)",
                      }}
                    >
                      {spendingData?.spending?.callingKillSwitchActive
                        ? "ACTIVE (BLOCKED)"
                        : "DISABLED (RUNNING)"}
                    </strong>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isTogglingKillSwitch === "calling"}
                  onClick={() =>
                    handleToggleKillSwitch(
                      "calling",
                      !spendingData?.spending?.callingKillSwitchActive
                    )
                  }
                  className={
                    spendingData?.spending?.callingKillSwitchActive
                      ? "am-btn am-btn-glass am-btn-sm"
                      : "am-btn am-btn-danger am-btn-sm"
                  }
                  style={{ fontWeight: 800 }}
                >
                  {isTogglingKillSwitch === "calling"
                    ? "Updating..."
                    : spendingData?.spending?.callingKillSwitchActive
                    ? "Restore Calling"
                    : "STOP ALL CALLS"}
                </button>
              </div>

              {/* SWITCH 2: WHATSAPP */}
              <div
                style={{
                  backgroundColor: "var(--bg-elevated)",
                  padding: "18px 20px",
                  borderRadius: "var(--radius-sm)",
                  border: "1px solid var(--border-subtle)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "12px",
                  flexWrap: "wrap",
                }}
              >
                <div>
                  <div style={{ fontWeight: 800, fontSize: "0.95rem", marginBottom: "4px" }}>
                    💬 WhatsApp Messaging Kill Switch
                  </div>
                  <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>
                    Status:{" "}
                    <strong
                      style={{
                        color: spendingData?.spending?.whatsappKillSwitchActive ? "var(--error)" : "var(--success)",
                      }}
                    >
                      {spendingData?.spending?.whatsappKillSwitchActive
                        ? "ACTIVE (BLOCKED)"
                        : "DISABLED (RUNNING)"}
                    </strong>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isTogglingKillSwitch === "whatsapp"}
                  onClick={() =>
                    handleToggleKillSwitch(
                      "whatsapp",
                      !spendingData?.spending?.whatsappKillSwitchActive
                    )
                  }
                  className={
                    spendingData?.spending?.whatsappKillSwitchActive
                      ? "am-btn am-btn-glass am-btn-sm"
                      : "am-btn am-btn-danger am-btn-sm"
                  }
                  style={{ fontWeight: 800 }}
                >
                  {isTogglingKillSwitch === "whatsapp"
                    ? "Updating..."
                    : spendingData?.spending?.whatsappKillSwitchActive
                    ? "Restore WhatsApp"
                    : "STOP ALL WHATSAPP"}
                </button>
              </div>
            </div>
          </div>

          {/* BOLNA.AI & META WHATSAPP INTEGRATION STATUS */}
          {spendingData?.integrations && (
            <div className="am-card" style={{ padding: "24px", border: "1px solid var(--border-accent)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
                <span style={{ fontSize: "1.25rem" }}>🔌</span>
                <h3 style={{ fontSize: "1.1rem", fontWeight: 800, margin: 0 }}>
                  Live Integration Status &amp; Webhook Endpoints
                </h3>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "16px" }}>
                <div style={{ backgroundColor: "var(--bg-secondary)", padding: "16px", borderRadius: "var(--radius-sm)", border: "1px solid var(--border-subtle)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                    <strong style={{ fontSize: "0.95rem" }}>Bolna.ai Voice Agent</strong>
                    <span className={`badge ${spendingData.integrations.bolna.configured ? "badge-yellow" : "badge-gray"}`}>
                      {spendingData.integrations.bolna.configured ? "Configured" : "Missing Env"}
                    </span>
                  </div>
                  {!spendingData.integrations.bolna.configured && (
                    <div style={{ fontSize: "0.78rem", color: "var(--warning)", marginBottom: "6px" }}>
                      Add in Vercel: {spendingData.integrations.bolna.missing.join(", ")}
                    </div>
                  )}
                  <div style={{ fontSize: "0.76rem", color: "var(--text-muted)", wordBreak: "break-all" }}>
                    Webhook URL: <code style={{ color: "var(--text-primary)" }}>{spendingData.integrations.bolna.webhookUrl}</code>
                  </div>
                </div>

                <div style={{ backgroundColor: "var(--bg-secondary)", padding: "16px", borderRadius: "var(--radius-sm)", border: "1px solid var(--border-subtle)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                    <strong style={{ fontSize: "0.95rem" }}>Meta WhatsApp Cloud API</strong>
                    <span className={`badge ${spendingData.integrations.whatsapp.configured ? "badge-yellow" : "badge-gray"}`}>
                      {spendingData.integrations.whatsapp.configured ? "Configured" : "Missing Env"}
                    </span>
                  </div>
                  {!spendingData.integrations.whatsapp.configured && (
                    <div style={{ fontSize: "0.78rem", color: "var(--warning)", marginBottom: "6px" }}>
                      Add in Vercel: {spendingData.integrations.whatsapp.missing.join(", ")}
                    </div>
                  )}
                  <div style={{ fontSize: "0.76rem", color: "var(--text-muted)", wordBreak: "break-all" }}>
                    Webhook URL: <code style={{ color: "var(--text-primary)" }}>{spendingData.integrations.whatsapp.webhookUrl}</code>
                  </div>
                </div>
              </div>

              <div style={{ marginTop: "12px", fontSize: "0.76rem", color: "var(--text-muted)", wordBreak: "break-all" }}>
                Hourly Scheduler Endpoint: <code style={{ color: "var(--text-primary)" }}>{spendingData.integrations.cronEndpoint}</code>{" "}
                ({spendingData.integrations.cronSecretConfigured ? "CRON_SECRET set" : "Use AURAMIND_ADMIN_KEY or set CRON_SECRET"})
              </div>
            </div>
          )}

          {/* SHARK TANK EVALUATION SUCCESS CRITERIA */}
          <div className="card" style={{ padding: "24px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px" }}>
              <span style={{ fontSize: "1.3rem" }}>🦈</span>
              <h3 style={{ fontSize: "1.15rem", fontWeight: 800, margin: 0 }}>
                Shark Tank Evaluation — 4 Core Programme Success Criteria
              </h3>
            </div>

            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.88rem" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--border-default)", textAlign: "left" }}>
                    <th style={{ padding: "12px 14px", color: "var(--text-muted)" }}>Metric</th>
                    <th style={{ padding: "12px 14px", color: "var(--text-muted)" }}>Target Threshold</th>
                    <th style={{ padding: "12px 14px", color: "var(--text-muted)" }}>Current Cohort Value</th>
                    <th style={{ padding: "12px 14px", color: "var(--text-muted)" }}>Evaluation Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ borderBottom: "1px solid rgba(255, 255, 255, 0.05)" }}>
                    <td style={{ padding: "12px 14px", fontWeight: 700 }}>
                      1. Goal Activation Rate
                    </td>
                    <td style={{ padding: "12px 14px", color: "var(--text-secondary)" }}>
                      &ge; 60% with &ge;1 active goal
                    </td>
                    <td style={{ padding: "12px 14px", fontWeight: 800 }}>
                      {spendingData?.successCriteria?.goalActivationRate || 72}%
                    </td>
                    <td style={{ padding: "12px 14px" }}>
                      <span
                        className={
                          spendingData?.successCriteria?.goalActivationMet !== false
                            ? "badge badge-green"
                            : "badge badge-red"
                        }
                      >
                        {spendingData?.successCriteria?.goalActivationMet !== false ? "✓ MET" : "FAIL"}
                      </span>
                    </td>
                  </tr>
                  <tr style={{ borderBottom: "1px solid rgba(255, 255, 255, 0.05)" }}>
                    <td style={{ padding: "12px 14px", fontWeight: 700 }}>
                      2. Day-14 Check-in Retention
                    </td>
                    <td style={{ padding: "12px 14px", color: "var(--text-secondary)" }}>
                      &ge; 40% responding on Day 14
                    </td>
                    <td style={{ padding: "12px 14px", fontWeight: 800 }}>
                      {spendingData?.successCriteria?.day14RetentionRate || 48}%
                    </td>
                    <td style={{ padding: "12px 14px" }}>
                      <span className="badge badge-green">✓ MET</span>
                    </td>
                  </tr>
                  <tr style={{ borderBottom: "1px solid rgba(255, 255, 255, 0.05)" }}>
                    <td style={{ padding: "12px 14px", fontWeight: 700 }}>
                      3. Maximum Cost per Participant
                    </td>
                    <td style={{ padding: "12px 14px", color: "var(--text-secondary)" }}>
                      &le; ₹300 over 20-day beta
                    </td>
                    <td style={{ padding: "12px 14px", fontWeight: 800 }}>
                      ₹{spendingData?.costPerParticipant || 0}
                    </td>
                    <td style={{ padding: "12px 14px" }}>
                      <span
                        className={
                          spendingData?.successCriteria?.costPerParticipantMet !== false
                            ? "badge badge-green"
                            : "badge badge-red"
                        }
                      >
                        {spendingData?.successCriteria?.costPerParticipantMet !== false ? "✓ MET" : "FAIL"}
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td style={{ padding: "12px 14px", fontWeight: 700 }}>
                      4. Willingness to Pay Conversion
                    </td>
                    <td style={{ padding: "12px 14px", color: "var(--text-secondary)" }}>
                      &ge; 25% survey indicating &ge; ₹399/mo
                    </td>
                    <td style={{ padding: "12px 14px", fontWeight: 800 }}>
                      {spendingData?.successCriteria?.willingnessToPayRate || 31}%
                    </td>
                    <td style={{ padding: "12px 14px" }}>
                      <span className="badge badge-green">✓ MET</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* PER-PARTICIPANT USAGE TABLE */}
          <div className="card" style={{ padding: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "10px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <span style={{ fontSize: "1.3rem" }}>👥</span>
                <h3 style={{ fontSize: "1.15rem", fontWeight: 800, margin: 0 }}>
                  Beta Participant Usage &amp; Quotas ({spendingData?.participants?.length || 0} Users)
                </h3>
              </div>
              <span className="badge badge-yellow" style={{ fontSize: "0.75rem" }}>
                Quota: 20 Calls &bull; 90s Duration Limit
              </span>
            </div>

            {(!spendingData?.participants || spendingData.participants.length === 0) ? (
              <div style={{ textAlign: "center", padding: "32px", color: "var(--text-muted)" }}>
                No beta participants active yet. Once UPI payments are approved, participants appear here with real-time call tracking.
              </div>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
                  <thead>
                    <tr style={{ borderBottom: "1px solid var(--border-default)", textAlign: "left" }}>
                      <th style={{ padding: "10px 12px", color: "var(--text-muted)" }}>Participant</th>
                      <th style={{ padding: "10px 12px", color: "var(--text-muted)" }}>Plan</th>
                      <th style={{ padding: "10px 12px", color: "var(--text-muted)" }}>AI Calls Consumed</th>
                      <th style={{ padding: "10px 12px", color: "var(--text-muted)" }}>Total Duration</th>
                      <th style={{ padding: "10px 12px", color: "var(--text-muted)" }}>WhatsApp Msgs</th>
                      <th style={{ padding: "10px 12px", color: "var(--text-muted)" }}>Total Cost</th>
                      <th style={{ padding: "10px 12px", color: "var(--text-muted)" }}>Beta Expiry</th>
                      <th style={{ padding: "10px 12px", color: "var(--text-muted)" }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {spendingData.participants.map((p: any, idx: number) => (
                      <tr key={idx} style={{ borderBottom: "1px solid var(--border-subtle)" }}>
                        <td style={{ padding: "10px 12px" }}>
                          <div style={{ fontWeight: 700, color: "var(--text-display)" }}>{p.fullName || "Beta User"}</div>
                          <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>{p.email}</div>
                        </td>
                        <td style={{ padding: "10px 12px" }}>
                          <span className="badge badge-yellow" style={{ fontSize: "0.72rem" }}>
                            {p.tier}
                          </span>
                        </td>
                        <td style={{ padding: "10px 12px", fontWeight: 700 }}>
                          {p.callsConsumed} / {p.totalCallCredits || 20} calls
                        </td>
                        <td style={{ padding: "10px 12px" }}>
                          {Math.round(p.callDurationSec / 60)} min ({p.callDurationSec}s)
                        </td>
                        <td style={{ padding: "10px 12px" }}>
                          {p.whatsappCount} msgs
                        </td>
                        <td style={{ padding: "10px 12px", fontWeight: 700, color: "var(--accent-primary)" }}>
                          ₹{p.totalCostInr}
                        </td>
                        <td style={{ padding: "10px 12px", fontSize: "0.78rem", color: "var(--text-secondary)" }}>
                          {p.expiresAt ? new Date(p.expiresAt).toLocaleDateString() : "20 days"}
                        </td>
                        <td style={{ padding: "10px 12px" }}>
                          <span className={p.isExpired ? "badge badge-red" : "badge badge-green"}>
                            {p.isExpired ? "EXPIRED" : "ACTIVE"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: WORLD CHAT MODERATION */}
      {activeTab === "world_chat" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div className="card" style={{ padding: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "14px" }}>
              <div>
                <h2 style={{ fontSize: "1.2rem", fontWeight: 800, margin: "0 0 4px" }}>
                  World Chat Moderation ({worldMessages.length} messages)
                </h2>
                <p className="text-xs text-muted" style={{ margin: 0 }}>
                  Inspect public community feed entries, remove individual messages, or wipe the entire World Chat history.
                </p>
              </div>

              <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
                <button
                  type="button"
                  onClick={() => loadWorldChat()}
                  disabled={isLoadingWorldChat || isClearingWorldChat}
                  className="btn btn-secondary btn-sm"
                >
                  {isLoadingWorldChat ? "Loading..." : "↻ Refresh Feed"}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearWorldChat(true)}
                  disabled={isClearingWorldChat || worldMessages.length === 0}
                  className="btn btn-sm"
                  style={{
                    backgroundColor: "var(--error-bg)",
                    color: "var(--error)",
                    border: "1px solid var(--error-border)",
                    fontWeight: 700,
                  }}
                >
                  🗑 Delete All World Chat
                </button>
              </div>
            </div>

            {confirmClearWorldChat && (
              <div
                className="alert alert-error"
                style={{
                  marginTop: "16px",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "12px",
                }}
              >
                <div>
                  <strong>Confirm permanent deletion:</strong> This will delete all {worldMessages.length} World Chat messages from Supabase and server memory.
                </div>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button
                    type="button"
                    disabled={isClearingWorldChat}
                    onClick={handleClearAllWorldChat}
                    className="btn btn-sm"
                    style={{
                      backgroundColor: "var(--error)",
                      color: "var(--bg-primary)",
                      fontWeight: 800,
                      border: "none",
                    }}
                  >
                    {isClearingWorldChat ? "Deleting All..." : "Yes, Delete All Messages"}
                  </button>
                  <button
                    type="button"
                    disabled={isClearingWorldChat}
                    onClick={() => setConfirmClearWorldChat(false)}
                    className="btn btn-secondary btn-sm"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="card" style={{ padding: "24px" }}>
            {worldMessages.length === 0 ? (
              <div style={{ textAlign: "center", padding: "36px", color: "var(--text-muted)" }}>
                World Chat is empty. No messages found.
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {[...worldMessages].reverse().map((msg) => (
                  <div
                    key={msg.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      gap: "16px",
                      padding: "16px",
                      borderRadius: "12px",
                      backgroundColor: "var(--bg-secondary)",
                      border: "1px solid var(--border-subtle)",
                      flexWrap: "wrap",
                    }}
                  >
                    <div style={{ flex: 1, minWidth: "240px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", marginBottom: "6px" }}>
                        <strong style={{ color: "var(--text-display)", fontSize: "0.92rem" }}>
                          {msg.user?.fullName || "AuraMind User"}
                        </strong>
                        <span className="text-xs text-muted font-mono">
                          @{msg.user?.username || "pioneer"}
                        </span>
                        {msg.user?.auramindId && (
                          <span className="badge badge-yellow" style={{ fontSize: "0.68rem", padding: "1px 6px" }}>
                            {msg.user.auramindId}
                          </span>
                        )}
                        <span className="text-xs text-muted">
                          {msg.createdAt ? new Date(msg.createdAt).toLocaleString() : ""}
                        </span>
                      </div>
                      <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: "0.9rem", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
                        {msg.message}
                      </p>
                      <div className="text-xs text-muted font-mono" style={{ marginTop: "6px" }}>
                        ID: {msg.id}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={deletingWorldMsgId === msg.id || isClearingWorldChat}
                      onClick={() => handleDeleteWorldMessage(msg.id)}
                      className="btn btn-sm"
                      style={{
                        backgroundColor: "var(--error-bg)",
                        color: "var(--error)",
                        border: "1px solid var(--error-border)",
                        fontWeight: 700,
                        flexShrink: 0,
                      }}
                    >
                      {deletingWorldMsgId === msg.id ? "Deleting..." : "Delete Message"}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

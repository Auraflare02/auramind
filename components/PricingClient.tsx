"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { SUBSCRIPTION_PLANS, COMPARISON_TABLE_ROWS, THREE_LEVELS_PHILOSOPHY } from "@/lib/subscription/config";
import { SubscriptionTier, BillingCycle, UserSubscription } from "@/lib/subscription/types";
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  IconCheck,
  IconShield,
  Modal,
  PricingCard,
  SectionHeader,
} from "@/components/ui";
import PaymentGatewayLoader from "@/components/payments/PaymentGatewayLoader";

export default function PricingClient() {
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("monthly");
  const [userSubscription, setUserSubscription] = useState<UserSubscription | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedPlanModal, setSelectedPlanModal] = useState<SubscriptionTier | null>(null);
  const [modalGatewayReady, setModalGatewayReady] = useState<boolean>(false);
  const [isProcessingUpgrade, setIsProcessingUpgrade] = useState<boolean>(false);
  const [feedbackMessage, setFeedbackMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [transactionId, setTransactionId] = useState<string>("");
  const [payerNote, setPayerNote] = useState<string>("");
  const [submittedSuccess, setSubmittedSuccess] = useState<boolean>(false);
  const [userPaymentRequests, setUserPaymentRequests] = useState<any[]>([]);

  const loadPaymentStatus = async () => {
    try {
      const res = await fetch("/api/payments/status");
      if (res.ok) {
        const data = await res.json();
        if (data.requests && Array.isArray(data.requests)) {
          setUserPaymentRequests(data.requests);
        }
      }
    } catch (err) {
      console.warn("Failed to load payment requests:", err);
    }
  };

  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch("/api/subscription");
        if (res.ok) {
          const data = await res.json();
          setIsAuthenticated(data.isAuthenticated);
          setUserSubscription(data.userSubscription);
        }
        await loadPaymentStatus();
      } catch (err) {
        console.error("Failed to load subscription data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleSelectPlan = (tier: SubscriptionTier) => {
    if (loading || !isAuthenticated) {
      const checkoutTarget = `/checkout?plan=${tier}&cycle=${billingCycle}`;
      window.location.href = `/login?next=${encodeURIComponent(checkoutTarget)}`;
      return;
    }
    setSelectedPlanModal(tier);
    setModalGatewayReady(false);
    setTransactionId("");
    setPayerNote("");
    setSubmittedSuccess(false);
    setFeedbackMessage(null);
  };

  const planConfig = selectedPlanModal ? SUBSCRIPTION_PLANS[selectedPlanModal] : null;
  const payableAmount = planConfig
    ? billingCycle === "annual"
      ? planConfig.annualPriceMonthly * 12
      : planConfig.monthlyPriceIntro || planConfig.monthlyPriceRegular
    : 0;

  const handlePaySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlanModal) return;

    if (!transactionId.trim()) {
      setFeedbackMessage({
        type: "error",
        text: "Please enter your 12-digit UPI Transaction ID / UTR reference number.",
      });
      return;
    }

    if (!isAuthenticated) {
      window.location.href = `/login?next=/pricing?plan=${selectedPlanModal}`;
      return;
    }

    setIsProcessingUpgrade(true);
    setFeedbackMessage(null);

    try {
      const res = await fetch("/api/payments/submit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          tier: selectedPlanModal,
          cycle: billingCycle,
          amount: payableAmount,
          transactionId: transactionId.trim(),
          notes: payerNote.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit payment.");
      }

      setSubmittedSuccess(true);
      await loadPaymentStatus();
    } catch (err: any) {
      setFeedbackMessage({
        type: "error",
        text: err.message || "An error occurred while submitting your transaction.",
      });
    } finally {
      setIsProcessingUpgrade(false);
    }
  };

  const activeTier = userSubscription?.tier || "gold";
  const pendingRequest = userPaymentRequests.find((r) => r.status === "pending");

  const getTierPrice = (tier: SubscriptionTier) => {
    const p = SUBSCRIPTION_PLANS[tier];
    return billingCycle === "annual" ? p.annualPriceMonthly : p.monthlyPriceIntro;
  };

  return (
    <div style={{ minHeight: "100vh" }}>
      {/* 1. STORE HEADER + UNIFIED BILLING FILTER TOOLBAR */}
      <section
        className="am-section-glow"
        style={{
          paddingTop: "68px",
          paddingBottom: "56px",
          borderBottom: "1px solid var(--border-subtle)",
        }}
      >
        <div className="container-wide">
          {pendingRequest && (
            <div
              className="alert alert-info"
              style={{
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                marginBottom: "28px",
              }}
            >
              <div>
                <div style={{ fontWeight: 800, color: "var(--accent-primary)", fontSize: "0.95rem" }}>
                  Payment Verification Pending ({SUBSCRIPTION_PLANS[pendingRequest.tier as SubscriptionTier]?.name || pendingRequest.tier})
                </div>
                <div style={{ fontSize: "0.84rem", color: "var(--text-secondary)" }}>
                  Transaction ID:{" "}
                  <strong className="font-mono" style={{ color: "var(--text-display)" }}>
                    #{pendingRequest.transactionId}
                  </strong>{" "}
                  &bull; Amount: ₹{pendingRequest.amount} &bull; Admin turnaround: within 6 hours.
                </div>
              </div>
              <Badge variant="accent" dot>
                Under Review
              </Badge>
            </div>
          )}

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "flex-end",
              justifyContent: "space-between",
              gap: "24px",
              marginBottom: "36px",
            }}
          >
            <div style={{ maxWidth: "680px" }}>
              <div className="am-eyebrow" style={{ marginBottom: "14px" }}>
                <span className="am-pulse-dot" />
                <span style={{ color: "var(--accent-primary)" }}>Pricing</span>
                <span style={{ color: "var(--text-dim)" }}>/</span>
                <span>3 plans + ₹99 beta pass</span>
              </div>
              <h1 className="display-title" style={{ marginBottom: "14px" }}>
                Choose your <span style={{ color: "var(--accent-primary)" }}>level.</span>
              </h1>
              <p className="lead" style={{ margin: 0 }}>
                Clear monthly quotas across goals, friends, WhatsApp check-ins, and Hindi AI calling — with zero hidden surcharges.
              </p>
            </div>

            {!loading && (
              <Link
                href="/beta"
                className="am-card-glass"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "12px",
                  padding: "12px 18px",
                  borderRadius: "9999px",
                  textDecoration: "none",
                }}
              >
                <Badge variant="urgent">Beta Pass</Badge>
                <span style={{ fontWeight: 700, fontSize: "0.88rem", color: "var(--text-display)" }}>
                  Try 20 Days Platinum for ₹99 &rarr;
                </span>
              </Link>
            )}
          </div>

          {/* Kaze-Inspired Pill Filter Toolbar */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "14px",
              padding: "10px 14px",
              borderRadius: "9999px",
              backgroundColor: "var(--glass-1)",
              border: "1px solid var(--border-subtle)",
            }}
          >
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
              <button
                type="button"
                onClick={() => setBillingCycle("monthly")}
                className={`tabs-nav-btn ${billingCycle === "monthly" ? "active" : ""}`}
              >
                Monthly Billing
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle("annual")}
                className={`tabs-nav-btn ${billingCycle === "annual" ? "active" : ""}`}
                style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}
              >
                <span>Annual Billing</span>
                <span
                  className="am-badge am-badge-accent"
                  style={{ padding: "2px 8px", fontSize: "0.68rem" }}
                >
                  Save ~20%
                </span>
              </button>
            </div>

            <span style={{ fontSize: "0.82rem", color: "var(--text-muted)", paddingRight: "10px" }}>
              Billed in INR &bull; Cancel or switch tier anytime
            </span>
          </div>

          {!loading && !isAuthenticated && (
            <div
              className="alert alert-info"
              style={{
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                marginTop: "20px",
              }}
            >
              <div>
                <strong style={{ color: "var(--accent-primary)" }}>Account required for checkout:</strong>{" "}
                <span style={{ color: "var(--text-secondary)" }}>
                  Browse plan specs below freely. Sign in or create an account before subscribing or unlocking UPI payment.
                </span>
              </div>
              <ButtonLink href="/login?next=/pricing" variant="primary" size="sm" arrowBadge>
                Sign In to Subscribe
              </ButtonLink>
            </div>
          )}
        </div>
      </section>

      {/* 2. STORE-STYLE 3-COLUMN PRICING GRID */}
      <section style={{ padding: "64px 0 88px", borderBottom: "1px solid var(--border-subtle)" }}>
        <div className="container-wide">
          <div className="grid-3" style={{ alignItems: "stretch" }}>
            <PricingCard
              kicker="Essential Productivity"
              name={SUBSCRIPTION_PLANS.gold.name}
              tagline={SUBSCRIPTION_PLANS.gold.tagline}
              priceDisplay={`₹${getTierPrice("gold")}`}
              pricePeriod={billingCycle === "annual" ? "/mo billed annually" : "/month"}
              chips={[
                `${SUBSCRIPTION_PLANS.gold.maxGoals} Goal`,
                `${SUBSCRIPTION_PLANS.gold.maxFriends} Friends`,
                "In-App Check-ins",
              ]}
              features={SUBSCRIPTION_PLANS.gold.keyHighlights}
              ctaLabel={
                !loading && !isAuthenticated
                  ? `Sign In for ${SUBSCRIPTION_PLANS.gold.name}`
                  : `Choose ${SUBSCRIPTION_PLANS.gold.name}`
              }
              isCurrentPlan={isAuthenticated && activeTier === "gold"}
              onSelect={() => handleSelectPlan("gold")}
            />

            <PricingCard
              kicker="Smart Accountability"
              name={SUBSCRIPTION_PLANS.platinum.name}
              tagline={SUBSCRIPTION_PLANS.platinum.tagline}
              priceDisplay={`₹${getTierPrice("platinum")}`}
              pricePeriod={billingCycle === "annual" ? "/mo billed annually" : "/month"}
              statusLabel="Popular"
              featured={true}
              chips={[
                `${SUBSCRIPTION_PLANS.platinum.maxGoals} Goals`,
                `${SUBSCRIPTION_PLANS.platinum.maxFriends} Friends`,
                `${SUBSCRIPTION_PLANS.platinum.aiCallsPerMonth} AI Calls`,
                "WhatsApp",
              ]}
              features={SUBSCRIPTION_PLANS.platinum.keyHighlights}
              ctaLabel={
                !loading && !isAuthenticated
                  ? `Sign In for ${SUBSCRIPTION_PLANS.platinum.name}`
                  : `Choose ${SUBSCRIPTION_PLANS.platinum.name}`
              }
              isCurrentPlan={isAuthenticated && activeTier === "platinum"}
              onSelect={() => handleSelectPlan("platinum")}
            />

            <PricingCard
              kicker="Complete AI Power"
              name={SUBSCRIPTION_PLANS.diamond.name}
              tagline={SUBSCRIPTION_PLANS.diamond.tagline}
              priceDisplay={`₹${getTierPrice("diamond")}`}
              pricePeriod={billingCycle === "annual" ? "/mo billed annually" : "/month"}
              statusLabel="Maximum Quotas"
              chips={[
                `${SUBSCRIPTION_PLANS.diamond.maxGoals} Goals`,
                `${SUBSCRIPTION_PLANS.diamond.maxFriends} Friends`,
                `${SUBSCRIPTION_PLANS.diamond.aiCallsPerMonth} AI Calls`,
                "Full Calendar",
              ]}
              features={SUBSCRIPTION_PLANS.diamond.keyHighlights}
              ctaLabel={
                !loading && !isAuthenticated
                  ? `Sign In for ${SUBSCRIPTION_PLANS.diamond.name}`
                  : `Choose ${SUBSCRIPTION_PLANS.diamond.name}`
              }
              isCurrentPlan={isAuthenticated && activeTier === "diamond"}
              onSelect={() => handleSelectPlan("diamond")}
            />
          </div>
        </div>
      </section>

      {/* 3. THREE LEVELS PHILOSOPHY */}
      <section style={{ padding: "80px 0", backgroundColor: "var(--bg-secondary)", borderBottom: "1px solid var(--border-subtle)" }}>
        <div className="container-wide">
          <SectionHeader
            eyebrow="Core Philosophy"
            titlePrimary="Three levels of"
            titleHighlight="accountability."
            description="Select the exact structure that matches your workload and preferred level of reminders."
          />

          <div className="grid-3">
            {THREE_LEVELS_PHILOSOPHY.map((lvl) => (
              <Card
                key={lvl.tier}
                variant={lvl.tier === "platinum" ? "featured" : "interactive"}
                padding="28px"
                style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}
              >
                <div>
                  <div className="am-pillar-rule" />
                  <div
                    style={{
                      fontSize: "0.78rem",
                      fontWeight: 700,
                      letterSpacing: "0.06em",
                      textTransform: "uppercase",
                      color:
                        lvl.tier === "platinum"
                          ? "var(--accent-primary)"
                          : lvl.tier === "diamond"
                          ? "var(--tier-diamond)"
                          : "var(--text-secondary)",
                      marginBottom: "6px",
                    }}
                  >
                    {lvl.title}
                  </div>
                  <h3 style={{ fontSize: "1.35rem", marginBottom: "12px", color: "var(--text-display)" }}>
                    {lvl.subtitle}
                  </h3>
                  <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", margin: 0 }}>
                    {lvl.desc}
                  </p>
                </div>
                <div style={{ marginTop: "24px" }}>
                  <Button
                    variant={lvl.tier === "platinum" ? "accent" : "glass"}
                    size="sm"
                    fullWidth
                    onClick={() => handleSelectPlan(lvl.tier)}
                  >
                    {!loading && !isAuthenticated ? `Sign In for ${lvl.title}` : `Select ${lvl.title}`} &rarr;
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 4. SIDE-BY-SIDE PLAN COMPARISON TABLE */}
      <section style={{ padding: "80px 0", borderBottom: "1px solid var(--border-subtle)" }}>
        <div className="container-wide">
          <SectionHeader
            eyebrow="Comparison"
            titlePrimary="Side-by-side"
            titleHighlight="specification matrix."
            description="Review quotas, check-in channels, and AI calling capabilities across Gold, Platinum, and Diamond."
          />

          <div
            className="am-card"
            style={{
              padding: 0,
              overflowX: "auto",
            }}
          >
            <table
              style={{
                width: "100%",
                minWidth: "640px",
                borderCollapse: "collapse",
                textAlign: "left",
                fontSize: "0.92rem",
              }}
            >
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border-subtle)", backgroundColor: "var(--bg-secondary)" }}>
                  <th style={{ padding: "18px 24px", color: "var(--text-secondary)", fontWeight: 600, width: "36%" }}>
                    Features &amp; Allowances
                  </th>
                  <th style={{ padding: "18px 20px", fontWeight: 800, color: "var(--tier-gold)", textAlign: "center", width: "21%" }}>
                    <div>GOLD</div>
                    <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 500, marginTop: "2px" }}>
                      Essential
                    </div>
                  </th>
                  <th
                    style={{
                      padding: "18px 20px",
                      fontWeight: 800,
                      color: "var(--accent-primary)",
                      textAlign: "center",
                      backgroundColor: "var(--accent-muted)",
                      width: "22%",
                    }}
                  >
                    <div>PLATINUM</div>
                    <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", fontWeight: 500, marginTop: "2px" }}>
                      Most Popular
                    </div>
                  </th>
                  <th style={{ padding: "18px 20px", fontWeight: 800, color: "var(--tier-diamond)", textAlign: "center", width: "21%" }}>
                    <div>DIAMOND</div>
                    <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 500, marginTop: "2px" }}>
                      Complete
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON_TABLE_ROWS.map((row, idx) => (
                  <tr
                    key={row.feature}
                    style={{
                      borderBottom: idx === COMPARISON_TABLE_ROWS.length - 1 ? "none" : "1px solid var(--border-subtle)",
                      backgroundColor: idx % 2 === 0 ? "transparent" : "var(--glass-1)",
                    }}
                  >
                    <td
                      style={{
                        padding: "14px 24px",
                        fontWeight: row.highlight ? 700 : 500,
                        color: row.highlight ? "var(--text-display)" : "var(--text-secondary)",
                      }}
                    >
                      {row.feature}
                    </td>
                    <td style={{ padding: "14px 20px", textAlign: "center" }}>
                      {renderCellContent(row.gold)}
                    </td>
                    <td
                      style={{
                        padding: "14px 20px",
                        textAlign: "center",
                        backgroundColor: "var(--accent-muted)",
                      }}
                    >
                      {renderCellContent(row.platinum)}
                    </td>
                    <td style={{ padding: "14px 20px", textAlign: "center" }}>
                      {renderCellContent(row.diamond)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 5. IN-DEPTH TIER SPECIFICATIONS */}
      <section style={{ padding: "80px 0", borderBottom: "1px solid var(--border-subtle)" }}>
        <div className="container-wide">
          <SectionHeader
            eyebrow="Deep Dive"
            titlePrimary="Everything inside"
            titleHighlight="each tier."
          />
          <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
            <PlanDeepDiveSection plan={SUBSCRIPTION_PLANS.gold} />
            <PlanDeepDiveSection plan={SUBSCRIPTION_PLANS.platinum} />
            <PlanDeepDiveSection plan={SUBSCRIPTION_PLANS.diamond} />
          </div>
        </div>
      </section>

      {/* 6. TRANSPARENT TERMS FOOTER STRIP */}
      <section style={{ padding: "56px 0", backgroundColor: "var(--bg-secondary)" }}>
        <div className="container-narrow" style={{ textAlign: "center" }}>
          <h3 style={{ fontSize: "1.25rem", marginBottom: "10px" }}>
            Consumer Protections &amp; Transparent Billing
          </h3>
          <p style={{ fontSize: "0.88rem", color: "var(--text-secondary)", maxWidth: "660px", margin: "0 auto 20px" }}>
            WhatsApp check-ins and AI voice calls activate only after explicit opt-in inside your settings. All plans bill transparently in INR with manual UPI verification and zero hidden charges.
          </p>
          <div style={{ display: "flex", justifyContent: "center", gap: "18px", fontSize: "0.85rem", flexWrap: "wrap" }}>
            <Link href="/faq" style={{ color: "var(--accent-primary)", textDecoration: "none", fontWeight: 600 }}>
              Pricing FAQ &rarr;
            </Link>
            <Link href="/refund-policy" style={{ color: "var(--accent-primary)", textDecoration: "none", fontWeight: 600 }}>
              Refund Policy &rarr;
            </Link>
            <Link href="/terms" style={{ color: "var(--text-secondary)", textDecoration: "none" }}>
              Terms &amp; Conditions
            </Link>
            <Link href="/privacy-policy" style={{ color: "var(--text-secondary)", textDecoration: "none" }}>
              Privacy Policy
            </Link>
          </div>
        </div>
      </section>

      {/* 7. UPI PAYMENT & ACTIVATION MODAL (STRICTLY AUTHENTICATED USERS ONLY) */}
      <Modal
        isOpen={Boolean(isAuthenticated && selectedPlanModal && planConfig)}
        onClose={() => setSelectedPlanModal(null)}
        title={submittedSuccess ? "Payment Under Review" : `Subscribe to ${planConfig?.name || ""} (₹${payableAmount})`}
        subtitle={
          submittedSuccess
            ? "Admin verification completes within 6 hours."
            : "Scan the UPI QR code with any app, then submit your 12-digit UTR number."
        }
      >
        {isAuthenticated &&
          planConfig &&
          (submittedSuccess ? (
            <div>
              <div className="am-card-glass" style={{ padding: "18px", marginBottom: "20px", fontSize: "0.88rem" }}>
                <div className="flex-between" style={{ marginBottom: "8px" }}>
                  <span style={{ color: "var(--text-muted)" }}>Plan Requested:</span>
                  <strong style={{ color: "var(--accent-primary)" }}>{planConfig.name}</strong>
                </div>
                <div className="flex-between" style={{ marginBottom: "8px" }}>
                  <span style={{ color: "var(--text-muted)" }}>Amount Submitted:</span>
                  <strong style={{ color: "var(--text-display)" }}>₹{payableAmount} INR</strong>
                </div>
                <div className="flex-between" style={{ marginBottom: "8px" }}>
                  <span style={{ color: "var(--text-muted)" }}>UTR Reference:</span>
                  <strong className="font-mono" style={{ color: "var(--text-display)" }}>#{transactionId}</strong>
                </div>
                <div className="flex-between">
                  <span style={{ color: "var(--text-muted)" }}>Turnaround SLA:</span>
                  <span style={{ color: "var(--success)", fontWeight: 700 }}>Within 6 hours</span>
                </div>
              </div>

              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                <ButtonLink href="/dashboard" variant="primary" fullWidth>
                  Open Dashboard
                </ButtonLink>
                <Button variant="glass" fullWidth onClick={() => setSelectedPlanModal(null)}>
                  Close
                </Button>
              </div>
            </div>
          ) : !modalGatewayReady ? (
            <PaymentGatewayLoader
              compact
              planName={planConfig.name}
              amount={payableAmount}
              onComplete={() => setModalGatewayReady(true)}
            />
          ) : (
            <div>
              <div
                className="am-card-glass"
                style={{
                  padding: "20px",
                  textAlign: "center",
                  marginBottom: "18px",
                }}
              >
                <div
                  style={{
                    display: "inline-block",
                    backgroundColor: "var(--qr-paper)",
                    padding: "10px",
                    borderRadius: "16px",
                    marginBottom: "12px",
                  }}
                >
                  <img
                    src="/payments/auramind-upi-qr.jpg"
                    alt="AuraMind Google Pay UPI QR Code"
                    style={{
                      width: "180px",
                      height: "180px",
                      display: "block",
                      borderRadius: "8px",
                      objectFit: "contain",
                    }}
                  />
                </div>
                <div style={{ fontSize: "1.35rem", fontWeight: 800, color: "var(--accent-primary)" }}>
                  ₹{payableAmount}{" "}
                  <span style={{ fontSize: "0.82rem", color: "var(--text-muted)", fontWeight: 500 }}>
                    ({billingCycle === "annual" ? "Annual" : "1 Month"})
                  </span>
                </div>
                <div style={{ display: "flex", justifyContent: "center", gap: "6px", flexWrap: "wrap", marginTop: "10px" }}>
                  {["Google Pay", "PhonePe", "Paytm", "BHIM UPI"].map((app) => (
                    <Badge key={app} variant="glass" style={{ fontSize: "0.7rem" }}>
                      {app}
                    </Badge>
                  ))}
                </div>
              </div>

              <form onSubmit={handlePaySubmit} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                <div>
                  <label className="form-label" htmlFor="modalUtr">
                    UPI Transaction ID / UTR Number <span style={{ color: "var(--accent-primary)" }}>*</span>
                  </label>
                  <input
                    id="modalUtr"
                    type="text"
                    required
                    placeholder="e.g. 431289456721 (12-digit UTR)"
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                    className="am-input font-mono"
                  />
                </div>

                <div>
                  <label className="form-label" htmlFor="modalPayer">
                    Payer Name or Phone (Optional)
                  </label>
                  <input
                    id="modalPayer"
                    type="text"
                    placeholder="e.g. Ridham / 9876543210"
                    value={payerNote}
                    onChange={(e) => setPayerNote(e.target.value)}
                    className="am-input"
                  />
                </div>

                <div className="alert alert-info" style={{ margin: 0 }}>
                  <IconShield size={16} />
                  <span>
                    Admin verifies bank credit within <strong>6 hours</strong> before activating plan access.
                  </span>
                </div>

                {feedbackMessage && (
                  <div className={`alert ${feedbackMessage.type === "success" ? "alert-success" : "alert-error"}`} style={{ margin: 0 }}>
                    {feedbackMessage.text}
                  </div>
                )}

                <div style={{ display: "flex", gap: "10px", marginTop: "4px", flexWrap: "wrap" }}>
                  <Button type="submit" variant="primary" fullWidth arrowBadge disabled={isProcessingUpgrade}>
                    {isProcessingUpgrade ? "Submitting..." : "Submit Transaction ID"}
                  </Button>
                </div>

                <div style={{ textAlign: "center" }}>
                  <Link
                    href={`/checkout?plan=${planConfig.id}&cycle=${billingCycle}`}
                    style={{ fontSize: "0.82rem", color: "var(--accent-primary)", textDecoration: "none", fontWeight: 600 }}
                  >
                    Open Full Dedicated Checkout Page &rarr;
                  </Link>
                </div>
              </form>
            </div>
          ))}
      </Modal>
    </div>
  );
}

function PlanDeepDiveSection({ plan }: { plan: any }) {
  return (
    <Card variant="panel" padding="32px">
      <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "20px", flexWrap: "wrap" }}>
        <Badge variant="accent">{plan.name.toUpperCase()}</Badge>
        <h3 style={{ fontSize: "1.35rem", margin: 0, color: "var(--text-display)" }}>
          {plan.tagline} &bull; ₹{plan.monthlyPriceIntro}/mo
        </h3>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: "16px",
        }}
      >
        {plan.sections.map((section: any, idx: number) => (
          <div
            key={idx}
            style={{
              backgroundColor: "var(--glass-1)",
              padding: "20px",
              borderRadius: "16px",
              border: "1px solid var(--border-subtle)",
            }}
          >
            <h4 style={{ fontSize: "0.95rem", margin: "0 0 12px", color: "var(--text-display)" }}>
              {section.title}
            </h4>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "8px" }}>
              {section.items.map((item: string, itemIdx: number) => {
                const isNotice = item.startsWith("Important:");
                return (
                  <li
                    key={itemIdx}
                    style={{
                      fontSize: "0.84rem",
                      color: isNotice ? "var(--warning)" : "var(--text-secondary)",
                      lineHeight: 1.5,
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "8px",
                    }}
                  >
                    <span style={{ color: isNotice ? "var(--warning)" : "var(--accent-primary)", flexShrink: 0, marginTop: "2px" }}>
                      <IconCheck size={13} />
                    </span>
                    <span>{item}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </Card>
  );
}

function renderCellContent(value: any) {
  if (value === true) {
    return (
      <span style={{ color: "var(--success)", display: "inline-flex", justifyContent: "center" }}>
        <IconCheck size={16} />
      </span>
    );
  }
  if (value === false) {
    return <span style={{ color: "var(--text-muted)", fontWeight: 600 }}>&mdash;</span>;
  }
  return <span style={{ fontWeight: 700, color: "var(--text-display)" }}>{value}</span>;
}

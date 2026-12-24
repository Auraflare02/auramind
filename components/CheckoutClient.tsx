"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { SUBSCRIPTION_PLANS } from "@/lib/subscription/config";
import { SubscriptionTier, BillingCycle } from "@/lib/subscription/types";
import { Badge, Button, ButtonLink, Card, IconShield } from "@/components/ui";
import PaymentGatewayLoader from "@/components/payments/PaymentGatewayLoader";

export default function CheckoutClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const planParam = searchParams.get("plan") as SubscriptionTier | null;
  const cycleParam = searchParams.get("cycle") as BillingCycle | null;

  const [selectedTier, setSelectedTier] = useState<SubscriptionTier>(
    planParam && ["gold", "platinum", "diamond"].includes(planParam) ? planParam : "platinum"
  );
  const [billingCycle, setBillingCycle] = useState<BillingCycle>(
    cycleParam === "annual" ? "annual" : "monthly"
  );

  const [transactionId, setTransactionId] = useState("");
  const [senderNotes, setSenderNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [userProfile, setUserProfile] = useState<{ id?: string; email?: string; full_name?: string } | null>(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [gatewayReady, setGatewayReady] = useState(false);

  const initialPlan = planParam && ["gold", "platinum", "diamond"].includes(planParam) ? planParam : "platinum";
  const initialCycle = cycleParam === "annual" ? "annual" : "monthly";
  const checkoutNextPath = `/checkout?plan=${encodeURIComponent(initialPlan)}&cycle=${encodeURIComponent(initialCycle)}`;

  useEffect(() => {
    async function loadUser() {
      try {
        const res = await fetch("/api/auth/user", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (data?.authenticated && data?.user) {
            setUserProfile({
              id: data.user.id,
              email: data.user.email,
              full_name:
                data.profile?.full_name ||
                data.user.user_metadata?.full_name ||
                data.user.user_metadata?.name,
            });
            return;
          }
        }
        router.replace(`/login?next=${encodeURIComponent(checkoutNextPath)}`);
      } catch {
        router.replace(`/login?next=${encodeURIComponent(checkoutNextPath)}`);
      } finally {
        setIsLoadingAuth(false);
      }
    }
    loadUser();
  }, [checkoutNextPath, router]);

  const plan = SUBSCRIPTION_PLANS[selectedTier] || SUBSCRIPTION_PLANS.platinum;

  const payableAmount =
    billingCycle === "annual" ? plan.annualPriceMonthly * 12 : plan.monthlyPriceRegular;

  const monthlyEquivalent =
    billingCycle === "annual" ? plan.annualPriceMonthly : plan.monthlyPriceRegular;

  const handleSubmitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");

    const cleanTx = transactionId.trim();
    if (!cleanTx || cleanTx.length < 6) {
      setSubmitError("Please enter your complete 12-digit UPI Transaction ID / UTR reference number.");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch("/api/payments/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tier: selectedTier,
          billingCycle,
          amount: payableAmount,
          transactionId: cleanTx,
          notes: senderNotes.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to submit payment proof.");

      const reqId = data.request?.id || `pay_${Date.now()}`;
      router.push(
        `/payment/pending?id=${encodeURIComponent(reqId)}&tier=${encodeURIComponent(selectedTier)}&amount=${encodeURIComponent(payableAmount)}&tx=${encodeURIComponent(cleanTx)}`
      );
    } catch (error: unknown) {
      const msg =
        error instanceof Error
          ? error.message
          : "An unexpected error occurred. Please try again or email ridhx02@gmail.com.";
      setSubmitError(msg);
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", paddingTop: "48px", paddingBottom: "96px" }}>
      <div className="container-wide">
        <div style={{ marginBottom: "32px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.84rem", color: "var(--text-muted)", marginBottom: "14px" }}>
            <Link href="/" style={{ color: "var(--text-secondary)", textDecoration: "none" }}>Home</Link>
            <span>/</span>
            <Link href="/pricing" style={{ color: "var(--text-secondary)", textDecoration: "none" }}>Pricing</Link>
            <span>/</span>
            <span style={{ color: "var(--accent-primary)", fontWeight: 600 }}>Checkout</span>
          </div>

          <div className="flex-between" style={{ flexWrap: "wrap", gap: "18px" }}>
            <div>
              <h1 className="display-title" style={{ fontSize: "clamp(2rem, 4vw, 3.2rem)", marginBottom: "8px" }}>
                Secure subscription <span style={{ color: "var(--accent-primary)" }}>checkout.</span>
              </h1>
              <p style={{ margin: 0, maxWidth: "600px" }}>
                Activate your Gold, Platinum, or Diamond plan with verified UPI transfer and instant dashboard sync once approved.
              </p>
            </div>

            <div className="tabs-nav">
              <button
                type="button"
                onClick={() => setBillingCycle("monthly")}
                className={`tabs-nav-btn ${billingCycle === "monthly" ? "active" : ""}`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle("annual")}
                className={`tabs-nav-btn ${billingCycle === "annual" ? "active" : ""}`}
              >
                Annual (Save ~20%)
              </button>
            </div>
          </div>
        </div>

        {isLoadingAuth ? (
          <Card variant="panel" padding="48px 32px" style={{ textAlign: "center", maxWidth: "560px", margin: "24px auto" }}>
            <Badge variant="accent" dot>Verifying Session</Badge>
            <h2 style={{ fontSize: "1.45rem", marginTop: "16px", marginBottom: "8px" }}>
              Checking your AuraMind account...
            </h2>
            <p style={{ margin: 0, color: "var(--text-muted)" }}>
              Payment details unlock only for verified signed-in accounts.
            </p>
          </Card>
        ) : !userProfile ? (
          <Card variant="featured" padding="48px 32px" style={{ textAlign: "center", maxWidth: "580px", margin: "24px auto" }}>
            <Badge variant="urgent" dot>Authentication Required</Badge>
            <h2 style={{ fontSize: "1.65rem", marginTop: "16px", marginBottom: "10px" }}>
              Sign in to continue to checkout
            </h2>
            <p style={{ margin: "0 auto 24px", maxWidth: "460px", color: "var(--text-secondary)" }}>
              To protect your subscription, UPI payment QR codes and UTR proof submission are available only after signing in.
            </p>
            <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
              <ButtonLink href={`/login?next=${encodeURIComponent(checkoutNextPath)}`} variant="primary" size="lg" arrowBadge>
                Sign In to Continue
              </ButtonLink>
              <ButtonLink href={`/signup?next=${encodeURIComponent(checkoutNextPath)}`} variant="glass" size="lg">
                Create Account
              </ButtonLink>
            </div>
          </Card>
        ) : !gatewayReady ? (
          <PaymentGatewayLoader
            planName={plan.name}
            amount={payableAmount}
            onComplete={() => setGatewayReady(true)}
          />
        ) : (
        <div className="am-split-12">
          {/* Left Column */}
          <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
            <Card variant="panel" padding="28px">
              <div className="text-xs text-muted" style={{ textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, marginBottom: "14px" }}>
                Step 1: Choose Your Plan
              </div>

              <div className="grid-3" style={{ gap: "12px" }}>
                {(["gold", "platinum", "diamond"] as SubscriptionTier[]).map((t) => {
                  const p = SUBSCRIPTION_PLANS[t];
                  const isSelected = selectedTier === t;
                  const price = billingCycle === "annual" ? p.annualPriceMonthly : p.monthlyPriceRegular;
                  return (
                    <button
                      type="button"
                      key={t}
                      onClick={() => setSelectedTier(t)}
                      style={{
                        textAlign: "left",
                        padding: "18px",
                        borderRadius: "16px",
                        backgroundColor: isSelected ? "var(--accent-muted)" : "var(--glass-1)",
                        border: isSelected ? "1px solid var(--border-accent)" : "1px solid var(--border-subtle)",
                        cursor: "pointer",
                        transition: "all var(--transition-fast)",
                      }}
                    >
                      <div className="flex-between" style={{ marginBottom: "8px" }}>
                        <span style={{ fontWeight: 800, fontSize: "0.98rem", color: "var(--text-display)" }}>
                          {p.name}
                        </span>
                        {p.popular && <Badge variant="accent">Popular</Badge>}
                      </div>
                      <div className="font-display" style={{ fontSize: "1.5rem", fontWeight: 800, color: isSelected ? "var(--accent-primary)" : "var(--text-display)" }}>
                        ₹{price}
                        <span style={{ fontSize: "0.75rem", fontWeight: 500, color: "var(--text-muted)" }}>/mo</span>
                      </div>
                      <div style={{ fontSize: "0.76rem", color: "var(--text-secondary)", marginTop: "6px" }}>
                        {t === "gold" && "1 Goal • 5 Friends • App Alerts"}
                        {t === "platinum" && "3 Goals • 15 Friends • WhatsApp • 15 Calls"}
                        {t === "diamond" && "25 Goals • 50 Friends • WhatsApp • 25 Calls"}
                      </div>
                    </button>
                  );
                })}
              </div>
            </Card>

            <Card variant="panel" padding="28px">
              <div className="text-xs text-muted" style={{ textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, marginBottom: "14px" }}>
                Step 2: Scan &amp; Pay via UPI
              </div>

              <div className="am-card-glass" style={{ padding: "24px", textAlign: "center", marginBottom: "22px" }}>
                <div style={{ display: "inline-block", backgroundColor: "var(--qr-paper)", padding: "14px", borderRadius: "16px", marginBottom: "14px" }}>
                  <img
                    src="/payments/auramind-upi-qr.jpg"
                    alt="AuraMind Google Pay UPI QR Code"
                    style={{ width: "210px", height: "210px", objectFit: "contain", display: "block" }}
                  />
                </div>
                <div className="text-xs text-muted" style={{ textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 700 }}>
                  Exact Payable Amount
                </div>
                <div className="font-display" style={{ fontSize: "2.3rem", fontWeight: 800, color: "var(--accent-primary)", margin: "4px 0" }}>
                  ₹{payableAmount}
                </div>
                <div style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>
                  Google Pay, PhonePe, Paytm, BHIM, or any Indian bank UPI app
                </div>
              </div>

              <form onSubmit={handleSubmitPayment}>
                <div className="form-group">
                  <label htmlFor="txId" className="form-label">
                    12-Digit UPI Transaction ID / UTR <span style={{ color: "var(--accent-primary)" }}>*</span>
                  </label>
                  <input
                    id="txId"
                    type="text"
                    required
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value.replace(/[^a-zA-Z0-9]/g, ""))}
                    placeholder="e.g. 431289047123"
                    className="am-input font-mono"
                    maxLength={32}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="notes" className="form-label">
                    Optional Sender Name or UPI Note
                  </label>
                  <input
                    id="notes"
                    type="text"
                    value={senderNotes}
                    onChange={(e) => setSenderNotes(e.target.value)}
                    placeholder="e.g. Paid via HDFC UPI"
                    className="am-input"
                  />
                </div>

                {submitError && <div className="alert alert-error">{submitError}</div>}

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  fullWidth
                  arrowBadge
                  disabled={isSubmitting || !transactionId.trim()}
                >
                  {isSubmitting ? "Submitting Payment Proof..." : `Submit Proof & Activate ${plan.name}`}
                </Button>

                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", marginTop: "14px", fontSize: "0.78rem", color: "var(--text-muted)", flexWrap: "wrap" }}>
                  <IconShield size={13} />
                  <span>6-Hour Activation Guarantee</span>
                  <span>&bull;</span>
                  <Link href="/refund-policy" style={{ color: "var(--text-secondary)", textDecoration: "underline" }}>
                    Refund Policy
                  </Link>
                </div>
              </form>
            </Card>
          </div>

          {/* Right Sticky Order Summary */}
          <div className="am-sticky-col" style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <Card variant="featured" padding="28px">
              <h2 style={{ fontSize: "1.2rem", marginBottom: "18px" }}>Order Summary</h2>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: "16px", borderBottom: "1px solid var(--border-subtle)", marginBottom: "16px" }}>
                <div>
                  <div style={{ fontWeight: 800, color: "var(--text-display)" }}>{plan.name}</div>
                  <div className="text-xs text-muted">
                    {billingCycle === "annual" ? "12-Month Commitment" : "1-Month Access"}
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontWeight: 800, fontSize: "1.15rem", color: "var(--text-display)" }}>₹{payableAmount}</div>
                  {billingCycle === "annual" && (
                    <div className="text-xs text-success">₹{monthlyEquivalent}/mo equivalent</div>
                  )}
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "0.86rem", color: "var(--text-secondary)", marginBottom: "16px" }}>
                <div className="flex-between">
                  <span>Subtotal</span>
                  <span>₹{payableAmount}</span>
                </div>
                <div className="flex-between">
                  <span>Platform Fee</span>
                  <span className="text-success">₹0</span>
                </div>
              </div>

              <div className="flex-between" style={{ paddingTop: "14px", borderTop: "1px solid var(--border-subtle)", marginBottom: "20px" }}>
                <span style={{ fontWeight: 700, color: "var(--text-display)" }}>Total Payable</span>
                <span className="font-display" style={{ fontWeight: 800, fontSize: "1.6rem", color: "var(--accent-primary)" }}>
                  ₹{payableAmount}
                </span>
              </div>

              <div className="am-card-glass" style={{ padding: "16px" }}>
                <div className="text-xs text-muted" style={{ textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, marginBottom: "10px" }}>
                  Included Quotas
                </div>
                <ul style={{ paddingLeft: "18px", margin: 0, display: "flex", flexDirection: "column", gap: "6px", fontSize: "0.82rem", color: "var(--text-secondary)" }}>
                  <li>Up to {plan.maxGoals} active goal{plan.maxGoals > 1 ? "s" : ""}</li>
                  <li>Up to {plan.maxFriends} accountability friends</li>
                  <li>{plan.whatsAppCheckins ? "Hourly WhatsApp check-ins" : "In-app check-ins only"}</li>
                  <li>{plan.aiCallsPerMonth > 0 ? `${plan.aiCallsPerMonth} AI voice calls/month` : "No AI voice calling"}</li>
                  <li>{plan.googleCalendar === "full" ? "Full 2-way Google Calendar sync" : plan.googleCalendar === "basic" ? "Basic Google Calendar sync" : "No Google Calendar sync"}</li>
                </ul>
              </div>
            </Card>
          </div>
        </div>
        )}
      </div>
    </div>
  );
}

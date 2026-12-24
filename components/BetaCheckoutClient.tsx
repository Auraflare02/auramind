"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuraMindLogo } from "@/components/AuraMindBrand";
import { Badge, Button, ButtonLink, Card, IconCheck, IconShield } from "@/components/ui";
import PaymentGatewayLoader from "@/components/payments/PaymentGatewayLoader";

export default function BetaCheckoutClient() {
  const router = useRouter();

  const [transactionId, setTransactionId] = useState("");
  const [senderNotes, setSenderNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [userProfile, setUserProfile] = useState<{ id?: string; email?: string; full_name?: string } | null>(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [gatewayReady, setGatewayReady] = useState(false);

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
        router.replace(`/login?next=${encodeURIComponent("/beta/checkout")}`);
      } catch {
        router.replace(`/login?next=${encodeURIComponent("/beta/checkout")}`);
      } finally {
        setIsLoadingAuth(false);
      }
    }
    loadUser();
  }, [router]);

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
          tier: "platinum_beta",
          billingCycle: "monthly",
          amount: 99,
          transactionId: cleanTx,
          notes: senderNotes.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit beta reservation.");
      }

      const reqId = data.request?.id || `pay_${Date.now()}`;
      router.push(
        `/payment/pending?id=${encodeURIComponent(reqId)}&tier=platinum_beta&amount=99&tx=${encodeURIComponent(cleanTx)}`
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
    <div style={{ minHeight: "100vh", paddingBottom: "88px" }}>
      {/* Subpage Context Bar */}
      <div
        style={{
          borderBottom: "1px solid var(--border-subtle)",
          padding: "14px 0",
          backgroundColor: "var(--bg-secondary)",
        }}
      >
        <div className="container-wide" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <AuraMindLogo height={24} />
            <Badge variant="urgent">100-User Beta</Badge>
          </div>
          <Link href="/beta" style={{ color: "var(--text-secondary)", fontSize: "0.86rem", textDecoration: "none", fontWeight: 600 }}>
            &larr; Back to Beta Overview
          </Link>
        </div>
      </div>

      <div className="container-wide" style={{ paddingTop: "48px" }}>
        {/* Header */}
        <div style={{ maxWidth: "740px", marginBottom: "36px" }}>
          <div className="am-eyebrow" style={{ marginBottom: "12px" }}>
            <span className="am-pulse-dot" />
            <span style={{ color: "var(--accent-primary)" }}>Fast-Track Beta Pass</span>
            <span style={{ color: "var(--text-dim)" }}>/</span>
            <span>₹99 One-Time</span>
          </div>
          <h1 className="display-title" style={{ fontSize: "clamp(2rem, 4.5vw, 3.6rem)", marginBottom: "12px" }}>
            Get 20 days of Platinum <span style={{ color: "var(--accent-primary)" }}>for ₹99.</span>
          </h1>
          <p className="lead" style={{ margin: 0 }}>
            One-time UPI transfer for 20 days of AuraMind Platinum access: 3 concurrent goals, 15 friends, hourly WhatsApp check-ins, 20 AI voice calls (90s max), and Google Calendar sync.
          </p>
        </div>

        {/* Auth Check Gate */}
        {isLoadingAuth ? (
          <Card variant="panel" padding="48px 32px" style={{ textAlign: "center", maxWidth: "560px", margin: "24px auto" }}>
            <Badge variant="accent" dot>Verifying Session</Badge>
            <h2 style={{ fontSize: "1.45rem", marginTop: "16px", marginBottom: "8px" }}>
              Checking your AuraMind account...
            </h2>
            <p style={{ margin: 0, color: "var(--text-muted)" }}>
              Beta pass checkout requires an authenticated account.
            </p>
          </Card>
        ) : !userProfile ? (
          <Card variant="featured" padding="48px 32px" style={{ textAlign: "center", maxWidth: "580px", margin: "24px auto" }}>
            <Badge variant="urgent" dot>Authentication Required</Badge>
            <h2 style={{ fontSize: "1.65rem", marginTop: "16px", marginBottom: "10px" }}>
              Sign in to reserve your ₹99 Beta Pass
            </h2>
            <p style={{ margin: "0 auto 24px", maxWidth: "460px", color: "var(--text-secondary)" }}>
              Sign in or create an account first so your 20-day Platinum Beta membership links securely to your profile. UPI QR details unlock immediately after sign in.
            </p>
            <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
              <ButtonLink href="/login?next=%2Fbeta%2Fcheckout" variant="primary" size="lg" arrowBadge>
                Sign In to Continue
              </ButtonLink>
              <ButtonLink href="/signup?next=%2Fbeta%2Fcheckout" variant="glass" size="lg">
                Create Account
              </ButtonLink>
            </div>
          </Card>
        ) : !gatewayReady ? (
          <PaymentGatewayLoader
            planName="Platinum Beta Pass"
            amount={99}
            onComplete={() => setGatewayReady(true)}
          />
        ) : (
        <>
          <div className="alert alert-success" style={{ justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", marginBottom: "28px" }}>
            <span>
              Activating beta pass for{" "}
              <strong style={{ color: "var(--text-display)" }}>{userProfile.full_name || userProfile.email}</strong> ({userProfile.email})
            </span>
            <span className="font-mono text-xs text-muted">ID: {userProfile.id?.slice(0, 8)}</span>
          </div>

        {/* Kaze 12-Column Sticky Checkout Split */}
        <div className="am-split-12">
          {/* Left: Scan & Submit */}
          <Card variant="panel" padding="32px">
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "20px" }}>
              <Badge variant="accent">Step 1</Badge>
              <h2 style={{ fontSize: "1.25rem", margin: 0 }}>Scan &amp; Pay via UPI</h2>
            </div>

            <div
              className="am-card-glass"
              style={{
                padding: "24px",
                textAlign: "center",
                marginBottom: "28px",
              }}
            >
              <div
                style={{
                  display: "inline-block",
                  padding: "12px",
                  backgroundColor: "var(--qr-paper)",
                  borderRadius: "16px",
                  marginBottom: "14px",
                }}
              >
                <img
                  src="/payments/auramind-upi-qr.jpg"
                  alt="AuraMind UPI QR Code"
                  style={{ width: "200px", height: "200px", objectFit: "contain", display: "block" }}
                />
              </div>

              <div className="text-xs text-muted" style={{ textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700 }}>
                Exact Beta Fee
              </div>
              <div className="font-display" style={{ fontSize: "2.4rem", fontWeight: 800, color: "var(--accent-primary)", margin: "2px 0 6px" }}>
                ₹99
              </div>
              <div style={{ fontSize: "0.84rem", color: "var(--text-secondary)" }}>
                Scan with Google Pay, PhonePe, Paytm, BHIM, or any Indian UPI app
              </div>
            </div>

            <form onSubmit={handleSubmitPayment}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px" }}>
                <Badge variant="accent">Step 2</Badge>
                <h2 style={{ fontSize: "1.25rem", margin: 0 }}>Enter UPI Reference / UTR Number</h2>
              </div>

              {submitError && <div className="alert alert-error">{submitError}</div>}

              <div className="form-group">
                <label htmlFor="transactionId" className="form-label">
                  12-Digit UPI Transaction ID / UTR <span style={{ color: "var(--accent-primary)" }}>*</span>
                </label>
                <input
                  id="transactionId"
                  type="text"
                  required
                  placeholder="e.g. 431289012345"
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  className="am-input font-mono"
                />
                <div style={{ fontSize: "0.76rem", color: "var(--text-muted)", marginTop: "6px" }}>
                  Shown on your UPI payment confirmation screen as &ldquo;UPI Ref No.&rdquo; or &ldquo;UTR&rdquo;.
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="senderNotes" className="form-label">
                  Optional Sender Name or Note
                </label>
                <input
                  id="senderNotes"
                  type="text"
                  placeholder="e.g. Paid via HDFC GPay"
                  value={senderNotes}
                  onChange={(e) => setSenderNotes(e.target.value)}
                  className="am-input"
                />
              </div>

              <Button type="submit" variant="primary" size="lg" fullWidth arrowBadge disabled={isSubmitting}>
                {isSubmitting ? "Submitting Reservation Proof..." : "Confirm ₹99 Beta Reservation"}
              </Button>

              <div style={{ textAlign: "center", marginTop: "14px", fontSize: "0.78rem", color: "var(--text-muted)", display: "flex", justifyContent: "center", alignItems: "center", gap: "6px" }}>
                <IconShield size={13} />
                <span>Verified within 6 hours &bull; Zero auto-debit &bull; 20-day pass</span>
              </div>
            </form>
          </Card>

          {/* Right: Sticky Beta Summary */}
          <div className="am-sticky-col" style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <Card variant="featured" padding="28px">
              <div className="flex-between" style={{ marginBottom: "16px" }}>
                <Badge variant="accent" dot>
                  20 DAYS PLATINUM
                </Badge>
                <span className="font-display" style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--accent-primary)" }}>
                  ₹99
                </span>
              </div>

              <h3 style={{ fontSize: "1.25rem", marginBottom: "14px" }}>
                Included Features (20 Days)
              </h3>

              <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "10px", marginBottom: "20px" }}>
                {[
                  "Up to 3 Active Goals + 30-Day AI Timetables",
                  "Hourly WhatsApp Check-Ins & In-App Alerts",
                  "AI Calling Agent (Up to 20 calls @ 90s max cutoff)",
                  "Up to 15 Friends & Moderated World Chat",
                  "Google Calendar Activity Scheduling",
                  "Focus Timer, XP Ranks & Adaptive Recovery",
                  "Daily & Weekly Progress Reports",
                  "Zero Auto-Renewal — Expires after 20 days",
                ].map((item) => (
                  <li key={item} style={{ display: "flex", alignItems: "flex-start", gap: "8px", fontSize: "0.86rem", color: "var(--text-secondary)" }}>
                    <span style={{ color: "var(--accent-primary)", flexShrink: 0, marginTop: "2px" }}>
                      <IconCheck size={14} />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="am-card-glass" style={{ padding: "14px", fontSize: "0.8rem", color: "var(--text-muted)" }}>
                <strong style={{ color: "var(--text-display)" }}>Beta Scope Notice:</strong> Includes Platinum experience capped at 3 goals, 15 friends, and 20 AI calls (90s max). Diamond quotas remain separate.
              </div>
            </Card>

            <Card variant="panel" padding="24px">
              <h4 style={{ fontSize: "1rem", marginBottom: "14px" }}>Beta Guarantees</h4>
              <div style={{ display: "flex", flexDirection: "column", gap: "12px", fontSize: "0.84rem" }}>
                <div>
                  <strong style={{ color: "var(--text-display)" }}>6-Hour Verification SLA</strong>
                  <p style={{ margin: "2px 0 0", fontSize: "0.8rem" }}>Manual bank reconciliation confirms UTR credit cleanly.</p>
                </div>
                <div>
                  <strong style={{ color: "var(--text-display)" }}>No Recurring Billing</strong>
                  <p style={{ margin: "2px 0 0", fontSize: "0.8rem" }}>Single ₹99 UPI transfer with automatic 20-day expiry.</p>
                </div>
                <div>
                  <strong style={{ color: "var(--text-display)" }}>Direct Feedback Channel</strong>
                  <p style={{ margin: "2px 0 0", fontSize: "0.8rem" }}>Submit bug reports anytime via Dashboard Feedback.</p>
                </div>
              </div>
            </Card>
          </div>
        </div>
        </>
        )}
      </div>
    </div>
  );
}

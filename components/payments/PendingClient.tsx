"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Badge, Button, ButtonLink, Card, IconClock } from "@/components/ui";

export default function PendingClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const reqId = searchParams.get("id") || "";
  const tier = (searchParams.get("tier") || "platinum").toUpperCase();
  const amount = searchParams.get("amount") || "399";
  const tx = searchParams.get("tx") || "";

  const [copiedTx, setCopiedTx] = useState(false);

  useEffect(() => {
    async function checkStatus() {
      try {
        const res = await fetch("/api/payments/status");
        if (res.ok) {
          const data = await res.json();
          const match = data.requests?.find((r: any) => r.id === reqId || r.transactionId === tx);
          if (match) {
            if (match.status === "approved") {
              router.push(`/payment/success?id=${encodeURIComponent(match.id)}&tier=${encodeURIComponent(match.tier)}`);
            } else if (match.status === "rejected") {
              router.push(`/payment/failed?id=${encodeURIComponent(match.id)}&reason=${encodeURIComponent(match.notes || "")}`);
            }
          }
        }
      } catch {
        // Silently continue polling
      }
    }

    checkStatus();
    const interval = setInterval(checkStatus, 15000);
    return () => clearInterval(interval);
  }, [reqId, tx, router]);

  const copyTx = () => {
    if (tx) {
      navigator.clipboard.writeText(tx);
      setCopiedTx(true);
      setTimeout(() => setCopiedTx(false), 2000);
    }
  };

  return (
    <div style={{ minHeight: "82vh", paddingTop: "68px", paddingBottom: "96px" }}>
      <div className="container" style={{ maxWidth: "680px" }}>
        <Card variant="featured" padding="40px 32px" style={{ textAlign: "center" }}>
          <div
            style={{
              width: "64px",
              height: "64px",
              borderRadius: "50%",
              backgroundColor: "var(--accent-muted)",
              color: "var(--accent-primary)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 20px",
              border: "1px solid var(--border-accent)",
            }}
          >
            <IconClock size={28} />
          </div>

          <div style={{ marginBottom: "14px" }}>
            <Badge variant="accent" dot>
              Verification Underway
            </Badge>
          </div>

          <h1 style={{ fontSize: "clamp(1.6rem, 3.2vw, 2.2rem)", marginBottom: "10px" }}>
            Payment Proof Received
          </h1>

          <p style={{ maxWidth: "520px", margin: "0 auto 28px" }}>
            Your UPI transaction reference is queued for verification. Admin confirms bank credit and activates your{" "}
            <strong style={{ color: "var(--accent-primary)" }}>{tier}</strong> plan within 6 hours.
          </p>

          <div className="am-card-glass" style={{ padding: "20px 24px", textAlign: "left", marginBottom: "28px" }}>
            <div className="text-xs text-muted" style={{ textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, marginBottom: "12px" }}>
              Transaction Summary
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", fontSize: "0.88rem" }}>
              <div className="flex-between">
                <span className="text-secondary">Plan Requested</span>
                <span style={{ fontWeight: 800, color: "var(--text-display)" }}>{tier}</span>
              </div>
              <div className="flex-between">
                <span className="text-secondary">Amount</span>
                <span style={{ fontWeight: 800, color: "var(--accent-primary)" }}>₹{amount}</span>
              </div>
              {tx && (
                <div className="flex-between">
                  <span className="text-secondary">Submitted UTR</span>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span className="font-mono" style={{ fontWeight: 700, color: "var(--text-display)" }}>{tx}</span>
                    <Button variant="glass" size="sm" onClick={copyTx}>
                      {copiedTx ? "Copied" : "Copy"}
                    </Button>
                  </div>
                </div>
              )}
              <div className="flex-between">
                <span className="text-secondary">Verification SLA</span>
                <span className="text-success" style={{ fontWeight: 700 }}>Within 6 Hours</span>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
            <ButtonLink href="/dashboard" variant="primary" size="lg" arrowBadge>
              Go to Dashboard
            </ButtonLink>
            <ButtonLink href="/pricing" variant="glass" size="lg">
              View Plans
            </ButtonLink>
          </div>

          <div style={{ marginTop: "24px", fontSize: "0.8rem", color: "var(--text-muted)" }}>
            Questions? Email{" "}
            <a href="mailto:ridhx02@gmail.com" style={{ color: "var(--accent-primary)" }}>
              ridhx02@gmail.com
            </a>
          </div>
        </Card>
      </div>
    </div>
  );
}

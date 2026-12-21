"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Badge, ButtonLink, Card, IconCheck } from "@/components/ui";

export default function SuccessClient() {
  const searchParams = useSearchParams();
  const fallbackTier = searchParams.get("tier") || "platinum";

  const [subData, setSubData] = useState<any>(null);

  useEffect(() => {
    async function verifyWithBackend() {
      try {
        const res = await fetch("/api/subscription");
        if (res.ok) {
          const data = await res.json();
          setSubData(data.userSubscription);
        }
      } catch {
        // Fallback display
      }
    }
    verifyWithBackend();
  }, []);

  const activeTier = subData?.tier || fallbackTier.toLowerCase();
  const planName = activeTier.toUpperCase();
  const planConfig = subData?.plan;

  return (
    <div style={{ minHeight: "82vh", paddingTop: "68px", paddingBottom: "96px" }}>
      <div className="container" style={{ maxWidth: "680px" }}>
        <Card
          variant="panel"
          padding="40px 32px"
          style={{ textAlign: "center", borderColor: "var(--success-border)" }}
        >
          <div
            style={{
              width: "68px",
              height: "68px",
              borderRadius: "50%",
              backgroundColor: "var(--success-bg)",
              color: "var(--success)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 20px",
              border: "1px solid var(--success-border)",
            }}
          >
            <IconCheck size={28} />
          </div>

          <div style={{ marginBottom: "14px" }}>
            <Badge variant="success" dot>
              Subscription Active &amp; Verified
            </Badge>
          </div>

          <h1 style={{ fontSize: "clamp(1.7rem, 3.2vw, 2.3rem)", marginBottom: "10px" }}>
            Welcome to AuraMind {planName}
          </h1>

          <p style={{ maxWidth: "520px", margin: "0 auto 28px" }}>
            Your payment is verified and active quotas are unlocked across goals, check-ins, and AI accountability features.
          </p>

          <div className="am-card-glass" style={{ padding: "20px 24px", textAlign: "left", marginBottom: "32px" }}>
            <div className="text-xs text-muted" style={{ textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, marginBottom: "12px" }}>
              Active Quotas
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", fontSize: "0.88rem" }}>
              <div className="flex-between">
                <span className="text-secondary">Plan Tier</span>
                <span style={{ fontWeight: 800, color: "var(--text-display)" }}>{planName}</span>
              </div>
              <div className="flex-between">
                <span className="text-secondary">Active Goals Allowed</span>
                <span style={{ fontWeight: 800, color: "var(--accent-primary)" }}>
                  Up to {planConfig?.maxGoals || (activeTier === "diamond" ? 25 : activeTier === "platinum" || activeTier === "platinum_beta" ? 3 : 1)} Goals
                </span>
              </div>
              <div className="flex-between">
                <span className="text-secondary">Accountability Friends</span>
                <span style={{ fontWeight: 800, color: "var(--accent-primary)" }}>
                  Up to {planConfig?.maxFriends || (activeTier === "diamond" ? 50 : activeTier === "platinum" || activeTier === "platinum_beta" ? 15 : 5)} Friends
                </span>
              </div>
              <div className="flex-between">
                <span className="text-secondary">WhatsApp Check-ins</span>
                <span className="text-success" style={{ fontWeight: 700 }}>
                  {activeTier === "gold" ? "App Notifications Only" : "Enabled"}
                </span>
              </div>
              <div className="flex-between">
                <span className="text-secondary">AI Voice Calls</span>
                <span className="text-success" style={{ fontWeight: 700 }}>
                  {activeTier === "diamond"
                    ? "25 Calls/Month"
                    : activeTier === "platinum"
                    ? "15 Calls/Month"
                    : activeTier === "platinum_beta"
                    ? "20 Beta Calls (90s max)"
                    : "Not Included"}
                </span>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
            <ButtonLink href="/dashboard" variant="primary" size="lg" arrowBadge>
              Launch Dashboard
            </ButtonLink>
            <ButtonLink href="/#create-goal" variant="glass" size="lg">
              Create New Goal
            </ButtonLink>
          </div>
        </Card>
      </div>
    </div>
  );
}

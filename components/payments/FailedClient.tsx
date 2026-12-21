"use client";

import { useSearchParams } from "next/navigation";
import { Badge, ButtonLink, Card, IconX } from "@/components/ui";

export default function FailedClient() {
  const searchParams = useSearchParams();
  const reqId = searchParams.get("id") || "";
  const reason =
    searchParams.get("reason") ||
    "The submitted UTR reference could not be matched against incoming bank credits.";

  return (
    <div style={{ minHeight: "82vh", paddingTop: "68px", paddingBottom: "96px" }}>
      <div className="container" style={{ maxWidth: "680px" }}>
        <Card
          variant="panel"
          padding="40px 32px"
          style={{ textAlign: "center", borderColor: "var(--error-border)" }}
        >
          <div
            style={{
              width: "68px",
              height: "68px",
              borderRadius: "50%",
              backgroundColor: "var(--error-bg)",
              color: "var(--error)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 20px",
              border: "1px solid var(--error-border)",
            }}
          >
            <IconX size={28} />
          </div>

          <div style={{ marginBottom: "14px" }}>
            <Badge variant="error">Verification Unsuccessful</Badge>
          </div>

          <h1 style={{ fontSize: "clamp(1.7rem, 3.2vw, 2.2rem)", marginBottom: "10px" }}>
            Payment Could Not Be Verified
          </h1>

          <p style={{ maxWidth: "520px", margin: "0 auto 24px" }}>
            We could not match your submitted UPI transaction reference with our receiving statement.
          </p>

          <div className="alert alert-error" style={{ flexDirection: "column", textAlign: "left", marginBottom: "28px" }}>
            <div className="text-xs" style={{ textTransform: "uppercase", fontWeight: 700 }}>
              Reported Reason
            </div>
            <div>{reason}</div>
            {reqId && (
              <div className="font-mono text-xs text-muted">Reference: {reqId}</div>
            )}
          </div>

          <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
            <ButtonLink href="/checkout" variant="primary" size="lg" arrowBadge>
              Retry Checkout
            </ButtonLink>
            <ButtonLink href="/dashboard" variant="glass" size="lg">
              Return to Dashboard
            </ButtonLink>
          </div>

          <div style={{ marginTop: "24px", fontSize: "0.82rem", color: "var(--text-muted)" }}>
            Were you debited? Send your UTR to{" "}
            <a href="mailto:ridhx02@gmail.com" style={{ color: "var(--accent-primary)" }}>
              ridhx02@gmail.com
            </a>{" "}
            for manual support review.
          </div>
        </Card>
      </div>
    </div>
  );
}

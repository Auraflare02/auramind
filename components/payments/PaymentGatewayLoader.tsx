"use client";

import { useEffect, useState } from "react";
import { Badge, Card, IconShield } from "@/components/ui";

interface PaymentGatewayLoaderProps {
  planName?: string;
  amount?: number | string;
  durationMs?: number;
  compact?: boolean;
  onComplete?: () => void;
}

export default function PaymentGatewayLoader({
  planName,
  amount,
  durationMs = 4000,
  compact = false,
  onComplete,
}: PaymentGatewayLoaderProps) {
  const [progress, setProgress] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(Math.ceil(durationMs / 1000));

  useEffect(() => {
    const start = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, (elapsed / durationMs) * 100);
      const remaining = Math.max(0, Math.ceil((durationMs - elapsed) / 1000));
      setProgress(pct);
      setSecondsLeft(remaining);

      if (elapsed >= durationMs) {
        clearInterval(interval);
        onComplete?.();
      }
    }, 50);

    return () => clearInterval(interval);
  }, [durationMs, onComplete]);

  const innerContent = (
    <div style={{ textAlign: "center", padding: compact ? "20px 8px" : "8px 0" }}>
      <div
        style={{
          width: compact ? "52px" : "60px",
          height: compact ? "52px" : "60px",
          borderRadius: "16px",
          backgroundColor: "rgba(255, 214, 0, 0.12)",
          border: "1px solid rgba(255, 214, 0, 0.32)",
          color: "var(--accent-primary)",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: "16px",
        }}
      >
        <IconShield size={compact ? 24 : 28} />
      </div>

      <div style={{ marginBottom: "12px" }}>
        <Badge variant="accent" dot>
          Connecting to Payment Gateway
        </Badge>
      </div>

      <h2
        style={{
          fontSize: compact ? "1.2rem" : "1.55rem",
          margin: "0 0 10px",
          color: "var(--text-display)",
          lineHeight: 1.25,
        }}
      >
        {planName && amount
          ? `Preparing ${planName} (₹${amount}) checkout...`
          : "Preparing your secure UPI payment window..."}
      </h2>

      <p
        style={{
          fontSize: compact ? "0.92rem" : "1rem",
          color: "var(--text-primary)",
          fontWeight: 500,
          lineHeight: 1.6,
          maxWidth: "520px",
          margin: "0 auto 20px",
        }}
      >
        &ldquo;You&apos;re not paying for another to-do list — you&apos;re investing in an AI partner that builds your 30-day plan, checks in when you slip, and helps you finish what you start.&rdquo;
      </p>

      <div
        style={{
          width: "100%",
          maxWidth: "380px",
          height: "8px",
          borderRadius: "9999px",
          backgroundColor: "var(--bg-secondary)",
          border: "1px solid var(--border-subtle)",
          overflow: "hidden",
          margin: "0 auto 12px",
        }}
      >
        <div
          style={{
            width: `${progress}%`,
            height: "100%",
            backgroundColor: "var(--accent-primary)",
            transition: "width 50ms linear",
            borderRadius: "9999px",
          }}
        />
      </div>

      <div className="text-xs text-muted font-mono">
        Opening encrypted UPI window in {secondsLeft}s...
      </div>
    </div>
  );

  if (compact) {
    return innerContent;
  }

  return (
    <Card
      variant="featured"
      padding="44px 32px"
      style={{ maxWidth: "600px", margin: "28px auto" }}
    >
      {innerContent}
    </Card>
  );
}

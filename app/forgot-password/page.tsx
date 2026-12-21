"use client";

import { useState } from "react";
import Link from "next/link";
import { AuraMindLogo } from "@/components/AuraMindBrand";
import { Button, ButtonLink, Card, IconCheck } from "@/components/ui";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleResetRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    setErrorMessage("");
    if (!email.trim()) {
      setErrorMessage("Please enter your email address.");
      return;
    }

    setIsLoading(true);
    try {
      await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      setIsSubmitted(true);
    } catch {
      setIsSubmitted(true);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="am-section-glow"
      style={{
        minHeight: "calc(100vh - 140px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "48px 16px",
        position: "relative",
      }}
    >
      <Card variant="featured" padding="38px 32px" style={{ width: "100%", maxWidth: "450px" }}>
        <div style={{ textAlign: "center", marginBottom: "24px" }}>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: "16px" }}>
            <AuraMindLogo height={32} compactOnMobile={false} />
          </div>
          <h1 style={{ fontSize: "1.8rem", marginBottom: "6px" }}>Reset password.</h1>
          <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", margin: 0 }}>
            Enter your email and we&rsquo;ll send a secure link to update your password.
          </p>
        </div>

        {isSubmitted ? (
          <div className="am-card-glass" style={{ padding: "24px", textAlign: "center" }}>
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "50%",
                backgroundColor: "var(--success-bg)",
                color: "var(--success)",
                border: "1px solid var(--success-border)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 14px",
              }}
            >
              <IconCheck size={22} />
            </div>
            <h2 style={{ fontSize: "1.25rem", marginBottom: "8px" }}>Reset Link Dispatched</h2>
            <p style={{ fontSize: "0.875rem", marginBottom: "20px" }}>
              If an account exists for <strong style={{ color: "var(--text-display)" }}>{email}</strong>, check your inbox shortly.
            </p>
            <ButtonLink href="/login" variant="glass" fullWidth>
              Back to Log In
            </ButtonLink>
          </div>
        ) : (
          <>
            {errorMessage && <div className="alert alert-error">{errorMessage}</div>}

            <form onSubmit={handleResetRequest}>
              <div className="form-group" style={{ marginBottom: "20px" }}>
                <label className="form-label" htmlFor="reset-email">Account Email Address</label>
                <input
                  id="reset-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="alex@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="am-input"
                />
              </div>

              <Button type="submit" variant="primary" size="lg" fullWidth arrowBadge disabled={isLoading}>
                {isLoading ? "Dispatching Link..." : "Send Reset Link"}
              </Button>

              <div style={{ textAlign: "center", marginTop: "18px" }}>
                <Link href="/login" style={{ fontSize: "0.85rem", color: "var(--text-secondary)", textDecoration: "none" }}>
                  &larr; Back to Log In
                </Link>
              </div>
            </form>
          </>
        )}
      </Card>
    </div>
  );
}

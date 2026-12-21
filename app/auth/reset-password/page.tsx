"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuraMindLogo } from "@/components/AuraMindBrand";
import { Button, ButtonLink, Card, IconCheck } from "@/components/ui";

export default function SetNewPasswordPage() {
  const router = useRouter();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isDone, setIsDone] = useState(false);

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    setErrorMessage("");
    if (!newPassword || newPassword.length < 8) {
      setErrorMessage("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/profile", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ password: newPassword }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to update password. Your reset link may have expired.");
      }

      setIsDone(true);
      setTimeout(() => {
        router.push("/dashboard");
      }, 2400);
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to update password. Your reset link may have expired."
      );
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
            <Link href="/" style={{ display: "inline-flex", textDecoration: "none" }}>
              <AuraMindLogo height={32} compactOnMobile={false} />
            </Link>
          </div>
          <h1 style={{ fontSize: "1.8rem", marginBottom: "6px" }}>Create new password.</h1>
          <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", margin: 0 }}>
            Choose a strong password for your AuraMind account.
          </p>
        </div>

        {isDone ? (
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
            <h2 style={{ fontSize: "1.25rem", marginBottom: "8px", color: "var(--success)" }}>Password Updated</h2>
            <p style={{ fontSize: "0.875rem", marginBottom: "20px" }}>
              Redirecting you to your dashboard...
            </p>
            <ButtonLink href="/dashboard" variant="primary" fullWidth>
              Enter Dashboard
            </ButtonLink>
          </div>
        ) : (
          <>
            {errorMessage && <div className="alert alert-error">{errorMessage}</div>}

            <form onSubmit={handleUpdatePassword}>
              <div className="form-group" style={{ marginBottom: "16px" }}>
                <label className="form-label" htmlFor="new-password">New Password</label>
                <div style={{ position: "relative" }}>
                  <input
                    id="new-password"
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="At least 8 characters"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="am-input"
                    style={{ paddingRight: "52px" }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: "absolute",
                      right: "10px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      background: "transparent",
                      border: "none",
                      color: "var(--text-muted)",
                      cursor: "pointer",
                      padding: "6px",
                    }}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: "22px" }}>
                <label className="form-label" htmlFor="confirm-new-password">Confirm New Password</label>
                <input
                  id="confirm-new-password"
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="Repeat your new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="am-input"
                />
              </div>

              <Button type="submit" variant="primary" size="lg" fullWidth arrowBadge disabled={isLoading}>
                {isLoading ? "Saving Password..." : "Update Password"}
              </Button>
            </form>
          </>
        )}
      </Card>
    </div>
  );
}

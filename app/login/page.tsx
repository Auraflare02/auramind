"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AuraMindLogo } from "@/components/AuraMindBrand";
import { Badge, Button, Card } from "@/components/ui";

const COUNTRY_CODES = [
  { code: "+91", label: "India (+91)" },
  { code: "+1", label: "US / Canada (+1)" },
  { code: "+44", label: "UK (+44)" },
  { code: "+61", label: "Australia (+61)" },
  { code: "+971", label: "UAE (+971)" },
  { code: "+49", label: "Germany (+49)" },
  { code: "+33", label: "France (+33)" },
  { code: "+65", label: "Singapore (+65)" },
];

function LoginForm() {
  const searchParams = useSearchParams();

  const [authMethod, setAuthMethod] = useState<"phone" | "email">("phone");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const [countryCode, setCountryCode] = useState("+91");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [normalizedPhone, setNormalizedPhone] = useState("");
  const [isOtpSending, setIsOtpSending] = useState(false);
  const [isOtpVerifying, setIsOtpVerifying] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(0);

  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const rawNext = searchParams.get("next") || searchParams.get("redirect") || "/dashboard";
  const nextPath = rawNext.startsWith("/") && !rawNext.startsWith("//") && !rawNext.includes("://") ? rawNext : "/dashboard";

  useEffect(() => {
    const errorParam = searchParams.get("error");
    const messageParam = searchParams.get("message");
    if (errorParam) setErrorMessage(decodeURIComponent(errorParam));
    if (messageParam) setSuccessMessage(decodeURIComponent(messageParam));
  }, [searchParams]);

  useEffect(() => {
    if (resendCountdown <= 0) return;
    const timer = setInterval(() => {
      setResendCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCountdown]);

  const getFullPhone = () => {
    const raw = phoneNumber.trim().replace(/[\s\-\(\)]/g, "");
    if (raw.startsWith("+")) return raw;
    return `${countryCode}${raw}`;
  };

  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isOtpSending) return;

    setErrorMessage("");
    setSuccessMessage("");

    const fullPhone = getFullPhone();
    if (!phoneNumber.trim() || fullPhone.length < 9) {
      setErrorMessage("Please enter a valid mobile number.");
      return;
    }

    setIsOtpSending(true);
    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ phone: fullPhone, isSignup: false }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send verification code.");

      setNormalizedPhone(data.phone || fullPhone);
      setOtpSent(true);
      setResendCountdown(30);
      setSuccessMessage(data.message || `Verification code sent to ${data.phone || fullPhone}.`);
    } catch (error: unknown) {
      setErrorMessage(error instanceof Error ? error.message : "Failed to send OTP. Please check your mobile number.");
    } finally {
      setIsOtpSending(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isOtpVerifying) return;

    setErrorMessage("");
    setSuccessMessage("");

    if (!otpCode.trim() || otpCode.trim().length < 4) {
      setErrorMessage("Please enter the verification code received via SMS.");
      return;
    }

    setIsOtpVerifying(true);
    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          phone: normalizedPhone || getFullPhone(),
          token: otpCode.trim(),
          isSignup: false,
          next: nextPath,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Invalid or expired verification code.");

      const safeDestination =
        data.destination || (nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/dashboard");
      window.location.href = safeDestination;
    } catch (error: unknown) {
      setErrorMessage(error instanceof Error ? error.message : "Failed to verify code.");
    } finally {
      setIsOtpVerifying(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading || isGoogleLoading) return;

    setErrorMessage("");
    setSuccessMessage("");

    if (!email.trim() || !password) {
      setErrorMessage("Please enter both email and password.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to log in.");

      const safeDestination = nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/dashboard";
      window.location.href = safeDestination;
    } catch (error: unknown) {
      setErrorMessage(error instanceof Error ? error.message : "An unexpected error occurred during login.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    if (isLoading || isGoogleLoading || isOtpSending || isOtpVerifying) return;
    setErrorMessage("");
    setIsGoogleLoading(true);
    window.location.href = `/api/auth/google?next=${encodeURIComponent(nextPath)}`;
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
        overflow: "hidden",
      }}
    >
      <Card
        variant="featured"
        padding="38px 32px"
        style={{ width: "100%", maxWidth: "460px", position: "relative", zIndex: 1 }}
      >
        <div style={{ textAlign: "center", marginBottom: "24px" }}>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: "16px" }}>
            <AuraMindLogo height={32} compactOnMobile={false} />
          </div>
          <h1 style={{ fontSize: "1.85rem", marginBottom: "6px" }}>Welcome back.</h1>
          <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", margin: 0 }}>
            Sign in to resume your 30-day timetable and check-ins.
          </p>
        </div>

        {errorMessage && (
          <div className="alert alert-error">
            <span><strong>Notice:</strong> {errorMessage}</span>
          </div>
        )}

        {successMessage && <div className="alert alert-success">{successMessage}</div>}

        <div className="tabs-nav" style={{ marginBottom: "20px", display: "grid", gridTemplateColumns: "1fr 1fr" }}>
          <button
            type="button"
            className={`tabs-nav-btn ${authMethod === "phone" ? "active" : ""}`}
            onClick={() => {
              setAuthMethod("phone");
              setErrorMessage("");
              setSuccessMessage("");
            }}
          >
            Mobile &amp; OTP
          </button>
          <button
            type="button"
            className={`tabs-nav-btn ${authMethod === "email" ? "active" : ""}`}
            onClick={() => {
              setAuthMethod("email");
              setErrorMessage("");
              setSuccessMessage("");
            }}
          >
            Email &amp; Password
          </button>
        </div>

        {authMethod === "phone" ? (
          <div>
            {!otpSent ? (
              <form onSubmit={handleSendOtp}>
                <div className="form-group" style={{ marginBottom: "18px" }}>
                  <label className="form-label" htmlFor="login-phone">Mobile Number</label>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <select
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      className="am-select"
                      style={{ width: "126px", flexShrink: 0, paddingLeft: "12px", fontSize: "0.84rem" }}
                    >
                      {COUNTRY_CODES.map((c) => (
                        <option key={c.code} value={c.code}>{c.label}</option>
                      ))}
                    </select>
                    <input
                      id="login-phone"
                      type="tel"
                      required
                      placeholder="98765 43210"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      className="am-input"
                      style={{ flex: 1 }}
                    />
                  </div>
                  <div className="text-xs text-muted" style={{ marginTop: "6px" }}>
                    We&rsquo;ll send a 6-digit verification code via SMS.
                  </div>
                </div>

                <Button type="submit" variant="primary" size="lg" fullWidth arrowBadge disabled={isOtpSending}>
                  {isOtpSending ? "Sending OTP..." : "Send Verification Code"}
                </Button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp}>
                <div
                  className="am-card-glass"
                  style={{
                    padding: "12px 16px",
                    marginBottom: "18px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    borderRadius: "14px",
                  }}
                >
                  <div>
                    <div className="text-xs text-muted">Code sent to</div>
                    <div style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--text-display)" }}>
                      {normalizedPhone}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setOtpSent(false);
                      setOtpCode("");
                      setErrorMessage("");
                      setSuccessMessage("");
                    }}
                    style={{
                      background: "none",
                      border: "none",
                      color: "var(--accent-primary)",
                      fontSize: "0.8rem",
                      cursor: "pointer",
                      fontWeight: 600,
                      textDecoration: "underline",
                    }}
                  >
                    Change
                  </button>
                </div>

                <div className="form-group" style={{ marginBottom: "18px" }}>
                  <label className="form-label" htmlFor="login-otp">Enter 6-Digit OTP</label>
                  <input
                    id="login-otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={8}
                    required
                    placeholder="123456"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                    className="am-input font-mono"
                    autoFocus
                    style={{ textAlign: "center", fontSize: "1.4rem", letterSpacing: "0.25em", fontWeight: 700 }}
                  />
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "8px", fontSize: "0.8rem" }}>
                    <span className="text-muted">Didn&rsquo;t receive code?</span>
                    {resendCountdown > 0 ? (
                      <span className="text-muted">Resend in {resendCountdown}s</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSendOtp()}
                        disabled={isOtpSending}
                        style={{ background: "none", border: "none", color: "var(--accent-primary)", cursor: "pointer", fontWeight: 700, padding: 0 }}
                      >
                        Resend OTP
                      </button>
                    )}
                  </div>
                </div>

                <Button type="submit" variant="primary" size="lg" fullWidth arrowBadge disabled={isOtpVerifying}>
                  {isOtpVerifying ? "Verifying..." : "Verify & Sign In"}
                </Button>
              </form>
            )}
          </div>
        ) : (
          <form onSubmit={handleEmailLogin}>
            <div className="form-group" style={{ marginBottom: "16px" }}>
              <label className="form-label" htmlFor="login-email">Email Address</label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                required
                placeholder="alex@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="am-input"
              />
            </div>

            <div className="form-group" style={{ marginBottom: "18px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                <label className="form-label" htmlFor="login-password" style={{ margin: 0 }}>Password</label>
                <Link href="/forgot-password" style={{ fontSize: "0.78rem", color: "var(--accent-primary)", textDecoration: "none", fontWeight: 600 }}>
                  Forgot password?
                </Link>
              </div>
              <div style={{ position: "relative" }}>
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="am-input"
                  style={{ paddingRight: "44px" }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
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
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "22px" }}>
              <input
                id="remember-me"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                style={{ accentColor: "var(--accent-primary)", cursor: "pointer", width: "16px", height: "16px" }}
              />
              <label htmlFor="remember-me" style={{ fontSize: "0.84rem", color: "var(--text-secondary)", cursor: "pointer" }}>
                Remember this session
              </label>
            </div>

            <Button type="submit" variant="primary" size="lg" fullWidth arrowBadge disabled={isLoading || isGoogleLoading}>
              {isLoading ? "Signing in..." : "Log In with Email"}
            </Button>
          </form>
        )}

        <div style={{ display: "flex", alignItems: "center", gap: "14px", margin: "24px 0" }}>
          <div style={{ flex: 1, height: "1px", backgroundColor: "var(--border-subtle)" }} />
          <span style={{ fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.06em", color: "var(--text-muted)", textTransform: "uppercase" }}>
            OR CONTINUE WITH
          </span>
          <div style={{ flex: 1, height: "1px", backgroundColor: "var(--border-subtle)" }} />
        </div>

        <Button
          variant="glass"
          size="lg"
          fullWidth
          onClick={handleGoogleLogin}
          disabled={isLoading || isGoogleLoading || isOtpSending || isOtpVerifying}
        >
          <span style={{ display: "inline-flex", alignItems: "center", gap: "10px" }}>
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
            </svg>
            <span>{isGoogleLoading ? "Connecting to Google..." : "Continue with Google"}</span>
          </span>
        </Button>

        <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", textAlign: "center", marginTop: "12px", marginBottom: 0 }}>
          By continuing, you agree to our{" "}
          <Link href="/terms" target="_blank" style={{ color: "var(--accent-primary)", textDecoration: "underline" }}>
            Terms &amp; Conditions
          </Link>{" "}
          and{" "}
          <Link href="/privacy-policy" target="_blank" style={{ color: "var(--accent-primary)", textDecoration: "underline" }}>
            Privacy Policy
          </Link>.
        </p>

        <div style={{ textAlign: "center", marginTop: "22px", fontSize: "0.86rem" }}>
          <span style={{ color: "var(--text-secondary)" }}>Don&rsquo;t have an account? </span>
          <Link
            href={`/signup${nextPath !== "/dashboard" ? `?next=${encodeURIComponent(nextPath)}` : ""}`}
            style={{ color: "var(--accent-primary)", textDecoration: "none", fontWeight: 700 }}
          >
            Sign Up
          </Link>
        </div>
      </Card>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="container-narrow" style={{ paddingTop: "80px", textAlign: "center" }}>
          <Badge variant="accent" dot>Loading Authentication...</Badge>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}

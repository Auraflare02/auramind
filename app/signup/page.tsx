"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AuraMindLogo } from "@/components/AuraMindBrand";
import { Badge, Button, ButtonLink, Card } from "@/components/ui";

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

function SignupForm() {
  const searchParams = useSearchParams();

  const [authMethod, setAuthMethod] = useState<"phone" | "email">("phone");
  const [fullName, setFullName] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [consentPersonalData, setConsentPersonalData] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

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
  const [confirmationNotice, setConfirmationNotice] = useState(false);

  const rawNext = searchParams.get("next") || searchParams.get("redirect") || "/dashboard";
  const nextPath = rawNext.startsWith("/") && !rawNext.startsWith("//") && !rawNext.includes("://") ? rawNext : "/dashboard";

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

  const getPasswordStrength = (pass: string) => {
    let score = 0;
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;
    return score;
  };

  const strengthScore = getPasswordStrength(password);
  const strengthLabels = ["Weak", "Fair", "Good", "Strong"];
  const strengthColors = ["var(--error)", "var(--warning)", "var(--success)", "var(--accent-primary)"];

  const handleSendSignupOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isOtpSending) return;

    setErrorMessage("");
    if (!fullName.trim()) {
      setErrorMessage("Please enter your full name.");
      return;
    }

    const fullPhone = getFullPhone();
    if (!phoneNumber.trim() || fullPhone.length < 9) {
      setErrorMessage("Please enter a valid mobile number.");
      return;
    }

    if (!agreeTerms || !consentPersonalData) {
      setErrorMessage("Please agree to our Terms & Conditions and Privacy Policy to continue.");
      return;
    }

    setIsOtpSending(true);
    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ phone: fullPhone, isSignup: true, fullName: fullName.trim() }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send verification code.");

      setNormalizedPhone(data.phone || fullPhone);
      setOtpSent(true);
      setResendCountdown(30);
    } catch (error: unknown) {
      setErrorMessage(error instanceof Error ? error.message : "Failed to send OTP. Please check your mobile number.");
    } finally {
      setIsOtpSending(false);
    }
  };

  const handleVerifySignupOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isOtpVerifying) return;

    setErrorMessage("");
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
          isSignup: true,
          fullName: fullName.trim(),
          agreeTerms: true,
          consentPersonalData: true,
          next: nextPath,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to verify code.");

      const safeDestination =
        data.destination || (nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/dashboard");
      window.location.href = safeDestination;
    } catch (error: unknown) {
      setErrorMessage(error instanceof Error ? error.message : "Failed to verify code.");
    } finally {
      setIsOtpVerifying(false);
    }
  };

  const handleEmailSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading || isGoogleLoading) return;

    setErrorMessage("");
    if (!fullName.trim() || !email.trim() || !password) {
      setErrorMessage("Please complete all required fields.");
      return;
    }
    if (password.length < 8) {
      setErrorMessage("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match. Please verify.");
      return;
    }
    if (!agreeTerms || !consentPersonalData) {
      setErrorMessage("Please agree to our Terms & Conditions and Privacy Policy to continue.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          password,
          full_name: fullName.trim(),
          next: nextPath,
          agree_terms: agreeTerms,
          consent_personal_data: consentPersonalData,
          optional_updates: false,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create an account.");

      if (data.needsConfirmation && !data.hasSession) {
        setConfirmationNotice(true);
      } else {
        const safeDestination = nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/dashboard";
        window.location.href = safeDestination;
      }
    } catch (error: unknown) {
      setErrorMessage(error instanceof Error ? error.message : "Failed to create an account.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignup = () => {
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
        style={{ width: "100%", maxWidth: "480px", position: "relative", zIndex: 1 }}
      >
        <div style={{ textAlign: "center", marginBottom: "24px" }}>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: "16px" }}>
            <AuraMindLogo height={32} compactOnMobile={false} />
          </div>
          <h1 style={{ fontSize: "1.85rem", marginBottom: "6px" }}>Start your journey.</h1>
          <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", margin: 0 }}>
            Create your AuraMind account to generate and track your 30-day goals.
          </p>
        </div>

        {confirmationNotice ? (
          <div className="am-card-glass" style={{ padding: "24px", textAlign: "center" }}>
            <h2 style={{ fontSize: "1.25rem", marginBottom: "8px" }}>Check Your Inbox</h2>
            <p style={{ fontSize: "0.88rem", marginBottom: "20px", color: "var(--text-secondary)" }}>
              Confirmation link sent to <strong style={{ color: "var(--text-display)" }}>{email}</strong>. Click it to activate your account.
            </p>
            <ButtonLink href="/login" variant="glass" fullWidth>
              Return to Log In
            </ButtonLink>
          </div>
        ) : (
          <>
            {errorMessage && (
              <div className="alert alert-error">
                <span><strong>Notice:</strong> {errorMessage}</span>
              </div>
            )}

            <div className="tabs-nav" style={{ marginBottom: "20px", display: "grid", gridTemplateColumns: "1fr 1fr" }}>
              <button
                type="button"
                className={`tabs-nav-btn ${authMethod === "phone" ? "active" : ""}`}
                onClick={() => {
                  setAuthMethod("phone");
                  setErrorMessage("");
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
                }}
              >
                Email &amp; Password
              </button>
            </div>

            {authMethod === "phone" ? (
              !otpSent ? (
                <form onSubmit={handleSendSignupOtp}>
                  <div className="form-group" style={{ marginBottom: "14px" }}>
                    <label className="form-label" htmlFor="signup-phone-name">Full Name</label>
                    <input
                      id="signup-phone-name"
                      type="text"
                      autoComplete="name"
                      required
                      placeholder="Alex Carter"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="am-input"
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: "16px" }}>
                    <label className="form-label" htmlFor="signup-phone">Mobile Number</label>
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
                        id="signup-phone"
                        type="tel"
                        required
                        placeholder="98765 43210"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        className="am-input"
                        style={{ flex: 1 }}
                      />
                    </div>
                  </div>

                  <div className="am-card-glass" style={{ padding: "14px", marginBottom: "20px", display: "flex", flexDirection: "column", gap: "10px", borderRadius: "14px" }}>
                    <label style={{ display: "flex", alignItems: "flex-start", gap: "10px", fontSize: "0.82rem", cursor: "pointer" }}>
                      <input type="checkbox" checked={agreeTerms} onChange={(e) => setAgreeTerms(e.target.checked)} required style={{ accentColor: "var(--accent-primary)", marginTop: "3px" }} />
                      <span>
                        I agree to the{" "}
                        <Link href="/terms" target="_blank" style={{ color: "var(--accent-primary)", fontWeight: 700, textDecoration: "underline" }}>
                          Terms &amp; Conditions
                        </Link>
                      </span>
                    </label>
                    <label style={{ display: "flex", alignItems: "flex-start", gap: "10px", fontSize: "0.82rem", cursor: "pointer" }}>
                      <input type="checkbox" checked={consentPersonalData} onChange={(e) => setConsentPersonalData(e.target.checked)} required style={{ accentColor: "var(--accent-primary)", marginTop: "3px" }} />
                      <span>
                        I consent to data handling under the{" "}
                        <Link href="/privacy-policy" target="_blank" style={{ color: "var(--accent-primary)", fontWeight: 700, textDecoration: "underline" }}>
                          Privacy Policy
                        </Link>
                      </span>
                    </label>
                  </div>

                  <Button type="submit" variant="primary" size="lg" fullWidth arrowBadge disabled={isOtpSending}>
                    {isOtpSending ? "Sending OTP..." : "Send Verification Code"}
                  </Button>
                </form>
              ) : (
                <form onSubmit={handleVerifySignupOtp}>
                  <div className="am-card-glass" style={{ padding: "12px 16px", marginBottom: "18px", display: "flex", justifyContent: "space-between", alignItems: "center", borderRadius: "14px" }}>
                    <div>
                      <div className="text-xs text-muted">Code sent to</div>
                      <div style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--text-display)" }}>{normalizedPhone}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setOtpSent(false);
                        setOtpCode("");
                        setErrorMessage("");
                      }}
                      style={{ background: "none", border: "none", color: "var(--accent-primary)", fontSize: "0.8rem", cursor: "pointer", fontWeight: 600, textDecoration: "underline" }}
                    >
                      Change
                    </button>
                  </div>

                  <div className="form-group" style={{ marginBottom: "18px" }}>
                    <label className="form-label" htmlFor="signup-otp">Enter 6-Digit OTP</label>
                    <input
                      id="signup-otp"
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
                  </div>

                  <Button type="submit" variant="primary" size="lg" fullWidth arrowBadge disabled={isOtpVerifying}>
                    {isOtpVerifying ? "Verifying..." : "Verify & Create Account"}
                  </Button>
                </form>
              )
            ) : (
              <form onSubmit={handleEmailSignup}>
                <div className="form-group" style={{ marginBottom: "14px" }}>
                  <label className="form-label" htmlFor="signup-name">Full Name</label>
                  <input id="signup-name" type="text" autoComplete="name" required placeholder="Alex Carter" value={fullName} onChange={(e) => setFullName(e.target.value)} className="am-input" />
                </div>

                <div className="form-group" style={{ marginBottom: "14px" }}>
                  <label className="form-label" htmlFor="signup-email">Email Address</label>
                  <input id="signup-email" type="email" autoComplete="email" required placeholder="alex@domain.com" value={email} onChange={(e) => setEmail(e.target.value)} className="am-input" />
                </div>

                <div className="form-group" style={{ marginBottom: "14px" }}>
                  <label className="form-label" htmlFor="signup-password">Password</label>
                  <div style={{ position: "relative" }}>
                    <input id="signup-password" type={showPassword ? "text" : "password"} autoComplete="new-password" required placeholder="Minimum 8 characters" value={password} onChange={(e) => setPassword(e.target.value)} className="am-input" style={{ paddingRight: "48px" }} />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: "absolute", right: "10px", top: "50%", transform: "translateY(-50%)", background: "transparent", border: "none", color: "var(--text-muted)", cursor: "pointer", padding: "6px" }}>
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>

                  {password.length > 0 && (
                    <div style={{ marginTop: "8px" }}>
                      <div style={{ display: "flex", gap: "4px", height: "4px", borderRadius: "9999px", overflow: "hidden", backgroundColor: "var(--glass-2)" }}>
                        {[0, 1, 2, 3].map((step) => (
                          <div key={step} style={{ flex: 1, backgroundColor: step < strengthScore ? strengthColors[strengthScore - 1] : "transparent" }} />
                        ))}
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", marginTop: "4px", fontSize: "0.72rem" }}>
                        <span className="text-muted">Strength:</span>
                        <span style={{ fontWeight: 700, color: strengthScore > 0 ? strengthColors[strengthScore - 1] : "var(--text-muted)" }}>
                          {strengthScore > 0 ? strengthLabels[strengthScore - 1] : "Too short"}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="form-group" style={{ marginBottom: "16px" }}>
                  <label className="form-label" htmlFor="signup-confirm-password">Confirm Password</label>
                  <input id="signup-confirm-password" type={showPassword ? "text" : "password"} autoComplete="new-password" required placeholder="Repeat password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="am-input" />
                </div>

                <div className="am-card-glass" style={{ padding: "14px", marginBottom: "20px", display: "flex", flexDirection: "column", gap: "10px", borderRadius: "14px" }}>
                  <label style={{ display: "flex", alignItems: "flex-start", gap: "10px", fontSize: "0.82rem", cursor: "pointer" }}>
                    <input type="checkbox" checked={agreeTerms} onChange={(e) => setAgreeTerms(e.target.checked)} required style={{ accentColor: "var(--accent-primary)", marginTop: "3px" }} />
                    <span>
                      I agree to the{" "}
                      <Link href="/terms" target="_blank" style={{ color: "var(--accent-primary)", fontWeight: 700, textDecoration: "underline" }}>
                        Terms &amp; Conditions
                      </Link>
                    </span>
                  </label>
                  <label style={{ display: "flex", alignItems: "flex-start", gap: "10px", fontSize: "0.82rem", cursor: "pointer" }}>
                    <input type="checkbox" checked={consentPersonalData} onChange={(e) => setConsentPersonalData(e.target.checked)} required style={{ accentColor: "var(--accent-primary)", marginTop: "3px" }} />
                    <span>
                      I consent to data handling under the{" "}
                      <Link href="/privacy-policy" target="_blank" style={{ color: "var(--accent-primary)", fontWeight: 700, textDecoration: "underline" }}>
                        Privacy Policy
                      </Link>
                    </span>
                  </label>
                </div>

                <Button type="submit" variant="primary" size="lg" fullWidth arrowBadge disabled={isLoading || isGoogleLoading}>
                  {isLoading ? "Creating Account..." : "Create Account with Email"}
                </Button>
              </form>
            )}

            <div style={{ display: "flex", alignItems: "center", gap: "14px", margin: "24px 0" }}>
              <div style={{ flex: 1, height: "1px", backgroundColor: "var(--border-subtle)" }} />
              <span style={{ fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.06em", color: "var(--text-muted)", textTransform: "uppercase" }}>
                OR SIGN UP WITH
              </span>
              <div style={{ flex: 1, height: "1px", backgroundColor: "var(--border-subtle)" }} />
            </div>

            <Button
              variant="glass"
              size="lg"
              fullWidth
              onClick={handleGoogleSignup}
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

            <div style={{ textAlign: "center", marginTop: "22px", fontSize: "0.86rem" }}>
              <span style={{ color: "var(--text-secondary)" }}>Already have an account? </span>
              <Link href={`/login${nextPath !== "/dashboard" ? `?next=${encodeURIComponent(nextPath)}` : ""}`} style={{ color: "var(--accent-primary)", textDecoration: "none", fontWeight: 700 }}>
                Log In
              </Link>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <div className="container-narrow" style={{ paddingTop: "80px", textAlign: "center" }}>
          <Badge variant="accent" dot>Loading Registration...</Badge>
        </div>
      }
    >
      <SignupForm />
    </Suspense>
  );
}

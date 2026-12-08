"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";

interface CommPreferencesState {
  phoneNumber: string;
  whatsappOptIn: boolean;
  callingOptIn: boolean;
  preferredCallingStart: string;
  preferredCallingEnd: string;
  quietHoursStart: string;
  quietHoursEnd: string;
  preferredLanguage: "hi" | "en";
  timezone: string;
  whatsappTemplateName: string;
}

interface AccountabilityDataResponse {
  preferences: CommPreferencesState;
  subscription: {
    tier: string;
    planName: string;
    status: string;
    whatsAppEnabled: boolean;
    aiCallsAllowance: number;
    aiCallsUsed: number;
  };
  callEligibility: {
    allowed: boolean;
    reason?: string;
    maxDurationSeconds: number;
    callsRemaining: number;
  };
  providers: {
    bolnaConfigured: boolean;
    bolnaMissing: string[];
    whatsappConfigured: boolean;
    whatsappMissing: string[];
    whatsappWindowOpen: boolean;
    whatsappHasTemplate: boolean;
  };
  recentCalls: any[];
  recentWhatsapp: any[];
}

export default function AccountabilityChannelsCard() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [sendingWa, setSendingWa] = useState(false);
  const [triggeringCall, setTriggeringCall] = useState(false);

  const [data, setData] = useState<AccountabilityDataResponse | null>(null);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [whatsappOptIn, setWhatsappOptIn] = useState(false);
  const [callingOptIn, setCallingOptIn] = useState(false);
  const [preferredCallingStart, setPreferredCallingStart] = useState("10:00");
  const [preferredCallingEnd, setPreferredCallingEnd] = useState("20:00");
  const [preferredLanguage, setPreferredLanguage] = useState<"hi" | "en">("hi");
  const [timezone, setTimezone] = useState("Asia/Kolkata");
  const [whatsappTemplateName, setWhatsappTemplateName] = useState("");

  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const loadPreferences = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/accountability/preferences");
      if (!res.ok) return;
      const json: AccountabilityDataResponse = await res.json();
      setData(json);
      setPhoneNumber(json.preferences.phoneNumber || "");
      setWhatsappOptIn(Boolean(json.preferences.whatsappOptIn));
      setCallingOptIn(Boolean(json.preferences.callingOptIn));
      setPreferredCallingStart(json.preferences.preferredCallingStart || "10:00");
      setPreferredCallingEnd(json.preferences.preferredCallingEnd || "20:00");
      setPreferredLanguage(json.preferences.preferredLanguage === "en" ? "en" : "hi");
      setTimezone(json.preferences.timezone || "Asia/Kolkata");
      setWhatsappTemplateName(json.preferences.whatsappTemplateName || "");
    } catch (err) {
      console.warn("[accountability-card] load error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPreferences();
  }, [loadPreferences]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/accountability/preferences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phoneNumber: phoneNumber.trim() || null,
          whatsappOptIn,
          callingOptIn,
          preferredCallingStart,
          preferredCallingEnd,
          preferredLanguage,
          timezone,
          whatsappTemplateName: whatsappTemplateName.trim() || null,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save settings.");

      setFeedback({ type: "success", text: "WhatsApp & Bolna.ai calling preferences saved." });
      await loadPreferences();
    } catch (err: any) {
      setFeedback({ type: "error", text: err.message || "Error saving communication preferences." });
    } finally {
      setSaving(false);
    }
  };

  const handleSendWhatsAppNow = async () => {
    setSendingWa(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/integrations/whatsapp/checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phoneNumber: phoneNumber.trim() || undefined,
          templateName: whatsappTemplateName.trim() || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to send WhatsApp check-in.");

      setFeedback({ type: "success", text: json.message || "WhatsApp check-in dispatched via Meta Cloud API." });
      await loadPreferences();
    } catch (err: any) {
      setFeedback({ type: "error", text: err.message || "Failed to trigger WhatsApp check-in." });
    } finally {
      setSendingWa(false);
    }
  };

  const handleTriggerBolnaCallNow = async () => {
    setTriggeringCall(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/integrations/bolna/call", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phoneNumber: phoneNumber.trim() || undefined,
          enforceWindow: false,
          reason: "user_manual_test",
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to start Bolna AI call.");

      setFeedback({ type: "success", text: json.message || "Bolna.ai accountability call initiated." });
      await loadPreferences();
    } catch (err: any) {
      setFeedback({ type: "error", text: err.message || "Failed to trigger AI voice call." });
    } finally {
      setTriggeringCall(false);
    }
  };

  const sub = data?.subscription;
  const providers = data?.providers;
  const callElig = data?.callEligibility;

  return (
    <div id="accountability" className="card" style={{ marginBottom: "24px", padding: "28px" }}>
      <div className="flex-between" style={{ marginBottom: "8px", alignItems: "flex-start", gap: "12px", flexWrap: "wrap" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            <span style={{ fontSize: "1.25rem" }}>📞</span>
            <h2 style={{ fontSize: "1.2rem", margin: 0, color: "var(--text-primary)" }}>
              Meta WhatsApp Check-ins &amp; Bolna.ai Voice Calling
            </h2>
          </div>
          <p className="text-xs text-secondary" style={{ marginTop: "6px", marginBottom: 0, maxWidth: "600px" }}>
            Connect your phone number and opt in to receive automated WhatsApp check-ins via Meta Cloud API and conversational accountability calls via Bolna.ai. Quiet hours (22:00–08:00) are enforced automatically.
          </p>
        </div>

        {!loading && sub && (
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <span className={`badge ${sub.whatsAppEnabled ? "badge-yellow" : "badge-gray"}`} style={{ fontSize: "0.75rem" }}>
              {sub.planName}
            </span>
            <span className={`badge ${providers?.whatsappConfigured ? "badge-yellow" : "badge-gray"}`} style={{ fontSize: "0.75rem" }}>
              Meta WA: {providers?.whatsappConfigured ? "Ready" : "Env Pending"}
            </span>
            <span className={`badge ${providers?.bolnaConfigured ? "badge-yellow" : "badge-gray"}`} style={{ fontSize: "0.75rem" }}>
              Bolna.ai: {providers?.bolnaConfigured ? "Ready" : "Env Pending"}
            </span>
          </div>
        )}
      </div>

      {feedback && (
        <div
          className={`alert ${feedback.type === "success" ? "alert-success" : "alert-error"}`}
          style={{ margin: "16px 0", fontSize: "0.85rem" }}
        >
          {feedback.text}
        </div>
      )}

      {loading ? (
        <div style={{ padding: "20px 0", textAlign: "center" }}>
          <span className="text-xs text-muted">Loading accountability channel preferences...</span>
        </div>
      ) : (
        <form onSubmit={handleSave} style={{ marginTop: "18px" }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "16px",
              marginBottom: "18px",
            }}
          >
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="acc-phone" style={{ fontSize: "0.8rem" }}>
                WhatsApp &amp; Calling Phone Number
              </label>
              <input
                id="acc-phone"
                type="tel"
                placeholder="+91 98765 43210"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="form-input"
                style={{ height: "40px", borderRadius: "8px" }}
              />
              <span className="text-xs text-muted" style={{ display: "block", marginTop: "4px" }}>
                10-digit Indian numbers default to +91.
              </span>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="acc-lang" style={{ fontSize: "0.8rem" }}>
                Preferred AI Language
              </label>
              <select
                id="acc-lang"
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value === "en" ? "en" : "hi")}
                className="form-input"
                style={{ height: "40px", borderRadius: "8px" }}
              >
                <option value="hi">Hindi / Hinglish (हिंदी)</option>
                <option value="en">English</option>
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="acc-tz" style={{ fontSize: "0.8rem" }}>
                Your Timezone (Quiet Hours 22:00–08:00)
              </label>
              <select
                id="acc-tz"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="form-input"
                style={{ height: "40px", borderRadius: "8px" }}
              >
                <option value="Asia/Kolkata">India (Asia/Kolkata, IST)</option>
                <option value="Asia/Dubai">UAE (Asia/Dubai)</option>
                <option value="Asia/Singapore">Singapore (Asia/Singapore)</option>
                <option value="Europe/London">UK (Europe/London)</option>
                <option value="America/New_York">US Eastern (America/New_York)</option>
                <option value="UTC">UTC</option>
              </select>
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
              gap: "16px",
              marginBottom: "18px",
            }}
          >
            {/* Meta WhatsApp Opt-in Box */}
            <div
              style={{
                padding: "16px",
                backgroundColor: "var(--bg-elevated)",
                border: "1px solid var(--border-default)",
                borderRadius: "10px",
              }}
            >
              <div className="flex-between" style={{ gap: "10px", marginBottom: "8px" }}>
                <strong style={{ fontSize: "0.92rem", color: "var(--text-primary)" }}>
                  💬 Meta WhatsApp Check-ins
                </strong>
                <button
                  type="button"
                  onClick={() => setWhatsappOptIn((v) => !v)}
                  className={`btn btn-sm ${whatsappOptIn ? "btn-primary" : "btn-secondary"}`}
                  style={{ fontSize: "0.75rem", padding: "4px 12px" }}
                >
                  {whatsappOptIn ? "Opted In" : "Opted Out"}
                </button>
              </div>
              <p className="text-xs text-secondary" style={{ margin: "0 0 10px", lineHeight: 1.5 }}>
                {sub?.whatsAppEnabled
                  ? providers?.whatsappWindowOpen
                    ? "24-hour Meta session window is OPEN for interactive check-in messages."
                    : "Note: Send 'Hi' once to your Meta WhatsApp Business number (or configure an approved template) to open the 24h check-in window."
                  : "Requires Platinum Beta, Platinum, or Diamond plan."}
              </p>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="wa-template" style={{ fontSize: "0.75rem" }}>
                  Optional Meta Template Name (outside 24h window)
                </label>
                <input
                  id="wa-template"
                  type="text"
                  placeholder="e.g. hello_world or auramind_checkin"
                  value={whatsappTemplateName}
                  onChange={(e) => setWhatsappTemplateName(e.target.value)}
                  className="form-input"
                  style={{ height: "36px", borderRadius: "6px", fontSize: "0.82rem" }}
                />
              </div>
            </div>

            {/* Bolna.ai Calling Opt-in Box */}
            <div
              style={{
                padding: "16px",
                backgroundColor: "var(--bg-elevated)",
                border: "1px solid var(--border-default)",
                borderRadius: "10px",
              }}
            >
              <div className="flex-between" style={{ gap: "10px", marginBottom: "8px" }}>
                <strong style={{ fontSize: "0.92rem", color: "var(--text-primary)" }}>
                  📞 Bolna.ai Voice Calls
                </strong>
                <button
                  type="button"
                  onClick={() => setCallingOptIn((v) => !v)}
                  className={`btn btn-sm ${callingOptIn ? "btn-primary" : "btn-secondary"}`}
                  style={{ fontSize: "0.75rem", padding: "4px 12px" }}
                >
                  {callingOptIn ? "Opted In" : "Opted Out"}
                </button>
              </div>
              <p className="text-xs text-secondary" style={{ margin: "0 0 10px", lineHeight: 1.5 }}>
                {sub && sub.aiCallsAllowance > 0
                  ? `Allowance: ${callElig?.callsRemaining ?? sub.aiCallsAllowance} / ${sub.aiCallsAllowance} calls left • Max ${callElig?.maxDurationSeconds || 90}s/call.`
                  : "Requires Platinum Beta (20 calls), Platinum (60/mo), or Diamond (450/mo)."}
              </p>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                <div>
                  <label className="form-label" htmlFor="call-start" style={{ fontSize: "0.75rem" }}>
                    Preferred Start
                  </label>
                  <input
                    id="call-start"
                    type="time"
                    value={preferredCallingStart}
                    onChange={(e) => setPreferredCallingStart(e.target.value)}
                    className="form-input"
                    style={{ height: "36px", borderRadius: "6px", fontSize: "0.82rem" }}
                  />
                </div>
                <div>
                  <label className="form-label" htmlFor="call-end" style={{ fontSize: "0.75rem" }}>
                    Preferred End
                  </label>
                  <input
                    id="call-end"
                    type="time"
                    value={preferredCallingEnd}
                    onChange={(e) => setPreferredCallingEnd(e.target.value)}
                    className="form-input"
                    style={{ height: "36px", borderRadius: "6px", fontSize: "0.82rem" }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
            <button type="submit" disabled={saving} className="btn btn-primary" style={{ borderRadius: "8px", fontWeight: 700 }}>
              {saving ? "Saving..." : "Save Channel Preferences"}
            </button>

            <button
              type="button"
              onClick={handleSendWhatsAppNow}
              disabled={sendingWa || !phoneNumber.trim()}
              className="btn btn-secondary"
              style={{ borderRadius: "8px", fontWeight: 700 }}
            >
              {sendingWa ? "Sending WhatsApp..." : "💬 Send WhatsApp Check-in Now"}
            </button>

            <button
              type="button"
              onClick={handleTriggerBolnaCallNow}
              disabled={triggeringCall || !phoneNumber.trim()}
              className="btn btn-secondary"
              style={{ borderRadius: "8px", fontWeight: 700 }}
            >
              {triggeringCall ? "Calling via Bolna..." : "📞 Trigger Bolna AI Call Now"}
            </button>

            {!sub?.whatsAppEnabled && (
              <Link href="/beta" className="text-xs" style={{ color: "var(--accent-primary)", fontWeight: 700 }}>
                Unlock in ₹99 Platinum Beta &rarr;
              </Link>
            )}
          </div>

          {((data?.recentCalls && data.recentCalls.length > 0) ||
            (data?.recentWhatsapp && data.recentWhatsapp.length > 0)) && (
            <div
              style={{
                marginTop: "20px",
                paddingTop: "16px",
                borderTop: "1px solid var(--border-subtle)",
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                gap: "16px",
              }}
            >
              <div>
                <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", marginBottom: "8px" }}>
                  Recent Bolna.ai Calls
                </div>
                {data.recentCalls.length === 0 ? (
                  <div className="text-xs text-muted">No calls placed yet.</div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    {data.recentCalls.slice(0, 4).map((c: any) => (
                      <div key={c.id} className="text-xs" style={{ color: "var(--text-secondary)", display: "flex", justifyContent: "space-between", gap: "8px" }}>
                        <span>{c.status} ({c.duration_seconds ?? c.durationSeconds ?? 0}s)</span>
                        <span style={{ color: "var(--text-muted)" }}>
                          {new Date(c.created_at || c.createdAt).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", marginBottom: "8px" }}>
                  Recent Meta WhatsApp Check-ins
                </div>
                {data.recentWhatsapp.length === 0 ? (
                  <div className="text-xs text-muted">No WhatsApp messages sent yet.</div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    {data.recentWhatsapp.slice(0, 4).map((w: any) => (
                      <div key={w.id} className="text-xs" style={{ color: "var(--text-secondary)", display: "flex", justifyContent: "space-between", gap: "8px" }}>
                        <span>{w.delivery_status || w.status} ({w.message_type || w.messageType})</span>
                        <span style={{ color: "var(--text-muted)" }}>
                          {new Date(w.created_at || w.createdAt).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </form>
      )}
    </div>
  );
}

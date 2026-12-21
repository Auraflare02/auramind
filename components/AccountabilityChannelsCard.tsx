"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Badge, Button, Card, IconMessage, IconPhone } from "@/components/ui";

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
    } catch (error: unknown) {
      setFeedback({ type: "error", text: error instanceof Error ? error.message : "Error saving communication preferences." });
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
    } catch (error: unknown) {
      setFeedback({ type: "error", text: error instanceof Error ? error.message : "Failed to trigger WhatsApp check-in." });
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
    } catch (error: unknown) {
      setFeedback({ type: "error", text: error instanceof Error ? error.message : "Failed to trigger AI voice call." });
    } finally {
      setTriggeringCall(false);
    }
  };

  const sub = data?.subscription;
  const providers = data?.providers;
  const callElig = data?.callEligibility;

  return (
    <Card id="accountability" variant="panel" padding="28px" style={{ marginBottom: "24px" }}>
      <div className="flex-between" style={{ marginBottom: "10px", alignItems: "flex-start", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            <IconPhone size={18} />
            <h2 style={{ fontSize: "1.25rem", margin: 0 }}>
              Meta WhatsApp Check-ins &amp; Bolna.ai Calling
            </h2>
          </div>
          <p className="text-xs text-secondary" style={{ marginTop: "6px", marginBottom: 0, maxWidth: "600px" }}>
            Connect your phone number and opt in to automated Meta Cloud WhatsApp reminders and Bolna.ai Hindi/English calling. Quiet hours (22:00&ndash;08:00) are enforced automatically.
          </p>
        </div>

        {!loading && sub && (
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <Badge variant={sub.whatsAppEnabled ? "accent" : "glass"}>{sub.planName}</Badge>
            <Badge variant={providers?.whatsappConfigured ? "success" : "glass"}>
              Meta WA: {providers?.whatsappConfigured ? "Ready" : "Env Pending"}
            </Badge>
            <Badge variant={providers?.bolnaConfigured ? "success" : "glass"}>
              Bolna.ai: {providers?.bolnaConfigured ? "Ready" : "Env Pending"}
            </Badge>
          </div>
        )}
      </div>

      {feedback && (
        <div className={`alert ${feedback.type === "success" ? "alert-success" : "alert-error"}`} style={{ margin: "16px 0" }}>
          {feedback.text}
        </div>
      )}

      {loading ? (
        <div style={{ padding: "20px 0", textAlign: "center" }}>
          <span className="text-xs text-muted">Loading accountability channel preferences...</span>
        </div>
      ) : (
        <form onSubmit={handleSave} style={{ marginTop: "20px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "16px", marginBottom: "18px" }}>
            <div>
              <label className="form-label" htmlFor="acc-phone">WhatsApp &amp; Calling Phone</label>
              <input
                id="acc-phone"
                type="tel"
                placeholder="+91 98765 43210"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="am-input"
              />
              <span className="text-xs text-muted" style={{ display: "block", marginTop: "4px" }}>
                10-digit Indian numbers default to +91.
              </span>
            </div>

            <div>
              <label className="form-label" htmlFor="acc-lang">Preferred AI Language</label>
              <select
                id="acc-lang"
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value === "en" ? "en" : "hi")}
                className="am-select"
              >
                <option value="hi">Hindi / Hinglish</option>
                <option value="en">English</option>
              </select>
            </div>

            <div>
              <label className="form-label" htmlFor="acc-tz">Timezone (Quiet 22:00&ndash;08:00)</label>
              <select
                id="acc-tz"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="am-select"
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

          <div className="grid-2" style={{ marginBottom: "20px" }}>
            <div className="am-card-glass" style={{ padding: "18px" }}>
              <div className="flex-between" style={{ marginBottom: "8px" }}>
                <strong style={{ fontSize: "0.94rem", color: "var(--text-display)", display: "inline-flex", alignItems: "center", gap: "8px" }}>
                  <IconMessage size={16} />
                  <span>Meta WhatsApp Check-ins</span>
                </strong>
                <Button
                  variant={whatsappOptIn ? "accent" : "glass"}
                  size="sm"
                  onClick={() => setWhatsappOptIn((v) => !v)}
                >
                  {whatsappOptIn ? "Opted In" : "Opted Out"}
                </Button>
              </div>
              <p className="text-xs text-secondary" style={{ margin: "0 0 12px" }}>
                {sub?.whatsAppEnabled
                  ? providers?.whatsappWindowOpen
                    ? "24-hour Meta session window is OPEN for check-ins."
                    : "Send 'Hi' to your Meta Business number (or add an approved template) to open the 24h window."
                  : "Requires Platinum Beta, Platinum, or Diamond plan."}
              </p>

              <div>
                <label className="form-label" htmlFor="wa-template" style={{ fontSize: "0.78rem" }}>
                  Optional Meta Template Name
                </label>
                <input
                  id="wa-template"
                  type="text"
                  placeholder="e.g. hello_world"
                  value={whatsappTemplateName}
                  onChange={(e) => setWhatsappTemplateName(e.target.value)}
                  className="am-input"
                />
              </div>
            </div>

            <div className="am-card-glass" style={{ padding: "18px" }}>
              <div className="flex-between" style={{ marginBottom: "8px" }}>
                <strong style={{ fontSize: "0.94rem", color: "var(--text-display)", display: "inline-flex", alignItems: "center", gap: "8px" }}>
                  <IconPhone size={16} />
                  <span>Bolna.ai Voice Calls</span>
                </strong>
                <Button
                  variant={callingOptIn ? "accent" : "glass"}
                  size="sm"
                  onClick={() => setCallingOptIn((v) => !v)}
                >
                  {callingOptIn ? "Opted In" : "Opted Out"}
                </Button>
              </div>
              <p className="text-xs text-secondary" style={{ margin: "0 0 12px" }}>
                {sub && sub.aiCallsAllowance > 0
                  ? `Allowance: ${callElig?.callsRemaining ?? sub.aiCallsAllowance} / ${sub.aiCallsAllowance} left &bull; Max ${callElig?.maxDurationSeconds || 90}s/call.`
                  : "Requires Platinum Beta (20 calls), Platinum (15/mo), or Diamond (25/mo)."}
              </p>

              <div className="grid-2" style={{ gap: "10px" }}>
                <div>
                  <label className="form-label" htmlFor="call-start" style={{ fontSize: "0.78rem" }}>Preferred Start</label>
                  <input
                    id="call-start"
                    type="time"
                    value={preferredCallingStart}
                    onChange={(e) => setPreferredCallingStart(e.target.value)}
                    className="am-input"
                  />
                </div>
                <div>
                  <label className="form-label" htmlFor="call-end" style={{ fontSize: "0.78rem" }}>Preferred End</label>
                  <input
                    id="call-end"
                    type="time"
                    value={preferredCallingEnd}
                    onChange={(e) => setPreferredCallingEnd(e.target.value)}
                    className="am-input"
                  />
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? "Saving..." : "Save Channel Preferences"}
            </Button>
            <Button variant="glass" onClick={handleSendWhatsAppNow} disabled={sendingWa || !phoneNumber.trim()}>
              {sendingWa ? "Sending..." : "Send WhatsApp Check-in"}
            </Button>
            <Button variant="glass" onClick={handleTriggerBolnaCallNow} disabled={triggeringCall || !phoneNumber.trim()}>
              {triggeringCall ? "Calling via Bolna..." : "Trigger Bolna AI Call"}
            </Button>

            {!sub?.whatsAppEnabled && (
              <Link href="/beta" className="text-xs" style={{ color: "var(--accent-primary)", fontWeight: 700, textDecoration: "none" }}>
                Unlock in ₹99 Platinum Beta &rarr;
              </Link>
            )}
          </div>

          {((data?.recentCalls && data.recentCalls.length > 0) ||
            (data?.recentWhatsapp && data.recentWhatsapp.length > 0)) && (
            <div className="grid-2" style={{ marginTop: "22px", paddingTop: "18px", borderTop: "1px solid var(--border-subtle)" }}>
              <div>
                <div className="text-xs text-muted" style={{ fontWeight: 700, textTransform: "uppercase", marginBottom: "8px" }}>
                  Recent Bolna.ai Calls
                </div>
                {data.recentCalls.length === 0 ? (
                  <div className="text-xs text-muted">No calls placed yet.</div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    {data.recentCalls.slice(0, 4).map((c: any) => (
                      <div key={c.id} className="text-xs flex-between" style={{ color: "var(--text-secondary)" }}>
                        <span>{c.status} ({c.duration_seconds ?? c.durationSeconds ?? 0}s)</span>
                        <span className="text-muted">{new Date(c.created_at || c.createdAt).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <div className="text-xs text-muted" style={{ fontWeight: 700, textTransform: "uppercase", marginBottom: "8px" }}>
                  Recent Meta WhatsApp Check-ins
                </div>
                {data.recentWhatsapp.length === 0 ? (
                  <div className="text-xs text-muted">No WhatsApp messages sent yet.</div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    {data.recentWhatsapp.slice(0, 4).map((w: any) => (
                      <div key={w.id} className="text-xs flex-between" style={{ color: "var(--text-secondary)" }}>
                        <span>{w.delivery_status || w.status} ({w.message_type || w.messageType})</span>
                        <span className="text-muted">{new Date(w.created_at || w.createdAt).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </form>
      )}
    </Card>
  );
}

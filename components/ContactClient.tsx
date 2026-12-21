"use client";

import { useState } from "react";
import { Button, ButtonLink, Card, IconCheck, IconMessage, IconShield, IconSparkles } from "@/components/ui";

export default function ContactClient() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "general",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;
    setBusy(true);

    setTimeout(() => {
      setBusy(false);
      setSubmitted(true);
    }, 600);
  };

  return (
    <div className="am-split-12" style={{ gap: "36px" }}>
      <Card variant="panel" padding="36px">
        <h2 style={{ fontSize: "1.5rem", marginBottom: "8px" }}>Send a Direct Message</h2>
        <p style={{ fontSize: "0.92rem", marginBottom: "24px" }}>
          Questions on 30-day timetables, subscriptions, or WhatsApp / AI calling? Reach our team below.
        </p>

        {submitted ? (
          <div className="am-card-glass" style={{ padding: "28px", textAlign: "center", borderColor: "var(--success-border)" }}>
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
                margin: "0 auto 12px",
              }}
            >
              <IconCheck size={22} />
            </div>
            <h3 style={{ fontSize: "1.2rem", color: "var(--success)", marginBottom: "8px" }}>
              Message Received
            </h3>
            <p style={{ margin: "0 0 18px", fontSize: "0.9rem" }}>
              Thank you, {formData.name}. Our team has received your inquiry.
            </p>
            <Button
              variant="glass"
              size="sm"
              onClick={() => {
                setSubmitted(false);
                setFormData({ name: "", email: "", subject: "general", message: "" });
              }}
            >
              Send Another Note
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            <div>
              <label className="form-label" htmlFor="contactName">
                Your Name <span style={{ color: "var(--accent-primary)" }}>*</span>
              </label>
              <input
                id="contactName"
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Ridham"
                className="am-input"
              />
            </div>

            <div>
              <label className="form-label" htmlFor="contactEmail">
                Email Address <span style={{ color: "var(--accent-primary)" }}>*</span>
              </label>
              <input
                id="contactEmail"
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="you@example.com"
                className="am-input"
              />
            </div>

            <div>
              <label className="form-label" htmlFor="contactSubject">
                Inquiry Topic
              </label>
              <select
                id="contactSubject"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                className="am-select"
              >
                <option value="general">General Question</option>
                <option value="subscription">Subscription &amp; Pricing (Gold, Platinum, Diamond)</option>
                <option value="features">Feature Request &amp; Feedback</option>
                <option value="technical">Technical Support</option>
                <option value="partnership">Partnership &amp; Press</option>
              </select>
            </div>

            <div>
              <label className="form-label" htmlFor="contactMessage">
                Your Message <span style={{ color: "var(--accent-primary)" }}>*</span>
              </label>
              <textarea
                id="contactMessage"
                required
                rows={4}
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="How can the AuraMind team assist you today?"
                className="am-textarea"
              />
            </div>

            <Button type="submit" variant="primary" size="lg" fullWidth arrowBadge disabled={busy}>
              {busy ? "Sending Message..." : "Submit Message"}
            </Button>
          </form>
        )}
      </Card>

      <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
        <Card variant="interactive" padding="26px">
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" }}>
            <div className="bento-card-icon">
              <IconSparkles size={18} />
            </div>
            <h3 style={{ fontSize: "1.15rem", margin: 0 }}>Instant AI Assistant (24/7)</h3>
          </div>
          <p style={{ fontSize: "0.88rem", marginBottom: "16px" }}>
            Need immediate help planning a goal, tuning your focus schedule, or troubleshooting timetables? Ask your AI coach directly inside AuraMind.
          </p>
          <ButtonLink href="/chat" variant="glass" size="sm">
            Open AI Assistant &rarr;
          </ButtonLink>
        </Card>

        <Card variant="interactive" padding="26px">
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" }}>
            <div className="bento-card-icon">
              <IconMessage size={18} />
            </div>
            <h3 style={{ fontSize: "1.15rem", margin: 0 }}>Live Community Chat</h3>
          </div>
          <p style={{ fontSize: "0.88rem", marginBottom: "16px" }}>
            Connect directly with fellow learners, compare accountability streaks, and ask community members for advice.
          </p>
          <ButtonLink href="/community" variant="glass" size="sm">
            Enter World Chat &rarr;
          </ButtonLink>
        </Card>

        <Card variant="interactive" padding="26px">
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" }}>
            <div className="bento-card-icon">
              <IconShield size={18} />
            </div>
            <h3 style={{ fontSize: "1.15rem", margin: 0 }}>Direct Email &amp; Source</h3>
          </div>
          <p style={{ fontSize: "0.88rem", marginBottom: "16px" }}>
            Billing or urgent UPI reconciliation inquiries can always be sent to{" "}
            <a href="mailto:ridhx02@gmail.com" style={{ color: "var(--accent-primary)" }}>
              ridhx02@gmail.com
            </a>
            .
          </p>
          <a
            href="https://github.com/Auraflare02/auramind"
            target="_blank"
            rel="noopener noreferrer"
            className="am-btn am-btn-glass am-btn-sm"
          >
            GitHub Repository &rarr;
          </a>
        </Card>
      </div>
    </div>
  );
}

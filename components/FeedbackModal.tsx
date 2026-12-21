"use client";

import { useState } from "react";
import { FeedbackCategory, FeedbackPriority } from "@/lib/feedback/types";
import { Button, IconCheck, Modal } from "@/components/ui";

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultCategory?: FeedbackCategory;
  defaultFeature?: string;
}

export default function FeedbackModal({
  isOpen,
  onClose,
  defaultCategory = "bug",
  defaultFeature = "",
}: FeedbackModalProps) {
  const [category, setCategory] = useState<FeedbackCategory>(defaultCategory);
  const [feature, setFeature] = useState(defaultFeature);
  const [description, setDescription] = useState("");
  const [satisfactionRating, setSatisfactionRating] = useState<number>(5);
  const [priority, setPriority] = useState<FeedbackPriority>("medium");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");

    if (!description.trim() || description.trim().length < 5) {
      setSubmitError("Please write at least a few words describing your experience or issue.");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          feature: feature.trim() || undefined,
          description: description.trim(),
          satisfactionRating,
          priority,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit feedback.");
      }

      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        setDescription("");
        onClose();
      }, 1800);
    } catch (error: unknown) {
      setSubmitError(error instanceof Error ? error.message : "Failed to submit feedback. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Beta Feedback & Bug Report"
      subtitle="Submissions go directly to the engineering team to sharpen AuraMind for all 100 beta users."
    >
      {isSuccess ? (
        <div style={{ textAlign: "center", padding: "32px 12px" }}>
          <div
            style={{
              width: "56px",
              height: "56px",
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
            <IconCheck size={24} />
          </div>
          <h4 style={{ fontSize: "1.2rem", color: "var(--success)", marginBottom: "8px" }}>
            Feedback Received
          </h4>
          <p style={{ margin: 0, fontSize: "0.9rem" }}>
            Thank you for helping improve AuraMind.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          {submitError && <div className="alert alert-error" style={{ margin: 0 }}>{submitError}</div>}

          <div>
            <label className="form-label" htmlFor="fbCategory">Category</label>
            <select
              id="fbCategory"
              value={category}
              onChange={(e) => setCategory(e.target.value as FeedbackCategory)}
              className="am-select"
            >
              <option value="bug">Bug / Technical Error</option>
              <option value="ai_quality">AI Plan Quality / Accuracy</option>
              <option value="timetable">30-Day Timetable Feedback</option>
              <option value="performance">Speed / Performance</option>
              <option value="ux">Design / User Experience</option>
              <option value="feature_request">Feature Request</option>
              <option value="other">General Feedback</option>
            </select>
          </div>

          <div>
            <label className="form-label" htmlFor="fbFeature">Affected Feature (Optional)</label>
            <input
              id="fbFeature"
              type="text"
              placeholder="e.g. Goal Wizard, Timer, Timetable, Login"
              value={feature}
              onChange={(e) => setFeature(e.target.value)}
              className="am-input"
            />
          </div>

          <div>
            <label className="form-label">Severity</label>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "8px" }}>
              {(["low", "medium", "high", "critical"] as FeedbackPriority[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={`chip-option ${priority === p ? "selected" : ""}`}
                  style={{ fontSize: "0.78rem", textTransform: "uppercase", fontWeight: 700 }}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="form-label">Satisfaction Rating (1-5)</label>
            <div style={{ display: "flex", gap: "8px" }}>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setSatisfactionRating(star)}
                  className={`chip-option ${satisfactionRating === star ? "selected" : ""}`}
                  style={{ padding: "8px 14px", fontWeight: 700 }}
                >
                  {star} ★
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="form-label" htmlFor="fbDesc">
              Details &amp; Steps to Reproduce <span style={{ color: "var(--accent-primary)" }}>*</span>
            </label>
            <textarea
              id="fbDesc"
              required
              rows={4}
              placeholder="What happened, and what did you expect instead?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="am-textarea"
            />
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "4px" }}>
            <Button variant="glass" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" arrowBadge disabled={isSubmitting}>
              {isSubmitting ? "Sending..." : "Submit Beta Feedback"}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}

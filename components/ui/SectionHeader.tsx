import React from "react";
import Link from "next/link";
import { IconArrowRight } from "./Icons";

interface SectionHeaderProps {
  eyebrow?: string;
  titlePrimary: string;
  titleHighlight?: string;
  highlightTone?: "accent" | "dim";
  description?: string;
  actionHref?: string;
  actionLabel?: string;
  align?: "left" | "center";
  as?: "h1" | "h2";
  className?: string;
}

export function SectionHeader({
  eyebrow,
  titlePrimary,
  titleHighlight,
  highlightTone = "accent",
  description,
  actionHref,
  actionLabel,
  align = "left",
  as = "h2",
  className = "",
}: SectionHeaderProps) {
  const HeadingTag = as;

  const isCentered = align === "center";

  return (
    <div
      className={className}
      style={{
        display: "flex",
        flexDirection: isCentered ? "column" : "row",
        flexWrap: "wrap",
        alignItems: isCentered ? "center" : "flex-end",
        justifyContent: isCentered ? "center" : "space-between",
        textAlign: isCentered ? "center" : "left",
        gap: "20px",
        marginBottom: "40px",
      }}
    >
      <div style={{ maxWidth: isCentered ? "760px" : "720px" }}>
        {eyebrow && (
          <div
            className="am-eyebrow"
            style={{
              marginBottom: "14px",
              justifyContent: isCentered ? "center" : "flex-start",
            }}
          >
            <span className="am-pulse-dot" />
            <span>{eyebrow}</span>
          </div>
        )}

        <HeadingTag
          className={as === "h1" ? "display-title" : undefined}
          style={{
            fontSize:
              as === "h1"
                ? "clamp(2.5rem, 5.4vw, 4.75rem)"
                : "clamp(2rem, 4.2vw, 3.75rem)",
            lineHeight: 0.96,
            letterSpacing: "-0.036em",
            fontStretch: "114%",
            margin: 0,
            color: "var(--text-display)",
          }}
        >
          <span>{titlePrimary}</span>
          {titleHighlight && (
            <>
              {" "}
              <span
                style={{
                  color:
                    highlightTone === "dim"
                      ? "var(--text-dim)"
                      : "var(--accent-primary)",
                }}
              >
                {titleHighlight}
              </span>
            </>
          )}
        </HeadingTag>

        {description && (
          <p
            style={{
              marginTop: "16px",
              fontSize: "clamp(0.95rem, 1.25vw, 1.08rem)",
              color: "var(--text-secondary)",
              lineHeight: 1.62,
              maxWidth: "620px",
              marginLeft: isCentered ? "auto" : undefined,
              marginRight: isCentered ? "auto" : undefined,
            }}
          >
            {description}
          </p>
        )}
      </div>

      {actionHref && actionLabel && (
        <Link
          href={actionHref}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            fontSize: "0.9rem",
            fontWeight: 600,
            color: "var(--text-display)",
            textDecoration: "none",
            padding: "8px 14px",
            borderRadius: "9999px",
            backgroundColor: "var(--glass-2)",
            border: "1px solid var(--border-subtle)",
            transition: "all var(--transition-fast)",
          }}
        >
          <span>{actionLabel}</span>
          <IconArrowRight size={15} />
        </Link>
      )}
    </div>
  );
}

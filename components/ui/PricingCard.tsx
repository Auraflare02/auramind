import React from "react";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { IconCheck } from "./Icons";

interface PricingCardProps {
  kicker: string;
  name: string;
  tagline: string;
  priceDisplay: string;
  pricePeriod: string;
  statusLabel?: string;
  chips: string[];
  features: string[];
  ctaLabel: string;
  featured?: boolean;
  isCurrentPlan?: boolean;
  onSelect: () => void;
}

export function PricingCard({
  kicker,
  name,
  tagline,
  priceDisplay,
  pricePeriod,
  statusLabel,
  chips,
  features,
  ctaLabel,
  featured = false,
  isCurrentPlan = false,
  onSelect,
}: PricingCardProps) {
  return (
    <div
      className={
        featured
          ? "am-card am-card-featured am-card-interactive"
          : "am-card am-card-interactive"
      }
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        height: "100%",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Subtle radial top corner bloom matching store cards */}
      {featured && (
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            top: "-60px",
            right: "-40px",
            width: "220px",
            height: "180px",
            background: "radial-gradient(closest-side, var(--accent-muted), transparent)",
            filter: "blur(28px)",
            pointerEvents: "none",
          }}
        />
      )}

      <div>
        {/* Card Top Meta Row */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
            marginBottom: "18px",
          }}
        >
          <span
            style={{
              fontSize: "0.78rem",
              fontWeight: 700,
              color: "var(--accent-primary)",
              letterSpacing: "0.02em",
            }}
          >
            {kicker}
          </span>
          {statusLabel && (
            <Badge variant={featured ? "accent" : "glass"} dot={featured}>
              {statusLabel}
            </Badge>
          )}
        </div>

        {/* Plan Heading & Store-Style Price */}
        <h3
          style={{
            fontSize: "1.6rem",
            color: "var(--text-display)",
            marginBottom: "6px",
          }}
        >
          {name}
        </h3>
        <p style={{ fontSize: "0.875rem", color: "var(--text-secondary)", marginBottom: "22px" }}>
          {tagline}
        </p>

        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            gap: "8px",
            marginBottom: "20px",
            paddingBottom: "20px",
            borderBottom: "1px solid var(--border-subtle)",
          }}
        >
          <span
            className="font-display"
            style={{
              fontSize: "clamp(2rem, 3vw, 2.5rem)",
              fontWeight: 800,
              letterSpacing: "-0.04em",
              color: "var(--text-display)",
              lineHeight: 1,
            }}
          >
            {priceDisplay}
          </span>
          <span style={{ fontSize: "0.85rem", color: "var(--text-muted)", fontWeight: 500 }}>
            {pricePeriod}
          </span>
        </div>

        {/* Quota Chips Row (mirrors QBCORE/ESX framework pills) */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "20px" }}>
          {chips.map((chip) => (
            <span
              key={chip}
              className="font-mono"
              style={{
                fontSize: "0.7rem",
                fontWeight: 600,
                padding: "4px 10px",
                borderRadius: "9999px",
                backgroundColor: "var(--glass-2)",
                border: "1px solid var(--border-subtle)",
                color: "var(--text-secondary)",
                letterSpacing: "0.02em",
              }}
            >
              {chip}
            </span>
          ))}
        </div>

        {/* Features List */}
        <ul
          style={{
            listStyle: "none",
            display: "flex",
            flexDirection: "column",
            gap: "10px",
            marginBottom: "28px",
          }}
        >
          {features.map((feat) => (
            <li
              key={feat}
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: "10px",
                fontSize: "0.875rem",
                color: "var(--text-primary)",
                lineHeight: 1.45,
              }}
            >
              <span
                style={{
                  color: "var(--accent-primary)",
                  marginTop: "2px",
                  flexShrink: 0,
                }}
              >
                <IconCheck size={15} />
              </span>
              <span>{feat}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Store-Style Action Button */}
      <Button
        variant={isCurrentPlan ? "glass" : featured ? "accent" : "primary"}
        size="lg"
        fullWidth
        arrowBadge={!isCurrentPlan}
        disabled={isCurrentPlan}
        onClick={onSelect}
      >
        {isCurrentPlan ? "Current Active Plan" : ctaLabel}
      </Button>
    </div>
  );
}

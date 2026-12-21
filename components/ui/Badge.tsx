import React from "react";

export type BadgeVariant =
  | "accent"
  | "bone"
  | "urgent"
  | "glass"
  | "success"
  | "warning"
  | "error";

interface BadgeProps {
  variant?: BadgeVariant;
  dot?: boolean;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

export function Badge({
  variant = "accent",
  dot = false,
  className = "",
  style,
  children,
}: BadgeProps) {
  const variantClass =
    variant === "bone"
      ? "am-badge-bone"
      : variant === "urgent"
      ? "am-badge-urgent"
      : variant === "glass"
      ? "am-badge-glass"
      : variant === "success"
      ? "am-badge-success"
      : variant === "warning"
      ? "am-badge-warning"
      : variant === "error"
      ? "am-badge-error"
      : "am-badge-accent";

  return (
    <span
      className={["am-badge", variantClass, className].filter(Boolean).join(" ")}
      style={style}
    >
      {dot && <span className="am-pulse-dot" />}
      {children}
    </span>
  );
}

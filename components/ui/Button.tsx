import React from "react";
import Link from "next/link";
import { IconArrowRight } from "./Icons";

export type ButtonVariant = "primary" | "accent" | "glass" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

interface SharedButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  glow?: boolean;
  arrowBadge?: boolean;
  fullWidth?: boolean;
  className?: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}

function getButtonClassNames({
  variant = "primary",
  size = "md",
  glow = true,
  className = "",
}: Pick<SharedButtonProps, "variant" | "size" | "glow" | "className">) {
  const variantClass =
    variant === "primary"
      ? "am-btn-primary"
      : variant === "accent"
      ? "am-btn-accent"
      : variant === "glass"
      ? "am-btn-glass"
      : variant === "danger"
      ? "am-btn-danger"
      : "am-btn-ghost";

  const sizeClass =
    size === "sm" ? "am-btn-sm" : size === "lg" ? "am-btn-lg" : "";

  const glowClass = glow && variant === "primary" ? "am-btn-glow" : "";

  return ["am-btn", variantClass, sizeClass, glowClass, className]
    .filter(Boolean)
    .join(" ");
}

export function Button({
  variant = "primary",
  size = "md",
  glow = true,
  arrowBadge = false,
  fullWidth = false,
  className = "",
  children,
  style,
  type = "button",
  ...rest
}: SharedButtonProps & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type={type}
      className={getButtonClassNames({ variant, size, glow, className })}
      style={{
        width: fullWidth ? "100%" : undefined,
        justifyContent: arrowBadge && fullWidth ? "space-between" : "center",
        paddingRight: arrowBadge ? "10px" : undefined,
        ...style,
      }}
      {...rest}
    >
      <span>{children}</span>
      {arrowBadge && (
        <span className="am-btn-circle-badge">
          <IconArrowRight size={14} />
        </span>
      )}
    </button>
  );
}

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  glow = true,
  arrowBadge = false,
  fullWidth = false,
  className = "",
  children,
  style,
  onClick,
  ariaLabel,
}: SharedButtonProps & {
  href: string;
  onClick?: () => void;
  ariaLabel?: string;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-label={ariaLabel}
      className={getButtonClassNames({ variant, size, glow, className })}
      style={{
        width: fullWidth ? "100%" : undefined,
        justifyContent: arrowBadge && fullWidth ? "space-between" : "center",
        paddingRight: arrowBadge ? "10px" : undefined,
        ...style,
      }}
    >
      <span>{children}</span>
      {arrowBadge && (
        <span className="am-btn-circle-badge">
          <IconArrowRight size={14} />
        </span>
      )}
    </Link>
  );
}

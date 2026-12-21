import React from "react";

export type CardVariant = "panel" | "interactive" | "featured" | "glass";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  padding?: string;
  children: React.ReactNode;
}

export function Card({
  variant = "panel",
  padding,
  className = "",
  style,
  children,
  ...rest
}: CardProps) {
  const baseClass =
    variant === "featured"
      ? "am-card am-card-featured"
      : variant === "interactive"
      ? "am-card am-card-interactive"
      : variant === "glass"
      ? "am-card-glass"
      : "am-card";

  return (
    <div
      className={[baseClass, className].filter(Boolean).join(" ")}
      style={{
        padding: padding || undefined,
        ...style,
      }}
      {...rest}
    >
      {children}
    </div>
  );
}

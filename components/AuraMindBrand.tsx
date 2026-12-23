import React from "react";
import Link from "next/link";

interface AuraMindLogoProps {
  href?: string;
  height?: number;
  fontSize?: string | number;
  className?: string;
  showText?: boolean;
  compactOnMobile?: boolean;
}

export function AuraMindWordmark({
  height = 18,
  className = "",
  alt = "AuraMind",
  fluid = false,
}: {
  height?: number;
  className?: string;
  alt?: string;
  fluid?: boolean;
}) {
  return (
    <>
      <img
        src="/brand/auramind-wordmark.png?v=4"
        alt={alt}
        className={`auramind-wordmark auramind-wordmark-dark ${className}`.trim()}
        style={fluid ? undefined : { height: `${height}px` }}
      />
      <img
        src="/brand/auramind-wordmark-light.png?v=4"
        alt={alt}
        className={`auramind-wordmark auramind-wordmark-light ${className}`.trim()}
        style={fluid ? undefined : { height: `${height}px` }}
      />
    </>
  );
}

export function AuraMindLogo({
  href = "/",
  height = 30,
  fontSize,
  className = "",
  showText = true,
  compactOnMobile = false,
}: AuraMindLogoProps) {
  const wordmarkHeight = fontSize
    ? typeof fontSize === "number"
      ? fontSize
      : Math.round(height * 0.62)
    : Math.max(15, Math.round(height * 0.62));

  const content = (
    <div
      className={`auramind-brand-wrapper ${className}`}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "10px",
        verticalAlign: "middle",
        userSelect: "none",
      }}
    >
      <img
        src="/brand/auramind-symbol.png?v=3"
        alt="AuraMind logo"
        className="auramind-logo-mark"
        style={{
          height: `${height}px`,
          width: `${height}px`,
          objectFit: "contain",
          display: "inline-block",
          flexShrink: 0,
        }}
      />

      {showText && (
        <AuraMindWordmark
          height={wordmarkHeight}
          className={compactOnMobile ? "auramind-text-responsive" : ""}
        />
      )}
    </div>
  );

  if (href) {
    return (
      <Link
        href={href}
        style={{
          display: "inline-flex",
          alignItems: "center",
          textDecoration: "none",
          outline: "none",
        }}
        aria-label="AuraMind Home"
      >
        {content}
      </Link>
    );
  }

  return content;
}

interface AuraMindSymbolProps {
  size?: number;
  className?: string;
  alt?: string;
}

export function AuraMindSymbol({
  size = 32,
  className = "",
  alt = "AuraMind symbol",
}: AuraMindSymbolProps) {
  return (
    <img
      src="/brand/auramind-symbol.png?v=3"
      alt={alt}
      className={className ? `auramind-logo-mark ${className}` : "auramind-logo-mark"}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        objectFit: "contain",
        display: "inline-block",
        verticalAlign: "middle",
        flexShrink: 0,
      }}
    />
  );
}

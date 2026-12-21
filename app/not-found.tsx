import Link from "next/link";
import { ButtonLink, Badge } from "@/components/ui";

export default function NotFound() {
  return (
    <section
      className="am-section-glow"
      style={{
        minHeight: "76vh",
        display: "flex",
        alignItems: "center",
        padding: "72px 0",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div className="container" style={{ maxWidth: "820px", textAlign: "center", position: "relative", zIndex: 1 }}>
        <div style={{ marginBottom: "20px" }}>
          <Badge variant="accent" dot>
            404 &bull; Route Not Found
          </Badge>
        </div>

        <h1
          className="display-title"
          style={{
            fontSize: "clamp(3.2rem, 9vw, 6.5rem)",
            lineHeight: 0.92,
            marginBottom: "20px",
          }}
        >
          <span style={{ color: "var(--text-display)" }}>Off track.</span>{" "}
          <span style={{ color: "var(--accent-primary)" }}>Let&rsquo;s reset.</span>
        </h1>

        <p
          className="lead"
          style={{
            maxWidth: "560px",
            margin: "0 auto 36px",
            color: "var(--text-secondary)",
          }}
        >
          This page doesn&rsquo;t exist or may have moved. Jump straight back into your AI accountability workspace or explore our ₹99 Beta program.
        </p>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "center",
            gap: "14px",
            marginBottom: "40px",
          }}
        >
          <ButtonLink href="/" variant="primary" size="lg" arrowBadge>
            Back to AuraMind
          </ButtonLink>
          <ButtonLink href="/dashboard" variant="glass" size="lg">
            Open Dashboard
          </ButtonLink>
          <ButtonLink href="/pricing" variant="ghost" size="lg">
            View Plans
          </ButtonLink>
        </div>

        <div
          className="am-card"
          style={{
            display: "inline-flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: "20px",
            padding: "14px 24px",
            borderRadius: "9999px",
          }}
        >
          <Link href="/beta" style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--accent-primary)", textDecoration: "none" }}>
            ₹99 Platinum Beta
          </Link>
          <Link href="/features" style={{ fontSize: "0.85rem", color: "var(--text-secondary)", textDecoration: "none" }}>
            Features
          </Link>
          <Link href="/faq" style={{ fontSize: "0.85rem", color: "var(--text-secondary)", textDecoration: "none" }}>
            FAQ
          </Link>
          <Link href="/contact" style={{ fontSize: "0.85rem", color: "var(--text-secondary)", textDecoration: "none" }}>
            Support
          </Link>
        </div>
      </div>
    </section>
  );
}

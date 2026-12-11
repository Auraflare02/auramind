import type { Metadata } from "next";
import Link from "next/link";
import { constructMetadata, getBreadcrumbSchema } from "@/lib/seo/config";
import JsonLd from "@/components/seo/JsonLd";

export const metadata: Metadata = constructMetadata({
  title: "Terms & Conditions – AURAMIND AI (LumoraXstudio)",
  description:
    "Terms and Conditions for AURAMIND AI, operated by LumoraXstudio. Covers eligibility, features, plans, cancellations, refunds, AI transparency, acceptable use, and DPDP Act 2023 rights.",
  path: "/terms",
});

export default function TermsPage() {
  const breadcrumbs = getBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Terms & Conditions", path: "/terms" },
  ]);

  return (
    <div style={{ backgroundColor: "var(--bg-primary)", minHeight: "100vh", padding: "48px 0 80px" }}>
      <JsonLd data={breadcrumbs} />
      <div className="container" style={{ maxWidth: "860px" }}>
        {/* HEADER BREADCRUMB */}
        <div style={{ marginBottom: "24px", display: "flex", alignItems: "center", gap: "8px", fontSize: "0.85rem" }}>
          <Link href="/" style={{ color: "var(--text-muted)", textDecoration: "none" }}>
            Home
          </Link>
          <span style={{ color: "var(--border-default)" }}>/</span>
          <span style={{ color: "var(--accent-primary)", fontWeight: 600 }}>Terms &amp; Conditions</span>
        </div>

        {/* HERO TITLE & METADATA BLOCK */}
        <div
          style={{
            borderBottom: "1px solid var(--border-default)",
            paddingBottom: "28px",
            marginBottom: "36px",
          }}
        >
          <span
            className="badge badge-yellow"
            style={{ marginBottom: "14px", display: "inline-block", fontSize: "0.75rem", fontWeight: 700 }}
          >
            EFFECTIVE DATE: 10 DECEMBER 2026
          </span>
          <h1
            style={{
              fontSize: "clamp(2rem, 4vw, 2.75rem)",
              fontWeight: 800,
              letterSpacing: "-0.03em",
              color: "var(--text-primary)",
              marginBottom: "16px",
              lineHeight: 1.15,
            }}
          >
            Terms and Conditions &ndash; AURAMIND AI
          </h1>

          <div
            style={{
              backgroundColor: "var(--bg-elevated)",
              border: "1px solid var(--border-default)",
              padding: "16px 20px",
              borderRadius: "10px",
              fontSize: "0.9rem",
              color: "var(--text-secondary)",
              display: "flex",
              flexDirection: "column",
              gap: "6px",
            }}
          >
            <div>
              <strong>Effective Date:</strong> 10 December 2026
            </div>
            <div>
              <strong>Website:</strong>{" "}
              <a
                href="https://auramind-vert.vercel.app/"
                style={{ color: "var(--accent-primary)", textDecoration: "underline", textUnderlineOffset: "2px" }}
              >
                https://auramind-vert.vercel.app/
              </a>
            </div>
            <div>
              <strong>Operated by:</strong> LumoraXstudio
            </div>
            <div>
              <strong>Support Email:</strong>{" "}
              <a
                href="mailto:info.lumoraxstudio@gmail.com"
                style={{ color: "var(--accent-primary)", textDecoration: "underline", textUnderlineOffset: "2px" }}
              >
                info.lumoraxstudio@gmail.com
              </a>
            </div>
          </div>
        </div>

        {/* TABLE OF CONTENTS */}
        <div
          className="card"
          style={{
            padding: "24px 28px",
            marginBottom: "44px",
            backgroundColor: "var(--bg-card)",
            border: "1px solid var(--border-default)",
            borderRadius: "12px",
          }}
        >
          <div
            style={{
              fontSize: "0.85rem",
              fontWeight: 700,
              color: "var(--accent-primary)",
              textTransform: "uppercase",
              letterSpacing: "0.06em",
              marginBottom: "14px",
            }}
          >
            Contents
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              gap: "8px 20px",
              fontSize: "0.875rem",
            }}
          >
            <a href="#agreement" style={{ color: "var(--text-secondary)", textDecoration: "none" }}>1. Agreement to These Terms</a>
            <a href="#eligibility" style={{ color: "var(--text-secondary)", textDecoration: "none" }}>2. Who Can Use AuraMind</a>
            <a href="#what-we-do" style={{ color: "var(--text-secondary)", textDecoration: "none" }}>3. What AuraMind Does</a>
            <a href="#plans-refunds" style={{ color: "var(--text-secondary)", textDecoration: "none" }}>4. Plans, Payments, Cancellations &amp; Refunds</a>
            <a href="#ai-transparency" style={{ color: "var(--text-secondary)", textDecoration: "none" }}>5. AI Transparency &amp; Important Disclaimers</a>
            <a href="#whatsapp-calls" style={{ color: "var(--text-secondary)", textDecoration: "none" }}>6. WhatsApp Check-ins, AI Calls &amp; Third-Party Tools</a>
            <a href="#acceptable-use" style={{ color: "var(--text-secondary)", textDecoration: "none" }}>7. Acceptable Use Rules</a>
            <a href="#ip" style={{ color: "var(--text-secondary)", textDecoration: "none" }}>8. Intellectual Property</a>
            <a href="#data-protection" style={{ color: "var(--text-secondary)", textDecoration: "none" }}>9. Data Protection &amp; Your Rights</a>
            <a href="#grievances" style={{ color: "var(--text-secondary)", textDecoration: "none" }}>10. Grievances &amp; Contact</a>
            <a href="#updates" style={{ color: "var(--text-secondary)", textDecoration: "none" }}>11. Updates to These Terms</a>
          </div>
        </div>

        {/* MAIN BODY SECTIONS */}
        <div style={{ display: "flex", flexDirection: "column", gap: "36px", lineHeight: "1.7", color: "var(--text-secondary)", fontSize: "0.975rem" }}>

          {/* 1 */}
          <section id="agreement">
            <h2 style={{ fontSize: "1.35rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "12px" }}>
              1. Agreement to These Terms
            </h2>
            <p>
              By creating an account, clicking &ldquo;I Agree,&rdquo; or using AURAMIND AI (&ldquo;AuraMind&rdquo;), you agree to these Terms and Conditions. These Terms form a legally binding electronic contract between you and LumoraXstudio (&ldquo;we,&rdquo; &ldquo;us,&rdquo; or &ldquo;our&rdquo;).
            </p>
            <p style={{ marginBottom: 0 }}>
              Your use of AuraMind is also covered by our separate{" "}
              <Link
                href="/privacy-policy"
                style={{ color: "var(--accent-primary)", fontWeight: 700, textDecoration: "underline", textUnderlineOffset: "2px" }}
              >
                Privacy Policy (https://auramind-vert.vercel.app/privacy-policy)
              </Link>{" "}
              and{" "}
              <Link
                href="/refund-policy"
                style={{ color: "var(--accent-primary)", fontWeight: 700, textDecoration: "underline", textUnderlineOffset: "2px" }}
              >
                Refund Policy (https://auramind-vert.vercel.app/refund-policy)
              </Link>
              .
            </p>
          </section>

          {/* 2 */}
          <section id="eligibility">
            <h2 style={{ fontSize: "1.35rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "12px" }}>
              2. Who Can Use AuraMind
            </h2>
            <ul style={{ paddingLeft: "22px", display: "flex", flexDirection: "column", gap: "10px", margin: 0 }}>
              <li>
                <strong style={{ color: "var(--text-primary)" }}>Age Requirement:</strong> You must be at least 18 years old to create an account or buy a subscription on your own.
              </li>
              <li>
                <strong style={{ color: "var(--text-primary)" }}>Minors:</strong> If you are under 18, you may only use AuraMind with the verifiable consent and supervision of a parent or legal guardian, who is responsible for your account and payments. We do not track or show targeted ads to children.
              </li>
              <li>
                <strong style={{ color: "var(--text-primary)" }}>Account Security:</strong> You can sign in using Google or Email. Your goals, notes, and schedules are private to your account. Keep your login details safe and let us know immediately at{" "}
                <a
                  href="mailto:info.lumoraxstudio@gmail.com"
                  style={{ color: "var(--accent-primary)", textDecoration: "underline" }}
                >
                  info.lumoraxstudio@gmail.com
                </a>{" "}
                if you suspect unauthorized access.
              </li>
            </ul>
          </section>

          {/* 3 */}
          <section id="what-we-do">
            <h2 style={{ fontSize: "1.35rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "12px" }}>
              3. What AuraMind Does
            </h2>
            <p>AuraMind is an AI-powered productivity and accountability assistant. Depending on your plan, it provides:</p>
            <ul style={{ paddingLeft: "22px", display: "flex", flexDirection: "column", gap: "10px", margin: 0 }}>
              <li>
                <strong style={{ color: "var(--text-primary)" }}>30-Day Goal Plans:</strong> AI-generated daily timetables tailored to your schedule across categories like coding, exams, languages, career, business, and fitness.
              </li>
              <li>
                <strong style={{ color: "var(--text-primary)" }}>Focus Tools:</strong> A built-in focus timer, XP tracking, and daily/weekly progress reports.
              </li>
              <li>
                <strong style={{ color: "var(--text-primary)" }}>Adaptive Recovery:</strong> Adjusted schedules when you miss a task.
              </li>
              <li>
                <strong style={{ color: "var(--text-primary)" }}>Check-ins &amp; Coaching:</strong> In-app reminders, a 24/7 AI Coach (&ldquo;Ask AuraMind&rdquo;), and&mdash;on eligible paid plans&mdash;WhatsApp check-ins, Google Calendar sync, and AI voice accountability calls.
              </li>
            </ul>
          </section>

          {/* 4 */}
          <section id="plans-refunds">
            <h2 style={{ fontSize: "1.35rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "12px" }}>
              4. Plans, Payments, Cancellations &amp; Refunds
            </h2>
            <ul style={{ paddingLeft: "22px", display: "flex", flexDirection: "column", gap: "10px", margin: 0 }}>
              <li>
                <strong style={{ color: "var(--text-primary)" }}>Subscription Tiers:</strong> AuraMind offers a 7-day free trial to every user and paid monthly plans (Gold, Platinum, and Diamond). Current prices and feature limits are displayed on our pricing page:{" "}
                <Link
                  href="/pricing"
                  style={{ color: "var(--accent-primary)", fontWeight: 700, textDecoration: "underline", textUnderlineOffset: "2px" }}
                >
                  https://auramind-vert.vercel.app/pricing
                </Link>
                .
              </li>
              <li>
                <strong style={{ color: "var(--text-primary)" }}>Payments:</strong> Payments are processed securely through UPI / verified payment channels (Google Pay, PhonePe, Paytm, BHIM). All applicable fees and billing details are shown before checkout.
              </li>
              <li>
                <strong style={{ color: "var(--text-primary)" }}>Easy Cancellation:</strong> You can cancel a recurring subscription anytime from your Account Dashboard or by emailing{" "}
                <a
                  href="mailto:info.lumoraxstudio@gmail.com"
                  style={{ color: "var(--accent-primary)", textDecoration: "underline" }}
                >
                  info.lumoraxstudio@gmail.com
                </a>{" "}
                before your next billing date. We never charge cancellation fees. You will keep access until the end of your current paid billing cycle.
              </li>
              <li>
                <strong style={{ color: "var(--text-primary)" }}>Refunds:</strong> You are entitled to a full or partial refund if:
                <ul style={{ paddingLeft: "20px", marginTop: "6px", display: "flex", flexDirection: "column", gap: "4px" }}>
                  <li>A core paid feature (like WhatsApp check-ins, Calendar sync, or AI calls) is persistently unavailable due to an issue on our end.</li>
                  <li>The service does not match what was advertised.</li>
                  <li>You were charged twice or billed by mistake.</li>
                </ul>
              </li>
              <li>
                <strong style={{ color: "var(--text-primary)" }}>Refund Timeline:</strong> Approved refunds are returned to your original payment method within 5 to 7 business days.
              </li>
            </ul>
          </section>

          {/* 5 */}
          <section id="ai-transparency">
            <h2 style={{ fontSize: "1.35rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "12px" }}>
              5. AI Transparency &amp; Important Disclaimers
            </h2>
            <ul style={{ paddingLeft: "22px", display: "flex", flexDirection: "column", gap: "10px", margin: 0 }}>
              <li>
                <strong style={{ color: "var(--text-primary)" }}>You Are Talking to AI:</strong> AuraMind&rsquo;s plans, Ask AuraMind chats, and voice accountability calls are powered by artificial intelligence (including Google Gemini AI), not humans. AI voice calls will include a clear notice at the start stating that the caller is an automated AI assistant.
              </li>
              <li>
                <strong style={{ color: "var(--text-primary)" }}>Not Professional Advice:</strong> AuraMind is for general productivity only. It does not provide medical, mental health, legal, tax, or financial advice. AI can make mistakes&mdash;always verify important suggestions and consult a qualified professional when needed.
              </li>
              <li>
                <strong style={{ color: "var(--text-primary)" }}>Your Effort Matters:</strong> AuraMind helps you stay organized, but achieving your goals depends on your own effort and circumstances. We do not guarantee that you will achieve your goals.
              </li>
            </ul>
          </section>

          {/* 6 */}
          <section id="whatsapp-calls">
            <h2 style={{ fontSize: "1.35rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "12px" }}>
              6. WhatsApp Check-ins, AI Calls &amp; Third-Party Tools
            </h2>
            <ul style={{ paddingLeft: "22px", display: "flex", flexDirection: "column", gap: "10px", margin: 0 }}>
              <li>
                <strong style={{ color: "var(--text-primary)" }}>Opt-In Required:</strong> We will only send WhatsApp check-ins or place AI accountability calls if you explicitly opt in and provide your own mobile number. You can pause or opt out anytime through your Dashboard or by emailing{" "}
                <a
                  href="mailto:info.lumoraxstudio@gmail.com"
                  style={{ color: "var(--accent-primary)", textDecoration: "underline" }}
                >
                  info.lumoraxstudio@gmail.com
                </a>
                .
              </li>
              <li>
                <strong style={{ color: "var(--text-primary)" }}>Third-Party Services:</strong> AuraMind relies on trusted third-party tools&mdash;including Google Gemini AI, Supabase, WhatsApp, and Google Calendar. You can disconnect Google or WhatsApp integrations anytime. While we are not responsible for brief outages caused by these third-party providers, your consumer refund rights still apply if paid features remain unavailable.
              </li>
            </ul>
          </section>

          {/* 7 */}
          <section id="acceptable-use">
            <h2 style={{ fontSize: "1.35rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "12px" }}>
              7. Acceptable Use Rules
            </h2>
            <p>You agree not to use AuraMind to:</p>
            <ul style={{ paddingLeft: "22px", display: "flex", flexDirection: "column", gap: "8px", marginBottom: "12px" }}>
              <li>Create, upload, or share illegal, abusive, obscene, harassing, or harmful content (including deepfakes, impersonation, or anything harmful to minors).</li>
              <li>Remove or tamper with AI disclosure notices or labels.</li>
              <li>Scrape, copy, or reverse-engineer the platform, or try to access other users&rsquo; accounts or our databases.</li>
              <li>Bypass subscription limits using bots or multiple fake accounts, or use our messaging/call tools for spam.</li>
            </ul>
            <p style={{ marginBottom: 0 }}>
              <strong style={{ color: "var(--text-primary)" }}>Enforcement:</strong> If you break these rules, we may remove the content, suspend or terminate your account, and&mdash;where required by Indian law&mdash;report violations and share necessary records with law enforcement.
            </p>
          </section>

          {/* 8 */}
          <section id="ip">
            <h2 style={{ fontSize: "1.35rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "12px" }}>
              8. Intellectual Property
            </h2>
            <ul style={{ paddingLeft: "22px", display: "flex", flexDirection: "column", gap: "10px", margin: 0 }}>
              <li>
                <strong style={{ color: "var(--text-primary)" }}>Our Platform:</strong> LumoraXstudio owns the AuraMind website, software, design, logos, and blog content. We give you a personal, non-transferable license to use AuraMind for your own productivity.
              </li>
              <li>
                <strong style={{ color: "var(--text-primary)" }}>Your Content:</strong> You own the goals, notes, and inputs you submit. You give us permission to process this content through our systems solely to run AuraMind for you.
              </li>
              <li>
                <strong style={{ color: "var(--text-primary)" }}>AI Outputs:</strong> You may freely use the 30-day plans, reports, and coaching responses generated for you for personal, non-commercial use. Because AI generates similar plans for similar goals, other users may receive similar outputs.
              </li>
            </ul>
          </section>

          {/* 9 */}
          <section id="data-protection">
            <h2 style={{ fontSize: "1.35rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "12px" }}>
              9. Data Protection &amp; Your Rights
            </h2>
            <p>
              We follow India&rsquo;s Digital Personal Data Protection (DPDP) Act, 2023 and keep your data protected with encryption, access controls, and account isolation. As a user, you have the right to:
            </p>
            <ul style={{ paddingLeft: "22px", display: "flex", flexDirection: "column", gap: "6px", marginBottom: "12px" }}>
              <li>Access a summary of your personal data.</li>
              <li>Correct, update, or delete your personal data.</li>
              <li>Withdraw your consent at any time.</li>
              <li>Nominate someone to exercise your rights in case of incapacity or death.</li>
            </ul>
            <p style={{ marginBottom: 0 }}>
              Because we use cloud and AI providers (like Google and Supabase), your data may be processed outside India in compliance with Indian law.
            </p>
          </section>

          {/* 10 */}
          <section id="grievances">
            <h2 style={{ fontSize: "1.35rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "12px" }}>
              10. Grievances &amp; Contact
            </h2>
            <p>
              If you have questions, complaints, or data protection requests, please contact us by email.
            </p>
            <div style={{ backgroundColor: "var(--bg-card)", border: "1px solid var(--border-default)", borderRadius: "10px", padding: "18px 22px", fontSize: "0.9rem" }}>
              <div>
                <strong>Email:</strong>{" "}
                <a
                  href="mailto:info.lumoraxstudio@gmail.com"
                  style={{ color: "var(--accent-primary)", textDecoration: "underline" }}
                >
                  info.lumoraxstudio@gmail.com
                </a>
              </div>
              <div style={{ marginTop: "6px" }}>
                <strong>Response Time:</strong> We acknowledge complaints within 24 hours and resolve general grievances within 7 days (with faster action for urgent legal or safety takedowns as required by Indian law).
              </div>
            </div>
          </section>

          {/* 11 */}
          <section id="updates">
            <h2 style={{ fontSize: "1.35rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "12px" }}>
              11. Updates to These Terms
            </h2>
            <p style={{ marginBottom: 0 }}>
              We may update these Terms and Conditions from time to time when required. We do not send individual notifications for updates, so please check this page periodically to review the latest version. The &ldquo;Effective Date&rdquo; at the top shows when these Terms were last revised. By continuing to use AuraMind after updates are posted, you agree to the revised Terms.
            </p>
          </section>

        </div>

        {/* BOTTOM NAVIGATION */}
        <div style={{ marginTop: "60px", paddingTop: "24px", borderTop: "1px solid var(--border-default)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
          <Link href="/" className="btn btn-secondary btn-sm" style={{ borderRadius: "8px" }}>
            ← Back to Home
          </Link>
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <Link href="/refund-policy" className="btn btn-secondary btn-sm" style={{ borderRadius: "8px" }}>
              Refund Policy →
            </Link>
            <Link href="/privacy-policy" className="btn btn-secondary btn-sm" style={{ borderRadius: "8px" }}>
              Read Privacy Policy →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AuraMindLogo } from "@/components/AuraMindBrand";
import AuthNav from "@/components/AuthNav";
import { IconChevronDown, IconMenu, IconMessage, IconX } from "@/components/ui/Icons";

interface UserProfile {
  id: string;
  name: string;
  email: string | null;
  avatarUrl: string | null;
  username?: string | null;
  auramindId?: string | null;
}

const ANNOUNCEMENTS = [
  {
    text: "₹99 Platinum Beta Open — 20 Days Full Access (100 Seats Max)",
    href: "/beta",
  },
  {
    text: "Hindi AI Calling + Hourly WhatsApp Check-Ins Now Live",
    href: "/ai-accountability",
  },
  {
    text: "Generate Your Personalized 30-Day Timetable in 60s",
    href: "/#create-goal",
  },
];

export default function Navbar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [plansDropdownOpen, setPlansDropdownOpen] = useState(false);
  const [workspaceDropdownOpen, setWorkspaceDropdownOpen] = useState(false);
  const [announcementIdx, setAnnouncementIdx] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [pendingRequests, setPendingRequests] = useState(0);

  const plansRef = useRef<HTMLDivElement>(null);
  const workspaceRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const nextScrolled = window.scrollY > 16;
      setIsScrolled((prev) => (prev === nextScrolled ? prev : nextScrolled));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setPlansDropdownOpen(false);
    setWorkspaceDropdownOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const timer = setInterval(() => {
      setAnnouncementIdx((prev) => (prev + 1) % ANNOUNCEMENTS.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (plansRef.current && !plansRef.current.contains(e.target as Node)) {
        setPlansDropdownOpen(false);
      }
      if (workspaceRef.current && !workspaceRef.current.contains(e.target as Node)) {
        setWorkspaceDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  useEffect(() => {
    async function loadAuthAndMeta() {
      try {
        const res = await fetch("/api/auth/user");
        if (res.ok) {
          const data = await res.json();
          const u = data.user;
          if (u) {
            setUser({
              id: u.id,
              name:
                data.profile?.full_name ||
                u.user_metadata?.full_name ||
                u.email?.split("@")[0] ||
                "Pioneer",
              email: u.email || null,
              avatarUrl: data.profile?.avatar_url || u.user_metadata?.avatar_url || null,
              username: data.profile?.username,
              auramindId: data.profile?.auramind_id,
            });

            try {
              const fRes = await fetch("/api/friends/data");
              if (fRes.ok) {
                const fData = await fRes.json();
                if (Array.isArray(fData.incomingRequests)) {
                  setPendingRequests(fData.incomingRequests.length);
                }
              }
            } catch {
              // Non-blocking
            }
          } else {
            setUser(null);
          }
        }
      } catch {
        setUser(null);
      }
    }
    loadAuthAndMeta();
  }, [pathname]);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setUser(null);
      setMobileMenuOpen(false);
      window.location.href = "/login";
    } catch {
      window.location.href = "/login";
    }
  };

  const currentAnnouncement = ANNOUNCEMENTS[announcementIdx];

  const isPlansActive =
    pathname.startsWith("/pricing") || pathname.startsWith("/beta");
  const isWorkspaceActive =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/chat") ||
    pathname.startsWith("/friends") ||
    pathname.startsWith("/community") ||
    pathname.startsWith("/settings") ||
    pathname.startsWith("/goal");

  return (
    <>
      {/* TOP STICKY ELECTRIC YELLOW ANNOUNCEMENT BAR */}
      <div className="am-announcement-bar">
        <div
          className="container-wide"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
          }}
        >
          <Link
            href={currentAnnouncement.href}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              color: "inherit",
              textDecoration: "none",
              maxWidth: "82vw",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            <span
              style={{
                width: "6px",
                height: "6px",
                borderRadius: "50%",
                backgroundColor: "currentColor",
                flexShrink: 0,
              }}
            />
            <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
              {currentAnnouncement.text}
            </span>
          </Link>

          <div
            className="hide-on-mobile"
            style={{
              position: "absolute",
              right: "32px",
              display: "flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            {ANNOUNCEMENTS.map((item, idx) => (
              <button
                key={item.text}
                type="button"
                aria-label={`Announcement ${idx + 1}`}
                onClick={() => setAnnouncementIdx(idx)}
                style={{
                  width: idx === announcementIdx ? "16px" : "6px",
                  height: "4px",
                  borderRadius: "9999px",
                  border: "none",
                  backgroundColor:
                    idx === announcementIdx
                      ? "var(--accent-solid-text)"
                      : "rgba(10, 10, 11, 0.3)",
                  cursor: "pointer",
                  transition: "all var(--transition-fast)",
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* FLOATING FROSTED PILL HEADER */}
      <header className={isScrolled ? "am-header scrolled" : "am-header"}>
        <div
          className="container-wide"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            height: "72px",
            gap: "16px",
          }}
        >
          {/* Left: Brand */}
          <AuraMindLogo height={28} compactOnMobile={true} />

          {/* Center: Kaze-Inspired Translucent Capsule Navigation */}
          <nav className="desktop-nav am-nav-pill" aria-label="Main navigation">
            <Link
              href="/"
              className={`am-nav-link ${pathname === "/" ? "active" : ""}`}
            >
              {pathname === "/" && <span className="am-pulse-dot" />}
              <span>Home</span>
            </Link>

            <Link
              href="/features"
              className={`am-nav-link ${pathname.startsWith("/features") ? "active" : ""}`}
            >
              {pathname.startsWith("/features") && <span className="am-pulse-dot" />}
              <span>Features</span>
            </Link>

            {/* Plans & Beta Popover Dropdown */}
            <div ref={plansRef} style={{ position: "relative" }}>
              <button
                type="button"
                onClick={() => {
                  setPlansDropdownOpen((prev) => !prev);
                  setWorkspaceDropdownOpen(false);
                }}
                aria-expanded={plansDropdownOpen}
                className={`am-nav-link ${isPlansActive ? "active" : ""}`}
                style={{ background: isPlansActive ? "var(--glass-3)" : "transparent", border: "none", cursor: "pointer" }}
              >
                {isPlansActive && <span className="am-pulse-dot" />}
                <span>Plans</span>
                <span className="am-badge am-badge-urgent" style={{ padding: "2px 7px", fontSize: "0.66rem" }}>
                  ₹99 Beta
                </span>
                <IconChevronDown size={13} />
              </button>

              {plansDropdownOpen && (
                <div
                  style={{
                    position: "absolute",
                    top: "calc(100% + 12px)",
                    left: "50%",
                    transform: "translateX(-50%)",
                    width: "330px",
                    backgroundColor: "var(--bg-popover)",
                    backdropFilter: "blur(24px)",
                    WebkitBackdropFilter: "blur(24px)",
                    border: "1px solid var(--border-subtle)",
                    borderRadius: "22px",
                    padding: "10px",
                    boxShadow: "var(--shadow-popover)",
                    zIndex: 200,
                  }}
                >
                  <Link
                    href="/beta"
                    onClick={() => setPlansDropdownOpen(false)}
                    style={{
                      display: "block",
                      padding: "12px 14px",
                      borderRadius: "14px",
                      backgroundColor: "var(--accent-muted)",
                      border: "1px solid var(--accent-border)",
                      textDecoration: "none",
                      marginBottom: "6px",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "4px" }}>
                      <span style={{ fontWeight: 700, fontSize: "0.88rem", color: "var(--accent-primary)" }}>
                        ₹99 Platinum Beta Pass
                      </span>
                      <span className="am-badge am-badge-urgent" style={{ padding: "2px 7px", fontSize: "0.65rem" }}>
                        20 Days
                      </span>
                    </div>
                    <p style={{ fontSize: "0.78rem", color: "var(--text-secondary)", margin: 0 }}>
                      One-time access for first 100 beta participants.
                    </p>
                  </Link>

                  <Link
                    href="/pricing"
                    onClick={() => setPlansDropdownOpen(false)}
                    style={{
                      display: "block",
                      padding: "12px 14px",
                      borderRadius: "14px",
                      textDecoration: "none",
                    }}
                  >
                    <div style={{ fontWeight: 700, fontSize: "0.88rem", color: "var(--text-display)", marginBottom: "3px" }}>
                      Monthly Subscriptions
                    </div>
                    <p style={{ fontSize: "0.78rem", color: "var(--text-secondary)", margin: 0 }}>
                      Gold ₹199, Platinum ₹399 (15 calls + WhatsApp) &amp; Diamond.
                    </p>
                  </Link>

                  <Link
                    href="/ai-goal-planner"
                    onClick={() => setPlansDropdownOpen(false)}
                    style={{
                      display: "block",
                      padding: "10px 14px",
                      borderRadius: "14px",
                      textDecoration: "none",
                    }}
                  >
                    <div style={{ fontWeight: 600, fontSize: "0.84rem", color: "var(--text-primary)" }}>
                      AI 30-Day Goal Planner &rarr;
                    </div>
                  </Link>
                </div>
              )}
            </div>

            {/* Workspace & Social Popover Dropdown */}
            <div ref={workspaceRef} style={{ position: "relative" }}>
              <button
                type="button"
                onClick={() => {
                  setWorkspaceDropdownOpen((prev) => !prev);
                  setPlansDropdownOpen(false);
                }}
                aria-expanded={workspaceDropdownOpen}
                className={`am-nav-link ${isWorkspaceActive ? "active" : ""}`}
                style={{ background: isWorkspaceActive ? "var(--glass-3)" : "transparent", border: "none", cursor: "pointer" }}
              >
                {isWorkspaceActive && <span className="am-pulse-dot" />}
                <span>Workspace</span>
                <IconChevronDown size={13} />
              </button>

              {workspaceDropdownOpen && (
                <div
                  style={{
                    position: "absolute",
                    top: "calc(100% + 12px)",
                    left: "50%",
                    transform: "translateX(-50%)",
                    width: "310px",
                    backgroundColor: "var(--bg-popover)",
                    backdropFilter: "blur(24px)",
                    WebkitBackdropFilter: "blur(24px)",
                    border: "1px solid var(--border-subtle)",
                    borderRadius: "22px",
                    padding: "10px",
                    boxShadow: "var(--shadow-popover)",
                    zIndex: 200,
                    display: "flex",
                    flexDirection: "column",
                    gap: "4px",
                  }}
                >
                  {[
                    { href: "/#create-goal", label: "Start 30-Day Goal", desc: "5-step AI plan builder" },
                    { href: "/dashboard", label: "My Dashboard", desc: "Timetable, focus timer & reports" },
                    { href: "/chat", label: "24/7 AI Chatbot", desc: "Direct Gemini guidance anytime" },
                    { href: "/friends", label: "Friends Circle", desc: "Shared goals & direct messages" },
                    { href: "/community", label: "Live World Chat", desc: "Moderated peer accountability" },
                    { href: "/#lookup", label: "Access Request Code", desc: "Resume your saved plan" },
                  ].map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setWorkspaceDropdownOpen(false)}
                      style={{
                        display: "block",
                        padding: "10px 14px",
                        borderRadius: "14px",
                        textDecoration: "none",
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: "0.86rem", color: "var(--text-display)" }}>
                        {item.label}
                      </div>
                      <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                        {item.desc}
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              href="/faq"
              className={`am-nav-link ${pathname.startsWith("/faq") || pathname.startsWith("/contact") ? "active" : ""}`}
            >
              <span>Support</span>
            </Link>
          </nav>

          {/* Right Utility Controls (Desktop) */}
          <div className="desktop-nav" style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <Link
              href="/chat"
              aria-label="Open 24/7 AI Chatbot"
              title="24/7 AI Chatbot"
              style={{
                height: "40px",
                padding: "0 14px",
                borderRadius: "9999px",
                backgroundColor: pathname.startsWith("/chat") ? "var(--glass-3)" : "var(--glass-2)",
                border: "1px solid var(--border-subtle)",
                color: "var(--text-display)",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "7px",
                fontSize: "0.82rem",
                fontWeight: 600,
                whiteSpace: "nowrap",
                textDecoration: "none",
                transition: "all var(--transition-fast)",
              }}
            >
              <IconMessage size={15} />
              <span>24/7 AI Chatbot</span>
            </Link>
            <AuthNav />
          </div>

          {/* Mobile Controls */}
          <div className="mobile-nav-trigger" style={{ display: "none", alignItems: "center", gap: "8px" }}>
            <Link
              href="/chat"
              aria-label="Open 24/7 AI Chatbot"
              title="24/7 AI Chatbot"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                width: "40px",
                height: "40px",
                borderRadius: "9999px",
                backgroundColor: "var(--glass-2)",
                border: "1px solid var(--border-subtle)",
                color: "var(--text-display)",
                textDecoration: "none",
                position: "relative",
              }}
            >
              <IconMessage size={16} />
              <span
                style={{
                  position: "absolute",
                  top: "7px",
                  right: "7px",
                  width: "7px",
                  height: "7px",
                  borderRadius: "50%",
                  backgroundColor: "var(--success)",
                }}
              />
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileMenuOpen}
              style={{
                width: "42px",
                height: "42px",
                borderRadius: "9999px",
                backgroundColor: mobileMenuOpen ? "var(--glass-4)" : "var(--glass-2)",
                border: "1px solid var(--border-subtle)",
                color: "var(--text-display)",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                padding: 0,
              }}
            >
              {mobileMenuOpen ? <IconX size={18} /> : <IconMenu size={18} />}
            </button>
          </div>
        </div>
      </header>

      {/* MOBILE FULL-SCREEN DRAWER */}
      {mobileMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Menu"
          style={{
            position: "fixed",
            top: "112px",
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "var(--drawer-bg)",
            backdropFilter: "blur(24px)",
            WebkitBackdropFilter: "blur(24px)",
            zIndex: 99,
            display: "flex",
            flexDirection: "column",
            overflowY: "auto",
            padding: "20px 20px 96px",
            animation: "mobile-drawer-fade 0.2s ease-out forwards",
          }}
        >
          {user ? (
            <div
              className="am-card"
              style={{
                padding: "16px",
                marginBottom: "18px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "12px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    referrerPolicy="no-referrer"
                    style={{
                      width: "42px",
                      height: "42px",
                      borderRadius: "50%",
                      objectFit: "cover",
                      border: "2px solid var(--accent-primary)",
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: "42px",
                      height: "42px",
                      borderRadius: "50%",
                      backgroundColor: "var(--accent-muted)",
                      border: "1px solid var(--accent-border)",
                      color: "var(--accent-primary)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: 800,
                    }}
                  >
                    {user.name.slice(0, 1).toUpperCase()}
                  </div>
                )}
                <div>
                  <div style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--text-display)" }}>
                    {user.name}
                  </div>
                  <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>
                    {user.username ? `@${user.username}` : user.email}
                  </div>
                </div>
              </div>

              <Link
                href="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="am-btn am-btn-primary am-btn-sm"
              >
                Dashboard
              </Link>
            </div>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "10px",
                marginBottom: "18px",
              }}
            >
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="am-btn am-btn-glass"
              >
                Login
              </Link>
              <Link
                href="/signup"
                onClick={() => setMobileMenuOpen(false)}
                className="am-btn am-btn-primary"
              >
                Sign Up
              </Link>
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <Link
              href="/beta"
              onClick={() => setMobileMenuOpen(false)}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "14px 16px",
                borderRadius: "16px",
                backgroundColor: "var(--accent-muted)",
                border: "1px solid var(--accent-border)",
                color: "var(--accent-primary)",
                textDecoration: "none",
                fontWeight: 700,
                fontSize: "0.95rem",
              }}
            >
              <span>₹99 Platinum Beta Pass</span>
              <span className="am-badge am-badge-urgent">100 Seats</span>
            </Link>

            {[
              { href: "/#create-goal", label: "Start 30-Day Goal", tag: "Instant AI" },
              { href: "/pricing", label: "Subscription Plans", tag: "From ₹199" },
              { href: "/features", label: "Platform Features" },
              { href: "/ai-goal-planner", label: "AI Goal Planner" },
              { href: "/ai-accountability", label: "AI Accountability" },
              { href: "/dashboard", label: "My Dashboard" },
              { href: "/chat", label: "24/7 AI Chatbot", tag: "24/7 AI" },
              {
                href: "/friends",
                label: "Friends & Accountability",
                tag: pendingRequests > 0 ? `${pendingRequests} new` : undefined,
              },
              { href: "/community", label: "Live Community Chat", tag: "Live" },
              { href: "/settings", label: "Settings & Calendar" },
              { href: "/blog", label: "Productivity Blog" },
              { href: "/faq", label: "FAQ & Help" },
              { href: "/about", label: "About AuraMind" },
              { href: "/#lookup", label: "Access Request Code" },
            ].map((item) => (
              <Link
                key={item.href + item.label}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "13px 16px",
                  borderRadius: "16px",
                  backgroundColor: "var(--glass-1)",
                  border: "1px solid var(--border-subtle)",
                  color: "var(--text-primary)",
                  textDecoration: "none",
                  fontWeight: 600,
                  fontSize: "0.92rem",
                }}
              >
                <span>{item.label}</span>
                {item.tag ? (
                  <span className="am-badge am-badge-glass" style={{ fontSize: "0.7rem" }}>
                    {item.tag}
                  </span>
                ) : (
                  <span style={{ color: "var(--text-muted)" }}>&rarr;</span>
                )}
              </Link>
            ))}
          </div>

          {user && (
            <div style={{ marginTop: "20px" }}>
              <button
                type="button"
                onClick={handleLogout}
                className="am-btn am-btn-danger"
                style={{ width: "100%" }}
              >
                Log Out of AuraMind
              </button>
            </div>
          )}

          <div
            style={{
              marginTop: "28px",
              textAlign: "center",
              fontSize: "0.75rem",
              color: "var(--text-muted)",
            }}
          >
            AuraMind &bull; Personal AI Accountability System
          </div>
        </div>
      )}
    </>
  );
}

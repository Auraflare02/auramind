# AuraMind UI/UX & Color System Redesign Specification (`DESIGN_SPEC.md`)

**Branch:** `redesign/kaze-ui-overhaul`  
**Reference Site Studied:** `https://www.kazescripts.store/`  
**Viewports Audited:** Desktop (`1440×900`) and Mobile (`390×844`)  
**Routes Audited on Reference:** `/` (Home), `/store` (Catalog & Filters), `/scripts/kaze-pause-menu` (Product Detail), `/bundles`, `/subscription`, `/support`, `/refunds`  
**Target App:** AuraMind (`C:\Users\RIDHAM\Downloads\auramind\auramind`, Next.js `14.2.15`, custom CSS design system in `app/globals.css`)

---

## 1. Verification Methodology & Unverified States

In keeping with strict evidence rules, every value below is attributed by how it was obtained:

- **Verified from Reference Site:** All color tokens, `@font-face` rules, `@keyframes` animations, border radii, shadows, and typography/spacing scales were extracted directly from the live rendered DOM (`boundingBox()` geometry and element class tokens) and the site's compiled production stylesheet (`_next/static/immutable/chunks/2kh9p_04prj1s.css`).
- **Could NOT Be Verified on Reference Site:**
  1. Direct `window.getComputedStyle(...)` and `document.fonts` JS inspection was blocked by the browser tool sandbox; values are therefore grounded in compiled CSS token declarations + element class utilities rather than runtime computed property readouts.
  2. Populated cart, checkout, and logged-in user profile pages could not be audited because **Login** and **+ Add** redirect to FiveM/Cfx.re OAuth (`https://forum.cfx.re/login`).
  3. Explicit named `success`, `warning`, and `error` CSS status tokens do **not** appear in Kaze Scripts' public stylesheet (only `--color-*` dark surfaces/text, `#ff85bc` accent, and `#ff3b4a` Winter promo badge were present). AuraMind's semantic feedback tokens are therefore explicitly engineered for WCAG AA contrast on `#0a0a0b` / `#1a1a1d` rather than assumed from Kaze Scripts.
  4. Kaze Scripts runs **Dark Mode only** (`<html class="dark">`, `--lightningcss-dark: initial`). It has no Light Mode palette.

---

## 2. Color Palette & Token Mapping (WCAG 2.1 Audited)

### Mood & Philosophy
The reference is **nocturnal, atmospheric, editorial dark luxury**: near-black `#0a0a0b` canvas, elevated `#1a1a1d` dark slate panels, crisp `1px` translucent white hairline borders (`#ffffff14`), **warm Bone (`#f2efe6`)** display headings and primary CTA buttons, paired with an electric **Sakura Pink (`#ff85bc`)** accent used sparingly for announcement bars, status dots, highlight headlines, radial glows, active FAQ rings, and controls.

### Complete Color Token Table

| Token Role | Reference CSS / Value | Exact Hex / RGBA | Contrast Ratio (`#0a0a0b` / `#1a1a1d`) | AuraMind CSS Token | AuraMind Usage & WCAG AA Notes |
|---|---|---|---|---|---|
| **Root Background** | `--color-night`, `--color-background` | `#0a0a0b` (`rgb(10, 10, 11)`) | Base | `--bg-primary` | Main page viewport backdrop |
| **Secondary / Depth Surface** | Section / Drawer base | `#111113` (`rgb(17, 17, 19)`) | `1.04:1` surface step | `--bg-secondary` | Sidebar, popovers (`rgba(17,17,19,0.95)`), modals, footer |
| **Primary Card / Panel** | `--color-panel-2`, `.bg-panel` | `#1a1a1d` (`rgb(26, 26, 29)`) | `1.14:1` surface step | `--bg-card` / `--bg-surface` | Pricing cards, dashboard widgets, goal planner cards |
| **Elevated Hover Surface** | Interactive elevation | `#232328` / `rgba(255,255,255,0.08)` | Subtle lift | `--bg-elevated` / `--bg-hover` | Dropdown items, active inputs, card button hover |
| **Hairline Border** | `--color-hair`, `.border-hair` | `#ffffff14` (`rgba(255,255,255,0.08)`) | Hairline | `--border-subtle` | Card frames, section dividers, table rules |
| **Default Control Border** | Search / Glass pills | `rgba(255,255,255,0.12)` | Hairline | `--border-default` | Input fields, glass buttons, nav pill ring |
| **Strong / Focus Border** | Active ring | `rgba(255,255,255,0.22)` | Visible focus | `--border-strong` | Hover / focus-visible outlines |
| **Primary Bone Text & CTA** | `--color-bone` | `#f2efe6` (`rgb(242, 239, 230)`) | **`17.21:1`** / **`15.10:1`** (AAA) | `--text-display`, `--cta-bg` | Display headlines, active nav item, primary pill CTA fill |
| **Primary CTA Hover Fill** | `hover:bg-white` | `#ffffff` (`rgb(255, 255, 255)`) | **`19.72:1`** / **`17.30:1`** (AAA) | `--cta-hover-bg` | Primary button hover state |
| **CTA / Accent Text Ink** | `text-night` | `#0a0a0b` (`rgb(10, 10, 11)`) | **`17.21:1`** on `#f2efe6` / **`8.80:1`** on `#ff85bc` | `--text-inverse` | Text inside Bone & Pink buttons / announcement bar |
| **Body Foreground** | `--color-foreground` | `#e5e5e5` (`rgb(229, 229, 229)`) | **`15.71:1`** / **`13.78:1`** (AAA) | `--text-primary` | Standard body text, form values, card titles |
| **Secondary Soft Text** | `--color-soft` | `#a1a1aa` (`rgb(161, 161, 170)`) | **`7.72:1`** / **`6.77:1`** (AAA/AA) | `--text-secondary` | Descriptions, FAQ answers, captions, subtitles |
| **Muted Foreground** | `--color-muted-foreground` | `#8f8f8f` (`rgb(143, 143, 143)`) | **`6.12:1`** / **`5.37:1`** (AA) | `--text-muted` | Minimum accessible readable helper/timestamp text |
| **Dim Text (Decorative Only)** | `--color-dim` / `text-white/35` | `#6b6b72` / `rgba(255,255,255,0.35)` | `3.74:1` / `3.28:1` *(Fails AA for small text)* | `--text-dim` | **AuraMind rule:** only for large muted display lines (`>=24px`, where `3:1` passes AA Large) or non-essential icons; use `#8f8f8f` (`5.37:1`) on small labels |
| **Primary Brand Accent** | `--gradient-brand` / `#ff85bc` | `#ff85bc` (`rgb(255, 133, 188)`) | **`8.80:1`** / **`7.72:1`** (AAA) | `--accent-primary` | Announcement bar, active dots, second-line hero/section highlights, active FAQ close icon, progress bars, slider fill, XP ring |
| **Accent Hover / Soft Glow** | Hover & translucent tint | `#ffa6cf` / `rgba(255,133,188,0.12)` | **`11.0+:1`** | `--accent-hover`, `--accent-muted` | Pill badge fill, hover accent text, ambient hero blur |
| **Promo / Urgency Badge** | `"Winter"` tag | `#ff3b4a` (`rgb(255, 59, 74)`) | `#ffffff` on `#ff3b4a` = `3.51:1` *(Fails AA small)*; **`#0a0a0b` on `#ff3b4a` = `5.63:1`** *(Passes AA)* | `--badge-urgent-bg` | Used on `"₹99 Beta"` / `"Limited"` pill with dark ink `#0a0a0b` text for WCAG AA compliance |
| **Glass Control Layers** | `bg-white/[0.03]` – `[0.08]` | `rgba(255,255,255,0.03–0.08)` | — | `--glass-1`, `--glass-2`, `--glass-3` | Nav center pill (`0.03`), secondary cards (`0.04`), icon/secondary buttons (`0.06`), card `+ Add` (`0.08`) |
| **Success *(AuraMind Engineered)*** | *(Not in reference CSS)* | `#34d399` / `rgba(52,211,153,0.12)` | **`10.29:1`** / **`9.03:1`** (AAA) | `--success` | Task completed, verified payment, streak active |
| **Warning *(AuraMind Engineered)*** | *(Not in reference CSS)* | `#fbbf24` / `rgba(251,191,36,0.12)` | **`11.85:1`** / **`10.40:1`** (AAA) | `--warning` | Missed check-in alert, pending UPI review, quota warning |
| **Error *(AuraMind Engineered)*** | *(Not in reference CSS)* | `#fb7185` / `rgba(251,113,133,0.12)` | **`7.35:1`** / **`6.45:1`** (AA) | `--error` | Harmonized rose-red for form validation & failed payments |

### Gradients, Glows & Shadows
- **Primary CTA Bloom (`.btn-glow::before`):** `radial-gradient(120% 140% at 50% 120%, rgba(255, 133, 188, 0.55), transparent 60%)` with `filter: blur(10px)` fading `opacity: 0 → 1` over `0.4s cubic-bezier(0.16, 1, 0.3, 1)` on hover.
- **Section Ambient Glow:** `radial-gradient(closest-side, rgba(255, 133, 188, 0.12), transparent)` + `filter: blur(40px–110px)` subtly warming top corners of Store/Pricing/Checkout headers.
- **Popover / Dropdown Elevation:** `rgba(17, 17, 19, 0.95)` + `backdrop-filter: blur(24px)` + border `1px solid rgba(255,255,255,0.08)` + shadow `0 30px 60px -20px rgba(0, 0, 0, 0.9)`.
- **Dual-Marquee / Highlight Ribbon Shadow:** `0 30px 80px -30px rgba(255, 133, 188, 0.6)`.
- **Edge Fade Mask (Testimonials / Carousels):** `linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)`.
- **Optional Light Theme Companion (`ThemeToggle`):** Preserve existing `ThemeToggle` cleanly or default strictly to Nocturnal `#0a0a0b` while updating `[data-theme="light"]` to a cohesive **Warm Bone Editorial** palette (`#f7f6f2` background, `#ffffff` cards, `#0a0a0b` text `18.30:1`, `#be185d` rose-pink accent `5.58:1`) so clicking the toggle never breaks contrast or introduces old yellow colors.

---

## 3. Typography System

### Reference Fonts vs. AuraMind Font Stack

| Role | Reference Font | Google Fonts / AuraMind Equivalent | Weights & Stretch | Verified Status |
|---|---|---|---|---|
| **Display Headings (`h1–h4`, KPI `dd`)** | `Mona Sans` (self-hosted `.woff2` variable) | **`Mona Sans`** loaded cleanly from Google Fonts variable CSS (`wdth,wght@75..125,200..900`) + fallback **`Plus Jakarta Sans`** via `next/font/google` | `700–900`, `font-stretch: 105%–118%` | Google Fonts verified `HTTP 200` on `Mona Sans` |
| **Body & UI Copy (`p`, `button`, `a`, `li`)** | `Be Vietnam Pro` | **`Be Vietnam Pro`** via `next/font/google` | `400, 500, 600, 700` | Bundled in Next `14.2.15` `next/font/google` |
| **Monospace / Timers / Meta (`dt`, `.font-mono`)** | `JetBrains Mono` | **`JetBrains Mono`** via `next/font/google` | `400, 600, 700` | Bundled in Next `14.2.15` `next/font/google` |
| **Condensed Fallback (`body` root)** | `Barlow Condensed` (overridden by `.font-display` sections) | Retained only if needed; primary UI body standardized on `Be Vietnam Pro` | `400–700` | Bundled in Next `14.2.15` `next/font/google` |

### Exact Type Scale

| Element | Mobile Size (`<=640px`) | Desktop Size (`>=768px`) | Weight | Line Height | Tracking | Stretch |
|---|---|---|---|---|---|---|
| **Home Hero H1** | `46px` (`2.875rem`) | `72px–84px` (`clamp(2.875rem, 6vw, 5.25rem)`) | `800` | `0.98` | `-0.035em` | `115%` |
| **Subpage H1 (`/pricing`, `/beta`, `/features`)** | `46px–52px` | `76px–88px` | `800` | `0.95` | `-0.035em` to `-0.04em` | `115%` |
| **Detail H1 (`/goal/[id]`, Checkout)** | `36px–40px` | `48px–56px` | `800` | `0.98` | `-0.035em` | `112%` |
| **Section H2 (`Why AuraMind`, Testimonials, Pricing Grid)** | `40px–44px` | `64px–72px` | `800` | `0.95` | `-0.035em` | `115%` |
| **Final CTA H2** | `48px` | `84px–96px` | `800` | `0.95` | `-0.04em` | `118%` |
| **Statement / Narrative Lead** | `26px–28px` | `44px–54px` | `700` | `1.12` | `-0.025em` | `105%` |
| **Feature Pillar H3** | `24px` | `28px` | `800` | `1.25` | `-0.02em` | `110%` |
| **Card Title (`h3`/`h4`)** | `20px` | `22px` | `700` | `1.3` | `-0.015em` | `105%` |
| **Body / Descriptions / FAQ** | `15px` | `16px–17px` | `400–500` | `1.62` | `0` | `100%` |
| **Nav Links / Standard Buttons** | `14px` | `14px–15px` | `600–700` | `1.2` | `0` | `100%` |
| **Eyebrows / Pills / Micro Tags** | `12px–13px` | `12px–13px` | `500–600` | `1.3` | `0.02em` | `100%` |
| **Footer Watermark Wordmark (`AURAMIND`)** | Scaled `vw` | Up to `260px` | `900` | `0.85` | `-0.02em` | `80%` |

---

## 4. Layout System, Grid & Component Patterns

### Global Container & Shell
- **Container:** `max-width: 1400px` (`1100px` on prose legal/FAQ docs like `/terms`, `/privacy-policy`, `/refund-policy`), horizontal padding `20px` (`px-5`) mobile → `32px` (`px-8`) desktop (`>=1024px`).
- **Top Announcement Bar:** `40px` height, full-width `#ff85bc` background with `#0a0a0b` ink, centered status bullet + cycling concise highlights (`₹99 Platinum Beta — 20 Days Full Access` / `Hindi AI Calling + WhatsApp Check-Ins`) and slim dash/dot indicators.
- **Sticky Frosted Floating Navbar (`64px–88px` slot):**
  - **Left:** AuraMind geometric emblem mark (`A` / spark prism).
  - **Center (`>=1024px`):** Floating translucent pill container (`border: 1px solid rgba(255,255,255,0.06)`, `background: rgba(255,255,255,0.03)`, `backdrop-filter: blur(20px)`, `border-radius: 9999px`, `padding: 4px`) holding primary links (`Home`, `Features`, `Pricing [₹99 Beta]`, `Dashboard` when signed in, `Help`). Active link displays a crisp `6px` glowing `#ff85bc` dot (`pulse-dot`) + `#f2efe6` text; inactive links use `rgba(255,255,255,0.62)` shifting to `#f2efe6` on hover.
  - **Right:** `40px–44px` circular glass utility button (Quick Action / Notification / Theme) + `44px`-tall high-contrast `#f2efe6` Bone rounded pill (`Login` / `Dashboard`). Mobile replaces the center pill with a `44×44px` Hamburger drawer trigger + clean full-screen glass drawer.

### Reference Section Ordering -> AuraMind Homepage Mapping
1. **Hero (`min-height: 92svh–100svh`):** Ambient nocturnal atmosphere backdrop + subtle pink top radial bloom (`rgba(255,133,188,0.12)`). Left column: pink-dot eyebrow breadcrumb (`• AI Accountability • 30-Day Plans • India-First`), monumental 2-tone split H1 (`Stop abandoning goals.` `#f2efe6` + `Follow through daily.` `#ffffff59` or `#ff85bc`), crisp 2-line subcopy (`#a1a1aa`), Bone primary pill CTA with dark circular arrow (`Start ₹99 Beta →`) + ghost secondary CTA (`Explore Features`), and compact glass **Featured Pill Card** (`• Beta Open — 20 Days Platinum · ₹99 →`). Right column: bespoke AuraMind ambient dark bento/goal orbital visual. Bottom scroll cue with thin pink hairline.
2. **Diagonal Highlight Ribbon:** Tilted `-2deg` `#ff85bc` band (`30-DAY TIMETABLE • WHATSAPP CHECK-INS • HINDI AI CALLS • FOCUS TIMER`) floating over a subtle dark outlined marquee counter-band (`-` respect `prefers-reduced-motion`).
3. **4-Column Metric Strip (`py-20`):** `<dl class="grid-cols-2 lg:grid-cols-4">` highlighting concrete platform facts (e.g., `30 Days` Structured Plan, `100` Beta Seats Limit, `₹99` One-Time Pass, `₹199+` Monthly Plans — strictly verified product figures, zero fake traction numbers).
4. **Interactive Horizontal Card Showcase (`AuraMind System`):** Header (`System · Core Modules`, split H2 `Built to keep` `#f2efe6` + `you consistent.` `#ff85bc`), `"View all features →"` link, and smooth draggable horizontal track of `aspect-video` rounded (`24px–28px`) dark module cards (AI Goal Planner, 30-Day Timetable, WhatsApp & AI Calling, Focus Timer + XP, Reports).
5. **Narrative Statement & 3 Value Pillars (`Why AuraMind`):** Ambient `#ff85bc/10` corner blur, high-impact large-type accountability statement (`28px → 54px`), and 3-column feature blocks topped by an animated `48px` `#ff85bc` top line expanding to `100%` width on hover.
6. **Proof / Workflow Comparison Marquee:** Dual-row masked horizontal strip showing realistic daily workflow scenarios / real plan tier highlights without inventing fake customer testimonials.
7. **2-Column Sticky FAQ Accordion:** Sticky left intro column (`lg:sticky lg:top-28`) with split H2 (`Good to` + `know.`) and action pill (`Contact Support`), paired with hairline-separated accordion rows (`border-top: 1px solid #ffffff14`; open row illuminates top hairline `#ff85bc` and flips the circular `+` button to `#ff85bc` fill with `×` in `#0a0a0b`).
8. **Full-Bleed Final CTA (`py-28 md:py-36`):** Centered eyebrow pill + monumental split H2 (`Ready when` `#f2efe6` + `you are.` `#ff85bc`) + dual CTAs (`Claim ₹99 Beta` + `Compare Plans`).
9. **Editorial Footer + Full-Width Wordmark:** 4-column link grid (`1.4fr 1fr 1fr 1fr`), giant duotone/outlined `AURAMIND` atmospheric SVG wordmark across the bottom edge fading into `#0a0a0b`, and legal/compliance line.

### Store Catalog Grid -> AuraMind Pricing, Beta & Feature Discovery
- **Unified Toolbar (`/pricing`, `/features`, `/dashboard` goal filters):** Top pill category tabs (`All Plans`, `Monthly`, `₹99 Beta` — active pill uses `#f2efe6` fill + `#0a0a0b` text), toggle/filter slider (`Monthly` vs `Annual`), and translucent `rgba(255,255,255,0.05)` filter controls with `ring-[#ff85bc]/40` active state.
- **Pricing Cards (Store-Style 3-Column Bento Grid):** `rounded-[24px]` `#1a1a1d` surface, `border-hair`, `28px–32px` padding, top status pill (`New` / `Most Popular` with pulsing `#ff85bc` dot or `Best Value`), `#ff85bc` category kicker, bold `Mona Sans` plan name (`Gold ₹199`, `Platinum ₹399`, `Diamond`), stacked benefit chips (`rounded-full`, `12px`), clear comparison vs limits (`199`, `399`, `15 Calls`, `25 Calls`, WhatsApp), and full-width Bone CTA pill (`Get Started →`) fading into pink outer glow on hover.
- **Sticky Detail / Checkout Layout (`/checkout`, `/beta/checkout`, `/goal/[id]`):** 12-column (`7 + 5`) layout with scrollable main plan/goal/timetable details on the left and a sticky glassmorphic summary/payment/action panel on the right.

---

## 5. UX, Loading Screen, Motion & Responsiveness

- **Branded Intro Curtain (`.am-intro`):** Optional crisp ~`1.4s–1.8s` first-visit splash veil (`sessionStorage` gated so navigation between internal pages stays instant!) with the AuraMind emblem fade-in, thin `#ff85bc` hairline progress sweep, and upward curtain lift (`cubic-bezier(0.22, 1, 0.36, 1)`). Completely skipped when `prefers-reduced-motion: reduce` is set or once per session.
- **Interaction & Micro-Motion Rules:**
  - `.btn-glow` outer sakura-pink bloom on hover for primary `#f2efe6` pills.
  - Card hover: `border-color` gently brightens to `rgba(255, 133, 188, 0.28)` with `-2px` Y transform (no layout shift).
  - Thin-stroke `Lucide-style` custom inline SVGs (`strokeWidth={1.75}`, `strokeLinecap="round"`, `strokeLinejoin="round"`) — clean and zero new icon dependency bloat.
  - Respect `@media (prefers-reduced-motion: reduce)` everywhere by disabling marquee slides, scroll transforms, pulsing dots, and intro curtain.
- **Responsive Breakpoints (`360px` to `1920px`):**
  - `360px–639px`: Single-column stacks, `46px` mobile H1, compact horizontal sticky navbar (`Logo` + `Account/Theme` + `Hamburger`), mobile slide drawer, bottom app nav only inside logged-in workspace (`/dashboard`, `/goal`, `/friends`, `/chat`, `/settings`).
  - `640px–1023px` (`768px` tablet): 2-column feature/plan grids, full spacing balance.
  - `1024px–1920px`: Center floating glass pill nav, 3-column Pricing/Feature grids, 12-column (`7+5`) sticky Goal/Checkout layouts, `1400px` centered container.

---

## 6. Architecture & Functional Preservation Contract

- **Preserved 100% Untouched:** All Next.js routes, API endpoints (`/api/*`), Supabase SSR auth & RLS, Google OAuth, Bolna AI calling, Meta WhatsApp check-ins, Google Calendar OAuth sync, UPI admin verification, spending kill switch, and current pricing figures (**Gold ₹199/mo**, **Platinum ₹399/mo with 15 AI calls + WhatsApp**, **Diamond with 25 AI calls + WhatsApp**, **₹99 20-day Platinum Beta**).
- **Planned Design System Components (`components/ui/*`):**
  - `Button.tsx` (`primary-bone`, `accent-pink`, `glass`, `ghost`, with optional `.btn-glow` & circular arrow badge)
  - `Card.tsx` (`panel`, `glass`, `interactive`, `featured`)
  - `SectionHeader.tsx` (pink-dot eyebrow + two-tone split `Mona Sans` display title + subtitle)
  - `Badge.tsx` (`pink-soft`, `bone`, `urgent`, `success`, `warning`, `error`, `glass-chip`)
  - `Input.tsx` (translucent `#111113`/`white/0.04` rounded pill or smooth `14px` field with pink focus ring)
  - `Modal.tsx` (frosted `rgba(17,17,19,0.95)` dialog with accessible close button & focus styling)
  - `PricingCard.tsx` (mapped cleanly from Kaze Store card anatomy to AuraMind tiers)
  - `IntroCurtain.tsx` (subtle branded session-once loading curtain honoring `prefers-reduced-motion`)
  - `Navbar.tsx` + `Footer.tsx` + `app/not-found.tsx` (custom branded 404 page)
- **Full Page Coverage List (Step 3):** `/`, `/pricing`, `/features`, `/beta`, `/beta/checkout`, `/checkout`, `/payment/{pending,success,failed}`, `/login`, `/signup`, `/forgot-password`, `/auth/reset-password`, `/dashboard` (overview, goal wizard, 30-day timetable, focus timer, daily/weekly reports), `/goal/[id]`, `/ai-goal-planner`, `/ai-accountability`, `/friends`, `/friends/[username]`, `/chat`, `/community`, `/settings`, `/about`, `/faq`, `/blog`, `/blog/[slug]`, `/contact`, `/admin`, legal pages, and `/not-found`.

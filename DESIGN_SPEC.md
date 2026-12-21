# AuraMind UI/UX & Color System Redesign Specification (`DESIGN_SPEC.md`)

**Branch:** `redesign/kaze-ui-overhaul`  
**Reference Site Studied:** `https://www.kazescripts.store/`  
**Viewports Audited:** Desktop (`1440×900`) and Mobile (`390×844`)  
**Routes Audited on Reference:** `/` (Home), `/store` (Catalog & Filters), `/scripts/kaze-pause-menu` (Product Detail), `/bundles`, `/subscription`, `/support`, `/refunds`  
**Target App:** AuraMind (`C:\Users\RIDHAM\Downloads\auramind\auramind`, Next.js `14.2.15`, custom CSS design system in `app/globals.css`)

---

## 1. Verification Methodology & Color Adaptation Note

- **Verified from Reference Site:** Kaze Scripts runs **Dark Mode only** (`#0a0a0b` canvas, `#111113` drawer/overlay, `#1a1a1d` card panels, `#ffffff14` hairline borders, `#f2efe6` Bone display headings & primary pills, with `#ff85bc` accent and `#ff3b4a` Winter badge). Direct `window.getComputedStyle` and `document.fonts` calls were unsupported in the browser sandbox, so reference values come from compiled CSS (`_next/static/immutable/chunks/2kh9p_04prj1s.css`), element class utilities, and live DOM `boundingBox()` geometry.
- **Could NOT Be Verified on Reference:** Authenticated/populated cart & checkout states (`forum.cfx.re` OAuth gate) and explicit `success`, `warning`, or `error` tokens (absent from Kaze Scripts' public CSS).
- **AuraMind Brand Adaptation (Approved by User):** Keep **100% of Kaze Scripts' dark nocturnal obsidian surfaces (`#0a0a0b`, `#111113`, `#1a1a1d`), Bone (`#f2efe6`) hero/CTA system, typography (`Mona Sans` + `Be Vietnam Pro` + `JetBrains Mono`), and layout architecture**, while replacing the pink `#ff85bc` accent slot with **AuraMind Electric Yellow (`#FFD600` / `#FFE44D`)**.

---

## 2. Color Palette & Token Mapping (WCAG 2.1 Audited)

### Mood & Philosophy
Nocturnal, atmospheric, editorial dark luxury paired with AuraMind clarity: near-black `#0a0a0b` canvas, elevated `#1a1a1d` obsidian panels, `1px` translucent white hairline borders (`rgba(255,255,255,0.08)`), **warm Bone (`#f2efe6`)** display headings and primary CTA buttons, and **AuraMind Electric Yellow (`#FFD600`)** accents on the top announcement bar, active indicator dots, headline highlights, active FAQ close icon, progress bars, and hover blooms.

### Complete Color Token Table

| Token Role | Reference Inspiration (`kazescripts.store`) | AuraMind Exact Hex / RGBA | Contrast Ratio (`#0a0a0b` / `#1a1a1d`) | AuraMind CSS Token | Usage & WCAG AA Notes |
|---|---|---|---|---|---|
| **Root Background** | `--color-night` (`#0a0a0b`) | `#0a0a0b` (`rgb(10, 10, 11)`) | Base | `--bg-primary` | Main page viewport backdrop |
| **Secondary Surface** | Drawer / Header / Footer | `#111113` (`rgb(17, 17, 19)`) | Surface step | `--bg-secondary` | Popovers (`rgba(17,17,19,0.95)`), modals, footer |
| **Card / Panel Surface** | `--color-panel-2` (`#1a1a1d`) | `#1a1a1d` (`rgb(26, 26, 29)`) | Card lift | `--bg-card`, `--bg-surface` | Pricing tiers, planner cards, dashboard widgets |
| **Elevated Hover Surface** | Interactive elevation | `#232328` / `rgba(255,255,255,0.08)` | Subtle lift | `--bg-elevated`, `--bg-hover` | Dropdown items, active inputs, card button hover |
| **Hairline Border** | `--color-hair` (`#ffffff14`) | `rgba(255, 255, 255, 0.08)` | Hairline | `--border-subtle` | Card borders, section dividers, FAQ horizontal rules |
| **Default Control Border** | Search / Glass pills | `rgba(255, 255, 255, 0.12)` | Hairline | `--border-default` | Input fields, glass buttons, nav pill container |
| **Strong / Focus Border** | Active ring | `rgba(255, 255, 255, 0.22)` | Visible focus | `--border-strong` | Hover / focus-visible outlines |
| **Primary Bone Text & CTA** | `--color-bone` (`#f2efe6`) | `#f2efe6` (`rgb(242, 239, 230)`) | **`17.21:1`** / **`15.10:1`** (AAA) | `--text-display`, `--cta-bg` | Display headlines, active nav item, primary Bone pill CTA |
| **Primary CTA Hover Fill** | `hover:bg-white` (`#ffffff`) | `#ffffff` (`rgb(255, 255, 255)`) | **`19.72:1`** / **`17.30:1`** (AAA) | `--cta-hover-bg` | Primary Bone button hover state |
| **CTA / Accent Ink** | `text-night` (`#0a0a0b`) | `#0a0a0b` (`rgb(10, 10, 11)`) | **`17.21:1`** on `#f2efe6` / **`14.01:1`** on `#FFD600` | `--text-inverse` | Dark ink inside Bone `#f2efe6` & Yellow `#FFD600` buttons/bars |
| **Body Foreground** | `--color-foreground` (`#e5e5e5`) | `#e5e5e5` (`rgb(229, 229, 229)`) | **`15.71:1`** / **`13.78:1`** (AAA) | `--text-primary` | Standard body text, form values, card titles |
| **Secondary Soft Text** | `--color-soft` (`#a1a1aa`) | `#a1a1aa` (`rgb(161, 161, 170)`) | **`7.72:1`** / **`6.77:1`** (AAA/AA) | `--text-secondary` | Subcopy, FAQ answers, captions, subtitles |
| **Muted Foreground** | `--color-muted-foreground` (`#8f8f8f`) | `#8f8f8f` (`rgb(143, 143, 143)`) | **`6.12:1`** / **`5.37:1`** (AA) | `--text-muted` | Minimum accessible readable helper/timestamp text |
| **Dim Text (Display Large Only)** | `--color-dim` (`#6b6b72`) / `white/35` | `#6b6b72` / `rgba(255,255,255,0.35)` | `3.74:1` / `3.28:1` *(Fails AA small)* | `--text-dim` | Strictly reserved for `>=24px` split headlines (AA Large) & non-text icons |
| **Primary Brand Accent** | Adapted from `#ff85bc` | **`#FFD600`** (`rgb(255, 214, 0)`) | **`14.01:1`** / **`12.30:1`** (AAA!) | `--accent-primary` | Announcement strip, active nav dots, split headline accent, FAQ open icon, progress bars, XP bars |
| **Accent Hover / Soft Glow** | Hover & translucent tint | **`#FFE44D`** / `rgba(255, 214, 0, 0.12)` | **`15.51:1`** / **`13.61:1`** (AAA!) | `--accent-hover`, `--accent-muted` | Yellow pill background tint, hover highlights, ambient glow |
| **Urgent Promo Badge** | `"Winter"` pill (`#ff3b4a`) | `#ff3b4a` (with `#0a0a0b` ink) | **`5.63:1`** (AA!) | `--badge-urgent-bg` | Limited-seat badges (`"₹99 Beta"` / `"Limited"`); dark ink passes AA (`#ffffff` fails at `3.51:1`) |
| **Glass Control Layers** | `bg-white/[0.03–0.08]` | `rgba(255,255,255,0.03–0.08)` | — | `--glass-1`, `--glass-2`, `--glass-3` | Nav pill (`0.03`), secondary cards (`0.04`), icon/secondary pills (`0.06`), card buttons (`0.08`) |
| **Success *(AuraMind Engineered)*** | *(Not in reference)* | `#34d399` / `rgba(52,211,153,0.12)` | **`10.29:1`** / **`9.03:1`** (AAA) | `--success` | Task completed, verified payment, streak active |
| **Warning *(AuraMind Engineered)*** | *(Not in reference)* | `#fbbf24` / `rgba(251,191,36,0.12)` | **`11.85:1`** / **`10.40:1`** (AAA) | `--warning` | Missed check-in alert, pending UPI review, quota warning |
| **Error *(AuraMind Engineered)*** | *(Not in reference)* | `#fb7185` / `rgba(251,113,133,0.12)` | **`7.35:1`** / **`6.45:1`** (AA) | `--error` | Form validation errors & failed transactions |

### Gradients, Glows & Shadows (Adapted to Electric Yellow)
- **Primary CTA Bloom (`.btn-glow::before`):** `radial-gradient(120% 140% at 50% 120%, rgba(255, 214, 0, 0.45), transparent 60%)` with `filter: blur(10px)` fading `opacity: 0 → 1` over `0.4s cubic-bezier(0.16, 1, 0.3, 1)` on hover.
- **Section Ambient Glow:** `radial-gradient(closest-side, rgba(255, 214, 0, 0.09), transparent)` + `filter: blur(48px–110px)` gently illuminating Pricing/Planner/Hero corners.
- **Popover / Dropdown Elevation:** `rgba(17, 17, 19, 0.95)` + `backdrop-filter: blur(24px)` + border `1px solid rgba(255,255,255,0.08)` + shadow `0 30px 60px -20px rgba(0, 0, 0, 0.9)`.
- **Dual-Marquee Ribbon Shadow:** `0 30px 80px -30px rgba(255, 214, 0, 0.45)`.
- **Edge Fade Mask (Workflow Stream):** `linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)`.
- **Light Theme Counterpart (`[data-theme="light"]`, Warm Bone Editorial):** Preserve existing `ThemeToggle` cleanly with `--bg-primary: #f7f6f2`, `--bg-card: #ffffff`, `--text-primary: #0a0a0b` (`18.30:1`), `--text-secondary: #52525b` (`7.15:1`), `--accent-primary: #92400e` (`6.56:1`) / `--accent-bg: #FFD600` (with `#0a0a0b` ink `14.01:1`).

---

## 3. Typography System

### Reference Fonts vs. AuraMind Font Stack

| Role | Reference Font | Google Fonts / AuraMind Equivalent | Weights & Stretch | Verified Status |
|---|---|---|---|---|
| **Display Headings (`h1–h4`, KPI `dd`)** | `Mona Sans` (self-hosted `.woff2` variable) | **`Mona Sans`** loaded cleanly from Google Fonts variable CSS (`wdth,wght@75..125,200..900`) + fallback **`Plus Jakarta Sans`** via `next/font/google` | `700–900`, `font-stretch: 105%–118%` | Google Fonts verified `HTTP 200` on `Mona Sans` |
| **Body & UI Copy (`p`, `button`, `a`, `li`)** | `Be Vietnam Pro` | **`Be Vietnam Pro`** via `next/font/google` | `400, 500, 600, 700` | Bundled in Next `14.2.15` `next/font/google` |
| **Monospace / Timers / Meta (`dt`, `.font-mono`)** | `JetBrains Mono` | **`JetBrains Mono`** via `next/font/google` | `400, 600, 700` | Bundled in Next `14.2.15` `next/font/google` |
| **Condensed Fallback (`body` root)** | `Barlow Condensed` (overridden by `.font-display` sections) | Retained as optional fallback; primary UI body standardized on `Be Vietnam Pro` | `400–700` | Bundled in Next `14.2.15` `next/font/google` |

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
- **Top Announcement Bar:** `40px` height, full-width `#FFD600` background with `#0a0a0b` ink, centered status bullet + cycling concise highlights (`₹99 Platinum Beta — 20 Days Full Access` / `Hindi AI Calling + WhatsApp Check-Ins`) and slim dash/dot indicators.
- **Sticky Frosted Floating Navbar (`64px–88px` slot):**
  - **Left:** AuraMind geometric emblem mark + crisp Bone/Yellow wordmark.
  - **Center (`>=1024px`):** Floating translucent pill container (`border: 1px solid rgba(255,255,255,0.06)`, `background: rgba(255,255,255,0.03)`, `backdrop-filter: blur(20px)`, `border-radius: 9999px`, `padding: 4px`) holding primary links (`Home`, `Features`, `Pricing [₹99 Beta]`, `Dashboard` when signed in, `Help`). Active link displays a crisp `6px` glowing `#FFD600` dot (`pulse-dot`) + `#f2efe6` text; inactive links use `rgba(255,255,255,0.62)` shifting to `#f2efe6` on hover.
  - **Right:** `40px–44px` circular glass utility controls (Theme toggle / Account pill) + `44px`-tall high-contrast `#f2efe6` Bone rounded pill (`Login` / `Dashboard`). Mobile replaces the center pill with a `44×44px` Hamburger drawer trigger + clean full-screen glass drawer.

### Reference Section Ordering -> AuraMind Homepage Mapping
1. **Hero (`min-height: 92svh–100svh`):** Ambient nocturnal atmosphere backdrop + subtle yellow top radial bloom (`rgba(255,214,0,0.09)`). Left column: yellow-dot eyebrow breadcrumb (`• AI Accountability • 30-Day Plans • India-First`), monumental 2-tone split H1 (`Stop abandoning goals.` `#f2efe6` + `Follow through daily.` `#ffffff59` or `#FFD600`), crisp 2-line subcopy (`#a1a1aa`), Bone primary pill CTA with dark circular arrow (`Start ₹99 Beta →`) + ghost secondary CTA (`Explore Features`), and compact glass **Featured Pill Card** (`• Beta Open — 20 Days Platinum · ₹99 →`). Right column: bespoke AuraMind ambient dark orbital focus visual. Bottom scroll cue with thin yellow hairline.
2. **Diagonal Highlight Ribbon:** Tilted `-2deg` `#FFD600` band (`30-DAY TIMETABLE • WHATSAPP CHECK-INS • HINDI AI CALLS • FOCUS TIMER`) floating over a subtle dark outlined marquee counter-band (respects `prefers-reduced-motion`).
3. **4-Column Metric Strip (`py-20`):** `<dl class="grid-cols-2 lg:grid-cols-4">` highlighting concrete platform facts (`30 Days` Structured Plan, `100` Beta Seats Limit, `₹99` One-Time Pass, `₹199+` Monthly Plans — strictly verified product figures, zero fake traction numbers).
4. **Interactive Horizontal Card Showcase (`AuraMind System`):** Header (`System · Core Modules`, split H2 `Built to keep` `#f2efe6` + `you consistent.` `#FFD600`), `"View all features →"` link, and smooth horizontal showcase of `rounded-[24px]` dark module cards (AI Goal Planner, 30-Day Timetable, WhatsApp & AI Calling, Focus Timer + XP, Reports).
5. **Narrative Statement & 3 Value Pillars (`Why AuraMind`):** Ambient `#FFD600/10` corner blur, high-impact large-type accountability statement (`28px → 54px`), and 3-column feature blocks topped by an animated `48px` `#FFD600` top line expanding to `100%` width on hover.
6. **Live Interactive Planner & Preview Studio (`#create-goal`):** Preserves the smooth 5-step Goal Creation Wizard and interactive live Workspace preview tabs (`Timetable`, `Focus Timer`, `Check-in`, `AI Research`) inside `#1a1a1d` / `#ffffff14` bento surfaces.
7. **2-Column Sticky FAQ Accordion:** Sticky left intro column (`lg:sticky lg:top-28`) with split H2 (`Good to` + `know.`) and action pill (`Contact Support`), paired with hairline-separated accordion rows (`border-top: 1px solid #ffffff14`; open row illuminates top hairline `#FFD600` and flips the circular `+` button to `#FFD600` fill with `×` in `#0a0a0b`).
8. **Full-Bleed Final CTA (`py-28 md:py-36`):** Centered eyebrow pill + monumental split H2 (`Ready when` `#f2efe6` + `you are.` `#FFD600`) + dual CTAs (`Claim ₹99 Beta` + `Compare Plans`).
9. **Editorial Footer + Full-Width Wordmark:** 4-column link grid (`1.4fr 1fr 1fr 1fr`), giant duotone/outlined `AURAMIND` atmospheric SVG wordmark across the bottom edge fading into `#0a0a0b`, and legal/compliance line.

### Store Catalog Grid -> AuraMind Pricing, Beta & Feature Discovery
- **Unified Toolbar (`/pricing`, `/features`, `/dashboard` goal filters):** Top pill category tabs (`All Plans`, `Monthly`, `₹99 Beta` — active pill uses `#f2efe6` fill + `#0a0a0b` text), toggle/filter controls (`Monthly` vs `Annual`), and translucent `rgba(255,255,255,0.05)` filter controls with `rgba(255,214,0,0.4)` active ring.
- **Pricing Cards (Store-Style 3-Column Bento Grid):** `rounded-[24px]` `#1a1a1d` surface, `border-hair`, `28px–32px` padding, top status pill (`New` / `Most Popular` with pulsing `#FFD600` dot or `Best Value`), `#FFD600` category kicker, bold `Mona Sans` plan name (`Gold ₹199`, `Platinum ₹399`, `Diamond`), stacked benefit chips (`rounded-full`, `12px`), clear limits (`199`, `399`, `15 Calls`, `25 Calls`, WhatsApp), and full-width Bone CTA pill (`Get Started →`) fading into yellow outer glow on hover.
- **Sticky Detail / Checkout Layout (`/checkout`, `/beta/checkout`, `/goal/[id]`):** 12-column (`7 + 5`) layout with scrollable main plan/goal/timetable details on the left and a sticky glassmorphic summary/payment/action panel on the right.

---

## 5. UX, Loading Screen, Motion & Responsiveness

- **Branded Intro Curtain (`.am-intro`):** Crisp ~`1.4s` first-visit splash veil (`sessionStorage` gated so navigation between internal pages stays instant) with the AuraMind emblem fade-in, thin `#FFD600` hairline progress sweep, and upward curtain lift (`cubic-bezier(0.22, 1, 0.36, 1)`). Bypassed when `prefers-reduced-motion: reduce` is set or once per session.
- **Interaction & Micro-Motion Rules:**
  - `.btn-glow` outer electric-yellow bloom on hover for primary `#f2efe6` pills.
  - Card hover: `border-color` gently brightens to `rgba(255, 214, 0, 0.28)` with `-2px` Y transform.
  - Thin-stroke `Lucide-style` inline SVGs (`strokeWidth={1.75}`, `strokeLinecap="round"`, `strokeLinejoin="round"`).
  - Full `@media (prefers-reduced-motion: reduce)` compliance disabling marquee slides, scroll transforms, pulsing dots, and intro curtain.
- **Responsive Breakpoints (`360px` to `1920px`):**
  - `360px–639px`: Single-column stacks, `46px` mobile H1, compact horizontal sticky navbar (`Logo` + `Account/Theme` + `Hamburger`), full-screen mobile slide drawer, bottom app nav (`MobileBottomNav`) cleanly preserved.
  - `640px–1023px` (`768px` tablet): 2-column feature/plan grids, full spacing balance.
  - `1024px–1920px`: Center floating glass pill nav, 3-column Pricing/Feature grids, 12-column (`7+5`) sticky Goal/Checkout layouts, `1400px` centered container.

---

## 6. Architecture & Functional Preservation Contract

- **Preserved 100% Untouched:** All Next.js routes, API endpoints (`/api/*`), Supabase SSR auth & RLS, Google OAuth, Bolna AI calling, Meta WhatsApp check-ins, Google Calendar OAuth sync, UPI admin verification, spending kill switch, and current pricing figures (**Gold ₹199/mo**, **Platinum ₹399/mo with 15 AI calls + WhatsApp**, **Diamond with 25 AI calls + WhatsApp**, **₹99 20-day Platinum Beta**).
- **Reusable Design System (`components/ui/*`):** `Button`, `Card`, `SectionHeader`, `Badge`, `Input`/`Textarea`/`Select`, `Modal`, `PricingCard`, `IntroCurtain` + upgraded `Navbar`, `Footer`, `ThemeToggle`, `AuraMindBrand`, and `app/not-found.tsx`.
- **Full Page Coverage List (Step 3):** `/`, `/pricing`, `/features`, `/beta`, `/beta/checkout`, `/checkout`, `/payment/{pending,success,failed}`, `/login`, `/signup`, `/forgot-password`, `/auth/reset-password`, `/dashboard` (overview, goal wizard, 30-day timetable, focus timer, daily/weekly reports), `/goal/[id]`, `/ai-goal-planner`, `/ai-accountability`, `/friends`, `/friends/[username]`, `/chat`, `/community`, `/settings`, `/about`, `/faq`, `/blog`, `/blog/[slug]`, `/contact`, `/admin`, legal pages, and `/not-found`.

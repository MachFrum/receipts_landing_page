# Kenya Receipts Landing Page v3 — AI Studio Build Prompt (Part 5)

> **Source of Truth:** `FINAL_LANDING_TASTE_SPEC.md` + `AI_STUDIO_BUILD_PROMPT.md` (updated `2026-12-28` after workspace & creative-freedom audit).
> **Workspace Reality:** This is the standalone Vite repo (`src/App.tsx`, `src/data/*`, `src/utils/*`, `src/components/*`, `public/media/*`). Do NOT reference `web/src/motion/*`.

---

## 1. Dependencies & Cleanup
- **5-Package Stack:**
  1. `motion` (`LazyMotion + domAnimation`, already installed) — interruptible cardstock deck physics, damped stamp recoil, `layoutId` ink-bar morphs.
  2. `three` + `@types/three` (already installed; **dynamically imported strictly on Wi-Fi/capable tier** so `Save-Data` pays `0 KB`).
  3. `lucide-react` (already installed) — `1.5px`-stroke monochrome icons (zero emojis).
  4. `@number-flow/react` (add, ~5 KB gzip) — mechanical folio counters in Section 2 and zero-jitter `tabular-nums` rolling on Section 5 sliders.
  5. `qrcode` (add, ~7 KB gzip; **dynamically imported only inside Share Lightbox**) — real scannable verification QR on the `1080×1350` PNG.
- **DROP `lenis`:** Remove `lenis` from `package.json` and `src/App.tsx` (zero wheel-hijacking; native scroll only).
- **Clean Existing Anti-Slop & Retire Legacy HUD:** Retire the floating desktop bottom dock in `src/components/CommandHud.tsx` (replaced by the mobile-only `Ask a claim` pill in Section 3), remove `Hold to re-stamp` from `src/data/i18nCopy.ts`, and remove `shadow-md` from `src/components/HeroProofStage.tsx` and `src/App.tsx`.
- **Hard Rules:**
  - **Hard Rule 1:** Never auto-publish a verdict naming a real political actor; all specimen claims are strictly institutional.
  - **Hard Rule 2:** `Contradicted` uses a stricter threshold; fail toward abstention, never accusation.
  - **Hard Rule 4:** `Share to WhatsApp` (`wa.me/?text=...`) enforces the published-only `canShare` gate.
- **Anti-Slop Drops:** Zero neon hexes (`#39BFC9`, `#4FE286`, `#A4B2FB`, `--accent-glow`), zero trailing italic headline words, zero italic eyebrows, zero cookie banners, zero `"MOST POPULAR"` pricing badges, `0px–2px` corners only (`9999px` *only* for the single mobile `Ask a claim` pill and `EN | SW` toggle). Use `overflow-x: clip` (NEVER `overflow-x: hidden`) on `html, body, main`.

---

## 2. Visual Tokens, Typography & Fidelity Tiers
- **Surfaces:** `--bg-rag-paper: #FBF9F5` · `--bg-vellum: #F4F0E8` · `--bg-surface: #FFFFFF` · `--bg-terracotta-band: #8C2D19` · `--bg-charcoal-slab: #121417` · `--bg-charcoal-card: #1B1E23` · `--bg-obsidian-footer: #0E1013`
- **Inks & Rules:** `--ink-primary: #0E1013` · `--ink-secondary: #3E434C` · `--ink-muted: #5C626E` · `--ink-on-dark: #F4F0E8` · `--ink-muted-on-dark: #A6ACB8` · `--border-hairline: #DCD5C9` · `--border-on-dark: #2C313A` · `--brand-seal: #8C2D19` · `--brand-seal-ivory: #FDFBF7` · `--accent-verdigris: #0A6C74` · `--accent-verdigris-dark: #5BA3A8` · `--highlight-wash: #F3E1B6`
- **Forensic Verdict Tokens:** `--verdict-supported-ink/bg`, `--verdict-contradicted-ink/bg`, `--verdict-context-ink/bg`, `--verdict-silent-ink/bg/on-dark`, `--verdict-recordonly-ink/bg` (dark-surface hexes: `#6DB884`, `#E07A68`, `#D49456`, `#9AA8C7`, `#5BA3A8`).
- **Typography (3 Families — Drop `Inter`):** `Fraunces` (100% upright display headlines), `Newsreader` (subheads & verbatim quotes), `IBM Plex Mono` (UI controls, eyebrows, stamps, `#page=N`, `tabular-nums`). 100% Sentence case on headlines, subheads, buttons, and nav links.
- **`useFidelityTier()`:** `saveData === true`, `effectiveType` in `['2g', 'slow-2g']`, or `prefers-reduced-motion: reduce` forces `Lite / Save-Data` (`<35 KB SSR / <115 KB SPA`, `0ms` transitions, `0 KB` video/3D, HTML verbatim extract + `<details>` image fallback, system serif/mono font fallback).

---

## 3. Global Shell
- **Sticky Masthead (`56px`, opaque `--bg-rag-paper`, `z-index: 40`, `border-bottom: 1px solid #DCD5C9`):**
  - Left: Flat `#8C2D19` `KR` Wax Seal (`24×24px`) + `Kenya Receipts` (`Fraunces` `700`).
  - Center (`>=1024px` only): `01 The record` · `02 47 Counties` · `03 Not in the record` · `04 Statutory math` (`scroll-margin-top: 72px` on all target sections).
  - Right: `EN | SW` toggle (`44×44px`, `+25%` Swahili expansion guards) + `Sound: Off / On` toggle (defaults `Off`, uses `src/utils/deskAudio.ts`).
  - **`EN | SW` Translation Scope:** Translate all visible UI chrome, section headings, controls, tabs, covenant cards, waitlist labels, and FAQ headings/answers into Swahili (`SW`); keep verbatim English official PDF quotes in their original printed English with a Swahili context summary.
- **Mobile Bottom Bar (`<768px` only):** Single centered pill `Ask a claim` (`SW: Uliza dai`), `min-height: 48px`, `bottom: max(12px, env(safe-area-inset-bottom))`, `<main>` `padding-bottom: 88px`. Auto-hides whenever `countySheetOpen || anyDialogOpen`. When tapped below the hero, opens a lightweight **Mobile Claim Desk `<dialog>`** so users never lose their scroll position mid-page (if already at the hero, focuses the inline Claim Desk).

---

## 4. Section-by-Section Build Spec

### Section 1: Hero, Light-Table Claim Desk & 3-Card Scan-Backed Receipts (`#FBF9F5`)
- **Desktop (`>=1024px`, `5 / 7` Asymmetric Broadside Grid inside first `100dvh`, NO `210vh` scroll-pinning):**
  - **Left (`5 cols`):**
    1. Eyebrow: `PRIMARY KENYAN RECORDS · ZERO SOCIAL MEDIA`
    2. H1 (`Fraunces` `700`, upright): `Claims fly fast in Kenya. Settle them with the official page.`
    3. Subhead (`Newsreader`, `#3E434C`): `Public debates get flooded with cropped screenshots and invented numbers. Paste any budget, bill, tariff, or speech claim — we check 93 official Kenyan filings and return the verbatim quote and page number.`
    4. **Forensic Light-Table Claim Desk:** `#FAF6EE` vellum, double `1px` rules (`0px–2px` radius), desktop `Paper-Lamp` radial sheen (`radial-gradient(280px circle at var(--mx) var(--my), rgba(140,45,25,0.08), transparent 70%)`), rotating `§` + `2px` `#8C2D19` bottom ink-rule sweep on focus, auto-detected mode badge (`CHECK` / `LOOK UP` / `COMPUTE` / `EXPLAIN`), cycling placeholders (`4.5s`, pause on focus), footer (`93 official filings · 3 free checks today · No login` with live `3 → 2 → 1 → 0` `sessionStorage` countdown), `#8C2D19` CTA `Pull the receipt →` (`SW: Vuta risiti →`, wired to `matchQueryToRealRoute` — extended to also resolve Section 7's 3 distinct example claims — displaying a crisp inline routing confirmation banner below the composer before/while navigating to the matched section).
    5. Starter Links (1 line, zero pills): Desktop `Affordable housing (1.81%)` · `EPRA +342c/kWh` · `Nairobi OSR (42% shortfall)`; Mobile `Affordable housing (1.81%)` · `EPRA +342c/kWh`.
    6. 1-Liner: `We never follow or trust social media — only primary records (Hansard, Kenya Gazette, OAG, CoB, National Treasury).`
  - **Right (`7 cols`):** **3-Card Scan-Backed Physical Stacked Receipts** (no empty stubs; `44px` top folder tabs, `01 / 03` tabular counter, click tabs + peeking-card click-wrap + keyboard arrows + mobile swipe):
    1. `01 Housing · #page=81` (`CONTRADICTED` — `3,611` vs `200,000` = `1.81%`, OAG FY 2024/25, `/media/proof-crops/q24-oag-housing-p81.webp`)
    2. `02 EPRA power · #page=27` (`SUPPORTED` — `+342 Kenya cents/kWh`, `Kenya Gazette Notice No. 19128`, `/media/proof-crops/q11-gazette-epra-p27.webp`)
    3. `03 Nairobi OSR · #page=20` (`MISSING CONTEXT` — `KES 10.56B` vs `KES 18.28B` target, `42%` shortfall, OAG Table 4, `/media/proof-crops/q23-oag-nairobi-osr-p20.webp`)
  - **Inside Each Card (`~800ms` snappy choreography):** `0ms` scan crossfade → `160ms` `#F3E1B6` amber highlight sweep → `360ms` redline draw → `620ms` damped stamp thud (+ optional `deskAudio`). Right pane shows the **real raster PDF scan** (served from `/media/proof-crops/...`) with `1.75×` circular glass optical loupe on desktop hover (`Save-Data / Lite` falls back to typeset HTML facsimile). Optional subtle paper/darkroom texture overlays from `/media/textures/sunlit-paper.webp` and `/media/textures/obsidian-darkroom.webp` may be used on `Rich` / `Standard` tiers (`0 KB` / disabled on `Save-Data`).
- **Below the Fold:** 3-column `"The Rumor Tax vs. The Record"` contrast strip.

### Section 2: Editorial Thesis / Manifesto Strip (`#8C2D19`)
- **Headline (`#FDFBF7`, upright `Fraunces`):** `Every figure traced to an official printed page. Zero social media. Zero guesswork.`
- **Rolling Ledger Counters (`@number-flow/react`):** `~550ms` staggered settle (`IntersectionObserver({ threshold: 0.25, once: true })`, `0ms` on `Save-Data`), static fallback `{ oag: 6999, county_budgets: 5198, treasury: 4965, gazette: 1319, hansard: 166, knbs_moh: 51, total_pages: 18698, filings: 93 }`. Clicking/activating any counter smooth-scrolls to `#registries` in Section 6 Block A and selects that registry row.
- **Summary Tag:** `18,698+ INDEXED PAGES · 93 FILINGS · 47 COUNTIES MAPPED · 2015–2026`.

### Section 3: 47-County Choropleth Atlas, 3D Relief & 2-Tap Compare (`#F4F0E8`)
- **Two-Tier Map:**
  - **Capable / Wi-Fi 3D (`WebGL2 && !saveData && deviceMemory >= 4`, plus `2D | 3D` toggle on mobile):** Extrude all 47 real county borders from `src/data/kenyaMapPaths.ts` into a sunlit vellum-and-brass topographic relief plinth + **8 sculpted flagship landmarks** (Nairobi KICC, Mombasa Tusks, Nyeri Mt. Kenya, Lamu Dhow/Arch, Kisumu Lake Pier, Nakuru Caldera, Eldoret Arch, Turkana Basin) + turned-brass archival survey pin fallback for the rest, all behind `createCountyLandmark(materials)` (`getCountyAnchor(code)`, `fitScale` `0.28–0.35`, `userData.countyCode`, `AbortController`, `disposeLandmarkGroup`, FOV `38°`, `OrbitControls` `20°–65°`, `selectedCountyA` / `COMPARE_ARMED` persists across `2D | 3D` toggles + `webglcontextlost` 2D fallback). **3D Performance Guardrails:** Cap pixel ratio at `Math.min(window.devicePixelRatio, 2)`, set `preserveDrawingBuffer: false`, and pause the `requestAnimationFrame` render loop via `IntersectionObserver` whenever Section 3 is scrolled out of view.
  - **`Save-Data` / Low-RAM:** 2D SVG choropleth (`kenyaMapPaths.ts`).
- **Map Header & Legacy Cleanup:** `"Try: Nairobi vs. Mombasa →"` 1-tap quick-compare + `"Select county (A–Z) ▾"` `<select>`. **Remove** the legacy former-province filter chips (`Coast`, `Central`, `Rift Valley`, etc.) and county search directory list from `src/components/CountyFiscalAtlas.tsx`.
- **2-Tap Zero-Scroll Compare:** Build on verified FY 2022/23 OAG OSR in `src/data/countyOagData.ts` + honest `"Not yet indexed"` slots for FY 2025/26 CoB. Auto-hide `Ask a claim` pill when County A mobile sheet (`40dvh`) is open. Compare `<dialog>` capped at **4 compact rows** (`Budgeted OSR`, `Actual collected + bar`, `% met / shortfall`, `Primary source anchor`, `white-space: nowrap`, `180ms` exit).

### Section 4: "When the Record Is Silent" / Refusal Stack (`#121417`)
- **Left (`5 cols`):** Eyebrow `03 · WHEN NO OFFICIAL RECORD EXISTS`, upright H2 `If it isn't on an official page, we don't claim it.`, Subhead, 3-Step Covenant Cards (`1px solid #2C313A`).
- **Right (`7 cols`):** 3-Card Refusal Deck (click-wrap + tab-selectable, NO sticky scroll trap; `200ms` `NOT IN THE RECORD` stamp settle `scale 1.08 → 1.00`; strictly institutional claims).

### Section 5: Everyday Kenyan Money (`#FBF9F5`)
- **2 Live Tabs (`Payslip` / `KPLC Fuel Cost Charge`, `44×44px`, `0ms` slider drag `@number-flow/react` `tabular-nums`, 1-line live readout chips) + 1-line Pump Fuel note:**
  1. `Payslip` (`KES 55,000` pre-computed default, presets `KES 28k / 55k / 120k`, tactile slider `min: KES 15,000 / max: KES 500,000 / step: KES 1,000` + numeric input so users can drag below `KES 24,000` and verify `PAYE = KES 0` after the `KES 2,400` personal relief; wired to `src/utils/civicMath.ts` NSSF/SHA `2.75%`/AHL `1.5%`/PAYE).
  2. `KPLC Fuel Cost Charge` (**kWh-driven** so zero unverified base tariffs are invented: presets `25 / 50 / 100 / 250 kWh` + slider computing exact `Fuel Energy Cost Charge = kWh × KES 3.42` — `KES 85.50 / 171.00 / 342.00 / 855.00` — citing `Kenya Gazette Notice No. 19128 #page=27`, plus a 1-line note explaining why full KES-token conversion requires the gazetted base tariff band).
  3. **1-Line Note below tabs:** `Pump fuel levy breakdown unlocks once the current EPRA Gazette notice is indexed.`
- **Mobile `<480px`:** Stacked 2-column ledger rows (`1fr auto`).

### Section 6: Registry Index, 3-Tier Access & About / FAQ (`#FFFFFF`)
- **Block A (`01–05` Registry Index):** Desktop left rail + `160ms` Specimen Card crossfade with **`0 Social Media / 0 Unverified Blogs`** exclusion stamp. Mobile `<details>` (`01 OAG Audits` `open` by default).
- **Block B (3-Tier Access & Waitlist, `1px` rule separator):** 3 equal hairline columns (`Citizen Free Forever` `KES 0 · LIVE TODAY`, `Analyst Pro` `KES 1,500/mo · WAVE 3`, `Civic Desk` `KES 15,000–60,000/mo · WAVE 3`). Two checkboxes (`Weekly Record Brief updates` + `Pro Pass / Civic Desk early access`), graceful client-side waitlist preview state (invalid-email, already-subscribed, and success states).
- **Block C (Founder's Note & 6-Question FAQ, `1px` rule separator):** Visible 2-sentence pull-quote above `<details>` `"A note from the founder — Why Kenya Receipts exists"` signed `Peter, Founder · Kenya Receipts` + 2×3 `<details>` FAQ.

### Section 7: Closing Live Claim Press & Forensic Colophon (`#0E1013`)
- Dark-vellum card (`#171A20`, `1px solid #2C313A`) + inline input + `Pull the receipt →` + 3 distinct example links.
- **Legal/Methods Row (Zero Dead Clicks):** `Sources Indexed` (scrolls to `#registries` in Section 6 Block A) · `47 Counties` (scrolls to `#county-atlas`) · `Methods & Corrections` & `Privacy (DPA 2019)` (open clean native `<dialog>` archival sheets) · `EN / SW` (toggles interface language). Followed by oversized `KENYA RECEIPTS` (`clamp(2.1rem, 10.5vw, 9.5rem)`) + `260ms` `#8C2D19` corner crop marks + `[#PAGE=1 · 18,698+ PAGES · ZERO SOCIAL MEDIA AS A SOURCE]`.

### Overlays (`<dialog>`)
- **Tear-Off Broadside PNG Lightbox:** `1080×1350` `<canvas>` PNG (`<60 KB`, `document.fonts.ready`, dynamic Swahili line-wrapping + `maxLines`, real `qrcode` matrix dynamically imported), serrated tear-line (`180ms`), `Share receipt ▾` (with `REC-D47` gate), `Download PNG`, `Copy citation`, `Dismiss`. Wire `history.pushState`/`popstate` for Android Back; `@media print` hides masthead, bottom pill, and `<dialog>` backdrops.
- **Full-Width Document Scan Loupe:** `100dvw × 92dvh` dark `<dialog>`, horizontal touch-panning auto-centered on `#page=N`.

---

## 5. Objective Pass/Fail Acceptance Gate
- `0` italic words in H1; `0` neon hexes; `>=44×44px` tap targets; `0` critical `axe-core` issues; `Cmd+F`/`Ctrl+F` expands `<details>`; `0` fabricated `#page=N`, county KES figures, or unverified fuel/levy rates.

# Kenya Receipts Landing Page v3 — AI Studio Build Prompt (Part 5)

> **Source of Truth:** Purely based on `FINAL_LANDING_TASTE_SPEC.md` (locked `2026-12-27`, patched `2026-12-28`).
> **Standard:** Carbon-grade deterministic execution — zero invented copy, zero invented `#page=N` or KES figures, zero SaaS slop.

---

## 1. Non-Negotiable Constraints & Dependencies
- **Zero new npm packages:** Do NOT install `gsap`, `framer-motion`/`motion`, `lenis`, `ogl`, `lottie`, or `@react-three/fiber`.
- **Primitives:** Use existing zero-dependency primitives (`lite.tsx`, `spring.ts` `springToLinear`, `useHapticsAndAudio.ts` defaulting to `Sound: Off`, `fidelity.ts`, `Redline.tsx`, `VerdictStamp.tsx`, `DetectiveStrings.tsx`) + native `<dialog>`, `<details>`/`<summary>`, CSS `linear(...)`, WAAPI, `animation-timeline: view()`, and HTML5 `<canvas>`.
- **Locked Springs & Easing:**
  - `SPRING_STACK_SHUFFLE`: `{ stiffness: 340, damping: 30, mass: 0.9 }` (`~420ms`)
  - `SPRING_STAMP_LAND`: `{ stiffness: 460, damping: 28, mass: 0.8 }` (`~250ms`)
  - `SPRING_MODAL_SNAP`: `{ stiffness: 380, damping: 32, mass: 0.85 }`
  - `SPRING_PILL_TOGGLE`: `{ stiffness: 520, damping: 36, mass: 0.85 }` (`~180ms`)
  - `--ease-editorial-out`: `cubic-bezier(0.22, 1, 0.36, 1)`
- **Web Audio Synthesis (when `Sound: On`):** `playPaperRustle` (`1400Hz Q=1.8`), `playStampThud` (`78Hz → 32Hz`).
- **Hard Rules:**
  - **Hard Rule 1:** Never auto-publish a verdict naming a real political actor; all specimen claims are strictly institutional.
  - **Hard Rule 2:** `Contradicted` uses a stricter threshold than the other four labels; fail toward abstention, never toward accusation.
  - **Hard Rule 4:** `Share to WhatsApp` (`wa.me/?text=...`) enforces the published-only `canShare` gate.
- **Anti-Slop Drops:** Zero neon hexes (`#39BFC9`, `#4FE286`, `#A4B2FB`, `--accent-glow`), zero trailing italic headline words, zero italic eyebrows, zero `"Hold to re-stamp"`, zero cookie banners, zero emojis (use `1.5px`-stroke inline SVGs), zero `"MOST POPULAR"` pricing badges, zero `rounded-xl shadow-md` SaaS cards (`0px–2px` corners only, `9999px` *only* for the single mobile `Ask a claim` pill and `EN | SW` toggle). Use `overflow-x: clip` (NEVER `overflow-x: hidden`) on `html, body, main`.

---

## 2. Visual Tokens, Typography & Fidelity Tiers
- **Surfaces:** `--bg-rag-paper: #FBF9F5` · `--bg-vellum: #F4F0E8` · `--bg-surface: #FFFFFF` · `--bg-terracotta-band: #8C2D19` · `--bg-charcoal-slab: #121417` · `--bg-charcoal-card: #1B1E23` · `--bg-obsidian-footer: #0E1013`
- **Inks & Rules:** `--ink-primary: #0E1013` · `--ink-secondary: #3E434C` · `--ink-muted: #5C626E` · `--ink-on-dark: #F4F0E8` · `--ink-muted-on-dark: #A6ACB8` · `--border-hairline: #DCD5C9` · `--border-on-dark: #2C313A` · `--brand-seal: #8C2D19` · `--brand-seal-ivory: #FDFBF7` · `--accent-verdigris: #0A6C74` · `--accent-verdigris-dark: #5BA3A8` · `--highlight-wash: #F3E1B6`
- **Forensic Verdict Tokens:** `--verdict-supported-ink/bg`, `--verdict-contradicted-ink/bg`, `--verdict-context-ink/bg`, `--verdict-silent-ink/bg/on-dark`, `--verdict-recordonly-ink/bg` (dark-surface hexes: `#6DB884`, `#E07A68`, `#D49456`, `#9AA8C7`, `#5BA3A8`).
- **Typography:** `Fraunces` (100% upright display headlines), `Newsreader` (subheads & verbatim quotes), `Inter` (UI controls), `IBM Plex Mono` (upright uppercase eyebrows, stamps, `#page=N`, `tabular-nums`). 100% Sentence case on headlines, subheads, buttons, and nav links.
- **`useFidelityTier()`:** `saveData === true`, `effectiveType` in `['2g', 'slow-2g']`, or `prefers-reduced-motion: reduce` forces `Lite / Save-Data` (`<35 KB SSR / <115 KB SPA`, `0ms` transitions, `0 KB` video/3D, HTML verbatim extract + `<details>` image fallback, system serif/mono font fallback).

---

## 3. Global Shell
- **Sticky Masthead (`56px`, opaque `--bg-rag-paper`, `z-index: 40`, `border-bottom: 1px solid #DCD5C9`):**
  - Left: Flat `#8C2D19` `KR` Wax Seal (`24×24px`) + `Kenya Receipts` (`Fraunces` `700`).
  - Center (`>=1024px` only): `01 The record` · `02 47 Counties` · `03 Not in the record` · `04 Statutory math` (`scroll-margin-top: 72px` on all target sections).
  - Right: `EN | SW` toggle (`44×44px`, `+25%` Swahili expansion guards) + `Sound: Off / On` toggle (defaults `Off`).
- **Mobile Bottom Bar (`<768px` only):** Single centered pill `Ask a claim` (`SW: Uliza dai`), `min-height: 48px`, `bottom: max(12px, env(safe-area-inset-bottom))`, `<main>` `padding-bottom: 88px`. Auto-hides whenever `countySheetOpen || anyDialogOpen`.

---

## 4. Section-by-Section Build Spec

### Section 1: Hero, Light-Table Claim Desk & 5-Card Stacked Receipts (`#FBF9F5`)
- **Desktop (`>=1024px`, `5 / 7` Asymmetric Broadside Grid):**
  - **Left (`5 cols`):**
    1. Eyebrow: `PRIMARY KENYAN RECORDS · ZERO SOCIAL MEDIA`
    2. H1 (`Fraunces` `700`, upright): `Claims fly fast in Kenya. Settle them with the official page.`
    3. Subhead (`Newsreader`, `#3E434C`): `Public debates get flooded with cropped screenshots and invented numbers. Paste any budget, bill, tariff, or speech claim — we check 93 official Kenyan filings and return the verbatim quote and page number.`
    4. **Forensic Light-Table Claim Desk:** `#FAF6EE` vellum, double `1px` rules (`0px–2px` radius), desktop `Paper-Lamp` radial sheen (`radial-gradient(280px circle at var(--mx) var(--my), rgba(140,45,25,0.08), transparent 70%)`), rotating `§` + `2px` `#8C2D19` bottom ink-rule sweep on focus, auto-detected mode badge (`CHECK` / `LOOK UP` / `COMPUTE` / `EXPLAIN`), cycling placeholders (`4.5s`, pause on focus), footer (`useCoverage()` with `93 official filings` fallback · `3 free checks today` · `No login`), `#8C2D19` CTA `Pull the receipt →` (`SW: Vuta risiti →`).
    5. Starter Links (1 line, zero pills): Desktop `Affordable housing (1.81%)` · `EPRA +342c/kWh` · `Debt vs. 55% PFM cap`; Mobile `Affordable housing (1.81%)` · `EPRA +342c/kWh`.
    6. 1-Liner: `We never follow or trust social media — only primary records (Hansard, Kenya Gazette, OAG, CoB, National Treasury).`
  - **Right (`7 cols`):** 5-Card Dual-Mode Stacked Receipts (`44px` top folder tabs, `overflow-x: auto` on `360px`, 3 peeking edges, visible `01 / 05` tabular counter):
    1. `01 Housing · #page=81` (`CONTRADICTED` — `3,611` vs `200,000` = `1.81%`, OAG FY 2024/25)
    2. `02 EPRA power · #page=27` (`SUPPORTED` — `+342 Kenya cents/kWh`, `Kenya Gazette Notice No. 19128`, `kenya-gazette-vol-cxxviino-266`)
    3. `03 Public debt` (`LIVE CHECK READY — OPEN IN DESK →`)
    4. `04 Nairobi OSR · #page=20` (`MISSING CONTEXT` — `KES 10.56B` vs `KES 18.28B` target, `42%` shortfall, OAG Table 4)
    5. `05 Uni funding` (`LIVE CHECK READY — OPEN IN DESK →`)
  - **Dual Interaction:** Click-behind wrap (`SPRING_STACK_SHUFFLE`, sets manual override until scroll crosses next threshold) + Desktop `210vh` native scroll-scrub (`position: sticky; top: 76px`, `"Skip to 47 Counties ↓"` anchor) + Mobile horizontal swipe/tabs.
  - **Inside Each Card (`t=0ms..3100ms` 6-beat storyboard):** Left (`Redline` at `t=1400ms`, `VerdictStamp` at `t=2600ms`, scale bar, verbatim quote); Right (Typeset archival facsimile DOM with monospaced page header, ruled excerpt box, `#F3E1B6` amber highlight, line numbers, `180ms` double-buffered crossfade at `t=800ms`, desktop hover `1.75x` Optical Loupe Magnifier). Conditional `voteRecord` / `videoAnchor` pills hidden when `null`.
- **Below the Fold:** 3-column `"The Rumor Tax vs. The Record"` contrast strip.

### Section 2: Editorial Thesis / Manifesto Strip (`#8C2D19`)
- **Headline (`#FDFBF7`, upright `Fraunces`):** `Every figure traced to an official printed page. Zero social media. Zero guesswork.`
- **Rolling Ledger Counters:** `~550ms` staggered settle (`65ms` stagger, `cubic-bezier(0.22, 1, 0.36, 1)`, `IntersectionObserver({ threshold: 0.25, once: true })`, `0ms` on `Save-Data`), wired to `useCoverage()` with inline fallback `{ oag: 6999, county_budgets: 5198, treasury: 4965, gazette: 1319, hansard: 166, knbs_moh: 51, total_pages: 18698, filings: 93 }`. Hovering/focusing highlights a jump-link to Section 6.
- **Summary Tag:** `18,698+ INDEXED PAGES · 93 FILINGS · 47 COUNTIES MAPPED · 2015–2026`.

### Section 3: 47-County Choropleth Atlas, 3D Landmarks & 2-Tap Compare (`#F4F0E8`)
- **Two-Tier Map:**
  - **Capable / Wi-Fi 3D (`WebGL2 && !saveData && deviceMemory >= 4`, plus `2D | 3D` toggle on mobile):** Extruded 3D Kenya + 47 lazy-loaded `three@0.187.0` landmarks (`createCountyLandmark(materials: LandmarkMaterials): THREE.Group`, `1.0×1.0×1.4` normalized, `<=2,500` tris, `<=12` meshes, host-computed `getCountyAnchor(code)` & `fitScale` `0.28–0.35`, `userData.countyCode`, `AbortController` + archival brass pin fallback, `disposeLandmarkGroup(group)`, FOV `38°`, `OrbitControls` `20°–65°`, `selectedCountyA` / `COMPARE_ARMED` state persists across `2D | 3D` toggles + `webglcontextlost` 2D fallback).
  - **`Save-Data` / Low-RAM:** 2D SVG choropleth (`<42 KB`).
- **Map Header:** `"Try: Nairobi vs. Mombasa →"` 1-tap quick-compare + subtle `"Select county (A–Z) ▾"` `<select>`.
- **2-Tap Zero-Scroll Compare:**
  1. Tap County A: `320ms` landmark rise; stats card / `40dvh` mobile sheet (auto-hides `Ask a claim` pill) showing 6–7 CoB FY 2025/26 + OAG metrics (`"Not yet indexed"` for unextracted fields; Nairobi `OAG FY 2022/23 Table 4 [#page=20]`) + `Compare`.
  2. Tap `Compare`: County A locks (`#8C2D19`, `pointer-events: none; aria-disabled="true"`, hatched fill) + banner `Locked: [County A] · Tap a second county` + `[Cancel]` / `Esc`.
  3. Tap County B: `200ms` 2D arc / `~350–450ms` 3D plinth arc + camera framing → zero-scroll `<dialog>` capped at **4 compact rows** (`Budgeted OSR`, `Actual collected + bar`, `% met / shortfall`, `Primary source anchor`, `white-space: nowrap` `KES 18.28B`, `180ms` exit).

### Section 4: "When the Record Is Silent" / Refusal Stack (`#121417`)
- **Left (`5 cols`):** Eyebrow `03 · WHEN NO OFFICIAL RECORD EXISTS`, upright H2 `If it isn't on an official page, we don't claim it.`, Subhead, 3-Step Covenant Cards (`1px solid #2C313A`).
- **Right (`7 cols`):** 3-Card Refusal Deck (click-wrap + tab-selectable, NO second sticky scroll trap; `200ms` `NOT IN THE RECORD` stamp settle `scale 1.08 → 1.00`; strictly institutional claims).

### Section 5: Everyday Kenyan Money (`#FBF9F5`)
- **Tabs (`44×44px`, `Payslip` / `KPLC Token` / `Pump Fuel`, `180ms` `SPRING_PILL_TOGGLE`, `0ms` slider drag `tabular-nums`, 1-line live readout chips):**
  1. `Payslip` (`KES 55,000` pre-computed default, presets `KES 28k / 55k / 120k`, slider `min/max/step: KES 1,000` + numeric input, exact 2026 NSSF Tier I/II, SHA `2.75%`, AHL `1.5%`, PAYE + `KES 2,400/mo` relief).
  2. `KPLC Token` (`KES 1,000` / `2,500`, `+342c/kWh` `Kenya Gazette Notice No. 19128 #page=27`; unverified sub-lines marked `Rate pending corpus verification`).
  3. `Pump Fuel` (marked `Rate pending corpus verification` until EPRA pump-price Gazette notice is ingested).
- **Mobile `<480px`:** Stacked 2-column ledger rows (`1fr auto`).

### Section 6: Registry Index, 3-Tier Access & About / FAQ (`#FFFFFF`)
- **Block A (`01–05` Registry Index):** Desktop left rail + `160ms` Specimen Card crossfade with **`0 Social Media / 0 Unverified Blogs`** exclusion stamp. Mobile `<details>` (`01 OAG Audits` `open` by default).
- **Block B (3-Tier Access & Waitlist, `1px` rule separator):** `animation-timeline: view()` (`animation-range: entry 0% cover 24%` + fallback). 3 equal hairline columns (`Citizen Free Forever` `KES 0 · LIVE TODAY`, `Analyst Pro` `KES 1,500/mo · WAVE 3`, `Civic Desk` `KES 15,000–60,000/mo · WAVE 3`). Two checkboxes (`Weekly Record Brief updates` + `Pro Pass / Civic Desk early access`), inline `POST /auth/waitlist` with invalid-email, network-retry, and already-subscribed states.
- **Block C (Founder's Note & 6-Question FAQ, `1px` rule separator):** Visible 2-sentence pull-quote above `<details>` `"A note from the founder — Why Kenya Receipts exists"` signed `Peter, Founder · Kenya Receipts` (`260ms` expand) + 2×3 `<details>` FAQ (`200ms` `+` → `×`).

### Section 7: Closing Live Claim Press & Forensic Colophon (`#0E1013`)
- Dark-vellum card (`#171A20`, `1px solid #2C313A`) + inline input + `Pull the receipt →` + 3 distinct example links.
- Legal/Methods row (`Methods & Corrections` · `Sources Indexed` · `Privacy (DPA 2019)` · `47 Counties` · `EN / SW`) + Oversized `KENYA RECEIPTS` (`clamp(2.1rem, 10.5vw, 9.5rem)`) + `260ms` `#8C2D19` corner crop marks (`IntersectionObserver({ threshold: 0.3, once: true })`) + `[#PAGE=1 · {useCoverage().total_pages}+ PAGES · ZERO SOCIAL MEDIA AS A SOURCE]`.

### Overlays (`<dialog>`)
- **Tear-Off Broadside PNG Lightbox:** `1080×1350` `<canvas>` PNG (`<60 KB`, `document.fonts.ready`, dynamic Swahili line-wrapping + `maxLines`, no fake QR box), serrated tear-line (`180ms`), `Share receipt ▾` (with `REC-D47` gate), `Download PNG`, `Copy citation`, `Dismiss`. Wire `history.pushState`/`popstate` for Android Back; `@media print` hides masthead, bottom pill, and `<dialog>` backdrops.
- **Full-Width Document Scan Loupe:** `100dvw × 92dvh` dark `<dialog>`, horizontal touch-panning auto-centered on `#page=N`.

---

## 5. Objective Pass/Fail Acceptance Gate
- `0` italic words in H1; `0` neon hexes; `>=44×44px` tap targets; `0` critical `axe-core` issues; `Cmd+F`/`Ctrl+F` expands `<details>`; `0` fabricated `#page=N`, county KES figures, or unverified fuel/levy rates.

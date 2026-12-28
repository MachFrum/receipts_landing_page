# Kenya Receipts Landing Page v3 — Final Taste & Build Spec

> **Status:** `ALL SECTIONS LOCKED` — **Global Lock, Sections 1–7, Overlays & Justification LOCKED** (`2026-12-27`) | `OWNER_NOTES_V3.md §8` `RESOLVED` | Part 5 AI Studio Prompt `PENDING` (held per Owner)
> **Boundary:** Living specification in `scratch/ai_studio/`. Do NOT edit repo code from this document; once all sections are locked, Part 4 becomes the single conflict-free AI Studio build prompt.

---

## Part 1 — Global Lock (Dependencies, Tokens, Shell & Guardrails)

### 1.1 Dependencies (Zero New Packages)
- **Zero new npm dependencies** (`gsap`, `framer-motion` / `motion`, `lenis`, `ogl`, `lottie`, `@react-three/fiber` are strictly excluded).
- **Motion & Audio:** Use existing zero-dependency primitives (`web/src/motion/lite.tsx`, `spring.ts` `springToLinear`, `useHapticsAndAudio.ts` opt-in Web Audio foley defaulting to `Off`, `fidelity.ts`, `Redline.tsx`, `VerdictStamp.tsx`, `DetectiveStrings.tsx`) + native platform primitives (`<dialog>`, `<details>`/`<summary>`, CSS `linear(...)`, WAAPI, `animation-timeline: view()`, HTML5 `<canvas>`).
  - **Locked Springs & Easing:** `SPRING_STACK_SHUFFLE {340, 30, 0.9}`, `SPRING_STAMP_LAND {460, 28, 0.8}`, `SPRING_MODAL_SNAP {380, 32, 0.85}`, `SPRING_PILL_TOGGLE {520, 36, 0.85}`, and `--ease-editorial-out`.
  - **Web Audio Synthesis (when `Sound: On`):** `playPaperRustle` (`1400Hz Q=1.8`), `playStampThud` (`78Hz → 32Hz`).
- **Map:** 2D SVG choropleth is the committed default (`three@0.187.0` is already F4-approved if ever toggled on desktop Wi-Fi).

### 1.2 Visual Tokens & Typography
- **Surfaces:** `--bg-rag-paper: #FBF9F5` · `--bg-vellum: #F4F0E8` · `--bg-surface: #FFFFFF` · `--bg-terracotta-band: #8C2D19` · `--bg-charcoal-slab: #121417` · `--bg-charcoal-card: #1B1E23` · `--bg-obsidian-footer: #0E1013`
- **Inks & Rules:** `--ink-primary: #0E1013` · `--ink-secondary: #3E434C` · `--ink-muted: #5C626E` · `--ink-on-dark: #F4F0E8` · `--ink-muted-on-dark: #A6ACB8` · `--border-hairline: #DCD5C9` · `--border-on-dark: #2C313A` · `--brand-seal: #8C2D19` · `--brand-seal-ivory: #FDFBF7` · `--accent-verdigris: #0A6C74` · `--accent-verdigris-dark: #5BA3A8` · `--highlight-wash: #F3E1B6`
- **Forensic Verdict Tokens:** `--verdict-supported-ink/bg`, `--verdict-contradicted-ink/bg`, `--verdict-context-ink/bg`, `--verdict-silent-ink/bg/on-dark`, `--verdict-recordonly-ink/bg`.
- **Typography:** `Fraunces` (100% upright display headlines — zero trailing italics), `Newsreader` (subheads & verbatim quotes), `Inter` (UI controls), `IBM Plex Mono` (upright uppercase eyebrows, stamps, `#page=N`, `font-variant-numeric: tabular-nums`).
- **Casing:** 100% Sentence case on headlines, subheads, buttons, and nav links. Uppercase reserved exclusively for `IBM Plex Mono` stamps, badges, and eyebrows.

### 1.3 Global Shell & Anti-Slop Guardrails
- **Sticky Masthead (`56px`, opaque `--bg-rag-paper`, `z-index: 40`, `border-bottom: 1px solid #DCD5C9`):**
  - Left: Flat `#8C2D19` vector `KR` Wax Seal (`24×24px`, zero blur/glow) + `Kenya Receipts` (`Fraunces` `700`).
  - Center (Desktop `>=1024px` only): `01 The record` · `02 47 Counties` · `03 Not in the record` *(+ `04` if kept per §8)*.
  - Right: `EN | SW` toggle (`+25%` Swahili expansion guards, `44×44px` hit target) + `Sound: Off / On` toggle (defaults to `Off`).
- **Mobile Bottom Bar (`<768px` only):** **ONE single centered pill: `Ask a claim`** (`SW: Uliza dai`), `min-height: 48px`, `bottom: max(12px, env(safe-area-inset-bottom))`, `<main>` `padding-bottom: 88px`. Auto-hides whenever any `<dialog>` opens.
- **Global Drops:** Zero neon hexes (`#39BFC9`, `#4FE286`, `#A4B2FB`, `--accent-glow`), zero trailing italic headline words, zero italic eyebrows, zero `"Hold to re-stamp"`, zero cookie banners, zero fabricated `#page=N` or county KES figures.

### 1.4 Fidelity Tiers (`useFidelityTier()`) & `Save-Data` Matrix
- **Detection Rules:** `navigator.connection?.saveData === true`, `effectiveType` in `['2g', 'slow-2g']`, or `prefers-reduced-motion: reduce` forces `Lite/Save-Data`.
- **3-Tier Matrix:**
  - `Wi-Fi / Rich`: Full spring choreography, optional desktop 3D landmarks (`three@0.187.0`), Web Audio foley (when `Sound: On`).
  - `4G / Standard`: 2D SVG choropleth, CSS/WAAPI transitions, no 3D WebGL.
  - `Lite / Save-Data`: `<35 KB SSR / <115 KB SPA` budget, `0ms` transitions, `0 KB` video/3D, HTML verbatim extract + `<details>` image fallback, system serif/mono font fallback.

### 1.5 Objective Pass/Fail Acceptance Gate
- `0` italic words in H1; `0` neon hexes anywhere in DOM/CSS; `>=44×44px` tap targets on all interactive controls; `0` critical `axe-core` issues; `Cmd+F` / `Ctrl+F` expands `<details>` elements; `0` fabricated `#page=N` or county KES figures.

---

## Part 2 — Section-by-Section Locked Decisions

### Section 1: Hero, Light-Table Claim Desk & 5-Card Stacked Receipts (`LOCKED`)

- **Lead & Mix:** Carbon leads the architecture, 5-card stack, H1/CTA copy, Light-Table composer, and below-the-fold Rumor-Tax bridge. Neon contributes cycling claim placeholders and the strict `LIVE CHECK READY` `#page=N` honesty rule.
- **Desktop Layout (`>=1024px`, `5 / 7` Asymmetric Broadside Grid inside first `100dvh`):**
  - **Left Column (`5 cols`) — Problem → Solution + Forensic Light-Table Composer:**
    1. **Eyebrow (`IBM Plex Mono`, `11px`, uppercase, `#8C2D19`, upright):** `PRIMARY KENYAN RECORDS · ZERO SOCIAL MEDIA`
    2. **H1 (`Fraunces` `700`, `100%` upright, zero italics):** `Claims fly fast in Kenya. Settle them with the official page.`
    3. **2-Line Subhead (`Newsreader`, `#3E434C`):** `Public debates get flooded with cropped screenshots and invented numbers. Paste any budget, bill, tariff, or speech claim — we check 93 official Kenyan filings and return the verbatim quote and page number.`
    4. **Forensic Light-Table Claim Desk:** Recessed `#FAF6EE` vellum chamber with double `1px` rules (`border-radius: 0px–2px`, zero soft SaaS `box-shadow`), desktop-only `Paper-Lamp` warm radial cursor sheen (`@media (hover: hover) and (pointer: fine)`, `radial-gradient(280px circle at var(--mx) var(--my), rgba(140,45,25,0.08), transparent 70%)`), rotating `§` register mark + `2px` `#8C2D19` bottom ink-rule sweep on focus, auto-detected mode badge (`CHECK` / `LOOK UP` / `COMPUTE` / `EXPLAIN`), **cycling Kenyan claim placeholders** (`4.5s` cycle, pausing immediately on focus), footer metadata (`useCoverage()` hook with `93 official filings` fallback · `3 free checks today` · `No login`), and primary `#8C2D19` CTA **`Pull the receipt →`** (`SW: Vuta risiti →`).
    5. **Starter Links (1 single line, quiet underlined text links — zero pill badges):**
       - Desktop (3): `Affordable housing (1.81%)` · `EPRA +342c/kWh` · `Debt vs. 55% PFM cap`
       - Mobile `<768px` (2): `Affordable housing (1.81%)` · `EPRA +342c/kWh`
    6. **No-Social-Media 1-Liner:** `We never follow or trust social media — only primary records (Hansard, Kenya Gazette, OAG, CoB, National Treasury).`
  - **Right Column (`7 cols`) — 5-Card Dual-Mode Physical Stacked Receipts:**
    - **Visual Geometry:** 5 aligned `44px`-tall archival folder index tabs along the top rail (mobile `360px`: `overflow-x: auto` with `scrollbar-none` or 2-row compact rail) + **3 visible peeking paper edges** (`Active Front Card` + `Sheet +1` + `Sheet +2`) + visible `01 / 05` tabular counter synced to scroll.
    - **5 Cards (Grounded in Corpus & `GENZ_CLAIMS_DIGEST.md`, strictly institutional — never naming a living person):**
      1. `01 Housing · #page=81` (`CONTRADICTED` — `3,611` vs `200,000` = `1.81%`, OAG FY 2024/25)
      2. `02 EPRA power · #page=27` (`SUPPORTED` — `+342 Kenya cents/kWh`, Kenya Gazette Notice No. 19128, `kenya-gazette-vol-cxxviino-266`)
      3. `03 Public debt` (CoB Debt Service / 55% PFM Act cap — displays `LIVE CHECK READY — OPEN IN DESK →` unless exact corpus `#page=N` is verified; never fake `#page=N`)
      4. `04 Nairobi OSR · #page=20` (`MISSING CONTEXT` — `KES 10.56B` vs `KES 18.28B` target, `42%` shortfall, OAG Table 4)
      5. `05 Uni funding` (5-Band Means Testing / High Court Art. 27 — `LIVE CHECK READY — OPEN IN DESK →` unless exact corpus `#page=N` is verified)
    - **Dual Interaction & Scroll-vs-Click Lock:**
      1. *Click-Behind Wrap:* Clicking any peeking back sheet or top folder tab brings it forward via `springToLinear({ stiffness: 340, damping: 30, mass: 0.9 })` (`~420ms` `proposal`) and tucks the front card to the back, setting a manual override that releases only when scroll crosses the next threshold (or smoothly scrolls to that card's threshold).
      2. *Desktop Scroll-Scrub (`>=1024px`, `!lite`):* `210vh` native-scroll wrapper (`position: sticky; top: 76px`; `html, body, main` MUST use `overflow-x: clip`, never `overflow-x: hidden`) cycling `01 → 05` with zero wheel-hijacking + subtle `"Skip to 47 Counties ↓"` anchor at bottom-left.
      3. *Mobile (`<1024px`):* Unpinned (`position: static`, zero vertical scroll trap) with horizontal touch-swipe + tappable top folder tabs.
    - **Inside Each Card (Clean 2-Pane Split, Zero Nested Tabs, `t=0ms..3100ms` 6-Beat Storyboard):**
      - Left: Source header, claim headline with animated `Redline` strike (`t=1400ms`), `VerdictStamp` (`t=2600ms`, `250ms` `proposal` damped spring), scale bar, verbatim quote.
      - Right: Typeset archival facsimile DOM (monospaced page header, ruled excerpt box, `#F3E1B6` amber highlight, line numbers; `180ms` double-buffered crossfade at `t=800ms`, zero blank white flash) + curved `#8C2D19` callout thread. On `Rich` desktop (`@media (hover: hover) and (pointer: fine)`), hovering activates a `1.75x` circular archival Optical Loupe Magnifier (`0` npm deps).
      - Footer: `Preview & share receipt` · `Copy citation` · `Open full-width scan`.
      - **Data-Driven Conditional Slots (Hidden when `null`, Previewable via `?preview=full`):** If a receipt carries `voteRecord` (Hansard/Votes & Proceedings) or `videoAnchor` (`[MM:SS]` primary/official clip), render compact hairline pills (`Parliamentary vote ↗` / `Watch cited moment [MM:SS] ↗`). Hidden automatically when absent so zero fake links ever ship publicly.
- **Bridge Just Below the Fold:** 3-column `"The Rumor Tax vs. The Record"` contrast strip (`Viral social thread` vs. `Generic AI chatbot` vs. `Kenya Receipts`).
- **Explicit Section 1 Drops:**
  - Dropped Carbon's 3 struck-through rumor chips *above* the H1 (moved that contrast job into the Rumor-Tax bridge below the fold to protect `1440×900` vertical breathing room).
  - Dropped Neon's 4-pill `Evidence Lens Switcher` inside the right-hand scan pane (avoids tabs-inside-tabs; keep deep lens tabs for `/claims/{id}`).
  - Dropped `"Hold to re-stamp"`, trailing italic *`receipt.`*, `03 Silence` nav label, and WebGL/canvas particles.

---

### Section 2: Editorial Thesis / Manifesto Strip (`LOCKED`)

- **Surface:** Full-bleed `#8C2D19` Gazette Terracotta Lacquer band (`py-10`), zero body-copy columns on red, zero graphics overlapping text.
- **Display Headline (`#FDFBF7`, upright `Fraunces`):**
  `Every figure traced to an official printed page. Zero social media. Zero guesswork.`
- **Rolling Ledger Counters (One-shot mechanical digit roll on viewport entry via `transform: translateY`, `~550ms` staggered settle with `65ms` per-counter stagger, `cubic-bezier(0.22, 1, 0.36, 1)`, `IntersectionObserver({ threshold: 0.25, once: true })`, instant static on `Save-Data` / `reduced-motion`; wired live to `useCoverage()` / `GET /coverage` with inline static fallback `{ oag: 6999, county_budgets: 5198, treasury: 4965, gazette: 1319, hansard: 166, knbs_moh: 51, total_pages: 18698, filings: 93 }`; hovering/focusing any counter highlights a hairline jump-link to that registry in Section 6):**
  - `6,999` `OAG AUDITS` · `5,198` `COUNTY BUDGETS` · `4,965` `TREASURY ESTIMATES` · `1,319` `KENYA GAZETTE` · `166` `HANSARD & VOTES` · `51` `KNBS & MOH`
- **Summary Tag:** `18,698+ INDEXED PAGES · 93 FILINGS · 47 COUNTIES MAPPED · 2015–2026` *(updates dynamically from `useCoverage()` as new filings are promoted)*.
- **Explicit Drops:** Dropped `HUMAN AUDIT ON NAMED OFFICIALS` (no staffed human review team yet), dropped abstract `5 OFFICIAL REGISTRIES`, dropped `Kenya Law` until indexed in `DOCS_V2.jsonl`.

---

### Section 3: 47-County Choropleth Atlas, 3D Landmarks & 2-Tap Compare (`LOCKED`)

- **Surface:** `#F4F0E8` warm vellum ledger.
- **Two-Tier Map Architecture (Zero Compromise on Capable Devices):**
  - **Capable / Wi-Fi 3D Tier (`WebGL2 && !saveData && deviceMemory >= 4`, plus `2D | 3D` toggle on mobile):** Upgrades `CountiesScene3D.ts` plinth + brushed-brass trim from the schematic `7×8` grid to **true-polygon extruded 3D Kenya** (47 actual county borders, height-mapped to fiscal performance).
    - **All 47 Bespoke Procedural `three@0.187.0` County Landmarks (Lazy-Loaded Per County on Tap):** Every county has its own bespoke `THREE.Group` landmark (e.g., KICC for Nairobi `047`, Pembe za Ndovu for Mombasa `001`, Thimlich Ohinga for Migori `044`) fetched lazily only when tapped, built to a strict **Landmark Consistency Contract**:
      - **Shared Material Injection:** `createCountyLandmark(materials: LandmarkMaterials): THREE.Group` receives 4 pre-compiled materials (`paper: #FBF9F5`, `inkLine: #0E1013 EdgesGeometry`, `terracotta: #8C2D19`, `brass`) — zero per-agent material allocation.
      - **Normalized Bounds & Host Mounting:** Locally normalized `1.0 × 1.0 × 1.4` units (`<= 2,500` triangles, `<= 12` meshes), bottom-center origin `(0, 0, 0)`. Host `CountiesScene3D.ts` computes `getCountyAnchor(code)` (`centroidX, countyTopY + 0.002, centroidZ`) and `fitScale` (`0.28–0.35` world units).
      - **Raycast, Async & Cleanup:** `group.traverse(o => o.userData.countyCode = code)`; `AbortController` cancellation + generic **archival brass pin** fallback on load failure; `disposeLandmarkGroup(group)` disposes geometries only (never shared materials).
      - **Camera & `2D | 3D` Persistence:** `PerspectiveCamera` FOV `38°`, `OrbitControls` polar clamp `20°–65°`; `selectedCountyA` / `COMPARE_ARMED` state persists across `2D | 3D` toggles + `webglcontextlost` 2D fallback.
  - **`Save-Data` / Low-RAM 2D Fallback:** Clean 2D geographic SVG choropleth (`<42 KB`, `60–100 FPS`).
- **Map Header:** Includes `"Try: Nairobi vs. Mombasa →"` 1-tap quick-compare link + subtle `"Select county (A–Z) ▾"` `<select>` for keyboard/SR/3D accessibility.
- **2-Tap Zero-Scroll Compare (`IDLE → COUNTY_A_OPEN → COMPARE_ARMED → COMPARE_MODAL_OPEN`):**
  1. **Tap County A:** In 3D, County A's landmark rises (`320ms` damped spring `scaleY: 0 → 1`); stats card opens (or `40dvh` mobile sheet — **auto-hides `Ask a claim` bottom pill** so it never covers `Compare`) showing **6–7 rich CoB FY 2025/26 + OAG metrics** (`"Not yet indexed"` for any unextracted FY 2025/26 field; Nairobi labeled `OAG FY 2022/23 Table 4 [#page=20]`) + subtle **`Compare`** button.
  2. **Tap `Compare`:** Card hides immediately; County A locks in `#8C2D19` terracotta with `pointer-events: none; aria-disabled="true"` + diagonal hatched fill + slim top banner `Locked: [County A] · Tap a second county` + `[Cancel]` / `Esc` reset.
  3. **Tap County B:** County B's landmark rises + animated **dashed terracotta arc** (`200ms` `pathLength: 0 → 1` in 2D; `~350ms–450ms` 3D plinth arc + camera framing *before* modal opens) connects A & B → centered zero-scroll `<dialog>` opens (`grid-template-columns: repeat(2, minmax(0, 1fr))`, **capped at 4 compact rows** — `Budgeted OSR`, `Actual collected + bar`, `% met / shortfall`, `Primary source anchor` with `white-space: nowrap` `KES 18.28B` figures and `—` for unindexed comparisons, `Copy comparison citation`, `Pick different County B`, `Done`, `180ms` exit).
- **Explicit Section 3 Drops:**
  - Dropped former provinces (`Central`, `Coast`, `Eastern`, `Rift Valley`, `Nyanza`, `Western`, `North Eastern`).
  - Dropped county search bar, directory list, and redundant flat black hover tooltip (`Wajir 46%`).

---

### Section 4: "When the Record Is Silent" / Refusal Stack & No-Social-Media Rule (`LOCKED`)

- **Surface:** Deep charcoal press slab (`#121417` background, `#1B1E23` cards, `#2C313A` borders, `#F4F0E8` ivory ink; **zero dark-mode glow/neon shadows**, locked dark-surface verdict hexes `#6DB884`, `#E07A68`, `#D49456`, `#9AA8C7`, `#5BA3A8`).
- **Left Column (`5 cols` desktop):**
  - **Eyebrow (`IBM Plex Mono`, `#9AA8C7`, upright):** `03 · WHEN NO OFFICIAL RECORD EXISTS`
  - **H2 (`Fraunces` `700`, upright):** `If it isn't on an official page, we don't claim it.`
  - **Subhead (`Newsreader`, `#A6ACB8`):** `Bring any claim you saw on X, WhatsApp, or TV — we check it strictly against official Kenyan filings. We never follow, scrape, or cite social media as evidence. When a notice hasn't been gazetted or an audit isn't tabled yet, you get an honest refusal — never a guess.`
  - **3-Step Covenant Cards (`1px solid #2C313A`):**
    1. `01 · Official filings only` — `We index primary .go.ke PDFs, Hansard, Kenya Gazette, OAG, CoB, and Treasury estimates.`
    2. `02 · Social media is never a source` — `Test viral X or WhatsApp claims here anytime — we just never use tweets, forwards, or blogs as proof.`
    3. `03 · Honest abstention` — `0 primary matches returns "Not in the Record", naming which registries were checked.`
- **Right Column (`7 cols` desktop) — 3-Card Physical Stacked Refusal Deck:**
  - Uses click-wrap + tab-selectable stack physics (`SPRING_STACK_SHUFFLE`, no second sticky scroll trap to avoid double-stack fatigue; unpinned on mobile). Rectangular `NOT IN THE RECORD` stamp settles in `200ms` (`scale 1.08 → 1.00`).
  - **3 Concrete Refusal Specimens (strictly institutional — never naming a living person):**
    1. `01 Un-gazetted tariff` — *"EPRA fuel energy cost charge for next month's billing cycle"* → `0 PRIMARY MATCHES` · `UNVERIFIED — NOT IN THE RECORD` *(Kenya Gazette & EPRA filings checked; next month's notice not yet printed).*
    2. `02 Un-tabled audit` — *"Nairobi City County audited own-source revenue for FY 2025/26"* → `0 PRIMARY MATCHES` · `UNVERIFIED — NOT IN THE RECORD` *(OAG County Revenue audits checked; FY 2025/26 not yet tabled).*
    3. `03 Viral claim, zero official record` — *"Viral X / WhatsApp claim alleging an unrecorded State House / ministry payout"* → `0 PRIMARY MATCHES` · `NOT IN THE RECORD — SOCIAL MEDIA IS NOT A SOURCE` *(We welcome checking claims from X or WhatsApp, but found zero matching warrants in CoB, Treasury, or Gazette — and we never cite social media as proof).*
- **Explicit Section 4 Drops:** Dropped `"03 Silence"` nav label and any framing that implies refusing to *check* viral X/WhatsApp claims (we refuse to *cite* social media as evidence, not to check claims users bring from it).

---

### Section 5: Everyday Kenyan Money — Statutory & Levy Calculators (`LOCKED` — Resolves `§8`)

- **Surface:** `#FBF9F5` rag paper (alternates cleanly before Section 6 `#FFFFFF`; `0px–2px` corners, `1px` hairline rules, zero SaaS card-in-card shadows).
- **Concept:** Expand beyond salaried payslips to everyday viral Kenyan cost-of-living math, with every rate pinned to its exact official Gazette/Act citation (zero guessed rates).
- **Interactive Tabs (`44×44px` touch targets, concise `360px` labels `Payslip` / `KPLC Token` / `Pump Fuel`, `180ms` `SPRING_PILL_TOGGLE` indicator slide, `0ms` instant `tabular-nums` on slider drag, `0ms` swap on `Save-Data`; compact 1-line live readout chips inside each tab so skimmers absorb all numbers without clicking):**
  1. **Monthly Payslip Deductions (`Payslip`, pre-computed `KES 55,000` default on scroll-in):** Realistic presets (`KES 28,000`, `KES 55,000`, `KES 120,000` + slider with explicit `min`/`max`/`step: KES 1,000` + numeric input box, including `<KES 30,000` PAYE check) computing exact 2026 Kenya `NSSF` Tier I/II caps, `SHA 2.75%`, `Affordable Housing Levy 1.5%`, and progressive `PAYE` bands + `KES 2,400/mo` personal relief.
  2. **Electricity Token / EPRA Charges (`KPLC Token`):** `KES 1,000` / `KES 2,500` KPLC token breakdown showing gazetted pass-through charges (`Fuel Energy Cost Charge +342c/kWh` — citing `Kenya Gazette Notice No. 19128 #page=27`; unverified sub-lines marked `Rate pending corpus verification` until exact tariff formula is inlined).
  3. **Pump Fuel / Everyday Levy Breakdown (`Pump Fuel` — Scheduled for post-review data pull):** Petrol/Diesel per-litre tax & levy split (Road Maintenance Levy, Petroleum Development Levy, Excise, VAT) — *tracked in `DATA_GAPS_LEDGER.md`; inline verified EPRA/Gazette rates before compiling Part 5*.
- **Mobile `<480px` Fix (from Neon `P2`):** Below `480px`, render all statutory/levy breakdowns as **stacked 2-column ledger rows** (`1fr auto`, `font-variant-numeric: tabular-nums`, `white-space: nowrap` on KES figures) — never a cramped 4-column table wrapping across 3 lines.

---

### Section 6: Registry Index, 3-Tier Access ("Pricing") & About / FAQ (`LOCKED`)

- **Surface:** `#FBF9F5` rag paper (alternates cleanly before Section 6 `#FFFFFF`; `0px–2px` corners, `1px` hairline rules, zero SaaS card-in-card shadows).
- **Block A — Primary Registry Index (`01–05`, `Zero`-inspired):**
  - **Desktop (`>=1024px`):** Left rail of 5 hairline-ruled rows (`01 OAG Audits` · `02 Controller of Budget` · `03 National Treasury` · `04 Kenya Gazette` · `05 Parliament Hansard & Votes`). Hover/focus/tap slides a `2px` `#8C2D19` indicator bar onto the left edge (`160ms` `cubic-bezier(0.22, 1, 0.36, 1)`) and crossfades the right **Specimen Card** (`opacity: 0 → 1`, `translateY(6px → 0)`, `160ms`) showing verified page counts, date span (`2015–2026`), anchor format (`PDF #page=N`, `Table!Cell`), and explicit **`0 Social Media / 0 Unverified Blogs`** exclusion stamp.
  - **Mobile (`<1024px`):** Native `<details>`/`<summary>` accordions (`01 OAG Audits` **`open` by default**; CSS `interpolate-size: allow-keywords`, `240ms` expand, `+` → `×` `45deg` rotate, `0ms` on `Save-Data`).
- **Block B — Honest 3-Tier Access Ledger & Waitlist (`01_PRODUCT_AND_FEATURE_DECISIONS.md §4.2`, separated by full-width `1px` broadside rule):**
  - Scroll entrance (`animation-timeline: view()`, `animation-range: entry 0% cover 24%` with fallback for unsupported browsers, `90ms` stagger, `400ms` ease-out + `1px` vertical dividers drawing `scaleY(0 → 1)`).
  - **3 Equal Hairline-Ruled Columns (Zero SaaS bloat, zero `"Popular"`/`"Recommended"` badges, zero emojis — `1.5px`-stroke inline SVGs only; `flex-wrap: wrap` on badges for Swahili; clearly badged `LIVE TODAY` vs. `WAVE 3 · EARLY ACCESS WAITLIST`):**
    1. **Citizen Free Forever (`KES 0` · `LIVE TODAY`):** Unlimited cached answers, 47 County Pages, Everyday Money, `3` anonymous checks/day (`15` signed in), shareable `1080×1350` PNG/QR cards, one-click citations, **`+ 1 Free Pro Pass/Day` (`Wave 3`)** badge (`#F4F0E8` vellum stamp).
    2. **Analyst Pro (`KES 1,500/mo` · M-Pesa · `WAVE 3 · WAITLIST`):** `150` fresh queries/day, `20–25` Deep Dossiers/day + PDF/Markdown export, `50` watches + alerts, Newspaper Coverage Reports, CSV/Excel exports.
    3. **Civic Desk / Newsroom (`KES 15,000–60,000/mo` per team · `WAVE 3 · WAITLIST`):** `1,000` pooled fresh queries/day, all 47 counties + 290 constituencies + Gazette watches, shared watchlists, read-only REST API, embeddable Receipt widgets.
  - Two honest waitlist checkboxes (`Weekly Record Brief updates` + `Pro Pass / Civic Desk early access`). Clicking `Join waitlist` on Analyst Pro or Civic Desk pre-selects `Pro Pass / Civic Desk early access` and focuses the inline `POST /auth/waitlist` email form below (`#8C2D19` focus underline sweep + `1.5px` submit depress → `Added to Wave 3 early access`, plus inline invalid-email error, network retry, and already-subscribed states).
  - **Explicit Drops:** Dropped all vaporware live claims (`"structured county datasets"`, `"bulk record citations"` as live today).
- **Block C — About / Founder's Note & 6-Question FAQ (`Loopsii`-inspired, separated by full-width `1px` broadside rule):**
  - Visible 2-sentence pull-quote above collapsible `<details>` **Founder's Note** (`"A note from the founder — Why Kenya Receipts exists"`, signed `Peter, Founder · Kenya Receipts`, `260ms` `interpolate-size` `cubic-bezier(0.22, 1, 0.36, 1)` expand, `Cmd+F` searchable).
  - **2-Column `+`/`×` Native `<details>` FAQ (`6` questions in 2×3 grid):** source provenance `.go.ke`, non-partisan independence, why we check viral claims but never cite social media as evidence, corrections/cache invalidation, plus 2 more (`+` rotates `45deg` → `×` in `200ms` `cubic-bezier(0.22, 1, 0.36, 1)`).

---

### Section 7: Closing Live Claim Press & Forensic Colophon Footer (`LOCKED`)

- **Surface:** `#0E1013` Obsidian ink.
- **Closing Live Claim Press:** Full-width dark-vellum card (`#171A20`, `1px solid #2C313A`, `0px–2px` corners, zero dark-mode glow) with inline claim input + **`Pull the receipt →`** button + 3 quick example links (distinct from Section 1's 3 starter links).
- **Minimal Legal/Methods Row:** `Methods & Corrections` · `Sources Indexed` · `Privacy (DPA 2019)` · `47 Counties` · `EN / SW`.
- **Oversized Forensic Colophon (`Affinity`-inspired):** Full-bleed `Fraunces` **`KENYA RECEIPTS`** press mark (`clamp(2.1rem, 10.5vw, 9.5rem)` for `360px` safety, `#22262D` on `#0E1013`) with `1px` `#8C2D19` SVG corner crop marks (`⌜ ⌝`, drawing `pathLength: 0 → 1` in `260ms` `cubic-bezier(0.22, 1, 0.36, 1)` on `IntersectionObserver({ threshold: 0.3, once: true })`; `0ms` on `Save-Data`; optional desktop hover press-plate `X / Y` coordinates illuminating `#5C626E` → `#8C2D19`), flat `#8C2D19` `KR` seal, and mono registration tag `[#PAGE=1 · {useCoverage().total_pages}+ PAGES · ZERO SOCIAL MEDIA AS A SOURCE]` (`18,698+` fallback).
- **Mobile Clearance:** `padding-bottom: calc(88px + env(safe-area-inset-bottom))` so the single `Ask a claim` bottom pill never occludes footer links.

---

### Overlays: Tear-Off PNG Preview + Real Share Sheet & Scan Loupe (`LOCKED`)

- **Tear-Off Broadside Receipt Lightbox (`<dialog>`):**
  - Triggered by **`Preview & share receipt`** on any receipt card.
  - Generates a flat `#FBF9F5` `1080×1350` (`4:5`) PNG on client `<canvas>` (**`<60 KB`**, zero noisy bitmap grain; waits for `document.fonts.ready` before drawing `Fraunces` / `IBM Plex Mono`, uses dynamic line-wrapping + `maxLines` clamping for Swahili `+25%` safety, and omits decorative fake QR boxes until real `/s/{share_id}` QR encoding is wired) and **displays the actual PNG preview inside the `<dialog>` before anything downloads**, framed with a serrated top tear-line (`180ms` draw, `2deg → 0deg` `~300ms` paper-drop spring; `0ms` on `Save-Data`; optional `playPaperRustle`) and exact byte-size badge.
  - **4 Working Controls (`44×44px` min; wire `history.pushState` / `popstate` so Android Back closes `<dialog>`; `@media print` hides sticky masthead, mobile pill, and `<dialog>` backdrops):**
    1. **`Share receipt ▾`** (Primary `#8C2D19`): Invokes native `navigator.share({ files: [pngFile], title, url })` when supported, **and** opens a crisp 4-row popover (`140ms`): `Share to WhatsApp` (enforces Hard Rule 4 `REC-D47` published-only `canShare` gate), `Post on X`, `Copy receipt link`, `Send PNG via device share…`.
    2. **`Download PNG`** (saves the previewed Blob).
    3. **`Copy citation`** (copies verbatim quote + `#page=N` + URL → `✓ Citation copied`).
    4. **`Dismiss`** (`Esc`, backdrop, or button).
  - **Explicit Drops:** Dropped blind auto-downloads, dead `Share` buttons, and `"Tear PNG"` jargon.
- **Full-Width Document Scan Loupe (`<dialog>`):**
  - Triggered by **`Open full-width scan`**. Full-bleed dark `<dialog>` (`100dvw × 92dvh`, `0px` white right-edge gutter, unwrapped header title) with horizontal touch-panning (`overflow-x: auto; -webkit-overflow-scrolling: touch;`) auto-centered on the highlighted `#page=N` passage + subtle `"↔ Drag to inspect full table"` hint fading after first pan.

---

## Part 3 — Open Owner Gates & Backend Wiring Checklist
- **`OWNER_NOTES_V3.md §8` (`Monthly statutory`):** **RESOLVED** (expanded into Section 5's 3-tab *Everyday Kenyan Money* calculators with Neon's `<480px` mobile stacked-row fix).
- **Backend Wiring Checklist (Do Not Forget When Moving from AI Studio → Live Repo):**
  1. **Section 2 Counters → `GET /coverage`:** Wire `total_pages`, `total_docs`, and per-publisher page counts (`OAG`, `CoB`, `National Treasury`, `Kenya Gazette`, `Parliament`, `KNBS/MoH`) to `GET /coverage` in `contracts/api/openapi.yaml`, keeping `18,698` / `93` as the static/offline fallback so the rolling counter never goes stale when `data/harvest/` docs are promoted.
  2. **Conditional Receipt Slots (`voteRecord` & `videoAnchor`):** Wire optional `voteRecord` (Hansard / Votes & Proceedings) and `videoAnchor` (`[MM:SS]` timestamped official/broadcaster clip) fields once ingested into `DOCS_V2.jsonl`; keep `?preview=full` dev flag for previewing before public launch.
  3. **County FY 2025/26 Extraction & NG-CDF Promotion:** Extract verified 47-county metrics from `cgbirr-fy-2025-26-august-2026-final-5-1` (935 pages in `corpus/`) and promote the 441 harvested NG-CDF files in `data/harvest/` so Section 3 displays live FY 2025/26 data across all 47 counties.
  4. **47/47 Procedural 3D Landmarks:** Generate & QA-verify all 47 lazy-loaded `THREE.Group` county landmarks against the shared Landmark Consistency Contract (normalized `1.0×1.0×1.4` bounds, bottom-center origin, shared broadside/brass materials, `.dispose()`).

---

## Part 4 — Final Justification & Decision Rationale (Why Each Choice Was Made)

### 1. Dependencies & Motion Architecture
- **Decision:** Accept **zero new npm dependencies** (`gsap`, `framer-motion`, `lenis`, `ogl`, `lottie`, `@react-three/fiber` all rejected).
- **Why:** Existing repo primitives (`lite.tsx`, `spring.ts`, `useHapticsAndAudio.ts`, `Redline.tsx`, `VerdictStamp.tsx`, `DetectiveStrings.tsx`) plus native CSS `linear(...)`, WAAPI, `<dialog>`, `<details>`, `<canvas>`, and already-approved `three@0.187.0` deliver 60–100 FPS tactile motion with zero F4 security/bundle overhead and instant `Save-Data` degradation.

### 2. Global Shell & Anti-Slop Discipline
- **Decision:** Opaque `56px` sticky header, `EN | SW` toggle (`+25%` expansion guards), single **`Ask a claim`** pill on mobile (`88px` bottom clearance), and complete removal of trailing italic *`receipt.`*, italic eyebrows, `"Hold to re-stamp"`, and `"03 Silence"`.
- **Why:** High-res spot-checks of `receipts_web` and `receipts_mobile` proved the multi-pill bottom dock covered `Copy citation` and card text, while the transparent mobile header bled text behind `EN`.

### 3. Section 1 — Hero, Light-Table Composer & 5-Card Stack
- **Decision:** Carbon led the layout, Light-Table composer, H1 (`"Claims fly fast in Kenya..."`), and 5-card everyday stack (3 visible peeking paper edges + 5 top folder tabs); Neon contributed cycling claim placeholders and the `LIVE CHECK READY` `#page=N` honesty rule.
- **Tweaks & Additions:**
  - Dropped Carbon's 3 struck-through rumor chips above the H1 (moved that contrast into the 3-column Rumor-Tax bridge below the fold so `1440×900` laptops aren't crowded).
  - Dropped Neon's 4-pill switcher inside the right scan pane (prevents tabs-inside-tabs; keep deep lens tabs on `/claims/{id}`).
  - Added conditional **`voteRecord`** (Hansard/Votes) and **`videoAnchor`** (`[MM:SS]` official/broadcaster clip) slots hidden when `null` and previewable via `?preview=full` so next-wave features can be previewed before legal counsel sign-off without shipping fake links.

### 4. Section 2 — Terracotta Manifesto & Live Rolling Counters
- **Decision:** Locked Carbon's *"Every figure traced to an official printed page. Zero social media. Zero guesswork."* + one-shot mechanical rolling page counters wired to `GET /coverage`.
- **Tweaks & Additions:**
  - Dropped `HUMAN AUDIT ON NAMED OFFICIALS` (no staffed human review team exists yet to advertise publicly).
  - Replaced `"Kenya Law"` with `"National Treasury"` (`DOCS_V2.jsonl` has `0` Kenya Law docs today vs. `4,965` Treasury pages).
  - Replaced `"5 Official Registries"` with the real corpus magnitude (**`18,698+` pages across `93` filings, `2015–2026`, all 47 counties**, broken down by OAG, CoB, Treasury, Gazette, Parliament, KNBS/MoH) so visitors immediately see *why* they can't just Ctrl+F this themselves.

### 5. Section 3 — 47-County 3D Map, Landmarks & 2-Tap Compare
- **Decision (Owner-Directed):** Rejected 2D-only compromise on capable devices; locked **Extruded 3D Kenya + 47/47 bespoke procedural `THREE.Group` landmarks** (Option C Hybrid) on Wi-Fi / capable phones (`WebGL2 && !saveData && deviceMemory >= 4`), keeping 2D SVG strictly as the `Save-Data` / low-RAM fallback.
- **Why & Delegation Strategy:**
  - Since low-end devices already have the 2D fallback, compromising the 3D tier defeats the purpose of having a WOW tier.
  - To build all 47 landmarks without bloating the main engineering sprint, the **Owner will delegate landmark code generation to browser agents** one county at a time (on a separate quota), validated against a single shared **Landmark Consistency Contract** (normalized bounds, bottom-center origin, shared broadside/brass materials, `.dispose()`).
  - **Tweaks:** Dropped Carbon's visible `A–Z` `<select>` dropdown (keyboard/SR users `Tab` directly through the 47 paths); kept Carbon's `200ms` animated caliper arc; expanded Compare Modal metrics to 6–7 rich CoB FY 2025/26 + OAG metrics (`cgbirr-fy-2025-26-august-2026-final-5-1`, `935` pages) plus NG-CDF once promoted from the `441` harvested files in `data/harvest/`.

### 6. Section 4 — "When the Record Is Silent" & No-Social-Media-as-a-Source
- **Decision:** Locked Carbon's *"If it isn't on an official page, we don't claim it."* + rethought Card 3.
- **Why:** Receipts should *encourage* users to bring viral X/WhatsApp claims here to verify — what we refuse is **citing social media as evidence/a source** when no official `.go.ke` filing exists (`NOT IN THE RECORD — SOCIAL MEDIA IS NOT A SOURCE`).

### 7. Section 5 — Everyday Kenyan Money (Resolves `§8`)
- **Decision:** Expanded beyond payslips into **3 interactive tabs** (*Monthly Payslip* starting at realistic `KES 28k–55k`, *Electricity Token / EPRA Charges*, and *Pump Fuel / Everyday Levies* gated to verified Gazette rates) with Neon's `<480px` 2-column stacked ledger fix.
- **Why:** Millions of Kenyans (students, hustlers, small traders) don't have formal payslips; adding EPRA token & everyday levy breakdowns makes the section viral and useful for non-salaried households while resolving `OWNER_NOTES_V3.md §8`.

### 8. Section 6 — Registry Index, 3-Tier Access ("Pricing") & About / FAQ
- **Decision:** Kept the `Zero`-inspired 2-column Registry Index (`01–05`), restored the real locked **3-tier + `1 Free Pro Pass/Day`** model (`Citizen Free KES 0` `LIVE TODAY` vs. `Analyst Pro KES 1,500/mo` & `Civic Desk KES 15,000–60,000/mo` `WAVE 3 · WAITLIST`), and added a **4–6 question `+`/`×` FAQ** (`Loopsii`-inspired) alongside the `<details>` Founder's Note.
- **Why:** Generic 2-column waitlist copy hid the real monetization & `1 Free Pro Pass/Day` architecture from `01_PRODUCT_AND_FEATURE_DECISIONS.md §4.2`; badging Wave 3 tiers honestly as `WAITLIST` preserves 100% backend truth while showing the complete product.

### 9. Section 7, Overlays & Data Delegation
- **Decision:** Replaced the isolated footer CTA with an inline **Live Claim Press** + `Affinity`-inspired oversized colophon; locked **PNG preview before download** (`<60 KB` `1080×1350`) with a working 4-channel Share sheet; fixed the `P1` mobile Scan Loupe clipping/white gutter.
- **Data Delegation:** Scoped a dedicated **Data & Harvest Assessment Prompt** to audit the `5,050` unpromoted files in `data/harvest/`, promote NG-CDF (`441` files), extract FY 2025/26 CoB county tables, and wire YouTube/broadcast `[MM:SS]` anchors.

---

## Part 5 — Final AI Studio Build Prompt
*(Held as pending per Owner; will be compiled cleanly from Parts 1–4 when requested.)*

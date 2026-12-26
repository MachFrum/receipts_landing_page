# Kenya Receipts — Landing Page Design Brief (v2: 2026 Editorial Instrument — Zero × Loopsii Edition)

**Product:** Kenya Receipts (`kenyareceipts.com`) — *Kenya's Civic Evidence Desk*.
It checks public statements against primary Kenyan public records (**Hansard**, **Kenya Gazette**, **Office of the Auditor-General (OAG)**, **Controller of Budget (COB)**, **Kenya Law**) and returns verbatim quotes with exact `#page=N` citations — or honestly abstains when the record doesn't cover it.

**Positioning:** **Public-First** (built to be played with, screenshotted, and shared in Nairobi WhatsApp groups and X threads), with journalistic rigor and zero-hallucination proof baked into the same unforgettable scroll so newsrooms and funders are convinced on sight. No "Public / Partner" toggle — just one unified theatrical scroll plus one understated colophon link (`For newsrooms & civic partners →`).

**Locked Hero Copy (`07 §4.2`):**
- **Headline:** `Ask Kenya's public record. Get the receipt.`
- **Sub-line:** `The number, the exact page, and the missing piece — straight from Kenya's official record.`
- **Structural Truth Line:** `Every quote shown is verified against the cited official Kenyan public record.`

---

## 1. 2026 Art Direction: Zero × Loopsii × Gazette Forensic Pressroom
The previous build looked like a flat 2015 documentation page (a narrow column of 1px gray boxes on uniform beige). **Kill that completely.** We are building a **2026 Awwwards-grade interactive editorial instrument** with **100% real Kenyan primary-source data**:

- **Anti-2015 Rules (Non-Negotiable):**
  - **NO** narrow `max-w-5xl` vertical stack of `1px solid` bordered boxes.
  - **NO** raw browser `<input>` or default `<input type="range">` chrome.
  - **NO** flat uniform beige from top to bottom — use dramatic, full-bleed tonal chapter inversions.
  - **NO** cramped hero search form above the fold — use a floating frosted-glass bottom command capsule (`Zero` HUD).
  - **NO** clipped horizontal tab rows or orphaned punctuation (`.”` wrapping alone).
- **Approved 2026 Stack (Already in `package.json`):**
  - **`motion` (`motion/react`)** — Spring physics (`stiffness: 260–340, damping: 24–30`), shared-element `layoutId` floating-dock indicators, and scroll-linked `useScroll` / `useTransform` chapter choreography.
  - **`lenis`** — Inertial smooth scrolling on desktop (automatically disabled under `prefers-reduced-motion: reduce`).
  - **`lucide-react`** — Crisp geometric micro-icons for the floating bottom HUD capsule, map controls, and sound toggle.
  - **Zero WebGL / Three.js:** Do NOT import `three` on the landing page (`0 B` WebGL shipped). All depth, grain, shadows, and lighting come from layered CSS, SVG filters, and Canvas.
- **Palette & Surface Elevation:**
  - Sunlit Rag Paper: `#FBF9F5` (`--bg-canvas`) with faint `40px` architectural hairline grid (`rgba(14,16,19,0.038)`) + subtle warm directional daylight vignette + procedural SVG cotton-paper grain overlay (`opacity: 0.035`).
  - Elevated Archival Plate: `#FFFFFF` / `#FDFBF7` with soft multi-layer ambient shadow (`0 24px 60px -16px rgba(14,16,19,0.12), 0 4px 12px -2px rgba(14,16,19,0.05)`) — real physical lift off the desk.
  - Deep Obsidian Curtain: `#0B0D10` (`--bg-obsidian`) with soft atmospheric radial depth-of-field glow (`rgba(140,45,25,0.14)` / `rgba(77,85,98,0.12)`).
  - Frosted Glass HUD: `rgba(14, 16, 19, 0.86)` + `backdrop-filter: blur(20px)` + `1px solid rgba(255,255,255,0.12)` + inner top highlight.
  - Gazette Terracotta Wax Seal: `#8C2D19` (`--brand-seal`), rim `#641E10`.
  - **Immutable Verdict Semantics (Never Render `Supported` in Red):**
    - `Supported`: Forest Green (`#1F6B45`)
    - `Contradicted`: Terracotta (`#8C2D19`)
    - `Missing Context`: Ochre (`#9A6314`)
    - `Unverified`: Slate (`#4D5562`)
    - `On the Record`: Deep Teal (`#0D5C63`)
- **Typography:**
  - Display / Headlines: `Fraunces` (sculptural scale `clamp(3rem, 6.8vw, 6rem)`, tight `-0.035em` tracking, intentional serif/italic contrast).
  - Evidentiary Prose: `Newsreader`
  - Numerals / Citations / Metadata: `IBM Plex Mono` (`tabular-nums`, oversized hero data figures `clamp(2.6rem, 5.5vw, 4.8rem)`).

---

## 2. Curated Real Data Already in This Repo (Keep 100% Intact — Do NOT Invent Data)
1. **`public/media/proof-crops/` (Real Cropped Official PDF Scans, `<67 KB` each):**
   - `/media/proof-crops/q24-oag-housing-p81.webp` — OAG National Government Funds FY 2024/25, Sec. 227 (`#page=81`): `200,000` annual target vs. `3,611` completed.
   - `/media/proof-crops/q23-oag-nairobi-osr-p20.webp` — OAG County Revenue Funds FY 2022/23, Table 4 (`#page=20`): Nairobi City Budgeted `18.28B` vs. Actual `10.56B` (`42%` shortfall).
   - `/media/proof-crops/q11-gazette-epra-p27.webp` — Kenya Gazette Vol. CXXVII No. 266, GN 19128 (`#page=27`): EPRA `+342 Kenya cents/kWh`.
2. **`src/data/realLandingData.ts`** — `REAL_HERO_SPECIMENS`, `REAL_ABSTENTION_SPECIMENS`, `PAYSLIP_STATUTORY_CITATIONS`.
3. **`src/data/countyOagData.ts` & `src/data/kenyaMapPaths.ts`** — All **47 counties** (`001`–`047`) sum-verified against OAG FY 2022/23 (`4` exceeded `#page=19`, `42` shortfall `#page=20–21`, `1` Isiolo `011` non-submission `#page=17`, verbatim `oagPrintedNote` on Kirinyaga `020` and Vihiga `038`), `cobDevStatus: 'indexing'`, and real `geoBoundaries` ADM1 CC-BY 4.0 SVG paths (`viewBox 0 0 420 526`).
4. **`src/data/i18nCopy.ts`, `src/utils/civicMath.ts`, `src/utils/deskAudio.ts`, `src/utils/receiptCanvas.ts`** — Keep and polish; never break real math, real citations, or flat `#FBF9F5` `1080×1350` PNG export.

---

## 3. Spatial Architecture: 4 Dramatic Full-Bleed Chapters + Floating Command HUD

### Persistent Chrome
- **Minimal Floating Top Bar (`fixed top-4 inset-x-0 z-30`):** Centered/wide airy bar with `Kenya Receipts` + wax seal on left; compact `EN | SW` pill + `Desk Sound` toggle pill on right. Zero heavy masthead wall.
- **Floating Bottom Command Capsule (`Zero` HUD — `fixed bottom-5 left-1/2 -translate-x-1/2 z-40`):**
  - Sleek dark frosted-glass capsule (`rounded-full`, subtle specular top border, `max-w-[94vw]`) holding:
    1. **Specimen Switcher Pills** with `motion` `layoutId="activeSpecimenPill"` spring indicator (`Housing` · `Nairobi` · `EPRA`).
    2. **`Ask a Claim` Expandable Command Drawer** (clicking opens a sleek upward-docked glass command bar right above the capsule — instant local matching against hero specimens, all 47 OAG counties, live salary calculation, or honest `NOT IN THE RECORD` abstention, with **no hard 3-click lockout**).
    3. **`Tear Receipt` CTA** (exports the `1080×1350` portrait PNG via `receiptCanvas.ts` with a tactile perforation animation).

### Chapter 01 — Sunlit Architectural Hero & Elevated Light-Table Proof Stage (`min-h-dvh`)
- **Atmosphere:** Sunlit rag paper (`#FBF9F5`) with faint architectural hairline grid + warm directional light vignette + procedural cotton grain.
- **Hero Layout:** Generous top breathing room, monumental sculptural headline (`Ask Kenya's public record. Get the receipt.`), tight sub-line, and immediately below: a **wide, elevated Forensic Light-Table Stage** (`max-w-[1360px]`, floating multi-layer shadow, crisp archival sheet aesthetic):
  - **Left Column (~42%):** Docket metadata (`OAG FY 2024/25 · #PAGE=81`), large editorial claim quote (with closing `.”` bound inline via `\u2060` so it NEVER orphans), animated wet-ink crimson redline, organic SVG-roughness `VerdictStamp` (`-0.8deg` to `+1.2deg`) landing with spring recoil, concise verdict summary, and an optional **`Zero`-inspired tactile "Re-Stamp / Hold to Verify"** micro-button that lets visitors replay the `<1s` spring forensic sequence on demand (and triggers `playStampThud` when Desk Sound is on).
  - **Right Column (~58%):** The **real `.webp` cropped PDF scan** (`<img>` inside a tight `relative w-full` intrinsic-aspect frame, elevated like a physical clipped plate on a light table) with `#page=N` terracotta margin tab, sweeping warm translucent highlighter over `highlightRects`, crisp SVG Red Thread connecting the redlined phrase to the highlighted line on desktop, and tap-to-expand full-width scrollable scan sheet (`overflow-x: auto`) for crystal-clear mobile reading.
  - **Scroll-Linked Depth (`Loopsii` DNA):** Subtle `useScroll` + `useTransform` parallax lift on the archival plate and a signature wax-seal chapter marker as you scroll out of Chapter 01.

### Editorial Statement Interlude (`Loopsii` Bold Color Wipe)
- Full-bleed **Gazette Terracotta (`#8C2D19`)** typographic curtain band (`py-20 md:py-28`) with giant crisp ivory `Fraunces` statement (`"Every figure traced to the printed page. Never invented."`) and a subtle scroll-linked horizontal scale/reveal — creating unmistakable 2026 visual contrast before Chapter 02.

### Chapter 02 — The 47 Counties: Wide Asymmetric Fiscal Stage (`#F6F2EA` Architectural Grid)
- **Full-width asymmetric 12-column layout (`max-w-[1380px]`):**
  - **Left (7 cols):** The real **47-county Kenya SVG** (`kenyaMapPaths.ts`) rendered large and commanding on an unboxed stage (no cramped 1px gray square), using the **4-stop archival choropleth ramp** (`#1F6B45` `>=100%`, `#E8D8BE` `80–99%`, `#B87A3D` `60–79%`, `#8C2D19` `<60%`, plus diagonal-hatch `#C7BFB1` for Isiolo `011` non-submission) with crisp white county borders, **physical hover-lift (`scale + shadow`)**, and a floating glass hover tooltip.
  - **Right (5 cols):** Elevated floating **County Dossier Plate** with oversized tabular numerals (`KES 18.28B`, `57.8%`), verbatim `oagPrintedNote` footnotes for Kirinyaga (`020`) and Vihiga (`038`), Isiolo (`011`) honest non-submission callout (`#page=17`), COB FY 2024/25 `Indexing` badge, **Pin & Compare** (any 2 counties side-by-side), and a clean **searchable selector + cleanly wrapped region filter pills** (NEVER clipped horizontally!).

### Chapter 03 — The Silence: Deep Obsidian Atmospheric Curtain (`#0B0D10` — `Loopsii` Dark-Chapter DNA)
- **Full-bleed deep obsidian chapter (`min-h-[85dvh]`)** with subtle blurred depth-of-field atmospheric lighting.
- Interactive **floating pill chips** (`EPRA fuel charge (Jan 2026)`, `Nairobi OSR (FY 2023/24)`, `Kura za Bunge (Kiswahili)`) styled like crisp glass pills.
- Selecting any chip runs a razor-sharp **`<=400ms` 5-index sweep** (`HANSARD · KENYA GAZETTE · OAG · COB · KENYA LAW`) that locks to **`0`** across all five and lands a monumental **`0 PRIMARY MATCHES`** counter + heavy slate **`UNVERIFIED — NOT IN THE RECORD`** stamp with spring recoil and honest closest-record context.

### Chapter 04 — Your Shilling: Tactile Payslip Stage (`#FBF9F5`)
- Wide asymmetric 12-column editorial layout:
  - **Left (5 cols):** Sculpted custom tactile salary slider (thick track, tactile brass/obsidian thumb, zero raw browser range chrome), clean numeric input, and elevated preset pills (`KES 50k` · `85k` · `150k` · `300k`) with `motion` `layoutId` active pill.
  - **Right (7 cols):** Elevated **Payslip Ledger Plate** with monumental rolling tabular take-home figure (`KES 61,017.90`), cleanly left-aligned `% of gross` & total deductions row (fixing v1's centered-text bug), a thick animated proportional horizontal ink bar (`Take-Home · PAYE · NSSF · SHA · Housing`), crisp breakdown tiles, and native `<details>` statutory citations (`PAYSLIP_STATUTORY_CITATIONS`).

### Chapter 05 — Broadside Colophon (`pb-28` to clear Floating Bottom HUD)
- Clean, wide editorial closer with the static index scope (`Hansard · Kenya Gazette · OAG · COB · Kenya Law · 47 Counties · 290 Constituencies · EN / SW`), primary CTA (`Check your first claim` → opens the floating Ask command drawer), and one understated link: **`For newsrooms & civic partners →`**.

---

## 4. Non-Negotiable Integrity, Performance & Mobile Rules
- **Legal & Integrity:** Zero real politician names; zero invented accuracy percentages; zero mocked/typeset Gazette HTML (real `.webp` scans only); native `<details>`/`<summary>` for collapsible statutory rules; no `wa.me`, LinkedIn, or Bluesky share links.
- **Responsive (`360px`–`1440px`):** `min-h-dvh`, zero horizontal overflow, `>=44×44px` tap targets, floating bottom HUD stays sleek and unobtrusive on 360px phones, and `prefers-reduced-motion: reduce` / `Save-Data` disables Lenis and snaps animations cleanly.

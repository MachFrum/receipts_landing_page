# Kenya Receipts — Landing Page Design Brief (Public-First Broadside Edition)

**Product:** Kenya Receipts (`kenyareceipts.com`) — *Kenya's Civic Evidence Desk*.
It checks public statements against primary Kenyan public records (**Hansard**, **Kenya Gazette**, **Office of the Auditor-General (OAG)**, **Controller of Budget (COB)**, **Kenya Law**) and returns verbatim quotes with exact `#page=N` citations — or honestly abstains when the record doesn't cover it.

**Positioning:** **Public-First** (built to be played with, screenshotted, and shared in Nairobi WhatsApp groups and X threads), with journalistic rigor and zero-hallucination proof baked into the exact same scroll so newsrooms and funders are convinced on sight. No "Public / Partner" toggle — just one unified narrative scroll plus one understated colophon link (`For newsrooms & civic partners →`).

**Locked Hero Copy (`07 §4.2`):**
- **Headline:** `Ask Kenya's public record. Get the receipt.`
- **Sub-line:** `The number, the exact page, and the missing piece — straight from Kenya's official record.`
- **Structural Truth Line:** `Every quote shown is verified against the cited official Kenyan public record.`

---

## 1. Aesthetic Spine: Gazette Broadside × Forensic Press Desk
- **North Star:** *Stripe Press × NYT Interactive × Kenya Gazette*. Hyper-tactile daylight letterpress craft, matte archival paper, zero SaaS dark-mode neon, zero glowing blobs, zero emojis in UI chrome or stamps, zero nested cards.
- **Palette:**
  - Archival Paper: `#FBF9F5` (`--bg-canvas`)
  - Surface Paper: `#F4EFE6` (`--bg-surface`)
  - Obsidian Ink: `#0E1013` (`--text-primary`)
  - Secondary Ink: `#3E424B` (`--text-secondary`)
  - Muted Ink: `#6B707B` (`--text-muted`)
  - Gazette Terracotta Lacquer Wax Seal: `#8C2D19` (`--brand-seal`), rim `#641E10` (`--brand-seal-rim`), ivory `#FDFBF7` (`--brand-seal-ivory`)
  - Rules: `1px solid #DDD6C8` (`--border-main`), subtle `#E7E1D6` (`--border-subtle`), heavy masthead ink `#1E2128` (`--border-strong`)
- **Typography:**
  - Display / Headlines: `Fraunces`
  - Evidentiary Prose: `Newsreader`
  - Numerals / Citations / Metadata: `IBM Plex Mono` (`tabular-nums`)
- **Verdict Semantics (Immutable — Never Render `Supported` in Red):**
  - `Supported`: Forest Green (`--verdict-supported: #1F6B45`)
  - `Contradicted`: Terracotta (`--verdict-contradicted: #8C2D19`)
  - `Missing Context`: Ochre (`--verdict-missing: #9A6314`)
  - `Unverified`: Slate (`--verdict-unverified: #4D5562`)
  - `On the Record`: Deep Teal (`--verdict-recordonly: #0D5C63`)

---

## 2. Curated Real Data Already in This Repo (Use These — Do NOT Invent Data)
1. **`public/media/proof-crops/` (Real Cropped Official PDF Scans, `<67 KB` each):**
   - `/media/proof-crops/q24-oag-housing-p81.webp` — OAG Report on National Government Funds (FY 2024/25), Section 227 (`#page=81`): `200,000` annual target vs. `3,611` units completed.
   - `/media/proof-crops/q23-oag-nairobi-osr-p20.webp` — OAG County Governments Revenue Funds (FY 2022/23), Table 4 (`#page=20`): Nairobi City Budgeted `18.28B` vs. Actual `10.56B` (`42%` shortfall).
   - `/media/proof-crops/q11-gazette-epra-p27.webp` — Kenya Gazette Vol. CXXVII No. 266, GN 19128 (`#page=27`): EPRA Fuel Energy Cost Charge `+342 Kenya cents/kWh`.
2. **`src/data/realLandingData.ts`:**
   - `REAL_HERO_SPECIMENS` (3 real institutional/fiscal specimens covering `Contradicted`, `Missing Context`, and `Supported`, with exact `proofCropUrl` + normalized `highlightRects` over the real document text).
   - `REAL_ABSTENTION_SPECIMENS` (3 real corpus-tested `NOT IN THE RECORD` queries, including a Kiswahili Hansard query).
   - `PAYSLIP_STATUTORY_CITATIONS` (honest Act & Section citations; no invented `#page=N`).
3. **`src/data/countyOagData.ts` & `src/data/kenyaMapPaths.ts`:**
   - All **47 Kenyan counties** (`001`–`047`), sum-verified directly against OAG FY 2022/23 County Governments Revenue Funds Summary Report (`4` exceeded target `#page=19`, `42` shortfall `#page=20–21`, `1` Isiolo did not submit `#page=17`, with verbatim `oagPrintedNote` on Kirinyaga `#page=19` and Vihiga `#page=20`), plus `cobDevStatus: 'indexing'` honestly tagging the upcoming FY 2024/25 COB development-absorption layer.
   - `src/data/kenyaMapPaths.ts` (`17.7 KB`, `viewBox 0 0 420 526`, CC-BY 4.0 `geoBoundaries` ADM1): real simplified SVG `<path>` geometry + centroids for all 47 counties, mapped 1-to-1 by county `code` (`001`–`047`). Pair with a searchable county selector + regional filter chips so tiny counties (Nairobi, Mombasa, Vihiga, Nyamira, Kirinyaga) always have `>=44×44px` mobile tap precision.
4. **`src/utils/civicMath.ts` & `src/utils/deskAudio.ts`:**
   - Keep `computePayslip()` (Feb 2026 NSSF Year 4 + Tax Laws Amendment Act 2024 math) and `deskAudio.ts` (zero-byte synthesized Web Audio foley, opt-in muted by default).

---

## 3. Unified 5-Band Narrative Scroll (Kill Take A / B / C Switcher)
Remove `StudioBar` and the 3-take switcher (`TakeBroadside` / `TakeDocket` / `TakeSpecimen`). Choreograph **one** unforgettable scroll:

1. **Band 0 — Broadside Masthead:**
   - Subtle archival paper texture + `1px` letterpress ledger rules and `+` registration hairlines.
   - Left: `Kenya Receipts` wordmark + flat `#8C2D19` wax seal (`<=28px`).
   - Right: `EN | SW` UI language toggle (UI chrome/verdict labels translate cleanly; primary source quotes ALWAYS stay verbatim in their official language) + opt-in `[Desk Sound]` toggle (muted by default).
2. **Band 1 — Above the Fold: Broadside Lead + Instant Ask Bar + `<1s` Real-Page Proof Stage:**
   - Instant, **never-blocked** Ask Bar (`3 free checks daily · No login required`, `1–2` rows compact on mobile).
   - **Real-Page Proof Stage:** 3 switchable real specimens from `REAL_HERO_SPECIMENS` (`Affordable Housing` · `Nairobi Revenue` · `EPRA Electricity`).
   - **Tight `<1s` Forensic Sequence (Zero Artificial Search-Wait Theater):**
     - `t=0ms`: Claim + Ask bar immediately legible & interactive.
     - `t=180ms`: Wet-ink SVG redline draws across `redlineSpan` (when present).
     - `t=380ms`: Real cropped PDF scan (`<img>` from `public/media/proof-crops/*.webp` — **never** a mocked CSS Gazette) slides in with `#page=N` margin tab; translucent warm archival highlighter sweeps across `highlightRects`; deterministic SVG Red Thread connects claim to the highlighted proof (desktop + deterministic mobile layout only).
     - `t=680ms`: Organic SVG-roughness `VerdictStamp` (`-0.8deg` to `+1.2deg` jitter) lands with a `1.5px` damped physical recoil on the receipt card (`playStampThud` if Desk Sound is on).
     - `t=900ms`: Settled. Under `prefers-reduced-motion` or `Save-Data`, snap directly to `t=900ms`.
   - **Perforated "Tear Off Receipt (PNG)" Footer:** Micro-perforated bottom edge + crisp `Tear off receipt (PNG)` button that plays a 200ms tear micro-interaction and exports a museum-grade **`1080×1350` portrait broadside PNG** via HTML5 Canvas (`#FBF9F5` paper, `#8C2D19` wax seal, redlined claim, verbatim quote + `#page=N`, `kenyareceipts.com` folio line) with Download PNG / `navigator.share` / Copy citation (NO `wa.me`, LinkedIn, or Bluesky links).
3. **Band 2 — Follow Every Shilling (Two Playable Kenyan Showstoppers):**
   - **2A. Engraved 47-County Fiscal Atlas (Copperplate SVG, Zero WebGL):** Clean, hairline-engraved inline SVG map of Kenya's 47 counties (`<=30 KB`, zero Three.js) + quick county search/select for mobile precision. Displays real OAG FY 2022/23 Own-Source Revenue (`Budgeted`, `Actual`, `Shortfall/Excess %`, `#page=N`), renders **Isiolo (`011`)** honestly as *"Did not submit financial statements (OAG `#page=17`)"*, and shows a crisp **`Indexing`** badge for the upcoming COB FY 2024/25 development-absorption layer. Supports **Pin & Compare** (any 2 counties side-by-side).
   - **2B. Tactile Adding-Machine Payslip:** Interactive salary slider + numeric input + quick presets (`KES 50k` · `85k` · `150k` · `300k`) powered by `computePayslip()`. Rolling tabular `IBM Plex Mono` odometer digits, a clean **proportional horizontal ink bar** (Take-Home vs. PAYE vs. SHA vs. Housing Levy vs. NSSF — **no banknote graphic**), and an expandable native `<details>` statutory breakdown citing `PAYSLIP_STATUTORY_CITATIONS`.
4. **Band 3 — What We Refuse to Do (`NOT IN THE RECORD` Abstention Showcase):**
   - Dramatic obsidian/slate editorial band (`#0E1013` ink surface with `#FBF9F5` type) using `REAL_ABSTENTION_SPECIMENS`. Clicking any chip scans the 5 official indexes (`HANSARD · KENYA GAZETTE · OAG · COB · KENYA LAW`), returns `0 PRIMARY MATCHES`, and lands a heavy slate **`UNVERIFIED — NOT IN THE RECORD`** stamp with zero hallucination.
5. **Band 4 — Gazette Index Ledger & Colophon (Static, Zero Marquee):**
   - Static broadside index strip (`Hansard · Kenya Gazette · OAG · COB · Kenya Law · 47 Counties · 290 Constituencies · EN / SW`), primary CTA (`Check your first claim`), and one understated editorial link: **`For newsrooms & civic partners →`**.

---

## 4. Hard Cuts & Guardrails (Non-Negotiable)
- **Zero New Dependencies:** Do NOT add any npm packages (`package.json` stays untouched).
- **Drop Three.js from the landing page:** Remove/do not load `EvidenceStack3D` or `three` on the landing page (`0 B` WebGL).
- **Cut:** Magnifying glass loupe, slicing banknote animation, infinite scrolling ticker/marquee footer, fake loading delays, and Take A/B/C switcher.
- **Legal & Integrity:** Zero real politician names; zero invented accuracy percentages; zero mocked/typeset Gazette pages; native `<details>`/`<summary>` for collapsible evidence so `Ctrl+F` works.
- **Mobile & Budget (`360px`–`1440px`):** `min-h-dvh` (never `h-screen`), zero horizontal overflow at `360px`/`390px`, `>=44×44px` tap targets, and clean static fallback on `Save-Data` / `prefers-reduced-motion: reduce`.

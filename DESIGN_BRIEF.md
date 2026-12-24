# Kenya Receipts — Landing Page Design Brief

**Product:** Kenya Receipts (`kenyareceipts.com`) — *Kenya's Civic Evidence Desk*.
It checks public statements against primary Kenyan public records (**Hansard**, **Kenya Gazette**, **Office of the Auditor-General (OAG)**, **Controller of Budget (COB)**, **Kenya Law**) and returns verbatim quotes with exact page citations — or honestly abstains when the record doesn't cover it.

**Core Modes:** `Check` · `Look up` · `Compute` · `Explain` across 47 Counties & 290 Constituencies.

---

## 1. Aesthetic Spine: Gazette Broadside × Forensic Press Desk
- **Palette:**
  - Archival Paper: `#FBF9F5` (`--bg-canvas`)
  - Surface Paper: `#F4EFE6` (`--bg-surface`)
  - Obsidian Ink: `#0E1013` (`--text-primary`)
  - Secondary Ink: `#3E424B` (`--text-secondary`)
  - Muted Ink: `#6B707B` (`--text-muted`)
  - Gazette Terracotta Lacquer Wax Seal: `#8C2D19` (`--brand-seal`)
  - Hairline Ledger Rules: `1px solid #DDD6C8` (`--border-main`)
- **Typography:**
  - Display / Headlines: `Fraunces`
  - Evidentiary Prose: `Newsreader`
  - Numerals / Citations / Metadata: `IBM Plex Mono` (`tabular-nums`)
- **Verdict Semantics:** `Supported` (forest green `#1F6B45`), `Contradicted` (terracotta `#8C2D19`), `Missing Context` (ochre `#9A6314`), `Unverified` (slate `#4D5562`).

---

## 2. Anti-Slop Rules (Strict)
Do **not** generate generic AI SaaS templates:
1. **No trailing italicized words** in the H1 headline.
2. **No eyebrow pills** stacked above every section.
3. **No glowing buttons**, neon gradients, or multi-stop purple/teal backgrounds.
4. **No generic 3-card Lucide icon grids** or stock hero photography.
5. **No emojis** in UI chrome or stamps (use crisp SVG primitives or typographic marks).
6. **No "Request beta invite" / waitlist gatekeeping** — citizens get `3` free checks immediately on arrival.
7. **No scroll-hijacking** (native scroll only).
8. **No Lorem Ipsum** — use the real Kenyan civic copy and specimens in `src/data/landingFixtures.ts`.

---

## 3. Target WOW Factor & Performance
- **Domain-Native Interactivity Above the Fold:** Show *how* a claim becomes an audited receipt immediately — let visitors switch live between `Check`, `Compute`, `Look up`, and `Not in the Record` specimens, inspect verbatim quotes + page anchors, and run a 1-click sample check.
- **PC & Mobile Responsive:**
  - Use `min-h-dvh` (never `h-screen`) on mobile heroes; `44×44px` minimum touch targets.
  - Use native `<details>` / `<summary>` for collapsible primary-source exhibits so `Cmd+F` / `Ctrl+F` works natively.
  - If using **Three.js** (`three` is pre-installed in `package.json`), lazy-load it after First Paint, make it **inspectable civic evidence** (not abstract floating blobs), cap `dpr <= 1.5` on mobile, pause offscreen `requestAnimationFrame` loops, and degrade cleanly for `prefers-reduced-motion` / `Save-Data`.
  - Landing asset budget: `<= 5 MB` (no video).

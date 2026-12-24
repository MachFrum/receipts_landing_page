# Kenya Receipts — Landing Page Design Brief

**Product:** Kenya Receipts (`kenyareceipts.com`) — *Kenya's Civic Evidence Desk*.
It checks public statements against primary Kenyan public records (**Hansard**, **Kenya Gazette**, **Office of the Auditor-General (OAG)**, **Controller of Budget (COB)**, **Kenya Law**) and returns verbatim quotes with exact `#page=N` citations — or honestly abstains when the record doesn't cover it.

**Core Modes:** `Check` · `Compute` · `Look up` · `Not in the Record` across 47 Counties & 290 Constituencies.

**Locked Hero Copy (`07 §4.2`):**
- **Headline:** `Ask Kenya's public record. Get the receipt.`
- **Sub-line:** `The number, the exact page, and the missing piece — straight from Kenya's official record.`
- **Structural Truth Line:** `Every quote shown is checked to exist on the cited official page.`

---

## 1. Aesthetic Spine: Gazette Broadside × Forensic Press Desk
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
- **Verdict Semantics (Strict — Never Render `Supported` in Red):**
  - `Supported`: Forest Green (`--verdict-supported: #1F6B45`)
  - `Contradicted`: Terracotta (`--verdict-contradicted: #8C2D19`)
  - `Missing Context`: Ochre (`--verdict-missing: #9A6314`)
  - `Unverified`: Slate (`--verdict-unverified: #4D5562`)
  - `On the Record`: Deep Teal (`--verdict-recordonly: #0D5C63`)

---

## 2. Hard Rules: Dependencies, Legal Safety & Anti-Slop
1. **Zero New Dependencies:** Use ONLY `react`, `react-dom`, `tailwindcss`, and `three` (already installed in `package.json`). Do **NOT** install `lucide-react`, `framer-motion`, `gsap`, `lenis`, `clsx`, or shadcn. Use inline `<svg>` primitives and native CSS / Web Animations API.
2. **Civic Honesty & Legal Guardrails:**
   - **Never** invent accuracy percentages (e.g., no `"99.4% accurate"`), user counts, or IFCN badges.
   - **Never** invent verdicts naming real Kenyan politicians (Hard Rule 1). Use only the institutional/fiscal specimens in `src/data/landingFixtures.ts`.
3. **Anti-AI-Slop Rules:**
   - No trailing italicized words in the H1 headline.
   - No stacked uppercase mono eyebrow pills above every section (max 1 masthead kicker).
   - No glowing buttons, neon gradients, multi-stop purple/teal backgrounds, generic 3-card icon grids, stock photography, or emojis.
   - Use real newspaper/gazette ink authority: heavy `2px–3px` double-ruled obsidian masthead dividers, `1px` columnar ledger rules, crisp square/`2px` corners, and high-contrast typographic hierarchy.
   - No `"Request beta invite"` / waitlist gatekeeping — citizens get `3` free checks daily immediately on arrival.
   - No scroll-hijacking (native scroll only) and no Lorem Ipsum.

---

## 3. Domain-Native Interactivity & Kenyan Mobile Budget
- **Unified Interactive Desk:** Clicking a starter claim or submitting a query immediately mints an interactive receipt in the Proof Desk (never a dead `"Preview queued"` placeholder).
- **4 Live Modes:** `Check` (250ms SVG Redline strike + damped-spring `CONTRADICTED` stamp), `Compute` (editable Kenyan gross salary `ComputeTape` for PAYE + SHA 2.75% + Housing Levy 1.5% + NSSF), `Look up` (5-county instant COB cell switcher), and `Not in the Record` (honest abstention).
- **Kenyan Sachet Data Budget (`KES 10 = 60 MB`):**
  - Initial route target: **`<= 220 KB` gzipped** (no video).
  - **`three` (`0.187.0`) must load `0 B` on initial paint** — import dynamically *only* behind an explicit opt-in click (`Inspect 3D Evidence Layers`), cap `dpr <= 1.5`, pause offscreen `requestAnimationFrame`, and load `0 B` on `Save-Data` or `prefers-reduced-motion: reduce`.
- **PC & Mobile (`360px`–`1440px`):**
  - Use `min-h-dvh` (never `h-screen`), zero horizontal overflow at `360px`, and **`>= 44×44px`** minimum touch targets on every button/tab/chip.
  - Keep the Ask input compact (`1–2` rows) so the submit button stays visible above the Android virtual keyboard.
  - Use native `<details>` / `<summary>` for collapsible primary-source quotes so `Ctrl+F` / `Cmd+F` works natively.

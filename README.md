# Kenya Receipts

Landing page for **Kenya Receipts** (`kenyareceipts.com`) — an evidence-first civic desk anchored to primary Kenyan public filings (OAG, Controller of Budget, National Treasury, Kenya Gazette, and Parliament Hansard).

## Stack
- **Vite 8** + **React 19** + **TypeScript** (`strict`, `noUnusedLocals`, `noUnusedParameters`)
- **Tailwind CSS v4** (`@tailwindcss/vite`) with archival broadside light/dark themes
- **Motion (`motion/react`)** using `LazyMotion` + `domAnimation`
- **Three.js** — code-split and deferred via `IntersectionObserver` for the 3D 47-county relief atlas on capable devices (with automatic 2D SVG fallback)
- **`@number-flow/react`** — tabular rolling counters
- **`qrcode`** — dynamically imported only when exporting shareable PNG receipts
- **`lucide-react`** — monochrome UI icons

## Scripts
```bash
npm install
npm run dev      # Dev server on port 3000
npm run build    # Type-check (tsc -b) and production build into dist/
npm run preview  # Preview the production build locally
```

## Environment Flags
Copy `.env.example` to `.env` if you want to customize runtime flags:
- `VITE_SHOW_ACCESS_TIERS` (default `true`): Set to `false` to hide the Access Tiers & waitlist block in `RegistryAccessFaq`.

## Project Structure
```text
public/media/
  proof-crops/          # Compressed WebP scans of primary filing pages
  textures/             # Sunlit rag paper & obsidian darkroom grain textures

src/
  App.tsx               # Shell, sticky masthead, scroll-spy, claim routing, overlays
  index.css             # Tailwind v4 setup, theme variables, tactile folio styles
  components/
    HeroProofStage.tsx        # Hero claim stage, proof folio, inline claim desk
    HeroEvidenceDoodle.tsx    # 3-beat animated SVG story strip
    ManifestoStrip.tsx        # Archival coverage counters
    CountyFiscalAtlas.tsx     # 47-county FY 2022/23 OSR atlas (3D/2D + compare overlay)
    CountiesScene3D.ts        # Deferred Three.js relief scene (PCFShadowMap)
    AbstentionBand.tsx        # Honest abstention / "Not in the record" band
    RegistryAccessFaq.tsx     # Source registries, optional access tiers, FAQ
    ClosingColophon.tsx       # Footer colophon & legal/methodology dialogs
    ReceiptOverlays.tsx       # Share lightbox (PNG + QR), scan loupe, mobile desk dialog
    BroadsideMarks.tsx        # Vector wax seal & stamp marks
  data/
    realLandingData.ts        # Curated specimens, refusals, registries, FAQ
    countyOagData.ts          # 47-county OAG FY 2022/23 own-source revenue dataset
    kenyaMapPaths.ts          # Real county border SVG paths & centroids
    i18nCopy.ts               # Bilingual EN / SW interface copy
  utils/
    civicMath.ts              # Claim routing, KES formatting, deep links, citations
    fidelity.ts               # Save-Data / reduced-motion / WebGL2 tier detection
    receiptCanvas.ts          # 1080×1350 PNG share card renderer with QR code
    theme.ts                  # Light/dark theme state synced with system preference
    waitlistStore.ts          # Local waitlist adapter (session/localStorage)
```

## Notes
- `EN | SW` language toggle updates `<html lang>` across the page.
- Light/dark mode persists under `kr_theme_pref` and follows OS preference until toggled.
- Daily demo checks persist per session under `kr_session_checks_v3` (3 checks/session).
- Deep links use `#receipt=<specimen-id>` (matching QR codes on exported receipts).
- `Lite` fidelity tier activates automatically under `Save-Data`, `2g`/`slow-2g`, or `prefers-reduced-motion: reduce`, skipping textures, 3D, and non-essential motion.

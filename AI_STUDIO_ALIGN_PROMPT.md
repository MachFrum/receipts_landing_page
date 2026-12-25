# AI Studio Alignment & Planning Prompt

Paste this exact prompt into AI Studio after pulling `main` from `MachFrum/receipts_landing_page`:

---

```markdown
Before writing or editing ANY code, read these files carefully so we are 100% aligned:
1. `DESIGN_BRIEF.md`
2. `src/data/realLandingData.ts`
3. `src/data/countyOagData.ts`
4. `src/utils/civicMath.ts`
5. `src/utils/deskAudio.ts`
6. Confirm the three real cropped official PDF scans exist in `public/media/proof-crops/`:
   - `q24-oag-housing-p81.webp`
   - `q23-oag-nairobi-osr-p20.webp`
   - `q11-gazette-epra-p27.webp`

DO NOT edit any files yet. Instead, reply with:
1. **Alignment Check:** Confirm you have read all files above and summarize the non-negotiable constraints (Public-First unified scroll, killing the Take A/B/C switcher, zero new dependencies, zero Three.js/WebGL on the landing page, real PDF crop images with zero mocked Gazette HTML, zero invented numbers, exact OAG 47-county data with Isiolo non-submission + COB `Indexing` badge, Tear-Off `1080×1350` PNG export, and `<1s` zero-fake-latency choreography).
2. **Gaps or Risks:** Flag any technical challenges (for example, drawing a crisp, accurate, lightweight 47-county Kenya SVG silhouette without external GeoJSON libs, aligning `highlightRects` cleanly across responsive widths, or Canvas PNG export font rendering) and how you propose to solve them cleanly.
3. **Implementation Plan for Our Review:**
   - Exact file-by-file plan (which files you will create, modify, or remove).
   - The 6-beat `<1s` Hero choreography storyboard (`t=0ms` to `t=900ms`) + `prefers-reduced-motion` / `Save-Data` behavior.
   - Mobile (`390×844`) layout & touch-target strategy (`>=44×44px`, compact Ask bar, 47-county tap precision).
   - Verification checklist (`npm run build` + visual/responsive checks).

Wait for our explicit green light before making any code changes.
```

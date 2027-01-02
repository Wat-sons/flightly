# FLIGHTLY × REZE — REZE NIGHT FLIGHT (V2) design & build report

> **Reze Edition · Vol. 01 · V2 — rebuilt 2027-01-03**
> A summer-film fare journal on warm paper, with **Reze (Chainsaw Man)** as the sky navigator. All real data, collectors, routing, settings, export and deployment behaviour are preserved.

This document records the Round 02 → V2 rebuild: what changed, which user-selected assets were used, and how it was verified. Companion records: [`REZE_CHARACTER.md`](REZE_CHARACTER.md) (character + rights), [`assets/reze/README.md`](../assets/reze/README.md) (art provenance), [`VISUAL_QA.md`](VISUAL_QA.md) (checks and screenshots), and `.local-research/reze-asset-board/` (Round 02 research + selection, kept local and ignored).

---

## 1. What the owner asked for

1. **Remove the line “一个女孩，一段航程，一个目的地。”** — done and deployed before the V2 build (commit `42bf699`; run `53318380452` success). Also removed from the English title/meta/hero/footer/Boot and from all docs.
2. **Rebuild the look around assets the owner picked** — the Round 02 selection was:
   - Hero **REZE-003** · official post-release visual: Reze by the sea with a red flower.
   - Close-up **REZE-103** · fan art by @kvwj9j: holding a flower, smiling.
   - Pose **REZE-205** · fan art by @winterrlark: daytime side pose.
   - Film scene **REZE-302** · official final poster.
   - Sky **BG-009** · Pexels pastel sunset clouds by wal_ 172619.
   - Grain **FX-002** · FLIGHTLY self-drawn film grain.
3. **Keep it personal / non-commercial.** The owner confirmed on 2027-01-03 that personal, non-commercial use is acceptable to them. The site credits everyone and states that rights holders have not separately licensed the visuals and that this is not an endorsement; see `REZE_CHARACTER.md` §4.
4. **No AI-generated character art.** The Round 01 Flux set is retired and removed from production.

## 2. Concept — “REZE NIGHT FLIGHT”

A **summer film programme left on warm paper at dusk**. The opening is bright and gentle: pastel clouds, a framed film still of Reze by the sea, a restrained serif masthead, a lucid Chinese line, and the real data in one twilight-indigo departure strip. The night comes in as deep indigo only where cinema contrast helps — the charts, the route dossier drawer and the footer.

This deliberately breaks the Round 01 template:

| Round 01 | V2 |
| --- | --- |
| Near-black page with purple/red neon gradients | Warm paper `#F4EFE5` as the main ground; pastel clouds and rose/lavender washes |
| 138 px Bebas `FLIGHTLY` dominating the hero | Serif Cormorant `FLIGHTLY` at ~100–114 px, sharing the hero with a 410 px-wide, bright 5:7 Reze still |
| Character darkened by masks, overlays, cropped from 1024×576 | Selected portrait shown in original 5:7 frame on a cream **film frame**, no dark wash over her |
| Giant white 1376×214 boarding pass at the bottom of the hero | One compact twilight **departure strip** with route, date, real fare, status, Reze's read and CTA |
| Scanlines, halftone sheets, neon lines, repeated ticket stubs | A few film-frame rules, mono chapter labels, rose archive seals, one film-grain overlay; no scanline wallpaper |
| Dark bubble cards / dark full-page surfaces | Cream paper cards with 1px rules and soft shadows; dark only for data islands, dossier drawer and footer |
| AI-assisted dark-realistic portrait set | Owner-selected official + fan art + Pexels clouds + self-drawn grain; no AI generated visuals |
| Fixed “left giant title + right ghosted cut-out + bottom white ticket” pattern | Header copy + framed film still + integrated departure strip; hero built around the art |

## 3. What changed, surface by surface

### 3.1 Global design system
- `tailwind.config.js`: new light **sunset-paper** palette (`canvas`, `ink`, `coral`, `peach`, `violet`, `teal`, `highlight`, `line`, `night`, `ink-surface`); serif `hero`/`serif` now maps to **Cormorant Garamond + Songti/Noto Serif fallback**; removed Bebas from the stack.
- `src/main.tsx`: loads Cormorant Garamond 500/600/600-italic; no Bebas import.
- `src/index.css`: new base, utilities, film-frame, paper-card, grain overlay, light map palette, light journal-paper/ticket/stamp, soft page reveals (no clip-path wipes); removed heavy scan/neon decoration from the default visual language. Existing atlas lifecycle and data-reveal animations are preserved.
- `src/App.tsx`: adds a global low-opacity **FX-002 film-grain overlay**.
- Fonts: `@fontsource/cormorant-garamond` added; the static Boot font is copied to `public/reze/fonts/`.

### 3.2 Homepage
- `RezeHero` rebuilt: BG-009 cloud plate + warm paper wash + grain; serif masthead; Chinese lead “夏末的云还没散，下一班航班已经在等她。”; two CTAs + atlas jump; REZE-003 in a bright cream film frame with credit; a compact dark departure strip driven only by real data (route, departure, latest observed fare, timestamp, freshness, Reze's read). Empty-data variant is honest and uses no fake numbers.
- Section headings (`SectionHeading`) are now italic serif numerals + mono kickers + serif titles on paper.
- Route list uses new cream cards (`RouteRow`): serif route codes, rose airport seals, large fares, targets, historic low, observation time and quiet icon actions. Selected card marked with a coral rule.
- Charts (`PriceChart`, `RouteComparisonChart`) are the remaining **cinema islands**: deep indigo, cream/gold type, pastel series palette, real data only; no neon glow or scanlines.
- Atlas (`AtlasMap`) is now a **light aeronautical chart**: sky-blue ocean, warm paper land, fine ink graticule, rose route lines, cream fare chips with soft shadow, light round controls. All drag/zoom/replay logic is unchanged.

### 3.3 Route Studio
- New light opener with **REZE-205** film still and credit; light working-copy strip; cream route cards; new `RouteForm` and `AtlasDrawer` light tone (rounded inputs, cream panels).
- “From draft to live” remains one honest dark production note with three steps (Export → Replace → Scan).
- Import/export, working-copy, targets, pause/delete flows untouched.

### 3.4 Analytics
- New light opener with **REZE-103** film still and credit.
- Route selector chips, channel heading, Reze's reading note (assistant card in cream, film-still crop), dark PriceChart, light **Price Alert film-note** whose still changes with the real state: smile (REZE-103) for target/down, poster (REZE-302) for up, daytime pose (REZE-205) when flat, after-rain (REZE-003) while waiting.
- History heading is now “History, kept like a roll of film.” Observation and activity logs are light cream paper cards (no ticket-stub styling).
- All calculations, ranges, targets, history/activity rows remain real.

### 3.5 Route detail
- New cream editorial spread: route codes/cities, meta, light fare slip and **REZE-302** official poster framed as the “film scene” (5:7, full poster, bright, credited). Chart and history below; no duplicated dark mobile art; no synthetic line drawing over the page.
- Not-found state re-skinned in the same light system.

### 3.6 Boot, states, chrome
- `index.html`: static Boot stage rebuilt as a **light film programme**: serif FLIGHTLY × REZE, Chinese loading line, real file ledger (`routes.json`, `latest.json`, `analytics.json`, `history/*.jsonl`), honest “no percentages” loading note, inline REZE-003 still in a film frame, correct credits. Still runs before React/bundle; language and reduced-motion pre-resolution scripts are preserved.
- `vite.config.ts`: Boot inline now reads `public/reze/characters/reze-boot.webp` (760×1075), still data-URI inlined.
- Error screen: cloud wash + REZE-205 still + light error panel.
- Top navigation: translucent cream sticky bar, serif wordmark, italic coral `× REZE`, rose/serif actives, language and settings controls; no tagline.
- Footer: deep indigo night with BG-009 clouds and FX-002 texture; serif wordmark; **full credits** for REZE-003, REZE-302, REZE-103, REZE-205, BG-009, FX-002 and the fair-use/non-commercial rights note.
- Settings and route form drawers use light paper; route dossier keeps a deep-indigo drawer for contrast.

### 3.7 Removed
- All V1 `public/reze/characters/*.webp` AI art and `airport-night.webp`; Bebas display usage; green/neon/purple dark gradient palette; scanlines/halftone-heavy patterns; giant white hero ticket; repeated “ticket stub” history theme; the banned tagline and all its i18n/docs references.

## 4. Images & licensing

See [`REZE_CHARACTER.md`](REZE_CHARACTER.md) §2–4 and [`assets/reze/README.md`](../assets/reze/README.md). In short:

- **B-level official visuals**: REZE-003, REZE-302 — © MAPPA / Tatsuki Fujimoto · Shueisha; used as design/hero/film scene for this personal fan project. Not separately licensed, not endorsed.
- **C-level fan illustrations**: REZE-103 (© @kvwj9j), REZE-205 (© @winterrlark) — credited with original X links, shown whole, no watermark/text removed. Not separately licensed.
- **A-level**: BG-009 (© wal_ 172619, Pexels License; attribution given), FX-002 (FLIGHTLY original).
- Owner confirmed personal non-commercial use; if the project becomes commercial or its public scope grows, obtain permission first.

## 5. Data honesty & preserved behaviour

Unchanged by the redesign:
- collector, `data/*`, `config/routes.json`, Python tests;
- routes & hash routing (`#/overview`, `#/routes`, `#/routes/<id>`, `#/analytics`);
- working copy + draft, target editing, toggle/delete, import/export;
- PriceChart / RouteComparisonChart / ObservationLog / ActivityLog calculations and real-record-only rule;
- AtlasMap drag/zoom/replay lifecycle, reduced motion, keyboard/ARIA/focus rings;
- settings drawer, language toggle, refresh loop, UpdateNotice, Boot hide logic;
- **no fabricated fares, history, alerts, forecasts, trips or forecasts**; “observed fares — not bookable” language kept.

## 6. Verification

Filled after the build: typecheck (`tsc --noEmit`), production build, Python unit tests, Playwright functional QA on overview/routes/analytics/detail (zh + en), Boot hide timing, mobile overflow checks, screenshots in `docs/screenshots/`. See [`VISUAL_QA.md`](VISUAL_QA.md) for the screenshot list and checks.

## 7. Follow-ups

- Re-capture portfolio previews on the main site and refresh its Flightly case copy (remove old tagline and old dark-reference text).
- Keep the selected images' credit links visible in every future use; do not add AI-generated Reze images back without an explicit owner decision.
- For commercial/public-scope growth: seek permission (see `assets/reze/README.md`).

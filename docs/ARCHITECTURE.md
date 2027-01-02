# FLIGHTLY × REZE — architecture (REZE NIGHT FLIGHT / V2)

This describes the site as shipped in the V2 Reze Edition (2027-01-03). Data, collectors and workflows are unchanged from earlier editions; the front-end visual system, Boot stage, selected character art, imagery pipeline and copy were rebuilt.

## 1. Stack

| Layer | Choice |
| --- | --- |
| UI | React 18 + TypeScript, Vite 6, Tailwind 3.4, Lucide icons |
| Charts | Recharts (area for a single fare trace; multi-line for comparison) |
| Atlas | d3-geo + topojson-client, Natural Earth 110m countries, OurAirports catalogue |
| Data | Static JSON/JSONL in `data/` (served as Vite `publicDir`) |
| Collectors | Python 3 stdlib package `collector/` → `data/*`; optional FlyAI CLI in Actions |
| Automation | GitHub Actions: `collect.yml` (schedule), `deploy.yml` (tests → build → Pages) |
| Fonts | `@fontsource`: **Cormorant Garamond** (display serif), Manrope, Inter, IBM Plex Mono, Noto Sans SC (self-hosted by Vite; Bebas removed) |

No backend, database, auth, analytics or external runtime API is required.

## 2. Repository map

```
.
├── index.html               Static light Boot stage + head preference script + #root
├── src/
│   ├── App.tsx              Load state, hash router, draft state, polling, boot hide, grain overlay, layout
│   ├── main.tsx             Font imports (Cormorant etc.), airport catalogue warm-up, React mount
│   ├── i18n.tsx             EN/中文 dictionaries + t()/plural() + document.title
│   ├── types.ts             RouteConfig / RouteView / SystemSummary / ActivityEvent / AppLocation
│   ├── dataService.ts       Fetch + validate routes/latest/analytics/history; derive views/activity/summary
│   ├── pages/               OverviewPage, RoutesPage, AnalyticsPage, RouteDetailPage
│   ├── components/          RezeHero, PageHeader, TopNav, Footer, BrandMark, CityStamp, SectionHeading,
│   │                        RezeAssistant, PriceAlertBanner, RouteRow, RouteDossier, RouteForm, AtlasDrawer,
│   │                        AtlasMap, PriceChart, RouteComparisonChart, ObservationLog, ActivityLog,
│   │                        SettingsPanel, SystemScreens, SourceBadge, FeedNotice, UpdateNotice, AnimatedPrice
│   ├── lib/                 airports, assets, bootSplash, cn, configDraft, format, motion, rezeArt,
│   │                        routeStatus, router, useAirportCatalog
│   ├── index.css            V2 light paper/film tokens + utilities + preserved atlas/page motion + reduced-motion guard
│   └── data/                airports.json, world-countries-110m.json
├── data/                    routes.json, latest.json, analytics.json, history/*.jsonl (runtime feed)
├── public/reze/             Shipped V2 WebPs: characters (sea/boot, smile, route, poster), backgrounds (clouds),
│                            effects (film-grain), fonts (Cormorant for Boot) — NOT Vite publicDir; see §6
├── assets/reze/             six selected source files + README (provenance, rights, processing policy)
├── scripts/                 build-map-data.py, prepare-reze-art.py (V2 asset build)
├── collector/               Python collector, analytics, alerts, notify, store, config, plan, flyai, amadeus
├── config/                  Collector configuration
├── tests/                   51 Python tests (collector/data contracts)
├── docs/                    This doc + REZE_EDITION, REZE_CHARACTER, MOTION_SYSTEM, ANIMATION_AUDIT,
│                            VISUAL_QA, screenshots
├── .local-research/         Round 02 research board + SELECTION (ignored, local only, not built/deployed)
└── .github/workflows/       collect.yml, deploy.yml
```

## 3. Data flow

- `dataService.loadMonitorData()` fetches `data/routes.json`, `latest.json`, `analytics.json` and per-route `history/*.jsonl`, validates them and returns monitor data.
- `buildRouteViews()` joins config with real observations and analytics; `summarizeSystem()` derives counts, latest run and activity; `summarizeSystem()` + `buildActivity()` feed UI.
- `App.tsx` owns load state, language, selected route, working-copy draft (localStorage), settings, polling and Boot hand-off.
- All prices, dates, changes, ranges, targets, alerts and history rows shown in UI come from those real files. No synthetic data is generated anywhere in the front end.
- `localStorage` keys: `flightly.language`, `flightly.motionOverride`, `flightly.routesDraft` etc. (existing keys unchanged).

## 4. Routing & pages

- Hash router: `#/overview` (01 Live Atlas), `#/routes` (02 Route Studio), `#/routes/<routeId>` (route dossier), `#/analytics` (03 Price Intelligence).
- `OverviewPage`: `RezeHero` (real departure strip, selected REZE-003) → `AtlasMap` light chart → `RouteRow` cards → `PriceChart` dark island / `RouteComparisonChart` → `AtlasDrawer` dark `RouteDossier`.
- `RoutesPage`: `PageHeader` with REZE-205 → working-copy strip & import/export/add → `RouteRow` cards → dark three-step publish note → `RouteForm` in light `AtlasDrawer`.
- `AnalyticsPage`: `PageHeader` with REZE-103 → route chips → `RezeAssistant` note → `PriceChart` → `PriceAlertBanner` (state still: REZE-103 / REZE-302 / REZE-205 / REZE-003) → `RouteComparisonChart` → History (`ObservationLog` + `ActivityLog` paper cards).
- `RouteDetailPage`: cloud wash + REZE-302 official poster film scene → light fare slip → `PriceChart` → History.
- Selection state (`selectedRouteId`) is lifted in App; changing it updates hero strip, map focus, route list highlight, Analytics selection and dossier without navigation.
- Detail page `#/routes/<id>` is a normal deep link (used by hero “VIEW ROUTE” and row links).

## 5. Boot hand-off

1. `index.html` paints a self-contained `#boot-splash`: **light film programme** (warm paper + rose/lavender/sky washes + FX-002 grain), inline **REZE-003** still (`reze-boot.webp`, 760×1075), serif title, loading line, four-file ledger, film-frame captions, credits. The head script resolves language (`flightly.language` / navigator) and reduced motion (`flightly.motionOverride` + `matchMedia`) before body paint and sets `boot-reduced` / `boot-force-motion` / `__flightlyBootEffectiveReduced`.
2. `main.tsx` starts fonts + catalogue warm-up; `App` fetches data.
3. When data **and** catalogue are ready, React commits the page then calls `hideBootSplash()` via two rAFs. CSS fades `#boot-splash` via `.boot-hidden` (opacity/visibility, 480 ms); `aria-hidden` is set.
4. On first-load error, `hideBootSplash(true)` hides instantly to reveal `ErrorScreen` (REZE-205 still + retry); retry calls `showBootSplash()` and re-enters loading.
5. Boot is never a fake progress meter: the ledger shows the four real file families; no percentage or simulated steps. Visibility changes add `boot-paused`; reduced motion disables Boot animations (`boot-reduced`), and `boot-hidden` pauses loops.

Exact timing, selectors and audit notes: [`MOTION_SYSTEM.md`](MOTION_SYSTEM.md) and [`ANIMATION_AUDIT.md`](ANIMATION_AUDIT.md).

## 6. Art & asset pipeline (V2)

- `src/lib/rezeArt.ts` maps semantic keys to the selected assets: `hero` (REZE-003), `smile` (REZE-103), `route` (REZE-205), `poster` (REZE-302), `boot` (REZE-003 small), `clouds` (BG-009), `grain` (FX-002). It calls `assetUrl()` (relative to Vite base). Components never hard-code public art paths.
- `public/reze/**` is outside Vite's `publicDir` (which must remain `data/` for the root-level feed). `vite.config.ts`:
  - `rezePublicDir()` — in dev serves `/reze/*` with MIME + `no-cache`; on `closeBundle` copies `public/` into `dist/` (art, font).
  - `inlineRezeBootArt()` — replaces `<!--REZE_BOOT_INLINE-->` in `index.html` with `<img class="boot-reze-img" src="data:image/webp;base64,…">` from `public/reze/characters/reze-boot.webp`.
- `scripts/prepare-reze-art.py` reads only the six selected originals in `assets/reze/source/`, resizes/encodes WebP, copies Cormorant Garamond 600 for Boot, and renders `docs/screenshots/reze-character-sheet.png`. **No AI generation, no LoRA, no mirroring, no recolouring/LUT, no watermark removal** (unlike Round 01). See `assets/reze/README.md`.
- `dist/index.html` is ~187 KB including the inline Boot still; no runtime request is needed for the Boot portrait.
- Rights: owner-selected official + fan visuals are credited with links and used for this personal non-commercial fan project; no separate licence held. See `REZE_CHARACTER.md` §4.

## 7. Styling & interaction invariants

- **Tokens (light):** `canvas #F4EFE5`, `panel #FFFDF8`, `ink #1D1F33`, `ink-soft #383B52`, `secondary #6F6A78`, `coral #CC4F5C`, `peach #F09A86`, `violet #6C59A6`, `teal #327BA8`, `highlight #B8863B`, `line #E2D8C8`; `night/ink-surface #15172B` for dark islands. Tailwind config is the single source.
- **Typography:** `font-hero`/`font-serif` = Cormorant Garamond 600 (+ italic) with Songti/Noto Serif/SimSun/Georgia fallback; `font-display` = Manrope + Noto Sans SC; `font-mono` = IBM Plex Mono.
- **Charts read first.** Chart islands use `.ink-surface` deep-indigo; V2 series palette `#F6A08C, #B7A5F0, #86C9ED, #F0C36B, #8FE0BD, #F5B5A6`; grid `rgba(255,255,255,0.09)`; cream ticks; gold target line. Readable at 1440 and 390; values are real.
- **Map** is a light aeronautical chart: `.map-ocean` sky-blue paper, `.map-land` cream, `.map-graticule` ink 7.5%, `COLORS` in `AtlasMap.tsx` (ink/teal/coral/secondary/highlight/paper); cream fare chips, light round controls; projection, zoom/pan, hit-testing, activation state machine and drawer behaviour untouched.
- **Semantic HTML / focus:** one visible page `h1` per view (Boot owns a hidden `h1` until it dismisses); `focus-ring` (coral, canvas offset) / `focus-ring-dark` (gold, night offset); icon-only buttons have `aria-label` + `title`; `aria-live` on PriceAlertBanner; decorative motifs `aria-hidden`.
- **Reduced motion:** global CSS collapses all animations/transitions to 0.01 ms under `prefers-reduced-motion: reduce`; Boot reduced script + `boot-force-motion` override; map jumps to `idle`; hero/alert appear in final state; page reveals finish; charts render without clip.
- **Localisation:** `t(key, vars)` → `rezeZh[key] ?? zh[key] ?? key` for `zh`, key itself for `en`. New V2 keys live at the end of `rezeZh`; all literal keys used in source are defined. `document.title` is `FLIGHTLY × REZE — 蕾塞夜航手札` (zh) / `FLIGHTLY × REZE — REZE NIGHT FLIGHT` (en).

## 8. Build & deployment

```
push main -> deploy.yml:
  python -m unittest discover -s tests -v   (51 tests)
  npm ci
  npm run build                              (tsc --noEmit && vite build)
  upload-pages-artifact dist -> deploy-pages
collect.yml:
  python -m collector / python -m collector.notify -> commits data/* back (per workflow)
```

- `base: "./"` keeps GitHub Pages sub-path working.
- `public/reze` is copied to `dist/reze`; `index.html` Boot assets reference `./reze/...` relative paths.
- The local `.local-research/` board is ignored and never enters `dist/`.

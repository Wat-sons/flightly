# FLIGHTLY × REZE — architecture (Reze Edition)

This describes the site as shipped in the Reze Edition. Data, collectors and workflows are unchanged from the previous edition; the front-end visual system, Boot stage, character art and copy were rebuilt.

## 1. Stack

| Layer | Choice |
| --- | --- |
| UI | React 18 + TypeScript, Vite 6, Tailwind 3.4, Lucide icons |
| Charts | Recharts (area for a single fare trace; multi-line for comparison) |
| Atlas | d3-geo + topojson-client, Natural Earth 110m countries, OurAirports catalogue |
| Data | Static JSON/JSONL in `data/` (served as Vite `publicDir`) |
| Collectors | Python 3 stdlib package `collector/` → `data/*`; optional FlyAI CLI in Actions |
| Automation | GitHub Actions: `collect.yml` (schedule), `deploy.yml` (tests → build → Pages) |
| Fonts | `@fontsource`: Bebas Neue, Manrope, Inter, IBM Plex Mono, Noto Sans SC (self-hosted by Vite) |

No backend, database, auth, analytics or external runtime API is required.

## 2. Repository map

```
.
├── index.html                 Static Boot stage + head preference script + #root
├── src/
│   ├── App.tsx                Load state, hash router, draft state, polling, boot hide, layout
│   ├── main.tsx               Font imports, airport catalogue warm-up, React mount
│   ├── i18n.tsx               EN/中文 dictionaries + t()/plural()
│   ├── types.ts               RouteConfig / RouteView / SystemSummary / ActivityEvent / AppLocation
│   ├── dataService.ts         Fetch + validate routes/latest/analytics/history; derive views/activity/summary
│   ├── pages/                 OverviewPage, RoutesPage, AnalyticsPage, RouteDetailPage
│   ├── components/            RezeHero, PageHeader, TopNav, Footer, BrandMark, CityStamp, SectionHeading,
│   │                          RezeAssistant, PriceAlertBanner, RouteRow, RouteDossier, RouteForm, AtlasDrawer,
│   │                          AtlasMap, PriceChart, RouteComparisonChart, ObservationLog, ActivityLog,
│   │                          SettingsPanel, SystemScreens, SourceBadge, FeedNotice, UpdateNotice, AnimatedPrice
│   ├── lib/                   airports, assets, bootSplash, cn, configDraft, format, motion, rezeArt,
│   │                          routeStatus, router, useAirportCatalog
│   ├── index.css              Base tokens/utilities + Reze surfaces & motion + reduced-motion guard
│   └── data/                  airports.json, world-countries-110m.json
├── data/                      routes.json, latest.json, analytics.json, history/*.jsonl (runtime feed)
├── public/reze/               Shipped Reze WebP art + Bebas font (NOT Vite publicDir; see §6)
├── assets/reze/               Source art, prompts/seeds, README
├── scripts/                   build-map-data.py, prepare-reze-art.py
├── collector/                 Python collector, analytics, alerts, notify, store, config, plan, flyai, amadeus
├── config/                    Collector configuration
├── tests/                     51 Python tests (collector/data contracts)
├── docs/                      This doc + REZE_EDITION, REZE_CHARACTER, MOTION_SYSTEM, ANIMATION_AUDIT, VISUAL_QA, screenshots
└── .github/workflows/         collect.yml, deploy.yml
```

`tailwind.config.js` holds the semantic palette; `src/index.css` holds base styles, utilities (`.reze-*`, `.hero-*`), surfaces (`.ticket`, `.journal-paper`, `.ink-surface`, `.atlas-map`), map/svg hooks and keyframes. **Legacy token names were remapped** (`ink` = paper-white text, `paper` = dark panel, `canvas` = `#07080D`, `coral` = crimson, `teal` = cold blue, `highlight` = amber, `line`/`line-strong` = dark strokes, `down`/`up`) so existing components keep working after the dark conversion. New tokens: `night`, `panel`, `panel-2`, `violet`, `violet-soft`, `violet-deep`, `crimson`, `ice`, `amber`.

## 3. Data flow

```
data/routes.json ──┐
data/latest.json ──┼─► dataService.loadMonitorData()
data/analytics.json┤      ├─ fetchJson + shape validation (DataServiceError → translated friendly text)
data/history/*.jsonl┘     ├─ buildRouteViews()  → RouteView[] (config + latest + analytics + history + target state)
                         ├─ buildActivity()     → ActivityEvent[] (price_* / target_crossed / collection_*)
                         └─ summarizeSystem()   → SystemSummary (counts, feed kind/label/detail, last run, etc.)
                                      │
                 App state (loadState + local draft + selected route)
                                      │
       OverviewPage ── RoutesPage ── RouteDetailPage ── AnalyticsPage
```

- **Routes config** (`routes.json`) is the base of the working copy. A local draft (`flightly.routesDraft` + `flightly.routesDraftBase`) can override it for this device; `configDraft` compares signatures, enables reset, import validation, JSON export. Nothing becomes live until exported to `config/routes.json` and committed.
- **Pricing** is read-only from stored files. `AnimatedPrice` only animates when a real value changes; first render is static.
- **History** comes from per-route JSONL (`data/history/{id}.jsonl`); `ObservationLog` computes previous/next change client-side from stored rows; `ActivityLog` shows derived real events, newest first.
- **Alerts**: target prices live in route config and analytics; `analytics.alerts` carries collector alert states/events but is not separately surfaced in this visual edition. `PriceAlertBanner` derives a truthful state from `targetPrice`, `currentPrice`, `changeAmount`, `changePercent`.
- **Airport catalogue**: `src/data/airports.json` + `world-countries-110m.json` are loaded through `lib/airports` / `useAirportCatalog`; `main.tsx` warms the catalogue so the Boot stage can wait for it before handing over to the map.
- **Feed truthfulness**: `SourceBadge` / `FeedNotice` surface `summary.feedKind` (production / sandbox / mock / mixed / unknown / empty). Non-production feeds show a warning strip; empty states never get synthetic rows.

### Header contract for route summary

| Field | Meaning |
| --- | --- |
| `summary.lastSuccessfulAt` | latest successful collector observation time (shown in nav, hero meta, footer, settings) |
| `summary.lastRun` | latest collector run (`CollectionRun`) used for freshness (`current` / `failed` / `paused` / `awaiting`) |
| `summary.activeCount` | enabled routes |
| `summary.feedKind / feedLabel / feedDetail` | feed provenance and warnings |

## 4. Routing & state

- `lib/router.ts`: tiny hash router; `parseHash()` → `AppLocation` (`page: overview|routes|analytics|route`, optional `routeId`), `navHref(page)`, `routeHref(id)`; `isNavActive()` drives `aria-current` + underline.
- `App.tsx` listens to `hashchange`, renders the matching page inside `main.page-motion` (page-specific reveal animations) with `TopNav`, `FeedNotice`, `Footer`, `SettingsPanel`, `UpdateNotice`.
- Initial load: `loadMonitorData()` + airport catalogue → React commits Overview → `hideBootSplash()` (Boot fades via CSS) → map entry animation. Initial data failure → `ErrorScreen` with retry; Boot hides instant so the error is visible.
- Background poll every 90 s only while the tab is visible; `storage`/visibility events keep language/motion preferences and update checks in sync.
- Selection state (`selectedRouteId`) is lifted in App; changing it updates hero ticket, map focus, route list highlight, Analytics selection and route dossier without navigation.
- Detail page `#/routes/<id>` is a normal deep link (used by "查看航线"/`VIEW ROUTE` and row links).

## 5. Boot hand-off

1. `index.html` paints a self-contained `#boot-splash`: dark film stage, Reze loading frame inlined as a base64 WebP by Vite, title, tagline, file ledger, scan band/trail, registration/reel marks, bilingual text. The head script resolves language (`flightly.language` / navigator) and reduced motion (`flightly.motionOverride` + `matchMedia`) before body paint and sets `boot-reduced` / `boot-force-motion` / `__flightlyBootEffectiveReduced`.
2. `main.tsx` starts fonts + catalogue warm-up; `App` fetches data.
3. When data **and** catalogue are ready, React commits the page then calls `hideBootSplash()` (via rAF/timeout as before). CSS fades `#boot-splash` via `.boot-hidden`; `aria-hidden` is set.
4. On first-load error, `hideBootSplash(true)` makes the error screen visible instantly; retry calls `showBootSplash()` and re-enters loading.
5. Boot is never a fake progress meter: the ledger shows real files being read, no percentage or simulated step timing. Visibility changes add `boot-paused` and pause SVG/CSS animations; reduced-motion shows a static final state (`boot-reduced`, all animations off). `boot-hidden` also pauses loops.

Exact timing, selectors and audit notes: [`MOTION_SYSTEM.md`](MOTION_SYSTEM.md) and [`ANIMATION_AUDIT.md`](ANIMATION_AUDIT.md).

## 6. Art & asset pipeline

- `src/lib/rezeArt.ts` maps semantic keys (`hero`, `routes`, `analytics`, `alert`, `loading`, `empty`, `airportNight`) to `reze/...` paths and calls `assetUrl()` (relative to Vite base). Components never hard-code public paths.
- `public/reze/**` is outside Vite's `publicDir` (which must remain `data/` for the root-level feed). `vite.config.ts`:
  - `rezePublicDir()` — in dev serves `/reze/*` with MIME + `no-cache`; on `closeBundle` copies `public/` into `dist/` (art, font).
  - `inlineRezeBootArt()` — replaces `<!--REZE_BOOT_INLINE-->` in `index.html` with an `<img class="boot-reze-img" src="data:image/webp;base64,…">`.
- `scripts/prepare-reze-art.py` turns `assets/reze/source/*` into WebP (crop bottom 44 px, mirror hero, shared grade/LUT, quality 86), copies Bebas for Boot, and builds the character contact sheet. See `assets/reze/README.md`.
- `dist/index.html` is ~63 KB including the inline loading WebP; no runtime request needed for the Boot portrait.

## 7. Styling & interaction invariants

- **Charts read first.** Chart islands keep the `.ink-surface` deep background; series use a high-contrast Reze set (`#FF6B7A`, `#A78BFA`, `#5BC8F5`, `#F2C14E`, `#6EE7B7`, `#FF9A8B`); tooltips/cursor are dark; axes remain mono; text is white at ≥ 45 % for hints and full for values.
- **Map**: dark ocean/land via CSS and `COLORS` in `AtlasMap.tsx`; monitored = cold blue, selected = bright crimson, target/paused = amber/grey; hover cards and fare chips use dark paper. Map projection, zoom/pan, hit-testing, activation state machine and drawer behavior untouched.
- **Semantic HTML / focus**: skip-less but landmark-rich; one visible page `h1` per view (Boot has its own static `h1` until hidden); `focus-ring` (amber, dark offset) / `focus-ring-dark`; icon-only buttons have `aria-label` + `title`; `aria-live` on PriceAlertBanner; decorative motifs `aria-hidden`.
- **Reduced motion**: global CSS collapses all animations/transitions to 0.01 ms under `prefers-reduced-motion: reduce`; Boot reduced script + `boot-force-motion` override; map jumps to `idle`; Reze hero/art appears in final state; page reveals finish; charts render without clip; alert entrance off.
- **Localisation**: `t(key, vars)` → `rezeZh[key] ?? zh[key] ?? key` for `zh`, key itself for `en`. New Reze keys live at the end of `rezeZh`; legacy AERO keys were text-migrated. Read strings no longer repeat "REZE's read:"; the label provides that context. `document.title` is "FLIGHTLY × REZE — 空中旅行手札" (zh) / "FLIGHTLY × REZE — A GIRL, A FLIGHT, A DESTINATION." (en).

## 8. Build & deployment

```
push main ─► deploy.yml:
  python -m unittest discover -s tests -v   (51 tests)
  npm ci
  npm run build                              (tsc --noEmit && vite build)
  upload-pages-artifact dist → deploy-pages
collect.yml:
  python -m collector / python -m collector.notify  → commits data/* back (per workflow)
```

- `vite.config.ts` keeps `base: "./"` so the site works at `https://wat-sons.github.io/flightly/` and local preview root.
- `dist/` is generated; `public/reze` is copied there by `closeBundle`, `data/*` is emitted at the dist root by Vite's `publicDir`.
- `.tmp/` holds local QA screenshots/browser profiles and is ignored; never commit.
- Main-site (portfolio) sync is a separate repository (`wat-sons-lab`) and is not part of this build.

## 9. Invariants for future changes

1. Never write user-facing numbers except from `data/*` (or computed from them). No placeholder targets/prices in UI.
2. Do not add a History or Alert route that pretends to be a new data source; they must consume the existing history and alert/target fields.
3. Keep Boot's head script (`flightly.language`, `flightly.motionOverride`, `boot-reduced`, `boot-force-motion`, `__flightlyBootEffectiveReduced`) and `#boot-splash` contract with `src/lib/bootSplash.ts`.
4. Do not set Vite `publicDir` to `public/`: `data/` must stay served at root. Use `rezePublicDir` for art.
5. Any new art goes under `assets/reze/source/` + `prompts.json`/README provenance first, then through `prepare-reze-art.py`; no unlicensed/official art.
6. Keep the real-data / honest-empty behaviour and the non-production feed warning.

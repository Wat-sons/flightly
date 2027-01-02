# FLIGHTLY × REZE — Reze Edition design & build report

> **A GIRL, A FLIGHT, A DESTINATION.**
> Full visual redesign of FLIGHTLY as a dark, cinematic anime/manga fare journal, with **Reze (Chainsaw Man)** as the core character. All real data, collectors, routes, routing and deployment behavior are preserved.

This document is the Phase 1 audit + Phase 2/3 delivery record. For character/AI provenance see [`REZE_CHARACTER.md`](REZE_CHARACTER.md) and [`assets/reze/README.md`](../assets/reze/README.md). Screenshots live in [`docs/screenshots/`](screenshots/).

---

## 1. Phase 1 — read-only audit (what existed)

**Stack.** React 18 + TypeScript + Vite 6 + Tailwind 3.4 + Recharts (area/line charts) + d3-geo/topojson (atlas) + Lucide icons. Static data is in `data/` (Vite `publicDir`): `routes.json`, `latest.json`, `analytics.json`, `history/{id}.jsonl`. Python collectors write those files; GitHub Actions `collect.yml` runs them and `deploy.yml` builds + publishes GitHub Pages.

**Routes.** Hash router with four real views only: `#/overview`, `#/routes`, `#/routes/<routeId>`, `#/analytics`. There is **no independent History page and no independent Alert center**. History lives in two sections of the existing pages (`ObservationLog`, `ActivityLog`). Price-alert capability exists in the config/collector as `targetPrice` + `alerts`, and is surfaced in the UI as target lines and per-route target state.

**Prior visual state (Vol. 02.1 "AERO / AERIAL JOURNAL").** Sky-blue/white ground, Manrope-heavy headings, warm orange/coral accents, an original AI mascot (AERO) in five expressions, pastel city stamps, cloud/sun SVG illustrations, a light paper ticket strip, dark navy chart islands. It was coherent but read as a sweet daytime travel journal rather than the requested dark *Chainsaw Man* / *Jujutsu Kaisen* movie mood. It also had to retire AERO completely.

**Data snapshot at build time (2 Jan 2027, after rebasing the latest collected commits).** 5 routes · 985 stored observations (TYN→FOC 606; SJW→FOC 70; WUH→FOC 94; TYN→XMN 114; SJW→XMN 101) · 200 recent runs, 151 complete · latest successful observation 2027-01-02 20:45 CST · source 飞猪 FlyAI · latest prices TYN→FOC CN¥534.00, SJW→FOC CN¥580.00, WUH→FOC CN¥446.00, TYN→XMN CN¥744.00, SJW→XMN CN¥875.00 · **all five target prices are `null`** · all five latest changes are `0.0%` · `alerts.events` is empty. The site shows that honestly: no fake target-hit, no invented trend. (The data keeps growing via collector commits; the UI reads it live — the counts above are only the documentation snapshot.)

**Constraints honoured.**
- No fabricated prices, trends, alerts, percentages or "AI chat" behavior.
- No new "History" or "Alerts" pseudo-page: the existing ObservationLog / ActivityLog and target-price / change data were elevated into archive and alert modules instead.
- Character = Reze, not a new mascot; retire AERO/LILA everywhere.
- Use only original AI-assisted fan illustrations / self-made graphics; no official artwork as public site material.
- No changes to collector, data files, config, workflows or functional logic.

---

## 2. Phase 2 — art direction

**One-line mood.** *Chainsaw Man* night-film atmosphere (grain, danger, tenderness) + *Jujutsu Kaisen* urban violet/blue light, wrapped around a real flight-fare terminal.

| Layer | Decision |
| --- | --- |
| Ground | Near-black `#05060B`/`#07080D` with violet + crimson + cold-blue radial air; a fixed fine halftone dot screen and film grain over the whole page (CSS, low opacity) |
| Surfaces | Dark cut-corner panels (`reze-cut`, 2 px / 20 px chamfers), 1 px white 10–15% borders, hairline crimson→violet rules, dotted halftone fields, scanline overlays |
| Inks | Paper white `#F4F1EA` primary; grey-violet `#98A1B8` secondary; crimson `#E23A4E`; violet `#8B5CF6`; cold blue `#5BC8F5`; amber `#F2C14E` |
| Paper moment | Exactly one high-contrast ivory ticket in the hero (`#F4F1EA` / `#0B0C12`) carrying real route data — the "boarding pass in a dark film" device. Other cards stay dark for chart legibility. |
| Type | **Bebas Neue** for FLIGHTLY / × REZE / route codes / chapter indexes / data numerals; **Noto Sans SC 700** fallback for Chinese display; Manrope for labelled UI; Inter body; IBM Plex Mono for codes, labels, timestamps, data |
| Character | Reze as the recurring night-flight navigator in six states — see `REZE_CHARACTER.md` |
| Motion | Film-reel title reveal, Reze key-visual clip wipe, scan line crawl, animated route trail, map route activation (preserved), dossier slide-in, chart clip reveal, real price-number roll, alert entrance. All finite, all pausable/reduced |
| Language | Bilingual EN/中文. Tagline is fixed English; Chinese gets 「一个女孩，一段航程，一个目的地。」 |

**Before → after, page by page.**

| Page | Before (AERO) | After (REZE) |
| --- | --- | --- |
| Global | Sky gradient, light sticky nav, orange wordmark, pastel footer | Night canvas, dark nav with crimson→violet top rule, F×R paper-dart emblem, mono nav indexes, halftone/grain, film-tagline footer, fan-art disclaimer |
| Boot | Light sky, clouds/sun/airport, AERO waiting, file reads + scanning line | Dark film title card: huge Bebas **FLIGHTLY × REZE**, tagline, REZE film frame (inlined `reze-loading.webp`), moving scan band, animated flight trail, file ledger, 24 FPS/REC tags, bilingual copy. No percentages |
| Overview hero | Pastel sky hero + AERO at the window + white fare strip | Cinema-poster masthead (`FLIGHTLY` 138 px desktop → `× REZE`), fixed tagline, Reze night key visual bleeding in from the right (mirrored, mask-faded, outline "REZE" behind), CTAs, meta line; a real **boarding-pass ticket** with big route codes, dates, latest observation, real status, Reze's read, and an honest flat/no-target alert note; stats line (live routes, last sync, lowest observed) |
| Atlas (`#atlas`) | Light blue ocean / white land, orange lines | Deep navy ocean, slate-violet land, subtle graticule, cold-blue monitored routes / bright crimson selected route, amber targets; dark hover cards and fare chips; all pan/zoom/selection/activation/drawer logic intact |
| Route rows | Light paper rows, orange city postcards | Dark ticket-archive rows: crimson chapter index, Bebas airport codes + CityStamp night seals, state/date/trip meta, Bebas fare, target, historic low, last observed, icon actions; selected row gets a crimson notch + tint |
| Route Studio header | Small header + AERO searching card | Full-bleed PageHeader chapter **02** with Reze route art, vertical Japanese, caption; import/export/add and working-copy strip below |
| Analytics header | Small header + AERO | PageHeader chapter **03** with Reze analyzing art; SourceBadge |
| Analytics selected route | Dark chart island + AERO read | Huge code header + CityStamp, Reze Assistant "REZE / READING" card with real range/change read, PriceChart (recrimsoned), **PriceAlertBanner**, comparison chart, History chapter heading + archive logs |
| Route Detail | Light page with dark price card | Dark dossier hero (Reze art header/ mobile card, Bebas codes, real meta, price card), price chart, History chapter, observation/activity archives |
| Empty / error / 404 | AERO empty/waiting | Reze empty/loading frames, dark error screen with retry + data-file footer; 404 route retains real explanation and crimson CTAs |
| Drawer / forms / settings | Light–dark mixed; some white inputs; "AERO / CONTROL ROOM" | Dark cut-corner drawer; dark inputs; crimson focus/selected states; "REZE / CONTROL ROOM"; real settings logic unchanged |

**Manga/film vocabulary actually implemented (not just labelled):**
- Fixed halftone dot matrix + film grain (`body::before/::after`).
- Cut-corner panels/tickets (`reze-cut`, `reze-cut-sm`) and diagonal hazard tape (`reze-tape`).
- Film registration brackets, reel/24 FPS/REC labels, giant outlined "REZE" / "01/02/03/04" typographic set pieces, vertical Japanese copy, 35 mm-style captions.
- Chapter system: 01 Live Atlas, 02 Route Studio, 03 Price Intelligence, 04 History — large Bebas indexes + mono kicker + crimson rules.
- Real boarding pass with barcode-like dotted rules, serial, stamp, perforated separators; air-dossier header/ticket rows; archive "ticket stub" logs.
- Scanline wash and moving scan band over key art; flight-trail SVG dashes; radar sweep in the Reze analyzing badge; comic "!!" alert bubble.

---

## 3. Real-data / feature mapping (no new fake functions)

| Capability | Previous UI | Reze Edition UI | Truth source |
| --- | --- | --- | --- |
| Live network | Atlas map + route rows | Same components, new dark palette; route selection still updates hero ticket and map focus | `routes.json`, `latest.json`, `analytics.json`, `history/*` |
| Hero data | White fare strip from selected route | Ivory **boarding pass** from `selectedRoute ?? first priced ?? first` with origin/destination, date, label, current price, observation time, freshness status, Reze read | Same selectors as before; no hard-coded numbers |
| Reze read ("领航员读价" → "蕾塞读价") | AERO read text | Same computed copy: latest price, change vs previous, range, observation count | `analytics.json`, `history`; wording no longer claims forecast |
| **Price alerts** (no Alert page existed) | Only target line/state on charts + target fields | New **PriceAlertBanner** on Price Intelligence for the selected route. Reads `targetPrice`, current price, `changeAmount`, `changePercent`. States: `target` (current ≤ target), `down`, `up`, `flat`, `waiting` (no change sample). Copy + icon + labels differ by state — not colour alone. When no target is set it says so and links to Route Studio; it never invents a target | Real fields only. Current snapshot: all 5 routes flat (0.0%), targets `null`, `alerts.events` empty → the banner honestly shows HOLDING STEADY + "No target set yet". Targets can be set in Route Studio (working-copy draft) |
| **History** (no History page existed) | ObservationLog + ActivityLog panels | Same real logs, retitled "History, kept like ticket stubs." (chapter 04) with archive styling: ticket-stub observation rows, dashed separators, collection-run journal. On Analytics and Route Detail. The `#history` anchor lets future UI jump to it; no separate route is claimed | `history/<route>.jsonl`; activity events from `analytics.json` |
| Route management | Routes page + form + import/export + local draft + target editing | Identical logic and controls; restyled only. Target edit changes working copy, export/download preserved, import validation preserved | `configDraft.ts`, `routes.json` |
| Settings | Drawer: language, motion override, feed refresh, data files, working copy | Same controls and logic; "REZE / CONTROL ROOM" styling. Refresh re-reads static files only, never runs a collector | `SettingsPanel.tsx`, `dataService.ts` |
| Feed notices / update notice | FeedNotice for non-production; UpdateNotice polls entry asset | Preserved; notice colours adapted to dark. UpdateNotice still 5-min polling + visibility check + cache-busting reload | `FeedNotice`, `UpdateNotice` |
| Boot | Static first-byte AERO stage, file reads, no % | Static first-byte Reze stage with the same language/motion head script, file ledger, no %, hidden-pause, cross-fade hide | `index.html`, `bootSplash.ts`, `vite.config.ts` |

**What is deliberately unchanged:** collector schedules/source, JSON schemas, 51 Python tests, routes, hash router, map engine, Recharts data transforms, local draft/import/export rules, update/refresh polling, the 151/200 success history, and all stored prices/dates. Prices are not hard-coded in UI code; they come from `data/*` (see the live snapshot above).

---

## 4. Implementation map

**New files**
- `src/lib/rezeArt.ts` — single asset lookup (`REZE_ART`, `rezeArt()`).
- `src/components/RezeHero.tsx` — homepage key visual + real boarding pass.
- `src/components/RezeAssistant.tsx` — state card (`welcome/searching/analyzing/waiting/empty/alert`), radar/animation badges.
- `src/components/PriceAlertBanner.tsx` — real-state price alert.
- `docs/REZE_EDITION.md`, `docs/REZE_CHARACTER.md`, `assets/reze/README.md`, `assets/reze/prompts.json`, `scripts/prepare-reze-art.py`.
- `public/reze/**`, `docs/screenshots/reze-*`.

**Rewritten**
- `tailwind.config.js` (dark semantics + new tokens), `src/index.css` (base, utilities, dark surfaces, Reze motion, reduced-motion), `src/main.tsx` (Bebas import), `index.html` (whole Boot + head meta/favicon), `vite.config.ts` (`rezePublicDir`, `inlineRezeBootArt`, marker `<!--REZE_BOOT_INLINE-->`).
- `BrandMark`, `TopNav`, `Footer`, `PageHeader`, `SectionHeading`, `CityStamp` (typographic night seal, no old SVGs), `SystemScreens`.
- `OverviewPage`, `RoutesPage`, `AnalyticsPage`, `RouteDetailPage`.
- `RouteRow`, `RouteDossier`, `AtlasDrawer`, `AtlasMap` (palette/controls/empty), `PriceChart` (palette/empty/readability), `RouteComparisonChart` (palette/selected chip), `ObservationLog`, `ActivityLog`, `SourceBadge`, `FeedNotice`, `UpdateNotice`, `RouteForm`, `SettingsPanel`, `AnimatedPrice` untouched logic.
- `src/i18n.tsx` — AERO/AERIAL keys migrated to REZE; new Reze copy for hero, alerts, history, art alt text, footer disclaimer; read copy de-duplicated; Chinese readout label 蕾塞读价; the edition dictionary `aerialZh` was renamed `rezeZh`.

**Retired/deleted:** `src/components/JournalHero.tsx`, `src/components/AeroAssistant.tsx`, `public/anime/**` (AERO art, clouds, sun, city stamps, old icons), `assets/aero/**`, `scripts/generate-aero-assets.mjs`, `scripts/prepare-aero-art.py`, `docs/AERO_CHARACTER.md`, `docs/AERIAL_JOURNAL_V2.md`, and all old `docs/screenshots/*` that still showed AERO. No AERO/LILA string or asset remains in the built site.

**Routes / views (unchanged):** `#/overview` 01 总览 · `#/routes` 02 航线 · `#/routes/<id>` route detail · `#/analytics` 03 分析. Chapter 04 History is a section inside Analytics & Route Detail, not a new page.

**Responsive rules**
- Hero: desktop 12-col masthead (copy spans 8 / art bleeds from 60 % width right), ticket full-width below; `lg` min-height 610–650 px; mobile stacks kicker → FLIGHTLY/× REZE → tagline → lead → CTAs → meta → Reze card → ticket.
- PageHeader: desktop art column fills a `min-h 400px` header; mobile swaps to a 16:9 Reze card under the title.
- Route rows: 12-col at `lg` (4/2/2/1/1/2), 2-col stacked grid at mobile; action cluster wraps.
- Charts use `ResponsiveContainer`; PriceAlertBanner image moves below copy on small screens.
- Tested at 1440 / 1024 / 768 / 390 / 320 widths; `documentElement.scrollWidth === clientWidth` on Overview, Routes, Analytics, Route Detail, Boot, Error (320/390/1440 checks). Decorative overflow is clipped by section `overflow-hidden` and not scrollable.

**Accessibility**
- Semantic landmarks (`header`, `nav` with labels, `main`, `section`, `article`, `aside`), one visible page `<h1>` (Boot has its own static `<h1>` until dismissed), real buttons/links and labels, `aria-current`, `aria-pressed`, `aria-live="polite"` on the alert banner, `aria-hidden` on decorative tape/halftone/outline type, alt text for every meaningful Reze frame, focus-visible rings using amber on dark, real text on the paper ticket (#0B0C12 on #F4F1EA), state conveyed by label + icon + colour, reduced-motion honoured (see `MOTION_SYSTEM.md`).
- The previous hero's `h1` small-print/vertical copy stays in the DOM; mobile hides non-essential English micro-copy.

---

## 5. Honest gaps / follow-ups

1. **No independent Alerts center.** If the product needs one, it should be built from the collector's `alerts.events`/`alerts.states` plus a notification channel; this edition only visualises the existing real target/change data. Right now there are no targets and no alert events.
2. **AI character fidelity.** See `REZE_CHARACTER.md` §3: expressions (especially alert/loading) are more composed than described; outfit and backgrounds vary by state; hero is mirrored. A hand-drawn/ licensed master or LoRA pipeline is the next quality step.
3. **History is archival logs, not a new interactive timeline page.** The chapter heading + ticket-stub styling make the existing stored records legible; filtering/pagination were not added because the source UI had none and it's outside a visual refactor.
4. **Visual review limits.** Layout was verified with headless Chrome DOM geometry, overflow checks, computed styles, real interaction scripts and full-page screenshots at 1440/390/320. Vision-model screenshot critique was attempted but the free Qwen space ran out of quota mid-session; art was selected using image captioning/VLM checks (`REZE_CHARACTER.md`). Final human eyeball pass on the screenshots is recommended before a wide public release.
5. **Image upscaling.** Sources are 1024×576 WebP; on very large 4K displays the hero is soft under grain/scanline treatment. Hi-res masters are not available from the free generation tier.
6. **No official art is used.** If the project ever needs official promotional assets, it must obtain permission/licence from the rights holders first.

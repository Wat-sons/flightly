# FLIGHTLY × REZE

> **FLIGHTLY × REZE — REZE NIGHT FLIGHT / Reze Edition (Vol. 01, V2).**

**FLIGHTLY** is a personal night-flight fare journal and route atlas. **Reze (蕾塞)** from *Chainsaw Man* is its sky navigator: she keeps watch over your routes while real scheduled scans record every observed fare. The owner rebuilt the look on 2027-01-03 around six images they selected in Round 02 — a bright, summery film programme on warm paper with the night kept for the charts.

![FLIGHTLY × REZE — desktop overview](docs/screenshots/overview-v2-desktop.png)

> **Fan-made, personal, non-commercial. Not affiliated with or endorsed by the rights holders.**
> Reze / *Chainsaw Man* © Tatsuki Fujimoto / Shueisha. Official visuals (REZE-003 hero, REZE-302 poster) © MAPPA / 劇場版『チェンソーマン レゼ篇』. Fan illustrations REZE-103 by @kvwj9j and REZE-205 by @winterrlark are credited with their original links. The owner confirmed personal non-commercial use; **the rights holders/artists have not separately licensed these images** — if the project becomes commercial or its public scope grows, get permission first. Full provenance: [`assets/reze/README.md`](assets/reze/README.md) and [`docs/REZE_CHARACTER.md`](docs/REZE_CHARACTER.md).

---

## What it is (and is not)

- A personal **observed-fare atlas**: tracked routes, stored observation history, a real route map, fare charts, targets, archive logs and local working-copy route management.
- A **summer-film programme on warm paper**: BG-009 pastel sunset clouds, selected film stills of Reze, cream cards, serif editorial titles and a twilight-indigo departure strip. The night appears only in the data islands (price/comparison charts, route dossier drawer, footer) and the Boot stage is a light film title card.
- **No AI-generated art in V2.** The Round 01 Pollinations/Flux set is retired from production; V2 uses the owner's six selected assets only.
- **Not** a booking engine. Observed fares are not live bookable quotes. Every price, date, trend, range, target state and history row comes from `data/`; nothing is estimated, simulated, or back-filled.
- **Not** affiliated with or endorsed by the rights holders of *Chainsaw Man*. AERO is retired; no AERO/LILA string or asset remains in the shipped site.
- Counts and prices move with the collector; read them live from `data/` (the last snapshot is always in `data/latest.json`). The UI never hardcodes a fare.

## Routes & pages

| Route | Chapter | What is there |
| --- | --- | --- |
| `#/overview` | 01 Live Atlas | V2 hero (REZE-003, BG-009, FX-002) + real departure strip; light aeronautical atlas; cream route cards; dark price trace + route comparison |
| `#/routes` | 02 Route Studio | REZE-205 opener; import / export / add routes, edit targets, enable-pause-delete, local working copy; one honest dark “From draft to live” note |
| `#/routes/<routeId>` | Route dossier | cream editorial spread with **REZE-302** official poster as the film scene; light fare slip; dark price chart; History chapter with observation + collection archives |
| `#/analytics` | 03 Price Intelligence | REZE-103 opener; route chips; Reze's reading note; dark price chart; light real-data **PriceAlertBanner** (state-dependent still); comparison chart; History chapter |
| Boot (static) | Reel 01 | First-byte light film programme: REZE-003 inline still, real file ledger, honest loading copy; no fake % |
| Error / 404 / empty | — | REZE-205 empty/error still with cloud wash, real error detail, retry, route-not-found copy, real empty states |

There is no separate History page or Alerts centre. History is the existing `ObservationLog` + `ActivityLog`, now presented as chapter 04 “History, kept like a roll of film.”; Price Alert is the real-data `PriceAlertBanner` on Price Intelligence (target ≤ / real change down/up / flat / waiting). See [`docs/REZE_EDITION.md`](docs/REZE_EDITION.md) for the full mapping.

## Design direction — REZE NIGHT FLIGHT (V2)

- **Concept:** a summer film programme left on warm paper at dusk. Bright, clear, young and pretty — the owner's answer to the Round 01 dark-realistic portraits.
- **Palette:** warm paper `#F4EFE5` / cream panel `#FFFDF8`; ink `#1D1F33`; rose coral `#CC4F5C`; peach `#F09A86`; lavender `#6C59A6`; sky `#327BA8`; gold `#B8863B`; deep twilight indigo `#15172B` only for data islands, hero departure strip, route drawer, footer.
- **Character & scene use (the six selected assets):**
  - **REZE-003** — homepage hero, Boot stage, “waiting” price alert (© MAPPA).
  - **REZE-103** — Analytics opener, fare reading note, target/down alerts (@kvwj9j).
  - **REZE-205** — Route Studio opener, empty/error states, flat alert (@winterrlark).
  - **REZE-302** — Route Detail film scene poster, fare-up alert (© MAPPA).
  - **BG-009** — pastel cloud plate: hero sky, footer, detail wash, error screen (wal_ 172619 / Pexels License).
  - **FX-002** — low-opacity film-grain overlay and dark-island texture (FLIGHTLY original).
- **Typography:** Cormorant Garamond 500/600/600-italic for display + Songti/Noto Serif fallback for Chinese; Manrope + Inter + Noto Sans SC for UI; IBM Plex Mono for codes, timestamps and data. Bebas Neue is no longer used.
- **Signature devices:** cream **film frames** with italic serif captions; large serif `FLIGHTLY` sharing the hero with a bright 5:7 portrait; one compact twilight **departure strip** carrying the real route/fare/read; light aeronautical chart; dark indigo cinema islands for charts; rose airport seals; one film-grain overlay. No scanline wallpaper, neon glow, halftone sheet, giant white ticket or repeated ticket-stub history.
- **Motion:** gentle hero rise, soft section/page fades (no clip-path wipes), map route activation and drawer/chart reveals preserved; finite and `prefers-reduced-motion` safe.
- **Removed:** the old Round 01 tagline everywhere (site, meta, i18n, docs; git history keeps it in commit `42bf699`); the Round 01 AI art; the old dark/neon visual language.

### Screenshots

| | |
| --- | --- |
| [Overview (desktop)](docs/screenshots/overview-v2-desktop.png) | [Overview full page](docs/screenshots/overview-v2-full.png) |
| [Overview (mobile)](docs/screenshots/overview-v2-mobile.png) | [Boot stage](docs/screenshots/boot-v2-desktop.png) |
| [Routes desktop](docs/screenshots/routes-v2-desktop.png) | [Routes mobile](docs/screenshots/routes-v2-mobile.png) |
| [Analytics desktop](docs/screenshots/analytics-v2-desktop.png) | [Price Alert film-note](docs/screenshots/alert-v2.png) |
| [History archive](docs/screenshots/history-v2.png) | [Analytics mobile](docs/screenshots/analytics-v2-mobile.png) |
| [Route detail desktop](docs/screenshots/detail-v2-desktop.png) | [Route detail mobile](docs/screenshots/detail-v2-mobile.png) |
| [Boot mobile](docs/screenshots/boot-v2-mobile.png) | [Offline error state](docs/screenshots/error-v2-desktop.png) |
| [Selected asset sheet](docs/screenshots/reze-character-sheet.png) | |

## What changed in V2

**New**
- Warm-paper design system, serif editorial typography (Cormorant Garamond), rose/lavender/sky/gold palette; light aeronautical chart; light history logs; light forms/drawers/settings; light Boot stage.
- `RezeHero` rebuilt around REZE-003 + BG-009 + FX-002 with one dark departure strip; `PageHeader` chapter openers; new `PriceAlertBanner` film-note with state-dependent stills; new `RezeAssistant`; new `RouteRow` cream cards; new `RouteDetailPage` poster spread.
- Asset registry `src/lib/rezeArt.ts` now points at the six selected assets; `scripts/prepare-reze-art.py` rebuilds `public/reze` from `assets/reze/source/` without restyling/watermark removal.
- Full credits + rights note in footer and docs; screenshots & QA refreshed.

**Preserved**
- All data (`data/`), collectors (`collector/`), config (`config/`), Python tests (`tests/`), workflows (`.github/workflows/`), hash routes, map drag/zoom/replay, chart math, route draft/import/export, targets, settings, refresh, feed/update notices, polling, language switching, reduced-motion override.
- All real-data logic and honest-empty behaviour. No fake prices/trends/history/targets/alerts/forecasts.

**Retired**
- All six Round 01 Pollinations/Flux character WebPs + `airport-night.webp`; Bebas Neue display use; dark neon/scanline/ticket-stub design; old screenshots/docs that described the AI set.

Details: [`docs/REZE_EDITION.md`](docs/REZE_EDITION.md) · [`docs/REZE_CHARACTER.md`](docs/REZE_CHARACTER.md) · [`assets/reze/README.md`](assets/reze/README.md) · [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) · [`docs/VISUAL_QA.md`](docs/VISUAL_QA.md) · [`docs/ANIMATION_AUDIT.md`](docs/ANIMATION_AUDIT.md)

## Run, test, deploy

```powershell
npm ci
npm run dev        # Vite dev; /reze/* is served by rezePublicDir
npm run build      # tsc --noEmit && vite build; copies public/ → dist/ and inlines the Boot still
npm run preview    # serve dist/
python -m unittest discover -s tests -v   # collector + data contracts
python scripts/prepare-reze-art.py         # re-derive public/reze from assets/reze/source
```

- Node 24 / npm; Python 3 with Pillow for the art build step (`scripts/prepare-reze-art.py`).
- Deploy: push to `main` → `.github/workflows/deploy.yml` (Python tests → `npm ci` → `npm run build` → GitHub Pages). `base: "./"` keeps the Pages sub-path working.
- Collector: `.github/workflows/collect.yml` runs `python -m collector` and `python -m collector.notify`.
- Boot inlining is done by `inlineRezeBootArt()` in `vite.config.ts` (replaces `<!--REZE_BOOT_INLINE-->` with the base64 WebP from `public/reze/characters/reze-boot.webp`); `rezePublicDir()` serves `/reze/*` in dev and copies `public/` on closeBundle.

## Honest boundaries

1. **Rights are not fully cleared.** The owner instructed personal, non-commercial use of the selected official + fan visuals. No licence was obtained from Shueisha/MAPPA/@kvwj9j/@winterrlark; credits and source links are shown. Commercial use or wider public distribution needs permission first.
2. **Photography is real, not anime.** BG-009 is a Pexels photo used as a pastel cloud plate; it is not an animated scene. All character/scene images are the owner's six selected artworks, not newly drawn.
3. **AI was not used for V2 art.** The previous AI set is retired; no new AI image generation was performed in this rebuild.
4. **History and Alerts are mapped onto existing surfaces**, not new features. Current data has no targets; the banner shows the real flat/no-target state.
5. **Visual QA** is measured in headless Chrome (DOM, overflow, screenshots, interactions); this model cannot view screenshots itself, so the owner's eyeball review remains the final visual gate.
6. **Image sizes:** hero 1000×1415 (204 KB WebP), smile 1200×1920 (116 KB), route 1240×1754 (206 KB), poster 1400×1980 (271 KB), clouds 1800×2686 (190 KB), grain 900×600 (99 KB), Boot inline 760×1075 (118 KB → base64 in HTML).

## Provenance

| Item | Source | Note |
| --- | --- | --- |
| Reze character | *Chainsaw Man* by Tatsuki Fujimoto | © Tatsuki Fujimoto / Shueisha; fan-only |
| Hero + Boot + waiting still | REZE-003 official post-release visual | © MAPPA / 劇場版『チェンソーマン レゼ篇』; [news](https://chainsawman.dog/news/251004_01/) |
| Film scene poster + up alert | REZE-302 official final poster | © MAPPA; [official site](https://chainsawman.dog/movie_reze/) |
| Close-up / Analytics / notes | REZE-103 by @kvwj9j | [X post](https://x.com/kvwj9j/status/2092819149642956854) |
| Pose / Routes / empty states | REZE-205 by @winterrlark | [X post](https://x.com/winterrlark/status/2069185861518770201) |
| Sky plate | BG-009 by wal_ 172619 | [Pexels](https://www.pexels.com/photo/vibrant-sunset-clouds-in-a-colorful-sky-37093638/) · Pexels License |
| Film grain | FX-002 | FLIGHTLY original (Pillow-drawn, non-AI) |
| Fonts | Cormorant Garamond, Manrope, Inter, IBM Plex Mono, Noto Sans SC | Original open licences (OFL / Apache-2.0 as published) |
| Map / airports | Natural Earth · OurAirports | Public domain |
| Fares | Stored collector output in `data/` (source: 飞猪 FlyAI) | Observed, not bookable |

# FLIGHTLY × REZE

> **A GIRL, A FLIGHT, A DESTINATION.**
> 一个女孩，一段航程，一个目的地。

**FLIGHTLY** is a private night-flight fare journal and route atlas. **Reze (蕾塞)** from *Chainsaw Man* is its core character and Sky Navigator: she keeps watch over your routes while real scheduled scans record every observed fare. This is the **Reze Edition (Vol. 01)** — a complete dark anime/manga visual redesign of the previous AERO / AERIAL JOURNAL edition.

![FLIGHTLY × REZE — desktop overview](docs/screenshots/overview-reze-desktop.png)

> Fan-made, non-commercial. Reze (*Chainsaw Man*) © Tatsuki Fujimoto / Shueisha. No official artwork, logo, or unlicensed fan art is bundled. Character images are original AI-assisted fan illustrations; provenance, prompts and limitations are in [`assets/reze/README.md`](assets/reze/README.md) and [`docs/REZE_CHARACTER.md`](docs/REZE_CHARACTER.md).

---

## What it is (and is not)

- A personal **observed-fare atlas**: 5 tracked routes, stored observation history, a real route map, fare charts, targets, archive logs and local working-copy route management.
- A **dark cinematic anime/manga** interface: near-black ground, crimson / violet / cold-blue air, paper-white typography, Bebas display type, halftone dots, scan lines, film frames, boarding-pass paper, aviation dossiers and archive ticket stubs.
- **Not** a booking engine. Observed fares are not live bookable quotes. Every price, date, trend, range, target state and history row comes from `data/`; nothing is estimated, simulated, or back-filled.
- **Not** affiliated with or endorsed by the rights holders of *Chainsaw Man*. AERO is retired; no AERO/LILA string or asset remains in the shipped site.

At the time of this build the stored data is: **5 routes · 986 observations** (TYN→FOC 606; SJW→FOC 70; WUH→FOC 94; TYN→XMN 115; SJW→XMN 101) · **200 recent runs, 151 complete** · latest success **2027-01-02 21:01 CST** · source 飞猪 FlyAI. Latest observations: TYN→FOC CN¥534.00, SJW→FOC CN¥580.00, WUH→FOC CN¥446.00, TYN→XMN CN¥744.00, SJW→XMN CN¥875.00. **No target prices are set**, every latest change is **0.0%**, and `alerts.events` is empty. The UI states that honestly and reads these values live from `data/`.

## Routes & pages

| Route | Chapter | What is there |
| --- | --- | --- |
| `#/overview` | 01 Live Atlas | `RezeHero` masthead + real boarding pass, dark live atlas, route rows, real price comparison |
| `#/routes` | 02 Route Studio | Import / export / add routes, edit targets, enable-pause-delete, local working copy, three-step publish notes |
| `#/routes/<routeId>` | Route dossier | Route hero, real price card, price chart, History chapter, observation + collection archives |
| `#/analytics` | 03 Price Intelligence | Route chips, Reze reading card, price chart, real **PriceAlertBanner**, comparison chart, History chapter with archive logs |
| Boot (static) | Reel 01 | First-byte film title card with Reze loading frame, file ledger, scan band, trail; no fake % |
| Error / 404 / empty | — | Reze loading/empty frames, real error detail, retry, route-not-found copy, real empty states |

There is no separate History page or Alerts center in the product. History is the existing `ObservationLog` + `ActivityLog`, now presented as chapter 04 "History, kept like ticket stubs."; Price Alert is the new real-data `PriceAlertBanner` on Price Intelligence (target ≤ / real change down/up / flat / waiting). See [`docs/REZE_EDITION.md`](docs/REZE_EDITION.md) for the full mapping.

## Design direction — FLIGHTLY × REZE

- **Genre:** 95 % pure anime/manga · *Chainsaw Man* night-film atmosphere (grain, danger, tenderness) + *Jujutsu Kaisen* urban violet/blue light. No pastel "travel diary" left.
- **Palette:** night `#05060B` / `#07080D`, panels `#11131C`, paper ink `#F4F1EA`, crimson `#E23A4E`, violet `#8B5CF6`, cold blue `#5BC8F5`, amber `#F2C14E`, warm peach `#FF8A9A`; down/up `#4FD1A0` / `#FF6B6B`.
- **Character:** Reze in six states — hero key visual, route archive, fare reading, price alert, boot/offline, empty. Purple bun, choker, white collared shirt / black ribbon, green eyes where rendered. One Flux generation family, same frame, crop, LUT and UI overlays; see [`docs/REZE_CHARACTER.md`](docs/REZE_CHARACTER.md).
- **Typography:** Bebas Neue (Latin display, route codes, chapter indexes), Noto Sans SC 700 fallback for Chinese display, Manrope (labelled UI), Inter (body), IBM Plex Mono (codes, timestamps, data).
- **Signature devices:** the single ivory **boarding pass** in the hero carrying real route data; giant Bebas `FLIGHTLY` → `× REZE`; vertical Japanese; "BOMB GIRL / SKY NAVIGATOR"; reel counters / 24 FPS / REC; halftone + grain; crimson→violet rules; cut-corner dark panels; outlined "REZE" behind the key visual; comic "!!" alert bubble; night docket CityStamps.
- **Motion:** film-title rise, art clip-wipe, scan-line crawl, animated trail, map route activation (preserved), dossier slide-in, chart clip reveal, real price roll, alert entrance; all finite and `prefers-reduced-motion` safe.

### Screenshots

| | |
| --- | --- |
| [Overview (desktop)](docs/screenshots/overview-reze-desktop.png) | [Overview full page](docs/screenshots/overview-reze-full.png) |
| [Overview (mobile)](docs/screenshots/overview-reze-mobile.png) | [Boot stage](docs/screenshots/boot-reze-desktop.png) |
| [Routes desktop](docs/screenshots/routes-reze-desktop.png) | [Routes mobile](docs/screenshots/routes-reze-mobile.png) |
| [Analytics desktop](docs/screenshots/analytics-reze-desktop.png) | [Price Alert + Reze](docs/screenshots/analytics-reze-alert.png) |
| [History archive](docs/screenshots/analytics-reze-history.png) | [Analytics mobile](docs/screenshots/analytics-reze-mobile.png) |
| [Route detail desktop](docs/screenshots/detail-reze-desktop.png) | [Route detail mobile](docs/screenshots/detail-reze-mobile.png) |
| [Boot mobile](docs/screenshots/boot-reze-mobile.png) | [Offline error state](docs/screenshots/error-reze-desktop.png) |
| [Reze character sheet](docs/screenshots/reze-character-sheet.png) | |

## What changed in this edition

**New**
- Reze key visual, hero boarding pass, Reze Assistant state card, real `PriceAlertBanner`.
- Complete dark token system, night/film/halftone CSS utilities, new page transitions and Boot stage.
- Chapter headers, cut-corner tickets/panels, dark map and charts, ticket-stub history archive, dark 404/error.
- `src/lib/rezeArt.ts` asset registry; AI/fan-art provenance + prompts + build script.
- New screenshots and documentation.

**Preserved**
- All data (`data/`), collectors (`collector/`), config (`config/`), tests (`tests/`), workflows (`.github/workflows/`), hash routes, map interaction, chart math, route draft/import/export, targets, settings, refresh, feed/update notices, 90 s polling on visible, language switching, reduced-motion override.
- All real-data logic and honest-empty behaviour. No fake prices/trends/features.

**Retired**
- `JournalHero`, `AeroAssistant`, `public/anime/**`, `assets/aero/**`, AERO art scripts, old AERO docs and old AERO screenshots. Old i18n keys were migrated to REZE (read copy de-duplicated).

Details: [`docs/REZE_EDITION.md`](docs/REZE_EDITION.md) · [`docs/REZE_CHARACTER.md`](docs/REZE_CHARACTER.md) · [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) · [`docs/MOTION_SYSTEM.md`](docs/MOTION_SYSTEM.md) · [`docs/VISUAL_QA.md`](docs/VISUAL_QA.md) · [`docs/ANIMATION_AUDIT.md`](docs/ANIMATION_AUDIT.md)

## Run, test, deploy

```powershell
npm ci
npm run dev        # Vite dev; /reze/* is served by rezePublicDir
npm run build      # tsc --noEmit && vite build; copies public/ → dist/ and inlines Reze into Boot
npm run preview    # serve dist/
python -m unittest discover -s tests -v   # 51 tests (collector + data contracts)
python scripts/prepare-reze-art.py         # re-derive public/reze from assets/reze/source
```

- Node 24 / npm; Python 3 with Pillow for the art build step (`scripts/prepare-reze-art.py`).
- Deploy: push to `main` → `.github/workflows/deploy.yml` (Python tests → `npm ci` → `npm run build` → GitHub Pages). `base: "./"` keeps the Pages sub-path working.
- Collector: `.github/workflows/collect.yml` runs `python -m collector` and `python -m collector.notify`; local runs use `python -m collector` (see `collector/` and old README notes removed in this rewrite — workflows are the source of truth for schedules).
- Boot inlining is done by `inlineRezeBootArt()` in `vite.config.ts` (replaces `<!--REZE_BOOT_INLINE-->` with the base64 WebP); `rezePublicDir()` serves `/reze/*` in dev and copies `public/` on closeBundle.

## Honest boundaries

1. **AI character fidelity is approximate.** No LoRA/reference-conditioning; expressions and outfits vary somewhat between states; the alert/loading stills read more composed than "playful"; the hero was mirrored. See `REZE_CHARACTER.md` §3 for a per-state read and follow-ups.
2. **History and Alerts are mapped onto existing surfaces**, not new features. Current data has no targets and no alert events; the banner shows the real flat/no-target state.
3. **Visual review automation.** Layout, responsive widths, overflow, reduced motion, Boot, error states and interactions were checked in headless Chrome with real DOM measurements and screenshots; the free vision model used for art selection ran out of quota for UI screenshot critique. Human eyeball pass on screenshots is recommended before wide release.
4. **Image size.** WebP sources are 1024×576 (~15–21 KB each); upscaled on very large screens under grain/scanline treatment.
5. **No official art or logos.** If official promotional assets are ever needed, get a licence first. Do not add unlicensed art to `assets/reze/`.

## Provenance

| Item | Source | Note |
| --- | --- | --- |
| Reze character | *Chainsaw Man* by Tatsuki Fujimoto | © Tatsuki Fujimoto / Shueisha; fan-only |
| Shipped character art | Pollinations Flux generations, seeds/prompts in `assets/reze/prompts.json` | Original AI-assisted fan illustrations; project-owned outputs subject to the rights above |
| Alternate hero study | Animagine XL 4.0 experiment (`assets/reze/source/alternate-hero-animagine-xl-4.png`) | Not shipped |
| Fonts | `@fontsource/bebas-neue`, `manrope`, `inter`, `ibm-plex-mono`, `noto-sans-sc` | Original open licences (OFL / Apache-2.0 as published) |
| Map / airports | Natural Earth · OurAirports | Public domain |
| Fares | Stored collector output in `data/` (source: 飞猪 FlyAI) | Observed, not bookable |

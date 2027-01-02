# REZE — character & art-direction brief

> **FLIGHTLY × REZE — A GIRL, A FLIGHT, A DESTINATION.**
> This edition replaces the retired AERO mascot with **Reze (蕾塞)** from *Chainsaw Man*.
> Fan-made, non-commercial, original AI-assisted illustrations; no official artwork or logo is bundled.

## 1. Who Reze is in this edition

Reze is the girl at the night airport who watches the departure board like a film reel. She is gentle and teasing on the surface, with a quiet, dangerous edge underneath — the "Bomb Girl" of *Chainsaw Man*, now acting as FLIGHTLY's **Sky Navigator**. She is not a new character and is not a generic purple-haired stand-in: her published visual cues drive every asset.

The brand framing line stays the same everywhere:

> **A GIRL, A FLIGHT, A DESTINATION.**
> 一个女孩，一段航程，一个目的地。

| Element | Direction |
| --- | --- |
| Character | Reze (蕾塞) — *Chainsaw Man* © Tatsuki Fujimoto / Shueisha |
| Role | Night-flight guide / sky navigator for FLIGHTLY's personal fare journal |
| Age read | Young woman / late-teen-to-young-adult; not childlike, not a mature "onee-san" |
| Core cues | Purple hair in a low/single bun, green eyes (where visible), black choker (with pull-ring motif), white sleeveless collared shirt + black ribbon, black shorts, black thighhighs |
| Temperament | Gentle, playful, teasing, quietly dangerous; focused and precise around fares; never invented or exaggerated |
| Visual genre | 95% pure anime / manga · dark *Chainsaw Man* film atmosphere with *Jujutsu Kaisen* night-city violet/blue light |
| Motifs | Film frames & reel counters, English subtitles, boarding passes, aviation dossiers, halftone dots, scan lines, crimson "BOMB GIRL" tape, vertical Japanese, IR/radar marks |
| Not allowed | AERO / LILA / any original mascot; official logos, manga panels, anime screenshots, wiki art, or unlicensed fan art; "hotel/clean pastel travel diary" styling; fake data or fake AI chat features |

## 2. Palette & typography

Tokens live in `tailwind.config.js`; legacy names (`ink`, `coral`, `teal`, `paper`, …) were remapped to dark semantics so the data components keep working.

| Role | Hex | Where |
| --- | --- | --- |
| Night / canvas | `#05060B` / `#07080D` | page wells, header, footer |
| Panel | `#11131C` / `#181B28` | cards, drawers, archive papers |
| Paper ink (text) | `#F4F1EA` | primary text on dark |
| Crimson | `#E23A4E` (brighter map route `#FF6B7A`) | CTA, active state, chapter bars, Reze |
| Violet | `#8B5CF6` | night air, secondary accent, gradient stop |
| Cold blue | `#5BC8F5` | monitoring dots, map lines, live data |
| Amber | `#F2C14E` | targets, low-fare highlights, alerts |
| Warm peach | `#FF8A9A` | soft accent / hover |
| Down / Up | `#4FD1A0` / `#FF6B6B` | observed fare movement (always paired with arrow + wording) |
| Boarding-pass paper | `#F4F1EA` with `#0B0C12` ink | the single high-contrast real-data strip in the hero |

**Type.** `Bebas Neue` (new, OFL) for Latin display: FLIGHTLY, × REZE, route codes, chapter indexes, ticket values. `Noto Sans SC 700` falls back for Chinese display headlines through the same `font-hero` stack. `Manrope` remains the labelled UI/body display face, `Inter` body sans, `IBM Plex Mono` for codes, labels, timestamps and data. Bebas is not used for dense Chinese body copy. The static Boot stage embeds a small `BootBebas` `@font-face` pointing at `public/reze/fonts/bebas-neue.woff2`.

## 3. The six shipped states

All six are separate Flux generations from the same prompt family, processed by `scripts/prepare-reze-art.py`. They are *art-directed* for consistency (same 1024×576 frame, crop, LUT, overlays), not derived from one master image. See `assets/reze/prompts.json` for the exact prompts and seeds.

| State | Delivery file | Prompt intent | Where it appears | Honest read |
| --- | --- | --- | --- | --- |
| **Hero / Welcome** | `characters/reze-main.webp` | Reze on an airport observation deck at night, jet taking off, playful/dangerous gaze, negative space on the left | Homepage hero desktop bleed + mobile card | Purple hair bun, white ruffled blouse, black bow tie, choker, night rooftop/city; strong poster silhouette. Model put her on the left, so the build mirrors the frame. |
| **Routes / Searching** | `characters/reze-routes.webp` | Dark departure hall, boarding pass + dossier, focused | Route Studio header, Route Detail header + mobile card | White blouse, choker, serious side glance, blurred windowed hall; dossier prop is not clearly legible. |
| **Analytics / Analyzing** | `characters/reze-analytics.webp` | Dark operations room, glowing charts/radar, chin on hand | Price Intelligence header, Reze Assistant card | Purple hair, white sleeveless top, choker, dark blurred city/room, direct gaze. Chart props read as ambient glow rather than literal screens. |
| **Alert** | `characters/reze-alert.webp` | Close-up, happy/surprised wink, phone notification | `PriceAlertBanner` (target hit / down / up / flat / waiting) | Purple hair, white blouse, black bow/tie, choker, direct gaze. **Expression is more composed/serious than the playful prompt**; the "!!" comic bubble and hazard tape carry the alert energy in the UI. |
| **Loading / Waiting** | `characters/reze-loading.webp` | At the gate, leaning by glass, looking back over the shoulder, gentle teasing smile | Static Boot stage (inlined data URI), Error / Offline screen | Purple hair bun, choker, white blouse with black collar, big windows. Expression reads calm/serious, not a full smile. |
| **Empty** | `characters/reze-empty.webp` | Sitting alone on airport waiting chairs, looking out at runway lights, melancholic, negative space | Overview map empty, Route Studio empty, Price Intelligence empty, chart empty | Purple hair with bow, black top/choker, seated in a dim windowed room. Outfit is darker than the hero; reads as a quiet night waiting room more than a bright terminal. |

Spare plate: `backgrounds/airport-night.webp` — empty dark hall / large windows, available through `rezeArt("airportNight")` but not placed in a page in this edition.

### Selection notes (what was checked)

- Candidate generations were reviewed by a vision-language model / image captioner before selection. Early outputs (not shipped) were rejected for looking like a different character, holding a gun, a crowd background, or a strong green/neon palette that broke the night direction. The `-v2` routes / analytics / alert / empty prompts were written after those checks to push the white collared shirt, green eyes and airport context.
- The hero prompt (seed 882211) was captioned as an **anime-style** scene: purple-haired woman in a white blouse with a black bow, rooftop/city night, looking over her shoulder; selected over a more accurate but neon-futuristic Animagine experiment because it matched the white-shirt prompt family used by the other states. The Animagine image remains as `alternate-hero-animagine-xl-4.png` (not shipped).
- **This is still AI fan art, not canonical character design.** For a public commercial launch, an art director should review expressions, eye colour, outfit accuracy and any "young girl" reading, ideally with a hand-drawn master or a licensed reference pipeline. Reze's rights remain with the rights holders.

## 4. Usage rules

1. **One Reze, with a job.** She appears in the hero, page headers, route dossier, Reze Assistant, price alert, Boot, error and empty states. She never sits on top of axes, prices, dates or the map's interactable labels.
2. **Real data over illustration.** The hero's paper boarding pass and the alert banner are HTML data driven by `data/*`; text inside illustrations is never used as a data source. Alt text names Reze and describes the scene; decorative duplicate art has empty alt.
3. **No official material.** Do not replace these files with official scans, screenshots, anime stills or unlicensed fan works. Put any new source under `assets/reze/source/` with its prompt/seed/licence recorded in `prompts.json` first.
4. **No sexualised or child-coded depictions.** The brief calls for a young adult, clothed, composed Reze. Prompts asked for a white sleeveless collared shirt and black shorts, with "child, loli, chibi, cleavage, revealing clothes, nsfw" excluded in the Animagine negative prompt. Review any replacement under the same bar.
5. **Credit & disclaimer.** The footer, `README.md`, `assets/reze/README.md` and this document carry the fan-made / non-commercial / © Tatsuki Fujimoto / Shueisha / AI-assisted note. Keep them in sync.
6. **Don't rely on AI for canon.** "Original AI-assisted fan illustration — not official artwork" is visible in the hero and on the Boot stage.

## 5. Alt-text / copy inventory

- `Reze at the night airport, an original fan illustration` — hero mobile image.
- `Reze holding a flight dossier and boarding pass` — Route Studio / Route Detail art.
- `Reze studying a glowing fare chart` — Price Intelligence header.
- `Reze reacting to a fare alert, an original fan illustration` — Price Alert banner.
- `Reze waiting at the night airport, an original fan illustration` — Error screen.
- `Reze, the FLIGHTLY sky navigator` — Reze Assistant card.
- Hero copy: "Fares kept like film frames. Reze watches your routes while real scheduled scans record every observed price in this night-flight atlas. No forecasts, no invented prices, no booking." / 中文对应「票价像胶片一样被逐格记录。蕾塞替你看守航线，真实定时扫描把每一次观测留在夜色里的图集。没有预测，没有虚构票价，也不提供订票。」
- Footer: "Fan-made, non-commercial. Reze (Chainsaw Man) © Tatsuki Fujimoto / Shueisha. AI-assisted fan illustrations; no official artwork or logo is bundled."

## 6. Source & licence summary

| Item | Source | Licence / status |
| --- | --- | --- |
| Reze character | *Chainsaw Man* by Tatsuki Fujimoto | © Tatsuki Fujimoto / Shueisha; fan use only, not affiliated |
| Character images | Pollinations Flux generations, seeds/prompts in `assets/reze/prompts.json` | Original AI-assisted fan illustrations; project-owned outputs, subject to the rights above |
| Alternate hero | Animagine XL 4.0 experiment | Same fan-use note; not shipped |
| Bebas Neue | `@fontsource/bebas-neue` 5.3.1 | SIL Open Font License 1.1 |
| Manrope / Inter / IBM Plex Mono / Noto Sans SC | `@fontsource/*` | Original open licences (OFL / Apache-2.0 as published by Fontsource) |
| Map data | Natural Earth | Public domain |
| Airport catalogue | OurAirports | Public domain |

Full provenance: [`assets/reze/README.md`](../assets/reze/README.md) and [`assets/reze/prompts.json`](../assets/reze/prompts.json).

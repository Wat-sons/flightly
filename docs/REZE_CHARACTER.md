# REZE — character, selected art & rights (V2)

> **FLIGHTLY × REZE — REZE NIGHT FLIGHT / Reze Edition (Vol. 01, V2)**
> The 2027-01-03 rebuild replaces the retired Round 01 AI-assisted character set with the six assets the owner selected in Round 02.
> Fan-made, personal, non-commercial. Not affiliated with or endorsed by the rights holders.

## 1. Who Reze is here

Reze (蕾塞) from *Chainsaw Man* is the girl at the gate of a summer night flight: a soft, bright, slightly dangerous presence who keeps the fare journal company. The V2 look is **a film programme left on warm paper at dusk** — sea air, red flowers, a white shirt, a black choker and a quiet smile — rather than the previous dark, neon, hyper-real “night film” treatment.

The owner rejected the Round 01 Pollinations/Flux portraits as *too mature, generic and not pretty enough*. V2 therefore follows the selected assets’ mood:

- **bright, clear, young, pretty**; Reze is the main visual, never a darkened cut-out background;
- **sunset paper + deep twilight indigo + rose coral + lavender + sky blue + warm gold**;
- **film stills and a summer film programme**, not scanlines, neon glows, warped grids or repeated ticket stubs;
- real observed data stays honest; the design never fabricates prices, history, alerts or forecasts.

## 2. Selected assets (Round 02 → V2)

| Round 02 ID | User-selected role | V2 use | Creator / rights | Source |
| --- | --- | --- | --- | --- |
| **REZE-003** | 首页主视觉 | Homepage hero still, Boot stage, “waiting” state in Price Alert | Official post-release visual, © MAPPA / 劇場版『チェンソーマン レゼ篇』; Reze © Tatsuki Fujimoto / Shueisha | [News 2025-10-04](https://chainsawman.dog/news/251004_01/) |
| **REZE-103** | 角色近景 | Analytics opener, fare reading note, target/down states in Price Alert | Fan illustration by **@kvwj9j**; © @kvwj9j + character rights | [X post](https://x.com/kvwj9j/status/2092819149642956854) |
| **REZE-205** | 动态姿势 | Route Studio opener, empty states, flat alert, Reze's archive note | Fan illustration by **@winterrlark**; © @winterrlark + character rights | [X post](https://x.com/winterrlark/status/2069185861518770201) |
| **REZE-302** | 电影场景 | Route Detail “film scene” poster, fare-up alert | Official final poster, © MAPPA / 劇場版『チェンソーマン レゼ篇』; Reze © Tatsuki Fujimoto / Shueisha | [Official film site](https://chainsawman.dog/movie_reze/) |
| **BG-009** | 机场/场景背景 | Pastel sunset clouds: hero sky, footer, Route Detail wash, error screen | Photo by **wal_ 172619**, Pexels License | [Pexels](https://www.pexels.com/photo/vibrant-sunset-clouds-in-a-colorful-sky-37093638/) |
| **FX-002** | 纹理/票据/动效 | Film grain + scratches, low-opacity overlay and dark-island texture | FLIGHTLY original (Pillow-drawn; non-AI) | `assets/reze/source/fx-002-film-grain.png` |

Full-resolution originals and the non-destructive build script live in [`assets/reze/`](../assets/reze/README.md). Colours, credits and links are also in the footer.

### Why the Round 01 set is gone

The old six Flux images (`reze-main`, `reze-routes`, `reze-analytics`, `reze-alert`, `reze-loading`, `reze-empty`) and `airport-night.webp` have been removed from `public/reze/`. They were dark, realistic and adult-coded; the prompts produced a generic purple-haired woman rather than Reze. **No AI-generated images are used in V2.** Git history keeps the retired files and prompts for audit.

## 3. Character consistency cues

From the official character page and the chosen official visuals:

- violet / purple hair, usually with a side bun or soft bangs;
- clear green eyes; gentle, confident or teasing expression — not cold or mature;
- black choker (and her grenade pull-ring motif), white collared shirt, black ribbon / tie;
- the Bomb Girl duality: a soft summer girl by the sea / in a café; a quiet dangerous edge only as a small accent, never gore or shock imagery.

The selected fan art is credited and shown **whole**: `reze-smile.webp` keeps its 5:8 frame, `reze-route.webp` and `reze-sea.webp` keep 5:7. No artist text or watermark is removed or painted over.

## 4. Rights status — honest record

- **Owner’s instruction (2027-01-03):** “问题不大，我不是商业使用，只是个人使用。因此是可以的” — the owner chose to use the six selected assets for this personal, non-commercial fan project and accepts that basis.
- **No separate permission has been obtained** from Shueisha, MAPPA, @kvwj9j or @winterrlark. Credit and source links are shown; no endorsement is implied.
- Non-commercial fan use is **not** a public-redistribution licence. If FLIGHTLY becomes commercial, is redistributed, or its public scope grows, permission from the rights holders/artists must be obtained first.
- Pexels photo BG-009 follows the Pexels License (attribution recommended; do not resell unmodified). FX-002 is project-original.
- The full Round 02 selection and licensing audit stay in `.local-research/reze-asset-board/SELECTION.md` (local research; ignored by git, not deployed).

## 5. Art direction at a glance

| Element | V2 direction |
| --- | --- |
| Concept | *REZE NIGHT FLIGHT* — a summer film programme on warm paper, leaving into a deep-indigo cinema night for the charts |
| Display type | **Cormorant Garamond** (Latin serif) + Songti/Noto Serif fallback for Chinese; **Manrope/Inter + Noto Sans SC** for UI; **IBM Plex Mono** for data |
| Base | Warm paper `#F4EFE5` / panel `#FFFDF8`, with BG-009 cloud plates and FX-002 grain at low opacity |
| Twilight | Deep indigo `#15172B` used only for the hero fare strip, chart islands, dossier drawer and footer |
| Accents | Rose coral `#CC4F5C`, peach `#F09A86`, lavender `#6C59A6`, sky `#327BA8`, gold `#B8863B` |
| Motifs | Film frames with cream borders; italic serif captions; tiny mono chapter labels; rose archive seals; one compact departure strip. No scanline wallpaper, neon glow, halftone sheet or giant ticket |
| Image rules | Bright, un-darkened film stills; hero/poster in original 5:7; real data never hidden behind decoration |

For the complete change list see [`REZE_EDITION.md`](REZE_EDITION.md); for image provenance see [`assets/reze/README.md`](../assets/reze/README.md).

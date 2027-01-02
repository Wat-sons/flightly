# FLIGHTLY × REZE — source art & provenance

This folder is the auditable trail for every Reze image that ships with the site.

- **Character:** Reze (蕾塞) from *Chainsaw Man* — © Tatsuki Fujimoto / Shueisha.
- **Status:** fan-made, non-commercial, original AI-assisted illustrations. The project is a personal fare-observing atlas and is not affiliated with or endorsed by the rights holders.
- **No official artwork, manga panels, anime screenshots, logos, or third-party reference images were supplied to any model.** The only references used were written descriptions of Reze's published design (purple hair in a bun, green eyes, black choker with a ring, white sleeveless collared shirt with black ribbon, black shorts).
- **AI disclosure:** all shipped character art was generated with the Pollinations image endpoint using `model=flux` on 2 January 2027 (Asia/Shanghai). An Animagine XL 4.0 experiment is kept as an alternate study only. Prompts, seeds and processing are recorded in [`prompts.json`](prompts.json).

## Files

```
assets/reze/
├── README.md
├── prompts.json
└── source/
    ├── reze-main-pollinations.jpg              # hero key visual (seed 882211)
    ├── reze-routes-pollinations.jpg            # route archive (seed 71111)
    ├── reze-analytics-pollinations.jpg         # fare reading (seed 71112)
    ├── reze-alert-pollinations.jpg             # price alert (seed 71113)
    ├── reze-loading-pollinations.jpg           # Boot / offline (seed 61026)
    ├── reze-empty-pollinations.jpg             # empty states (seed 71114)
    ├── airport-night-pollinations.jpg          # spare background plate (seed 61028)
    └── alternate-hero-animagine-xl-4.png       # alternate study, NOT shipped
```

`source/` holds the unedited 1024×576 JPEGs (and the 1344×768 Animagine alternate). `scripts/prepare-reze-art.py` derives `public/reze/` from them.

## What the build step does

1. **Trim the generation-service corner mark.** The endpoint can still place a small mark at the bottom-right even with `nologo=true`; the bottom 44 px are cropped and the frame is resampled back to 1024×576. No third-party mark is intentionally shown in the UI.
2. **Mirror the hero** so Reze sits on the right and the copy has a clear left column.
3. **One night grade / LUT** — brightness 0.97, contrast 1.06, colour 0.94, then a 20 % violet-to-crimson gradient wash. This pulls the generator's teal/green casts into the FLIGHTLY × REZE palette (ink `#F4F1EA`, night `#05060B`, crimson `#E23A4E`, violet `#8B5CF6`, cold blue `#5BC8F5`, amber `#F2C14E`).
4. **WebP** export at quality 86 (method 6).
5. **Contact sheet** → `docs/screenshots/reze-character-sheet.png`.
6. Copies **Bebas Neue** (`OFL-1.1`) from `node_modules/@fontsource/bebas-neue` to `public/reze/fonts/` for the static Boot title.

Run:

```powershell
python scripts/prepare-reze-art.py
```

## Where each image is used

| Delivery file | Source | Size | Used in |
| --- | --- | --- | --- |
| `public/reze/characters/reze-main.webp` | Pollinations Flux, seed 882211, mirrored | 1024×576 · ~21 KB | Homepage hero (`RezeHero`, desktop bleed + mobile card) |
| `public/reze/characters/reze-routes.webp` | Pollinations Flux, seed 71111 | 1024×576 · ~16 KB | Route Studio header (`PageHeader`), Route Detail header & mobile card |
| `public/reze/characters/reze-analytics.webp` | Pollinations Flux, seed 71112 | 1024×576 · ~15 KB | Price Intelligence header, `RezeAssistant state="analyzing"` |
| `public/reze/characters/reze-alert.webp` | Pollinations Flux, seed 71113 | 1024×576 · ~18 KB | `PriceAlertBanner` (real target / change / flat states) |
| `public/reze/characters/reze-loading.webp` | Pollinations Flux, seed 61026 | 1024×576 · ~18 KB | Static Boot stage (inlined as a WebP data URI), `ErrorScreen` |
| `public/reze/characters/reze-empty.webp` | Pollinations Flux, seed 71114 | 1024×576 · ~18 KB | Overview map empty state, Route Studio empty state, Price Intelligence empty state, chart empty state |
| `public/reze/backgrounds/airport-night.webp` | Pollinations Flux, seed 61028 | 1024×576 · ~24 KB | Reserved background plate (`rezeArt("airportNight")`); not placed in a page in this edition |
| `public/reze/fonts/bebas-neue.woff2` | `@fontsource/bebas-neue` | 13 KB | Static Boot `.boot-title` |

`src/lib/rezeArt.ts` is the single lookup table; components do not hard-code `/reze/...` paths. Boot inlining happens at build time in `vite.config.ts` (`inlineRezeBootArt`), replacing `<!--REZE_BOOT_INLINE-->`.

## Known limitations (read before reusing)

- **Fidelity is approximate.** Without a character LoRA or a reference-conditioning pipeline, the model renders *Reze-inspired* art. Purple hair/bun, choker, white collared shirt and black ribbon appear across states, but eye colour, hair detail, exact outfit, age read and expression vary. The **alert** still is more serious than the "surprised / playful" prompt asked for, and the **empty** frame reads as a quiet indoor/window scene rather than an unmistakable airport waiting area.
- **The hero** was mirrored in processing (the model put Reze on the left despite the prompt).
- **Style consistency is art-directed, not model-identical.** All six states share the same prompt family, model family, 3:2 frame, crop, grade and UI overlays; they are still separate generations, not a single master image.
- **AI images are not canonical references.** Don't present them as official art, merchandise, or canon character sheets. Reze's rights remain with Tatsuki Fujimoto / Shueisha.
- **No user reference images** were used in generation. Do not add fetched fan art or official scans to this folder without a recorded licence.
- Native images are 1024×576; the hero is upscaled by the browser for large screens (object-fit: cover, dark overlays and film grain further hide softness). `reze-loading` is ~18 KB, so the inline Boot payload stays small.

See `docs/REZE_CHARACTER.md` for the character/design brief and `docs/REZE_EDITION.md` for page-by-page art direction.

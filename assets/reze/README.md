# Reze art sources — FLIGHTLY × REZE / REZE NIGHT FLIGHT (V2)

This folder holds the **six assets the site owner selected in Round 02** (2027-01-02), plus the tiny build script inputs that derive the web files in `public/reze/`.

> **No AI-generated art is used in V2.** The user rejected the Round 01 Pollinations/Flux illustrations; those files are retired from production (they remain reachable in git history only). V2 uses the selected official visuals, credited fan illustrations, a Pexels photograph and one self-drawn film-grain texture.

## Selected assets

| Round 02 ID | Role in V2 | Source | Creator / rights | Production file(s) |
| --- | --- | --- | --- | --- |
| **REZE-003** | Hero key visual; Boot stage; waiting state for price alerts | [Official post-release visual news](https://chainsawman.dog/news/251004_01/) · image: `https://chainsawman.dog/newsimages/2025/10/251004_01_01.jpg` | © MAPPA / 劇場版『チェンソーマン レゼ篇』; Reze © Tatsuki Fujimoto / Shueisha | `characters/reze-sea.webp` (1000×1415), `characters/reze-boot.webp` (760×1075, inline in Boot) |
| **REZE-103** | Close-up / fare reading; Price Alert (target or drop); Reze's note | Fan illustration by **@kvwj9j** · [original X post](https://x.com/kvwj9j/status/2092819149642956854) | © @kvwj9j; Reze © Tatsuki Fujimoto / Shueisha | `characters/reze-smile.webp` (1200×1920) |
| **REZE-205** | Route Studio opener; empty states; flat/holding alert; Reze's note in searching state | Fan illustration by **@winterrlark** · [original X post](https://x.com/winterrlark/status/2069185861518770201) | © @winterrlark; Reze © Tatsuki Fujimoto / Shueisha | `characters/reze-route.webp` (1240×1754) |
| **REZE-302** | Film scene / Route Detail official poster; fare-up alert | [Official film site](https://chainsawman.dog/movie_reze/) · image: `https://chainsawman.dog/movie_reze/assets/img/top/kv_visual5.jpg` | © MAPPA / 劇場版『チェンソーマン レゼ篇』; Reze © Tatsuki Fujimoto / Shueisha | `characters/reze-poster.webp` (1400×1980) |
| **BG-009** | Pastel sunset cloud plate: hero sky, footer, route detail wash, error screen | Photo by **wal_ 172619** on [Pexels](https://www.pexels.com/photo/vibrant-sunset-clouds-in-a-colorful-sky-37093638/) · CDN: `https://images.pexels.com/photos/37093638/pexels-photo-37093638.jpeg` | © wal_ 172619 · Pexels License | `backgrounds/reze-clouds.webp` (1800×2686) |
| **FX-002** | Film grain + scratches, used as a soft overlay; not a colour grade | Self-drawn for FLIGHTLY (non-AI, Pillow-generated) — original design | FLIGHTLY project (original) | `effects/film-grain.webp` (900×600) |

Raw originals are kept in [`assets/reze/source/`](source/). The web files are produced by [`scripts/prepare-reze-art.py`](../../scripts/prepare-reze-art.py).

## Rights & use (read this before reusing)

- The owner chose these assets for **FLIGHTLY × REZE — a personal, non-commercial fan project**. On 2027-01-03 the owner confirmed: “问题不大，我不是商业使用，只是个人使用。因此是可以的”.
- **No licence or permission has been obtained from Shueisha, MAPPA, @kvwj9j or @winterrlark.** The project credits each creator and links the original source. Nothing here implies endorsement.
- Non-commercial fan use is **not the same thing** as a public-redistribution licence. If the site becomes commercial, is redistributed, or its public scope grows, permission from the rights holders/artists must be obtained first.
- Do not remove the creators' text, credits or any watermark. Our pipeline only resizes and converts to WebP; it does not redraw, inpaint, recolour or erase anything from the artwork. Layouts crop only through responsive CSS, mostly with the images' original aspect ratios (5:7 / 5:8), so the art is shown whole.
- Official visuals are B-level reference under the source audit; fan illustrations are C-level; Pexels and self-drawn FX are A-level. Full per-candidate records remain in `.local-research/reze-asset-board/` (local research only; ignored by git, not deployed).
- © Tatsuki Fujimoto / Shueisha for Reze and *Chainsaw Man*. Official film visuals © MAPPA / 劇場版『チェンソーマン レゼ篇』. Fan illustrations © their respective artists.

## Processing policy

`prepare-reze-art.py`:
- reads only the six selected originals from `assets/reze/source/`;
- resizes where needed (hero is kept at 1000×1415; poster at 1400×1980; clouds at 1800×2686; Boot still at 760×1075; grain at 900×600) and encodes WebP;
- copies the Cormorant Garamond 600 woff2 for the static Boot stage;
- renders `docs/screenshots/reze-character-sheet.png` for the provenance record.

It does **not** run any image generation, LoRA, style transfer, watermark removal or recolouring.

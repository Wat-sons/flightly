# AERO key visual — source & provenance

`source/welcome-master.webp` (1344×768) is the single original key visual for
AERO, the FLIGHTLY sky navigator. It was generated on **2026-12-22** with
**FLUX.1-schnell** on a public Hugging Face Space (`evalstate/flux1-schnell`,
`infer` endpoint) from an original prompt written for this project.

The two images supplied by the user were used only as *composition and mood
direction*: a large airline wordmark on the left, a dark-haired young navigator
on the right, an airplane window / airport skyline / blue sky, and a warm
orange accent. No pixels, characters or logos from those references were
copied, traced or fed into generation.

## Vol. 02.1 — one master for every state (2026-12-24)

Feedback on Vol. 02: the Boot / loading illustration looked older than the
home-page character, and the two read as different art styles. The cause was
that Boot used a second, separately generated side-profile master
(`profile-master.webp`, retired). **All five runtime images now come from
`welcome-master.webp`** — the same face, the same apparent age (late teens /
early twenties, fresh and composed — not a mature “onee-san”, not a chibi
child), the same painterly style, hair, outfit, headphones and airport window.

The master prompt asked for:

- A refined, fresh anime illustration of an original young navigator in her
  early twenties — long flowing dark chestnut hair, white and navy aviation
  jacket with a gold wing pin, white over-ear headphones around her neck,
  seated by a large airplane window with an airport control tower, runway and a
  departing jet under a bright blue sky with cumulus clouds, holding a boarding
  pass.
- Soft painterly shading, delicate line art, clean modern airline travel
  magazine art; **no text, no logos, no watermark**, no existing anime IP, no
  chibi proportions, no over-sweet ribbons/hearts/blush.

`scripts/prepare-aero-art.py` crops, resizes and colour-grades that one master
into the five runtime images under `public/anime/aero/`:

| Runtime file | Crop (x1,y1)-(x2,y2) | Used for |
| --- | --- | --- |
| `welcome.webp` | full 1344×768 | Overview hero (AERO holding a boarding pass at the airport window) |
| `searching.webp` | (380,20)-(1020,660) | Route Studio header assistant |
| `analyzing.webp` | (420,90)-(1060,730) | Price Intelligence assistant |
| `waiting.webp` | (380,40)-(1020,680) | Boot stage and ATLAS OFFLINE error screen |
| `empty.webp` | (700,40)-(1340,680) | Empty map / route studio / analytics / price chart states |

Every state is the same character; only the crop, brightness and colour
slightly change. The earlier vector AERO studies remain in
`scripts/generate-aero-assets.mjs` for provenance, but the generator no longer
writes them; it now only regenerates city stamps, sky clouds and icons.

Character rules, palette and copy are in
[`docs/AERO_CHARACTER.md`](../../docs/AERO_CHARACTER.md) and
[`docs/AERIAL_JOURNAL_V2.md`](../../docs/AERIAL_JOURNAL_V2.md).

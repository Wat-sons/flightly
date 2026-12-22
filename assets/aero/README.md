# AERO key visuals — source & provenance

`source/welcome-master.webp` (1344×768) and `source/profile-master.webp`
(1344×768) are the two original mature key visuals for AERO, the FLIGHTLY sky
navigator. They were generated on **2026-12-22** with **FLUX.1-schnell** on a
public Hugging Face Space (`evalstate/flux1-schnell`, `infer` endpoint) from
original prompts written for this project.

The two images supplied by the user were used only as *composition and mood
direction*: a large airline wordmark on the left, an adult dark-haired
navigator on the right, an airplane window / airport skyline / blue sky, and a
warm orange accent. No pixels, characters or logos from those references were
copied, traced or fed into generation.

The master prompts asked for:

- A refined, mature anime illustration of an original navigator in her late
  twenties — long flowing dark chestnut hair, white and navy aviation jacket
  with a gold wing pin, white over-ear headphones around her neck, seated by a
  large airplane window with an airport control tower, runway and departing
  jet under a bright blue sky with cumulus clouds.
- A side-profile companion: calm, quiet, looking out toward the sunrise
  runway — used for Boot / waiting and the AERO character sheet.
- Cinematic soft daylight, painterly shading, delicate line art, clean modern
  airline travel magazine art; **no text, no logos, no watermark**, and no
  references to existing anime characters.

`scripts/prepare-aero-art.py` crops, resizes and colour-grades the masters into
the five runtime images under `public/anime/aero/`:

| Runtime file | Source | Crop | Used for |
| --- | --- | --- | --- |
| `welcome.webp` | `welcome-master.webp` | full 1344×768 | Overview hero (AERO holding a boarding pass at the airport window) |
| `searching.webp` | `welcome-master.webp` | (380,20)-(1020,660) | Route Studio header assistant |
| `analyzing.webp` | `welcome-master.webp` | (420,90)-(1060,730) | Price Intelligence assistant (AERO reading with boarding pass in hand) |
| `waiting.webp` | `profile-master.webp` | (300,0)-(1068,768) | Boot stage and ATLAS OFFLINE error screen |
| `empty.webp` | `welcome-master.webp` | (700,40)-(1340,680) | Empty map / route studio / analytics / price chart states |

The older vector AERO studies remain in `scripts/generate-aero-assets.mjs` for
provenance, but the generator no longer writes them; it now only regenerates
city stamps, sky clouds and icons.

Character rules, palette and copy are in
[`docs/AERO_CHARACTER.md`](../../docs/AERO_CHARACTER.md) and
[`docs/AERIAL_JOURNAL_V2.md`](../../docs/AERIAL_JOURNAL_V2.md).

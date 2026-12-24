"""Prepare the public AERO state images from ONE welcome key visual.

All five runtime images are cropped from the same welcome-master.webp
(1344x768), so the loading screen, the analyst cards, the empty states and the
hero show exactly the same character with the same age and painterly style.
(Vol. 02.1, 2026-12-24: the earlier separate side-profile master read as a
different, older character and has been retired.)

The master lives in assets/aero/source/ and was generated from an original
prompt with FLUX.1-schnell (public Hugging Face Space) on 2026-12-22. It was
never copied from the two reference images the user supplied; those were used
only as composition / mood direction (big airline wordmark, dark-haired young
navigator, airport window, blue sky, orange accent).

Run from the project root:

    python scripts/prepare-aero-art.py

Requires Pillow (bundled in the DSH Python runtime; maintainer-only tool, not
part of the runtime app).
"""

from pathlib import Path

from PIL import Image, ImageEnhance

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets" / "aero" / "source"
OUT = ROOT / "public" / "anime" / "aero"


def save(im, name, box=None, size=(640, 640), quality=90, bright=1.0, color=1.0):
    crop = im.crop(box) if box else im.copy()
    if crop.size != size:
        crop = crop.resize(size, Image.LANCZOS)
    if bright != 1.0:
        crop = ImageEnhance.Brightness(crop).enhance(bright)
    if color != 1.0:
        crop = ImageEnhance.Color(crop).enhance(color)
    OUT.mkdir(parents=True, exist_ok=True)
    crop.save(OUT / name, "WEBP", quality=quality, method=6)
    print(f"{name}: {crop.size[0]}x{crop.size[1]}, {(OUT / name).stat().st_size // 1024} KB")


def main():
    welcome = Image.open(SRC / "welcome-master.webp").convert("RGB")

    # Hero: the full wide key visual (AERO holding a boarding pass at the
    # airport window, control tower and departing jet outside).
    welcome.save(OUT / "welcome.webp", "WEBP", quality=91, method=6)
    print(f"welcome.webp: {welcome.size[0]}x{welcome.size[1]}, {(OUT / 'welcome.webp').stat().st_size // 1024} KB")

    # Every other state is a crop of that same master -> one face, one age,
    # one style. Only the framing, brightness and crop position change.
    # Route Studio - close, attentive portrait by the window.
    save(welcome, "searching.webp", (380, 20, 1020, 660), bright=1.02, color=0.96)
    # Price Intelligence - AERO holding the boarding pass and reading notes.
    save(welcome, "analyzing.webp", (420, 90, 1060, 730), bright=1.03, color=1.0)
    # Boot / Error - same hero character; no separate side-profile master.
    save(welcome, "waiting.webp", (380, 40, 1020, 680), bright=1.02, color=0.98)
    # Empty pages - the quiet window / sky side.
    save(welcome, "empty.webp", (700, 40, 1340, 680), bright=1.06, color=0.92)


if __name__ == "__main__":
    main()

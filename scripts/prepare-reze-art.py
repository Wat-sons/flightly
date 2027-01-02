#!/usr/bin/env python3
"""FLIGHTLY × REZE — character art build step.

Source illustrations live in assets/reze/source/ together with their prompts
and seeds (see prompts.json). This script produces the web-ready WebP files in
public/reze/. All character art is original, AI-assisted fan art of Reze
(Chainsaw Man); no official artwork is included.

Processing is intentionally light:
  * crop the bottom strip (removes generation-service corner marks)
  * mirror the hero so Reze sits on the right, leaving copy space on the left
  * a gentle night grade so every state shares one cinematic palette
  * WebP export (quality 86) for fast boot and mobile delivery
"""
from __future__ import annotations

import shutil
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageEnhance, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "assets" / "reze" / "source"
OUT = ROOT / "public" / "reze"
CHARACTERS = OUT / "characters"
BACKGROUNDS = OUT / "backgrounds"
FONTS = ROOT / "public" / "reze" / "fonts"


def night_overlay(size: tuple[int, int]) -> Image.Image:
    """Violet-to-crimson gradient that pulls teal/green model casts into the
    FLIGHTLY × REZE palette, like a film LUT."""
    width, height = size
    overlay = Image.new("RGB", size)
    top_left = (44, 26, 76)
    top_right = (12, 20, 40)
    bottom_left = (20, 10, 26)
    bottom_right = (54, 12, 24)
    pixels = overlay.load()
    for y in range(height):
        ty = y / max(1, height - 1)
        for x in range(width):
            tx = x / max(1, width - 1)
            r = (top_left[0] * (1 - tx) + top_right[0] * tx) * (1 - ty) + (
                bottom_left[0] * (1 - tx) + bottom_right[0] * tx
            ) * ty
            g = (top_left[1] * (1 - tx) + top_right[1] * tx) * (1 - ty) + (
                bottom_left[1] * (1 - tx) + bottom_right[1] * tx
            ) * ty
            b = (top_left[2] * (1 - tx) + top_right[2] * tx) * (1 - ty) + (
                bottom_left[2] * (1 - tx) + bottom_right[2] * tx
            ) * ty
            pixels[x, y] = (round(r), round(g), round(b))
    return overlay


_OVERLAY_CACHE: dict[tuple[int, int], Image.Image] = {}


def grade(image: Image.Image) -> Image.Image:
    """One shared cinematic night grade for generated stills."""
    image = image.convert("RGB")
    image = ImageEnhance.Brightness(image).enhance(0.97)
    image = ImageEnhance.Contrast(image).enhance(1.06)
    image = ImageEnhance.Color(image).enhance(0.94)
    key = image.size
    if key not in _OVERLAY_CACHE:
        _OVERLAY_CACHE[key] = night_overlay(key)
    # A 20% LUT-style wash neutralises the generator's green cast and ties
    # every state to the same violet / crimson night palette.
    return Image.blend(image, _OVERLAY_CACHE[key], 0.2)


def crop_bottom_mark(image: Image.Image) -> Image.Image:
    """Remove the generation-service corner mark by trimming the bottom strip,
    then restore the original frame size. The mark sits in the last ~40px."""
    width, height = image.size
    trimmed = image.crop((0, 0, width, max(1, height - 44)))
    return trimmed.resize((width, height), Image.Resampling.LANCZOS)


def export(source_name: str, target: Path, *, mirror: bool = False) -> bool:
    src = SOURCE / source_name
    if not src.exists():
        print(f"  ! missing source {source_name}", file=sys.stderr)
        return False
    image = Image.open(src)
    image.load()
    image = crop_bottom_mark(image)
    if mirror:
        image = image.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    image = grade(image)
    target.parent.mkdir(parents=True, exist_ok=True)
    image.save(target, "WEBP", quality=86, method=6)
    print(f"  {target.relative_to(ROOT)} <- {source_name} ({image.width}x{image.height})")
    return True


def write_character_sheet() -> None:
    """A compact contact sheet for the docs, built from the shipped WebPs."""
    names = [
        ("reze-main.webp", "HERO / REEL 01"),
        ("reze-routes.webp", "ROUTE ARCHIVE"),
        ("reze-analytics.webp", "FARE ANALYSIS"),
        ("reze-alert.webp", "PRICE ALERT"),
        ("reze-loading.webp", "BOOT / LOADING"),
        ("reze-empty.webp", "EMPTY / WAITING"),
    ]
    tiles: list[tuple[Image.Image, str]] = []
    for name, label in names:
        path = CHARACTERS / name
        if not path.exists():
            continue
        tile = Image.open(path).convert("RGB").resize((512, 288), Image.Resampling.LANCZOS)
        tiles.append((tile, label))
    if not tiles:
        return
    cols = 2
    rows = (len(tiles) + cols - 1) // cols
    pad = 24
    header = 88
    cell_w, cell_h = 512, 288
    caption_h = 34
    sheet = Image.new(
        "RGB",
        (pad * 3 + cell_w * cols, header + rows * (cell_h + caption_h + pad) + pad),
        (7, 8, 13),
    )
    from PIL import ImageDraw

    draw = ImageDraw.Draw(sheet)
    draw.text((pad, 22), "FLIGHTLY x REZE - REZE EDITION", fill=(244, 241, 234))
    draw.text((pad, 48), "Original AI-assisted fan illustrations; no official artwork bundled.", fill=(152, 161, 184))
    for index, (tile, label) in enumerate(tiles):
        col, row = index % cols, index // cols
        x = pad + col * (cell_w + pad)
        y = header + row * (cell_h + caption_h + pad)
        sheet.paste(tile, (x, y))
        draw.rectangle([x, y, x + cell_w - 1, y + cell_h - 1], outline=(56, 62, 84))
        draw.text((x, y + cell_h + 8), label, fill=(226, 58, 78))
    docs = ROOT / "docs" / "screenshots"
    docs.mkdir(parents=True, exist_ok=True)
    sheet.save(docs / "reze-character-sheet.png", "PNG")
    print("  docs/screenshots/reze-character-sheet.png")


def main() -> int:
    CHARACTERS.mkdir(parents=True, exist_ok=True)
    BACKGROUNDS.mkdir(parents=True, exist_ok=True)
    ok = True
    print("Preparing Reze art:")
    ok &= export("reze-main-pollinations.jpg", CHARACTERS / "reze-main.webp", mirror=True)
    ok &= export("reze-routes-pollinations.jpg", CHARACTERS / "reze-routes.webp")
    ok &= export("reze-analytics-pollinations.jpg", CHARACTERS / "reze-analytics.webp")
    ok &= export("reze-alert-pollinations.jpg", CHARACTERS / "reze-alert.webp")
    ok &= export("reze-loading-pollinations.jpg", CHARACTERS / "reze-loading.webp")
    ok &= export("reze-empty-pollinations.jpg", CHARACTERS / "reze-empty.webp")
    ok &= export("airport-night-pollinations.jpg", BACKGROUNDS / "airport-night.webp")
    if not ok:
        print("Some sources were missing; existing outputs were left untouched.", file=sys.stderr)
        return 1

    # Bebas Neue powers the static Boot title. The font is OFL licensed.
    FONTS.mkdir(parents=True, exist_ok=True)
    font_src = ROOT / "node_modules" / "@fontsource" / "bebas-neue" / "files" / "bebas-neue-latin-400-normal.woff2"
    if font_src.exists():
        shutil.copyfile(font_src, FONTS / "bebas-neue.woff2")
        print("  public/reze/fonts/bebas-neue.woff2")
    write_character_sheet()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

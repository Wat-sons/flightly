#!/usr/bin/env python3
"""FLIGHTLY × REZE — V2 (REZE NIGHT FLIGHT) image build step.

The V2 look uses the exact six assets the user selected in Round 02:

  REZE-003  official post-release visual (Reze by the sea with a red flower)  -> hero / Boot
  REZE-103  fan illustration by @kvwj9j (holding a flower, smiling)           -> close-up / analytics
  REZE-205  fan illustration by @winterrlark (daytime side pose)              -> route archive
  REZE-302  official final poster (main visual 05)                            -> film scene / route detail
  BG-009    Pexels photo of pastel sunset clouds by wal_ 172619              -> sky / cloud background
  FX-002    FLIGHTLY self-drawn film grain + scratches                       -> grain overlay

Rights / credit:
  Reze / Chainsaw Man © Tatsuki Fujimoto / Shueisha. Official visuals © MAPPA /
  劇場版『チェンソーマン レゼ篇』. Fan illustrations © @kvwj9j and @winterrlark.
  Used for this personal, non-commercial fan project on the user's instruction;
  these rights holders have not separately licensed the images. If the project
  becomes commercial or the use scope grows, get permission first.
  Full provenance: assets/reze/README.md and docs/REZE_CHARACTER.md.

Processing is deliberately *not* a restyle: no AI generation, no re-drawing, no
watermark removal, no colour LUT over the artwork. Only resize / WebP export
and non-destructive crops made by CSS at runtime.
"""
from __future__ import annotations

import shutil
import sys
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "assets" / "reze" / "source"
OUT = ROOT / "public" / "reze"
CHAR = OUT / "characters"
BG = OUT / "backgrounds"
FX = OUT / "effects"
FONTS = OUT / "fonts"

SOURCES = {
    "reze-sea": "reze-003-official-after.jpg",
    "reze-smile": "reze-103-kvwj9j.jpg",
    "reze-route": "reze-205-winterrlark.jpg",
    "reze-poster": "reze-302-kv5.jpg",
    "reze-clouds": "bg-009-clouds.jpg",
    "film-grain": "fx-002-film-grain.png",
}


def export(source_name: str, target: Path, *, max_width: int | None = None, quality: int = 85, max_height: int | None = None) -> tuple[int, int] | None:
    src = SOURCE / source_name
    if not src.exists():
        print(f"  ! missing source {source_name}", file=sys.stderr)
        return None
    image = Image.open(src)
    image.load()
    if image.mode not in ("RGB", "RGBA"):
        image = image.convert("RGB")
    if max_width and image.width > max_width:
        ratio = max_width / image.width
        image = image.resize((max_width, round(image.height * ratio)), Image.Resampling.LANCZOS)
    if max_height and image.height > max_height:
        ratio = max_height / image.height
        image = image.resize((round(image.width * ratio), max_height), Image.Resampling.LANCZOS)
    target.parent.mkdir(parents=True, exist_ok=True)
    save_kwargs = {"quality": quality, "method": 6}
    if image.mode == "RGBA":
        save_kwargs["lossless"] = False
    image.save(target, "WEBP", **save_kwargs)
    print(f"  {target.relative_to(ROOT)} <- {source_name} ({image.width}×{image.height}, {target.stat().st_size / 1024:.0f} KB)")
    return image.size


def contact_sheet() -> None:
    tiles = [
        ("reze-sea.webp", "REZE-003 · HERO / BOOT", "OFFICIAL POST-RELEASE VISUAL"),
        ("reze-smile.webp", "REZE-103 · CLOSE-UP", "@KVWJ9J"),
        ("reze-route.webp", "REZE-205 · ROUTE ARCHIVE", "@WINTERRLARK"),
        ("reze-poster.webp", "REZE-302 · FILM SCENE", "OFFICIAL FINAL POSTER"),
    ]
    existing = [(CHAR / name, label, sub) for name, label, sub in tiles if (CHAR / name).exists()]
    if not existing:
        return
    thumb_w, thumb_h, pad, header = 360, 500, 24, 96
    cols = 4
    width = pad + cols * (thumb_w + pad)
    height = header + thumb_h + 68 + pad
    sheet = Image.new("RGB", (width, height), (244, 239, 229))
    draw = ImageDraw.Draw(sheet)
    draw.text((pad, 22), "FLIGHTLY x REZE - REZE NIGHT FLIGHT / V2 ASSETS", fill=(29, 31, 51))
    draw.text((pad, 48), "User-selected in Round 02. Fan-made / personal non-commercial; credits in docs/REZE_CHARACTER.md.", fill=(108, 104, 120))
    for i, (path, label, sub) in enumerate(existing):
        im = Image.open(path).convert("RGB")
        # contain inside 360x500, keep aspect ratio
        im.thumbnail((thumb_w, thumb_h), Image.Resampling.LANCZOS)
        x = pad + i * (thumb_w + pad) + (thumb_w - im.width) // 2
        y = header + (thumb_h - im.height) // 2
        sheet.paste(im, (x, y))
        draw.rectangle([pad + i * (thumb_w + pad), header, pad + i * (thumb_w + pad) + thumb_w, header + thumb_h], outline=(214, 205, 190))
        draw.text((pad + i * (thumb_w + pad), header + thumb_h + 12), label, fill=(200, 79, 84))
        draw.text((pad + i * (thumb_w + pad), header + thumb_h + 32), sub, fill=(108, 104, 120))
    docs = ROOT / "docs" / "screenshots"
    docs.mkdir(parents=True, exist_ok=True)
    sheet.save(docs / "reze-character-sheet.png", "PNG")
    print("  docs/screenshots/reze-character-sheet.png")


def main() -> int:
    CHAR.mkdir(parents=True, exist_ok=True)
    BG.mkdir(parents=True, exist_ok=True)
    FX.mkdir(parents=True, exist_ok=True)
    FONTS.mkdir(parents=True, exist_ok=True)
    print("Preparing V2 Reze art (selected assets only; no restyle / no AI):")
    ok = True
    ok &= export("reze-003-official-after.jpg", CHAR / "reze-sea.webp", quality=86) is not None
    ok &= export("reze-003-official-after.jpg", CHAR / "reze-boot.webp", max_width=760, quality=82) is not None
    ok &= export("reze-103-kvwj9j.jpg", CHAR / "reze-smile.webp", quality=86) is not None
    ok &= export("reze-205-winterrlark.jpg", CHAR / "reze-route.webp", quality=86) is not None
    ok &= export("reze-302-kv5.jpg", CHAR / "reze-poster.webp", max_width=1400, quality=84) is not None
    ok &= export("bg-009-clouds.jpg", BG / "reze-clouds.webp", max_width=1800, quality=80) is not None
    ok &= export("fx-002-film-grain.png", FX / "film-grain.webp", max_width=900, quality=82) is not None
    if not ok:
        print("Some sources were missing.", file=sys.stderr)
        return 1

    # Cormorant Garamond is the Latin display serif for the V2 look; the static
    # Boot stage needs it as a plain file, so copy it to public/reze/fonts.
    candidates = [
        ROOT / "node_modules" / "@fontsource" / "cormorant-garamond" / "files" / "cormorant-garamond-latin-600-normal.woff2",
        ROOT / "node_modules" / "@fontsource" / "cormorant-garamond" / "files" / "cormorant-garamond-latin-500-normal.woff2",
    ]
    for font_src in candidates:
        if font_src.exists():
            shutil.copyfile(font_src, FONTS / "cormorant-garamond-600.woff2")
            print("  public/reze/fonts/cormorant-garamond-600.woff2")
            break
    contact_sheet()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

"""Build curtain-reveal.png: content-cropped composite, cover-fitted to 1679:731."""
from __future__ import annotations

import os
import sys

from PIL import Image

OUT_DIR = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "public", "images", "magician")
)
COMPOSITE = os.path.join(OUT_DIR, "curtain-composite.png")
REVEAL = os.path.join(OUT_DIR, "curtain-reveal.png")
# Match CurtainReveal aspect-[1679/731] at 2x for sharpness
TARGET_W = 1679 * 2
TARGET_H = 731 * 2


def is_content(pix, x: int, y: int) -> bool:
    r, g, b, a = pix[x, y]
    if a <= 20:
        return False
    return r > 18 or g > 18 or b > 18


def content_bbox(img: Image.Image) -> tuple[int, int, int, int]:
    w, h = img.size
    pix = img.load()
    step = max(1, min(w, h) // 800)
    xs: list[int] = []
    ys: list[int] = []
    for y in range(0, h, step):
        for x in range(0, w, step):
            if is_content(pix, x, y):
                xs.append(x)
                ys.append(y)
    if not xs:
        raise RuntimeError("No curtain content found")

    pad = max(2, step)
    min_x = max(0, min(xs) - pad)
    min_y = max(0, min(ys) - pad)
    max_x = min(w - 1, max(xs) + pad)
    max_y = min(h - 1, max(ys) + pad)

    fine = max(1, step // 2)
    while min_x < max_x and not any(
        is_content(pix, min_x, y) for y in range(min_y, max_y + 1, fine)
    ):
        min_x += 1
    while max_x > min_x and not any(
        is_content(pix, max_x, y) for y in range(min_y, max_y + 1, fine)
    ):
        max_x -= 1
    while min_y < max_y and not any(
        is_content(pix, x, min_y) for x in range(min_x, max_x + 1, fine)
    ):
        min_y += 1
    while max_y > min_y and not any(
        is_content(pix, x, max_y) for x in range(min_x, max_x + 1, fine)
    ):
        max_y -= 1
    return min_x, min_y, max_x + 1, max_y + 1


def cover_fit(src: Image.Image, tw: int, th: int) -> Image.Image:
    sw, sh = src.size
    scale = max(tw / sw, th / sh)
    nw, nh = int(round(sw * scale)), int(round(sh * scale))
    resized = src.resize((nw, nh), Image.Resampling.LANCZOS)
    left = (nw - tw) // 2
    # Keep the rod / valance: crop from the top of the scaled image
    top = 0
    return resized.crop((left, top, left + tw, top + th))


def main() -> int:
    img = Image.open(COMPOSITE).convert("RGBA")
    crop = img.crop(content_bbox(img))
    reveal = cover_fit(crop, TARGET_W, TARGET_H)
    reveal.save(REVEAL, "PNG", optimize=True)
    print(f"Wrote {REVEAL} {reveal.size} ({os.path.getsize(REVEAL)} bytes)")
    return 0


if __name__ == "__main__":
    sys.exit(main())

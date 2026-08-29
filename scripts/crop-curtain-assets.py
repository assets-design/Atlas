"""Crop curtain-rod / left / right panels from composite or Figma source."""
from __future__ import annotations

import os
import sys
from urllib.request import urlretrieve

from PIL import Image

OUT_DIR = os.path.join(os.path.dirname(__file__), "..", "public", "images", "magician")
OUT_DIR = os.path.abspath(OUT_DIR)
COMPOSITE = os.path.join(OUT_DIR, "curtain-composite.png")
FIGMA_TMP = os.path.join(OUT_DIR, "curtain-source-tmp.png")
FIGMA_URL = "https://www.figma.com/api/mcp/asset/5fc7bc4f-da29-448a-a302-66cb28d4a049"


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
        # red-dominant fallback for near-black composites
        for y in range(0, h, step):
            for x in range(0, w, step):
                r, g, b, a = pix[x, y]
                if a > 20 and r > 40 and r > g * 1.2 and r > b * 1.2:
                    xs.append(x)
                    ys.append(y)
    if not xs:
        raise RuntimeError("No curtain content found")

    pad = step * 2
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
    return min_x, min_y, max_x, max_y


def clamp_box(box: tuple[int, int, int, int], w: int, h: int) -> tuple[int, int, int, int]:
    x0, y0, x1, y1 = box
    return (
        max(0, min(x0, w)),
        max(0, min(y0, h)),
        max(0, min(x1, w)),
        max(0, min(y1, h)),
    )


def main() -> int:
    src_path = COMPOSITE
    try:
        print(f"Downloading Figma curtain asset…")
        urlretrieve(FIGMA_URL, FIGMA_TMP)
        test = Image.open(FIGMA_TMP)
        test.load()
        print(f"Figma source OK: {test.size} mode={test.mode}")
        src_path = FIGMA_TMP
    except Exception as exc:  # noqa: BLE001
        print(f"Figma download/open failed ({exc}); using composite")

    img = Image.open(src_path).convert("RGBA")
    w, h = img.size
    print(f"Source {src_path} -> {w}x{h}")

    min_x, min_y, max_x, max_y = content_bbox(img)
    cw = max_x - min_x + 1
    ch = max_y - min_y + 1
    print(f"Content bbox: ({min_x},{min_y})-({max_x},{max_y}) size={cw}x{ch}")

    # Match CurtainReveal: rod = top 11.63%, panels = remaining height, each 51% width.
    rod_h = max(1, int(round(ch * 0.1163)))
    panel_top = min_y + rod_h
    panel_h = max_y - panel_top + 1
    panel_w = int(round(cw * 0.51))
    center = min_x + cw // 2

    rod_box = clamp_box((min_x, min_y, min_x + cw, min_y + rod_h), w, h)
    left_box = clamp_box((center - panel_w, panel_top, center, panel_top + panel_h), w, h)
    right_box = clamp_box((center, panel_top, center + panel_w, panel_top + panel_h), w, h)
    print(f"rod={rod_box} left={left_box} right={right_box}")

    rod = img.crop(rod_box)
    left = img.crop(left_box)
    right = img.crop(right_box)

    paths = {
        "curtain-rod.png": rod,
        "curtain-left.png": left,
        "curtain-right.png": right,
    }
    for name, piece in paths.items():
        path = os.path.join(OUT_DIR, name)
        piece.save(path, "PNG", optimize=True)
        print(f"Wrote {name} {piece.size} {os.path.getsize(path)} bytes")

    if os.path.exists(FIGMA_TMP):
        os.remove(FIGMA_TMP)
        print("Removed temp Figma source")
    return 0


if __name__ == "__main__":
    sys.exit(main())

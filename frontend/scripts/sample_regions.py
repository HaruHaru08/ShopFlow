#!/usr/bin/env python3
"""Sample specific regions to understand remaining diffs."""
from PIL import Image
from pathlib import Path

BASE = Path("E:/ShopFlow/frontend")
TARGET = BASE / "public/assets/figma/login_figma.png"
ACTUAL = BASE / "docs/parity_results/viewport-1440x1024/login_1440x1024.png"

def sample(img_path, label, points):
    img = Image.open(img_path).convert("RGB")
    print(f"\n=== {label} ===")
    for x, y in points:
        r, g, b = img.getpixel((x, y))
        print(f"  ({x:4d}, {y:4d}): #{r:02x}{g:02x}{b:02x}")

def main():
    # Button area (right side, around y=840-900, x=880-1270)
    sample(TARGET, "TARGET - button center", [(1080, 860), (1080, 880), (1080, 840), (889, 860), (1270, 860)])
    sample(ACTUAL, "ACTUAL - button center", [(1080, 860), (1080, 880), (1080, 840), (889, 860), (1270, 860)])

    # Card title area (right side, y=280-320)
    sample(TARGET, "TARGET - card title", [(1080, 290), (1080, 310)])
    sample(ACTUAL, "ACTUAL - card title", [(1080, 290), (1080, 310)])

    # Headline area (left side, y=840-900)
    sample(TARGET, "TARGET - headline", [(200, 850), (200, 890), (400, 850)])
    sample(ACTUAL, "ACTUAL - headline", [(200, 850), (200, 890), (400, 890)])

    # Illustration center (left side, y=500)
    sample(TARGET, "TARGET - illustration", [(360, 500), (300, 500), (420, 500)])
    sample(ACTUAL, "ACTUAL - illustration", [(360, 500), (300, 500), (420, 500)])

    # Top left corner - gradient
    sample(TARGET, "TARGET - gradient top-left", [(80, 80), (200, 200), (400, 400)])
    sample(ACTUAL, "ACTUAL - gradient top-left", [(80, 80), (200, 200), (400, 400)])

if __name__ == "__main__":
    main()

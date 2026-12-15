#!/usr/bin/env python3
"""Sample gradient colors from target image and actual screenshot to reverse-engineer the gradient."""
from PIL import Image
from pathlib import Path
import sys

BASE = Path("E:/ShopFlow/frontend")
TARGET = BASE / "public/assets/figma/login_figma.png"
ACTUAL = BASE / "docs/parity_results/viewport-1440x1024/login_1440x1024.png"

def sample_gradient(img_path, label, left_width=720, height=1024):
    img = Image.open(img_path).convert("RGB")
    w, h = img.size
    print(f"\n=== {label} ({w}x{h}) ===")
    # Sample a grid of points in the left panel, avoiding text/illustration areas
    # Sample along horizontal lines at various y positions
    for y_pct in [5, 15, 25, 35, 50, 60, 75, 90, 98]:
        y = int(h * y_pct / 100)
        row_colors = []
        for x_pct in [2, 15, 30, 45, 60, 75, 88, 98]:
            x = int(left_width * x_pct / 100)
            if x >= w:
                continue
            r, g, b = img.getpixel((x, y))
            row_colors.append(f"x{x}({r:02x}{g:02x}{b:02x})")
        print(f"  y={y:4d} ({y_pct:2d}%): {' '.join(row_colors)}")

def sample_vertical(img_path, label, x=360):
    img = Image.open(img_path).convert("RGB")
    w, h = img.size
    print(f"\n=== {label} vertical at x={x} ===")
    for y_pct in [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]:
        y = int(h * y_pct / 100)
        if y >= h:
            y = h - 1
        r, g, b = img.getpixel((x, y))
        print(f"  y={y:4d} ({y_pct:3d}%): #{r:02x}{g:02x}{b:02x}  rgb({r},{g},{b})")

def hex_to_rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))

def rgb_to_hex(r, g, b):
    return f"#{r:02x}{g:02x}{b:02x}"

def main():
    if TARGET.exists():
        sample_gradient(TARGET, "TARGET login_figma.png")
        sample_vertical(TARGET, "TARGET login_figma.png", x=360)
        sample_vertical(TARGET, "TARGET login_figma.png", x=80)
        sample_vertical(TARGET, "TARGET login_figma.png", x=640)
    else:
        print(f"Target not found: {TARGET}")

    if ACTUAL.exists():
        sample_gradient(ACTUAL, "ACTUAL rendered")
        sample_vertical(ACTUAL, "ACTUAL rendered", x=360)
        sample_vertical(ACTUAL, "ACTUAL rendered", x=80)
        sample_vertical(ACTUAL, "ACTUAL rendered", x=640)
    else:
        print(f"Actual not found: {ACTUAL}")

if __name__ == "__main__":
    main()

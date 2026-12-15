#!/usr/bin/env python3
"""Find orange button pixels in both images (right side only)."""
from PIL import Image
from pathlib import Path
import numpy as np

BASE = Path("E:/ShopFlow/frontend")
TARGET = BASE / "public/assets/figma/login_figma.png"
ACTUAL = BASE / "docs/parity_results/viewport-1440x1024/login_1440x1024.png"

def find_orange(img_path, label, x_min=800):
    img = Image.open(img_path).convert("RGB")
    arr = np.array(img).astype(np.int16)
    r, g, b = arr[:,:,0], arr[:,:,1], arr[:,:,2]
    orange_mask = (r > 200) & (g > 80) & (g < 180) & (b < 60)
    orange_mask[:, :x_min] = False
    ys, xs = np.where(orange_mask)
    if len(ys) > 0:
        print(f"{label}: {len(ys)} orange pixels, bbox x=({xs.min()},{xs.max()}) y=({ys.min()},{ys.max()})")
        print(f"  Center: x={xs.mean():.0f}, y={ys.mean():.0f}")
    else:
        print(f"{label}: No orange pixels found")

def main():
    find_orange(TARGET, "TARGET")
    find_orange(ACTUAL, "ACTUAL")

if __name__ == "__main__":
    main()

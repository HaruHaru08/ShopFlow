#!/usr/bin/env python3
"""Analyze where diff pixels are concentrated using numpy for speed."""
from PIL import Image, ImageChops
from pathlib import Path
import numpy as np

BASE = Path("E:/ShopFlow/frontend")
TARGET = BASE / "public/assets/figma/login_figma.png"
ACTUAL = BASE / "docs/parity_results/viewport-1440x1024/login_1440x1024.png"
PIXEL_TOLERANCE = 10

def main():
    target = Image.open(TARGET).convert("RGBA")
    actual = Image.open(ACTUAL).convert("RGBA")

    if target.size != actual.size:
        target = target.resize(actual.size, Image.Resampling.LANCZOS)

    t = np.array(target).astype(np.int16)
    a = np.array(actual).astype(np.int16)
    diff = np.abs(t - a).sum(axis=2)  # sum of RGB diffs per pixel
    mask = diff > PIXEL_TOLERANCE

    h, w = mask.shape
    total = h * w
    print(f"Overall: {mask.sum()}/{total} = {mask.sum()/total:.2%} diff")

    # Left region (0-720)
    left = mask[:, :720]
    print(f"Left region: {left.sum()}/{left.size} = {left.sum()/left.size:.2%} diff")

    # Right region (720-end)
    right = mask[:, 720:]
    print(f"Right region: {right.sum()}/{right.size} = {right.sum()/right.size:.2%} diff")

    # Left region by y-band (100px strips)
    print("\nLeft region diff by y-band:")
    for y0 in range(0, h, 100):
        band = left[y0:min(y0+100, h), :]
        if band.sum() > 0:
            # Find x range of diffs in this band
            cols = np.where(band.any(axis=0))[0]
            rows = np.where(band.any(axis=1))[0]
            print(f"  y={y0:4d}-{min(y0+100, h):4d}: {band.sum()/band.size:.2%} diff, x=({cols.min()},{cols.max()})")

    # Right region by y-band
    print("\nRight region diff by y-band:")
    for y0 in range(0, h, 100):
        band = right[y0:min(y0+100, h), :]
        if band.sum() > 0:
            cols = np.where(band.any(axis=0))[0]
            rows = np.where(band.any(axis=1))[0]
            print(f"  y={y0:4d}-{min(y0+100, h):4d}: {band.sum()/band.size:.2%} diff, x=({720+cols.min()},{720+cols.max()})")

    # Save diff mask as image for inspection
    mask_img = Image.fromarray((mask * 255).astype(np.uint8))
    mask_img.save(BASE / "docs/parity_results/viewport-1440x1024/diff_mask.png")
    print("\nDiff mask saved to docs/parity_results/viewport-1440x1024/diff_mask.png")

if __name__ == "__main__":
    main()

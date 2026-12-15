#!/usr/bin/env python3
"""Analyze diff mask pattern using vectorized numpy."""
from PIL import Image
from pathlib import Path
import numpy as np

BASE = Path("E:/ShopFlow/frontend")
MASK = BASE / "docs/parity_results/viewport-1440x1024/diff_mask.png"

def main():
    mask = Image.open(MASK).convert("L")
    arr = np.array(mask) > 0
    h, w = arr.shape

    # Morphological opening with 3x3 kernel using scipy-free approach
    # Use minimum filter (erode) then maximum filter (dilate) via ndimage-like
    # Simple approach: use uniform_filter from scipy... not available.
    # Instead: check if diff pixels are isolated (edges) or in blocks
    # A pixel is "isolated edge" if it's a diff pixel but most neighbors aren't

    # Pad array for neighbor checking
    padded = np.pad(arr.astype(np.uint8), 1, mode='constant')
    # Count diff neighbors for each pixel
    neighbor_sum = (
        padded[:-2, :-2] + padded[:-2, 1:-1] + padded[:-2, 2:] +
        padded[1:-1, :-2] + padded[1:-1, 2:] +
        padded[2:, :-2] + padded[2:, 1:-1] + padded[2:, 2:]
    )
    # Isolated edge pixels: diff pixel with <=2 diff neighbors (thin lines)
    isolated = arr & (neighbor_sum <= 2)
    block_pixels = arr & (neighbor_sum > 2)
    print(f"Total diff pixels: {arr.sum()}")
    print(f"Isolated/edge pixels (<=2 neighbors): {isolated.sum()} ({isolated.sum()/arr.sum():.2%})")
    print(f"Block pixels (>2 neighbors): {block_pixels.sum()} ({block_pixels.sum()/arr.sum():.2%})")

    # Row/col analysis
    rows_with_diff = np.where(arr.any(axis=1))[0]
    cols_with_diff = np.where(arr.any(axis=0))[0]
    print(f"\nRows with any diff: {len(rows_with_diff)}/{h}")
    print(f"Cols with any diff: {len(cols_with_diff)}/{w}")
    if len(rows_with_diff) > 0:
        print(f"Row range: {rows_with_diff.min()} - {rows_with_diff.max()}")
    if len(cols_with_diff) > 0:
        print(f"Col range: {cols_with_diff.min()} - {cols_with_diff.max()}")

    row_density = arr.sum(axis=1)
    high_density_rows = np.where(row_density > w * 0.5)[0]
    print(f"\nRows with >50% diff: {len(high_density_rows)}")
    if len(high_density_rows) > 0:
        print(f"  First few: {high_density_rows[:10].tolist()}")

    col_density = arr.sum(axis=0)
    high_density_cols = np.where(col_density > h * 0.5)[0]
    print(f"Cols with >50% diff: {len(high_density_cols)}")

if __name__ == "__main__":
    main()

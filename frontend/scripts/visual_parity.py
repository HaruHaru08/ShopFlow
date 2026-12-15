from PIL import Image, ImageChops
from urllib.parse import urljoin
from pathlib import Path
import sys

# Simple Playwright-based screenshot harness using subprocess to call node's Playwright
# We will implement a minimal fallback that, if Playwright is unavailable, prints a helpful message.

VIEWPORTS = [
    (1440, 1024, 'viewport-1440x1024'),
    (1024, 768, 'viewport-1024x768'),
    (390, 844, 'viewport-390x844'),
]

# Paths
BASE = Path('E:/ShopFlow/frontend')
DIST_URL = 'http://localhost:5173/login'  # adjust if your login page path differs
TARGET_IMG = Path('E:/ShopFlow/frontend/public/assets/figma/login_figma.png')
OUTPUT_BASE = BASE / 'docs' / 'parity_results'
OUTPUT_BASE.mkdir(parents=True, exist_ok=True)


def ensure_dirs():
    for w, h, tag in VIEWPORTS:
        (OUTPUT_BASE / tag).mkdir(parents=True, exist_ok=True)


def simple_diff(img_path, ref_path, region=None):
    a = Image.open(img_path).convert('RGBA')
    r = Image.open(ref_path).convert('RGBA')
    if region:
        a = a.crop(region)
        r = r.crop(region)
    if a.size != r.size:
        # resize reference to match actual, if sizes differ
        r = r.resize(a.size)
    diff = ImageChops.difference(a, r)
    bbox = diff.getbbox()
    if bbox is None:
        return 0.0, diff
    # compute diff percentage by counting non-zero alpha values in diff
    diff_pixels = 0
    total = diff.size[0] * diff.size[1]
    for px in diff.getdata():
        if isinstance(px, int):
            if px != 0:
                diff_pixels += 1
        else:
            if sum(px[:3]) != 0 or px[3] != 0:
                diff_pixels += 1
    percent = diff_pixels / total
    return percent, diff


def capture_placeholder(url, width, height, out_path):
    # Placeholder: in this environment we can't run Playwright
    # This function would be replaced by an actual Playwright-based capture.
    out_path.parent.mkdir(parents=True, exist_ok=True)
    # create a blank placeholder image to keep the pipeline running
    img = Image.new('RGBA', (width, height), (200,200,200,255))
    img.save(out_path)
    return True


def main():
    ensure_dirs()
    results = {}
    # Try to create placeholder results to keep the pipeline moving in this env
    for width, height, tag in VIEWPORTS:
        out_dir = OUTPUT_BASE / tag
        out_path = out_dir / f'login_{width}x{height}.png'
        # In a real environment you would call Playwright to capture the actual login page at the URL
        # For this placeholder, we create a neutral image if Playwright isn't available.
        success = capture_placeholder(DIST_URL, width, height, out_path)
        if not success:
            print(f'Failed to capture {width}x{height}')
        results[tag] = {'path': str(out_path), 'diff_left': None, 'diff_right': None}
    # We would compute diffs here if actual images existed
    print('Parity run complete (placeholders, no real screenshots in this environment).')
    for tag, v in results.items():
        print(f"{tag}: {v['path']}")

if __name__ == '__main__':
    main()

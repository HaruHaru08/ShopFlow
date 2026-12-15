#!/usr/bin/env python3
"""
Visual Parity Capture Script for ShopFlow Pages

This script uses Playwright (via Python) to capture screenshots of pages
at different viewports and compares them with the Figma design target.

Requirements:
  pip install playwright pillow
  playwright install chromium

Usage:
  python scripts/capture-parity.py --capture --page login    # Capture login screenshots
  python scripts/capture-parity.py --capture --page register # Capture register screenshots
  python scripts/capture-parity.py --capture --page all      # Capture both
  python scripts/capture-parity.py --compare --page login    # Compare login with Figma target
  python scripts/capture-parity.py --compare --page register # Compare register with Figma target
  python scripts/capture-parity.py --all --page login        # Capture and compare login
"""

import asyncio
import sys
import subprocess
import time
from pathlib import Path
from PIL import Image, ImageChops
import argparse
import urllib.request

VIEWPORTS = [
    {"width": 1440, "height": 1024, "name": "viewport-1440x1024"},
    {"width": 1024, "height": 768, "name": "viewport-1024x768"},
    {"width": 390, "height": 844, "name": "viewport-390x844"},
]

BASE_DIR = Path(__file__).parent.parent
DIST_DIR = BASE_DIR / "dist"
OUTPUT_DIR = BASE_DIR / "docs" / "parity_results"

PAGES = {
    "login": {
        "route": "/login",
        "target_image": BASE_DIR / "public" / "assets" / "figma" / "login_figma.png",
        "thresholds": {
            "left_illustration": 0.02,
            "login_form": 0.05,
        },
    },
    "register": {
        "route": "/register",
        "target_image": BASE_DIR / "public" / "assets" / "figma" / "register_figma.png",
        "thresholds": {
            "left_illustration": 0.02,
            "register_form": 0.05,
        },
    },
}

# Pixel color difference threshold - ignore tiny differences (anti-aliasing)
PIXEL_TOLERANCE = 10  # Sum of RGB channel differences below this = considered identical

PREVIEW_PORT = 4173


def start_preview_server():
    """Start vite preview server in the background."""
    vite_bin = BASE_DIR / "node_modules" / ".bin" / "vite.cmd"
    proc = subprocess.Popen(
        ["cmd", "/c", str(vite_bin), "preview", "--port", str(PREVIEW_PORT), "--strictPort"],
        cwd=BASE_DIR,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    # Wait for server to be ready
    for _ in range(30):
        try:
            urllib.request.urlopen(f"http://localhost:{PREVIEW_PORT}/", timeout=1)
            print(f"Preview server ready at http://localhost:{PREVIEW_PORT}")
            return proc
        except Exception:
            time.sleep(0.5)
    print("Warning: Preview server may not be ready yet")
    return proc


async def capture_screenshots(page_keys: list[str]):
    """Capture screenshots of specified pages at different viewports."""
    try:
        from playwright.async_api import async_playwright
    except ImportError:
        print("Playwright not installed. Run: pip install playwright && playwright install chromium")
        return False

    for vp in VIEWPORTS:
        (OUTPUT_DIR / vp["name"]).mkdir(parents=True, exist_ok=True)

    server_proc = start_preview_server()

    try:
        async with async_playwright() as p:
            browser = await p.chromium.launch(headless=True)
            page = await browser.new_page()

            for page_key in page_keys:
                page_config = PAGES[page_key]
                preview_url = f"http://localhost:{PREVIEW_PORT}{page_config['route']}"
                print(f"Loading {page_key}: {preview_url}")
                await page.goto(preview_url, wait_until="networkidle")
                await page.evaluate("document.fonts.ready")
                await page.wait_for_timeout(1500)

                for vp in VIEWPORTS:
                    await page.set_viewport_size({"width": vp["width"], "height": vp["height"]})
                    await page.wait_for_timeout(500)

                    output_path = OUTPUT_DIR / vp["name"] / f"{page_key}_{vp['width']}x{vp['height']}.png"
                    await page.screenshot(path=str(output_path), full_page=False)
                    print(f"  Captured: {output_path}")

            await browser.close()
    finally:
        server_proc.terminate()
        server_proc.wait(timeout=5)

    print("All screenshots captured!")
    return True


def compare_images(page_keys: list[str]):
    """Compare captured screenshots with Figma targets."""
    all_passed = True

    for page_key in page_keys:
        page_config = PAGES[page_key]
        target_path = page_config["target_image"]

        if not target_path.exists():
            print(f"Target Figma image not found for {page_key}: {target_path}")
            print(f"Please place {page_key}_figma.png in public/assets/figma/")
            all_passed = False
            continue

        target = Image.open(target_path).convert("RGBA")

        for vp in VIEWPORTS:
            actual_path = OUTPUT_DIR / vp["name"] / f"{page_key}_{vp['width']}x{vp['height']}.png"

            if not actual_path.exists():
                print(f"Actual image not found: {actual_path}")
                continue

            actual = Image.open(actual_path).convert("RGBA")

            # Resize target to match actual if needed
            if target.size != actual.size:
                print(f"  Resizing target from {target.size} to {actual.size} for {vp['name']}")
                target_resized = target.resize(actual.size, Image.Resampling.LANCZOS)
            else:
                target_resized = target

            # Calculate overall diff (with pixel tolerance for anti-aliasing)
            diff = ImageChops.difference(actual, target_resized)
            diff_pixels = sum(1 for px in diff.getdata() if sum(px[:3]) > PIXEL_TOLERANCE)
            total_pixels = actual.width * actual.height
            diff_percent = diff_pixels / total_pixels

            print(f"{page_key} @ {vp['name']}: {diff_percent:.2%} diff ({diff_pixels}/{total_pixels} pixels)")

            # Save diff image
            diff_path = OUTPUT_DIR / vp["name"] / f"diff_{page_key}_{vp['width']}x{vp['height']}.png"
            diff.save(diff_path)
            print(f"  Diff saved: {diff_path}")

            # Analyze regions
            analyze_regions(actual, target_resized, vp, page_config["thresholds"], page_key)

    return all_passed


def analyze_regions(actual, target, vp, thresholds, page_key):
    """Analyze specific regions: left illustration and right form."""
    w, h = actual.size

    # Left illustration region: left panel is 720px wide at desktop, 50% at tablet, full width at mobile
    if w >= 1280:
        left_width = 720  # Fixed 720px at desktop
    elif w >= 1024:
        left_width = int(w * 0.5)  # 50% at tablet
    else:
        left_width = w  # Full width at mobile (no right region)

    left_region = (0, 0, left_width, h)
    # Right region only exists if there's space remaining
    if left_width < w:
        right_region = (left_width, 0, w, h)
    else:
        right_region = None

    regions = [("left_illustration", left_region)]
    if right_region:
        form_name = f"{page_key}_form"
        regions.append((form_name, right_region))

    for region_name, region_box in regions:
        actual_crop = actual.crop(region_box)
        target_crop = target.crop(region_box)

        diff = ImageChops.difference(actual_crop, target_crop)
        diff_pixels = sum(1 for px in diff.getdata() if sum(px[:3]) > PIXEL_TOLERANCE)
        total_pixels = actual_crop.width * actual_crop.height
        diff_percent = diff_pixels / total_pixels

        threshold = thresholds.get(region_name, 0.05)
        status = "PASS" if diff_percent < threshold else "FAIL"

        print(f"  {region_name}: {diff_percent:.2%} diff (threshold: {threshold:.0%}) - {status}")


def main():
    parser = argparse.ArgumentParser(description="Visual parity testing for ShopFlow pages")
    parser.add_argument("--capture", action="store_true", help="Capture screenshots")
    parser.add_argument("--compare", action="store_true", help="Compare with Figma target")
    parser.add_argument("--all", action="store_true", help="Capture and compare")
    parser.add_argument("--page", choices=["login", "register", "all"], default="login", help="Page to test")

    args = parser.parse_args()

    if args.all:
        args.capture = True
        args.compare = True

    if not args.capture and not args.compare:
        parser.print_help()
        return

    page_keys = ["login", "register"] if args.page == "all" else [args.page]

    if args.capture:
        asyncio.run(capture_screenshots(page_keys))

    if args.compare:
        success = compare_images(page_keys)
        if not success:
            sys.exit(1)


if __name__ == "__main__":
    main()
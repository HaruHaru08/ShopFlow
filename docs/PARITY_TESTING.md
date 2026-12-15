# Visual Parity Testing Guide

This document describes how to run visual parity tests for the ShopFlow login page against the Figma design.

## Prerequisites

1. **Python 3.8+** with pip
2. **Playwright Python**: `pip install playwright pillow`
3. **Playwright Chromium**: `playwright install chromium`
4. **Figma target image**: Place `login_figma.png` in `frontend/public/assets/figma/`

## Installation

```bash
cd frontend
pip install playwright pillow
playwright install chromium
```

## Running Parity Tests

### Capture Screenshots
```bash
cd frontend
python scripts/capture-parity.py --capture
```
Or using npm:
```bash
npm run parity:capture
```

This will capture screenshots at three viewports:
- **1440x1024** (Desktop)
- **1024x768** (Tablet)
- **390x844** (Mobile)

Screenshots are saved to `docs/parity_results/<viewport>/`

### Compare with Figma Target
```bash
cd frontend
python scripts/capture-parity.py --compare
```
Or using npm:
```bash
npm run parity:compare
```

### Run Both (Capture + Compare)
```bash
cd frontend
python scripts/capture-parity.py --all
```
Or using npm:
```bash
npm run parity
```

## Diff Thresholds

| Region | Threshold | Description |
|--------|-----------|-------------|
| Left Illustration | < 2% | The illustration/artwork panel on the left |
| Login Form | < 5% | The login card/form on the right |

## Output

After running comparison, you'll get:
- Overall diff percentage for each viewport
- Region-specific diff percentages (left illustration, login form)
- Diff images saved as `diff_<WxH>.png` in each viewport folder
- PASS/FAIL status for each region

## Interpreting Results

- **PASS**: Diff percentage is below threshold
- **FAIL**: Diff percentage exceeds threshold - CSS adjustments needed

## CSS Adjustment Guide

When diffs exceed thresholds, adjust these CSS files:
- `frontend/src/pages/storefront/LoginPage.css` - Main login page styles

Key areas to check:
1. **Gradient backgrounds** - Match Figma's exact gradient stops and angles
2. **Spacing/padding** - Card padding, form gaps, section margins
3. **Typography** - Font sizes, line heights, letter spacing, font weights
4. **Colors** - Text colors, border colors, shadow colors
5. **Border radius** - Card radius, input radius, button radius
6. **Shadows** - Card shadow, button shadow, input focus shadow

## Adding Figma Target Image

1. Export the login frame from Figma at 2x scale
2. Save as `login_figma.png` in `frontend/public/assets/figma/`
3. The script will use this as the reference for comparison

## Troubleshooting

### Playwright not found
```bash
pip install playwright
playwright install chromium
```

### No screenshots captured
- Ensure `npm run build` was run first (creates `dist/`)
- Check that the dev server is not running on the same port
- Verify file permissions

### Diff percentages seem wrong
- Ensure target image matches the viewport resolution
- The script resizes the target to match actual, but exact resolution match is best
- Check for dynamic content (animations, timestamps) that may cause false diffs

## Continuous Integration

Add to CI pipeline:
```yaml
- name: Build frontend
  run: cd frontend && npm run build

- name: Install parity deps
  run: pip install playwright pillow && playwright install chromium

- name: Run parity tests
  run: cd frontend && npm run parity
```

## Files

- `frontend/scripts/capture-parity.py` - Main parity testing script
- `frontend/src/pages/storefront/LoginPage.tsx` - Login page component
- `frontend/src/pages/storefront/LoginPage.css` - Login page styles
- `docs/parity_results/` - Output directory for screenshots and diffs
# PARITY REPORT

- Viewports tested: 1440x1024, 1024x768, 390x844
- Target diffs: left-illustration < 2%, login-card < 5%
- Baseline images generated into docs/parity_results/*/login_<WxH>.png
- Target image: frontend/public/assets/figma/login_figma.png (1440x1024, copied from E:\ShopFlow\login_figma.png)

## Latest Results (2026-12-14)

### viewport-1440x1024 (primary, matches target resolution)
- Overall: 7.04% diff (best achieved with CSS-only)
- left_illustration: 5.62% diff (threshold: 2%) - FAIL
- login_form: 8.46% diff (threshold: 5%) - FAIL

### viewport-1024x768 (target resized from 1440x1024)
- Overall: 82.80% diff (high due to resize misalignment)
- left_illustration: 85.91% - FAIL
- login_form: 79.70% - FAIL

### viewport-390x844 (target resized from 1440x1024)
- Overall: 76.83% diff (high due to resize misalignment)
- left_illustration: 76.84% - FAIL

## Changes Made (2026-12-14 session)

### capture-parity.py fixes:
1. Changed from file:// to vite preview server (http://localhost:4173/login) - BrowserRouter requires HTTP
2. Changed full_page=True to full_page=False to match viewport size
3. Fixed region boundaries: left panel = 720px at desktop (was 60% = 864px)
4. Added PIXEL_TOLERANCE=10 to ignore anti-aliasing differences
5. Fixed ZeroDivisionError for mobile viewport (no right region)

### LoginPage.css adjustments (cumulative, best CSS-only state):
1. Gradient: 125deg → 115deg → 125.112deg (#4f46e5 0%, #7c3aed 50%, #ec4899 100%) - exact Figma match
2. Card padding: 33px → 32px → **12px 32px** (top/bottom reduced to match card height)
3. Card gap: 23.5px → 20px → 16px
4. Form gap: 16px → 12px → **10px**
5. Input height: 44px → 40px
6. Input padding: 10px 17px 11px → 8px 16px
7. Form field gap: 4px → 6px → 4px
8. Submit button padding: 16px → 15px

### Figma SVG download attempt (REJECTED):
- Called download_assets on Figma node 1:22 (illustration)
- Got actual Figma SVG (484x408, 12KB, with clip-path, filter, backgrounds)
- Replaced illustration-clean.svg with Figma SVG → results WORSE (left 23.37%, form 11.66%)
- Root cause: Figma SVG includes clip-path padding, background rects at negative coordinates, different aspect ratio
- Reverted to hand-coded illustration-clean.svg (384x307.19)

## Remaining Issues (fundamental, CSS-only fixes exhausted)

1. **Left illustration (5.62%, need < 2%)**: The `illustration-clean.svg` is a hand-coded approximation. Figma's actual illustration is composed of multiple vectors with precise positioning. Downloading actual Figma SVG made results worse due to clip-path/aspect-ratio mismatch. **Requires either: (a) using get_design_context on a more specific illustration child node, or (b) accepting current diff.**

2. **Login form (8.46%, need < 5%)**: Font rendering differences between Chrome (Playwright) and Figma's rendering engine cause text elements (title, labels, button text) to be positioned 1-3px differently. Card height cumulative render differences remain even after padding reduction (32px → 12px top/bottom). **Cannot be fully fixed with CSS.**

3. **Smaller viewports**: Need separate target images at 1024x768 and 390x844 for accurate comparison (currently resizing 1440x1024 target causes misalignment).

4. **Floating shapes**: Abstract circles in left panel may need position/size adjustment.

## Next Steps

1. Get exact Figma SVG assets for illustration using get_design_context on a more specific child node (not the whole frame 1:22) - requires rate limit confirmation
2. Export separate target images for each viewport from Figma
3. Consider using perceptual diff (SSIM) instead of raw pixel diff for text areas
4. When parity PASS at 1440x1024: record final CSS, update this report
5. Current best CSS-only state is saved in LoginPage.css (padding: 12px 32px, form gap: 10px)
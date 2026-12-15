const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { PNG } = require('pngjs');
const pixelmatch = require('pixelmatch');

const VIEWPORTS = [
  { width: 1440, height: 1024, name: 'viewport-1440x1024' },
  { width: 1024, height: 768, name: 'viewport-1024x768' },
  { width: 390, height: 844, name: 'viewport-390x844' },
];

const BASE_DIR = path.join(__dirname, '..', '..');
const DIST_DIR = path.join(BASE_DIR, 'dist');
const OUTPUT_DIR = path.join(BASE_DIR, 'docs', 'parity_results');
const TARGET_IMAGE = path.join(BASE_DIR, 'public', 'assets', 'figma', 'login_figma.png');

async function captureScreenshots() {
  // Ensure output directories exist
  for (const vp of VIEWPORTS) {
    fs.mkdirSync(path.join(OUTPUT_DIR, vp.name), { recursive: true });
  }

  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  // Serve the dist folder locally
  // Note: You may need to serve the dist folder with a static server
  // For now, we'll use file:// protocol
  const fileUrl = `file://${DIST_DIR}/index.html`;

  console.log('Loading:', fileUrl);
  await page.goto(fileUrl, { waitUntil: 'networkidle' });

  // Wait for the app to render
  await page.waitForTimeout(1000);

  for (const vp of VIEWPORTS) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.waitForTimeout(500);

    const outputPath = path.join(OUTPUT_DIR, vp.name, `login_${vp.width}x${vp.height}.png`);
    await page.screenshot({ path: outputPath, fullPage: true });
    console.log(`Captured: ${outputPath}`);
  }

  await browser.close();
  console.log('All screenshots captured!');
}

async function compareImages() {
  console.log('Comparing with Figma target...');

  if (!fs.existsSync(TARGET_IMAGE)) {
    console.warn('Target Figma image not found:', TARGET_IMAGE);
    console.log('Please place login_figma.png in public/assets/figma/');
    return;
  }

  const target = PNG.sync.read(fs.readFileSync(TARGET_IMAGE));

  for (const vp of VIEWPORTS) {
    const actualPath = path.join(OUTPUT_DIR, vp.name, `login_${vp.width}x${vp.height}.png`);

    if (!fs.existsSync(actualPath)) {
      console.warn('Actual image not found:', actualPath);
      continue;
    }

    const actual = PNG.sync.read(fs.readFileSync(actualPath));

    // Resize target to match actual if needed
    let targetResized = target;
    if (target.width !== actual.width || target.height !== actual.height) {
      console.log(`Resizing target from ${target.width}x${target.height} to ${actual.width}x${actual.height}`);
      // Simple resize - in production you'd want a better resize algorithm
      // For now, we'll just note the mismatch
    }

    const diff = new PNG({ width: actual.width, height: actual.height });
    const numDiffPixels = pixelmatch(
      actual.data,
      targetResized.data,
      diff.data,
      actual.width,
      actual.height,
      { threshold: 0.1 }
    );

    const totalPixels = actual.width * actual.height;
    const diffPercent = (numDiffPixels / totalPixels) * 100;

    console.log(`${vp.name}: ${diffPercent.toFixed(2)}% diff (${numDiffPixels}/${totalPixels} pixels)`);

    // Save diff image
    const diffPath = path.join(OUTPUT_DIR, vp.name, `diff_${vp.width}x${vp.height}.png`);
    fs.writeFileSync(diffPath, PNG.sync.write(diff));
    console.log(`Diff saved: ${diffPath}`);
  }
}

async function main() {
  const args = process.argv.slice(2);

  if (args.includes('--capture')) {
    await captureScreenshots();
  }

  if (args.includes('--compare')) {
    await compareImages();
  }

  if (!args.includes('--capture') && !args.includes('--compare')) {
    console.log('Usage:');
    console.log('  node scripts/capture-parity.js --capture  # Capture screenshots from dist');
    console.log('  node scripts/capture-parity.js --compare  # Compare with Figma target');
    console.log('  node scripts/capture-parity.js --capture --compare  # Do both');
  }
}

main().catch(console.error);
import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page(viewport={'width': 1440, 'height': 1024})
        await page.goto('http://localhost:5174/login', wait_until='networkidle')
        await page.evaluate('document.fonts.ready')
        await page.wait_for_timeout(1000)
        
        # Measure all form elements
        selectors = ['.form-field', '.field-label', '.input-wrapper', '.input-field', '.input', '.form-options', '.divider', '.signup-link', '.card-header']
        for sel in selectors:
            els = await page.query_selector_all(sel)
            for i, el in enumerate(els[:2]):
                box = await el.bounding_box()
                if box:
                    print(f'{sel}[{i}]: y={box["y"]:.1f} h={box["height"]:.1f}')
        
        # Computed styles of input-field
        styles = await page.evaluate('''() => {
            const f = document.querySelector('.input-field');
            const i = document.querySelector('.input');
            const csF = getComputedStyle(f);
            const csI = getComputedStyle(i);
            return {
                field: {padding: csF.padding, height: csF.height, border: csF.border},
                input: {lineHeight: csI.lineHeight, fontSize: csI.fontSize, height: csI.height, padding: csI.padding}
            };
        }''')
        print('Styles:', styles)
        
        await browser.close()

asyncio.run(main())

import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page(viewport={'width': 1440, 'height': 1024})
        await page.goto('http://localhost:5173/login', wait_until='networkidle')
        await page.wait_for_timeout(1500)
        
        # Get bounding boxes of key elements
        selectors = [
            ('.login-page', 'login-page'),
            ('.login-left', 'login-left'),
            ('.login-right', 'login-right'),
            ('.login-card', 'login-card'),
            ('.card-header', 'card-header'),
            ('.card-title', 'card-title'),
            ('.form-field', 'form-field'),
            ('.submit-button', 'submit-button'),
            ('.illustration-image', 'illustration-image'),
            ('.headline-section', 'headline-section'),
        ]
        
        for selector, name in selectors:
            el = await page.query_selector(selector)
            if el:
                box = await el.bounding_box()
                if box:
                    print(f'{name}: x={box["x"]:.1f}, y={box["y"]:.1f}, w={box["width"]:.1f}, h={box["height"]:.1f}')
                else:
                    print(f'{name}: no box (display:none or not rendered)')
            else:
                print(f'{name}: NOT FOUND')
        
        # Check computed styles for login-right
        styles = await page.evaluate('''() => {
            const r = document.querySelector('.login-right');
            const c = document.querySelector('.login-card');
            const csR = getComputedStyle(r);
            const csC = getComputedStyle(c);
            return {
                right: {
                    display: csR.display,
                    flexDirection: csR.flexDirection,
                    alignItems: csR.alignItems,
                    justifyContent: csR.justifyContent,
                    width: csR.width,
                    height: csR.height,
                    padding: csR.padding,
                },
                card: {
                    display: csC.display,
                    width: csC.width,
                    maxWidth: csC.maxWidth,
                    margin: csC.margin,
                    backgroundColor: csC.backgroundColor,
                }
            };
        }''')
        print('\nStyles:', styles)
        
        await browser.close()

asyncio.run(main())

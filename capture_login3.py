import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page(viewport={'width': 1440, 'height': 1024})
        await page.goto('http://localhost:5174/login', wait_until='networkidle')
        await page.evaluate('document.fonts.ready')
        await page.wait_for_timeout(1500)
        await page.screenshot(path='login_actual3.png', full_page=True)
        
        # Get layout measurements
        for selector, name in [('.login-card','card'), ('.submit-button','button'), ('.form-field','field'), ('.google-button','google'), ('.divider','divider')]:
            el = await page.query_selector(selector)
            if el:
                box = await el.bounding_box()
                if box:
                    print(f'{name}: y={box["y"]:.1f}, h={box["height"]:.1f}')
        
        print('Screenshot saved: login_actual3.png')
        await browser.close()

asyncio.run(main())

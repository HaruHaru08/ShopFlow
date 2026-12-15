import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page(viewport={'width': 1440, 'height': 1024})
        await page.goto('http://localhost:5174/login', wait_until='networkidle')
        # Wait for fonts to load
        await page.evaluate('document.fonts.ready')
        await page.wait_for_timeout(1500)
        await page.screenshot(path='login_actual2.png', full_page=True)
        print('Screenshot saved: login_actual2.png')
        await browser.close()

asyncio.run(main())

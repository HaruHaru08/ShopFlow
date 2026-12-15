import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page(viewport={'width': 1440, 'height': 1024})
        await page.goto('http://localhost:5173/login', wait_until='networkidle')
        await page.wait_for_timeout(1000)
        await page.screenshot(path='login_actual.png', full_page=True)
        print('Screenshot saved: login_actual.png')
        await browser.close()

asyncio.run(main())

import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page(viewport={'width': 1440, 'height': 1024})
        await page.goto('http://localhost:5173/login', wait_until='networkidle')
        await page.wait_for_timeout(1500)
        
        # Check scroll position and document dimensions
        scroll = await page.evaluate('() => ({scrollX: window.scrollX, scrollY: window.scrollY, innerWidth: window.innerWidth, innerHeight: window.innerHeight})')
        print(f'Scroll: {scroll}')
        
        doc = await page.evaluate('() => ({scrollWidth: document.documentElement.scrollWidth, scrollHeight: document.documentElement.scrollHeight})')
        print(f'Document: {doc}')
        
        # Check if there are any elements at specific coordinates
        el_at_1080_300 = await page.evaluate('() => { const el = document.elementFromPoint(1080, 300); return el ? el.tagName + "." + el.className : "none"; }')
        print(f'Element at (1080,300): {el_at_1080_300}')
        
        # Screenshot just the right panel
        right_panel = await page.query_selector('.login-right')
        if right_panel:
            await right_panel.screenshot(path='right_panel.png')
            print('Right panel screenshot saved')
        
        await browser.close()

asyncio.run(main())

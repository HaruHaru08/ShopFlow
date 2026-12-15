import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page(viewport={'width': 1440, 'height': 1024})
        await page.goto('http://localhost:5174/login', wait_until='networkidle')
        await page.evaluate('document.fonts.ready')
        await page.wait_for_timeout(1000)
        
        # Check which fonts are loaded
        fonts = await page.evaluate('''async () => {
            const loaded = [];
            for (const f of document.fonts) {
                loaded.push({family: f.family, weight: f.weight, status: f.status});
            }
            return loaded;
        }''')
        print('Loaded fonts:', fonts)
        
        # Check computed font-family of title
        title_font = await page.evaluate('''() => {
            const t = document.querySelector('.card-title');
            return getComputedStyle(t).fontFamily;
        }''')
        print('Title font-family:', title_font)
        
        # Check if Plus Jakarta Sans is actually used
        used_font = await page.evaluate('''() => {
            const t = document.querySelector('.card-title');
            return getComputedStyle(t).font;
        }''')
        print('Title computed font:', used_font)
        
        await browser.close()

asyncio.run(main())

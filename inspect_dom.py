import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page(viewport={'width': 1440, 'height': 1024})
        await page.goto('http://localhost:5173/login', wait_until='networkidle')
        await page.wait_for_timeout(1000)
        
        # Get computed styles for key elements
        elements = [
            ('.login-page', 'login-page'),
            ('.login-left', 'login-left'),
            ('.login-right', 'login-right'),
            ('.login-card', 'login-card'),
        ]
        
        for selector, name in elements:
            el = await page.query_selector(selector)
            if el:
                bg = await el.evaluate('el => getComputedStyle(el).backgroundColor')
                bgImg = await el.evaluate('el => getComputedStyle(el).backgroundImage')
                color = await el.evaluate('el => getComputedStyle(el).color')
                width = await el.evaluate('el => getComputedStyle(el).width')
                height = await el.evaluate('el => getComputedStyle(el).height')
                print(f'{name}: bg={bg}, bgImg={bgImg[:80]}..., color={color}, w={width}, h={height}')
            else:
                print(f'{name}: NOT FOUND')
        
        # Check illustration image
        img = await page.query_selector('.illustration-svg')
        if img:
            src = await img.get_attribute('src')
            naturalWidth = await img.evaluate('el => el.naturalWidth')
            naturalHeight = await img.evaluate('el => el.naturalHeight')
            print(f'illustration: src={src[:60]}..., natural={naturalWidth}x{naturalHeight}')
        
        await browser.close()

asyncio.run(main())

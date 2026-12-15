#!/usr/bin/env python3
"""Check computed font styles on the login page."""
import asyncio, subprocess, time, urllib.request
from pathlib import Path
from playwright.async_api import async_playwright

BASE = Path(__file__).parent.parent
PREVIEW_PORT = 4173

def start_preview_server():
    vite_bin = BASE / "node_modules" / ".bin" / "vite.cmd"
    proc = subprocess.Popen(
        ["cmd", "/c", str(vite_bin), "preview", "--port", str(PREVIEW_PORT), "--strictPort"],
        cwd=BASE,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    for _ in range(30):
        try:
            urllib.request.urlopen(f"http://localhost:{PREVIEW_PORT}/", timeout=1)
            return proc
        except Exception:
            time.sleep(0.5)
    return proc

async def main():
    server_proc = start_preview_server()
    try:
        async with async_playwright() as p:
            browser = await p.chromium.launch(headless=True)
            page = await browser.new_page()
            await page.goto(f"http://localhost:{PREVIEW_PORT}/login", wait_until="networkidle")
            await page.evaluate("document.fonts.ready")
            await page.wait_for_timeout(1500)

            headline_font = await page.evaluate("""
                () => {
                    const el = document.querySelector('[data-node-id="1:53"]');
                    if (!el) return 'not found';
                    const cs = window.getComputedStyle(el);
                    return {fontFamily: cs.fontFamily, fontWeight: cs.fontWeight, fontSize: cs.fontSize, lineHeight: cs.lineHeight};
                }
            """)
            print("Headline (1:53):", headline_font)

            title_font = await page.evaluate("""
                () => {
                    const el = document.querySelector('[data-node-id="1:61"]');
                    if (!el) return 'not found';
                    const cs = window.getComputedStyle(el);
                    return {fontFamily: cs.fontFamily, fontWeight: cs.fontWeight, fontSize: cs.fontSize, lineHeight: cs.lineHeight};
                }
            """)
            print("Card title (1:61):", title_font)

            btn_font = await page.evaluate("""
                () => {
                    const el = document.querySelector('[data-node-id="1:98"]');
                    if (!el) return 'not found';
                    const cs = window.getComputedStyle(el);
                    return {fontFamily: cs.fontFamily, fontWeight: cs.fontWeight, fontSize: cs.fontSize, lineHeight: cs.lineHeight};
                }
            """)
            print("Button text (1:98):", btn_font)

            headline_pos = await page.evaluate("""
                () => {
                    const el = document.querySelector('[data-node-id="1:53"]');
                    if (!el) return 'not found';
                    const r = el.getBoundingClientRect();
                    return {x: r.x, y: r.y, width: r.width, height: r.height};
                }
            """)
            print("Headline position:", headline_pos)

            await browser.close()
    finally:
        server_proc.terminate()
        server_proc.wait(timeout=5)

asyncio.run(main())

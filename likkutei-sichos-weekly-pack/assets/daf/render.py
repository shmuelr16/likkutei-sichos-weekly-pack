"""Render an HTML page to A4 PDF and per-page PNG previews: render.py in.html out.pdf [prev_dir]"""
import sys, asyncio, os
from playwright.async_api import async_playwright

async def main(src, pdf, prev=None):
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width': 900, 'height': 1200})
        await pg.goto('file://' + os.path.abspath(src))
        await pg.wait_for_selector('body[data-ready]', timeout=60000)
        await pg.wait_for_timeout(500)
        if prev:
            os.makedirs(prev, exist_ok=True)
            for i, el in enumerate(await pg.query_selector_all('.page'), 1):
                await el.screenshot(path=f'{prev}/p{i:02d}.png')
        await pg.emulate_media(media='print')
        await pg.pdf(path=pdf, format='A4', print_background=True, prefer_css_page_size=True)
        await b.close()

asyncio.run(main(*sys.argv[1:]))

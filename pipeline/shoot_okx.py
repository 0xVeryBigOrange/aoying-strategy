"""Screenshots of the top ANT block, scope note, OKX section and self-disclosure table. Usage: shoot_okx.py URL TAG"""
import sys, asyncio, re
from playwright.async_api import async_playwright
BASE=re.sub(r'[?&]lang=[a-z]+','',sys.argv[1]); TAG=sys.argv[2] if len(sys.argv)>2 else 'local'
OUT='/workspace/aoying/screens'
async def run():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for name,vp,lang in [('desktop',{'width':1366,'height':900},'zh'),('mobile',{'width':390,'height':844},'zh'),('desktop',{'width':1366,'height':900},'en'),('mobile',{'width':390,'height':844},'en')]:
            ctx=await b.new_context(viewport=vp,device_scale_factor=2 if name=='mobile' else 1)
            pg=await ctx.new_page(); errs=[]
            pg.on('pageerror',lambda e: errs.append(str(e)))
            pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
            url=BASE+((('&' if '?' in BASE else '?')+'lang=en') if lang=='en' else '?lang=zh')
            r=await pg.goto(url,wait_until='networkidle'); await pg.wait_for_selector('#okx',timeout=20000); await pg.wait_for_timeout(800)
            await pg.screenshot(path=f'{OUT}/{TAG}_{name}_{lang}_top.png')
            shots=[('.hero .scope','scope'),('#okx','okx1'),('#okx .okx-v','okx2'),('#okx .g4','okx3'),('#okx table >> nth=0','okx4'),('#disclose','disclose')]
            for sel,nm in shots:
                await pg.locator(sel).first.scroll_into_view_if_needed(); await pg.evaluate('window.scrollBy(0,-110)'); await pg.wait_for_timeout(300)
                await pg.screenshot(path=f'{OUT}/{TAG}_{name}_{lang}_{nm}.png')
            info=await pg.evaluate('''()=>({sw:document.documentElement.scrollWidth,lt:!!document.querySelector('.hero .lt-k')||!!document.querySelector('#ltChart'),
              xl:(()=>{const a=document.querySelector('.xlink');const r=a&&a.getBoundingClientRect();return a?[a.getAttribute('href'),r.width>0&&r.height>0]:null})(),
              nav:!!document.querySelector('script[src="https://0xverybigorange.github.io/nav.js"]'),okxrows:document.querySelectorAll('#okx tbody tr').length,disc:document.querySelectorAll('#disclose tbody tr').length,
              h1:(document.querySelector('.verdict .vtext')||{}).innerText})''')
            print(name,lang,r.status,info,'errors',errs[:3])
            await ctx.close()
        await b.close()
asyncio.run(run())

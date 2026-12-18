"""Run with the site served on port 4173, as for browser.py."""
from pathlib import Path
import os
import sys
from playwright.sync_api import sync_playwright

base = sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4173/'
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'))
    page = browser.new_page()
    page.set_default_timeout(4000)
    errors = []
    page.on('pageerror', lambda e: errors.append((page.url,str(e))))
    for path in sorted(Path('.').glob('*.html')):
        if path.name == 'index.html':
            continue
        page.set_viewport_size(dict(width=390,height=844))
        page.goto(base+path.name)
        page.wait_for_selector('#compare')
        page.evaluate('document.fonts.ready')
        for mode in range(2 if page.locator('.relation-nav').count() else 1):
            if mode:
                page.click('[data-topic=lab]')
            page.click('#compare')
            if path.stem=='moon':
                page.click('#phaseSteps button:nth-child(3)')
            page.click('#compare')
            page.wait_for_selector('.frames')
            assert page.locator('.still').count()==2
            if path.stem=='moon':
                assert '17%' in page.locator('figcaption').first.inner_text()
                assert '100%' in page.locator('figcaption').last.inner_text()
            for w,h in [(390,844),(320,568),(1366,768)]:
                page.set_viewport_size(dict(width=w,height=h))
                assert page.evaluate("""()=>['header','dialog'].every(s=>{
                  const el=document.querySelector(s);
                  return el.scrollWidth<=el.clientWidth+2;
                })"""),(path,w)
            page.click('.frame-actions button:last-child')
            page.click('#compare')
            page.click('.frame-actions button:first-child')
            assert page.locator('#compare').inner_text()=='図を記録'
    assert not errors,errors
    print('PASS compare and reset')
    browser.close()

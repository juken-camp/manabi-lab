"""Check the live captions, playback and two time scales in the division lesson."""
import os
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

base = sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4173/'
sizes = [(320,568), (375,667), (390,844), (430,932), (768,1024),
         (844,390), (1024,768), (1366,768), (1920,1080)]
with sync_playwright() as p:
    browser = p.webkit.launch(executable_path=p.webkit.executable_path) if os.getenv('WEBKIT') else p.chromium.launch(
        executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'))
    t = browser.new_page(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True)
    errors = []
    t.on('pageerror',lambda error: errors.append(str(error)))
    assert t.goto(base+'mitosis.html').status==200
    t.wait_for_selector('#divisionNote')
    t.evaluate('document.fonts.ready')
    t.evaluate(Path('tests/science.js').read_text(),'mitosis')
    t.reload()
    t.wait_for_selector('#divisionNote')
    t.evaluate('document.fonts.ready')
    for width,height in sizes:
        t.set_viewport_size(dict(width=width,height=height))
        t.evaluate("""()=>{
          const rect=selector=>document.querySelector(selector).getBoundingClientRect();
          const check=()=>{
            const caption=document.querySelector('#divisionNote');
            const box=caption.getBoundingClientRect();
            const line=parseFloat(getComputedStyle(caption).lineHeight);
            if(box.height>2*line+1||box.bottom>innerHeight||box.top<rect('#cv').bottom-1)
              throw Error('Caption '+innerWidth+' '+caption.innerText);
            if(rect('#divisionHeader').height>70||document.documentElement.scrollWidth>innerWidth+1)
              throw Error('Header '+innerWidth);
            for(const el of [controls,document.querySelector('aside')]){
              if(getComputedStyle(el).overflowY==='visible'&&el.scrollHeight>el.clientHeight+2)
                throw Error('Overlapping panels '+innerWidth);
            }
          };
          const notes=new Set();
          for(let phase=1;phase<=5;phase++){
            params.phase=phase;
            for(let pairs=0;pairs<3;pairs++){
              params.pairs=pairs;refresh();check();
            }
            notes.add(document.querySelector('#divisionNote').innerText);
          }
          if(notes.size!==5)throw Error('Stale caption');
          document.querySelector('#focus button:last-child').click();
          for(const btn of document.querySelectorAll('#cycles button')){btn.click();check()}
          document.querySelector('#focus button').click();
        }""")
    t.set_viewport_size(dict(width=390,height=844))
    t.reload()
    t.wait_for_selector('#check')
    assert t.evaluate('params.phase===1&&previous.disabled')
    t.tap('.quick-actions button:last-child')
    assert '2倍' in t.inner_text('#divisionNote')
    t.tap('.quick-actions button:last-child')
    assert '中央' in t.inner_text('#divisionNote')
    # Check the attachment using the actual animated SVG, including intermediate frames.
    samples=t.evaluate("""async()=>{
      await new Promise(resolve=>setTimeout(resolve,600));
      advance.click();
      let samples=0;
      const start=performance.now();
      do{
        await new Promise(requestAnimationFrame);
        for(const copy of cv.querySelectorAll('[data-copy]')){
          const {copy:j,side}=copy.dataset;
          const line=cv.querySelector('[data-thread="'+j+':'+side+'"]');
          const tip=line.getPointAtLength(line.getTotalLength());
          const center=copy.querySelector('circle');
          const p=new DOMPoint(center.cx.baseVal.value,center.cy.baseVal.value)
            .matrixTransform(copy.getCTM()).matrixTransform(line.getCTM().inverse());
          if(Math.hypot(tip.x-p.x,tip.y-p.y)>3.1)throw Error('detached spindle');
          if(tip.x>226&&tip.x<281)samples++;
        }
      }while(performance.now()-start<660);
      return samples;
    }""")
    assert samples>0
    t.tap('.quick-actions button:first-child')
    t.tap('.quick-actions button:first-child')
    assert t.evaluate('params.phase===2')
    t.tap('.warm')
    t.wait_for_function('params.phase===3',timeout=9000)
    t.tap('.warm')
    assert t.evaluate('interval===null')
    t.tap('.warm')
    t.tap('#check')
    assert t.evaluate('interval===null')
    t.tap('dialog form button')
    t.tap('.warm')
    t.wait_for_function('params.phase===5&&interval===null',timeout=13000)
    assert t.evaluate('model.cells===2&&advance.disabled')
    t.tap('.warm')
    assert t.evaluate('params.phase===1&&interval!==null')
    t.tap('#focus button:last-child')
    assert t.evaluate('interval===null')
    t.tap('#cycles button:last-child')
    assert '16' in t.inner_text('#cellCount')
    t.tap('#check')
    assert '3回' in t.inner_text('dialog')
    t.tap('.choice[data-i="1"]')
    assert '正解' in t.inner_text('#feedback')
    t.tap('#feedback button')
    t.tap('#focus button')
    t.tap('#check')
    assert '4本' in t.inner_text('dialog')
    assert not errors,errors
    print('PASS',browser.browser_type.name,len(sizes),'layouts, division, growth, playback and quizzes')
    browser.close()

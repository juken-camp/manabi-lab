"""Continuous blood flow, solubility spacing, and observations of the sky."""
import os
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

base = sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4173/'
sizes = [(320,568),(375,667),(390,844),(430,932),(768,1024),
         (844,390),(1024,768),(1366,768),(1920,1080)]
with sync_playwright() as p:
    browser = p.webkit.launch(executable_path=p.webkit.executable_path) if os.getenv('WEBKIT') else p.chromium.launch(
        executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'))
    t = browser.new_page(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True,
                         timezone_id='America/New_York')
    errors = []
    t.on('pageerror',lambda error: errors.append(str(error)))
    models=Path('tests/science.js').read_text()

    def visit(name):
        assert t.goto(base+name+'.html?view=lab').status==200
        t.wait_for_selector('.visual')
        t.evaluate('document.fonts.ready')
        t.evaluate(models,name)

    def resize(width,height):
        t.set_viewport_size(dict(width=width,height=height))
        t.evaluate('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))')

    visit('blood')
    t.tap('[data-stop="3"]')
    assert t.evaluate('!running && model.rich && params.index===3')
    t.tap('#speed button:last-child')
    snapshot="""()=>[tracer.getAttribute('transform'),...dots.map(e=>e.getAttribute('stroke-dashoffset'))]"""
    paused=t.evaluate(snapshot)
    t.tap('.quick-actions .warm')
    t.wait_for_function('params.index===4')
    t.tap('.quick-actions .warm')
    after=t.evaluate(snapshot)
    assert all(a!=b for a,b in zip(paused,after)) and len(after)==11
    t.wait_for_timeout(150)
    assert t.evaluate(snapshot)==after
    t.locator('[data-stop="8"]').press('Enter')
    assert t.evaluate('!running && !model.rich && params.index===8')
    t.emulate_media(reduced_motion='reduce')
    t.reload()
    t.wait_for_selector('#tracker')
    assert t.evaluate('!running && params.index===0')
    for w,h in sizes:
        resize(w,h)
        t.evaluate("""()=>{
          for(let i=0;i<count;i++){
            locate(i);refresh();
            const r=tracer.getBoundingClientRect(),box=cv.getBoundingClientRect();
            if(r.left<box.left||r.right>box.right||r.top<box.top||r.bottom>box.bottom)
              throw Error('Cell clipped at '+i);
            if(!document.querySelector('.summary').dataset.note)throw Error('Caption');
          }
        }""")

    visit('solubility')
    for w,h in sizes:
        resize(w,h)
        t.evaluate("""()=>{
          for(const btn of document.querySelectorAll('[data-m]')){
            btn.click();updateData();
            const form=document.querySelector('.formula'),table=document.querySelector('.vtab');
            if(table.getBoundingClientRect().top-form.getBoundingClientRect().bottom<16)
              throw Error('No gap '+innerWidth);
            if(form.scrollWidth>form.clientWidth+1 || table.offsetWidth>form.offsetWidth+1)
              throw Error('Table overflow '+innerWidth);
          }
        }""")

    resize(390,844)
    visit('sky')
    t.select_option('#preset','0')
    assert t.input_value('#clock')=='1320'
    assert '南' in t.inner_text('#skyStatus')
    t.tap('#trail')
    t.tap('#later')
    assert t.evaluate('sky.state.trail && sky.state.id==="2491"')
    t.tap('#jump')
    t.tap('.sky-hours button:first-child')
    assert t.input_value('#clock')=='0' and t.input_value('#date').endswith('01-16')
    t.evaluate('scrollTo(0,0)')
    t.select_option('#preset','0')
    t.select_option('#target','2061')
    pos=t.evaluate('()=>{const {x,y}=sky.data.byId[2491];return {x,y}}')
    t.locator('#cv').tap(position=pos)
    assert t.input_value('#target')=='2491'
    t.tap('#play')
    t.wait_for_function('sky.state.ms%3600000>0')
    t.tap('#play')
    time=t.evaluate('sky.state.ms')
    t.wait_for_timeout(300)
    assert t.evaluate('sky.state.ms')==time
    t.select_option('#preset','4')
    t.select_option('#city','0')
    north=t.evaluate('sky.data.byId[424].alt')
    t.select_option('#city','13')
    assert 16<north-t.evaluate('sky.data.byId[424].alt')<18
    t.select_option('#city','3')
    t.tap('#now')
    assert t.evaluate('Date.now()-sky.state.ms<301000 && sky.state.face===4')
    t.tap('#tonight')
    assert t.input_value('#clock')=='1200'
    for w,h in sizes:
        resize(w,h)
        t.evaluate("""()=>{
          const check=()=>{
            const cv=document.querySelector('#cv'),r=cv.getBoundingClientRect();
            const names=sky.labels.filter(l=>l.text);
            for(const [i,a] of names.entries()){
              if(a.x<a.hw-1||a.x>r.width-a.hw+1||a.y<a.hh-1||a.y>r.height-a.hh+1)
                throw Error('clipped '+a.text+' '+innerWidth);
              for(const b of names.slice(i+1)){
                if(Math.abs(a.x-b.x)<a.hw+b.hw&&Math.abs(a.y-b.y)<a.hh+b.hh)
                  throw Error('label collision '+a.text+' '+b.text);
              }
            }
            const o=sky.data.byId[sky.state.id];
            if(!o.inside||!o.shown)throw Error('missing target '+o.id+' '+innerWidth);
            if(!names.some(a=>a.text===o.name))throw Error('unlabeled '+o.name+' '+innerWidth);
            if(document.documentElement.scrollWidth>innerWidth+1)throw Error('overflow');
          };
          const preset=document.querySelector('#preset');
          for(let i=0;i<6;i++){
            preset.value=String(i);preset.dispatchEvent(new Event('change'));
            check();sky.change({face:4});check();
          }
        }""")
    assert not errors,errors
    print('PASS',browser.browser_type.name,'blood flow, concentration, sky controls and',len(sizes)*12,'sky maps')
    browser.close()

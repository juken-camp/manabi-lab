"""Check the lesson gallery and SVG labels across reproducible control states."""
import os
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

base = sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4173/'

with sync_playwright() as p:
    browser=(p.webkit.launch(executable_path=p.webkit.executable_path)
             if os.getenv('WEBKIT') else p.chromium.launch(
                 executable_path=os.getenv('CHROMIUM','/usr/bin/chromium')))
    page=browser.new_page(viewport=dict(width=393,height=852),has_touch=True,is_mobile=True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(base)
    page.wait_for_selector('.card')
    page.evaluate("""()=>{
      const art=id=>document.querySelector('a[href="'+id+'.html"] .art svg');
      const disks=[...art('venus').querySelectorAll('circle')].map(e=>e.getBBox());
      if(disks.length!==3)throw Error('Venus phases');
      for(const [i,disk] of disks.slice(1).entries()){
        if(disk.width<=disks[i].width || disk.x-disks[i].x-disks[i].width<20)
          throw Error('Venus size or separation');
      }
      const water=art('weather').querySelector('path').getBBox();
      if(art('weather').querySelector('circle').getBBox().x-water.x-water.width<20)
        throw Error('Drop and thermometer');
      const rim=art('sunpath').querySelector('path').getBBox();
      if(Math.abs(rim.width-2*rim.height)>.1)throw Error('Hemisphere outline');
      for(const head of [...art('blood').querySelectorAll('path')].slice(2,4)){
        const start=head.getPointAtLength(0),end=head.getPointAtLength(head.getTotalLength());
        if(Math.abs(start.y-end.y)>.1)throw Error('Arrow tilt');
      }
    }""")
    count=0
    for path in sorted(Path('lessons').glob('*.js')):
        page.goto(base+path.stem+'.html')
        if page.locator('[data-topic=lab]').count():page.click('[data-topic=lab]')
        page.wait_for_selector('svg#cv text')
        page.evaluate('document.fonts.ready')
        count+=page.evaluate("""()=>{
          const check=()=>{
            const rects=[...cv.querySelectorAll('text')].map(node=>({
              r:node.getBoundingClientRect(),label:node.textContent
            }));
            const frame=cv.getBoundingClientRect();
            const fail=msg=>{throw Error(location.pathname+' '+msg+' '+JSON.stringify(params))};
            rects.forEach(({r:a,label},i)=>{
              if(a.left<frame.left-.5||a.top<frame.top-.5||a.right>frame.right+.5||a.bottom>frame.bottom+.5)
                fail('clipped '+label);
              for(const {r:b,label:other} of rects.slice(0,i)){
                const dx=Math.min(a.right,b.right)-Math.max(a.left,b.left);
                const dy=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);
                // Allow for the empty ascent/descent in font bounding rectangles.
                if(dx>.5&&dy>2)fail(label+' intersects '+other);
              }
            });
          };
          check();
          const ratios=[0,1,.25,.5,.75,.1,.9,.33,.66,.05,.95,.4];
          ratios.forEach((ratio,index)=>{
            for(const group of controls.querySelectorAll('.seg')){
              if(group.offsetWidth)group.children[index%group.children.length].click();
            }
            for(const input of controls.querySelectorAll('input[type=range]')){
              if(!input.offsetWidth)continue;
              input.value=+input.min+ratio*(input.max-input.min);
              input.dispatchEvent(new Event('input'));
            }
            check();
          });
          return 1+ratios.length;
        }""")
    assert not errors,errors
    print('PASS gallery geometry and',count,'SVG label layouts')
    browser.close()

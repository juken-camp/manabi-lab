"""Verify borehole measurements against the plotted strata and the section."""
import os
import sys
from playwright.sync_api import sync_playwright

base = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:4173/'
sizes = [(320,568), (375,667), (390,844), (430,932), (768,1024),
         (844,390), (1024,768), (1366,768), (1920,1080)]
with sync_playwright() as p:
    browser = (p.webkit.launch(executable_path=p.webkit.executable_path) if os.getenv('WEBKIT')
               else p.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium')))
    page = browser.new_page(viewport=dict(width=390,height=844), is_mobile=True, has_touch=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    assert page.goto(base+'strata.html?view=lab').status == 200
    page.wait_for_selector('#calculations>span')
    page.evaluate('document.fonts.ready')
    page.tap('#level button:nth-child(2)')
    page.tap('#tilts button:nth-child(2)')
    assert page.evaluate('model.ash===22 && model.depth===21 && model.yB>model.yA')
    page.tap('#level button:first-child')
    assert page.evaluate('model.yA===model.yB')
    page.tap('#tilts button:last-child')
    assert page.evaluate('model.ash===25 && model.depth===18 && model.yB<model.yA')
    page.tap('.controls>.cbtn')
    assert page.evaluate('model.ash===19 && model.depth===24 && params.site===60')
    page.evaluate(r"""()=>{
      const check=(ok,what)=>{if(!ok)throw Error(JSON.stringify(params)+' '+what)};
      const near=(a,b)=>check(Math.abs(a-b)<.001,a+' != '+b);
      const ends=(path,start,end)=>{
        near(path.getPointAtLength(0).y,start);
        near(path.getPointAtLength(path.getTotalLength()).y,end);
      };
      for(let site=10;site<=100;site+=10)for(let slope=-10;slope<=10;slope++)for(let level=0;level<3;level++){
        Object.assign(params,{site,slope,level});
        refresh();
        const ground=40+site/20, ash=22+site*slope/100, depth=ground-ash;
        near(model.ash,ash);
        near(model.depth,depth);
        const eq=document.querySelector('#calculations').textContent.replace(/\s/g,'');
        check(eq==='A40−18＝22mB'+ground+'−'+Number(depth.toFixed(1))+'＝'+Number(ash.toFixed(1))+'m',eq);
        const y=z=>328-5.2*z;
        if(level===2){
          const markers=cv.querySelectorAll('circle[fill="#6bf1d5"]');
          near(markers[0].cy.baseVal.value,y(22));
          near(markers[1].cy.baseVal.value,y(ash));
          near(markers[1].cx.baseVal.value-markers[0].cx.baseVal.value,4.32*site);
          const surface=cv.querySelector('path[stroke="#6bf1d5"][fill="none"]');
          near(surface.getPointAtLength(surface.getTotalLength()*site/100).y,y(ash));
          continue;
        }
        for(const [name,g,h] of [['A',40,22],['B',ground,ash]]){
          const log=cv.querySelector('[data-log="'+name+'"]');
          const top=level===1?94:y(g), bed=top+5.2*(g-h);
          near(log.querySelector('path[fill="#6bf1d5"]').getPointAtLength(0).y,bed);
          ends(log.querySelectorAll('path[stroke="#ffc66b"]')[2],top,bed);
        }
        const link=cv.querySelector('path[stroke-dasharray]');
        if(level===0)ends(link,y(22),y(ash));
        else check(!link,'misleading line between different depth origins');
      }
    }""")
    for w,h in sizes:
        page.set_viewport_size(dict(width=w,height=h))
        page.evaluate("""()=>{
          for(const level of [0,1,2]){
            Object.assign(params,{site:90,slope:-9,level});
            refresh();
            for(const el of document.querySelectorAll('#ashRule,#calculations>span,.summary,.seg button')){
              if(el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1)
                throw Error(innerWidth+' overflow '+el.textContent);
            }
            if(document.documentElement.scrollWidth>innerWidth+1)throw Error('overflow '+innerWidth);
          }
        }""")
    assert not errors, errors
    browser.close()
    print('PASS strata presets, 630 plotted states and 9 screen sizes')

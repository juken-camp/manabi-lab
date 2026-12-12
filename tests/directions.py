"""Test the diagram and its correspondence to the observer's southern sky."""
import os
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

base=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4173/'
sizes=[(320,568),(375,667),(390,844),(430,932),(768,1024),(844,390),
       (1024,768),(1366,768),(1920,1080)]
with sync_playwright() as p:
    b=p.webkit.launch(executable_path=p.webkit.executable_path) if os.getenv('WEBKIT') else p.chromium.launch(
        executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'))
    t=b.new_page(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True)
    errors=[]
    t.on('pageerror',lambda e:errors.append(str(e)))
    assert t.goto(base).status==200
    t.fill('#query','星の見え方')
    t.tap('[href="stars.html"]')
    t.wait_for_selector('#ground text')
    t.evaluate('document.fonts.ready')
    t.evaluate(Path('tests/science.js').read_text(),'stars')
    # Drag the observer from midnight to dawn and Earth to the next quarter.
    def quarter_turn():
        x,y,r=t.evaluate('''()=>{
          const p=document.querySelector('[data-turn] circle');
          const matrix=p.getScreenCTM();
          return [matrix.e+matrix.a*p.cx.baseVal.value,matrix.f,matrix.a*p.cx.baseVal.value];
        }''')
        path=[(x,y),(x-r*.3,y-r*.7),(x-r,y-r)]
        if os.getenv('WEBKIT'):
            t.mouse.move(x,y);t.mouse.down()
            for a,b1 in path[1:]:
                t.mouse.move(a,b1,steps=4)
            t.mouse.up()
        else:
            client=t.context.new_cdp_session(t)
            for i,(a,b1) in enumerate(path):
                client.send('Input.dispatchTouchEvent',dict(type='touchStart' if i==0 else 'touchMove',
                                                            touchPoints=[dict(x=a,y=b1)]))
            t.wait_for_timeout(150)
            client.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
            client.detach()
    quarter_turn()
    assert t.evaluate('directions.state.hour===6')
    t.tap('#mode button:last-child')
    quarter_turn()
    assert t.evaluate('directions.state.month===3')
    t.evaluate('document.querySelector("#reset").click()')
    # Playwright WebKit's bounding_box for SVG text can report the SVG
    # origin. Tap the centre of the actual painted letter in CSS pixels.
    def tap_letter(panel,index):
        selector=f'#{panel} [data-star="{index}"] text'
        x,y=t.locator(selector).evaluate('e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}')
        t.touchscreen.tap(x,y)
        t.wait_for_function('i=>directions.state.star===i',arg=index,timeout=2500)
    # Trace the same star across the three cardinal directions.
    for i,direction in enumerate(['東の地平線','南の空','西の地平線','地平線の下']):
        t.tap('#times button:nth-child('+str(i+1)+')')
        assert direction in t.inner_text('#timeLabel')
        if i<3:
            x=t.locator('#ground [data-star="0"] text').evaluate('e=>+e.getAttribute("x")')
            assert abs(x-[33.8,230,426.2][i])<.1
        else:
            assert not t.locator('#ground [data-star="0"]').count()
    t.tap('#times button:nth-child(2)')
    tap_letter('ground',1)
    assert t.input_value('#target')=='1'
    t.tap('#after')
    assert '南中' in t.inner_text('#timeLabel')
    t.tap('#before')
    t.tap('#mode button:last-child')
    t.tap('#prev')
    assert t.input_value('#month')=='-1' and '1か月前' in t.inner_text('#dateLabel')
    t.tap('#next')
    t.tap('#next')
    assert '南中' in t.inner_text('#timeLabel')
    t.tap('#map [data-position="3"]')
    assert t.input_value('#month')=='3'
    tap_letter('map',3)
    assert '南中' in t.inner_text('#timeLabel')
    t.tap('#jump')
    t.tap('#readings button:first-child')
    assert '東の地平線' in t.inner_text('#timeLabel')
    t.tap('#jump')
    t.tap('#mode button:first-child')
    t.tap('#play')
    t.wait_for_function('directions.state.hour!==18')
    t.tap('#play')
    assert '再生' in t.inner_text('#play')
    t.evaluate('document.querySelector("#reset").click()')
    # SVG user coordinates are independent of display size.
    for year in [False,True]:
        for month in range(12):
            t.evaluate("""([year,month])=>{
              for(let hour=0;hour<24;hour++){
                directions.change({year,month,hour,star:month});
                const fail=msg=>{throw Error([year,month,hour,msg].join(' '))};
                for(const id of ['map','ground']){
                  const svg=document.getElementById(id),box=svg.viewBox.baseVal;
                  const nodes=[...svg.querySelectorAll('text')];
                  const rects=nodes.map(e=>e.getBBox());
                  for(const [i,a] of rects.entries()){
                    if(a.x<box.x||a.y<box.y||a.x+a.width>box.x+box.width||a.y+a.height>box.y+box.height)
                      fail('clipped '+nodes[i].textContent);
                    for(let j=0;j<i;j++){
                      const b=rects[j];
                      if(Math.min(a.x+a.width,b.x+b.width)-Math.max(a.x,b.x)>2 &&
                         Math.min(a.y+a.height,b.y+b.height)-Math.max(a.y,b.y)>4)
                        fail('collision '+nodes[i].textContent+' and '+nodes[j].textContent);
                    }
                  }
                }
                const stars=[...document.querySelectorAll('#ground [data-star]')];
                if(stars.length!==(hour%2?6:7))fail('visible stars');
                if(!year){
                  const origin=document.querySelector('#map > circle:last-of-type');
                  const x=+origin.getAttribute('cx'),y=+origin.getAttribute('cy');
                  for(const [i,name] of ['東','南','西'].entries()){
                    const label=[...document.querySelectorAll('#map text')].find(e=>e.textContent===name);
                    const angle=(month+hour/2+(1-i)*3)*Math.PI/6;
                    if(Math.abs(+label.getAttribute('x')-x-65*Math.cos(angle))>.01||
                       Math.abs(+label.getAttribute('y')-y+65*Math.sin(angle))>.01)fail(name);
                  }
                }
              }
            }""",[year,month])
    for w,h in sizes:
        t.set_viewport_size(dict(width=w,height=h))
        t.evaluate("""()=>{
          for(const year of [true,false])for(const hour of [0,1,6,12,18,23]){
            directions.change({year,hour,month:11,star:10});
            for(const el of document.querySelectorAll('.task,.tools,.controls,aside,.visual,main')){
              if(el.scrollWidth>el.clientWidth+2)throw Error('overflow '+innerWidth+' '+el.className);
            }
            const a=document.querySelector('#map').getBoundingClientRect();
            const b=document.querySelector('#ground').getBoundingClientRect();
            if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&
               Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)throw Error('panels overlap');
          }
        }""")
    assert not errors,errors
    print('PASS',b.browser_type.name,'directions, 3456 star positions, 576 diagrams, 9 screen sizes')
    b.close()

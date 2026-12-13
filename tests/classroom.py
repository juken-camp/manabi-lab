"""Exercise grouped navigation and the diagrams students read during an experiment."""
import os
import sys
from playwright.sync_api import sync_playwright

base=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4173/'
sizes=[(320,568),(375,667),(390,844),(430,932),(768,1024),
       (844,390),(1024,768),(1366,768),(1920,1080)]

with sync_playwright() as p:
    browser=p.webkit.launch(executable_path=p.webkit.executable_path) if os.getenv('WEBKIT') else p.chromium.launch(
        executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'))
    t=browser.new_page(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True)
    errors=[]
    t.on('pageerror',lambda e:errors.append(str(e)))

    def visit(name):
        assert t.goto(base+name+'.html?view=lab').status in (200,304)
        t.wait_for_selector('.visual')
        t.evaluate('document.fonts.ready')

    def layouts():
        for w,h in sizes:
            t.set_viewport_size(dict(width=w,height=h))
            t.evaluate("""()=>{
              if(document.documentElement.scrollWidth>innerWidth+1)throw Error('page '+innerWidth);
              for(const el of document.querySelectorAll('.brand,.card,.summary,.task button,.quick-actions button')){
                if(el.scrollWidth>el.clientWidth+1)throw Error('overflow '+el.textContent+innerWidth);
              }
              const rect=s=>document.querySelector(s).getBoundingClientRect();
              if(document.querySelector('.brand')){
                const a=rect('.brand span'),b=rect('.brand small');
                if(b.left<a.right||b.bottom<a.top||b.top>a.bottom)throw Error('brand');
              }
            }""")
        t.set_viewport_size(dict(width=390,height=844))

    assert t.goto(base).status==200
    assert t.locator('#grid a').count()==42
    assert not t.locator('main select,main input,main button,.new,.meta').count()
    layouts()
    t.tap('#lesson-induction')
    t.tap('#explore')
    t.wait_for_selector('[data-grip="magnet"]')
    t.tap('a.home')
    t.wait_for_selector('#lesson-induction')
    t.wait_for_function("""()=>{
      const r=document.querySelector('#lesson-induction').getBoundingClientRect();
      return r.y>=0 && r.bottom<=innerHeight;
    }""")
    t.tap('#lesson-induction')
    t.tap('#explore')
    t.wait_for_selector('#position')
    t.evaluate("""()=>{
      for(const pole of [0,1])for(const turns of [0,1,2])for(const dir of [1,-1]){
        const expected=dir*(pole?-1:1);
        previous=50;
        Object.assign(params,{position:50+dir,pole,turns});refresh();
        const path=cv.querySelector('[data-current]');
        if(+path.dataset.current!==expected||Math.sign(model.signal)!==expected)throw Error('direction');
        const a=path.getPointAtLength(0),b=path.getPointAtLength(path.getTotalLength());
        if(Math.hypot(a.x-b.x,a.y-b.y)>.01)throw Error('open circuit');
        const field=cv.querySelector('#fieldLines').outerHTML;
        still();
        if(cv.querySelector('#fieldLines').outerHTML!==field)throw Error('field lost on stop');
        if(model.signal!==0||cv.querySelector('#flow'))throw Error('stationary current');
      }
    }""")
    t.evaluate('''()=>{
      for(const pole of [0,1]){
        let last=0;
        for(let position=0;position<=100;position++){
          Object.assign(params,{pole,position});still();
          const width=+cv.querySelector('rect[y="314"][fill="'+blue+'"]').getAttribute('width');
          if(width<=last||width>168||model.signal!==0)throw Error('field strength '+position);
          last=width;
        }
      }
    }''')
    t.tap('.controls>.cbtn')
    t.tap('.quick-actions button:first-child')
    t.wait_for_selector('[data-current="1"]')
    t.wait_for_function('params.position===100 && !document.querySelector("#flow")')
    t.tap('.quick-actions button:last-child')
    t.wait_for_selector('[data-current="-1"]')
    t.tap('.quick-actions button:last-child')
    assert t.evaluate('model.signal===0')
    layouts()

    visit('blood')
    for index,label in [(1,'肺循環'),(6,'体循環')]:
        t.tap(f'[data-start="{index}"]')
        assert t.evaluate('model.route')==label
        t.tap(f'[data-stop="{index}"]')
        for i in range(4):
            assert t.evaluate('model.route')==label
            t.tap('.quick-actions button:last-child')
        assert t.evaluate('model.route')=='心臓の中'
    layouts()

    visit('light')
    for index in range(3):
        t.tap(f'#angleKeys button:nth-child({index+1})')
        assert t.evaluate('params.focus')==index
    t.evaluate("""()=>{
      for(let side=0;side<2;side++)for(let angle=0;angle<90;angle++){
        Object.assign(params,{angle,side});refresh();
        if((model.out===null)!==(side===1&&angle>=49))throw Error('total reflection');
        [angle,angle,model.out].forEach((v,i)=>{
          const arc=cv.querySelector('[data-angle="'+i+'"] path:last-child');
          if(!v){if(arc)throw Error('extra arc');return}
          const a=arc.getPointAtLength(0),b=arc.getPointAtLength(arc.getTotalLength());
          const r=Math.abs(200-a.y);
          if(Math.abs(a.x-300)>.01||Math.sign(a.y-200)!==(i===2?1:-1)||
             Math.sign(b.x-300)!==(i===0?-1:1)||Math.sign(b.y-200)!==(i===2?1:-1)||
             Math.abs(arc.getTotalLength()/r*180/Math.PI-v)>.08)throw Error('arc '+i+' '+v);
        });
      }
    }""")
    layouts()
    for name in ['energy','force','lens','motion','sunpath','light','induction']:
        visit(name)
        for mode in ['#modeSeg button:first-child','#modeSeg button:last-child']:
            if t.locator(mode).count():
                t.locator(mode).click()
            for tab in ['data','explain' if name=='lens' else 'ex']:
                t.locator(f'[data-tab="{tab}"]').click()
                body=t.locator('body').inner_text()
                for term in ['sinθ','cosθ','mgh','½mv','1/a','発展式','磁束','赤緯','加速度','U＋K','sin 入射角']:
                    assert term not in body,(name,term)
    assert not errors,errors
    browser.close()
    print('PASS grouped catalog, 12 current directions, both circuits, 180 light paths and lesson text')

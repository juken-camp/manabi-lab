"""Exercise the initial experiment of every lesson, including its connection to the full lab."""
from playwright.sync_api import sync_playwright
import sys, os

base=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:4173/'
sizes=[(320,568),(390,844),(768,1024),(844,390),(1366,768),(1920,1080)]
with sync_playwright() as p:
    b=p.webkit.launch(executable_path=p.webkit.executable_path) if os.getenv('WEBKIT') else p.chromium.launch(executable_path='/usr/bin/chromium')
    t=b.new_page(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True)
    t.set_default_timeout(10000)
    errors=[]
    t.on('pageerror',lambda e:errors.append(str(e)))
    t.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
    t.goto(base)
    urls=t.locator('#grid a').evaluate_all('a=>a.map(e=>e.href)')
    assert len(urls)==42
    count=0
    for url in urls:
        key=url.split('/')[-1].split('.')[0]
        try:
            t.goto(url)
            t.wait_for_selector('#scene')
            t.evaluate('document.fonts.ready')
            for w,h in sizes:
                t.set_viewport_size(dict(width=w,height=h))
                t.evaluate("""()=>{
                  for(const el of document.querySelectorAll('html,header,main,.first section,.first button,#explore')){
                    if(el.scrollWidth>el.clientWidth+1)throw Error('width '+innerWidth+' '+el.className);
                  }
                  if(document.querySelector('#scene').clientHeight<135)throw Error('short diagram');
                }""")
            t.set_viewport_size(dict(width=390,height=844))
            count+=t.evaluate("""()=>{
              const q=s=>document.querySelector(s), pics=new Set();
              let n=0;
              function check(){
                const scene=q('#scene');
                if(/undefined|NaN|Infinity/.test(scene.innerHTML+document.body.innerText))throw Error('invalid number');
                if(!q('.f-result strong').textContent||!q('.f-result p').textContent)throw Error('empty result');
                const frame=scene.getBoundingClientRect();
                const labels=[...scene.querySelectorAll('text')];
                for(const [i,el] of labels.entries()){
                  const a=el.getBoundingClientRect();
                  if(a.x<frame.x-2||a.right>frame.right+2||a.y<frame.y-3||a.bottom>frame.bottom+3)throw Error('clipped '+el.textContent);
                  for(const other of labels.slice(i+1)){
                    const b=other.getBoundingClientRect();
                    if(Math.min(a.right,b.right)>Math.max(a.x,b.x)+1&&Math.min(a.bottom,b.bottom)>Math.max(a.y,b.y)+4)throw Error('overlap '+el.textContent+' '+other.textContent);
                  }
                }
                pics.add(scene.innerHTML);n++;
              }
              for(const mode of [null,...document.querySelectorAll('.f-tabs button')]){
                mode?.click();
                const input=q('#dial');
                if(input)for(let j=+input.min;j<=+input.max;j++){
                  input.value=j;input.dispatchEvent(new Event('input'));check();
                }
                for(const btn of document.querySelectorAll('.f-picks button')){btn.click();check()}
              }
              if(pics.size<2)throw Error('unchanged');
              return n;
            }""")
            if key=='stars':
                t.tap('.f-tabs button:first-child')
                t.tap('#runNight')
                t.wait_for_function('document.querySelector("#dial").value=="-5"')
                t.tap('#runNight')
                assert '一晩の動き' in t.inner_text('#runNight')
                def position(offset):
                    return t.eval_on_selector('#dial','''(e,v)=>{
                      e.value=v;
                      e.dispatchEvent(new Event('input'));
                      const star=document.querySelector('#scene > circle:last-of-type');
                      return [+star.getAttribute('cx'),+star.getAttribute('cy')];
                    }''',offset)
                path=[position(h) for h in range(-6,7)]
                assert all(l[0]<r[0] for l,r in zip(path,path[1:]))
                assert min(path,key=lambda xy:xy[1])==path[6]
                t.tap('.f-tabs button:nth-child(2)')
                assert [position(m) for m in range(-3,4)]==path[::2]
                assert t.inner_text('.f-result strong')=='西に沈む'
                for mode in [1,2]:
                    t.tap(f'.f-tabs button:nth-child({mode})')
                    for i,expected in enumerate(['東','真南','西'] if mode==1 else ['東寄り','真南','西寄り']):
                        t.tap(f'.f-picks button:nth-child({i+1})')
                        assert t.inner_text('.f-result strong').startswith(expected)
            if os.getenv('LINKS'):
                t.tap('#explore')
                t.wait_for_selector('.visual:visible,#relations:visible')
                if key=='stars':
                    assert t.evaluate('directions.state.year && directions.state.month===1 && directions.state.hour===0')
        except Exception as e:
            print(key,str(e)[:280],flush=True)
            errors.append(key)
    b.close()
    print('42 introductions',count,'settings',errors)
    assert not errors

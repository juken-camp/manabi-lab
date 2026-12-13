"""New units: replay, endpoints, rounding, relative motion and compact layouts."""
from pathlib import Path
import os
import sys
from playwright.sync_api import sync_playwright

base = sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4173/'
sizes = [(320,568),(375,667),(390,844),(430,932),(768,1024),
         (844,390),(1024,768),(1366,768),(1920,1080)]
with sync_playwright() as p:
    b = (p.webkit.launch(executable_path=p.webkit.executable_path) if os.getenv('WEBKIT')
         else p.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium')))
    t=b.new_page(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True)
    errors=[]
    t.on('pageerror',lambda error:errors.append(str(error)))
    t.set_default_timeout(10000)
    for key,query in [('heat','電力量'),('ratio','もとにする量'),('journey','旅人算')]:
        t.set_viewport_size(dict(width=390,height=844))
        # On a repeat visit WebKit may expose the server's cache revalidation.
        assert t.goto(base).status in (200,304)
        t.fill('#query',query)
        t.tap('a[href="'+key+'.html"]')
        t.wait_for_selector('#cv text')
        t.evaluate('document.fonts.ready')
        t.evaluate(Path('tests/science.js').read_text(),key)
        t.evaluate('actions.at(-1).click()')
        if key=='heat':
            t.tap('.controls .warm')
            t.wait_for_function('params.elapsed>4')
            t.tap('.controls .warm')
            frozen=t.evaluate('params.elapsed')
            t.wait_for_timeout(200)
            assert 0<frozen<120 and t.evaluate('params.elapsed')==frozen
            t.tap('.controls .warm')
            t.wait_for_function('params.elapsed>120')
            assert t.evaluate('model.A.seconds===120 && model.B.seconds>120')
            t.wait_for_function('params.elapsed===null')
            assert t.evaluate('model.A.temp===model.B.temp')
        if key=='ratio':
            assert t.evaluate("""()=>{
              let n=0;
              for(let amountA=10;amountA<=200;amountA+=5)
                for(let amountB=10;amountB<=200;amountB+=5){
                  const a=quantities({mode:0,basis:0,amountA,amountB});
                  const b=quantities({mode:0,basis:1,amountA,amountB});
                  if(Math.abs(a.rate*b.rate-1)>1e-9)throw Error('ratio');
                  n++;
                }
              return n;
            }""")==1521
        if key=='journey':
            t.tap('.controls .warm')
            t.wait_for_function('interval===null && model.event===params.time')
            assert t.evaluate('params.time===4 && model.a===model.b')
            t.tap('#mode button:nth-child(2)')
            t.tap('.cbtn:not(.warm)')
            assert t.evaluate('Math.abs(params.time-6)<1e-8 && Math.abs(model.a-model.b)<1e-8')
            # Independent constant-speed solutions for crossings before, during
            # or after A's break. Ignore t=0 and waiting at the shared finish.
            count=t.evaluate("""()=>{
              let n=0;
              for(let d=300;d<=1200;d+=100)for(let a=40;a<=120;a+=10)for(let b=40;b<=120;b+=10)
              for(let rest=0;rest<=6;rest++)for(let mode=0;mode<=2;mode++)
              for(let delay=1;delay<=(mode===1?6:1);delay++){
                const p={distance:d,speedA:a,speedB:b,rest,mode,delay},r=trip(p);
                const near=(x,y)=>{if(!(Math.abs(x-y)<1e-7))throw Error(JSON.stringify({p,r,x,y}))};
                if(mode===2){
                  near(r.average,2*d/(d/a+d/b+rest));near(position(r.A,r.end),0);
                }else{
                  const mid=d/(2*a), sign=mode===1?1:-1;
                  const offset=mode===1?-b*delay:d;
                  const candidates=[];
                  for(const [lo,hi,v,x] of [[0,mid,a,0],[mid,mid+rest,0,d/2],[mid+rest,d/a+rest,a,-a*rest]]){
                    if(v===sign*b)continue;
                    const t=(offset-x)/(v-sign*b);
                    if(t>0 && t>=lo-1e-8 && t<=hi+1e-8 && (!mode||t>=delay)&&t<=r.endB+1e-8)candidates.push(t);
                  }
                  if(candidates.length){
                    if(r.event===null)throw Error('missing event');
                    near(r.event,Math.min(...candidates));
                    near(position(r.A,r.event),position(r.B,r.event));
                  }else if(r.event!==null)throw Error('extra event '+JSON.stringify(p));
                }
                n++;
              }
              return n;
            }""")
            assert count==45360
        for w,h in sizes:
            t.set_viewport_size(dict(width=w,height=h))
            t.evaluate("""key=>{
              const cases={
                heat:[{timeA:0,powerA:60,timeB:360,powerB:10},{massA:300,massB:100,powerB:60,timeA:360}],
                ratio:[{mode:0,amountA:10,amountB:200},{mode:0,amountA:195,amountB:190},
                       {mode:1,givenBase:200,percent:200},{mode:2,givenPart:200,percent:25}],
                journey:[0,1,2].map(mode=>({mode,time:11.111,distance:1200,speedA:110,speedB:100,rest:3}))
              };
              for(const state of cases[key]){
                Object.assign(params,state);refresh();
                for(const e of document.querySelectorAll('.seg button,.summary,.visual,#travelled span,.controls,.task')){
                  if(!e.offsetWidth)continue;
                  const fail=()=>{throw Error(key+' '+innerWidth+' '+e.textContent)};
                  if(e.scrollWidth>e.clientWidth+1)fail();
                  if(e.matches('#travelled span')&&e.offsetHeight>parseFloat(getComputedStyle(e).lineHeight)+2)fail();
                }
                if(document.documentElement.scrollWidth>innerWidth+1)throw Error('overflow '+innerWidth);
              }
            }""",key)
        print('PASS',key,b.browser_type.name,'9 sizes',flush=True)
    b.close()
    assert not errors,errors

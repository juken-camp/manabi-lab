"""From repository root: python tests/browser.py [base URL]. Serve static files on 4173."""
import os
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4173/'
SCREENS = [(1366,768),(390,844),(768,1024),(844,390),(320,568),(1920,1080)]
models=Path('tests/science.js').read_text()
problems=[]
def require(test, why):
    if not test: raise AssertionError(why)

exercise="""async () => {
  const frame=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  const seen=new Set();
  const visible=e=>e.offsetWidth>0&&e.offsetHeight>0&&!e.disabled;
  async function controls(){
    for(const el of document.querySelectorAll('.controls input,.controls .toggle,.controls .cbtn,.controls select,.controls .seg button')){
      if(!visible(el)||seen.has(el)||el.matches('#modeSeg button'))continue;
      seen.add(el);
      if(el.tagName==='INPUT'){
        const v=el.value;
        for(const x of [el.min,el.max,v]) {
          el.value=x;el.dispatchEvent(new Event('input'));await frame();
        }
      }else if(el.tagName==='SELECT'){
        for(const option of el.options){el.value=option.value;el.dispatchEvent(new Event('change'))}
      }else{
        el.click();await frame();
        if(el.matches('.toggle')||el.textContent.includes('一時停止'))el.click();
      }
    }
  }
  await controls();
  for(const b of document.querySelectorAll('#modeSeg button')){b.click();await frame();await controls()}
  for(const b of document.querySelectorAll('.tabbar button')){
    b.click();await frame();
    if(!document.querySelector('.panelbody').innerText.trim())throw Error('empty panel');
  }
  if(document.querySelector('#qstart')){
    document.querySelector('#qstart').click();
    for(let i=0;i<6;i++){

      const q=QBANK[quiz.order[quiz.idx]];
      document.querySelector('.quiz-opt[data-i="'+q.a+'"]').click();
      document.querySelector('#qnext').click();
    }
    if(document.querySelector('.score').textContent!=='6/6')throw Error('quiz score');
    document.querySelector('#qretry').click();
  }
  document.querySelector('.tabbar button')?.click();
  return seen.size;
}"""
layout="""() => {
  const issues=[];
  for(const sel of ['header','main','.visual','.stage','.controls','aside','.panelbody','.task','.tools','#cv']){
    const e=document.querySelector(sel);
    if(e&&e.clientWidth&&e.scrollWidth>e.clientWidth+2)issues.push(sel+' overflow '+(e.scrollWidth-e.clientWidth));
  }
  if(document.documentElement.scrollWidth>innerWidth+1)issues.push('page overflow');
  for(const el of document.querySelectorAll('.controls,aside')){
    if(getComputedStyle(el).overflowY==='visible'&&el.scrollHeight>el.clientHeight+2)
      issues.push(el.tagName+' content outside panel');
  }
  const home=document.querySelector('header .home'),back=home?.querySelector('span');
  if(back?.clientHeight){
    const mid=node=>node.getBoundingClientRect().top+node.getBoundingClientRect().height/2;
    if(Math.abs(mid(home)-mid(back))>1)issues.push('back label not centered');
  }
  for(const slider of document.querySelectorAll('.sl input[type=range]')){
    if(!slider.offsetWidth)continue;
    const pct=parseFloat(slider.style.getPropertyValue('--p'));
    const span=slider.max-slider.min;
    const expected=span?(slider.value-slider.min)/span*100:0;
    if(!Number.isFinite(pct)||Math.abs(pct-expected)>1)issues.push('track '+slider.id+' '+pct+' vs '+expected);
  }
  const r=document.querySelector('#cv')?.getBoundingClientRect();
  if(r&&(r.width<220||r.height<120))issues.push([r.width,r.height]);
  if(document.body.innerText.match(/NaN|undefined|Infinity/))issues.push('nonfinite');
  if(document.querySelector('svg#cv')?.innerHTML.match(/NaN|undefined|Infinity/))issues.push('svg');
  return issues;
}"""
def run(browser,w,h):
    touch=w<=900
    t=browser.new_page(viewport=dict(width=w,height=h),has_touch=touch,is_mobile=touch,device_scale_factor=2 if w<500 else 1)
    if os.environ.get('SYSTEM_TLS_FETCH'):
        # Optional adapter for managed browsers with a separate system trust store.
        from urllib.request import urlopen
        from functools import lru_cache
        @lru_cache(maxsize=128)
        def fetch(url):
            with urlopen(url,timeout=20) as response:
                require(response.status==200,url)
                return response.read(),response.headers['Content-Type']
        def system_tls(route):
            url=route.request.url
            if not url.startswith(BASE):
                route.abort()
                problems.append((w,url,'unexpected external request'))
                return
            body,mime=fetch(url)
            route.fulfill(body=body,content_type=mime)
        t.route('https://**/*',system_tls)
    t.set_default_timeout(8500)
    t.on('pageerror',lambda e:problems.append((w,t.url,str(e))))
    t.on('console',lambda m:problems.append((w,t.url,m.text[:160])) if m.type=='error' else None)
    t.on('response',lambda r:problems.append((w,r.url,r.status)) if r.status>=400 else None)
    def goto(path):
        r=t.goto(BASE+path,timeout=30000)
        require(r.status in (200,304),str(r.status))
    def press(sel):
        el=t.locator(sel).first
        if touch:el.tap()
        else:el.click()
    def check():
        issues=t.evaluate(layout)
        require(not issues,issues)
    goto('')
    check()
    links=t.locator('#grid a').evaluate_all('(els)=>els.map(a=>a.getAttribute("href"))')
    require(sorted(links)==sorted(f.name for f in Path('.').glob('*.html') if f.stem!='index'),'catalog')
    require(len(links)==37,'lesson count')
    require(t.locator('.art svg').count()==len(links),'illustrations')
    require(t.evaluate('''[...document.querySelectorAll('.art svg')].every(svg=>{
      const b=svg.getBBox(),v=svg.viewBox.baseVal;
      return b.width>0 && b.height>0 && b.x>=0 && b.y>=0 &&
        b.x+b.width<=v.width && b.y+b.height<=v.height;
    })'''),'illustration outside viewBox')
    for grade in ('1','2','3'):
        t.select_option('#grade',grade)
        for name,grades in [('number','13'),('pressure','23'),('chance','12'),('moving','23'),('circle','3'),('equation','2')]:
            require(bool(t.locator('#grid [href="'+name+'.html"]').count())==(grade in grades),name+' grade '+grade)
    t.select_option('#grade','')
    press('#history')
    press('dialog button')
    press('#fields button:nth-child(4)')
    require(t.locator('#grid a').count()==4,'biology')
    t.select_option('#grade','3')
    require(t.locator('#grid a').count()==2,'grade')
    t.fill('#query','test-nothing')
    press('#empty button')
    t.fill('#query','オーム')
    require(t.locator('[href="circuit.html"]').count()==1,'search')
    t.fill('#query','')
    total=0
    print('START',w,h,len(links),flush=True)
    for href in links:
        try:
            goto(href)
            t.wait_for_selector('#check')
            t.wait_for_timeout(100)
            check()
            if os.environ.get('CAPTURES'):
                t.screenshot(path=os.environ['CAPTURES']+'/'+str(w)+'-'+href+'.png')
            if t.locator('#wide').is_visible():
                press('#wide')
                check()
                if w>=950:
                    press('#settings')
                    require(t.locator('.controls').is_visible(),'wide controls')
                    check()
                    press('#settings')
                press('#wide')
            else:
                require(t.locator('#jump').is_visible(),'panel navigation')
            require(not t.locator('#zoomCtl').count(),'unexpected zoom controls')
            require(t.evaluate('''document.querySelector('#cv').dispatchEvent(
                new WheelEvent('wheel',{bubbles:true,cancelable:true,deltaY:40}))'''),'wheel hijacked')
            if t.locator('#help').count():
                press('#help')
                press('dialog button')
            if w in [1366,390,768]:
                if t.locator('g[data-grip]').count():
                    points=t.locator("g[data-grip]").evaluate_all("(els)=>els.map(el=>el.dataset.grip)")
                    for key in points:
                        handle=t.locator('g[data-grip="'+key+'"]')
                        box=handle.bounding_box()
                        x=box['x']+box['width']/2
                        y=box['y']+box['height']/2
                        before=t.evaluate('JSON.stringify(params)')
                        dx,dy={'DE':(0,24),'B':(-24,24),'angle':(-24,20)}.get(key,(30,0))
                        if touch and not os.environ.get('WEBKIT'):
                            client=t.context.new_cdp_session(t)
                            for kind,coords in [('touchStart',[(x,y)]),('touchMove',[(x+dx,y+dy)]),('touchEnd',[])]:
                                if kind=='touchEnd':t.wait_for_timeout(155)
                                client.send('Input.dispatchTouchEvent',dict(type=kind,touchPoints=[dict(x=a,y=b) for a,b in coords]))
                            client.detach()
                        else:
                            t.mouse.move(x,y);t.mouse.down();t.mouse.move(x+dx,y+dy,steps=5);t.mouse.up()
                        require(before!=t.evaluate('JSON.stringify(params)'),key+' drag')
                        require(t.evaluate('dragging===null'),'pan conflict')
                if href=='induction.html':
                    t.wait_for_timeout(350)
                    t.evaluate('()=>{params.position=50;still()}')
                    press('.controls .cbtn')
                    t.wait_for_function('model.emf>0')
                    press('.controls .cbtn')
                    require(t.evaluate('model.emf===0'),'magnet stop')

                if href=='solar.html':
                    t.select_option('.controls select','5')
                    require(t.locator('#cName').inner_text()=='土星','planet selection')
                    t.select_option('.controls select','-2')
                if href=='circuit.html':
                    pos=t.evaluate('() => ({x:switchPoint.x,y:switchPoint.y})')
                    t.locator('#cv').click(position=pos)
                    require(t.evaluate('!closed'),'switch')
                    press('#tgSw')
                if href=='sound.html' and not os.environ.get('WEBKIT'):
                    press('#tgSnd')
                    require(t.evaluate('sndOn && !!oscB && !!AU'),'Web Audio')
                    press('#tgSnd')
                if href=='motion.html':
                    press('.warm')
                    t.wait_for_timeout(250)
                    require(t.evaluate('params.time>3'),'motion play')
                    press('.warm')
                if t.locator('.controls input:visible').count():
                    el=t.locator('.controls input:visible').first
                    el.focus()
                    el.press('Home')
                    el.press('End')
                if href=='force.html':
                    before=t.evaluate('JSON.stringify(F1)')
                    x,y=t.evaluate('''()=>{const r=cv.getBoundingClientRect(),p=v2p(F1);return [r.left+VST.ox+p.x*VST.s,r.top+VST.oy+p.y*VST.s]}''')
                    t.mouse.move(x,y);t.mouse.down();t.mouse.move(x+35,y+35,steps=5);t.mouse.up()
                    require(before!=t.evaluate('JSON.stringify(F1)'),'drag')
                total+=t.evaluate(exercise)
                check()
                goto(href)
                t.evaluate(models,href[:-5])
            press('#check')
            correct=t.evaluate("Lessons.find(l=>location.pathname.endsWith(l.id+'.html')).answer")
            press('.choice[data-i="'+str((correct+1)%3)+'"]')
            require(t.evaluate('LabStore.read("'+href[:-5]+'")')=='review','review')
            press('#retry')
            press('.choice[data-i="'+str(correct)+'"]')
            require(t.evaluate('LabStore.read("'+href[:-5]+'")')=='done','done')
            press('#feedback button')
            if href=='circuit.html':
                press('.home')
                press('#resume')
                t.wait_for_selector('#tgSw')
                require(t.locator('#check').inner_text().endswith('確認済み'),'persist')

        except Exception as e:
            problems.append((w,href,str(e)[:250]))
            print('FAIL',problems[-1],flush=True)
    press('a.home')
    t.wait_for_selector('#resume')
    require(t.locator('#resume').get_attribute('href')==links[-1],'resume')
    require(t.locator('#count').inner_text()==f'{len(links)} / {len(links)}','progress')
    print('END',w,h,'controls',total,'record',t.locator('#count').inner_text(),flush=True)
    t.close()
with sync_playwright() as p:
    browser=p.webkit.launch(executable_path=p.webkit.executable_path) if os.environ.get('WEBKIT') else p.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--enable-unsafe-swiftshader'])
    for w,h in SCREENS:
        if os.environ.get('WIDTHS') and str(w) not in os.environ['WIDTHS'].split(','):continue
        run(browser,w,h)
    browser.close()
print('ISSUES',len(problems))
for issue in problems[:40]:print(issue)
sys.exit(bool(problems))

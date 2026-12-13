"""Run with the same server and Playwright setup as browser.py."""
import os
import sys
from playwright.sync_api import sync_playwright

base = sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4173/'
sizes = [(320,568),(375,667),(393,852),(430,932),(768,1024),(844,390),
         (1024,768),(1366,768),(1920,1080)]
with sync_playwright() as p:
    if os.getenv('WEBKIT'):
        browser = p.webkit.launch(executable_path=p.webkit.executable_path)
    else:
        browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'))
    page = browser.new_page(is_mobile=True,has_touch=True)
    errors = []
    page.on('pageerror',lambda error: errors.append(str(error)))

    def painted():
        page.evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))')

    assert page.goto(base).status==200
    page.wait_for_selector('.card')
    page.evaluate('document.fonts.ready')
    page.evaluate("""()=>{
      const art=id=>document.querySelector('a[href="'+id+'.html"] .art svg');
      // A star cannot be visible through the unlit part of the Moon.
      const circles=[...art('moon').querySelectorAll('circle')];
      const disk=circles.reduce((a,b)=>a.r.baseVal.value>b.r.baseVal.value?a:b);
      for(const star of circles.filter(p=>p.r.baseVal.value<3)){
        if(Math.hypot(star.cx.baseVal.value-disk.cx.baseVal.value,
                      star.cy.baseVal.value-disk.cy.baseVal.value)<disk.r.baseVal.value+star.r.baseVal.value)
          throw Error('Star on lunar disk');
      }
      // Check all four sides of the tilted square, including its angle at the hypotenuse.
      const square=art('pythagoras').querySelectorAll('path')[1];
      const point=i=>square.getPointAtLength(i*square.getTotalLength()/4);
      const d=(i,j)=>Math.hypot(point(i).x-point(j).x,point(i).y-point(j).y);
      for(let i=0;i<4;i++){
        if(Math.abs(d(i,i+1)-Math.hypot(30,40))>.1)throw Error('Square side');
      }
      if(Math.abs(d(0,2)-Math.SQRT2*d(0,1))>.1)throw Error('Square diagonal');
    }""")
    for w,h in sizes:
        page.set_viewport_size(dict(width=w,height=h))
        painted()
        page.evaluate("""()=>{
          const cards=[...document.querySelectorAll('.card')];
          if(cards.length!==42)throw Error('Missing card');
          for(const card of cards){
            const p=card.querySelector('.caption p');
            if(p.offsetHeight>2*parseFloat(getComputedStyle(p).lineHeight)+1||
               card.scrollWidth>card.clientWidth+1)throw Error(innerWidth+' '+card.pathname);
          }
        }""")

    assert page.goto(base+'circuit.html?view=lab').status==200
    page.wait_for_selector('.visual')
    page.evaluate("cv.style.display='none'")
    painted()
    page.evaluate("cv.style.display=''")
    for w,h in sizes:
        page.set_viewport_size(dict(width=w,height=h))
        for name in ['single','series','parallel','combo1','combo2']:
            page.evaluate("m=>document.querySelector('[data-m='+m+']').click()",name)
            painted()
            page.evaluate("""()=>{
              const fail=why=>{throw Error(innerWidth+' '+mode+' '+why)};
              for(const el of document.querySelectorAll('header,.tools,.summary,.wiring,.visual,main')){
                if(el.scrollWidth>el.clientWidth+1)fail('overflow '+el.className);
              }
              if(new Set([...document.querySelectorAll('.wiring button')].map(el=>el.offsetTop)).size>1)
                fail('modes wrap');
              for(const el of document.querySelectorAll('.summary dd')){
                if(el.clientHeight>parseFloat(getComputedStyle(el).lineHeight)+1)fail('split metric');
              }
              const c=build(),pos=layoutCircuit(c,cw,ch);
              if(Math.abs(pos.x+pos.scale*c.sw.x-switchPoint.x)>2)fail('switch not aligned');
              const x=(pos.x+pos.scale*c.bulbs[0].x)*DPR,y=(pos.y+pos.scale*c.bulbs[0].y)*DPR;
              if(ctx.getImageData(x,y,1,1).data[0]<50)fail('missing bulb');
            }""")
    assert not errors,errors
    print('PASS',browser.browser_type.name,len(sizes),'layouts, 42 cards, 5 circuits')
    browser.close()

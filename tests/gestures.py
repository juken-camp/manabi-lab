"""Touch regression checks. Serve the project at 127.0.0.1:4173."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),
                              args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True)
    page.set_default_timeout(7000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    client=page.context.new_cdp_session(page)
    def load(name):
        page.goto('http://127.0.0.1:4173/'+name+'.html')
        page.wait_for_selector('#jump')
        page.wait_for_timeout(200)
        return page.locator('#cv').bounding_box()
    def swipe(x,y,dx,dy):
        for i in range(6):
            client.send('Input.dispatchTouchEvent',dict(type='touchMove' if i else 'touchStart',
                touchPoints=[dict(x=x+i*dx/5,y=y+i*dy/5)]))
            page.wait_for_timeout(40)
        page.wait_for_timeout(180)
        client.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
        page.wait_for_timeout(120)

    for lesson,expr in [('circuit','closed'),('lens','state.a'),('moon','state.age'),
                        ('venus','state.day'),('circle','JSON.stringify(params)'),('solar','state.selected')]:
        box=load(lesson)
        x,y=box['x']+box['width']*.21,box['y']+box['height']*.7
        if lesson=='circuit':
            sx,sy=page.evaluate('[switchPoint.x,switchPoint.y]')
            x,y=box['x']+sx,box['y']+sy
        before=page.evaluate(expr)
        swipe(x,y,1,-110)
        assert page.evaluate('scrollY')>15,lesson+' did not scroll'
        assert page.evaluate(expr)==before,lesson+' changed on vertical swipe'
        assert page.evaluate('visualViewport.scale')==1
        page.evaluate('scrollTo(0,0)')
        page.tap('#jump')
        page.wait_for_function('document.querySelector("#jump").innerText.includes("操作")')
        assert page.evaluate('document.querySelector("aside").getBoundingClientRect().top<innerHeight')
        page.tap('#jump')
        page.wait_for_function('scrollY===0')
        print(lesson,'scroll + jump pass',flush=True)

    page.tap('[data-play="0"]')
    page.select_option('.controls select','5')
    marker=page.locator('.planet-marker')
    marker.wait_for()
    page.wait_for_timeout(200)
    first=marker.bounding_box()
    page.select_option('.controls select','2')
    page.wait_for_timeout(350)
    page.select_option('.controls select','5')
    page.wait_for_timeout(300)
    assert marker.bounding_box()==first,'camera moved on selection'
    page.mouse.move(145,240)
    page.mouse.wheel(0,150)
    page.wait_for_function('scrollY>0')
    page.evaluate('scrollTo(0,0)')
    page.wait_for_timeout(200)
    assert marker.bounding_box()==first,'camera moved on wheel'
    swipe(110,240,106,0)
    assert marker.bounding_box()!=first,'horizontal orbit'
    page.tap('[data-pitch="0.62"]')
    page.wait_for_timeout(240)
    assert marker.bounding_box()==first,'restore angle'
    page.select_option('.controls select','-2')
    page.touchscreen.tap(first['x']+14,first['y']+14)
    assert page.evaluate('state.selected===5'),'select by touching Saturn'
    print('solar camera pass',flush=True)

    for lesson,expr in [('moon','state.age'),('venus','state.day'),('force','JSON.stringify(F1)')]:
        load(lesson)
        h=page.locator('.drag-zone').first.bounding_box()
        before=page.evaluate(expr)
        swipe(h['x']+21,h['y']+21,24,43)
        assert page.evaluate(expr)!=before,lesson+' grip'
        assert page.evaluate('scrollY')==0,lesson+' scrolled during drag'
        print(lesson,'handle pass',flush=True)
    for lesson, mode, slider, dx, dy in [
        ('pressure', 2, 'dp', 0, -44), ('sound', 3, 'ln', -82, 0),
        ('quake', 1, 'dist', 50, 0), ('quake', 2, 'dist', 50, 0),
        ('solubility', None, 'tp', -45, 0)
    ]:
        load(lesson)
        if mode:
            page.tap(f'#modeSeg button:nth-child({mode})')
        handle = page.locator('.drag-zone:visible').first
        handle.wait_for()
        page.wait_for_timeout(150)
        pos = handle.bounding_box()
        control = page.locator('#' + slider)
        before = float(control.input_value())
        y = page.evaluate('scrollY')
        swipe(pos['x'] + 21, pos['y'] + 21, dx, dy)
        assert (float(control.input_value()) - before) * (dx or dy) > 0, lesson
        assert page.evaluate('scrollY') == y, lesson + ' grip scroll'
        print(lesson, mode, 'drag and slider pass', flush=True)

    # A single touchMove can change the model even if the browser then
    # cancels the drag. Check the full gesture, including pointerup.
    for lesson in ('circle','front','graph','induction','light','mass','motion','moving',
                   'number','particle','similar','weather'):
        box=load(lesson)
        page.evaluate("""()=>{
          window.lastPointer='';
          for(const name of ['pointerup','pointercancel']){
            cv.addEventListener(name,()=>window.lastPointer=name);
          }
        }""")
        for grip in page.locator('g[data-grip]').all():
            pos=grip.bounding_box()
            key=grip.get_attribute('data-grip')
            page.evaluate("window.lastPointer=''")
            dx,dy={'DE':(0,-58),'B':(-48,40),'angle':(-46,38)}.get(key,(63,0))
            swipe(pos['x']+pos['width']/2,pos['y']+pos['height']/2,dx,dy)
            assert page.evaluate("lastPointer==='pointerup' && !dragging && scrollY===0"),(lesson,key)
        print(lesson,'full drag pass',flush=True)

    load('number')
    page.tap('#kind button')
    page.evaluate("""()=>{
      for(const id of ['denominator','numerator']){
        const input=document.getElementById(id);input.value=8;input.dispatchEvent(new Event('input'));
      }
    }""")
    assert page.evaluate('model.value===1 && model.x===540 && !document.querySelector(".task").textContent.includes("正方形")')
    handle=page.locator('[data-grip="value"]').bounding_box()
    swipe(handle['x']+handle['width']/2,handle['y']+handle['height']/2,-150,0)
    assert page.evaluate('params.numerator===4 && model.value===.5')
    print('fraction alignment and drag pass',flush=True)
    load('sunpath')
    page.tap('#sunTimes button:nth-child(2)')
    assert page.evaluate("projectionMode==='east' && tm===12")
    page.tap('#sunTimes button:first-child')
    assert page.evaluate("tm===9")
    page.wait_for_timeout(200)
    handle=page.locator('.drag-zone').bounding_box()
    end=page.evaluate('''()=>{const [x,y]=camera().project(sunVec(36,0,15));
      const r=cv.getBoundingClientRect();return [r.x+VST.ox+x*VST.s,r.y+VST.oy+y*VST.s]}''')
    sx,sy=handle['x']+21,handle['y']+21
    swipe(sx,sy,end[0]-sx,end[1]-sy)
    assert page.evaluate('tm===15')
    page.tap('#projection [data-m=axis]')
    page.tap('#sunTimes button:nth-child(2)')
    page.wait_for_timeout(200)
    handle=page.locator('.drag-zone').bounding_box()
    swipe(handle['x']+21,handle['y']+21,65,0)
    assert page.evaluate('tm>12 && altNow()>0')
    assert page.evaluate('scrollY')==0
    print('daylight drag pass',flush=True)

    load('blood')
    for i in (2,3,6,7,8,9,0):
        page.tap(f'[data-stop="{i}"]')
        assert page.evaluate('params.index')==i
    print('blood waypoint taps pass',flush=True)

    load('moving')
    page.tap('#shape button:nth-child(2)')
    page.tap('#pair button:nth-child(2)')
    assert page.evaluate('params.pair && params.shape && model.area===4')
    handle=page.locator('[data-grip="Q"]').bounding_box()
    swipe(handle['x']+handle['width']/2,handle['y']+handle['height']/2,0,-30)
    assert page.evaluate('params.elapsed<4 && model.qy>2 && !dragging')
    page.tap('#route button:nth-child(3)')
    page.tap('.quick-actions button:last-child')
    assert page.evaluate('Math.abs(model.area-model.cap)<1e-6')
    print('two-point drag and diagonal peak pass',flush=True)

    load('front')
    for kind in (1,0):
        page.tap('#kind button:nth-child('+str(1+kind)+')')
        for i in (1,2,3):
            page.tap('.quick-actions button:nth-child('+str(i)+')')
            assert page.evaluate('model.rain')==(i==2)
            assert page.evaluate('Math.sign(model.f-300)')==i-2
    print('front time presets pass',flush=True)

    load('circuit')
    for _ in range(2):
        page.touchscreen.tap(170,240)
    assert page.evaluate('visualViewport.scale===1&&closed')
    assert not errors,errors
    browser.close()

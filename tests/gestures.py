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
    page.wait_for_timeout(250)
    assert page.evaluate('scrollY')>0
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
    load('circuit')
    for _ in range(2):
        page.touchscreen.tap(170,240)
    assert page.evaluate('visualViewport.scale===1&&closed')
    assert not errors,errors
    browser.close()

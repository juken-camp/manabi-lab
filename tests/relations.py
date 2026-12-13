"""Check the wheel, aligned number lines and sliders using only displayed values."""
import os
import sys
from playwright.sync_api import sync_playwright

base=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4173/'
sizes=[(320,568),(390,844),(768,1024),(844,390),(1024,768),(1366,768),(1920,1080)]
pages={'journey':['speed'],'ratio':['rate'],'heat':['power','energy'],
       'circuit':['ohm','power'],'pressure':['area','density']}
check="""key=>{
  const q=s=>document.querySelector('#relations '+s);
  const all=s=>[...document.querySelectorAll('#relations '+s)];
  const fail=msg=>{throw Error(key+' '+msg+' '+q('.rel-equation').innerText)};
  const ratio=key==='rate';
  const eq=q('.rel-equation');
  const target=all('.rel-wheel button').indexOf(q('button[aria-pressed=true]'));
  const text=eq.querySelector('strong').textContent;
  const parts=text.split(target===0?' × ':' ÷ ').map(Number);
  const inputs=all('input');
  if(inputs.length!==2||parts.length!==2)fail('missing values');
  for(const [j,input] of inputs.entries()){
    const i=+input.id.split('-')[1];
    const val=parseFloat(input.getAttribute('aria-valuetext'));
    if(i===target||input.max<1||val!==parts[j]*(ratio&&i===2?100:1))fail('input');
  }
  const ans=parseFloat(eq.querySelector('strong:last-of-type span').textContent);
  if(ans!==(target===0?parts[0]*parts[1]:parts[0]/parts[1]))fail('inverse');
  parts.splice(target,0,ans);
  const [total,per,n]=parts;
  if(total!==per*n||!total)fail('product');
  const step=ratio ? .25 : 1;
  const increments=all('svg text[y="131"]');
  if(increments.length!==n/step||increments.some(e=>+e.textContent!==per*step))fail('groups');
  const labels=y=>all('svg text[y="'+y+'"]');
  const top=labels(65),bottom=labels(202);
  if(!top.length||top.length!==bottom.length)fail('labels');
  for(const [j,a] of top.entries()){
    if(+a.textContent!==per*step*j||+bottom[j].textContent!==step*j*(ratio?100:1)
       ||a.getAttribute('x')!==bottom[j].getAttribute('x'))fail('ticks');
  }
  const marked=top[n/step].getAttribute('x');
  if(![86,163].every(y=>q('svg circle[cy="'+y+'"][cx="'+marked+'"]')))fail('markers');
  return parts;
}"""
with sync_playwright() as p:
    b=p.webkit.launch(executable_path=p.webkit.executable_path) if os.getenv('WEBKIT') else p.chromium.launch(executable_path='/usr/bin/chromium')
    t=b.new_page(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True)
    errors=[]
    t.on('pageerror',lambda e:errors.append(str(e)))
    for name,keys in pages.items():
        assert t.goto(base+name+'.html?view=lab').status in (200,304)
        t.wait_for_selector('.relation-nav')
        t.evaluate('document.fonts.ready')
        for key in keys:
            t.set_viewport_size(dict(width=390,height=844))
            t.tap('[data-topic="'+key+'"]')
            initial=t.evaluate(check,key)
            if key=='speed':assert initial==[180,60,3]
            if key=='rate':assert initial==[40,80,.5]
            for i in range(3):
                t.tap(f'.rel-wheel button:nth-child({i+1})')
                assert t.evaluate(check,key)==initial
                t.evaluate("""key=>{
                    const verify="""+check+""";
                    for(const slider of document.querySelectorAll('#relations input')){
                      const original=slider.value;
                      for(let j=0;j<=+slider.max;j++){
                        slider.value=j;slider.dispatchEvent(new Event('input'));verify(key);
                      }
                      slider.value=original;slider.dispatchEvent(new Event('input'));
                    }
                }""",key)
            t.tap('.rel-range button:enabled')
            assert t.evaluate(check,key)!=initial
            t.tap('.rel-bottom button')
            assert t.evaluate(check,key)==initial
            for w,h in sizes:
                t.set_viewport_size(dict(width=w,height=h))
                t.evaluate("""key=>{
                  const fail=why=>{throw Error(key+innerWidth+' '+why)};
                  if(document.documentElement.scrollWidth>innerWidth+1)fail('page');
                  for(const e of document.querySelectorAll('header,nav button,#relations button,.rel-equation,.rel-inputs,.rel-example')){
                    if(e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1)fail(e.outerHTML);
                  }
                  const labels=[...document.querySelectorAll('#relations svg text')].map(e=>e.getBBox());
                  for(const [i,a] of labels.entries()){
                    if(a.x<0||a.x+a.width>600||a.y< -10||a.y+a.height>256)fail('clipped text '+i+JSON.stringify(a));
                    for(const b of labels.slice(0,i))if(a.x<b.x+b.width&&a.x+a.width>b.x&&a.y<b.y+b.height-4&&a.y+a.height>b.y+4)fail('overlap');
                  }
                }""",key)
            t.tap('#wide')
            assert t.is_visible('.wide #relations') and not t.is_visible('.relation-nav')
            assert t.evaluate(check,key)==initial
            t.tap('#wide')
            print('PASS',key,b.browser_type.name,flush=True)
        t.tap('[data-topic=lab]')
        t.wait_for_selector('.visual')
        t.tap('[data-topic="'+keys[0]+'"]')
        t.wait_for_selector('#relations')
    b.close()
    assert not errors,errors

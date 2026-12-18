(() => {
  const $=s=>document.querySelector(s);
  const id=location.pathname.split('/').pop().replace(/\.html$/,'');
  const lesson=Lessons.find(l=>l.id===id);
  const {title,task}=lesson;
  const stage=$('.stage'), controls=$('.controls'), main=$('main'), header=$('header');
  const back=header.querySelector('.home');
  back.setAttribute('aria-label','教材一覧へ');
  back.href='./#lesson-'+id;
  back.innerHTML='<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M7 3 2 8l5 5M2 8h12" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg><span>一覧</span>';
  header.insertAdjacentHTML('beforeend','<button id="wide" aria-pressed="false">大画面</button>');
  main.prepend(controls);
  const visual=$('#cv');
  visual.setAttribute('aria-label',title+'のシミュレーション');
  const pane=document.createElement('section');
  pane.className='visual';
  main.insertBefore(pane,stage);
  const guide=stage.querySelector('.task');
  if(guide)pane.append(guide);
  else pane.innerHTML='<div class="task"><b>やってみよう</b>'+(window.lessonTask||task)+'</div>';
  pane.append(stage);
  const tools=document.createElement('div');
  tools.className='tools';
  pane.append(tools);
  if($('.hint')){
    const help=$('.hint');
    tools.insertAdjacentHTML('beforeend','<button id="help">使い方</button>');
    $('#help').setAttribute('aria-label','使い方');
    $('#help').onclick=()=>openDialog('使い方',help.innerHTML);
  }
  if($('.summary'))tools.append($('.summary'));
  if(window.observation){
    const output=document.createElement('span');
    output.className='reading';
    tools.append(output);
    const update=()=>{
      if(document.hidden)return;
      const result=window.observation();
      if(output.textContent!==result)output.textContent=result;
    };
    update();
    setInterval(update,150);
  }
  if(id==='solar'){
    const side=document.createElement('aside');
    side.innerHTML='<div class="panelbody"><h2>天体データ</h2><div id="facts"></div><p class="note">天体を選ぶと特徴を表示します。距離と大きさは見やすく調整しています。円軌道上で公転周期を比べるモデルです。1 AU は地球と太陽の平均距離です。</p></div>';
    main.append(side);
    $('#facts').append($('#chip'));
  }
  // On a narrow screen jump between the two panels without changing the diagram.
  const sidePanel=$('aside');
  const jump=document.createElement('button');
  jump.id='jump';
  tools.append(jump);
  const inData=()=>sidePanel.getBoundingClientRect().top<=pane.getBoundingClientRect().bottom+18 ||
    (scrollY>0 && scrollY+innerHeight>=document.documentElement.scrollHeight-2);
  const jumpLabel=()=>{
    if(!jump.offsetWidth)return;
    const label=inData()?'操作へ ↑':id==='solar'?'天体データ ↓':'データ ↓';
    if(jump.textContent!==label)jump.textContent=label;
  };
  jump.onclick=()=>{
    const target=inData()?controls:sidePanel;
    target.tabIndex=-1;
    target.focus({preventScroll:true});
    window.scrollTo(0,target===controls?0:scrollY+target.getBoundingClientRect().top-pane.offsetHeight-10);
  };
  addEventListener('scroll',jumpLabel,{passive:true});
  addEventListener('resize',jumpLabel);
  new ResizeObserver(jumpLabel).observe(main);
  jumpLabel();
  const wide=$('#wide');
  wide.insertAdjacentHTML('afterend','<button id="settings" aria-expanded="false">条件を変える</button>');
  const settings=$('#settings');
  function expose(on){
    document.body.classList.toggle('adjust',on);
    settings.setAttribute('aria-expanded',on);
    settings.textContent=on?'条件を隠す':'条件を変える';
  }
  settings.onclick=()=>expose(!document.body.classList.contains('adjust'));
  function setWide(on){
    expose(false);
    document.body.classList.toggle('wide',on);
    wide.textContent=on?'戻す':'大画面';
    wide.setAttribute('aria-pressed',on);
    if(on)window.scrollTo(0,0);
  }
  const compact=matchMedia('(max-width:720px) and (orientation:portrait), (max-width:595px)');
  compact.addEventListener('change',()=>{if(compact.matches)setWide(false)});
  wide.onclick=()=>setWide(!document.body.classList.contains('wide'));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dialog.open)setWide(false)});
  const dialog=document.createElement('dialog');
  dialog.setAttribute('aria-labelledby','dialogTitle');
  document.body.append(dialog);
  function openDialog(heading,body){
    dialog.innerHTML='<form method="dialog"><button aria-label="閉じる">×</button></form><h2 id="dialogTitle">'+heading+'</h2>'+body;
    dialog.showModal();
  }
  // Keep two independent frames. SVG fills and clip paths use local IDs,
  // so each copy needs its own tree, separate from the running experiment.
  const compare=document.createElement('button');
  compare.id='compare';
  compare.textContent='図を記録';
  wide.before(compare);
  const notice=document.createElement('div');
  notice.className='record-notice';
  notice.setAttribute('role','status');
  header.after(notice);
  let saved,noticeTimer;
  function frame(){
    const basic=document.body.classList.contains('basic-view');
    const source=basic?$('.rel-graph svg'):visual;
    const {width,height}=source.getBoundingClientRect();
    const host=document.createElement('div');
    host.className='still';
    host.style.aspectRatio=width+'/'+height;
    host.inert=true;
    const root=host.attachShadow({mode:'closed'});
    const copy=source.cloneNode(true);
    const style=document.createElement('style');
    style.textContent='*{animation:none!important;pointer-events:none} svg text{font-weight:600}';
    root.append(style);
    if(source instanceof HTMLCanvasElement){
      source.dispatchEvent(new Event('snapshot'));
      const context=copy.getContext('2d');
      context.drawImage(source,0,0);
      // Planet names and the selection ring live outside the WebGL canvas.
      if(id==='solar'){
        const bounds=source.getBoundingClientRect();
        context.scale(copy.width/width,copy.height/height);
        context.textAlign='center';
        context.textBaseline='middle';
        for(const el of stage.querySelectorAll('.planet-name:not([hidden]),.planet-marker:not([hidden])')){
          const box=el.getBoundingClientRect(),css=getComputedStyle(el);
          const x=box.left-bounds.left+box.width/2,y=box.top-bounds.top+box.height/2;
          if(el.classList.contains('planet-marker')){
            context.strokeStyle=css.borderColor;
            context.lineWidth=2;
            context.beginPath();context.arc(x,y,box.width/2,0,2*Math.PI);context.stroke();
          }else{
            context.fillStyle=css.color;
            context.font=css.fontWeight+' '+css.fontSize+' '+css.fontFamily;
            context.fillText(el.textContent,x,y);
          }
        }
      }
    }
    if(id==='stars'){
      root.append($('link[href$="stars.css"]').cloneNode());
      const wrapper=document.createElement('div');
      wrapper.className='stars';
      wrapper.style.height='100%';
      wrapper.append(copy);
      root.append(wrapper);
    }else root.append(copy);
    copy.style.cssText='width:100%;height:100%;display:'+(id==='stars'?'flex':'block');
    const summary=basic?$('.rel-example').innerText:
      window.observation?.()||$('.summary')?.innerText||'';
    const stamp=['stars','sky'].includes(id)?$('.task').innerText+'　':'';
    return {host,summary:stamp+summary.replace(/\s+/g,' ')};
  }
  function record(){
    saved=frame();
    compare.textContent='図を比較';
    compare.classList.add('recorded');
    notice.textContent='条件を変えて「図を比較」を押そう';
    clearTimeout(noticeTimer);
    noticeTimer=setTimeout(()=>notice.textContent='',3200);
  }
  compare.onclick=()=>{
    if(!saved)return record();
    notice.textContent='';
    const current=frame();
    openDialog('図を見比べよう','<div class="frames"></div><div class="frame-actions"><button>記録を消す</button><button>今の図を基準にする</button></div>');
    for(const [name,item] of [['記録した図',saved],['今の図',current]]){
      const fig=document.createElement('figure');
      const caption=document.createElement('figcaption');
      caption.textContent=item.summary;
      const heading=document.createElement('b');
      heading.textContent=name;
      fig.append(heading,item.host,caption);
      $('.frames').append(fig);
    }
    $('.frame-actions button').onclick=()=>{
      saved=null;
      compare.textContent='図を記録';
      compare.classList.remove('recorded');
      dialog.close();
    };
    $('.frame-actions button:last-child').onclick=()=>{
      saved=current;
      dialog.close();
    };
  };
  dialog.addEventListener('close',()=>dialog.replaceChildren());
  for(const sl of document.querySelectorAll('.sl')){
    const range=sl.querySelector('input'),label=sl.querySelector('label');
    if(range&&label)label.htmlFor=range.id;
  }
  for(const t of document.querySelectorAll('.toggle')){
    t.tabIndex=0;
    t.setAttribute('role','switch');
    t.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();t.click()}};
  }
  function sync(){
    for(const b of document.querySelectorAll('.seg button,.tabbar button,.toggle')){
      b.setAttribute(b.matches('.toggle')?'aria-checked':'aria-pressed',b.classList.contains('on'));
    }
  }
  const obs=new MutationObserver(sync);
  for(const el of [controls,$('.tabbar')])if(el)obs.observe(el,{subtree:true,attributes:true,attributeFilter:['class']});
  sync();
  document.querySelectorAll('.tabbar button').forEach(b=>b.addEventListener('click',()=>$('.panelbody').scrollTop=0));
  new ResizeObserver(()=>{if(typeof resize==='function')resize()}).observe(stage);
  if(id==='lens'){
    controls.insertAdjacentHTML('beforeend','<div class="seg" id="focusSteps"><button>焦点の内側</button><button>焦点</button><button>2倍</button></div>');
    document.querySelectorAll('#focusSteps button').forEach((b,i)=>b.onclick=()=>{
      $('#aDist').value=Number($('#fLen').value)*[0.6,1,2][i];
      $('#aDist').dispatchEvent(new Event('input'));
    });
  }
})();

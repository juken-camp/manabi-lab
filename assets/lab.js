(() => {
  const $=s=>document.querySelector(s);
  const id=location.pathname.split('/').pop().replace(/\.html$/,'');
  const lesson=Lessons.find(l=>l.id===id);
  const {title,field,task}=lesson;
  const next=Lessons.find((l,i)=>i>Lessons.indexOf(lesson)&&l.field===field)||Lessons.find(l=>l.field===field);
  const stage=$('.stage'), controls=$('.controls'), main=$('main'), header=$('header');
  const back=header.querySelector('.home');
  back.setAttribute('aria-label','教材一覧へ');
  back.innerHTML='<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M7 3 2 8l5 5M2 8h12" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg><span>一覧</span>';
  LabStore.write('last',id);
  window.Lab={record(ok){
    const saved=LabStore.write(id,ok?'done':'review');
    $('#check').textContent=ok?'✓ 確認済み':'再挑戦';
    return saved;
  }};
  header.insertAdjacentHTML('beforeend','<button id="wide" aria-pressed="false">大画面</button><button id="check" class="primary">確認問題</button>');
  if(LabStore.read(id)==='review')$('#check').textContent='再挑戦';
  if(LabStore.read(id)==='done')$('#check').textContent='✓ 確認済み';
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
  function check(){
    const {question,choices,answer,why}=window.lessonCheck||lesson;
    openDialog('確認問題','<p>'+question+'</p>'+choices.map((c,i)=>'<button class="choice" data-i="'+i+'">'+c+'</button>').join('')+'<div role="status" id="feedback"></div>');
    dialog.querySelectorAll('.choice').forEach(btn=>btn.onclick=()=>{
      const ok=Number(btn.dataset.i)===answer;
      const saved=Lab.record(ok);
      dialog.querySelectorAll('.choice').forEach((el,i)=>{
        el.disabled=true;
        if(i===answer)el.classList.add('ok');
        else if(el===btn)el.classList.add('ng');
      });
      $('#feedback').innerHTML='<h3>'+(ok?'正解！':'もう一度比べよう')+'</h3>'+why+
        (saved?'':'<p>このブラウザでは記録を保存できません。</p>')+
        '<div class="actions"><button>実験に戻る</button>'+(ok?'<a href="'+next.id+'.html">'+next.title+' →</a>':'<button id="retry">再挑戦</button>')+'</div>';
      $('#feedback button').onclick=()=>dialog.close();
      if($('#retry'))$('#retry').onclick=()=>{dialog.close();check()};
      $('#feedback button').focus();
    });
  }
  $('#check').onclick=check;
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

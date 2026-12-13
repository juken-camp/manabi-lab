import {earth} from './earth.js';
import {math} from './math.js';
import {physics} from './physics.js';
import {life} from './life.js';

export function start(id){
  const lesson=earth[id]||math[id]||physics[id]||life[id];
  document.body.classList.add('intro');
  const page=document.createElement('main');
  page.className='first';
  document.body.append(page);
  const $=s=>page.querySelector(s);
  const modes=Array.isArray(lesson)?lesson:[lesson];
  const tabs=modes.length>1?'<div class="f-tabs">'+modes.map(s=>'<button>'+s.control+'</button>').join('')+'</div>':'';
  page.innerHTML=`<section class="f-display">
    <h2></h2><svg id="scene" viewBox="0 0 600 320" role="img"></svg>
    <div class="f-result" aria-live="polite"><strong></strong><p></p></div>
  </section>
  <section class="f-actions">${tabs}<div class="f-adjust"></div>
    <a id="explore" href="?view=lab"></a></section>`;
  const scene=$('#scene');
  const buttons=[...page.querySelectorAll('.f-tabs button')];
  let timer;
  function pause(){
    clearInterval(timer);
    timer=null;
    if($('#runNight'))$('#runNight').textContent='▶ 一晩の動きを見る';
  }
  document.addEventListener('visibilitychange',pause);
  page.addEventListener('input',pause,true);
  page.addEventListener('click',e=>{if(e.target.id!=='runNight')pause()},true);
  function show(i){
    const {q,control,choices,min,max,start,unit,more,draw,presets}=modes[i];
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
    $('h2').textContent=q;
    $('#explore').textContent=more+'　›';
    const options=choices?choices.map((s,j)=>[s,j]):presets||[];
    $('.f-adjust').innerHTML=(choices?'':`<label for="dial">${buttons.length?'':control}<b></b></label>
      <div class="f-scale sl"><button aria-label="減らす">−</button>
      <input id="dial" type="range" min="${min}" max="${max}" step="1" aria-label="${control}">
      <button aria-label="増やす">＋</button></div>`)+
      (options.length?`<div class="f-picks">${options.map(([s])=>'<button>'+s+'</button>').join('')}</div>`:'');
    if(id==='stars'&&!i)$('.f-adjust').insertAdjacentHTML('beforeend','<button id="runNight">▶ 一晩の動きを見る</button>');
    const keys=[...page.querySelectorAll('.f-picks button')];
    const dial=$('#dial');
    let value;
    function update(n){
      value=n;
      if(id==='stars')$('#explore').href='?view=lab&'+(i?'month':'hour')+'='+n;
      const [svg,title,caption,display]=draw(n);
      scene.innerHTML=svg;
      scene.setAttribute('aria-label',title+'。'+caption);
      $('.f-result strong').textContent=title;
      $('.f-result p').textContent=caption;
      if(dial){
        dial.value=n;
        dial.style.setProperty('--p',(n-min)*100/(max-min)+'%');
        dial.previousElementSibling.disabled=n===min;
        dial.nextElementSibling.disabled=n===max;
        const label=display??n+unit;
        $('label b').textContent=label;
        dial.setAttribute('aria-valuetext',label);
      }
      keys.forEach((b,j)=>b.setAttribute('aria-pressed',options[j][1]===n));
    }
    keys.forEach((b,j)=>b.onclick=()=>update(options[j][1]));
    if(dial){
      dial.previousElementSibling.onclick=()=>update(value-1);
      dial.nextElementSibling.onclick=()=>update(value+1);
      dial.oninput=()=>update(+dial.value);
    }
    update(start);
    if($('#runNight'))$('#runNight').onclick=()=>{
      if(timer)return pause();
      update(min);
      $('#runNight').textContent='Ⅱ その場で止める';
      timer=setInterval(()=>{
        update(value+1);
        if(value>=max)pause();
      },900);
    };
  }
  buttons.forEach((b,i)=>b.onclick=()=>show(i));
  show(0);
}

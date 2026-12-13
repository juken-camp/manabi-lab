// North-pole view. One unit around the ring is 30 degrees (2 hours).
// Only equatorial stars are used. Ignore orbital motion during a single day.
const directions=(()=>{
  const $=id=>document.getElementById(id);
  const wrap=(n,m=12)=>(n%m+m)%m;
  const rad=Math.PI/6,lat=36*Math.PI/180;
  const letters='ABCDEFGHIJKL',letter=i=>letters[wrap(i)];
  const mint='#71f3d9',gold='#ffce75',white='#eaf4ff',blue='#93caff',dim='#98acc8';
  const defaults={hour:0,month:0,star:0,year:false};
  const state={...defaults};
  const query=new URLSearchParams(location.search);
  for(const [key,limit] of [['hour',6],['month',3]]){
    const n=Number(query.get(key));
    if(!query.has(key)||!Number.isInteger(n)||Math.abs(n)>limit)continue;
    if(key==='month')Object.assign(state,{month:n,year:true});
    else state.hour=wrap(n,24);
    break;
  }
  const clock=h=>wrap(h,24)+'時';
  const times=[18,0,6,12];
  const part=h=>({18:'夕方',0:'真夜中',6:'明け方',12:'正午'}[h]||
    (h>18||h<6?'夜':h<12?'午前':'午後'));
  const monthName=m=>m?Math.abs(m)+'か月'+(m>0?'後':'前'):'基準の月';
  function model(hour,month,star){
    const south=wrap(month+hour/2);
    const delta=wrap(south-star+6)-6;
    const H=delta*rad;
    const altitude=Math.asin(Math.cos(lat)*Math.cos(H))*180/Math.PI;
    const az=Math.atan2(Math.sin(H),Math.sin(lat)*Math.cos(H))*180/Math.PI;
    const where=Math.abs(delta)>3?'地平線の下':delta===-3?'東の地平線':delta===3?'西の地平線':
      delta===0?'南の空（南中）':delta<0?'東寄りの空':'西寄りの空';
    return {south,east:wrap(south+3),west:wrap(south-3),delta,altitude,az,where,
      transit:wrap((star-month)*2,24),above:Math.abs(delta)<=3};
  }
  const point=(a,r,x=0,y=0)=>[x+r*Math.cos(a*rad),y-r*Math.sin(a*rad)];
  const text=(x,y,t,c=white,size=22)=>`<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-size="${size}" fill="${c}">${t}</text>`;
  const circle=(x,y,r,fill,stroke='none',sw=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  const path=(d,c,sw=2,fill='none',dash='')=>`<path d="${d}" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" fill="${fill}" stroke-dasharray="${dash||'none'}"/>`;
  function arrow(p,q,c,sw=3){
    const a=Math.atan2(p[1]-q[1],q[0]-p[0])/rad;
    return path('M'+p+'L'+q,c,sw)+head(q,a,c,sw);
  }
  function head(p,a,c,sw){
    return path('M'+point(a+5,11,...p)+'L'+p+'L'+point(a-5,11,...p),c,sw);
  }
  function arc(a,b,r,c,sw=3){
    const pts=Array.from({length:37},(_,i)=>point(a+(b-a)*i/36,r));
    return path('M'+pts.join('L'),c,sw)+head(pts.at(-1),b+Math.sign(b-a)*3,c,sw);
  }
  const defs=`<defs>
    <radialGradient id="glare"><stop stop-color="#ffb342" stop-opacity=".8"/><stop offset="1" stop-color="#ffab32" stop-opacity="0"/></radialGradient>
    <radialGradient id="sunDisk" cx=".32" cy=".28"><stop stop-color="#fff9d2"/><stop offset="1" stop-color="#ffb642"/></radialGradient>
    <radialGradient id="water" cx=".3" cy=".3" r=".8"><stop stop-color="#92e7ff"/><stop offset="1" stop-color="#2575c4"/></radialGradient>
  </defs>`;
  const sun=(x,y,r)=>circle(x,y,r*2.15,'url(#glare)')+circle(x,y,r,'url(#sunDisk)');
  function globe(x,y,r){
    return `<g transform="translate(${x} ${y}) rotate(${-30*state.month})">`+
      circle(0,0,r,'url(#water)')+
      path(`M0 ${ -r}A${r} ${r} 0 0 1 0 ${r}Z`,'none',0,'#112540')+
      circle(0,0,r,'none','#79b9f2',1.8)+'</g>';
  }
  const sparkle=(x,y,c,size=1)=>`<g transform="translate(${x} ${y}) scale(${size})">${path('M0 -9L2 -2L9 0L2 2L0 9L-2 2L-9 0L-2 -2Z',c,1,c)}</g>`;
  function marker(i,x,y,lit){
    const tracked=i===state.star;
    const col=tracked?gold:lit?white:'#8292aa';
    return `<g data-star="${i}">`+circle(x,y,24,'transparent')+
      circle(x,y,18,tracked?'#49321c':lit?'#173955':'#0b1629',tracked?gold:lit?'#457ca1':'#283a54',tracked?3:1.5)+
      text(x,y,letter(i),col,24)+'</g>';
  }
  const turnZone=(x,y)=>`<g data-turn="">${circle(x,y,32,'transparent')}</g>`;
  function clockMap(m){
    const s=m.south;
    const [x,y]=point(s,37);
    const p=(a,r)=>point(a,r,x,y);
    let v=defs+text(-145,-198,'北極側から',dim,21)+circle(120,-198,7,mint)+text(168,-198,'観測者',white,21)+circle(-189,196,8,'url(#sunDisk)')+text(-144,196,'太陽',gold,21);
    // The direction scale is centred on the observer, not on Earth's centre.
    v+=circle(x,y,154,'#060d1b88','#283d5a')+
      path('M'+p(m.west,154)+'A154 154 0 0 0 '+p(m.east,154)+'Z','none',0,'#22496966');
    for(let j=0;j<12;j++){
      v+=path('M'+p(j,129)+'L'+p(j,136),'#53759a');
    }
    if(m.above&&state.star!==s&&state.star!==m.east&&state.star!==m.west)
      v+=path('M'+[x,y]+'L'+p(state.star,133),gold,2,'none','5 6');
    v+=globe(0,0,37)+text(0,0,'地球',white,20);
    for(const [a,name] of [[m.east,'東'],[m.west,'西'],[s,'南']]){
      const c=a===s?mint:blue;
      v+=a===s?arrow([x,y],p(a,128),mint,4):path('M'+[x,y]+'L'+p(a,128),blue,2,'none','4 6');
      const [u,t]=p(a,65);
      v+=circle(u,t,18,'#0c2036',c,1.5)+text(u,t,name,c,23);
    }
    const [u,t]=p(state.month+6,108);
    v+=sun(u,t,15)+circle(x,y,10,mint,'#051322',3);
    for(let i=0;i<12;i++)v+=marker(i,...p(i,154),model(state.hour,state.month,i).above);
    return v+turnZone(x,y);
  }
  function orbitMap(m){
    const a=wrap(state.month);
    let v=defs+text(-145,-198,'北極側から',dim,21)+text(157,-198,'公転',blue,21);
    v+=circle(0,0,89,'none','#426189',2)+circle(0,0,179,'none','#2a425e');
    for(let j=0;j<12;j++){
      const [x,y]=point(j,89);
      v+=`<g data-position="${j}">`+circle(x,y,23,'transparent')+circle(x,y,6,j===0?gold:'#6586af')+'</g>';
    }

    v+=arrow([0,0],point(a,151),mint,4);
    if(state.hour!==0){
      const shift=state.hour>12?state.hour-24:state.hour;
      v+=arc(a,a+shift/2,135,gold,3);
    }
    v+=sun(0,0,29)+text(0,0,'太陽','#562d0c',20);
    const earth=point(a,89);
    v+=globe(...earth,24)+circle(...point(m.south,24,...earth),6,mint,'#071327');
    for(let i=0;i<12;i++)v+=marker(i,...point(i,179),i===a||i===m.south);
    return v+turnZone(...earth);
  }
  function groundMap(m){
    const day=state.hour>6&&state.hour<18;
    const edge=state.hour===6||state.hour===18;
    const xy=o=>[230+o.az*2.18,129-o.altitude*1.43];
    const pts=Array.from({length:91},(_,i)=>xy(model((i-45)*6/45,0,0)));
    let v=text(97,19,'地上で南を向く',white,20)+text(353,20,day?'昼の位置（見えない）':edge?'出入りの位置だけ':'東から西へ →',day||edge?gold:blue,18);
    v+=path('M0 129H460V188H0Z','none',0,'#0b192b')+
      path('M12 129H448','#5987aa',1.8)+path('M'+pts.join('L'),'#658ab3',2,'none','5 6');
    for(const [x,t] of [[34,'東'],[230,'南'],[426,'西']])
      v+=text(x,165,t,t==='南'?mint:blue,24);
    for(let i=0;i<12;i++){
      const o=model(state.hour,state.month,i);
      if(!o.above)continue;
      const [x,y]=xy(o),selected=i===state.star,c=selected?gold:white;
      v+=`<g data-star="${i}">`+`<rect x="${x-21}" y="${y+(Math.abs(o.delta)<=1?-14:-42)}" width="42" height="56" fill="transparent"/>`+
        (selected?circle(x,y,13,'#ffbf4926',gold,1.5):'')+sparkle(x,y,c,selected?1:.76)+
        text(x,y+(Math.abs(o.delta)<=1?27:-24),letter(i),c,22)+'</g>';
    }
    if(!m.above)v+='<g pointer-events="none">'+text(230,111,'星'+letter(state.star)+' は地平線の下',gold,18)+'</g>';
    return v;
  }
  function pair(a){
    return Number.isInteger(a)?letter(a):letter(Math.floor(a))+'と'+letter(Math.ceil(a))+'の間';
  }

  function render(){
    const {hour,month,star,year}=state;
    const m=model(hour,month,star);
    $('map').innerHTML=year?orbitMap(m):clockMap(m);
    $('ground').innerHTML=groundMap(m);
    $('dateLabel').textContent=monthName(month)+'　'+part(hour)+' '+clock(hour);
    $('timeLabel').textContent='星'+letter(star)+'　'+m.where;
    const hint=year?(hour===0?'太陽 → 地球 → '+letter(month)+' が真夜中の南。':'緑は真夜中の南。黄の矢印で時刻をずらそう。'):
      hour===0?'太陽の反対側が南。緑の点を回してみよう。':
      hour===18?'太陽が沈む側が西。反対の'+letter(month)+'は東。':
      hour===6?'太陽が昇る側が東。反対の'+letter(month)+'は西。':
      hour>6&&hour<18?'昼の星は太陽の光でふつう見えないよ。':'地球の中心 → 観測者の先が南中する方向。';
    const label='東 '+pair(m.east)+'　南 '+pair(m.south)+'　西 '+pair(m.west);
    document.querySelector('.summary').innerHTML=(hour%2?'南は '+pair(m.south):label)+'<small>'+hint+'</small>';
    $('map').setAttribute('aria-label','北極側から見た'+(year?'公転':'自転')+'の図。'+hint);
    $('ground').setAttribute('aria-label','南を向いた空。'+label+'。星'+letter(star)+'は'+m.where);
    $('target').value=star;
    $('prev').disabled=month<=-12;$('next').disabled=month>=12;
    document.querySelector('.controls').classList.toggle('year',year);
    for(const [id,value,desc] of [['hour',hour>=18?hour-24:hour,clock(hour)],['month',month,monthName(month)]]){
      const e=$(id);
      e.value=value;e.nextElementSibling.textContent=desc;
      e.style.setProperty('--p',(value-e.min)/(e.max-e.min)*100+'%');
      e.setAttribute('aria-valuetext',desc);
    }
    [...$('times').children].forEach((b,i)=>b.classList.toggle('on',times[i]===hour));
    [...$('mode').children].forEach((b,i)=>b.classList.toggle('on',i===+year));
    const stops=[['東から出る',-6],['南中する',0],['西に沈む',6]];
    const at=stops.map(([where,n])=>{
      const h=wrap(m.transit+n,24);
      return `<button data-at="${h}" class="${hour===h?'on':''}"><span>${where}</span>${clock(h)}</button>`;
    }).join('');
    const data=[['東の地平線',pair(m.east)],['南中する方向',pair(m.south)],['西の地平線',pair(m.west)]];
    $('readings').innerHTML=`<h3>星${letter(star)} の動き</h3><div class="quick-actions thirds">${at}</div>
      <div class="note">${year?'緑の矢印は真夜中の南。軌道上の点を押すと地球が動くよ。1か月で約30°進み、同じ時刻に南中する星が1つずれるよ。':'緑の点を回すと時刻が変わるよ。地球の中心から緑の点を通る線の先が南。自転で進む側が東、逆が西。文字を押して星を追おう。'}</div>
      <h3>${clock(hour)} の方角</h3>
      ${data.map(([k,v])=>`<div class="meter"><span class="k">${k}</span><b>${v}</b></div>`).join('')}
      <div class="note">A〜Lは、天の赤道上に30°ずつ離して置いた仮の星。地軸の傾きを省いた図だよ。昼や明るい時間も、星がある位置を示しているよ。</div>
      <a class="cyan" href="sky.html?view=lab">実際の星空を調べる ↗</a>`;
  }
  let timer=null;
  function stop(){
    clearInterval(timer);timer=null;$('play').textContent='▶ 再生';
  }
  function change(patch){
    stop();Object.assign(state,patch);
    state.hour=wrap(state.hour,24);
    state.month=Math.max(-12,Math.min(12,state.month));
    render();
  }
  [...letters].forEach((l,i)=>$('target').add(new Option('星 '+l,i)));
  $('target').onchange=e=>change({star:+e.target.value});
  $('target').onfocus=stop;
  $('hour').oninput=e=>change({hour:+e.target.value});
  $('month').oninput=e=>change({month:+e.target.value});
  [...$('mode').children].forEach((b,i)=>b.onclick=()=>change({year:!!i,...(i&&!state.year?{hour:0}:{})}));
  [...$('times').children].forEach((b,i)=>b.onclick=()=>change({hour:times[i]}));
  $('before').onclick=()=>change({hour:state.hour-2});
  $('after').onclick=()=>change({hour:state.hour+2});
  $('prev').onclick=()=>change({month:state.month-1});
  $('next').onclick=()=>change({month:state.month+1});
  $('play').onclick=()=>{
    if(timer!==null)return stop();
    $('play').textContent='Ⅱ 停止';
    timer=setInterval(()=>{state.hour=wrap(state.hour+1,24);render()},1100);
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  $('reset').onclick=()=>change(defaults);
  // The stable parent keeps the pointer while the moving SVG is repainted.
  function orbitMonth(position){
    // Keep the sign when crossing the initial ray, e.g. one step back is −1.
    const offset=state.month+wrap(position-state.month+6)-6;
    return Math.abs(offset)>12?offset-Math.sign(offset)*12:offset;
  }
  const map=$('map');
  let pointer=null;
  map.addEventListener('touchstart',e=>{
    if(e.touches.length===1&&e.cancelable&&e.target.closest('[data-turn]'))e.preventDefault();
  },{passive:false});
  map.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||!e.target.closest('[data-turn]'))return;
    stop();
    pointer=e.pointerId;
    map.setPointerCapture(pointer);
  });
  map.addEventListener('pointermove',e=>{
    if(e.pointerId!==pointer)return;
    const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(map.getScreenCTM().inverse());
    if(Math.hypot(p.x,p.y)<14)return;
    const angle=Math.atan2(-p.y,p.x)/rad;
    if(state.year){
      const month=orbitMonth(Math.round(angle));
      if(month!==state.month)change({month});
    }else{
      const hour=wrap(Math.round(2*(angle-state.month)),24);
      if(hour!==state.hour)change({hour});
    }
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture'])
    map.addEventListener(type,e=>{if(e.pointerId===pointer)pointer=null});
  $('cv').onclick=e=>{
    const g=e.target.closest('[data-star],[data-position]');
    if(g)change(g.hasAttribute('data-star')?{star:+g.dataset.star}:{month:orbitMonth(+g.dataset.position)});
  };
  $('readings').onclick=e=>{
    const b=e.target.closest('[data-at]');
    if(b){
      change({hour:+b.dataset.at});
      $('readings').querySelector('.on').focus({preventScroll:true});
    }
  };
  document.querySelectorAll('.tabbar button').forEach(b=>b.onclick=()=>{
    document.querySelectorAll('.tabbar button').forEach(btn=>btn.classList.toggle('on',btn===b));
    $('readings').hidden=b.dataset.tab!=='data';$('explanation').hidden=!$('readings').hidden;
  });
  render();
  return {model,state,change};
})();

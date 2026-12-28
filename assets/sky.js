// All controls share one instant and one observer. Changing the viewing
// direction only reprojects the sky; it does not change the star positions.
const sky=(()=>{
  const $=id=>document.getElementById(id),cv=$('cv'),ctx=cv.getContext('2d');
  const family=getComputedStyle(document.body).fontFamily;
  const hour=3600000,JST=9*hour,step=hour/12;
  const min=Date.UTC(2000,0,1)-JST,max=Date.UTC(2051,0,1)-JST-step;
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const pad=x=>String(x).padStart(2,'0');
  const local=ms=>new Date(ms+JST);
  const ymd=ms=>local(ms).toISOString().slice(0,10);
  const hm=ms=>local(ms).toISOString().slice(11,16);
  const clock=ms=>local(ms).getUTCHours()*60+local(ms).getUTCMinutes();
  const night=()=>Date.parse(ymd(Date.now())+'T20:00:00+09:00');
  const dirs=['北','東','南','西','全天'];
  const presets=[
    ['冬の大三角とオリオン座',1,15,22,2,'2491'],
    ['春の大三角',5,15,21,2,'5056'],
    ['夏の大三角',7,15,20,1,'7001'],
    ['秋の四辺形',10,1,20,1,'15'],
    ['北極星と北斗七星',2,15,21,0,'424'],
    ['北極星とカシオペヤ座',11,15,20,0,'424']
  ];
  const state={ms:night(),place:3,face:2,id:'2491',links:true,trail:false};
  const colors={Moon:'#fff6d5',Sun:'#ffd35e',Mars:'#ff9469',Venus:'#feefc5',Mercury:'#ffd4a0',Saturn:'#f6ce88',Jupiter:'#ffdbad'};
  const named=Sky.stars.filter(s=>s.name);
  const keyIds=['424','2491','2061','2943','7001','7557','7924','5340','4534','5056','15','8781','6134','8728'];
  const sector=o=>o.alt>89.95?'天頂':Sky.compass(o.az);
  const degrees=v=>v.toFixed(1)+'°';
  let data,visible=[],timer=null;
  let w,h,font,hits=[],labels=[];
  function updateData(){
    if(data?.ms!==state.ms||data.place!==state.place)data=Sky.calculate(state.ms,state.place);
  }
  function projectAll(){
    const project=Sky.projection(w,h,state.face);
    visible=[];
    for(const o of data.objects){
      if(o.alt<0){o.inside=false;continue}
      const p=project(o.az,o.alt);
      o.x=p.x;o.y=p.y;
      o.inside=o.x>=0&&o.y>=0&&o.x<w&&o.y<h;
      if(o.inside&&o.shown)visible.push(o);
    }
    return project;
  }
  function pick(){
    const candidates=visible.filter(o=>o.name);
    const score=o=>Math.hypot(o.x/w-.5,o.y/h-.5)+o.mag*.034+(keyIds.includes(o.id)?-.25:.05)+(o.body ? .3 : 0);
    const first=candidates.sort((a,b)=>score(a)-score(b))[0];
    state.id=state.face===0&&data.byId[424].shown?'424':first?.id||
      (data.sun>=0?'Sun':'424');
  }
  function circle(x,y,r,color){
    ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();
  }
  function curve(points,color,width=1,dash=[]){
    ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);
    let last=null;
    for(const p of points){
      if(p){
        if(!last)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y);
      }
      last=p;
    }
    ctx.stroke();ctx.setLineDash([]);
  }
  const sequence=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
  function write(text,x,y,size,color){
    ctx.font='600 '+size+'px '+family;
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
    ctx.strokeStyle='#071223e6';ctx.lineWidth=3;
    ctx.strokeText(text,x,y);ctx.fillStyle=color;ctx.fillText(text,x,y);
    labels.push({text,x,y,hw:ctx.measureText(text).width/2+3,hh:size*.63+1});
  }
  function nameAt(text,o,color,scale=1,preferred=0){
    const size=font*scale;
    ctx.font='600 '+size+'px '+family;
    const hw=ctx.measureText(text).width/2+3,hh=size*.63+1;
    const gap=o.id===state.id?font:Math.max(o.radius||0,4)+2;
    const positions=[[0,-1],[0,1],[1,0],[-1,0],[.65,-1],[-.65,-1],[.65,1],[-.65,1]];
    // On small maps a long name sometimes needs its own leader line.
    // Search outward from the selected star without covering other names.
    for(let extra=0;extra<=(o.id===state.id?font*6:0);extra+=font){
      for(let i=0;i<positions.length;i++){
        const [dx,dy]=positions[(i+preferred)%positions.length];
        const x=clamp(o.x+dx*(hw+gap+extra),hw+2,w-hw-2);
        const y=o.y+dy*(hh+gap+extra);
        if(y<hh+1||y>h-hh-1)continue;
        if(labels.some(a=>Math.abs(x-a.x)<hw+a.hw&&Math.abs(y-a.y)<hh+a.hh))continue;
        if(extra){
          const tx=clamp(o.x,x-hw,x+hw),ty=clamp(o.y,y-hh,y+hh);
          const start=font*.8/Math.hypot(tx-o.x,ty-o.y);
          curve([{x:o.x+(tx-o.x)*start,y:o.y+(ty-o.y)*start},{x:tx,y:ty}],color);
        }
        write(text,x,y,size,color);
        if(o.id)hits.push({id:o.id,x,y,hw,hh});
        return true;
      }
    }
    return false;
  }
  function background(project){
    const all=state.face===4,day=data.sun>=0,dusk=data.sun>-18;
    const gradient=ctx.createLinearGradient(0,0,0,h);
    gradient.addColorStop(0,day?'#1763a1':'#040a1d');
    gradient.addColorStop(.62,day?'#509bd0':dusk?'#253462':'#0d2146');
    gradient.addColorStop(1,day?'#a4daed':dusk?'#d58063':'#224761');
    ctx.fillStyle='#060e1c';ctx.fillRect(0,0,w,h);
    ctx.beginPath();
    if(all)ctx.arc(w/2,h/2,Sky.radius(w,h),0,Math.PI*2);
    else{
      ctx.moveTo(0,0);ctx.lineTo(w,0);
      for(let i=115;i>=-115;i--){
        const p=project(state.face*90+i,0);ctx.lineTo(p.x,p.y);
      }
    }
    ctx.closePath();ctx.fillStyle=gradient;ctx.fill();
    ctx.strokeStyle='#76a7bd';ctx.lineWidth=1.2;ctx.stroke();
    for(const alt of [30,60]){
      curve(sequence(181,i=>project(i*2,alt)),'#a4cdf82e',1,[3,5]);
    }
    for(let a=0;a<360;a+=45){
      curve(sequence(31,i=>project(a,i*3)),'#a4cdf82e',1);
      if(all&&a%90===0||!all&&Math.abs(((a-state.face*90+540)%360)-180)<=45){
        const p=project(a,0);
        const x=all?p.x-font*.8*Math.sin(a*Math.PI/180):p.x;
        const y=all?p.y-font*.8*Math.cos(a*Math.PI/180):p.y+font*.96;
        if(x>=font*.95&&x<=w-font*.95)write(Sky.compass(a),x,Math.min(y,h-font*.7),font,'#aefcee');
      }
    }
  }
  function figures(){
    const names=[];
    for(const [name,...lines] of Sky.figures){
      const members=[...new Set(lines.flat())].map(i=>data.byId[i]);
      const prominent=members.some(m=>m.id===state.id);
      const triangle=name.includes('大三角')||name.includes('四辺形');
      for(const ids of lines){
        curve(ids.map(id=>data.byId[id].shown?data.byId[id]:null),
          triangle?(prominent?'#6bf1d5ce':'#6bf1d587'):(prominent?'#a6ceffe6':'#93bff599'),
          prominent?1.6:1.1,triangle?[5,4]:[]);
      }
      if(members.every(m=>m.shown&&m.inside)){
        const mean=k=>members.reduce((v,m)=>v+m[k],0)/members.length;
        names.push({name,x:mean('x'),y:mean('y'),prominent});
      }
    }
    return names.sort((a,b)=>+b.prominent-+a.prominent);
  }
  function track(project){
    const points=sequence(37,i=>{
      const o=Sky.position(state.id,state.ms+(i-18)*hour/6,state.place);
      return o.alt>=0?project(o.az,o.alt):null;
    });
    curve(points.slice(0,19),'#89b7fb',2,[]);
    curve(points.slice(18),'#ffce7a',2,[4,4]);
    for(let i=0;i<=36;i+=6){
      const p=points[i];
      if(!p||i===18)continue;
      circle(p.x,p.y,3,i<18?'#89b7fb':'#ffce7a');
    }
  }
  function drawStar(o){
    const color=colors[o.id]||(o.bv>1.2?'#ffb57e':o.bv>.6?'#ffe6be':o.bv<.12?'#bcdfff':'#edf6ff');
    const r=o.id==='Sun'||o.id==='Moon'?font*.53:
      (o.body?3.3:Math.max(.62,2.85-o.mag*.49))*font/13;
    o.radius=r;
    if(r>1.85||o.id===state.id){
      const glow=ctx.createRadialGradient(o.x,o.y,0,o.x,o.y,5*r);
      glow.addColorStop(0,color+'95');glow.addColorStop(1,color+'00');
      circle(o.x,o.y,5*r,glow);
    }
    circle(o.x,o.y,r,color);
    if(o.name)labels.push({x:o.x,y:o.y,hw:r+2,hh:r+2});
  }
  function paint(project){
    hits=[];labels=[];
    background(project);
    const patterns=state.links?figures():[];
    if(state.trail)track(project);
    const current=data.byId[state.id];
    for(const o of visible)drawStar(o);
    if(current.inside&&current.shown){
      ctx.beginPath();ctx.strokeStyle='#ffd075';ctx.lineWidth=1.8;
      ctx.arc(current.x,current.y,font*.79,0,Math.PI*2);ctx.stroke();
      labels.push({x:current.x,y:current.y,hw:font*.8,hh:font*.8});
      nameAt(current.name,current,'#ffdc90');
    }
    const mainPattern=Sky.figures.find(([name,...lines])=>
      /大三角|四辺形/.test(name)&&lines.flat().includes(+state.id));
    const anchors=mainPattern?.[1]||[];
    const priority=o=>anchors.includes(+o.id)?-20:o.body?-10:keyIds.includes(o.id)?o.mag:o.mag+3;
    const choices=visible.filter(o=>o.name&&o!==current).sort((a,b)=>priority(a)-priority(b));
    const capacity=clamp(Math.floor(w*h/(font*font*128)),4,13);
    for(const p of patterns.slice(0,2))nameAt(p.name,p,'#8ef5e5',.95,2);
    for(const o of choices){
      if(hits.length>=capacity)break;
      nameAt(o.name,o,o.body?'#ffe5b2':'#f2f7ff');
    }
  }
  function description(o){
    if(o.alt<0)return '「データ」で他の時刻の高さを見よう。';
    if(!o.inside&&o.shown)return dirs[Sky.facing(o.az)]+'の空を選ぶと位置が分かるよ。';
    if(o.id==='Sun')return '太陽を直接見ないでね。';
    if(data.sun>=0)return '昼は太陽と月の位置だけを表示。';
    if(!o.shown)return '薄明のため、暗い星は省略しているよ。';
    if(state.trail)return '1時間ごとの位置　青は前、黄は後';
    if(state.face===4)return '見上げた空。中心が真上、外周が地平線。';
    if(o.id==='424')return '北極星のまわりを星が反時計回りに動くよ。';
    if(o.alt<8)return '地平線のすぐ近く。山や建物に注意。';
    if(o.id==='Moon')return '月の位置を表すよ。形は「月の満ち欠け」で。';
    if(!o.body&&o.alt<75){
      if(state.face===1&&o.az>15&&o.az<165)return '東の星は上へ。1時間後の高さは？';
      if(state.face===3&&o.az>195&&o.az<345)return '西の星は下へ。1時間後の高さは？';
      if(state.face===2&&Math.abs(o.az-180)<60)return '南を向くと、星は左から右へ動くよ。';
    }
    return '星の名前を押して、1時間後と比べよう。';
  }
  function schedule(o){
    const rows=[];
    for(const n of [1,2,3,6,9,12]){
      const ms=state.ms+n*hour;
      if(ms>max)break;
      const then=Sky.position(o.id,ms,state.place);
      const time=(ymd(ms)===ymd(state.ms)?'':'翌 ')+hm(ms);
      const where=then.alt>=0?sector(then)+' '+Math.round(then.alt)+'°':'地平線の下';
      rows.push(`<button data-ms="${ms}">${time}<span>${where}</span></button>`);
    }
    return rows.length?`<div class="sky-sub">時刻を選んで位置を比べよう</div>
      <div class="sky-hours">${rows.join('')}</div>`:'';
  }
  function readings(o){
    const above=data.objects.filter(s=>s.name&&s.shown).sort((a,b)=>a.az-b.az);
    const direction=o.alt>89.95?'天頂':sector(o)+'　'+degrees(o.az);
    const list=above.map(s=>`<button class="sky-object ${s===o?'on':''}" data-id="${s.id}"><span>${s.name}</span><span>${sector(s)}</span><span>${degrees(s.alt)}</span></button>`).join('');
    $('readings').innerHTML=`<h3>${o.name}</h3>
      <div class="meter"><span class="k">方位（北が0°）</span><span>${direction}</span></div>
      <div class="meter"><span class="k">高度</span><span>${degrees(o.alt)}${o.alt<0?'（地平線の下）':''}</span></div>
      ${schedule(o)}
      <div class="note">${data.sun>=0?'昼は恒星と惑星を省略。太陽を直接見ないでね。':'名前を押すと、その方角を向くよ。空の明るさや地形によっては見えないこともあるよ。'}</div>
      <div class="sky-sub">主な天体の方角と高度（全方位）</div>${list}`;
  }
  function render(auto=false,center=false){
    updateData();
    if(center&&state.face!==4)state.face=Sky.facing(data.byId[state.id].az);
    const project=projectAll();
    if(auto===true||(auto==='direction'&&!visible.includes(data.byId[state.id])))pick();
    const o=data.byId[state.id];
    paint(project);
    $('stamp').textContent=Sky.places[state.place][0]+'　'+ymd(state.ms).slice(5).replace('-','/')+'　'+hm(state.ms);
    $('light').textContent=(state.face===4?'全天':dirs[state.face]+'の空')+'・'+data.light;
    $('skyStatus').innerHTML=o.name+'　'+(o.alt<0?'地平線の下':sector(o)+'　高度 '+Math.round(o.alt)+'°')+'<small>'+description(o)+'</small>';
    $('clock').value=clock(state.ms);
    $('clock').style.setProperty('--p',clock(state.ms)/1435*100+'%');
    $('clock').setAttribute('aria-valuetext',hm(state.ms));
    $('clockValue').textContent=hm(state.ms);
    $('date').value=ymd(state.ms);$('city').value=state.place;$('target').value=state.id;
    [...$('direction').children].forEach((btn,i)=>btn.classList.toggle('on',i===state.face));
    for(const id of ['trail','links'])$(id).classList.toggle('on',state[id]);
    $('earlier').disabled=state.ms-hour<min;$('later').disabled=state.ms+hour>max;
    $('prevMonth').disabled=ymd(state.ms).startsWith('2000-01');
    $('nextMonth').disabled=ymd(state.ms).startsWith('2050-12');
    readings(o);
  }
  function stop(){
    clearInterval(timer);timer=null;
    setPlayback($('play'),false,'再生');
  }
  function change(patch,auto=false,center=false){
    stop();Object.assign(state,patch);
    state.ms=clamp(state.ms,min,max);
    render(auto,center);
  }
  function select(id){change({id},false,true)}
  function shiftMonth(delta){
    const d=local(state.ms),day=d.getUTCDate();
    d.setUTCMonth(d.getUTCMonth()+delta,1);
    const end=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();
    d.setUTCDate(Math.min(day,end));change({ms:d.getTime()-JST});
  }
  function resize(){
    const r=cv.getBoundingClientRect();
    if(r.width<=0||r.height<=0)return;
    w=r.width;h=r.height;
    const dpr=Math.min(devicePixelRatio||1,2);
    cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    font=clamp(Math.min(h/22,w/30),11.5,22);
    render();
  }
  function initial(ms){
    const month=local(ms).getUTCMonth()+1;
    const face=month>=11||month<=1||month===4||month===7||month===9?1:2;
    change({ms,face},true);
  }
  Sky.places.forEach(([name],i)=>$('city').add(new Option(name,i)));
  for(const [id,name] of Object.entries(Sky.solar))$('target').add(new Option(name,id));
  for(const s of [named.find(o=>o.id==='424'),...named.filter(o=>o.id!=='424')])$('target').add(new Option(s.name,s.id));
  presets.forEach(([name],i)=>$('preset').add(new Option(name,i)));
  $('preset').onchange=e=>{
    if(!e.target.value)return;
    const [,month,day,hr,face,id]=presets[+e.target.value];
    const ms=Date.UTC(local(state.ms).getUTCFullYear(),month-1,day,hr-9);
    change({face,id,ms,links:true,trail:false});
    e.target.value='';
  };
  [...$('direction').children].forEach((btn,face)=>btn.onclick=()=>change({face},'direction'));
  for(const el of document.querySelectorAll('.controls select, #date')){
    el.addEventListener('focus',stop);el.addEventListener('pointerdown',stop);
  }
  $('city').onchange=e=>change({place:+e.target.value});
  $('date').onchange=e=>{
    if(e.target.validity.valid&&e.target.value){
      change({ms:Date.parse(e.target.value+'T'+hm(state.ms)+':00+09:00')});
    }else e.target.value=ymd(state.ms);
  };
  $('target').onchange=e=>select(e.target.value);
  $('clock').oninput=e=>change({ms:state.ms+(+e.target.value-clock(state.ms))*60000});
  $('now').onclick=()=>{
    const ms=Math.floor(Date.now()/step)*step;
    change({ms,face:4},true);
  };
  $('tonight').onclick=()=>initial(night());
  $('reset').onclick=()=>{Object.assign(state,{place:3,links:true,trail:false});initial(night())};
  $('earlier').onclick=()=>change({ms:state.ms-hour});
  $('later').onclick=()=>change({ms:state.ms+hour});
  $('prevMonth').onclick=()=>shiftMonth(-1);
  $('nextMonth').onclick=()=>shiftMonth(1);
  $('play').onclick=()=>{
    if(timer!==null)return stop();
    setPlayback($('play'),true,'停止');
    timer=setInterval(()=>{
      state.ms=Math.min(max,state.ms+step);
      if(state.ms===max)stop();
      render();
    },180);
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  for(const id of ['trail','links'])$(id).onclick=()=>change({[id]:!state[id]});
  $('readings').onclick=e=>{
    const time=e.target.closest('[data-ms]');
    if(time){
      change({ms:+time.dataset.ms},false,true);
      $('clock').focus({preventScroll:true});
      return;
    }
    const id=e.target.closest('[data-id]')?.dataset.id;
    if(id){
      select(id);
      $('readings').querySelector('.on')?.focus({preventScroll:true});
    }
  };
  document.querySelectorAll('.tabbar button').forEach(btn=>btn.onclick=()=>{
    document.querySelectorAll('.tabbar button').forEach(b=>b.classList.toggle('on',b===btn));
    $('readings').hidden=btn.dataset.tab!=='data';$('explanation').hidden=!$('readings').hidden;
  });
  cv.addEventListener('click',e=>{
    const rect=cv.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
    const hit=hits.find(a=>Math.abs(x-a.x)<a.hw&&Math.abs(y-a.y)<a.hh);
    const dist=o=>Math.hypot(o.x-x,o.y-y);
    const nearest=visible.filter(o=>o.name&&dist(o)<=18).sort((a,b)=>dist(a)-dist(b))[0];
    const id=hit?.id||nearest?.id;
    if(id)change({id});
  });
  // The common lesson shell moves the canvas into its final container.
  document.addEventListener('DOMContentLoaded',()=>{
    resize();initial(state.ms);
    new ResizeObserver(resize).observe(cv);
  });
  return {state,change,select,stop,get data(){return data},get visible(){return visible},get labels(){return labels}};
})();

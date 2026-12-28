let dragging=null;
const handles=new Map();
// Small SVG laboratory. All labels and fragments come from lesson files.
const cv=document.querySelector('#cv'), controls=document.querySelector('.controls');
const mint='#6bf1d5', gold='#ffc66b', blue='#73baff', pink='#ff8899', white='#edf5ff', dim='#a4bbd9', grey='#314967';
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const txt=(x,y,t,c=white,size=18,anchor='middle')=>`<text x="${x}" y="${y}" fill="${c}" font-size="${size}" text-anchor="${anchor}" dominant-baseline="central">${t}</text>`;
const dot=(x,y,r,c,stroke='none')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${stroke}" stroke-width="2"/>`;
const box=(x,y,w,h,c,r=8,stroke='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${stroke}" stroke-width="2"/>`;
const path=(d,c,w=2,fill='none',extra='')=>`<path d="${d}" fill="${fill}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const line=(x,y,u,v,c=grey,w=2,extra='')=>path(`M${x} ${y}L${u} ${v}`,c,w,'none',extra);
function arrow(x,y,u,v,c,w=4){
  const a=Math.atan2(v-y,u-x), dx=10*Math.cos(a),dy=10*Math.sin(a);
  return line(x,y,u,v,c,w)+path(`M${u-dx-dy*.6} ${v-dy+dx*.6}L${u} ${v}L${u-dx+dy*.6} ${v-dy-dx*.6}`,c,w);
}
const dash='stroke-dasharray="5 6"';
const clamp=(x,min,max)=>Math.max(min,Math.min(x,max));
const round=(x,d=1)=>Number(x.toFixed(d));
const params={}, fields=[], actions=[];
let model={},renderLesson,interval=null,playButton;
function slider(id,title,min,max,step,value,unit=''){
  params[id]=value;
  controls.insertAdjacentHTML('beforeend',`<div class="sl"><label>${title}</label><input type="range" min="${min}" max="${max}" step="${step}" id="${id}" value="${value}"><b></b></div>`);
  const el=document.getElementById(id);
  el.oninput=()=>{stop();params[id]=+el.value;refresh()};
  fields.push(()=>{
    if (+el.value!==params[id]) el.value=params[id];
    const span=el.max-el.min;
    const fill=(span?(el.value-el.min)*100/span:0)+'%';
    if (el.style.getPropertyValue('--p')!==fill) el.style.setProperty('--p',fill);
    const value=round(params[id],3)+unit;
    if (el.nextElementSibling.textContent!==value) el.nextElementSibling.textContent=value;
  });
}
function segment(id,title,options,n=0){
  params[id]=n;
  controls.insertAdjacentHTML('beforeend',`<div><div class="caption">${title}</div><div class="seg" id="${id}">${options.map(s=>'<button>'+s+'</button>').join('')}</div></div>`);
  document.querySelectorAll('#'+id+' button').forEach((b,i)=>{
    b.onclick=()=>{stop();params[id]=i;refresh()};
    fields.push(()=>b.classList.toggle('on',params[id]===i));
  });
}
function action(label,fn){
  const el=document.createElement('button');
  el.textContent=label;el.className='cbtn';
  el.onclick=()=>{stop();fn();refresh()};
  controls.append(el);actions.push(el);return el;
}
function stop(){
  clearInterval(interval);interval=null;
  if(!playButton)return;
  if(playButton.classList.contains('warm'))setPlayback(playButton,false,playButton.dataset.label);
  else playButton.textContent=playButton.dataset.label;
}
function play(label,step,delay){
  playButton=action(label,()=>{});
  playButton.dataset.label=label;
  playButton.classList.add('warm');
  setPlayback(playButton,false,label);
  playButton.onclick=()=>{
    if(interval!==null)return stop();
    setPlayback(playButton,true,'一時停止');
    interval=setInterval(()=>{if(step()===false)stop();refresh()},delay);
  };
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
let lastReadings;
function refresh(){
  const {picture,rows,note,summary,record}=renderLesson(params);
  fields.forEach(f=>f());
  // A continuously animated SVG can keep its existing paths and update them in place.
  if(picture!==undefined)cv.innerHTML=picture;
  const strip=document.querySelector('.summary');
  if (strip.textContent!==summary) strip.textContent=summary;
  // Some lessons use the strip for an instruction. Record the observation
  // instead, so both snapshots still make sense away from the controls.
  if (strip.dataset.record!==record) {
    if (record) strip.dataset.record=record;
    else delete strip.dataset.record;
  }
  const readings=rows.map(([k,v])=>`<div class="meter"><span class="k">${k}</span><span class="v">${v}</span></div>`).join('')+'<p class="note">'+note+'</p>';
  if (readings!==lastReadings) {
    document.querySelector('#readings').innerHTML=readings;
    lastReadings=readings;
  }
}
function start(explanation,render){
  renderLesson=render;
  document.querySelector('#explanation').innerHTML=explanation;
  const initial={...params};
  const reset=action('はじめに戻す',()=>Object.assign(params,initial));
  reset.classList.add('reset');
  reset.dataset.icon='reset';
  document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{
    document.querySelectorAll('[data-tab]').forEach(el=>el.classList.toggle('on',b===el));
    document.querySelector('#readings').hidden=b.dataset.tab!=='data';
    document.querySelector('#explanation').hidden=b.dataset.tab==='data';
  });
  document.querySelector('.stage').insertAdjacentHTML('beforeend','<span class="summary"></span>');
  refresh();
}

// The same value can be changed by a slider, keyboard or a point on the diagram.
function grip(x,y,key,onMove,color=gold,onRelease){
  handles.set(key,{onMove,onRelease});
  // Chevrons follow the input axis, even when the point travels on a curve.
  const horizontal=['time','point','magnet','elapsed','mass','clock','value','heat','amountA','amountB','temperature'].includes(key);
  const vertical=key==='DE';
  const direction=horizontal||vertical ? `<g transform="translate(${x} ${y}) rotate(${vertical?90:0})">`+
    path('M-15 -6L-21 0L-15 6M15 -6L21 0L15 6','#071122',7)+
    path('M-15 -6L-21 0L-15 6M15 -6L21 0L15 6',color,3.5)+'</g>' : '';
  return `<g data-grip="${key}" style="cursor:grab">${dot(x,y,30,'transparent')}${dot(x,y,13,'#0c182c',color)}${dot(x,y,8,color)}${direction}</g>`;
}
// Some mobile engines start a page gesture even with touch-action:none on
// an SVG child. Reserve a single finger only when it started on a handle.
cv.addEventListener('touchstart',e=>{
  if(e.touches.length===1&&e.cancelable&&e.target.closest('[data-grip]'))e.preventDefault();
},{passive:false});
cv.addEventListener('pointerdown',e=>{
  const key=e.target.closest('[data-grip]')?.dataset.grip;
  if(!key||dragging||!e.isPrimary||e.button!==0)return;
  stop();
  dragging={id:e.pointerId,...handles.get(key)};
  cv.setPointerCapture(e.pointerId);
});
cv.addEventListener('pointermove',e=>{
  if(dragging?.id!==e.pointerId)return;
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(cv.getScreenCTM().inverse());
  dragging.onMove(p.x,p.y);refresh();
});
function release(e){
  if(!dragging||e.isTrusted&&dragging.id!==e.pointerId)return;
  const finish=dragging.onRelease;
  dragging=null;
  if(finish){finish();refresh()}
}
for(const type of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(type,release);
function stat(x,y,w,label,value,color=mint){
  return box(x,y,w,76,'#10243d',14,grey)+txt(x+w/2,y+22,label,dim,19)+txt(x+w/2,y+51,value,color,23);
}
function polygon(points,c,opacity='22'){
  return path('M'+points.map(p=>p.join(' ')).join('L')+'Z',c,3,c+opacity);
}
// Reuse the same shading on each coloured ball. Keep the definition
// in the lesson SVG so it travels with a recorded comparison frame.
const orbLighting=`<defs><radialGradient id="orbLight" fx=".28" fy=".23" r=".54">
  <stop stop-color="#ffffff" stop-opacity=".78"/>
  <stop offset=".31" stop-color="#ffffff" stop-opacity=".15"/>
  <stop offset=".5" stop-color="#24344a" stop-opacity="0"/>
  <stop offset=".94" stop-color="#071021" stop-opacity=".46"/>
  <stop offset="1" stop-color="#071021" stop-opacity=".14"/>
</radialGradient></defs>`;
function orb(x,y,r,c){
  return dot(x,y,r,c)+dot(x,y,r,'url(#orbLight)');
}

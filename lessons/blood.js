// Each segment begins at the named waypoint. The path, dots and tracked cell
// share one distance coordinate, including the bends inside the heart.
const stops=[
  ['右心房',251,144,'全身から戻った血液を受け取る。','M230 182Q251 182 251 203V299Q251 320 230 320'],
  ['右心室',251,282,'肺に向けて血液を送り出す。','M230 320H69Q42 320 42 293V119'],
  ['肺動脈',114,119,'酸素が少ない血液を肺へ運ぶ。','M42 119V94Q42 67 69 67H330'],
  ['肺の毛細血管',330,31,'酸素を受け取り、二酸化炭素を渡す。','M330 67H591Q618 67 618 94V119'],
  ['肺静脈',546,119,'酸素が多い血液が心臓へ戻る。','M618 119V155Q618 182 591 182H430'],
  ['左心房',409,144,'肺から戻った血液を受け取る。','M430 182Q409 182 409 203V299Q409 320 430 320'],
  ['左心室',409,282,'全身に向けて血液を送り出す。','M430 320H591Q618 320 618 347V377'],
  ['大動脈',546,373,'酸素が多い血液を全身へ運ぶ。','M618 377V380Q618 407 591 407H330'],
  ['全身の毛細血管',330,443,'酸素を渡し、二酸化炭素を受け取る。','M330 407H157Q130 407 130 380V365'],
  ['大静脈',202,373,'酸素が少ない血液が心臓へ戻る。','M130 365V209Q130 182 157 182H230']
];
const rich=i=>i>=3&&i<8;
const routeColor=i=>rich(i)?pink:blue;
const count=stops.length;
function drawCircuit(){
  let svg=box(172,100,316,249,'#151a2f',32,'#49516b')+txt(330,229,'心臓',dim,22);
  for(const x of [251,409]){
    const c=x===251?blue:pink;
    for(const y of [158,296])svg+=box(x-67,y-44,134,88,c+'10',20,c+'66');
  }
  svg+=txt(133,31,'酸素が少ない',blue,21)+txt(527,31,'酸素が多い',pink,21);
  // The pulmonary artery passes over the vena cava, with no junction.
  for(const i of [9,0,1,2,3,4,5,6,7,8]){
    const d=stops[i][4],c=routeColor(i);
    if(i===1)svg+=line(111,320,149,320,'#060c18',30);
    svg+=path(d,c,18,'none',`data-road="${i}"`)+path(d,rich(i)?'#823450':'#235b94',12)+
      path(d,rich(i)?'#ffb0ba':'#9adaff',8,'none',`data-dots="${i}"`);
  }
  for(const [i,x,y,dx,dy] of [[0,251,229,0,1],[1,42,224,0,-1],[2,177,67,1,0],
    [3,483,67,1,0],[4,540,182,-1,0],[5,409,229,0,1],[6,540,320,1,0],
    [7,462,407,-1,0],[8,216,407,-1,0],[9,130,251,0,-1]]){
    svg+=path(`M${x-6*dx-9*dy} ${y-6*dy+9*dx}L${x+6*dx} ${y+6*dy}L${x-6*dx+9*dy} ${y-6*dy-9*dx}`,'#f5faff',5);
  }
  for(const [j,[name,x,y]] of stops.entries()){
    const w=name.length>4?200:108,c=routeColor(j);
    svg+=`<g data-stop="${j}" role="button" tabindex="0" aria-label="${name}から見る">`+
      box(x-w/2,y-22,w,44,rich(j)?'#351f32':'#0d2947',12,c)+txt(x,y,name,white,23)+
      `<rect x="${x-w/2}" y="${y-30}" width="${w}" height="60" fill="transparent" style="fill:transparent;stroke:none"/></g>`;
  }
  return svg+'<g id="tracker" pointer-events="none">'+dot(0,0,19,'#ffd36833')+dot(0,0,13,gold,'#231a12')+dot(0,0,6,'#fff6cf')+'</g>';
}
cv.innerHTML=drawCircuit();
const roads=stops.map((_,i)=>cv.querySelector('[data-road="'+i+'"]'));
const dots=stops.map((_,i)=>cv.querySelector('[data-dots="'+i+'"]'));
const lengths=roads.map(p=>p.getTotalLength());
const offsets=[0];
for(const length of lengths)offsets.push(offsets.at(-1)+length);
const total=offsets.at(-1),spacing=total/46;
dots.forEach(p=>p.setAttribute('stroke-dasharray','0.1 '+(spacing-.1)));
const tracer=document.getElementById('tracker');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let running=!reduced.matches,distance=0,flow=0,frameId=0,lastTime=0;
params.index=0;
function locate(index){
  running=false;
  params.index=(index+count)%count;
  distance=offsets[params.index];
}
const circuits=document.querySelectorAll('#circuits button');
for(const button of circuits)button.onclick=()=>{
  locate(+button.dataset.start);
  running=!reduced.matches;
  refresh();
};
const nextPlace=action('次へ →',()=>locate(params.index+1));
const prevPlace=action('← 前へ',()=>locate(params.index-1));
const runButton=action('流す',()=>running=!running);
runButton.classList.add('warm');
const nav=document.createElement('div');
nav.className='quick-actions thirds';
controls.append(nav);
nav.append(prevPlace,runButton,nextPlace);
segment('speed','流れの速さ',['ゆっくり','ふつう','速い'],1);
function positionCells(){
  const i=params.index;
  const p=roads[i].getPointAtLength(distance-offsets[i]);
  tracer.setAttribute('transform',`translate(${p.x} ${p.y})`);
  dots.forEach((el,j)=>el.setAttribute('stroke-dashoffset',(offsets[j]-flow)%spacing));
}
function tick(time){
  frameId=0;
  if(!running||document.hidden)return;
  const dt=lastTime?Math.min(time-lastTime,80):0;
  lastTime=time;
  const step=dt*[.055,.105,.185][params.speed];
  distance=(distance+step)%total;
  flow=(flow+step)%spacing;
  if(distance>=offsets[params.index+1]||distance<offsets[params.index]){
    params.index=(params.index+1)%count;
    refresh();
  }else{
    positionCells();
    frameId=requestAnimationFrame(tick);
  }
}
function schedule(){
  if(!running||document.hidden){
    cancelAnimationFrame(frameId);frameId=lastTime=0;
  }else if(!frameId)frameId=requestAnimationFrame(tick);
}
function selectPlace(e){
  const target=e.target.closest('[data-stop]');
  if(!target)return;
  e.preventDefault();
  locate(+target.dataset.stop);refresh();
}
cv.addEventListener('click',selectPlace);
cv.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')selectPlace(e)});
document.addEventListener('visibilitychange',schedule);
reduced.addEventListener('change',()=>{if(reduced.matches){running=false;refresh()}});
start('<h3>金色の点を追おう</h3><p>「肺循環」「体循環」を押すと、それぞれの出発点から追えるよ。金色の点は注目する赤血球。ほかの点も同時に流れている。場所の名前を押すとそこで止まるよ。</p><h3>心臓を2回通る</h3><p>右心室 → 肺 → 左心房が肺循環。左心室 → 全身 → 右心房が体循環。左右は体を正面から見た向きだよ。</p><p>心臓から出るのが動脈、心臓に戻るのが静脈。肺動脈を流れる血液は酸素が少なく、肺静脈では多い。</p><p>青は酸素が少ないことを表す記号で、実際の血液は暗い赤色。交差点で血液は混ざらない。速さ・血管の太さ・心臓の形は模式的に示しているよ。</p>',({index:i})=>{
  const [name,,,note]=stops[i],next=stops[(i+1)%count][0];
  // Flow inside either side of the heart joins the two circulations.
  const route=i===0||i===5?'心臓の中':i<5?'肺循環':'体循環';
  model={rich:rich(i),route};
  circuits.forEach(b=>{
    const start=+b.dataset.start;
    const active=i>=start&&i<start+4;
    b.classList.toggle('current',active);
    if(active)b.setAttribute('aria-current','step');
    else b.removeAttribute('aria-current');
  });
  setPlayback(runButton,running,running?'停止':'流す');
  cv.querySelectorAll('[data-stop]').forEach((el,j)=>el.classList.toggle('active',j===i));
  document.querySelector('.summary').dataset.note=note;
  positionCells();
  schedule();
  return {summary:name+' → '+next,rows:[['今の経路',route],['出発点',name],['次の場所',next],['ここを出る血液',rich(i)?'酸素が多い':'酸素が少ない']],note};
});
actions.at(-1).onclick=()=>{locate(0);params.speed=1;flow=0;running=!reduced.matches;refresh()};

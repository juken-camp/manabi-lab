segment('mode','場面',['出会い','追いつき','往復']);
slider('time','経過時間',0,10,.1,2,' 分');
play('時間を進める',()=>{
  if(params.time>=model.end)params.time=0;
  const next=Math.min(model.end,params.time+model.end/200);
  // Stop on an exact intersection, even between two frames.
  const hit=model.event!==null && params.time<model.event-1e-8 && next>=model.event-1e-8;
  params.time=hit?model.event:next;
  return !hit && next<model.end;
},50);
const jumpTo=action('出会う瞬間へ',()=>params.time=model.event);
slider('distance','道の長さ',300,1200,100,600,' m');
slider('speedA','A の分速',40,120,10,60,' m/分');
slider('speedB','B の分速',40,120,10,90,' m/分');
slider('delay','B の出発の遅れ',1,6,1,2,' 分');
slider('rest','A の休憩',0,6,1,0,' 分');
const get=id=>document.getElementById(id);
const fmt=x=>(Math.abs(round(x,2)-x)<1e-8?'':'約')+round(x,2);
fields.push(()=>{
  const m=params.mode,back=m===2;
  get('delay').parentElement.hidden=m!==1;
  for(const [id,both,solo] of [['speedA','A の分速','行きの分速'],['speedB','B の分速','帰りの分速'],
    ['distance','道の長さ','片道の距離'],['rest','A が中間で休憩','折り返しで休憩']]){
    get(id).previousElementSibling.textContent=back?solo:both;
  }
  jumpTo.disabled=model.event===null;
  jumpTo.textContent=jumpTo.disabled?'途中では追いつかない':['出会う瞬間へ','追いつく瞬間へ','折り返し地点へ'][m];
  const time=get('time');
  time.nextElementSibling.textContent=fmt(params.time)+' 分';
  time.setAttribute('aria-valuetext',fmt(params.time)+' 分');
  if(interval===null)setPlayback(playButton,false,params.time===model.end?'はじめから再生':playButton.dataset.label);
});
get('time').step='any';
get('time').oninput=()=>{
  stop();
  const t=+get('time').value;
  params.time=t>=model.end?model.end:Math.min(model.end,round(t));
  refresh();
};
get('mode').addEventListener('click',e=>{if(e.target.closest('button'))params.time=0},true);

// Vertices give minutes and position measured from the same end of the road.
function position(points,t){
  for(let i=1;i<points.length;i++){
    const [a,x]=points[i-1],[b,y]=points[i];
    if(t<=b)return x+(y-x)*(t-a)/(b-a);
  }
  return points.at(-1)[1];
}
function trip({mode,distance:d,speedA:a,speedB:b,delay,rest}){
  const back=mode===2,startB=mode===1?delay:0;
  const mid=(back?d:d/2)/a;
  const A=[[0,0],[mid,back?d:d/2]];
  if(rest)A.push([mid+rest,A.at(-1)[1]]);
  A.push([mid+rest+(back?d/b:mid),back?0:d]);
  const endA=A.at(-1)[0];
  if(back)return {A,B:null,end:endA,event:mid,average:2*d/endA};
  const B=[[0,mode===0?d:0]];
  if(startB)B.push([startB,0]);
  const endB=startB+d/b;
  B.push([endB,mode===0?0:d]);
  const end=Math.max(endA,endB);
  // Extend a finished route horizontally. Sharing the finish after waiting
  // is not a catch on the way. A simultaneous finish counts.
  if(endA<end)A.push([end,d]);
  if(endB<end)B.push([end,B.at(-1)[1]]);
  const gap=t=>position(A,t)-position(B,t);
  let event=null;
  const limit=Math.min(endA,endB);
  const times=[startB,...A.map(q=>q[0]).filter(t=>t>startB&&t<limit),limit];
  if(limit>startB)for(let i=1;i<times.length;i++){
    const lo=times[i-1],hi=times[i],u=gap(lo),v=gap(hi);
    if(Math.abs(v)<1e-8){event=hi;break}
    if(u*v<0){event=lo+(hi-lo)*u/(u-v);break}
  }
  return {A,B,end,event,endA,endB};
}

function walker(x,y,color,dir,pos,moving){
  const swing=moving?6+Math.sin(pos*.16)*4:4;
  const person=dot(0,-30,6.5,color)+line(0,-19,0,-10,color,7)+
    path(`M${-swing} -12L0 -20L${swing} -14`,color,4)+
    path(`M${-swing} 0L0 -10L${swing} 0`,color,5);
  return `<g transform="translate(${x} ${y}) scale(${dir} 1)">`+person+'</g>';
}
function road(p,r){
  const {distance:d,time:t,mode}=p,back=mode===2;
  const X=s=>84+440*s/d;
  let v=txt(84,22,'0 m',dim,20)+txt(524,22,d+' m',dim,20)+txt(304,22,fmt(t)+' 分後',white,24);
  v+=box(65,43,478,105,'#142338',12)+line(84,43,84,148,grey,2,dash)+line(524,43,524,148,grey,2,dash);
  if(!back&&r.event!==null&&Math.abs(t-r.event)<1e-7)
    v+=box(X(r.a)-18,44,36,102,'#ffffff18',10,white);
  for(const [i,points] of [r.A,r.B].entries()){
    if(!points)continue;
    const c=i?gold:mint,y=back?113:87+i*50,at=position(points,t);
    const dir=i?(mode===0?-1:1):(back&&t>=r.event?-1:1);
    const moving=Math.abs(position(points,t+.0001)-at)>.000001;
    v+=txt(36,y-15,i?'B':'A',c,22)+line(84,y+3,524,y+3,grey,3);
    if(back&&dir<0)v+=line(84,y+3,524,y+3,mint,4);
    v+=line(dir===1?84:524,y+3,X(at),y+3,back&&dir<0?gold:c,4);
    v+=walker(X(at),y,back&&dir<0?gold:c,dir,at,moving);
    if(moving)v+=arrow(565-11*dir,y-15,565+11*dir,y-15,back&&dir<0?gold:c,3);
  }
  if(back)v+=txt(302,60,t<r.event?'行き':t<r.event+p.rest?'休憩中':t<r.end?'帰り':'到着',white,20);

  return v;
}

function graph(p,r){
  const {distance:d,time:t}=p;
  const extent=Math.ceil(r.end/4)*4;
  const X=x=>84+440*x/extent,Y=y=>337-128*y/d;
  let v=txt(28,174,'左端からの位置（m）',dim,19,'start')+txt(570,174,'時間（分）',dim,19,'end');
  for(let i=0;i<=4;i++){
    const n=extent*i/4;
    v+=line(X(n),209,X(n),337,grey,1.5)+txt(X(n),367,n,dim,20);
  }
  for(const h of [0,d/2,d])v+=line(84,Y(h),524,Y(h),grey,1.5)+txt(68,Y(h),h,dim,18,'end');
  v+=line(84,209,84,337,dim,2)+line(84,337,524,337,dim,2);
  for(const [j,points] of [r.A,r.B].entries()){
    if(!points)continue;
    for(let i=1;i<points.length;i++){
      const [s,u]=points[i-1],[e,w]=points[i];
      const c=j||(!r.B&&u>w)?gold:mint;
      v+=line(X(s),Y(u),X(e),Y(w),c+'99',3,dash);
      if(t>s)v+=line(X(s),Y(u),X(Math.min(t,e)),Y(position(points,Math.min(t,e))),c,4);
    }
  }
  if(r.event!==null)v+=dot(X(r.event),Y(position(r.A,r.event)),8,'#13233a',white);
  v+=line(X(t),209,X(t),337,white,2,dash);
  if(r.B)v+=dot(X(t),Y(r.b),7,gold,'#091526');
  v+=grip(X(t),Y(r.a),'elapsed',x=>p.time=clamp(round((x-84)*extent/440),0,r.end),
    r.event!==null&&Math.abs(t-r.event)<1e-7?white:!r.B&&t>r.event?gold:mint);
  return v;
}

start(`<h3>道とグラフを見比べよう</h3>
<p>上の式は分速（m/分）× 動いた時間（分）。休憩や出発待ちの時間を引いて計算するよ。端数は表示時に丸めているよ。</p>
<p>道の上では人が移動するよ。下のグラフは横が時間、縦が道の左端からの位置だよ。点線はこれからの予定。白い丸は最初に出会う場所や折り返し地点だよ。点を左右に動かすと、そのときの位置を確かめられるよ。</p>
<p>同じ時刻に同じ場所にいると、2本の線が交わるよ。線が水平なときは休憩中や出発待ち、到着後だよ。</p>
<h3>出会いと追いつき</h3>
<p>向かい合うとき、1分で縮まる距離は2人の分速の和。同じ方向に進むときは分速の差。Aが休む間はBの進んだ分だけ距離が変わるよ。</p>
<p>出会いでは両端から同時に出発。追いつきではAの出発を0分とするよ。Aが先に着いてゴールで待っている場合、途中で追いついたことにはしないよ。</p>
<h3>往復の平均の速さ</h3>
<p>左端に戻ると位置は0 m。でも、進んだ距離は片道の2倍。全体の距離を休憩も含めた時間でわろう。速さはそれぞれの区間で一定とするよ。</p>`,p=>{
  const r=model=trip(p);
  p.time=Math.min(p.time,r.end);
  get('time').max=r.end;
  const {time:t,distance:d,mode:m,speedA:a,speedB:b,rest}=p;
  r.a=position(r.A,t);
  r.b=r.B?position(r.B,t):null;
  // Show distance travelled even when position decreases on the way back.
  const legA=m===2?Math.min(t*a,d):r.a;
  const legB=m===2?(t>r.event?d-r.a:0):m===0?d-r.b:r.b;
  const formula=(key,v,s)=>{
    const minutes=s/v;
    const equal=Math.abs(round(minutes,2)*v-round(s,2))<1e-8;
    return `<span>${key}　${v} × ${round(minutes,2)} ${equal?'＝':'≒'} ${round(s,2)} m</span>`;
  };
  get('travelled').innerHTML=formula(m===2?'行き':'A',a,legA)+formula(m===2?'帰り':'B',b,legB);
  const picture=road(p,r)+graph(p,r);
  const rows=[['経過時間',fmt(t)+' 分'],['A の位置',fmt(r.a)+' m']];
  let summary,note;
  if(m===2){
    const travelled=t<=r.event?r.a:2*d-r.a;
    rows.push(['進んだ距離',fmt(travelled)+' m'],['行き',fmt(d/a)+' 分'],['休憩',rest+' 分'],['帰り',fmt(d/b)+' 分'],
      ['往復の時間',fmt(r.end)+' 分'],['往復の平均',fmt(r.average)+' m/分']);
    summary='往復の平均　分速 '+fmt(r.average)+' m';
    note='往復 '+2*d+' m ÷ 合計 '+fmt(r.end)+' 分で、平均は分速 '+fmt(r.average)+' m。休憩も時間に入るよ。';
  }else{
    const gap=Math.abs(r.a-r.b),caught=r.event!==null;
    const when=m?'追いつき':'出会い';
    const eventAt=caught?position(r.A,r.event):null;
    rows.push(['B の位置',fmt(r.b)+' m'],['2人の間隔',fmt(gap)+' m'],
      [when,caught?fmt(r.event)+' 分後':'途中ではなし']);
    if(caught)rows.push(['そのときの位置',fmt(eventAt)+' m']);
    const onEvent=caught&&Math.abs(t-r.event)<1e-7;
    summary=onEvent?(m?'追いついた！':'出会った！')+'　左から '+fmt(eventAt)+' m':
      !caught&&t>=r.end?'A が先にゴールで待っていたよ':
      m&&t<p.delay?'B は出発待ち　差 '+fmt(gap)+' m':
      rest&&t>=d/(2*a)&&t<d/(2*a)+rest?'A は休憩中　差 '+fmt(gap)+' m':'2人の間隔　'+fmt(gap)+' m';
    note=rest?'休憩で横に伸びた部分は、Aが中間地点で止まっている時間だよ。':
      !m?'1分で '+a+' ＋ '+b+' ＝ '+(a+b)+' m 近づくよ。道の長さをこの数でわると出会う時間が分かるよ。':
      !caught?'AがゴールするまでにBは差を縮めきれないよ。出発の遅れや速さを変えよう。':
      'Bが出るときの差は '+a*p.delay+' m。1分に '+(b-a)+' m 縮むよ。Aの出発から数えるには、Bの出発までの '+p.delay+' 分を足そう。';
  }
  cv.setAttribute('aria-description',rows.map(row=>row.join(' ')).join('。'));
  return {picture,summary,rows,note};
});

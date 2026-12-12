slider('arc','緑の弧ABの中心角',20,340,1,120,'°');
slider('point','点Pの位置（左 ↔ 右）',-100,100,1,0);
params.other=false;
const presets=document.createElement('div');
presets.className='seg';
for(const value of [120,180,240]){
  const button=document.createElement('button');
  button.textContent=value+'°';
  button.onclick=()=>{params.arc=value;refresh()};
  fields.push(()=>button.classList.toggle('on',params.arc===value));
  presets.append(button);
}
document.getElementById('arc').parentElement.after(presets);
action('Pだけ動かす',()=>params.point=params.point>0?-80:80);
action('同じ弦で反対側へ',()=>{
  params.other=!params.other;
  params.arc=360-params.arc;
});
start('<h3>どちらの弧を見ている？</h3><p>点Pを含まない方の弧ABが緑色。その弧に沿って測った中心角の半分が、円周角∠APBだよ。</p><p>青い点Bを動かすと、点Aも左右対称に動く。弧が半円より長くなると、中心角は180°を超え、円周角は90°を超える。</p><p>「同じ弦で反対側へ」で、AとBを固定したままPを反対側に移そう。2つの弧を合わせると360°だから、2つの円周角の和は180°になる。</p>',({arc,point,other})=>{
  const rad=Math.PI/180,O=[191,199],R=149;
  const pos=(a,r=R)=>[O[0]+r*Math.cos(a*rad),O[1]+r*Math.sin(a*rad)];
  const side=other?-1:1,mid=90*side,from=mid-arc/2,to=mid+arc/2;
  const a=other?from:to,b=other?to:from;
  // Leave space between the handles even when P's available arc is very short.
  const half=(360-arc)/2,limit=half-Math.min(15,half*.75);
  const p=-mid+side*point*limit/100;
  const A=pos(a),B=pos(b),P=pos(p);
  const bearing=([x,y])=>Math.atan2(y-P[1],x-P[0]);
  const startAngle=bearing(pos(from));
  const sweep=(bearing(pos(to))-startAngle+2*Math.PI)%(2*Math.PI);
  const inscribed=sweep/rad;
  model={inscribed,arc,A,B,P};
  function sector([x,y],start,size,r,c){
    const end=t=>(x+r*Math.cos(t))+' '+(y+r*Math.sin(t));
    return path(`M${x} ${y}L${end(start)}A${r} ${r} 0 ${size>Math.PI?1:0} 1 ${end(start+size)}Z`,c,2,c+'44');
  }
  const near=Math.min(Math.hypot(P[0]-A[0],P[1]-A[1]),Math.hypot(P[0]-B[0],P[1]-B[1]));
  let picture=dot(...O,R,'#0f203688',grey)+line(...A,...B,dim,2,dash);
  picture+=sector(O,from*rad,arc*rad,41,blue)+sector(P,startAngle,sweep,Math.min(38,near*.74),gold);
  picture+=path(`M${A}L${O}L${B}`,blue,3)+path(`M${A}L${P}L${B}`,gold,3);
  picture+=path(`M${pos(from)}A149 149 0 ${arc>180?1:0} 1 ${pos(to)}`,mint,7,'none','id="selectedArc"');
  picture+=dot(...A,6,mint)+dot(...O,5,blue)+txt(191,199+(arc>270?side:-side)*20,'O',blue);
  for(const [angle,name,c] of [[a,'A',mint],[b,'B',mint],[p,'P',gold]])picture+=txt(...pos(angle,177),name,c,21);
  // Shrink the hit regions together when the ends of the remaining arc get close.
  function handle(x,y,...args){
    const scale=Math.min(1,near/33);
    return `<g transform="translate(${x} ${y}) scale(${scale})">${grip(0,0,...args)}</g>`;
  }
  picture+=handle(...B,'B',(x,y)=>{
    const theta=Math.atan2(Math.max(0,x-O[0]),side*(y-O[1]));
    params.arc=clamp(Math.round(2*theta/rad),20,340);
  },blue);
  picture+=handle(...P,'P',(x,y)=>{
    const offset=Math.atan2(x-O[0],side*(O[1]-y))/rad;
    params.point=clamp(Math.round(100*offset/limit),-100,100);
  });
  picture+=stat(387,62,189,'中心角 AOB',arc+'°',blue)+txt(481,164,'÷ 2',dim,22)+stat(387,191,189,'円周角 APB',round(inscribed)+'°',gold);
  picture+=txt(481,308,arc===180?'直径なら直角！':arc>180?'半円より長い弧':'半円より短い弧',mint,19)+txt(481,342,arc===180?'円周角 ＝ 90°':arc>180?'円周角 ＞ 90°':'円周角 ＜ 90°',gold,18);
  const opposite=180-round(inscribed);
  return {picture,summary:'円周角 '+round(inscribed)+'°',rows:[['中心角',arc+'°'],['円周角',round(inscribed)+'°'],['反対側の円周角',opposite+'°']],note:'Pだけ動かしても同じ弧なら同じ角。弦ABの反対側と合わせると '+round(inscribed)+'° ＋ '+opposite+'° ＝ 180°。'};
});

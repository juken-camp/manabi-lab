segment('mode','求めるもの',['割合','比べる量','もとの量']);
segment('basis','もとにする量（100％）',['A をもとに','B をもとに']);
slider('amountA','A の量',10,200,5,80);
slider('amountB','B の量',10,200,5,100);
slider('givenBase','もとにする量',10,200,5,80);
slider('givenPart','比べる量',10,200,5,100);
slider('percent','割合',25,200,5,125,' %');
const byId=id=>document.getElementById(id);
const tasks=['棒の先を動かそう。100％をAからBに変えると？',
  '割合を半分にすると、比べる量の棒はどうなる？',
  '比べる量が同じで割合が半分なら、もとの量は？'];
fields.push(()=>{
  const m=params.mode;
  byId('basis').parentElement.hidden=m!==0;
  for(const id of ['amountA','amountB'])byId(id).parentElement.hidden=m!==0;
  byId('givenBase').parentElement.hidden=m!==1;
  byId('givenPart').parentElement.hidden=m!==2;
  byId('percent').parentElement.hidden=m===0;
  const task=document.querySelector('.task');
  if(task)task.lastChild.textContent=tasks[m];
});
window.lessonTask=tasks[0];
action('半分の例　50％',()=>example(50));
action('1.5倍の例　150％',()=>example(150));
function example(percent){
  const part=80*percent/100;
  Object.assign(params,{amountA:80,amountB:part,basis:0,givenBase:80,givenPart:part,percent});
}
function quantities({mode,basis,amountA,amountB,givenBase,givenPart,percent}){
  const rate=percent/100;
  if(mode===1)return {base:givenBase,part:givenBase*rate,rate};
  if(mode===2)return {base:givenPart/rate,part:givenPart,rate};
  const [base,part]=basis?[amountB,amountA]:[amountA,amountB];
  return {base,part,rate:part/base};
}
const exact=(n,d=2)=>Math.abs(n-round(n,d))<1e-8;
const approx=(n,d=2)=>(exact(n,d)?'':'約')+round(n,d);

start(`<h3>まず、どちらを100％にする？</h3>
<p>「AはBの何％？」なら、Bがもとにする量だよ。棒の長さをそのままに、100％の位置を入れ替えてみよう。</p>
<p>80をもとにした100は125％で、25％増。反対に100をもとにした80は80％で、20％減。差は同じ20でも、わる数が変わるよ。</p>
<h3>％を小数にして計算しよう</h3>
<p>100％は1倍、50％は0.5倍、125％は1.25倍。「求めるもの」を選ぶと、残りの2つを動かせるよ。</p>
<p>割合 ＝ 比べる量 ÷ もとにする量<br>比べる量 ＝ もとにする量 × 割合<br>もとにする量 ＝ 比べる量 ÷ 割合</p>
<p>2本の棒は同じ縮尺。全体が収まるように、200を超えると縮尺を変えるよ。「約」「≒」は表示のために四捨五入した印だよ。</p>`,p=>{
  const {base,part,rate}=model=quantities(p);
  const swapped=p.mode===0&&p.basis===1;
  const names=swapped?['B','A']:['A','B'];
  const colors=swapped?[gold,mint]:[mint,gold];
  const X=n=>66+462*n/Math.max(200,base,part);
  const percentage=rate*100;
  const formulas=['比べる量 ÷ もとにする量 ＝ 割合','もとにする量 × 割合 ＝ 比べる量','比べる量 ÷ 割合 ＝ もとにする量'];
  const result=[percentage,part,base][p.mode];
  const equation=p.mode===0?part+' ÷ '+base+(exact(rate,4)?' ＝ ':' ≒ ')+round(rate,4)+' ＝ '+round(percentage,2)+'％':
    (p.mode===1?base+' × '+rate:part+' ÷ '+rate)+(exact(result)?' ＝ ':' ≒ ')+round(result,2);
  let v=txt(300,26,formulas[p.mode],dim,21)+txt(300,66,equation,white,equation.length>22?26:30);
  // Keep A and B in place when only the denominator changes.
  for(const [i,key] of ['A','B'].entries()){
    const ref=names[0]===key,n=ref?base:part,c=i?gold:mint,y=150+84*i;
    v+=txt(52,y-37,key+'　'+(ref?'もとにする量':'比べる量'),c,22,'start');
    v+=txt(538,y-37,approx(n),white,25,'end');
    v+=box(66,y-13,462,26,'#1c3049',6)+box(66,y-13,X(n)-66,26,c,5);
    if(!p.mode)v+=grip(X(n),y,key==='A'?'amountA':'amountB',x=>{
      p['amount'+key]=clamp(Math.round((x-66)/462*40)*5,10,200);
    },c)+'<g pointer-events="none">'+dot(X(n),y,7,'#0d1930',white)+'</g>';
  }
  const ref=X(base),point=X(part),axis=311;
  v+=txt(ref,273,'100％',colors[0],22);
  v+=line(ref,291,ref,axis+10,colors[0],3);
  v+=line(66,axis,528,axis,dim,3)+line(66,axis-9,66,axis+9,dim,3);
  // At high ratios, switch from quarter marks to whole multiples.
  const step=(ref-66)<64?1:.25;
  for(let i=step;X(i*base)<=528.01;i+=step){
    const tick=i%1===0?10:5;
    v+=line(X(i*base),axis-tick,X(i*base),axis+tick,dim,2);
  }
  v+=line(66,axis,point,axis,colors[1],5)+dot(ref,axis,9,'#101c30',colors[0]);
  v+=line(point,axis,point,341,colors[1],2)+dot(point,axis,6,colors[1]);
  v+=txt(37,axis,'0',dim,18);
  v+=txt(clamp(point,109,491),369,approx(percentage)+'％',colors[1],27);
  const delta=Math.abs(percentage-100);
  const summary=delta<1e-8?'同じ量だから 100％':
    names[1]+' は '+names[0]+' より '+approx(delta)+'％ '+(rate>1?'多い':'少ない');
  const rows=[['もとにする量',names[0]+'　'+approx(base)],['比べる量',names[1]+'　'+approx(part)],
    ['何倍？',approx(rate,4)+' 倍'],['百分率',approx(percentage)+'％'],['量の差',approx(Math.abs(base-part))]];
  const note=['100％の目印が動くと、同じ2本の棒でも割合が変わるよ。',
    'もとの量を1倍として、何倍分の長さになるか見よう。',
    '比べる量がもとの何倍か分かれば、わり算で1倍分に戻せるよ。'][p.mode];
  cv.setAttribute('aria-description',equation+'。'+summary);
  return {picture:v,summary,rows,note};
});

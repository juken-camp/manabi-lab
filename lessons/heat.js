segment('sample','条件を変えるビーカー',['A を調整','B を調整']);
for(const key of ['A','B']){
  slider('power'+key,key+' の電力',10,60,5,key==='A'?60:30,' W');
  slider('time'+key,key+' の加熱時間',0,360,30,key==='A'?120:240,' 秒');
  slider('mass'+key,key+' の水の量',100,300,50,100,' g');
}
const input=id=>document.getElementById(id);
fields.push(()=>{
  for(const [i,key] of ['A','B'].entries()){
    for(const name of ['power','mass','time'])input(name+key).parentElement.hidden=params.sample!==i;
    const s=params['time'+key];
    input('time'+key).nextElementSibling.textContent=s+' 秒（'+s/60+' 分）';
  }
});
params.elapsed=null;
function showResult(){params.elapsed=null}
controls.addEventListener('input',showResult,true);
play('▶ 同時に加熱してみる',()=>{
  const end=Math.max(params.timeA,params.timeB);
  params.elapsed=(params.elapsed??0)+2;
  if(params.elapsed>=end){showResult();return false}
  return true;
},50);
const replay=playButton.onclick;
playButton.onclick=()=>{
  if(interval!==null){stop();refresh();return}
  if(params.elapsed===null){params.elapsed=0;refresh()}
  replay();
};
fields.push(()=>{
  playButton.disabled=!(params.timeA||params.timeB);
  if(interval===null)playButton.textContent=params.elapsed===null?playButton.dataset.label:'▶ 加熱を再開';
});
action('同じ電力量で、B の水を2倍に',()=>{
  Object.assign(params,{sample:1,powerA:60,timeA:120,massA:100,powerB:30,timeB:240,massB:200,elapsed:null});
});

function experiment(key){
  const power=params['power'+key],target=params['time'+key],mass=params['mass'+key];
  const seconds=Math.min(params.elapsed??target,target),joules=power*seconds;
  const rise=joules/(4.2*mass);
  return {power,mass,seconds,target,joules,rise,temp:20+rise};
}

// Each beaker has the same cross section. Even at 100 g the coil is submerged.
function vessel(x,mass,temp,color){
  const level=164-mass*.34;
  const water=`M${x-54} ${level}h108V154q0 10 -10 10h-88q-10 0 -10 -10Z`;
  let v=path(water,'none',0,'url(#water)')+line(x-54,level,x+54,level,blue,2);
  v+=path(`M${x-69} 49h11V154q0 14 14 14h88q14 0 14 -14V49h9`,white,3);
  for(let i=1;i<=3;i++)v+=line(x-53,164-i*34,x-41,164-i*34,white,2);
  v+=path(`M${x-26} 42V149h5M${x+26} 42V149h-5`,dim,4);
  v+=path(`M${x-21} 149l5 -7 8 14 8 -14 8 14 8 -14 5 7`,color,4);
  // A fixed 20–80 °C thermometer, separate from the water-level scale.
  const t=x+86;
  v+=box(t-6,48,12,104,'#314562',6,dim)+dot(t,154,12,'#314562',dim);
  for(let j=0;j<=3;j++)v+=line(t+9,144-30*j,t+18,144-30*j,dim,2);
  return v+line(t,151,t,144-(temp-20)*1.5,'#ff8d7e',7)+dot(t,154,8,'#ff8d7e');
}
function sampleDiagram(s,index){
  const {power,seconds,target,mass,temp,joules}=s;
  const key=index?'B':'A',c=index?gold:mint;
  const center=150+index*300,left=center-85,bottom=331;
  const X=t=>left+t*200/360,Y=p=>bottom-p*1.4;
  let v=txt(center,21,key+'　水 '+mass+' g',c,24)+
    '<g transform="translate(0 6) scale(1 .86)">'+vessel(center-22,mass,temp,c)+'</g>';
  v+=txt(center,176,round(temp,2)+' ℃',white,28);
  v+=txt(center,210,power+' W × '+seconds+' 秒',c,21);
  for(const p of [0,30,60]){
    v+=line(left,Y(p),X(360),Y(p),grey,1.5);
    if(p)v+=txt(left-21,Y(p),p+'W',dim,17,'end');
  }
  for(const t of [0,180,360]){
    v+=line(X(t),Y(60),X(t),bottom,grey,1.5);
    v+=txt(X(t),bottom+23,t===360?'6分':t/60,dim,18);
  }
  if(seconds<target)v+=path(`M${left} ${Y(power)}H${X(target)}V${bottom}`,c,2,'none',dash);
  v+=box(left,Y(power),X(seconds)-left,bottom-Y(power),c+'55',0,c);
  v+=line(left,Y(60),left,bottom,dim,2)+line(left,bottom,X(360),bottom,dim,2);
  v+=grip(X(target),Y(power),'heater'+key,(x,y)=>{
    showResult();
    params.sample=index;
    params['time'+key]=clamp(Math.round((x-left)*12/200)*30,0,360);
    params['power'+key]=clamp(Math.round((bottom-y)/7)*5,10,60);
  },c);
  return v+txt(center,383,joules.toLocaleString('ja-JP')+' J',c,24);
}
start(`<h3>長方形の面積を比べよう</h3>
<p>電力（W）＝ 電圧（V）× 電流（A）。電力は1秒あたりに使う電気エネルギー。60 Wなら1秒に60 J。長方形の高さが電力、横幅が時間だよ。横の1分は60秒に直そう。</p>
<p>電力量（J）＝ 電力（W）× 時間（秒）。60 Wで2分と30 Wで4分はどちらも7,200 J。時間を「時」で計算したときの単位は Wh。1 Wh は 3,600 J だよ。</p>
<h3>水が多いとどうなる？</h3>
<p>水1 gの温度を1 ℃上げるには約4.2 Jが必要。水の量を2倍にすると、同じ熱量で上がる温度は半分になるよ。</p>
<p>初めの水温は20 ℃。電熱線で使った電力量がすべて水の受け取る熱量になるとしたモデル。実際は容器や周囲にも熱が伝わるよ。再生中、点線は加熱の設定、色のついた面積は使った電力量。加熱が終わった後の水温は一定とするよ。</p>`,()=>{
  const A=experiment('A'),B=experiment('B');
  model={A,B};
  const picture=`<defs><linearGradient id="water" x2="0" y2="1"><stop stop-color="#51cafa66"/><stop offset="1" stop-color="#277ed480"/></linearGradient></defs>`+
    line(300,15,300,387,grey,1.5)+sampleDiagram(A,0)+sampleDiagram(B,1);
  const same=A.joules===B.joules,eq=A.joules*B.mass===B.joules*A.mass;
  const summary=params.elapsed!==null?'加熱開始から '+params.elapsed+' 秒':
    same?(eq?'同じ熱量・同じ水温':'同じ熱量・水が少ない方が高温'):
    eq?'電力量は違っても水温は同じ':(A.temp>B.temp?'A':'B')+' の方が '+round(Math.abs(A.temp-B.temp),2)+' ℃ 高い';
  const rows=[];
  for(const [key,s] of [['A',A],['B',B]]){
    rows.push([key+' の電力量',s.power+' × '+s.seconds+' ＝ '+s.joules+' J'],
      [key+' が受け取る熱量',s.joules+' J'],[key+' の温度上昇',round(s.rise,2)+' ℃']);
  }
  const s=params.sample?B:A;
  const note=(params.sample?'B':'A')+' の上がった温度は、熱量 ÷（4.2 × 水の質量）。<br>'+s.joules+' ÷（4.2 × '+s.mass+'）で約 '+round(s.rise,2)+' ℃。';
  cv.setAttribute('aria-description',rows.map(r=>r.join(' ')).join('。'));
  return {picture,summary,rows,note};
});

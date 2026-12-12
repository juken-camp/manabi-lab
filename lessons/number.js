segment('kind','表し方',['分数・小数','平方根'],1);
segment('rangeMode','数直線の範囲',['0 〜 1','−2 〜 2','−8 〜 8']);
slider('denominator','分母（1を何等分する？）',1,8,1,4);
slider('numerator','分子（何個分？）',0,4,1,3);
slider('area','正方形の面積',0,16,1,5);

const fractionQuiz={
  question:'0から1までを8等分して、0から右へ6目盛り進んだ。いくつになる？',
  choices:['0.6','0.75','1.25'],answer:1,
  why:'6/8 は 3/4 と同じ。6 ÷ 8 ＝ 0.75 で、1の少し手前になるよ。'
};
const fraction=(n,d)=>(n<0?'−':'')+Math.abs(n)+'/'+d;
const decimal=v=>(v===round(v,4)?' ＝ ':' ≈ ')+round(v,4);
function fractions({rangeMode,denominator:d,numerator}){
  const high=[1,2,8][rangeMode],low=rangeMode?-high:0;
  const input=document.getElementById('numerator');
  input.min=low*d;input.max=high*d;
  const n=params.numerator=clamp(numerator,low*d,high*d);
  const value=n/d,expr=fraction(n,d);
  const unit=480/(high-low),X=v=>60+(v-low)*unit;
  const x=X(value),origin=X(0),color=n<0?pink:mint;
  model={value,low,high,origin,x,unit};
  // A single coordinate system for the bar, division marks, number line and pointer.
  let picture=txt(300,36,expr+decimal(value),mint,29);
  picture+=txt(300,84,rangeMode===2?'1目盛りは 1':rangeMode?'1目盛りは '+fraction(1,d):'1を '+d+' 等分したうちの '+n+' 個分',white,20);
  picture+=box(60,130,480,66,'#233955',0);
  if(n)picture+='<g id="portion">'+box(Math.min(origin,x),130,Math.abs(x-origin),66,color,0)+'</g>';
  picture+=line(60,273,540,273,dim,3);
  for(let i=low*d;i<=high*d;i++){
    const u=X(i/d),whole=i%d===0;
    if(rangeMode===2&&!whole)continue;
    if(i!==low*d&&i!==high*d)picture+=line(u,130,u,196,'#091529',whole?3:1);
    const h=whole?13:6;
    picture+=line(u,273-h,u,273+h,whole?white:dim,whole?2.5:1.5);
    if(whole&&(high!==8||i/d%2===0))picture+=txt(u,312,i/d,white,20);
    if(!whole&&!rangeMode)picture+=txt(u,312,fraction(i,d),dim,18);
  }
  picture+=line(x,199,x,267,gold,3,dash)+line(origin,273,x,273,color,5);
  picture+=grip(x,273,'value',u=>params.numerator=clamp(Math.round((u-origin)*d/unit),low*d,high*d));
  const between=Number.isInteger(value)?'整数の '+value+' と同じ':Math.floor(value)+' と '+Math.ceil(value)+' の間';
  picture+=txt(300,364,rangeMode===2?between:n===0?'スタートは 0':n===d?'1つ分がそろった！':'0 から '+(n<0?'左':'右')+'へ '+Math.abs(n)+' 目盛り',gold,21);
  return {picture,summary:expr+decimal(value),
    rows:[['1目盛り',rangeMode===2?'1':fraction(1,d)],['割り算',n+' ÷ '+d],['小数',round(value,4)+(round(value,4)!==value?'（概数）':'')]],
    note:rangeMode===2?'横の1目盛りが1。分母が大きくなるほど、1個分の幅は小さくなるよ。':'分母を変えると1目盛りの幅が変わるよ。範囲の外に出ると、分子は端の値で止まる。負の数も試してみよう。'};
}

function square({area}){
  const value=Math.sqrt(area),expr='√'+area,unit=58,w=value*unit,x=300+w;
  model={value,origin:300,x,unit};
  let picture=txt(300,32,expr+decimal(value),mint,28);
  picture+=txt(148,135,'正方形の面積',dim,20)+txt(148,172,area,white,28);
  picture+=txt(148,220,'一辺の長さ',dim,20)+txt(148,255,expr,mint,25);
  if(area){
    picture+=box(300,300-w,w,w,'#154d54',0,mint);
    for(let i=1;i<value;i++){
      picture+=line(300+unit*i,300-w,300+unit*i,300,'#78b1bf77',1);
      picture+=line(300,300-unit*i,x,300-unit*i,'#78b1bf77',1);
    }
  }
  picture+=line(68,300,532,300,dim,2);
  for(let i=-4;i<=4;i++)picture+=line(300+unit*i,291,300+unit*i,309,dim)+txt(300+unit*i,334,i,dim,19);
  if(area)picture+=line(300,300,x,300,mint,6)+dot(300-w,300,7,pink);
  picture+=grip(x,300,'value',u=>params.area=clamp(Math.round(Math.max(0,(u-300)/unit)**2),0,16));
  picture+=txt(300,374,area?area+' の平方根は −'+expr+' と '+expr:'0 の平方根は 0 だけ',area?white:gold,20);
  return {picture,summary:expr+decimal(value),rows:[['面積',area],['一辺',expr],['小数',round(value,4)+(round(value,4)!==value?'（概数）':'')]],
    note:area?'金色は一辺の長さ。赤い点も2乗すると同じ面積になるよ。':'面積が0のとき、一辺の長さも0になる。'};
}
start('<h3>分数は目盛りで読もう</h3><p>分母は1を何等分するか、分子はその何個分かを表す。分母が8なら右へ8目盛りで1。範囲を広げると、負の数や1より大きい数も試せるよ。</p><h3>平方根は2乗して考えよう</h3><p>面積5の正方形の一辺は√5。5の平方根は√5と−√5の2つ。記号「≈」は、およそ等しいという意味だよ。</p>',state=>{
  const root=!!state.kind;
  for(const id of ['rangeMode','numerator','denominator','area']){
    document.getElementById(id).parentElement.hidden=root!==(id==='area');
  }
  window.lessonCheck=root?null:fractionQuiz;
  window.lessonTask=root?'面積を変えて、正方形の一辺が数直線のどこまで届くか見よう。':
    state.rangeMode?'分子を負の数にしよう。点は0のどちら側に動く？':'分子を分母と同じ数にしよう。帯と点はどこまで進む？';
  const task=document.querySelector('.task');
  if(task)task.lastChild.textContent=window.lessonTask;
  return root?square(state):fractions(state);
});

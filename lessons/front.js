segment('kind','前線の種類',['寒冷前線','温暖前線']);
slider('time','前線の通過時刻から',-10,10,.1,-1.5,' 時間');
const when=t=>t===0?'通過中':Math.round(Math.abs(t)*60)+'分'+(t>0?'後':'前');
function timeText(t){
  if(Math.abs(t)<1)return when(t);
  const min=Math.round(Math.abs(t)*60);
  return Math.floor(min/60)+'時間'+(min%60?min%60+'分':'')+(t>0?'後':'前');
}
const periods=document.createElement('div');
periods.className='quick-actions thirds';
controls.append(periods);
for(const [label,t] of [['降る前',()=>Math.floor(-10*model.hi/params.speed)/10-.5],['通過中',()=>0],['通過後',()=>Math.ceil(-10*model.lo/params.speed)/10+1]]){
  periods.append(action(label,()=>params.time=clamp(round(t()),-10,10)));
}
play('前線を進める',()=>{
  if(params.time>=10)params.time=-10;
  else params.time=round(params.time+.1);
  return params.time<10;
},100);
slider('speed','前線の速さ',20,50,5,30,' km/h');
slider('difference','寒気と暖気の温度差',4,12,1,8,' ℃');
fields.push(()=>{
  const range=document.getElementById('time');
  range.nextElementSibling.textContent=timeText(params.time);
  range.setAttribute('aria-valuetext',timeText(params.time));
});

function sky(warm,f,lo,hi,scale){
  // Cross section, with a fixed ground station. Only the horizontal axis is to scale.
  const edge=warm?445:-100;
  let scene=`<defs>
    <clipPath id="sky"><rect x="13" y="53" width="574" height="165" rx="12"/></clipPath>
    <linearGradient id="warmAir" x2="0" y2="1"><stop stop-color="#49273a"/><stop offset="1" stop-color="#884145"/></linearGradient>
    <linearGradient id="coldAir" x2="0" y2="1"><stop stop-color="#162f55"/><stop offset="1" stop-color="#205b91"/></linearGradient>
    <linearGradient id="cloud" x2="0" y2="1"><stop stop-color="#f9fcff"/><stop offset="1" stop-color="#8299b6"/></linearGradient>
  </defs><g clip-path="url(#sky)">`;
  scene+=box(13,53,574,165,'url(#warmAir)',0);
  scene+=path(`M${f} 218l${edge} -165H${warm?1800:-1300}V218Z`,'none',0,'url(#coldAir)');
  scene+=line(f,218,f+edge,53,warm?pink:blue,5);
  const a=lo*scale,b=hi*scale;
  scene+=`<g transform="translate(${f} 0)">`;
  if(warm){
    scene+=path('M-10 119Q-42 114 -26 98Q-16 85 6 91Q24 68 63 82Q84 63 119 76Q156 50 189 72Q226 56 247 72Q288 65 284 89Q279 104 243 104L26 120Z','#d4e4f8',1,'url(#cloud)');
    scene+=arrow(-72,169,25,131,'#ffb3a6',5);
  }else{
    scene+=path('M-38 143C-68 143 -69 114 -48 106C-69 82 -39 62 -18 73C-7 50 37 63 35 84C64 85 62 109 42 114C54 132 41 144 24 144Z','#d4e4f8',1,'url(#cloud)');
    scene+=arrow(82,181,55,135,'#ffb3a6',5);
  }
  const count=warm?20:9;
  for(let i=0;i<count;i++){
    const x=a+(b-a)*i/(count-1);
    scene+=line(x,warm?121-x*.063:148,x,217,warm?'#98c9ff':'#b5e7ff',warm?2:3,'class="flow"');
  }
  scene+='</g>';
  const cloudX=f+(warm?114:-4);
  if(cloudX>53&&cloudX<547)scene+=txt(cloudX,warm?95:110,warm?'乱層雲':'積乱雲','#1b304c',18);
  // The labels follow the air near ground level. A long warm front can have
  // rain falling through the colder air, so it may still need a cold label.
  const labelY=182;
  const boundary=f+edge*(218-labelY)/165;
  for(const side of [-1,1]){
    const left=side<0?13:Math.max(340,boundary+(warm?52:115));
    const right=side<0?Math.min(260,boundary-(warm?173:21)):587;
    if(right-left<94)continue;
    const x=side<0?Math.min(90,right-47):Math.max(510,left+47);
    const cold=warm?side===1:side===-1;
    scene+=box(x-39,labelY-18,78,36,'#09162ce6',10)+txt(x,labelY,cold?'寒気':'暖気',cold?'#a9deff':'#ffb1a5',21);
  }
  scene+='</g>'+line(16,218,584,218,'#a5c4cc',3);
  scene+=path('M280 218V192L300 177L320 192V218Z','#122133',3,'#fff3ce')+
    path('M275 195L300 175L325 195',gold,6)+box(287,198,9,10,'#355576',1)+box(302,198,11,20,'#355576',1);
  return scene;
}
start('<h3>家の真上を見よう</h3><p>図は横から見た空。地面で寒気と暖気が接する場所が前線。前線が左から右へ進む間、家は動かないよ。</p><h3>寒冷前線</h3><p>寒気が暖気の下にもぐり、暖気を急に押し上げる。積乱雲が発達し、狭い範囲に強い雨が降りやすい。通過後は気温が下がる。</p><h3>温暖前線</h3><p>暖気が寒気の上をゆっくり上る。乱層雲などが広がり、通過前から弱い雨が長く降りやすい。通過後は気温が上がる。</p><p>典型的な断面の模式図で、高さ方向は拡大。雨域を寒冷前線の後方24 kmから前方12 kmまで、温暖前線の前方180 kmまでと仮定。実際の雨の範囲や強さ、気温は一定ではない。</p>',({kind:k,time:t,speed:v,difference:d})=>{
  const dist=t*v,lo=k?0:-24,hi=k?180:12;
  const rain=-dist>=lo-1e-8&&-dist<=hi+1e-8,duration=(hi-lo)/v;
  const temp=s=>20+(k?1:-1)*d/2*clamp(s*v/(k?45:13),-1,1);
  const tempNow=temp(t),scale=1.38,f=300+dist*scale;
  model={rain,duration,temp:tempNow,lo,hi,f};
  const visible=f>13&&f<587;
  const heading=visible?(k?'暖気がゆっくり上る':'寒気が暖気を押し上げる'):
    (t<0?'前線は家の左 ':'前線は家の右 ')+round(Math.abs(dist))+' km';
  let picture=txt(22,27,heading,white,20,'start');
  picture+=txt(578,27,(k?'温暖前線':'寒冷前線')+'　→',k?pink:blue,19,'end')+sky(k,f,lo,hi,scale);
  // Leave room for both the 20℃ label and the handle at the left end.
  const perHour=22,X=s=>300+s*perHour,Y=c=>318-(c-20)*6;
  const start=X(-hi/v),end=X(-lo/v);
  picture+=txt(32,250,'雨',blue,19)+box(X(-10),241,20*perHour,18,'#1a304b',5)+box(start,241,end-start,18,blue,4);
  picture+=txt(32,295,'気温',pink,18)+txt(32,322,'20℃',dim,18);
  picture+=line(X(-10),318,X(10),318,grey,1)+line(300,260,300,359,dim,1.5,dash);
  picture+=box(start,268,end-start,94,'#6dbdff21',2);
  picture+=path('M'+[-10,-(k?45:13)/v,(k?45:13)/v,10].map(s=>X(s)+' '+Y(temp(s))).join('L'),pink,4);
  for(const i of [-10,-5,0,5,10]){
    picture+=txt(X(i),380,i===0?'通過':Math.abs(i)+'時間'+(i>0?'後':'前'),i===0?white:dim,18);
  }
  picture+=line(X(t),231,X(t),360,gold,2,dash)+grip(X(t),Y(tempNow),'time',x=>params.time=clamp(round((x-300)/perHour),-10,10));
  const mm=Math.round(duration*60);
  const amount=rain?k?'弱い雨':'強い雨':'雨なし';
  const durationLabel=(mm>=60?Math.floor(mm/60)+'時間':'')+(mm%60?mm%60+'分':'');
  const rows=[['家での天気',amount],['通過前 → 後',temp(-10)+' → '+temp(10)+' ℃'],['主な雲',k?'乱層雲':'積乱雲'],['雨の範囲',hi-lo+' km'],['雨が続く時間',durationLabel]];
  return {picture,summary:round(tempNow)+' ℃・'+amount+'　雨の長さ '+durationLabel,rows,note:'青い帯が長いほど、雨が長く降るよ。同じ速さで寒冷前線と温暖前線を切り替えよう。'};
});

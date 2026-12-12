slider('temp','気温',0,40,0.1,25,' ℃');
slider('water','水の総量',5,30,0.1,17.3,' g');
play('▶ 空気を冷やす',()=>{params.temp=params.temp===0?40:Math.max(0,round(params.temp-1));return params.temp>0},270);
// Saturated water vapour density in g/m³. Interpolate the reference table at 5 °C intervals.
const table=[4.8,6.8,9.4,12.8,17.3,23.0,30.4,39.6,51.1];
function saturation(t){const i=Math.min(7,Math.floor(t/5));return table[i]+(t-5*i)/5*(table[i+1]-table[i])}
action('露点付近へ',()=>params.temp=round(model.dew));
start('<h3>空気1 m³の中を見よう</h3><p>湿度（%）＝水蒸気量 ÷ 飽和水蒸気量 × 100。空気を冷やすと、気体でいられる水の量が減る。</p><p>湿度が100%になる温度が露点。さらに冷やすと余分な水蒸気は水滴になる。雲の小さな粒も、空気が上昇して冷やされるとできる。</p><p>体積が一定で水滴も残る密閉容器のモデル。5℃ごとの参考値を直線で補間。露点はすべて気体の状態から冷やしたときの目安。</p>',({temp,water})=>{
  const sat=saturation(temp),vap=Math.min(sat,water),dewIndex=table.findIndex(x=>x>=water);
  const dew=5*(dewIndex-1+(water-table[dewIndex-1])/(table[dewIndex]-table[dewIndex-1]));
  const humidity=100*vap/sat,liquid=Math.max(0,round(water-vap,9));
  model={sat,dew,humidity,liquid};
  const X=t=>246+t*7.8,Y=m=>315-m*4.1;
  const label=liquid>1e-6?'水滴ができた':humidity>=99.999?'湿度 100%　飽和':'すべて水蒸気';
  let picture=txt(20,30,label,mint,23,'start')+txt(574,30,'露点　約 '+round(dew)+' ℃',gold,21,'end');
  picture+=box(23,69,154,248,'#102842',15,grey);
  picture+=txt(100,90,'水蒸気',blue,19)+txt(100,117,round(vap,2)+' g',white,22);
  // The symbols represent amounts, not actual molecules or droplet sizes.
  picture+=times(Math.ceil(vap-1e-8),i=>{
    const cell=i*13%30;
    return dot(45+cell%6*22,139+Math.floor(cell/6)*13,4*Math.sqrt(Math.min(1,vap-i)),blue);
  });
  picture+=line(37,218,163,218,grey)+txt(100,239,'水滴',mint,19)+txt(100,267,round(liquid,2)+' g',white,22);
  const drops=Math.ceil(liquid/5);
  picture+=times(drops,i=>path('M0 -11C-2 -6 -8 -1 -8 3A8 8 0 0 0 8 3C8 -1 2 -6 0 -11Z',mint,1,mint,
    `transform="translate(${100+(i-(drops-1)/2)*23} 295) scale(${Math.sqrt(Math.min(1,liquid/5-i))})"`));
  picture+=txt(100,353,'空気 1 m³',dim,20);
  picture+=line(207,76,239,76,blue,4)+txt(249,76,'飽和量（g）',blue,17,'start');
  picture+=line(407,76,439,76,gold,3,dash)+txt(450,76,'総量（g）',gold,17,'start');
  for(let t=0;t<=40;t+=10)picture+=txt(X(t),339,t,dim,17);
  for(let m=0;m<=50;m+=10)picture+=txt(226,Y(m),m,dim,17,'end')+line(246,Y(m),558,Y(m),grey,1);
  picture+=path('M'+table.map((v,i)=>X(i*5)+' '+Y(v)).join('L'),blue,4);
  picture+=line(X(0),Y(water),X(40),Y(water),gold,3,dash);
  picture+=line(X(temp),Y(vap),X(temp),315,mint,2,dash);
  if(liquid>0)picture+=line(X(temp),Y(water),X(temp),Y(vap),mint,7);
  else picture+=dot(X(temp),Y(sat),6,blue);
  picture+=dot(X(dew),Y(water),6,gold);
  picture+=grip(X(temp),Y(vap),'temperature',x=>params.temp=clamp(round((x-246)/7.8),0,40),mint);
  picture+=txt(401,374,'気温（℃）',dim,18);
  return {picture,summary:'湿度 '+round(humidity)+'%',rows:[['気温',temp+' ℃'],['飽和水蒸気量',round(sat,2)+' g/m³'],['水蒸気',round(vap,2)+' g'],['水滴',round(liquid,2)+' g'],['湿度',round(humidity)+' %'],['結露が始まる温度',round(dew)+' ℃']],note:'緑の点が今の水蒸気量。黄色と青の交点が露点で、そこから左に冷やすと、緑の縦線の分だけ水滴になる。'};
});

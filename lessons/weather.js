slider('temp','気温',0,40,1,25,' ℃');
slider('water','水の総量',5,30,0.1,17.3,' g');
play('▶ 空気を冷やす',()=>{params.temp=params.temp===0?40:params.temp-1;return params.temp>0},270);
// Saturated water vapour density in g/m³. Interpolate the reference table at 5 °C intervals.
const table=[4.8,6.8,9.4,12.8,17.3,23.0,30.4,39.6,51.1];
function saturation(t){const i=Math.min(7,Math.floor(t/5));return table[i]+(t-5*i)/5*(table[i+1]-table[i])}
action('露点付近へ',()=>params.temp=Math.round(model.dew));
start('<h3>空気1 m³の中を見よう</h3><p>湿度（%）＝水蒸気量 ÷ 飽和水蒸気量 × 100。空気を冷やすと、気体でいられる水の量が減る。</p><p>湿度が100%になる温度が露点。さらに冷やすと余分な水蒸気は水滴になる。雲の小さな粒も、空気が上昇して冷やされるとできる。</p><p>体積が一定で水滴も残る密閉容器のモデル。5℃ごとの参考値を直線で補間。露点はすべて気体の状態から冷やしたときの目安。</p>',({temp,water})=>{
  const sat=saturation(temp),vap=Math.min(sat,water),dewIndex=table.findIndex(x=>x>=water);
  const dew=5*(dewIndex-1+(water-table[dewIndex-1])/(table[dewIndex]-table[dewIndex-1]));
  const humidity=100*vap/sat,liquid=water-vap;
  model={sat,dew,humidity,liquid};
  const X=t=>238+t*8,Y=m=>320-m*4.9;
  let picture=txt(300,34,liquid>.0001?'結露した！':humidity===100?'飽和している':'まだ水蒸気を含める',mint,24);
  picture+=box(30,84,151,236,'#102842',16,grey)+txt(105,350,'空気 1 m³',dim);
  picture+=times(Math.round(2*vap),i=>dot(44+(i*37)%121,103+(i*51)%141,3.7,blue));
  picture+=times(Math.ceil(liquid-1e-8),i=>path('M0 -8 Q13 7 0 8 Q-13 7 0 -8',mint,1,mint,`transform="translate(${45+i%7*20} ${304-18*Math.floor(i/7)})"`));
  for(let t=0;t<=40;t+=10)picture+=txt(X(t),342,t,dim,15);
  for(let m=0;m<=50;m+=10)picture+=txt(219,Y(m),m,dim,15)+line(238,Y(m),558,Y(m),grey,1);
  picture+=path('M'+table.map((v,i)=>X(i*5)+' '+Y(v)).join('L'),blue,4);
  picture+=line(238,Y(water),558,Y(water),gold,2,dash)+line(X(temp),Y(sat),X(temp),320,mint,2,dash);
  picture+=dot(X(temp),Y(sat),7,blue)+grip(X(temp),Y(vap),'temperature',x=>params.temp=clamp(Math.round((x-238)/8),0,40))+txt(383,75,'飽和水蒸気量（g/m³）',blue,16)+txt(394,375,'気温（℃）',dim,16);
  return {picture,summary:'湿度 '+round(humidity)+'%',rows:[['気温',temp+' ℃'],['飽和水蒸気量',round(sat,2)+' g/m³'],['水蒸気',round(vap,2)+' g'],['水滴',round(liquid,2)+' g'],['湿度',round(humidity)+' %'],['結露が始まる温度',round(dew)+' ℃']],note:'黄色の線は水の総量。青い線を上回る分が水滴になる。'};
});

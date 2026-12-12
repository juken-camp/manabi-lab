slider('speed','最初の速さ',0,4,0.5,1,' m/s');
slider('acc','加速度',0,2,0.5,1.5,' m/s²');
slider('time','時間',0,5,0.05,3,' 秒');
play('▶ 台車を走らせる',()=>{params.time=params.time>=5?0:round(params.time+.05,2);return params.time<5},50);
action('等速で比べる',()=>params.acc=0);
start('<h3>1秒ごとの印を比べよう</h3><p>点と点の間が広いほど、同じ時間で長い距離を進む。平均の速さは移動距離 ÷ かかった時間。</p><p>加速度は1秒あたりの速度の変化。0なら直線上を一定の速さで進む。正ならだんだん速くなる設定だよ。</p><p>一定の加速度 a で直線上を進むモデル。発展式は 距離＝初速 × 時間 ＋ a × 時間² ÷ 2。点は1秒間隔、物差しとグラフの目盛りは固定。速さを変えると進む距離がどう変わるか比べよう。</p>',({time:t,speed:v,acc:a})=>{
  const d=s=>v*s+a*s*s/2,x=s=>65+463*d(s)/45,gx=s=>85+84*s,gy=s=>338-148*d(s)/45;
  model={distance:d(t),speed:v+a*t};
  let picture=txt(300,30,round(t,2)+' 秒後　'+round(d(t),2)+' m',mint,23)+line(30,114,570,114,dim,3);
  for(let j=0;j<=3;j++)picture+=line(65+j*463/3,112,65+j*463/3,126,dim,2)+txt(65+j*463/3,60,j*15+' m',dim,14);
  picture+=box(x(t)-30,69,60,29,blue,6)+dot(x(t)-18,102,10,grey,white)+dot(x(t)+18,102,10,grey,white);
  for(let i=0;i<=5;i++){
    if(i<=t)picture+=dot(x(i),136,5,gold);
    picture+=line(gx(i),181,gx(i),338,grey,1)+txt(gx(i),356,i,dim,16);
  }
  picture+=txt(84,163,'距離 (m)',dim,16)+txt(526,379,'時間 (秒)',dim,16);
  for(let i=0;i<=3;i++)picture+=line(85,338-i*148/3,505,338-i*148/3)+txt(69,338-i*148/3,i*15,dim,15,'end');
  const curve=end=>'M'+times(61,i=>gx(i*end/60)+' '+gy(i*end/60)+' ');
  picture+=path(curve(5),grey,3,'none',dash)+path(curve(t),mint,4)+grip(gx(t),gy(t),'time',u=>params.time=clamp(Math.round((u-85)*20/84)/20,0,5));
  return {picture,summary:round(d(t),2)+' m',rows:[['移動距離',round(d(t),2)+' m'],['今の速さ',round(model.speed,2)+' m/s'],['平均の速さ',t?round(d(t)/t,2)+' m/s':'—']],note:'グラフの金色の点を動かそう。台車の下の印は1秒ごとの位置。グラフの傾きが急なところほど速い。'};
});

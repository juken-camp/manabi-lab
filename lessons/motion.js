slider('speed','最初の速さ',0,4,0.5,1,' m/s');
slider('acc','加速度',0,2,0.5,0.5,' m/s²');
slider('time','時間',0,5,0.05,3,' 秒');
play('▶ 台車を走らせる',()=>{params.time=params.time>=5?0:round(params.time+.05,2);return params.time<5},50);
action('等速で比べる',()=>params.acc=0);
start('<h3>1秒ごとの印を比べよう</h3><p>点と点の間が広いほど、同じ時間で長い距離を進む。平均の速さは移動距離 ÷ かかった時間。</p><p>加速度は1秒あたりの速度の変化。0なら直線上を一定の速さで進む。正ならだんだん速くなる設定だよ。</p><p>一定の加速度 a で直線上を進むモデル。発展式は 距離＝初速 × 時間 ＋ a × 時間² ÷ 2。点は1秒間隔、物差しの縮尺は条件に合わせて変わる。</p>',({time:t,speed:v,acc:a})=>{
  const d=s=>v*s+a*s*s/2,x=s=>65+463*d(s)/Math.max(1,d(5)),gx=s=>85+84*s,gy=s=>338-148*d(s)/Math.max(1,d(5));
  model={distance:d(t),speed:v+a*t};
  let picture=txt(300,30,round(t,2)+' 秒後　'+round(d(t),2)+' m',mint,23)+line(30,114,570,114,dim,3);
  picture+=box(x(t)-30,69,60,29,blue,6)+dot(x(t)-18,102,10,grey,white)+dot(x(t)+18,102,10,grey,white);
  for(let i=0;i<=5;i++){
    if(i<=t)picture+=dot(x(i),136,5,gold);
    picture+=line(gx(i),181,gx(i),338,grey,1)+txt(gx(i),356,i,dim,16);
  }
  picture+=txt(84,163,'距離 (m)',dim,16)+txt(526,379,'時間 (秒)',dim,16);
  for(let i=0;i<=2;i++)picture+=line(85,338-i*74,505,338-i*74)+txt(69,338-i*74,round(Math.max(d(5),1)*i/2,2),dim,15,'end');
  const curve=end=>'M'+times(61,i=>gx(i*end/60)+' '+gy(i*end/60)+' ');
  picture+=path(curve(5),grey,3,'none',dash)+path(curve(t),mint,4)+dot(gx(t),gy(t),7,gold);
  return {picture,summary:round(d(t),2)+' m',rows:[['移動距離',round(d(t),2)+' m'],['今の速さ',round(model.speed,2)+' m/s'],['平均の速さ',t?round(d(t)/t,2)+' m/s':'—']],note:'黄色の印は1秒ごとの位置。グラフの傾きが急なところほど速い。'};
});

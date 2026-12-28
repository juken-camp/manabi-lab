slider('speed','最初の速さ',0,4,0.5,1,' m/s');
slider('acc','1秒ごとの速さの増加',0,2,0.5,1.5,' m/s');
slider('time','時間',0,5,0.05,3,' 秒');
play('台車を走らせる',()=>{params.time=params.time>=5?0:round(params.time+.05,2);return params.time<5},50);
action('等速で比べる',()=>params.acc=0);
start('<h3>1秒ごとの印を比べよう</h3><p>点と点の間が広いほど、同じ時間で長い距離を進む。平均の速さは移動距離 ÷ かかった時間。</p><p>「1秒ごとの速さの増加」を0にすると、速さは変わらないよ。一直線上を一定の速さで進む運動を等速直線運動というよ。</p><p>1 m/s にすると、1秒たつごとに速さが 1 m/s ずつ増すよ。点は1秒間隔、物差しとグラフの目盛りは固定。速さを変えると進む距離がどう変わるか比べよう。</p>',({time:t,speed:v,acc:a})=>{
  const d=s=>v*s+a*s*s/2,x=s=>65+463*d(s)/45,gx=s=>85+84*s,gy=s=>338-148*d(s)/45;
  model={distance:d(t),speed:v+a*t};
  let picture=txt(300,22,round(t,2)+' 秒後　'+round(d(t),2)+' m',mint,23)+line(30,114,570,114,dim,3);
  for(let j=0;j<=3;j++)picture+=line(65+j*463/3,112,65+j*463/3,126,dim,2)+txt(65+j*463/3,56,j*15+' m',dim,18);
  picture+=box(x(t)-30,69,60,29,blue,6)+dot(x(t)-18,102,10,grey,white)+dot(x(t)+18,102,10,grey,white);
  for(let i=0;i<=5;i++){
    if(i<=t)picture+=dot(x(i),136,5,gold);
    picture+=line(gx(i),181,gx(i),338,grey,1)+txt(gx(i),365,i,dim,18);
  }
  picture+=txt(84,163,'距離 (m)',dim,18)+txt(589,365,'時間 (秒)',dim,18,'end');
  for(let i=0;i<=3;i++)picture+=line(85,338-i*148/3,505,338-i*148/3)+txt(54,338-i*148/3,i*15,dim,18,'end');
  const curve=end=>'M'+times(61,i=>gx(i*end/60)+' '+gy(i*end/60)+' ');
  picture+=path(curve(5),grey,3,'none',dash)+path(curve(t),mint,4)+grip(gx(t),gy(t),'time',u=>params.time=clamp(Math.round((u-85)*20/84)/20,0,5));
  return {picture,summary:round(d(t),2)+' m',rows:[['移動距離',round(d(t),2)+' m'],['今の速さ',round(model.speed,2)+' m/s'],['平均の速さ',t?round(d(t)/t,2)+' m/s':'—']],note:'グラフの金色の点を動かそう。台車の下の印は1秒ごとの位置。グラフの傾きが急なところほど速い。'};
});

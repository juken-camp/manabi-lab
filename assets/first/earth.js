import {mint,gold,blue,pink,ink,white,dim,edge,violet,rep,txt,box,dot,path,line,curve,group,shine,star,rad,fmt,slider,pick} from './draw.js';

// Panoramic projection of an equatorial star seen from latitude 36° N.
// The zero of hour angle is the southern meridian.
function skyPoint(h){
  const a=h*15*rad;
  return [300+246*Math.atan2(Math.sin(a),Math.sin(36*rad)*Math.cos(a))/(Math.PI/2),
    238-166*Math.asin(Math.cos(36*rad)*Math.cos(a))/(54*rad)];
}
function night(h,seasonal=false){
  const [x,y]=skyPoint(h);
  return `<defs><linearGradient id="night" x2="0" y2="1"><stop stop-color="#050e22"/><stop offset=".72" stop-color="#173a65"/><stop offset="1" stop-color="${!seasonal&&Math.abs(h)>4?'#db8759':'#245276'}"/></linearGradient></defs>`+
    box(0,0,600,260,'url(#night)',0)+txt(300,21,'南を向いて見る空',dim,21)+
    path('M0 238H600V320H0Z','none',0,ink)+
    rep(14,i=>{
      const t=13+(i*31%36);
      return box(95+i*30,239-t,29,t,'#091629',0)+box(103+i*30,245-t,5,5,i%3?edge:gold,0);
    })+line(0,238,600,238,'#6689ab',2)+
    curve(72,t=>skyPoint(t*12-6),'#89a9d2',2,'5 10')+
    dot(x,y,42,'#ffd67111')+dot(x,y,26,'#ffcb7326')+star(x,y,20,'#ffdf87')+dot(x,y,5,'#fff9d9')+
    ['東','南','西'].map((s,i)=>txt(54+246*i,288,s,h===i*6-6?gold:white,29)).join('');
}
const where=h=>h===-6?'東から出る':h===6?'西に沈む':h===0?'真南でいちばん高い':h<0?'東寄りの空':'西寄りの空';
const look='地球の自転・公転から調べる';
const time=slider('真夜中に南にある星。夕方はどっち？','一晩の動き',-6,6,0,'',look,h=>[
  night(h),where(h),Math.abs(h)===6?(h<0?'左が東。':'右が西。')+'この星は地平線上。明るい空では見えにくいよ。':h===0?'「夕方」を押そう。南を向くと左が東、右が西だよ。':h<0?'南を向くと、左が東。時刻を進めよう。':'南を過ぎると、右の西へ下がっていくよ。',
  h===0?'真夜中 0時':h<0?(h===-6?'夕方 ':'夜 ')+(24+h)+'時':(h===6?'明け方 ':'午前 ')+h+'時'
],[['夕方',-6],['真夜中',0],['明け方',6]]);
const season=slider('毎月、真夜中に同じ星を見たら？','月ごとの動き',-3,3,0,'',look,m=>[
  night(m*2,true),where(m*2),m?
    '今月の'+(m<0?(24+2*m)+'時':'午前'+2*m+'時')+'とほぼ同じ位置。1か月で約2時間分ずれるよ。':
    '時刻は真夜中のまま。「1か月後」を押してみよう。',m?Math.abs(m)+'か月'+(m>0?'後':'前'):'今月'
],[['1か月前',-1],['今月',0],['1か月後',1]]);

// Project the illuminated hemisphere of a sphere using its phase angle.
function phase(x,y,r,angle){
  const k=Math.cos(angle),s=Math.sign(Math.sin(angle))||1;
  const pts=Array.from({length:81},(_,i)=>{
    const a=i*Math.PI/80;
    return [s*r*Math.sin(a),-r*Math.cos(a)];
  });
  return group(x,y,dot(0,0,r,'#16253c',edge)+path('M'+pts.join('L')+'L'+pts.reverse().map(([u,v])=>[k*u,v]).join('L')+'Z','none',0,'#ffde97'));
}
const moon=slider('日がたつと、月の形はどう変わる？','新月から',0,28,7,'','太陽・地球・月を動かす',n=>{
  const k=n/28*2*Math.PI;
  return [phase(300,158,116,k),({0:'新月',7:'上弦の月',14:'満月',21:'下弦の月',28:'新月'})[n]||(n<14?'光る部分が増えていく':'光る部分が減っていく'),
    '太陽に照らされた側が、地球からどれだけ見えるかで形が変わるよ。', '約 '+Math.round(29.53*n/28)+' 日'];
},[['新月',0],['半月',7],['満月',14]]);
const venus=slider('金星が地球に近づくとどう見える？','地球との距離',0,16,14,'','金星の軌道を調べる',n=>{
  const a=(170-10*n)*rad,d=Math.sqrt(1+.72**2-1.44*Math.cos(a));
  const k=Math.acos((Math.cos(a)-.72)/d);
  return [phase(300,157,36/d,k),n<6?'小さく、丸く見える':n>13?'大きく、細く見える':'だんだん大きくなる','近づくほど、太陽の光が当たらない側が多く見えるよ。',n<6?'遠い':n>13?'近い':'近づく途中'];
},[['遠い',0],['中間',8],['近い',16]]);
const sunpath=pick('お昼の太陽がいちばん高いのは？',['冬至','春分・秋分','夏至'],'一日の通り道を調べる',i=>{
  const h=[30.6,54,77.4][i],a=h*rad,x=165+232*Math.cos(a),y=277-232*Math.sin(a);
  return [line(60,277,540,277,dim)+line(165,277,x,y,gold)+curve(36,t=>[165+74*Math.cos(a*t),277-74*Math.sin(a*t)],mint)+
    dot(165,277,8,mint)+shine(x,y,23,gold)+txt(490,249,'南',dim), '南中高度 '+h+'°','北緯36°では、夏至の太陽がいちばん高いよ。'];
});
const sky=slider('北を向くと、星は何を中心に回る？','たった時間',0,12,3,' 時間','実際の星空を調べる',n=>{
  const pos=t=>[300+104*Math.cos(t*15*rad),159-104*Math.sin(t*15*rad)];
  return [dot(300,159,104,'none',edge)+curve(60,t=>pos(t*n),blue,3,'5 6')+star(300,159,10,white)+txt(300,195,'北極星',white,21)+star(...pos(n),18),
    n+'時間で約'+n*15+'°','北極星の近くを中心に、反時計回りに動いて見えるよ。'];
},[['今',0],['6時間後',6],['12時間後',12]]);
const solar=slider('地球が1周すると、木星は？','経過時間',0,48,4,'','太陽系 3D を開く',q=>{
  const y=q/4;
  let s=shine(300,157,21,gold);
  for(const [r,p,c,name] of [[64,1,mint,'地球'],[126,11.86, gold,'木星']]){
    const a=y*2*Math.PI/p,trace=Math.min(a,2*Math.PI);
    s+=dot(300,157,r,'none',edge)+curve(90,t=>[300+r*Math.cos(trace*t),157-r*Math.sin(trace*t)],c,3)+dot(300+r*Math.cos(a),157-r*Math.sin(a),name==='地球'?10:15,c);
  }
  return [s+txt(88,130,'地球',mint)+txt(88,183,'木星',gold),'地球 '+y+'周　木星 約'+fmt(y/11.86)+'周','木星の1周は約12年。大きさと距離は模式図だよ。',Math.floor(y)+' 年'+(q%4?' '+(q%4)*3+'か月':'')];
},[['出発',0],['1年後',4],['12年後',48]]);
const eclipse=slider('太陽と月が重なると？','月の位置',-10,10,-6,'','日食と月食を比べる',n=>[
  shine(300,160,91,gold)+dot(300+19*n,160,95,ink,'#233a58'),
  n===0?'皆既日食':Math.abs(n)<10?'部分日食':'重なっていない',
  '月が太陽の手前を通るよ。太陽を直接見ないでね。',n===0?'中央':n<0?'左寄り':'右寄り'
],[['左',-10],['中央',0],['右',10]]);
const quake=slider('震源から遠いと、小さなゆれは長い？','震源からの距離',1,6,2,'','地震計の記録を調べる',n=>{
  const x=58+n*39;
  return [line(58,150,542,150,edge)+box(x,72,x-58,150,blue+'28',0)+curve(450,t=>[58+t*484,150+(484*t<n*39?0:484*t<2*n*39?15:65)*Math.sin(180*t)*Math.cos(24*t)],mint,3)+
    txt(x,47,'P波',blue)+txt(2*x-58,260,'S波',gold), '小さなゆれは '+n*2+' 秒間','先に届くP波と、後から届くS波。遠いほど時間の差が開くよ。',n*12+' km'];
});
const weather=slider('空気を冷やすと、いつ水滴ができる？','気温',0,25,20,' ℃','水蒸気の量も変える',n=>{
  const drops=Math.max(0,12-n);
  return [box(145,55,310,208,'#203957',20,blue)+rep(30-drops,i=>dot(173+i%6*49,78+Math.floor(i/6)*35,5,dim))+
    rep(drops,i=>group(173+49*(5-i%6),218-35*Math.floor(i/6),path('M0 -22Q-26 9 0 13Q26 9 0 -22',blue,2,blue))),
    n>12?'まだ水滴はできない':n===12?'ここが露点　12 ℃':'水滴ができた','小さな点は水蒸気。12 ℃で湿度100％になり、さらに冷やすと水滴に。'];
},[['20 ℃',20],['12 ℃',12],['5 ℃',5]]);
const front=pick('寒冷前線が通ると気温は？',['通る前','通過中','通った後'],'温暖前線と比べる',i=>{
  const x=155+184*i;
  return [box(0,0,600,250,'#502c3a',0)+path('M0 0H'+(x-110)+'L'+x+' 250H0Z','none',0,'#184678')+
    line(x-110,0,x,250,blue)+txt(63,214,'寒気',blue)+txt(547,100,'暖気',pink)+
    rep(12,j=>line(x-65+16*(j%6),97+44*(j%2),x-70+16*(j%6),125+44*(j%2),blue))+
    rep(5,j=>dot(x-85+26*j,65-j%2*21,30,'#ccdbee'))+
    box(273,211,54,39,gold,1)+path('M260 211L300 179L340 211Z',white,3,'#ac5348')+txt(300,285,'観測地点'),
    ['暖かい　24 ℃','強い雨　20 ℃','気温が下がる　16 ℃'][i],'冷たい空気が暖かい空気の下にもぐりこむ例だよ。'];
});
const strata=slider('地面の高さが違うと、同じ層の深さは？','右の地面の標高',25,55,45,' m','柱状図と断面を比べる',n=>{
  const y=285-4*n;
  return [box(60,125,240,160,'#986942',0)+box(300,y,240,285-y,'#986942',0)+box(60,205,480,16,mint,0)+txt(300,249,'火山灰の層',ink)+
    [40,n].map((a,i)=>line(180+240*i,285-4*a,180+240*i,205,white)+txt(180+240*i,255-4*a,'深さ '+(a-20)+' m')).join(''),
    n===40?'深さも同じ':(n>40?'右':'左')+'のほうが '+Math.abs(n-40)+' m 深い','火山灰の上面はどちらも標高20 m。深さはそれぞれの地面から測るよ。'];
});
export const earth={stars:[time,season],sky,solar,sunpath,moon,venus,eclipse,front,quake,weather,strata};

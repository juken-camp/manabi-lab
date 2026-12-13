import {mint,gold,blue,pink,ink,white,dim,edge,violet,rep,txt,box,dot,path,line,curve,group,shine,star,rad,fmt,slider,pick} from './draw.js';

// A minute is one equal section of the road.
const journey=slider('1分で60 m。何 m 進んだ？','歩いた時間',0,5,1,' 分','きはじ・出会い・追いつきを調べる',n=>{
  const x=65+94*n;
  const body=dot(0,-66,12,gold)+path('M-5 -47L-12 -25L-31 -2M-12 -25L4 -19L14 -2',mint,10)+path('M-26 -30L-6 -47L8 -32L22 -36',mint,8);
  return [line(65,189,535,189,edge,9)+line(65,189,x,189,mint,9)+
    rep(6,i=>dot(65+i*94,189,8,i<=n?white:dim)+txt(65+i*94,231,i*60+'',i===n?gold:dim))+
    txt(535,274,'m',dim)+group(x,177,body)+txt(x,64,n+'分',gold),
    n+'分で '+n*60+' m',n?'60 m が '+n+' 個分。1分ごとに60 mずつ進むよ。':'出発地点だよ。＋を押して進もう。'];
},[['出発',0],['3分後',3],['5分後',5]]);
const ratio=slider('100円のお菓子。割引でいくら？','値引きする割合',0,10,5,'','くもわ・もとの量を調べる',n=>{
  let s=txt(300,46,'もとの値段　100 円');
  s+=rep(10,i=>{
    const x=120+i%5*90,y=125+92*Math.floor(i/5),on=i<10-n;
    return dot(x,y,36,on?'#af6138':ink,on?'#ffc78d':edge,3)+dot(x,y,29,'none',on?'#ffca91':edge)+txt(x,y,10,on?'#fff1d7':edge,26);
  });
  return [s,(100-10*n)+' 円 払う','10円玉を'+n+'枚ぶん値引き。残りはもとの'+(100-n*10)+'％。',n*10+'％ 引き'];
},[['割引なし',0],['2割引',2],['半額',5]]);
const number=slider('1枚のピザを4等分。何枚ぶん？','取った切れ数',0,8,3,' 切れ','分数・平方根を数直線で見る',n=>{
  let s='';
  for(let i=0;i<2;i++){
    const x=167+i*266;
    s+=dot(x,150,111,ink,edge);
    for(let j=0;j<4;j++){
      s+=group(x,150,path('M0 0V-109A109 109 0 0 1 109 0Z',ink,5,i*4+j<n?gold:'#20324b')+
        (i*4+j<n?dot(32,-48,13,'#cf5942')+dot(69,-25,11,'#cf5942')+dot(21,-80,7,'#b96831'):''),j*90);
    }
  }
  return [s,n+' / 4 枚 ＝ '+n/4+' 枚','4等分した1切れは 1 / 4 枚。'+n+'切れで '+n+' / 4 枚だよ。'];
});
const graph=slider('同じ高さで、どちらの幅が狭い？','係数 a',1,8,6,'','負の係数や一次関数も試す',n=>{
  const a=n/4;
  const parabola=(k,c,d)=>curve(96,t=>{const u=(t*2-1)*Math.sqrt(6/k);return [300+u*40,284-k*u*u*40]},c,4,d);
  const w=40*Math.sqrt(4/a);
  return [line(50,284,550,284)+line(300,30,300,299)+parabola(1,dim,'6 8')+parabola(a,mint)+
    line(300-w,124,300+w,124,gold,4)+dot(300-w,124,7,gold)+dot(300+w,124,7,gold)+
    txt(514,268,'点線  a = 1',dim,21),a===1?'点線と重なる':a>1?'点線より狭い':'点線より広い','金色の線の長さを見よう。a が正のとき、大きいほど幅が狭くなるよ。',a+''];
},[['0.5',2],['1',4],['2',8]]);
const moving=slider('点が右に進むと、三角形の面積は？','底辺の長さ',0,8,3,' cm','2つの動点とグラフを見る',n=>{
  const x=100+n*50;
  return [rep(9,i=>line(100+i*50,40,100+i*50,240,edge,1))+rep(5,i=>line(100,40+i*50,500,40+i*50,edge,1))+
    path('M100 40V240H'+x+'Z',mint,4,'#22545a')+dot(x,240,12,gold)+txt(58,139,'4 cm',dim,21)+txt((100+x)/2,281,n+' cm',gold),
    '面積 '+2*n+' cm²','高さは4 cmのまま。底辺が1 cm増えると面積は2 cm²増えるよ。'];
});
const similar=slider('辺を2倍にすると、中の正方形は何個？','辺の長さ',1,4,2,' 倍','相似な三角形で比べる',n=>[
  rep(n*n,i=>box(300-n*31+i%n*62,282-62*n+Math.floor(i/n)*62,58,58,i?mint:gold,4)),
  n+' × '+n+' ＝ '+n*n+' 個','金色がもとの正方形。面積は '+n*n+' 倍だよ。'
]);
const circle=slider('同じ弧を見ている角は変わる？','点Pの位置',-8,8,0,'','180°より大きい弧も調べる',n=>{
  const point=a=>[300+126*Math.cos(a*rad),160+126*Math.sin(a*rad)];
  const a=point(150),b=point(30),p=point(270+n*11);
  const tip=q=>[p[0]+(q[0]-p[0])*34/Math.hypot(q[0]-p[0],q[1]-p[1]),p[1]+(q[1]-p[1])*34/Math.hypot(q[0]-p[0],q[1]-p[1])];
  return [dot(300,160,126,'none',edge,3)+curve(48,t=>point(30+120*t),mint,8)+path('M'+a+'L'+p+'L'+b,white)+path('M'+tip(a)+'A34 34 0 0 0 '+tip(b),gold,5)+dot(...p,10,gold)+txt(p[0]+(n>0?32:-32),p[1]-10,'P',gold),
    '円周角は 60°','緑の弧を変えずに、金色の点Pだけを動かしてみよう。',n===0?'上':n>0?'右側':'左側'];
});
const pythagoras=slider('正方形のすみからすみまで、何 cm？','一辺',1,6,3,' cm','3つの正方形で確かめる',n=>{
  const d=n*37,x=300-d/2,y=144-d/2;
  return [box(x,y,d,d,'#1e4052',0,mint)+line(x,y+d,x+d,y,gold,5)+txt(300,y+d+32,n+' cm',mint)+txt(x-44,144,n+' cm',mint,21),
    '対角線は約 '+fmt(n*Math.SQRT2)+' cm','斜めの長さの2乗は '+n+'² ＋ '+n+'² ＝ '+2*n*n+' だよ。'];
});
const balance=slider('箱の中は何個でつり合う？','箱の中の玉',0,5,1,' 個','両側から同じ数を引いてみる',n=>{
  const a=(3-n)*5;
  const row=(x,y,count,c)=>rep(count,i=>dot(x+29*(i-(count-1)/2),y,13,c));
  return [path('M244 285L300 164L356 285Z',edge,3,'#253c58')+
    group(300,164,line(-175,0,175,0,white,8)+dot(0,0,10,gold),a)+
    [-1,1].map(k=>{
      const y=164+k*175*Math.sin(a*rad),x=300+k*175*Math.cos(a*rad);
      return group(x,y,line(-96,0,96,0,blue,7)+(k>0?row(0,-19,5,gold):box(-84,-76,96,72,'#184443',7,mint)+rep(n,i=>dot(-66+i%3*30,-21-Math.floor(i/3)*32,12,mint))+row(50,-19,2,gold)));
    }).join(''),n===3?'3 ＋ 2 ＝ 5':n<3?'左が軽い':'左が重い','箱の重さは考えないよ。右の玉は5個、箱の外に2個。'];
});
const chance=pick('赤と青が半々。10回引くと赤は5回？',['10回','100回','1000回'],'何度も引いて比べる',i=>{
  const n=10**(i+1),results=Array.from({length:n},()=>Math.random()<.5);
  const red=results.filter(Boolean).length;
  return [txt(300,50,'最初の10回',dim)+rep(10,j=>dot(75+50*j,103,19,results[j]?pink:blue))+
    box(60,177,480,40,blue,0)+box(60,177,480*red/n,40,pink,0)+line(300,161,300,229,white)+txt(300,258,'50％'),
    '赤 '+red+' 回 ／ '+n+' 回','毎回、玉を戻すよ。同じボタンを押すと引き直せるよ。'];
});
export const math={journey,ratio,number,graph,moving,similar,circle,pythagoras,balance,chance};

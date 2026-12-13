import {mint,gold,blue,pink,ink,white,dim,edge,violet,rep,txt,box,dot,path,line,curve,group,shine,star,rad,fmt,slider,pick} from './draw.js';
const light=slider('鏡に当てる向きを変えると？','入射角',0,70,40,'°','屈折や全反射を試す',n=>{
  const a=n*rad,len=Math.min(200/Math.cos(a),244/Math.sin(a)),x=len*Math.sin(a),y=265-len*Math.cos(a);
  let s=box(42,265,516,16,blue,4)+line(300,55,300,265,dim,2,'6 6')+txt(300,25,'法線',dim,21);
  for(const k of [-1,1]){
    const col=k<0?gold:mint;
    s+=curve(40,t=>[300+k*87*Math.sin(a*t),265-87*Math.cos(a*t)],col)+line(300,265,300+k*x,y,col,k<0?6:3)+txt(300+k*140,297,n+'°',col);
  }
  return [s+dot(300-x,y,10,gold),n?'入射角と反射角は同じ':'同じ道を戻る','鏡に垂直な法線から測るよ。金色が入る光、緑が反射した光。'];
},[['正面',0],['30°',30],['60°',60]]);
const lens=pick('凸レンズを通すと、像はどんな向き？',['焦点の内側','焦点距離の2倍','もっと遠く'],'光の道すじを調べる',i=>{
  // Compare separately to avoid overlaying a virtual image on the object.
  const k=[2,-1,-.5][i];
  const flag=c=>path('M-16 37V-37H27L12 -17L27 2H-16',c,5,c+'77');
  return [line(300,44,300,276,edge,2,'5 8')+group(150,160,flag(gold))+
    `<g transform="translate(448 160) scale(${k})">${flag(mint)}</g>`+
    txt(150,44,'物体',gold)+txt(448,44,'像',mint),i?'上下が逆の実像':'正立した大きな虚像','焦点距離より近くに置くと同じ向き、遠くに置くと上下が逆になるよ。'];
});
const sound=slider('高い音と低い音、波の数が多いのは？','振動数',1,8,3,'','音を鳴らして比べる',n=>[
  line(42,145,558,145)+curve(340,t=>[50+500*t,145-76*Math.sin(t*n*2*Math.PI)],mint,5)+txt(300,273,'0.01 秒間の振動',dim),
  '波 '+n+' 個分','同じ時間で振動する回数が多いほど、高い音になるよ。',n*100+' Hz'
],[['低い',1],['中間',4],['高い',8]]);
const pressure=slider('同じ大きさで重くすると、浮く？ 沈む？','物体の密度',2,15,5,'','圧力と浮力を調べる',n=>{
  const y=n>10?180:129-(1-n/10)*110+(n===10?24:0);
  return [box(40,129,520,161,'#154572',0)+box(227,y,146,110,'#b77a46',4,gold)+
    rep(n,i=>dot(248+i%5*26,y+23+Math.floor(i/5)*30,7,'#ffda9d'))+box(40,129,520,161,'#389df644',0)+line(40,129,560,129,blue)+txt(115,230,'水',blue,26),
    n<10?'水面に浮かぶ':n===10?'水の中で止まる':'底に沈む','水の密度は約1 g/cm³。水より密度が大きいものは沈むよ。',n/10+' g/cm³'];
},[['軽い',4],['水と同じ',10],['重い',14]]);
const lamp=(x,y,r,bright)=>group(x,y,(bright?shine(0,0,1.35*r,'#ffbd44'):'')+
  dot(0,0,r,bright?'#fff2ad':'#99632e',gold,4)+path('M-17 -17L17 17M17 -17L-17 17','#6f3f20',5));
const circuit=pick('電池は同じ。電球が明るいのは？',['直列','並列'],'スイッチや抵抗を変える',i=>{
  let v=path('M279 276H94V70H506V276H321',dim,5)+line(279,244,279,308,white,6)+line(321,259,321,293,white,9);
  if(i)v+=line(94,174,506,174,dim,5)+lamp(300,70,30,true)+lamp(300,174,30,true);
  else v+=lamp(206,70,30,false)+lamp(394,70,30,false);
  return [v,i?'並列では明るい':'直列では暗い',i?'どちらの電球にも、電池と同じ電圧がかかるよ。':'同じ電球2個で、電池の電圧を半分ずつ分けるよ。'];
});
const heat=slider('加熱する時間を2倍にすると？','加熱時間',0,6,2,' 分','電力・電力量の式と加熱を調べる',n=>{
  const temp=20+n*5,y=245-n*29;
  return [box(115,114,237,155,'#205985',0)+path('M112 59V269H355V59',dim,5)+
    path('M158 40V215L180 187L205 215L230 187L255 215L280 187L305 215V40',n?gold:dim,6)+
    txt(231,149,'水 100 g')+line(449,72,449,255,dim,24)+line(449,y,449,255,pink,10)+dot(449,265,21,pink,white)+txt(514,y,temp+'℃',pink),
    '20 ℃ から '+temp+' ℃ に','35 W で温めると毎分5 ℃上昇。熱が逃げないとした場合だよ。'];
});
const induction=pick('磁石を止めても電流は流れる？',['近づける','止める','離す'],'磁界と回路の電流を調べる',i=>{
  const x=[198,155,112][i],a=(i-1)*-.71;
  const s=box(x-77,68,77,68,blue)+box(x,68,77,68,pink)+txt(x-38,102,'S',ink,30)+txt(x+38,102,'N',ink,30)+
    rep(6,j=>`<ellipse cx="${336+25*j}" cy="102" rx="23" ry="60" stroke="${gold}" stroke-width="6" fill="none"/>`)+
    path('M336 162V237H461V162',dim)+box(266,191,266,111,'#122941',14,edge)+path('M325 253Q399 163 473 253',dim)+txt(310,259,'−')+txt(487,259,'＋')+
    line(399,281,399+Math.sin(a)*67,281-Math.cos(a)*67,mint,6)+dot(399,281,8,mint)+txt(158,254,'検流計',dim);
  const movement=i===1?'':group(x,176,path('M-44 0H44M30 -11L44 0L30 11',gold),i===0?0:180);
  return [s+movement,i===1?'針は0。電流なし':i===0?'針が右へ振れる':'針が左へ振れる','動かしている瞬間の図だよ。止めると針は0に戻るよ。'];
},1);
const force=slider('同じ力で引くとき、向きを変えたら？','2つの力の間の角度',0,18,6,'','力の合成・分解を試す',n=>{
  const a=n*5,x=140*Math.cos(a*rad);
  const vector=(len,col,rot)=>group(137,160,line(0,0,len,0,col,5)+path('M'+(len-14)+' -8L'+len+' 0L'+(len-14)+' 8',col,5),rot);
  const forces=n?vector(140,blue,a)+vector(140,blue,-a):
    group(0,-40,vector(140,blue,0)+group(140,0,vector(140,blue,0)));
  return [forces+(x>1?vector(2*x,gold,0):'')+dot(137,160,9,white)+txt(456,269,n===18?'打ち消し合う':'金色が合力',gold,22),
    '合力 '+(n%6?'約 ':'')+fmt(4*x/140)+' N',n===0?'同じ向きなら、青い矢印をつなげた長さ。2 N ＋ 2 N だよ。':'青い力はそれぞれ2 N。開くほど、合力は小さくなるよ。',n*10+'°'];
},[['同じ向き',0],['直角',9],['反対向き',18]]);
const motion=slider('同じ時間で、どこまで進む？','台車の速さ',1,5,2,' m/s','時間と速さのグラフを見る',n=>{
  const cart=(x,c)=>group(x,205,box(-35,-48,70,29,c,4)+dot(-23,-10,10,c)+dot(23,-10,10,c));
  return [line(40,206,560,206)+rep(3,i=>dot(60+n*i*32,206,8,blue))+cart(60+n*96,mint)+txt(60,244,'出発',dim)+txt(60+n*96,113,'3秒後',mint),
    '3秒間で '+n*3+' m','青い点は1秒ごとの位置。速いほど間隔が広いよ。'];
});
const energy=slider('坂のどこでいちばん速い？','ボールの位置',-10,10,-9,'','高さ・摩擦・エネルギーを調べる',n=>{
  const k=n/10,sp=Math.sqrt(1-k*k);
  return [curve(100,t=>[80+440*t,224-180*(2*t-1)**2],dim,5)+shine(300+220*k,207-180*k*k,14,mint)+txt(118,279,'速さ',dim)+box(166,267,310,24,edge)+box(166,267,310*sp,24,mint),
    !n?'いちばん下で最速':!sp?'折り返しで一瞬止まる':n<0?'下ると速くなる':'上ると遅くなる','摩擦がないと、同じ高さで速さが同じになるよ。',!n?'底':n<0?'左の坂':'右の坂'];
},[['左の端',-10],['底',0],['右の端',10]]);
export const physics={light,lens,sound,pressure,circuit,heat,induction,force,motion,energy};

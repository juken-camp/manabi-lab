slider('light','光の強さ',0,100,5,70,' %');
segment('carbon','二酸化炭素の供給',['少ない','十分'],1);
action('夜にする',()=>params.light=0);
action('出入りがつり合う光',()=>params.light=20);
start('<h3>昼でも呼吸している</h3><p>葉緑体では、光のエネルギーを利用して二酸化炭素と水から有機物をつくり、酸素を出す。</p><p>呼吸は昼も夜も続く。酸素を使って有機物からエネルギーを取り出し、二酸化炭素を出す。</p><p>二酸化炭素の出入りを比べる模式モデル。温度や水の条件は一定。数値は相対量で、つり合う光の強さは植物や環境によって変わる。</p>',({light,carbon})=>{
  const production=Math.min(light/10,carbon?8:3),respiration=2,net=production-respiration;
  model={production,net};
  const direction=net>0?'吸収':net<0?'放出':'出入りなし';
  let picture=txt(300,34,'葉全体での気体の出入り',white,21);
  const sun=light?gold:grey;
  picture+=dot(300,100,18+light/14,sun)+times(12,i=>{
    const a=i*Math.PI/6;return line(300+33*Math.cos(a),100+33*Math.sin(a),300+43*Math.cos(a),100+43*Math.sin(a),sun,3)
  });
  picture+=path('M286 309Q155 206 368 150Q392 308 286 309Z','#91f5ab',3,'#178458')+
    path('M253 337Q300 278 350 177M284 290L268 245M299 263L347 243M318 229L302 202','#aeffc0',4);
  picture+=txt(104,191,'二酸化炭素',gold,20)+txt(493,191,'酸素',blue,20);
  const exchange=net>0?['吸収','放出']:net<0?['放出','吸収']:['差し引き 0','差し引き 0'];
  picture+=txt(115,303,exchange[0],gold,22)+txt(482,303,exchange[1],blue,22);
  if(net)for(const [x,c] of [[47,gold],[412,blue]]){
    picture+=arrow(net>0?x:x+140,236,net>0?x+140:x,236,c,3+Math.abs(net));
    picture+=times(Math.ceil(Math.abs(net)),i=>dot(x+16+i*22,266,5,c));
  }
  picture+=txt(300,366,!net?'光合成と呼吸がつり合う':net>0?'光合成 ＞ 呼吸':'光合成 ＜ 呼吸',mint,23);
  for(const [i,n,c] of [[0,production,mint],[1,respiration,gold]]){
    picture+=txt(65,75+40*i,i?'呼吸':'光合成',c,16)+box(108,70+40*i,97,12,grey)+box(108,70+40*i,n*12,12,c);
  }
  return {picture,summary:'光 '+light+'% ・ CO₂ '+direction,rows:[['光合成で吸収',production],['呼吸で放出',respiration],['差し引き',!net?'0':direction+' '+Math.abs(net)]],note:'二酸化炭素の相対量。つり合うと、外から見ると変化がなくても葉の中で両方が続いている。'};
});

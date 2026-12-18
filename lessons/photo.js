slider('light','光の強さ',0,100,5,70,' %');
segment('carbon','二酸化炭素の供給',['少ない','十分'],1);
action('夜にする',()=>params.light=0);
action('出入りがつり合う光',()=>params.light=20);
start('<h3>昼でも呼吸している</h3><p>葉緑体では、光のエネルギーを利用して二酸化炭素と水から有機物をつくり、酸素を出す。</p><p>呼吸は昼も夜も続く。酸素を使って有機物からエネルギーを取り出し、二酸化炭素を出す。</p><p>二酸化炭素の出入りを比べる模式モデル。温度や水の条件は一定。数値は相対量で、つり合う光の強さは植物や環境によって変わる。</p>',({light,carbon})=>{
  const production=Math.min(light/10,carbon?8:3),respiration=2,net=production-respiration;
  model={production,net};
  const direction=net>0?'吸収':net<0?'放出':'出入りなし';
  let picture=txt(300,27,'二酸化炭素の出入り（相対量）',white,21);
  const sun=light?gold:grey;
  if(light)picture+=dot(300,97,14+light/10,sun)+times(12,i=>{
    const a=i*Math.PI/6;return line(300+29*Math.cos(a),97+29*Math.sin(a),300+40*Math.cos(a),97+40*Math.sin(a),sun,3)
  });
  else picture+=txt(300,99,'光なし',dim,20);
  for(const [x,n,c,label] of [[22,production,mint,'光合成で吸収'],[375,respiration,gold,'呼吸で放出']]){
    picture+=txt(x+99,69,label+'  '+n,c,20)+box(x,94,200,17,grey,5);
    if(n)picture+=box(x,94,n*25,17,c,5);
  }
  picture+=line(35,146,565,146,grey,1);
  picture+=path('M286 309Q155 206 368 150Q392 308 286 309Z','#91f5ab',3,'#178458')+
    path('M253 337Q300 278 350 177M284 290L268 245M299 263L347 243M318 229L302 202','#aeffc0',4);
  picture+=txt(115,181,'二酸化炭素',gold,20)+txt(482,181,'酸素',blue,20);
  const exchange=net>0?['吸収','放出']:net<0?['放出','吸収']:['差し引き 0','差し引き 0'];
  picture+=txt(115,303,exchange[0],gold,22)+txt(482,303,exchange[1],blue,22);
  if(net)for(const [x,c] of [[47,gold],[412,blue]]){
    picture+=arrow(net>0?x:x+140,236,net>0?x+140:x,236,c,3+Math.abs(net));
    picture+=times(Math.ceil(Math.abs(net)),i=>dot(x+16+i*22,266,5*Math.sqrt(Math.min(1,Math.abs(net)-i)),c));
  }
  const result=net===0?'出入りがつり合う':direction+' '+Math.abs(net);
  picture+=txt(300,366,'CO₂　'+production+' − '+respiration+' ＝ '+net+'　（'+result+'）',white,21);
  return {picture,summary:'光 '+light+'% ・ CO₂ '+direction,rows:[['光合成で吸収',production],['呼吸で放出',respiration],['差し引き',!net?'0':direction+' '+Math.abs(net)]],note:'二酸化炭素の相対量。つり合うと、外から見ると変化がなくても葉の中で両方が続いている。'};
});

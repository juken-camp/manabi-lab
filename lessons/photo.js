slider('light','光の強さ',0,100,5,70,' %');
segment('carbon','二酸化炭素の供給',['少ない','十分'],1);
action('夜にする',()=>params.light=0);
action('出入りがつり合う光',()=>params.light=20);
start('<h3>昼でも呼吸している</h3><p>葉緑体では、光のエネルギーを利用して二酸化炭素と水から有機物をつくり、酸素を出す。</p><p>呼吸は昼も夜も続く。酸素を使って有機物からエネルギーを取り出し、二酸化炭素を出す。</p><p>二酸化炭素の出入りを比べる模式モデル。温度や水の条件は一定。数値は相対量で、つり合う光の強さは植物や環境によって変わる。</p>',({light,carbon})=>{
  const production=Math.min(light/10,carbon?8:3),respiration=2,net=production-respiration;
  model={production,net};
  const direction=net>0?'吸収':net<0?'放出':'出入りなし';
  let picture=txt(300,27,'二酸化炭素の出入り（相対量）',white,21);
  picture+=`<defs>
    <linearGradient id="blade" x1="0" y1="0" x2="1" y2=".7">
      <stop stop-color="#196344"/><stop offset=".48" stop-color="#68c65c"/><stop offset=".51" stop-color="#268553"/><stop offset="1" stop-color="#094733"/>
    </linearGradient>
    <radialGradient id="lightSource"><stop stop-color="#fffce0"/><stop offset=".37" stop-color="#ffce63"/><stop offset=".42" stop-color="#ffa918" stop-opacity=".52"/><stop offset="1" stop-color="#ffab19" stop-opacity="0"/></radialGradient>
  </defs>`;
  if(light)picture+=dot(300,95,28+light*.24,'url(#lightSource)');
  else picture+=txt(300,99,'光なし',dim,20);
  for(const [x,n,c,label] of [[22,production,mint,'光合成で吸収'],[375,respiration,gold,'呼吸で放出']]){
    picture+=txt(x+99,69,label+'  '+n,c,20)+box(x,94,200,17,grey,5);
    if(n)picture+=box(x,94,n*25,17,c,5);
  }
  picture+=line(35,146,565,146,grey,1);
  picture+=`<g opacity="${.67+.33*light/100}">
    <path d="M277 308C208 211 295 185 371 152C375 229 367 314 277 308Z" fill="url(#blade)" stroke="#8ed882" stroke-width="2"/>
    <g stroke-linecap="round" fill="none">
      <path d="M253 337Q273 317 302 262T362 165" stroke="#caee90" stroke-width="5"/>
      <path d="M284 295Q263 269 263 245M295 274Q275 243 281 213M310 248Q299 219 309 196M329 215L334 185
               M284 295Q326 289 345 266M295 274Q339 263 354 239M310 248Q343 235 361 212M329 215L359 190"
            stroke="#c1ed8a" stroke-opacity=".78" stroke-width="2.6"/>
    </g>
  </g>`;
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

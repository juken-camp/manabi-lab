segment('pole','コイルに向ける極',['N 極','S 極']);
slider('position','磁石の位置（右で近づく）',0,100,1,45);
segment('speed','動かす速さ',['ゆっくり','速く']);
segment('turns','コイルの巻き数',['50 回','100 回','150 回'],1);
let previous=45,stamp=0,settle;
function travel(dir,button){
  if(interval!==null&&playButton===button){stop();still();return}
  stop();
  playButton=button;
  button.textContent='Ⅱ 止める';
  interval=setInterval(()=>{
    params.position=clamp(params.position+dir*(params.speed?3:1),0,100);
    refresh();
    if(params.position===(dir>0?100:0)){stop();still()}
  },45);
}
const closer=action('近づける →',()=>{}),farther=action('← 離す',()=>{});
document.getElementById('position').parentElement.after(closer,farther);
for(const b of [closer,farther]){
  b.dataset.label=b.textContent;
  b.onclick=()=>travel(b===closer?1:-1,b);
}
function still(){clearTimeout(settle);previous=params.position;refresh()}
// Ideal axial flux per turn, in relative units. Meter sign defines the lead order.
function flux(p,pole){
  const gap=(145-1.3*p)/65;
  return (pole?-1:1)/(1+gap*gap)**1.5;
}
start('<h3>磁界の変化に反応する</h3><p>磁石の外で磁力線はN極からS極へ。コイルを通り抜ける磁界が変わると、変化を打ち消す向きに電流が流れる。</p><p>同じ場所で速さだけを変えてみよう。速く動かすほど、巻き数を増やすほど、針の振れは大きい。</p><p>磁束を距離に応じてなめらかに変え、その時間変化と巻き数から誘導起電力を求める模型。抵抗は一定。N極の接近を右振れとし、手で動かしたときの表示は見やすく上限と余韻を設けた。静止中の極や巻き数の切り替えは別条件への変更。</p>',({pole,position:p,turns})=>{
  const now=performance.now(),dt=interval!==null?45:clamp(now-stamp,16,90);
  const emf=(flux(p,pole)-flux(previous,pole))*(turns+1)*45/dt;
  const signal=clamp(emf*6,-1,1);
  previous=p;stamp=now;
  clearTimeout(settle);
  if(signal)settle=setTimeout(still,170);
  closer.disabled=p===100;farther.disabled=p===0;
  model={emf,flux:flux(p,pole)};
  const x=158+1.3*p,dir=pole?-1:1;
  let picture=txt(300,29,signal===0?'静止 → 電流なし':signal>0?'針は右へ →':'← 針は左へ',mint,24);
  for(const r of [65,103]){
    picture+=path(`M${x} 173C${x+67} ${173-r*1.3} ${x-180} ${173-r*1.3} ${x-116} 173M${x} 173C${x+67} ${173+r*1.3} ${x-180} ${173+r*1.3} ${x-116} 173`,blue+'99',2);
    for(const sign of [-1,1])picture+=arrow(x-58+8*dir,173+sign*r*.975,x-58-8*dir,173+sign*r*.975,blue,2);
  }
  picture+=box(x-116,145,58,56,pole?pink:blue,4)+box(x-58,145,58,56,pole?blue:pink,4);
  picture+=txt(x-88,173,pole?'N':'S','#081626',24)+txt(x-28,173,pole?'S':'N','#081626',24);
  picture+=path('M335 173V292H458M411 173V255H550V292',dim,4);
  for(let j=0;j<=4*(turns+1);j++)picture+=`<ellipse cx="${335+j*76/(4*(turns+1))}" cy="173" rx="16" ry="61" fill="none" stroke="${gold}" stroke-width="4"/>`;
  picture+=arrow(pole?444:x+4,173,pole?x+4:444,173,blue,2+Math.abs(model.flux)*6);
  picture+=txt(374,78,'コイル',dim,18)+txt(374,96,(turns+1)*50+' 回',gold,16);
  picture+=box(420,263,162,108,'#152941',15,grey)+path('M443 321 A65 65 0 0 1 559 321',white,3);
  const needle=signal*1.08;
  picture+=line(501,350,501+Math.sin(needle)*61,350-Math.cos(needle)*61,mint,5)+dot(501,350,7,mint);
  picture+=txt(501,278,0,dim,15)+txt(440,342,'−',dim)+txt(562,342,'＋',dim)+txt(501,388,'検流計',dim,16);
  picture+=line(100,307,230,307,grey,6)+grip(x-58,307,'magnet',u=>params.position=clamp(Math.round((u-100)/1.3),0,100),gold,still);
  picture+=`<rect data-grip="magnet" x="${x-116}" y="145" width="116" height="56" fill="transparent" style="cursor:grab"/>`;
  picture+=txt(165,357,'磁石を左右に動かそう',gold,20);
  return {picture,summary:signal===0?'電流なし':signal>0?'右振れ →':'← 左振れ',rows:[['針の振れ（相対値）',round(signal*100)],['コイルを通る磁束（相対値）',round(model.flux,3)]],note:signal===0?'磁石が近くにあっても、動かなければ針は0。':'動きを止めるか、反対に動かすとどうなるかな？'};
});

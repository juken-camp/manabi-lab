segment('pole','コイルに向ける極',['N 極','S 極']);
slider('position','磁石の位置（右で近づく）',0,100,1,45);
segment('speed','動かす速さ',['ゆっくり','速く']);
segment('turns','コイルの巻き数',['50 回','100 回','150 回'],1);
let previous=45,stamp=0,settle;
function travel(dir,button){
  if(interval!==null&&playButton===button){stop();still();return}
  stop();
  playButton=button;
  setPlayback(button,true,'止める');
  interval=setInterval(()=>{
    params.position=clamp(params.position+dir*(params.speed?3:1),0,100);
    refresh();
    if(params.position===(dir>0?100:0)){stop();still()}
  },45);
}
const closer=action('近づける →',()=>{}),farther=action('← 離す',()=>{});
const moves=document.createElement('div');
moves.className='quick-actions';
moves.append(closer,farther);
document.getElementById('position').parentElement.after(moves);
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
// In the positive direction the current rises along the front half-turns.
// Seen from the magnet this is counterclockwise, so the near end is N.
function winding(turns){
  const n=3+2*turns,step=204/n;
  let wire='M330 201',back='',front='';
  const centers=[];
  for(let j=0;j<n;j++){
    const x=330+j*step;
    const near=`C${x+step/6+23} 201 ${x+step/3+23} 75 ${x+step/2} 75`;
    const far=`C${x+step*2/3-23} 75 ${x+step*5/6-23} 201 ${x+step} 201`;
    wire+=near+far;
    front+=`M${x} 201${near}`;
    back+=`M${x+step/2} 75${far}`;
    // Position on the upward part of this cubic, away from the field arrow.
    const t=.64;
    centers.push([x+step/2*t+69*t*(1-t),201-126*t*t*(3-2*t)]);
  }
  const leads='V324Q534 342 516 342H348Q330 342 330 324V201';
  return {wire:wire+leads+'Z',front,back,centers,leads:'M534 201'+leads};
}
const coils=[0,1,2].map(winding);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let phase=0;
function current(coil,direction){
  if(!direction)return '';
  // The offset persists across SVG redraws. The arrows follow the same sign
  // as the moving dots, even if the pole or the direction of motion changes.
  const step=reduced.matches?0:((phase+50)%100+100)%100-50;
  const chevron=(x,y,dx,dy)=>{
    dx*=direction;dy*=direction;
    return path(`M${x-6*dx-8*dy} ${y-6*dy+8*dx}L${x+5*dx} ${y+5*dy}L${x-6*dx+8*dy} ${y-6*dy-8*dx}`,mint,5);
  };
  let v=path(coil.wire,mint,7,'none',`data-current="${direction}" stroke-dasharray="0.2 40" stroke-dashoffset="${-phase}"`);
  // Give the narrow coil just one direction cue per two turns.
  coil.centers.forEach(([x,y],i)=>{
    if(i%2===0)v+=chevron(x,y,0,-1);
  });
  for(const [x,dy] of [[330,-1],[534,1]]){
    // Travel along straight leads, then repeat. No motion in reduced mode.
    const progress=reduced.matches?0:((phase+45)%90+90)%90-45;
    v+=chevron(x,266+dy*progress,0,dy);
  }
  return '<g id="flow">'+v+chevron(432-step,342,-1,0)+'</g>';
}
function gauge(signal){
  const angle=1.1*signal;
  let v=box(355,224,154,135,'#122740',16,grey);
  v+=path('M374 289A65 65 0 0 1 490 289',white,3);
  for(let i=-4;i<=4;i++){
    const a=i*1.1/4,u=Math.sin(a),w=-Math.cos(a);
    v+=line(432+u*57,318+w*57,432+u*65,318+w*65,dim,2);
  }
  v+=txt(432,241,'0',white,18)+txt(378,307,'−',dim,20)+txt(486,307,'＋',dim,20);
  return v+line(432,318,432+Math.sin(angle)*62,318-Math.cos(angle)*62,mint,5)+dot(432,318,7,mint)+txt(432,382,'検流計',white,21);
}
function field(end,pole,strength){
  const dir=pole?-1:1,center=end-58;
  let v='';
  for(const sign of [-1,1]){
    v+=path(`M${end} 138C${end+66} ${138+sign*96} ${end-182} ${138+sign*96} ${end-116} 138`,blue+'bb',2.5);
    v+=arrow(center+8*dir,138+sign*72,center-8*dir,138+sign*72,blue,3);
  }
  v+=box(end-116,110,58,56,pole?pink:blue,4)+box(end-58,110,58,56,pole?blue:pink,4);
  v+=txt(end-87,138,pole?'N':'S','#081626',25)+txt(end-29,138,pole?'S':'N','#081626',25);
  // Stationary direction cues. Each pair fades in at a fixed offset.
  v+='<g id="fieldLines">';
  for(const offset of [-38,-19,0,19,38]){
    const alpha=offset===0 ? .55+.45*strength:
      clamp((strength-(Math.abs(offset)===19 ? .1 : .45))*2,0,1);
    const y=138+offset;
    const start=138+offset*.55;
    const w=offset?3:4;
    v+=`<g opacity="${alpha}">`+path(`M${end+3} ${start}H${end+20}C${end+45} ${start} 344 ${y} 380 ${y}H570`,blue,w);
    v+=(pole?arrow(570,y,551,y,blue,w):arrow(550,y,570,y,blue,w))+'</g>';
  }
  v+='</g>';
  v+=line(100,247,230,247,grey,6)+grip(center,247,'magnet',u=>params.position=clamp(Math.round((u-100)/1.3),0,100),gold,still);
  return v+`<rect data-grip="magnet" x="${end-116}" y="110" width="116" height="56" fill="transparent" style="cursor:grab"/>`;
}
start(`<h3>磁石を近づけて、離してみよう</h3>
<p>コイルを通る磁界が変わると、電流が流れるよ。この現象が<b>電磁誘導</b>で、流れる電流が<b>誘導電流</b>だよ。近くで止めても、磁界が変化しなければ電流は流れないよ。</p>
<h3>2色の矢印を見分けよう</h3>
<p>青い矢印は磁石がつくる磁界の向き。青い棒が長いほど、コイルを通る磁界が強いよ。矢印の本数も強さの目安だよ。磁石の外ではN極からS極へ向かうよ。緑の点と矢印は、コイル・導線・検流計を通る電流の向きだよ。</p>
<p>このつなぎ方では、N極を近づけると検流計の＋側から電流が入り、針は右に振れる。離すと逆向き。磁石の極を入れ替えても逆になるよ。</p>
<p>同じ位置で比べると、磁石を速く動かすほど、またコイルの巻き数が多いほど針は大きく振れるよ。抵抗は同じとして、巻き数・針の振れ・磁力線は見やすく簡略化しているよ。</p>`,({pole,position:p,turns})=>{
  const now=performance.now(),dt=interval!==null?45:clamp(now-stamp,16,90);
  const emf=(flux(p,pole)-flux(previous,pole))*(turns+1)*45/dt;
  const direction=Math.sign(emf),approach=p>previous;
  const signal=direction*Math.tanh(2.5*Math.sqrt(Math.abs(emf)));
  if(!reduced.matches)phase+=direction*dt*.14;
  previous=p;stamp=now;
  clearTimeout(settle);
  if(signal)settle=setTimeout(still,170);
  closer.disabled=p===100;farther.disabled=p===0;
  model={emf,flux:flux(p,pole),signal,direction};
  const strength=Math.abs(model.flux)/flux(100,0);
  const coil=coils[turns],end=158+1.3*p;
  const motion=direction?(pole?'S':'N')+'極を'+(approach?'近づける →':'離す ←'):'磁石を左右に動かそう';
  const reading=direction>0?'右に振れる':direction<0?'左に振れる':'0（振れない）';
  let picture=txt(163,28,motion,white,22)+txt(432,28,'コイル　'+(turns+1)*50+' 回',gold,21);
  picture+=gauge(signal)+path(coil.leads,dim,5)+path(coil.back,'#946337',5)+field(end,pole,strength);
  picture+=path(coil.front,gold,6)+dot(365,342,8,'#122740',dim)+dot(499,342,8,'#122740',dim)+current(coil,direction);
  const change=direction?(approach?'強まる':'弱まる'):'一定';
  picture+=txt(151,287,'コイルを通る磁界',blue,21);
  picture+=txt(45,320,'弱',dim,19)+txt(257,320,'強',dim,19);
  picture+=box(67,314,168,12,grey,6)+box(67,314,168*strength,12,blue,6);

  if(direction)picture+=arrow(direction>0?85:44,366,direction>0?44:85,366,mint,4);
  else picture+=line(44,366,85,366,grey,4);
  const circuit=direction>0?'右から左':direction<0?'左から右':'流れない';
  picture+=txt(101,366,direction?'検流計の電流':'電流なし',direction?mint:dim,21,'start');
  const summary=direction?'検流計で'+circuit+' ・ 針は'+(direction>0?'右':'左'):'磁界は一定 ・ 電流なし';
  cv.setAttribute('aria-description','磁界は'+change+'。'+summary);
  return {picture,summary,rows:[['磁石の動き',direction?(approach?'近づく':'離れる'):'静止'],['コイルを通る磁界',change],['検流計を通る電流',circuit],['針の動き',reading]],
    note:direction?'反対に動かすと、緑の矢印と針の振れはどう変わる？':'磁石を止めると針は0。青い磁界の矢印は残るよ。'};
});

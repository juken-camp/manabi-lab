segment('type','何を観察する？',['日食','月食'],1);
slider('offset','上下のずれ',0,100,.5,0,'′');
slider('travel','左右のずれ',-100,100,.5,0,'′');
segment('disc','月の見かけの大きさ',['小さめ','大きめ'],1);
action('中心を重ねる',()=>{params.travel=0;params.offset=0});
action('一部だけ重ねる',()=>{params.travel=0;params.offset=params.type?42:16});
action('大きくずらす',()=>{params.travel=0;params.offset=95});
play('▶ 月を通過させる',()=>{
  params.travel=params.travel>=100?-100:Math.min(100,params.travel+1);
  return params.travel<100;
},50);
playButton.addEventListener('click',()=>{
  if(interval!==null&&params.travel===0){params.travel=-100;refresh()}
});
// Keep the surface features fixed while the Moon moves through the shadow.
const spaceArt=`<defs>
  <radialGradient id="sunlight" cx=".4" cy=".4" r=".62">
    <stop stop-color="#fffef0"/><stop offset=".59" stop-color="#ffe599"/><stop offset=".88" stop-color="#ffc152"/><stop offset="1" stop-color="#ed8322"/>
  </radialGradient>
  <radialGradient id="solarGlow">
    <stop offset=".32" stop-color="#ffce62" stop-opacity=".66"/><stop offset=".55" stop-color="#fc912b" stop-opacity=".16"/><stop offset="1" stop-color="#fc912b" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="ocean" fx=".18" fy=".32" r=".54">
    <stop stop-color="#79d8fd"/><stop offset=".72" stop-color="#266eb4"/><stop offset="1" stop-color="#133c76"/>
  </radialGradient>
  <linearGradient id="night">
    <stop offset=".33" stop-color="#06122b" stop-opacity="0"/><stop offset=".47" stop-color="#0c193e" stop-opacity=".28"/>
    <stop offset=".55" stop-color="#060f25" stop-opacity=".88"/><stop offset="1" stop-color="#040a17" stop-opacity=".95"/>
  </linearGradient>
  <radialGradient id="air">
    <stop offset=".76" stop-color="#82d5ff" stop-opacity="0"/><stop offset=".89" stop-color="#68c5ff" stop-opacity=".42"/><stop offset="1" stop-color="#338bff" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="limb" cx=".45" cy=".42" r=".57">
    <stop offset=".5" stop-color="#21151b" stop-opacity="0"/><stop offset=".82" stop-color="#21151b" stop-opacity=".21"/><stop offset="1" stop-color="#130e1c" stop-opacity=".6"/>
  </radialGradient>
  <linearGradient id="halfMoon"><stop offset=".41" stop-color="#f8efd8"/><stop offset=".55" stop-color="#232939"/></linearGradient>
  <linearGradient id="penumbra"><stop stop-color="#303b55"/><stop offset="1" stop-color="#485679" stop-opacity=".6"/></linearGradient>
  <linearGradient id="umbra"><stop stop-color="#02050c"/><stop offset="1" stop-color="#0d0c1c"/></linearGradient>
  <filter id="relief" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency=".07" numOctaves="4" seed="11" result="terrain"/>
    <feDisplacementMap in="SourceGraphic" in2="terrain" scale="21" xChannelSelector="R" yChannelSelector="G"/>
  </filter>
  <clipPath id="globeClip"><circle r="36"/></clipPath>
  <clipPath id="faceClip"><circle r="74"/></clipPath>
</defs>`;
const starfield=times(108,i=>dot(12+(i*137.37)%576,9+(i*i*17.89)%381,.45+(i%5)*.21,'#c5dbff66'));
function globe(x,y,r){
  return `<g transform="translate(${x} ${y}) scale(${r/36})">
    <circle r="42" fill="url(#air)"/>
    <g clip-path="url(#globeClip)">
      <circle r="36" fill="url(#ocean)"/>
      <path fill="#8bc585" filter="url(#relief)" d="M-36-13l9-7 4 1 3-6 9 1 5 4 7-3 8 9-9 6-6-2-4 6-4 1-4 6-2-5-4-4-4 1zM-18 4l7-2 6 3 8 2-3 7-5 3-4 9-5 5-1-11-5-7zM6-28l13 4 12 10-5 13-11 8-7-7 4-6-8-9z"/>
      <path fill="none" stroke="#fff" stroke-opacity=".56" stroke-linecap="round" stroke-width="2" d="M-33-15Q-19-10-9-16T20-15M-18-30Q-11-27 4-31M-33 9Q-30 14-15 11T8 9M-27 24Q-21 27-9 25"/>
      <circle r="36" fill="url(#night)"/>
    </g>
  </g>`;
}
// Fixed albedo markings and crater rims, all clipped to the lunar disc.
const lunarTerrain=`<path fill="#302639" filter="url(#relief)" opacity=".31" d="M-70-25q12-4 18-20l12 3q15-22 33-10l9 16-8 11-12 4 2 8-18 13-9 19-15-2-8-24zM3-29q7-15 20-12l6 11-4 9q19-5 21 9L33 1 22-2 12-13 4-10zM31 9q10-11 18-3l-2 13-10 3zM50-37l10 4 2 10-12 2-5-10zM-38 33q9-6 14 4l-9 6z"/>
  <path fill="none" stroke="#fff4da" stroke-opacity=".09" d="M-13 47L-35-20M-13 47L24 7M-13 47L-56 25M-13 47L-22 74M-13 47L56 60M-13 47L-6 9"/>
  ${times(54,i=>{
    const x=Math.sin(i*2.4)*Math.sqrt(i)*9.6,y=Math.cos(i*2.4)*Math.sqrt(i)*9.6;
    return dot(x,y,.6+(i%7)*.41,'#2e1d2722','#fff4da12');
  })}`;
function closeMoon(travel,offset,r){
  // Move the Earth's shadow in the opposite direction in the Moon's frame.
  const zoom=74/r;
  return `<g transform="translate(98 302)">
    <defs><radialGradient id="lunarLight" gradientUnits="userSpaceOnUse" cx="${-travel*zoom}" cy="${offset*zoom}" r="${74*zoom}">
      <stop stop-color="#67202a"/><stop offset=".28" stop-color="#d76636"/>
      <stop offset=".48" stop-color="#a1402a"/><stop offset="${42/74}" stop-color="#85462f"/>
      <stop offset=".62" stop-color="#b2a398"/><stop offset=".76" stop-color="#e7e1d1"/><stop offset="1" stop-color="#fff6de"/>
    </radialGradient></defs>
    <circle r="74" fill="url(#lunarLight)"/>
    <g clip-path="url(#faceClip)">${lunarTerrain}</g>
    <circle r="74" fill="url(#limb)"/>
    <circle r="73.5" fill="none" stroke="#ffdaae" stroke-opacity=".18"/>
  </g>`;
}

// Cross-section through the shadow axis and the Moon. Rotate the section
// with the offset vector so its distance from the axis is always hypot(x,y).
function alignment(lunar,d,r){
  const axis=119, k=lunar ? .62 : .72;
  const moonY=axis-Math.min(d*k,59),moonX=lunar?486:270,earthX=lunar?272:514;
  const startX=lunar?earthX:moonX,endX=lunar?moonX:earthX-32;
  const cy=lunar?axis:moonY, radius=(lunar?58:r)*k;
  // The Sun's angular radius adds 16′ to the penumbra and
  // subtracts 16′ from the umbra at the receiving plane.
  const inner=radius-16*k,outer=radius+16*k;
  // Extend the cone past the observer to the limb of the Earth.
  const edge=lunar?endX:earthX;
  const spread=16*k*(edge-startX)/(endX-startX);
  const band=b=>`M${startX} ${cy-radius}L${edge} ${cy-b}V${cy+b}L${startX} ${cy+radius}Z`;
  let v=box(0,0,600,400,'#060b17',0)+starfield;
  v+=txt(28,21,'横から見た並び',white,20,'start')+txt(572,21,lunar?'満月のころ':'新月のころ',gold,20,'end');
  v+=dot(239,21,5,mint,white)+txt(305,21,'観察地点',mint,18);
  v+=line(68,axis,562,axis,'#92acc455',1.5,dash);
  for(const dy of [-24,0,24])v+=arrow(117,axis+dy,213,axis+dy,'#ffce7abb',2);
  v+=dot(61,axis,86,'url(#solarGlow)')+dot(61,axis,39,'url(#sunlight)')+txt(61,177,'太陽',gold,20);
  v+=path(band(radius+spread),'#7e96bc',1,'url(#penumbra)')+path(band(radius-spread),'#988db9',1.2,'url(#umbra)');
  const er=lunar?radius:32;
  v+=globe(earthX,axis,er);
  const observer=earthX+(lunar?er:-er);
  v+=dot(observer,axis,5,mint,white)+txt(earthX,177,'地球',blue,20);
  v+=dot(moonX,moonY,r*k,'url(#halfMoon)','#c3cee799');
  if(lunar){
    // Clip the coloured shadow to the Moon, including partial eclipses.
    v+=`<clipPath id="moonSide">${dot(moonX,moonY,r*k,white)}</clipPath><g clip-path="url(#moonSide)">`+
      box(moonX-12,axis-outer,24,outer*2,'#34396577',0)+box(moonX-12,axis-inner,24,inner*2,'#b84b2fdd',0)+'</g>';
  }
  v+=txt(moonX+32,moonY,'月',white,20);
  v+=txt(386,177,lunar?'地球の影':'月の影',dim,19);
  v+=line(386,160,386,cy+6,dim,1.5)+dot(386,cy+6,3,white);
  return v;
}
start('<h3>新月と満月のどちら？</h3><p>日食は新月のとき、月が太陽の前を横切って起きる。月が小さく見えると、中心が重なっても太陽が輪になる。</p><p>月食は満月のとき、地球の影に月が入って起きる。半影では太陽の一部だけが隠れる。本影でも地球の大気を通った赤い光が月に届くことがある。</p><p>月の軌道は地球の公転面に対して約5度傾いている。新月や満月でも、月が少し上や下を通ると食は起きない。上の図は太陽光を左からの平行光とし、左右と上下のずれを合わせた距離を上向きに描いた断面図。影から十分に離れたら上の図では月の移動を止める。大きさと距離は実際の比率とは異なる。水色の点が観察地点。月食の左下は月を追って拡大した図。隣の小図で影との位置関係を示す。月の色や明るさは模式的に表現し、実際は地球の大気の状態で変わる。</p><p>空での見かけの角度の比較。1′ は1度の60分の1。太陽の半径16′、月食時の本影42′・半影74′、月15.5′の例。月は直線移動とし、軌道の傾きによるずれを手動で変えられる。</p><p>太陽を直接見てはいけない。日食中も専用の日食グラスが必要。</p>',({type,offset,travel,disc})=>{
  document.getElementById('disc').parentElement.hidden=!!type;
  const r=type?15.5:disc?16.6:14.8,R=type?42:16,d=Math.hypot(offset,travel);
  const phase=type?(d>=74+r?'月食なし':d>=R+r?'半影月食':d<=R-r?'皆既月食':'部分月食'):
    d>=R+r?'日食なし':d<=Math.abs(R-r)?r>=R?'皆既日食':'金環日食':'部分日食';
  model={phase,d,r};
  const reason={
    '月食なし':'月は地球の影を外れる','半影月食':'月は半影だけに入る',
    '皆既月食':'月全体が地球の本影に入る','部分月食':'月の一部が本影に入る',
    '日食なし':'月は太陽と重ならない','部分日食':'月が太陽の一部を隠す',
    '皆既日食':'月が太陽をすべて隠す','金環日食':'月の周りに太陽が残る'
  }[phase];
  const view=type?'太陽、地球、月の順。地球が影を作る':'太陽、月、地球の順。月が影を作る';
  cv.setAttribute('aria-description',view+'。'+reason+'。'+phase);
  let picture=spaceArt+alignment(type,d,r);
  picture+=box(8,209,584,185,'#0e1b30cd',18,'#253955');
  if(type){
    const s=Math.min(.82,61/(offset+r),68/(Math.abs(travel)+r));
    const x=258+travel*s,y=286-offset*s;
    picture+=closeMoon(travel,offset,r);
    picture+=dot(258,286,74*s,'#65799733','#798aa9')+dot(258,286,R*s,'#110e1e','#d88a65');
    picture+=dot(x,y,r*s,'#ebe3ce',white);
    picture+=`<clipPath id="moonMap">${dot(x,y,r*s,white)}</clipPath><g clip-path="url(#moonMap)">`+
      dot(258,286,74*s,'#34396577')+dot(258,286,R*s,'#b45737')+'</g>';
    picture+=txt(258,369,'影と月の位置',dim,18);
  }else{
    const s=Math.min(4.3,84/(offset+r),126/(Math.abs(travel)+r));
    const x=145+travel*s,y=302-offset*s;
    if(phase!=='皆既日食')picture+=dot(145,302,1.3*R*s,'url(#solarGlow)');
    if(phase==='皆既日食'){
      picture+='<defs><radialGradient id="corona"><stop offset=".75" stop-color="#d4ebff"/><stop offset=".85" stop-color="#bcd7ed" stop-opacity=".27"/><stop offset="1" stop-color="#d4ebff" stop-opacity="0"/></radialGradient></defs>';
      // Irregular coronal streamers fade into the sky beyond the solar limb.
      picture+=dot(145,302,89,'url(#corona)')+times(36,i=>{
        const angle=i*137.51,length=14+10*Math.sin(i*2.7);
        return `<path transform="translate(145 302) rotate(${angle})" fill="#dcefff24"
          d="M64 -6Q74 -3 ${67+length} 1Q75 0 64 6Z"/>`;
      });
    }
    picture+=dot(145,302,R*s,'url(#sunlight)')+dot(x,y,r*s,'#060a13','#222c3e');
  }
  picture+=txt(456,233,'地球からの見え方',mint,21)+txt(456,273,phase,gold,29);
  picture+=txt(456,316,reason,white,21);
  picture+=txt(456,355,type?'内側の円が本影':'太陽を直接見ない',type?dim:pink,19);
  picture+=txt(456,380,type?'2つの円の間が半影':'日食グラスを使おう',dim,18);
  return {picture,summary:phase+' ・ 中心のずれ '+round(d)+'′',rows:[['月の半径',r+'′'],[type?'本影の半径':'太陽の半径',R+'′'],['見え方',phase]],note:'水色の点が観察地点。上の図はずれの大きさを上向きに示す模式図。'+(type?'月の軌道は傾いているので、満月でも地球の影を外れることがある。':'月の影に入る地域だけで日食が見える。')};
});

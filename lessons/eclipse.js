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
  let v=box(9,6,582,196,'#102037',16,grey);
  v+=txt(28,21,'横から見た並び',white,20,'start')+txt(572,21,lunar?'満月のころ':'新月のころ',gold,20,'end');
  v+=dot(239,21,5,mint,white)+txt(305,21,'観察地点',mint,18);
  v+=line(68,axis,562,axis,dim,1.5,dash);
  for(const dy of [-24,0,24])v+=arrow(117,axis+dy,213,axis+dy,gold,2.5);
  v+=dot(61,axis,48,'#ffad4322')+dot(61,axis,39,'url(#sunlight)')+txt(61,177,'太陽',gold,20);
  v+=path(band(radius+spread),'#92a9ce',1,'#4d6283')+path(band(radius-spread),'#968ac1',1.5,'#07091a');
  const er=lunar?radius:32;
  v+=dot(earthX,axis,er,'#3789d7','#8dcfff')+
    path(`M${earthX-24} 101q16 -19 27 -7l-5 12 -11 3 7 10 -4 14 -9 -13Z`,mint,1,'#61cd9c')+
    path(`M${earthX} ${axis-er}a${er} ${er} 0 0 1 0 ${2*er}Z`,'none',0,'#061937cc');
  const observer=earthX+(lunar?er:-er);
  v+=dot(observer,axis,5,mint,white)+txt(earthX,177,'地球',blue,20);
  v+=dot(moonX,moonY,r*k,'#eee5ce',white);
  if(lunar){
    // Clip the coloured shadow to the Moon, including partial eclipses.
    v+=`<clipPath id="moonSide">${dot(moonX,moonY,r*k,white)}</clipPath><g clip-path="url(#moonSide)">`+
      box(moonX-12,axis-outer,24,outer*2,'#34396577',0)+box(moonX-12,axis-inner,24,inner*2,'#a74f37',0)+'</g>';
  }else v+=path(`M${moonX} ${moonY-radius}a${radius} ${radius} 0 0 1 0 ${2*radius}Z`,'none',0,'#30344b');
  v+=txt(moonX+32,moonY,'月',white,20);
  v+=txt(386,177,lunar?'地球の影':'月の影',dim,19);
  v+=line(386,160,386,cy+6,dim,1.5)+dot(386,cy+6,3,white);
  return v;
}
start('<h3>新月と満月のどちら？</h3><p>日食は新月のとき、月が太陽の前を横切って起きる。月が小さく見えると、中心が重なっても太陽が輪になる。</p><p>月食は満月のとき、地球の影に月が入って起きる。半影では太陽の一部だけが隠れる。本影でも地球の大気を通った赤い光が月に届くことがある。</p><p>月の軌道は地球の公転面に対して約5度傾いている。新月や満月でも、月が少し上や下を通ると食は起きない。上の図は太陽光を左からの平行光とし、左右と上下のずれを合わせた距離を上向きに描いた断面図。影から十分に離れたら上の図では月の移動を止める。大きさと距離は実際の比率とは異なる。水色の点が観察地点。下の図は空でのずれを示し、月が枠を外れそうなときは縮小する。</p><p>空での見かけの角度の比較。1′ は1度の60分の1。太陽の半径16′、月食時の本影42′・半影74′、月15.5′の例。月は直線移動とし、軌道の傾きによるずれを手動で変えられる。</p><p>太陽を直接見てはいけない。日食中も専用の日食グラスが必要。</p>',({type,offset,travel,disc})=>{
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
  let picture='<defs><radialGradient id="sunlight"><stop stop-color="#fff9d1"/><stop offset=".92" stop-color="#ffca59"/><stop offset="1" stop-color="#ff943d"/></radialGradient></defs>';
  picture+=alignment(type,d,r);
  // Same angles as the side view. Keep the entire disc in the field of view.
  const s=Math.min(type?1.12:4.3,84/(offset+r),126/(Math.abs(travel)+r));
  const x=145+travel*s,y=302-offset*s;
  picture+=box(9,211,272,182,'#030b19',16,grey);
  if(type){
    picture+=dot(x,y,r*s,'#f1e4d5')+dot(x-5*s,y-4*s,3*s,'#c3b9b2')+dot(x+5*s,y+4*s,4*s,'#c3b9b2');
    picture+=`<clipPath id="moonFace">${dot(x,y,r*s,white)}</clipPath><g clip-path="url(#moonFace)">`+
      dot(145,302,74*s,'#34396577')+dot(145,302,R*s,'#a74f37')+'</g>';
    picture+=dot(145,302,74*s,'none',grey)+dot(145,302,R*s,'none','#ca795f')+dot(x,y,r*s,'none',white);
  }else{
    if(phase==='皆既日食'){
      picture+='<defs><radialGradient id="corona"><stop offset=".76" stop-color="#d4ebff"/><stop offset="1" stop-color="#d4ebff" stop-opacity="0"/></radialGradient></defs>';
      picture+=dot(145,302,88,'url(#corona)');
    }
    picture+=dot(145,302,R*s,'url(#sunlight)')+dot(x,y,r*s,'#070e1d','#465472');
  }
  picture+=txt(438,233,'地球からの見え方',mint,21)+txt(438,273,phase,gold,29);
  picture+=txt(438,316,reason,white,21);
  picture+=txt(438,355,type?'赤い線は本影の境界':'太陽を直接見ない',type?dim:pink,19);
  picture+=txt(438,380,type?'外の線は半影の境界':'日食グラスを使おう',dim,18);
  return {picture,summary:phase+' ・ 中心のずれ '+round(d)+'′',rows:[['月の半径',r+'′'],[type?'本影の半径':'太陽の半径',R+'′'],['見え方',phase]],note:'水色の点が観察地点。上の図はずれの大きさを上向きに示す模式図。'+(type?'月の軌道は傾いているので、満月でも地球の影を外れることがある。':'月の影に入る地域だけで日食が見える。')};
});

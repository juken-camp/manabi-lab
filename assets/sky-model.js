// Astronomy Engine uses J2000 equatorial vectors, with local axes N, W, Up.
// All times crossing this boundary are UTC milliseconds. The UI uses JST.
const Sky=(()=>{
  const A=Astronomy,rad=Math.PI/180;
  const places=[
    ['札幌',43.062,141.354],['仙台',38.268,140.872],['新潟',37.917,139.036],
    ['東京',35.681,139.767],['横浜',35.444,139.638],['金沢',36.561,136.656],
    ['名古屋',35.181,136.907],['京都',35.012,135.768],['大阪',34.694,135.502],
    ['広島',34.385,132.455],['高松',34.343,134.047],['福岡',33.59,130.402],
    ['鹿児島',31.596,130.557],['那覇',26.212,127.681]
  ];
  const names={
    424:'北極星',4301:'ドゥーベ',4295:'メラク',5191:'アルカイド',168:'シェダル',
    5340:'アークトゥルス',5056:'スピカ',3982:'レグルス',4534:'デネボラ',
    7001:'ベガ',7557:'アルタイル',7924:'デネブ',6134:'アンタレス',
    8728:'フォーマルハウト',15:'アルフェラッツ',8781:'マルカブ',8775:'シェアト',39:'アルゲニブ',
    2491:'シリウス',2061:'ベテルギウス',1713:'リゲル',2943:'プロキオン',
    1708:'カペラ',1457:'アルデバラン',2990:'ポルックス',2326:'カノープス'
  };
  const solar={Moon:'月',Venus:'金星',Jupiter:'木星',Saturn:'土星',Mars:'火星',Mercury:'水星',Sun:'太陽'};
  const figures=[
    ['北斗七星',[5191,5054,4905,4660,4554,4295,4301,4660]],
    ['カシオペヤ座',[21,168,264,403,542]],
    ['春の大三角',[5340,5056,4534,5340]],
    ['夏の大三角',[7001,7557,7924,7001]],
    ['秋の四辺形',[15,8775,8781,39,15]],
    ['冬の大三角',[2491,2061,2943,2491]],
    ['オリオン座',[2061,1790,1852,1713,2004,1948,2061],[1852,1903,1948]],
    ['さそり座',[5944,5953,5984],[5953,6084,6134,6165,6241,6247,6271,6380,6553,6615,6580,6527,6508]]
  ];
  const stars=brightStars.map(([hr,ra,dec,mag,bv])=>{
    const r=ra*rad,d=dec*rad;
    const vector=new A.Vector(Math.cos(d)*Math.cos(r),Math.cos(d)*Math.sin(r),Math.sin(d),null);
    return {id:String(hr),name:names[hr],mag,bv,vector};
  });
  const lookup=new Map(stars.map(s=>[s.id,s]));
  const directions=['北','北東','東','南東','南','南西','西','北西'];
  const compass=az=>directions[Math.round(az/45)%8];
  const facing=az=>Math.round(az/90)%4;
  const observer=place=>new A.Observer(places[place][1],places[place][2],0);
  function starAt(star,rot){
    const v=A.RotateVector(rot,star.vector);
    const alt=Math.asin(Math.max(-1,Math.min(1,v.z)))/rad;
    return {...star,az:(Math.atan2(-v.y,v.x)/rad+360)%360,alt};
  }
  function planetAt(id,date,obs){
    const eq=A.Equator(id,date,obs,true,true);
    const h=A.Horizon(date,obs,eq.ra,eq.dec);
    return {id,name:solar[id],alt:h.altitude,az:h.azimuth,mag:A.Illumination(id,date).mag,body:true};
  }
  function position(id,ms,place){
    const date=new Date(ms),obs=observer(place);
    return solar[id]?planetAt(id,date,obs):starAt(lookup.get(String(id)),A.Rotation_EQJ_HOR(date,obs));
  }
  function calculate(ms,place){
    const date=new Date(ms),obs=observer(place),rot=A.Rotation_EQJ_HOR(date,obs);
    const objects=stars.map(s=>starAt(s,rot));
    for(const id in solar)objects.push(planetAt(id,date,obs));
    const byId=Object.fromEntries(objects.map(o=>[o.id,o]));
    const sun=byId.Sun.alt;
    // The cut-off is only a drawing aid, not a naked-eye visibility forecast.
    const limit=sun>=0?-Infinity:sun>-6?-1:sun>-12?1.5:sun>-18?3.5:4.8;
    const light=sun>=0?'昼':sun>-18?'薄明':'夜';
    for(const obj of objects){
      obj.shown=obj.alt>=0&&(obj.id==='Sun'||obj.id==='Moon'||obj.mag<=limit);
    }
    return {ms,place,objects,byId,sun,light};
  }
  // Zenith-centred equidistant sky map or a stereographic view facing
  // a cardinal point. With the observer looking up, east is left of north.
  function radius(w,h){
    const d=Math.min(w,h);
    return d/2-Math.min(38,Math.max(20,d*.075));
  }
  function projection(w,h,face){
    const r=radius(w,h);
    if(face===4)return (az,alt)=>{
      const rho=r*(1-alt/90);
      return {x:w/2-rho*Math.sin(az*rad),y:h/2-rho*Math.cos(az*rad)};
    };
    const angle=41*rad,c=Math.cos(angle),s=Math.sin(angle);
    const scale=Math.min(h*1.025,w*.85);
    return (az,alt)=>{
      const x=(az-90*face)*rad,y=alt*rad;
      const forward=Math.cos(y)*Math.cos(x),up=Math.sin(y);
      const factor=scale/(1+c*forward+s*up);
      return {x:w/2+factor*Math.cos(y)*Math.sin(x),y:h*.5-factor*(c*up-s*forward)};
    };
  }
  return {places,solar,stars,figures,compass,facing,calculate,position,projection,radius};
})();

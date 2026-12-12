segment('type','何を観察する？',['日食','月食']);
slider('offset','上下のずれ',0,100,.5,6,'′');
slider('travel','左右のずれ',-100,100,.5,-10,'′');
segment('disc','月の見かけの大きさ',['小さめ','大きめ'],1);
action('中心を重ねる',()=>{params.travel=0;params.offset=0});
play('▶ 月を通過させる',()=>{params.travel=params.travel>=100?-100:Math.min(100,params.travel+1);return params.travel<100},50);
start('<h3>新月と満月のどちら？</h3><p>日食は新月のとき、月が太陽の前を横切って起きる。月が小さく見えると、中心が重なっても太陽が輪になる。</p><p>月食は満月のとき、地球の影に月が入って起きる。半影では太陽の一部だけが隠れる。本影でも地球の大気を通った赤い光が月に届くことがある。</p><p>空での見かけの角度の比較。1′ は1度の60分の1。太陽の半径16′、月食時の本影42′・半影74′、月15.5′の例。ずれを大きくすると枠外を通る。月は直線移動とし、軌道の傾きによるずれを手動で変えられる。</p><p>太陽を直接見てはいけない。日食中も専用の日食グラスが必要。</p>',({type,offset,travel,disc})=>{
  document.getElementById('disc').parentElement.hidden=!!type;
  const r=type?15.5:disc?16.6:14.8,R=type?42:16,d=Math.hypot(offset,travel);
  const phase=type?(d>=74+r?'月食なし':d>=R+r?'半影月食':d<=R-r?'皆既月食':'部分月食'):
    d>=R+r?'日食なし':d<=Math.abs(R-r)?r>=R?'皆既日食':'金環日食':'部分日食';
  model={phase,d,r};
  const s=type?1.95:6.1,x=190+travel*s,y=202-offset*s;
  let picture=txt(300,30,type?'太陽 → 地球 → 月　（満月）':'太陽 → 月 → 地球　（新月）',white,21);
  picture+='<defs><clipPath id="window"><rect x="15" y="55" width="350" height="296" rx="20"/></clipPath><radialGradient id="sunlight"><stop stop-color="#fff9d1"/><stop offset=".92" stop-color="#ffca59"/><stop offset="1" stop-color="#ff943d"/></radialGradient><radialGradient id="shade"><stop offset=".57" stop-color="#511e17" stop-opacity=".67"/><stop offset=".58" stop-color="#101832" stop-opacity=".5"/><stop offset="1" stop-color="#101832" stop-opacity="0"/></radialGradient></defs><g clip-path="url(#window)">';
  picture+=box(15,55,350,296,'#030b19',20,grey)+times(48,i=>dot(17+(i*117)%347,56+(i*i*37)%290,i%3*.38+.45,'#697899'));
  picture+=line(12,y,368,y,dim,1.5,dash);
  if(type){
    picture+=dot(x,y,r*s,'#f1e4d5')+dot(x-11,y-9,8,'#c3b9b2')+dot(x+10,y+6,10,'#c3b9b2');
    picture+=dot(190,202,74*s,'url(#shade)',grey)+dot(190,202,R*s,'none','#a45a52');
    picture+=dot(x,y,r*s,'none','#ffdfba');
  }else{
    picture+=dot(190,202,104,'#ffaa4444')+dot(190,202,R*s,'url(#sunlight)')+dot(x,y,r*s,'#070e1d','#243345');
  }
  picture+='</g>'+txt(190,376,type?'赤い円は地球の本影':'黒い円は月',dim,17);
  picture+=stat(382,75,203,'見え方',phase,gold)+stat(382,164,203,'中心のずれ',round(d)+'′',mint);
  picture+=txt(483,275,type?(d>=74+r?'月は影の外':'月と影が重なる'):'太陽を直接見ない',type?white:pink,19);
  picture+=txt(483,311,type?'外側の円は半影':'日食の観察には',dim,17)+txt(483,337,type?'内側の円は本影':'日食グラスを使おう',dim,17);
  return {picture,summary:phase,rows:[['月の半径',r+'′'],[type?'本影の半径':'太陽の半径',R+'′'],['見え方',phase]],note:type?'上下にずれると、満月でも地球の影の外を通るよ。':'中心を重ねて、月の大きさを切り替えよう。月が手前にあっても太陽より小さく見えることがあるよ。'};
});

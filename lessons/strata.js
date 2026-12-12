segment('level','見比べ方',['標高','深さ','断面']);
slider('site','AからBまでの距離',10,100,10,60,' m');
slider('slope','100 m先での高低差',-10,10,1,-5,' m');
action('水平な地層で比べる',()=>params.slope=0);

const colors=['#ae774b','#697b95',mint,'#697b95','#ae774b'];
const surfaces=({ground,ash})=>[ground,ash+5,ash,ash-2,ash-7,0];
function siteAt(distance,slope){
  const ground=40+distance*.05,ash=22+slope*distance/100;
  return {ground,ash,depth:ground-ash};
}
function layers(left,right,a,b,Y){
  const L=surfaces(a),R=surfaces(b);
  return times(5,i=>{
    const shape=`M${left} ${Y(L[i],a)}L${right} ${Y(R[i],b)}V${Y(R[i+1],b)}L${left} ${Y(L[i+1],a)}Z`;
    const texture=i%2?'mud':'sand';
    return path(shape,colors[i],.6,colors[i])+(i===2?'':path(shape,'none',0,'url(#'+texture+')'));
  });
}
const textures=`<defs>
  <pattern id="sand" width="14" height="12" patternUnits="userSpaceOnUse">
    <circle cx="3" cy="3" r="1.6" fill="#fbe0a9"/><circle cx="10" cy="9" r="1.6" fill="#fbe0a9"/>
  </pattern>
  <pattern id="mud" width="14" height="7" patternUnits="userSpaceOnUse">
    <path d="M0 4h14" stroke="#374967" stroke-width="1.5"/>
  </pattern>
</defs>`;

start('<h3>まず「水平な地層」を試そう</h3><p>緑は同じ噴火でできた火山灰の層。点々は砂、横線は泥だよ。地表が高いBでは、火山灰の層が水平でも、深く掘らないと届かない。</p><h3>目印の上面を比べる</h3><p>火山灰の上面の標高 ＝ 地表の標高 − 上面までの深さ。「標高」で同じ高さをそろえてから、上面を結ぼう。「深さ」だけでは地層の傾きは分からない。</p><p>地層の境界は平行な平面とし、断層や逆転はない。柱状図は横の間隔を固定した比較図。「断面」では横100 mに対して縦の縮尺を少し大きくしている。標高0 mより下は省略。</p>',({site,slope,level})=>{
  const depthMode=level===1,section=level===2;
  const A=siteAt(0,slope),B=siteAt(site,slope);
  const Y=(z,p)=>depthMode?94+(p.ground-z)*5.2:328-z*5.2;
  const xA=section?114:210,xB=section?114+site*4.32:410;
  const yA=Y(A.ash,A),yB=Y(B.ash,B);
  model={...B,yA,yB,xA,xB};
  let picture=textures+txt(300,27,['同じ標高でそろえる','それぞれの地表を 0 m にする','地層の断面　横 100 m'][level],white,22);
  picture+=txt(50,66,(depthMode?'深さ':'標高')+' (m)',dim,16);
  for(let i=0;i<=40;i+=10){
    const y=depthMode?94+5.2*i:328-5.2*i;
    picture+=line(71,y,559,y,grey,1.4)+txt(54,y,i,dim,18,'end');
  }
  if(section){
    const end=siteAt(100,slope);
    picture+=layers(xA,546,A,end,Y)+line(xA,Y(A.ground),546,Y(end.ground),white,2);
    picture+=line(xA,yA,546,Y(end.ash),mint,2);
    for(const [x,p,key] of [[xA,A,'A'],[xB,B,'B']]){
      picture+=txt(x,65,key,key==='B'?gold:white,22);
      picture+=line(x,86,x,328,'#102035',5)+line(x,86,x,328,key==='B'?gold:white,2.5,dash);
      picture+=dot(x,Y(p.ash),6,key==='B'?gold:white,'#102035');
    }
    picture+=line(xA,346,xB,346,gold,2)+line(xA,339,xA,352,gold)+line(xB,339,xB,352,gold);
    picture+=txt(300,373,'A から B まで '+site+' m',gold,20);
  }else{
    for(const [x,p,key] of [[xA,A,'A'],[xB,B,'B']]){
      const y=Y(p.ash,p),top=Y(p.ground,p);
      picture+=txt(x,65,key+'　標高 '+round(p.ground)+' m',white,18);
      picture+=layers(x-33,x+33,p,p,Y);
      picture+=box(x-33,top,66,Y(0,p)-top,'none',0,dim);
      picture+=line(x-33,y,x+33,y,mint,3);
      const side=key==='A'?-1:1;
      const label=round(depthMode?p.depth:p.ash)+' m';
      picture+=box(x+side*84-47,y-17,94,34,'#081425',7)+txt(x+side*84,y,label,mint,19);
    }
    if(!depthMode)picture+=line(xA+33,yA,xB-33,yB,mint,3,dash);
    picture+=box(64,361,28,12,mint,1)+txt(106,367,'火山灰の層',white,18,'start');
    picture+=txt(535,367,depthMode?'緑の数値 ＝ 深さ':'緑の数値 ＝ 標高',mint,18,'end');
  }
  const change=B.ash-A.ash;
  const relation=change===0?'水平':`Bで ${round(Math.abs(change))} m ${change>0?'高い':'低い'}`;
  const diff=round(B.depth-A.depth);
  const summary=depthMode?(diff===0?'同じ深さ':'Bは '+Math.abs(diff)+' m '+(diff>0?'深い':'浅い')):'火山灰の上面　'+relation;
  return {picture,summary,rows:[['Aの地表','標高 40 m'],['Bの地表','標高 '+round(B.ground)+' m'],['Aの火山灰まで','18 m'],['Bの火山灰まで',round(B.depth)+' m'],['Aの火山灰上面','標高 22 m'],['Bの火山灰上面','標高 '+round(B.ash)+' m']],
    note:'Bの上面の標高は '+round(B.ground)+' − '+round(B.depth)+' ＝ '+round(B.ash)+' m。'+(depthMode?'「標高」に切り替えて比べよう。':'「断面」で実際の高低差を見よう。')};
});

segment('level','見比べ方',['標高','深さ','断面']);
slider('site','AからBまでの距離',10,100,10,60,' m');
slider('slope','火山灰の層の傾き',-10,10,1,-5,' m');
const slopeInput=document.getElementById('slope');
const presets=document.createElement('div');
presets.className='seg';
presets.id='tilts';
presets.setAttribute('role','group');
presets.setAttribute('aria-label','火山灰の層の傾きの例');
controls.append(presets);
for(const [value,label] of [[-5,'右下がり'],[0,'水平'],[5,'地表と平行']]){
  const btn=action(label,()=>params.slope=value);
  presets.append(btn);
  fields.push(()=>btn.classList.toggle('on',params.slope===value));
}
fields.push(()=>{
  const s=params.slope;
  const description=s===0?'水平':'100 mで '+Math.abs(s)+' m '+(s>0?'上がる':'下がる');
  slopeInput.nextElementSibling.textContent=description;
  slopeInput.setAttribute('aria-valuetext',description);
});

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

function calculation(name,p){
  return `<span>${name}　${p.ground} − <span class="warm">${round(p.depth)}</span> ＝ <b>${round(p.ash)} m</b></span>`;
}

// Keep the measuring line attached to the top of the same bed in both views.
function logColumn(x,p,key,Y,depthMode){
  const side=key==='A'?-1:1;
  const y=Y(p.ash,p),top=Y(p.ground,p);
  const edge=x+side*33,bar=edge+side*15,label=bar+side*49;
  const value=(h,n,c)=>box(label-43,h-15,86,30,'#091523',6)+txt(label,h,round(n)+' m',c,21);
  let v=txt(x,65,key+'　地表 '+p.ground+' m',white,20);
  v+=layers(x-33,x+33,p,p,Y);
  v+=box(x-33,top,66,Y(0,p)-top,'none',0,dim);
  v+=line(x-33,top,x+33,top,white,3)+line(x-33,y,x+33,y,mint,3);
  v+=line(edge,top,bar+side*6,top,gold,2)+line(edge,y,bar+side*6,y,gold,2);
  v+=arrow(bar,top,bar,y,gold,2.8)+value((y+top)/2,p.depth,gold);
  if(!depthMode)v+=value(y,p.ash,mint);
  return `<g data-log="${key}">${v}</g>`;
}
function sectionView(A,B,xA,xB,site,slope,Y){
  const end=siteAt(100,slope);
  let v=layers(xA,546,A,end,Y)+line(xA,Y(A.ground),546,Y(end.ground),white,2);
  v+=line(xA,Y(A.ash),546,Y(end.ash),mint,2);
  for(const [x,p,key] of [[xA,A,'A'],[xB,B,'B']]){
    const top=Y(p.ground),y=Y(p.ash);
    v+=txt(x,65,key,white,23);
    v+=line(x,83,x,328,'#102035',6)+line(x,83,x,328,white,2,dash);
    v+=line(x,top,x,y,gold,4)+dot(x,top,6,white,'#102035');
    v+=dot(x,y,7,mint,'#102035');
  }
  v+=line(xA,346,xB,346,white,2)+line(xA,339,xA,352,white)+line(xB,339,xB,352,white);
  return v+txt(300,374,'A から B まで '+site+' m',white,21);
}

start(`<h3>柱状図は、掘った場所の記録</h3>
<p>「断面」のAとBで地面を真下に掘ると、どんな層が出てくるかな？　上から順番に、種類と厚さを柱の形で表したのが柱状図だよ。</p>
<p>点々は砂、横線は泥。緑は同じ噴火でできた火山灰の層だよ。離れた地点でも目印になる層を「かぎ層」というよ。ここでは緑の層の上端を比べよう。</p>
<h3>地面の高さを忘れずに</h3>
<p>「深さ」はそれぞれの地表から下へ測る。「標高」は同じ基準から上へ測る。地表の標高から掘った深さを引くと、火山灰の上面の標高が分かるよ。</p>
<h3>「水平」と「地表と平行」を比べよう</h3>
<p>「水平」では両地点の火山灰が同じ標高にある。地表が高いBの方が深く掘るよ。「地表と平行」では同じ深さまで掘って届くけれど、火山灰の標高はBの方が高いよ。</p>
<p>この断面では地表が右へ100 m進むと5 m上がる。地中の層の境界は互いに平行な平面で、断層はないと仮定。柱の間隔は固定し、断面は縦を約1.2倍に拡大している。標高0 mより下は省略。2地点だけで奥行き方向の傾きは分からないよ。</p>`,({site,slope,level})=>{
  const depthMode=level===1,section=level===2;
  const A=siteAt(0,slope),B=siteAt(site,slope);
  const Y=(z,p)=>depthMode?94+(p.ground-z)*5.2:328-z*5.2;
  const xA=section?114:216,xB=section?114+site*4.32:408;
  const yA=Y(A.ash,A),yB=Y(B.ash,B);
  model={...B,yA,yB,xA,xB};
  document.getElementById('calculations').innerHTML=calculation('A',A)+calculation('B',B);
  const title=['同じ標高を横にそろえる','それぞれの地表から下へ測る','地層の断面　横 100 m'][level];
  let picture=textures+txt(300,26,title,white,23);
  picture+=txt(51,66,(depthMode?'深さ':'標高')+' (m)',dim,18);
  for(let i=0;i<=40;i+=10){
    const y=depthMode?94+5.2*i:328-5.2*i;
    picture+=line(71,y,559,y,grey,1.4)+txt(54,y,i,dim,19,'end');
  }
  if(section)picture+=sectionView(A,B,xA,xB,site,slope,Y);
  else{
    picture+=logColumn(xA,A,'A',Y,depthMode)+logColumn(xB,B,'B',Y,depthMode);
    if(!depthMode)picture+=line(xA+33,yA,xB-33,yB,mint,3,dash);
    picture+=arrow(94,355,94,378,gold,3)+txt(112,367,'地表からの深さ',gold,20,'start');
    picture+=box(334,361,28,12,mint,1)+txt(377,367,'火山灰の層',mint,20,'start');
  }
  const rise=round(B.ground-A.ground),change=round(B.ash-A.ash),diff=round(B.depth-A.depth);
  const layer=change===0?'火山灰の上面は同じ標高':'火山灰の上面はBで '+Math.abs(change)+' m '+(change>0?'高い':'低い');
  const depth=diff===0?'掘る深さは同じ':'Bでは '+Math.abs(diff)+' m '+(diff>0?'深い':'浅い');
  const ground='地表はBで '+rise+' m 高い';
  const summary=ground+'\n'+(depthMode?depth:layer);
  const why=change===0?'火山灰が水平でも、地表が高い分だけBでは深く掘るよ。':
    diff===0?'地表と火山灰が同じだけ上がるから、掘る深さは同じだよ。':
    change<0?`Bでは地表が ${rise} m 高く、火山灰の上面が ${Math.abs(change)} m 低い。だから ${rise} ＋ ${Math.abs(change)} ＝ ${diff} m だけ深く掘るよ。`:
    `地表は ${rise} m、火山灰の上面は ${change} m 上がる。${depth}よ。`;
  cv.setAttribute('aria-description',title+'。'+ground+'。'+layer+'。'+depth+'。');
  return {picture,summary,rows:[['Aの地表','標高 40 m'],['Bの地表','標高 '+B.ground+' m'],['Aの火山灰まで','深さ 18 m'],['Bの火山灰まで','深さ '+round(B.depth)+' m'],['Aの火山灰上面','標高 22 m'],['Bの火山灰上面','標高 '+round(B.ash)+' m']],note:why};
});

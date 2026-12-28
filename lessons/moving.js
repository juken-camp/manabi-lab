segment('shape','図形',['長方形','直角三角形']);
segment('pair','動かす点',['1点　P','2点　P と Q']);
slider('elapsed','経過時間',0,20,'any',4,' 秒');
play('再生',()=>{
  params.elapsed=params.elapsed>=model.end?0:Math.min(model.end,round(params.elapsed+.05,6));
  return params.elapsed<model.end;
},50);
const peakButton=action('最大のとき',()=>params.elapsed=model.peak);
const row=document.createElement('div');
row.className='quick-actions';
controls.append(row);
row.append(playButton,peakButton);
segment('route','Q の進み方',['D → A','A → D','C → B']);
segment('pace','P の速さ（cm/秒）',['1','2','3']);
segment('paceQ','Q の速さ（cm/秒）',['1','2','3']);
slider('width','横 AB',4,10,1,7,' cm');
slider('height','縦 AD',3,8,1,6,' cm');
action('スタート位置へ',()=>params.elapsed=0);

const timeControl=document.getElementById('elapsed');
const fmt=n=>round(n,2);
const seconds=n=>(Math.abs(fmt(n)-n)>1e-7?'約':'')+fmt(n)+' 秒';
fields.push(()=>{
  const {pair,shape}=params,top=shape?'C':'D';
  for(const id of ['paceQ','route'])document.getElementById(id).parentElement.hidden=!pair;
  document.querySelector('#height').previousElementSibling.textContent='縦 A'+top;
  document.querySelector('#route button').textContent=top+' → A';
  document.querySelector('#route button:nth-child(2)').textContent='A → '+top;
  timeControl.nextElementSibling.textContent=seconds(params.elapsed);
  timeControl.setAttribute('aria-valuetext',seconds(params.elapsed));
  peakButton.textContent=pair||shape?'最大のとき':'一定の区間';
});
function routeOf(points,speed){
  const legs=[];
  let duration=0;
  for(let i=1;i<points.length;i++){
    const [x,y]=points[i-1],[X,Y]=points[i],dx=X-x,dy=Y-y;
    const dt=Math.hypot(dx,dy)/speed;
    legs.push({x,y,dx,dy,start:duration,dt});
    duration+=dt;
  }
  function at(t){
    const {x,y,dx,dy,start,dt}=legs.find(l=>t<=l.start+l.dt)||legs.at(-1);
    const u=clamp((t-start)/dt,0,1);
    return [x+u*dx,y+u*dy];
  }
  // Project onto finite segments, including the sloping side of the triangle.
  function nearest(X,Y){
    let best=Infinity,t=0;
    for(const {x,y,dx,dy,start,dt} of legs){
      const u=clamp(((X-x)*dx+(Y-y)*dy)/(dx*dx+dy*dy),0,1);
      const dist=Math.hypot(x+dx*u-X,y+dy*u-Y);
      if(dist<best){best=dist;t=start+dt*u}
    }
    return t;
  }
  return {at,nearest,duration};
}
function experiment({width:w,height:h,shape,pair,pace,paceQ,route}){
  const vertices={A:[0,0],B:[w,0],C:shape?[0,h]:[w,h],D:[0,h]};
  const top=shape?'C':'D';
  const p=pair?'AB':shape?'ABC':'ABCD',q=[top+'A','A'+top,'CB'][route];
  const track=(names,v)=>routeOf([...names].map(k=>vertices[k]),v);
  const P=track(p,pace+1),Q=track(q,paceQ+1);
  const end=pair?Math.min(P.duration,Q.duration):P.duration;
  const peak=pair?Math.min(end,route===1?end:Q.duration/2):(w+(shape?0:h/2))/(pace+1);
  function sample(t){
    const [dx,dy]=P.at(t),[qx,qy]=pair?Q.at(t):vertices[top];
    return {dx,dy,qx,qy,area:dx*qy/2};
  }
  return {P,Q,p,q,vertices,top,peak,end,sample};
}

// Show the new configuration in motion, even if the old time was beyond its finish.
for(const button of controls.querySelectorAll('.seg button')){
  button.addEventListener('click',()=>{
    if(params.elapsed===model.end){
      params.elapsed=model.end/2;
      refresh();
    }
  });
}
start('<h3>1点なら、高さに注目</h3><p>左のたての辺を底辺にしよう。高さはPから左の辺までの横の距離。速さを上げたときの破線は、毎秒1 cmの場合だよ。長方形でPが辺BCを進む間は、高さが一定になるよ。直角三角形では、斜辺の長さの分だけ移動に時間がかかる。</p><h3>2点なら、底辺も高さも変わる</h3><p>PとQが同時に出発し、どちらかが目的地に着いたら終了。底辺はAP、高さはQからABまでの距離。QがAから上に進むときと、上から下に進むときで、グラフを比べよう。</p><p>点やグラフの丸をドラッグして時刻を変えられるよ。表示は小数第2位まで。計算には丸める前の値を使っている。</p>',state=>{
  const {width:w,height:h,pair,shape,pace}=state;
  const {P,Q,p,q,vertices,top,peak,end,sample}=experiment(state);
  const t=params.elapsed=clamp(state.elapsed,0,end);
  timeControl.max=end;
  const {dx,dy,qx,qy,area}=sample(t),cap=sample(peak).area;
  model={dx,dy,qx,qy,area,end,peak,cap};
  const s=Math.min(198/w,175/h),left=137-w*s/2,bottom=(pair?222:205)+h*s/2;
  const X=x=>left+x*s,Y=y=>bottom-y*s;
  const coords=([x,y])=>[X(x),Y(y)];
  const apex=pair?'Q':top;
  const base=pair?dx:h,height=pair?qy:dx;
  const name='△AP'+apex;
  const factor=`${fmt(base)} × ${fmt(height)} ÷ 2`;
  const names=shape?'ABC':'ABCD';
  let picture=txt(137,29,name+' の面積',mint,22)+txt(445,29,'面積（cm²）',mint,21);
  picture+=polygon([...names].map(k=>coords(vertices[k])),blue,'18');
  picture+=polygon([coords(vertices.A),coords([dx,dy]),coords([qx,qy])],mint,'45');
  const foot=pair?[qx,0]:[0,dy],tip=pair?[qx,qy]:[dx,dy];
  if(pair&&qx>dx)picture+=line(X(dx),bottom,X(qx),bottom,dim,2,dash);
  picture+=line(...coords(foot),...coords(tip),gold,3,dash);
  for(const key of names){
    const [x,y]=vertices[key];
    picture+=txt(X(x)+(x?23:-23),Y(y)+(y?-16:16),key,white,20);
  }
  const seek=value=>params.elapsed=clamp(value,0,end);
  function marker(x,y,key,track,color){
    return grip(X(x),Y(y),key,(u,v)=>seek(track.nearest((u-left)/s,(bottom-v)/s)),color)+
      '<g pointer-events="none">'+dot(X(x),Y(y),15,color)+txt(X(x),Y(y),key,'#09172a',20)+'</g>';
  }
  const merged=pair&&Math.hypot(dx-qx,dy-qy)*s<32;
  if(merged){
    const nearA=dx<w/2;
    // Provide a combined drag target even when the two points coincide.
    const follow=(u,v)=>{
      const a=P.nearest((u-left)/s,(bottom-v)/s),b=Q.nearest((u-left)/s,(bottom-v)/s);
      seek(Math.abs(a-t)>Math.abs(b-t)?a:b);
    };
    picture+=grip(X(dx),Y(dy),'PQ',follow)+dot(X(qx),Y(qy),6,blue);
    picture+=txt(X(dx)+(nearA?42:-42),bottom-26,'P・Q',white,18);
  }else{
    if(pair)picture+=marker(qx,qy,'Q',Q,blue);
    picture+=marker(dx,dy,'P',P,gold);
  }
  picture+=txt(137,62,'P　'+[...p].join(' → '),gold,19);
  if(pair)picture+=txt(137,88,'Q　'+[...q].join(' → '),blue,19);
  // Compare speeds on the same time axis for a single traveller.
  const timeSpan=pair?end:end*(pace+1);
  const gx=time=>337+215*time/timeSpan,gy=a=>292-192*a/cap;
  picture+=arrow(337,292,337,67,dim,2)+arrow(337,292,576,292,dim,2);
  for(const v of [cap/2,cap]){
    picture+=line(337,gy(v),552,gy(v),grey,1)+txt(326,gy(v),fmt(v),dim,18,'end');
  }
  for(const v of [0,timeSpan/2,timeSpan]){
    picture+=line(gx(v),293,gx(v),300,dim)+txt(gx(v),317,fmt(v),dim,18);
  }
  picture+=txt(567,350,'秒',dim,18);
  const knots=pair?Array.from({length:81},(_,i)=>end*i/80):[0,w/(pace+1),...(shape?[]:[(w+h)/(pace+1)]),end];
  const curve='M'+knots.map(u=>gx(u)+' '+gy(sample(u).area)).join('L');
  if(!pair&&pace>0)picture+=path('M'+knots.map(u=>gx(u*(pace+1))+' '+gy(sample(u).area)).join('L'),grey,2,'none',dash);
  picture+=path(curve+'V292H337Z','none',0,mint+'12')+path(curve,mint,4);
  picture+=line(gx(t),292,gx(t),gy(area),gold,2,dash)+grip(gx(t),gy(area),'clock',x=>seek((x-337)*timeSpan/215));
  picture+=txt(446,364,seconds(t)+'後',gold,22)+txt(137,364,factor,white,20);
  const interval=fmt(w/(pace+1))+' 〜 '+fmt((w+h)/(pace+1))+' 秒';
  const summary=name+'　'+(Math.abs(fmt(area)-area)>1e-7?'約':'')+fmt(area)+' cm²';
  const rows=[[pair?'底辺 AP':'底辺 A'+top,fmt(base)+' cm'],['高さ',fmt(height)+' cm'],['最大面積',fmt(cap)+' cm²'],
    !pair&&!shape?['面積が一定',interval]:['最大になる時刻',seconds(peak)],['終了',seconds(end)+'後']];
  const note=pair?'先にどちらかが着いたら終了。Qの向きや速さを変えて、最大になる時刻を比べよう。':
    shape?'PがBを過ぎると、高さは減っていく。斜辺を進む時間にも注目。':'PがBC上にある間は、左の辺までの距離が変わらないよ。';
  return {picture,summary,rows,note};
});

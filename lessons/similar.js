slider('ratio','小さい辺の長さ（大を10とする）',2,9,.5,5);
slider('height','大きい三角形の高さ',4,8,1,7);
slider('apex','頂点の横の位置',2,8,.5,4);
action('辺を半分にする',()=>params.ratio=5);
start('<h3>平行な線で切ると相似</h3><p>内側の線は底辺と平行。対応する角が等しいので、上の三角形ともとの三角形は相似。</p><p>辺が半分なら高さも半分。底辺と高さが両方半分になるから、面積は1/4になる。</p>',({ratio:r,height:h,apex})=>{
  const k=r/10,area=5*h,small=area*k*k;
  model={k,area,small};
  const A=[43+apex*32,336-h*32],B=[43,336],C=[363,336];
  const at=p=>p.map((v,i)=>A[i]+k*(v-A[i]));
  const D=at(B),E=at(C),mid=(D[0]+E[0])/2;
  let picture=polygon([A,B,C],blue)+polygon([A,D,E],mint,'44')+line(A[0],A[1],A[0],336,white,2,dash);
  picture+=path(`M${A[0]} 322h14v14`,white)+txt(203,366,'底辺 10',blue,22);
  picture+=line(...D,...E,mint,5)+grip(mid,D[1],'DE',(_,y)=>params.ratio=clamp(Math.round((y-A[1])*20/(32*h))/2,2,9));
  picture+=txt(198,31,'金色の点を上下に動かそう',gold,19);
  picture+=stat(391,44,189,'平行な辺',r+' : 10')+stat(391,134,189,'高さ',round(h*k,2)+' : '+h,blue);
  picture+=txt(485,247,'面積の割合',white,19)+box(392,274,185,24,'#284968',5)+box(392,274,185*k*k,24,mint,4)+txt(485,334,round(k*k*100,2)+'%',mint,28);
  return {picture,summary:'面積 '+round(k*k*100,2)+'%',rows:[['辺の比（小 ÷ 大）',k],['大の面積',area],['小の面積',round(small,4)],['面積の比',k+' × '+k+' ＝ '+round(k*k,4)]],note:'頂点を横に動かしてみよう。形が変わっても、辺の比が同じなら面積の比も同じ。'};
});

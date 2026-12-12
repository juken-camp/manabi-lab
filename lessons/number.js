segment('kind','表し方',['分数・小数','平方根'],1);
slider('numerator','分子',-8,8,1,-3);
slider('denominator','分母',1,8,1,4);
slider('area','正方形の面積',1,16,1,5);
start('<h3>1目盛りはどれくらい？</h3><p>分母は1を何等分するか、分子はその何個分かを表す。数直線では正の数は0より右、負の数は左にある。</p><p>たとえば面積5の正方形では、辺の長さを2乗すると5になる。正の方の平方根を√5と表す。5の平方根は√5と−√5の2つ。</p>',({kind,numerator:n,denominator:d,area})=>{
  for(const key of ['numerator','denominator','area'])document.getElementById(key).parentElement.hidden=kind?key!=='area':key==='area';
  const value=kind?Math.sqrt(area):n/d,expr=kind?'√'+area:n+' / '+d;
  model={value};
  const span=kind?4:8,X=v=>300+v*252/span;
  let picture=txt(300,35,expr+(value===round(value,4)?' ＝ ':' ≈ ')+round(value,4),mint,25);
  if(kind){
    const w=value*46;
    picture+=box(300-w/2,161-w/2,w,w,'#154d54',1,mint)+txt(340+w/2,161,expr,mint);
    for(let i=1;i<value;i++)picture+=line(300-w/2+46*i,161-w/2,300-w/2+46*i,161+w/2,'#78b1bf77',1)+line(300-w/2,161-w/2+46*i,300+w/2,161-w/2+46*i,'#78b1bf77',1);
    picture+=dot(300,161,20,'#10353f')+txt(300,161,area,white,23);
  }else{
    const w=456/Math.max(d,Math.abs(n)),count=Math.max(d,Math.abs(n));
    for(let j=0;j<count;j++)picture+=box(72+j*w,117,w-3,72,j<Math.abs(n)?(n<0?pink:mint):grey,4);
    picture+=line(72,204,72+w*d-3,204,white)+txt(72+w*d/2,227,'1',white);
  }
  picture+=arrow(28,316,572,316,dim,2);
  for(let i=-span;i<=span;i++)picture+=line(X(i),305,X(i),327,dim)+txt(X(i),352,i,dim,16);
  picture+=line(300,316,X(value),316,value<0?pink:mint,6)+grip(X(value),316,'value',u=>{const v=(u-300)*span/252;if(kind)params.area=clamp(Math.round(Math.max(0,v)**2),1,16);else params.numerator=clamp(Math.round(v*d),-8,8)})+txt(X(value),285,expr,gold);
  return {picture,summary:expr,rows:[['数',expr],['小数で表すと',round(value,4)+(round(value,4)!==value?'（概数）':'')]],note:kind?'正方形の面積を4倍にすると辺の長さは何倍？':'帯は数の絶対値を表すよ。負の数は数直線で左向きに数える。'};
});

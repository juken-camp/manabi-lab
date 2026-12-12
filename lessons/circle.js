slider('arc','弧ABの中心角',40,180,2,120,'°');
slider('point','点Pの位置',-65,65,1,24);
action('直径を試す',()=>params.arc=180);
action('Pだけ動かす',()=>params.point=params.point>=0?-57:57);
start('<h3>弧ABを固定してみよう</h3><p>緑の弧ABに対して、点Pを反対側の弧のどこに動かしても、∠APBは変わらない。</p><p>円周角は同じ弧に対する中心角の半分。ABを直径にすると、円周角は必ず90°になる。</p><p>青い点Bを動かすと、点Aも左右対称に動くよ。</p>',({arc,point})=>{
  const rad=Math.PI/180,O=[191,199],pos=(a,r=149)=>[O[0]+r*Math.cos(a*rad),O[1]+r*Math.sin(a*rad)];
  const A=pos(90+arc/2),B=pos(90-arc/2),P=pos(point-90);
  const angle=([x,y],[u,v])=>Math.atan2(v-y,u-x);
  const pa=angle(P,A),pb=angle(P,B),inscribed=(pa-pb)/rad;
  model={inscribed,arc};
  const sector=([x,y],a,b,r,c)=>{
    const end=t=>(x+r*Math.cos(t))+' '+(y+r*Math.sin(t));
    return path(`M${x} ${y}L${end(a)}A${r} ${r} 0 0 1 ${end(b)}Z`,c,2,c+'44');
  };
  let picture=dot(...O,149,'#0f203688',grey)+sector(O,(90-arc/2)*rad,(90+arc/2)*rad,37,blue)+sector(P,pb,pa,37,gold);
  picture+=path(`M${A}L${O}L${B}`,blue,3)+path(`M${A}L${P}L${B}`,gold,3)+path(`M${B}A149 149 0 0 1 ${A}`,mint,7);
  picture+=dot(...A,6,mint)+dot(...O,5,blue)+txt(191,180,'O',blue);
  for(const [a,name,c] of [[90+arc/2,'A',mint],[90-arc/2,'B',mint],[point-90,'P',gold]])picture+=txt(...pos(a,177),name,c,21);
  picture+=grip(...P,'P',(x,y)=>params.point=clamp(Math.round(Math.atan2(x-191,199-y)/rad),-65,65));
  picture+=grip(...B,'B',(x,y)=>params.arc=clamp(2*Math.round(Math.atan2(x-191,y-199)/rad),40,180),blue);
  picture+=stat(387,62,189,'中心角 AOB',arc+'°',blue)+txt(481,164,'÷ 2',dim,22)+stat(387,191,189,'円周角 APB',round(inscribed)+'°',gold);
  picture+=txt(481,311,arc===180?'直径なら直角！':'同じ弧なら同じ角',mint,19)+txt(481,345,'P・B を動かせる',dim,17);
  return {picture,summary:'円周角 '+round(inscribed)+'°',rows:[['中心角',arc+'°'],['円周角',round(inscribed)+'°']],note:arc===180?'直径に対する円周角は90°。Pを動かして確かめよう。':'Pだけ動かすと、辺の長さが変わっても角度は同じだよ。'};
});

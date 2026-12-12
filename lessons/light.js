segment('side','光の進む向き',['空気 → 水','水 → 空気']);
slider('angle','入射角',0,89,1,40,'°');
action('全反射を試す',()=>{params.side=1;params.angle=55});
start('<h3>角度は法線から測る</h3><p>白い破線が境界に垂直な法線。反射角はいつも入射角と等しい。空気から水に入ると、斜めに進む光は法線に近づく。</p><p>逆に水から空気へ進むとき、入射角が約48.8°を超えると、空気中へ光が出ていかない。これが全反射。</p><p>空気と水の屈折率を1と1.33として、入射側の屈折率 × sin 入射角 ＝ 屈折側の屈折率 × sin 屈折角 で計算。線の太さは光の強さを表さない。</p>',({side,angle})=>{
  const rad=Math.PI/180,s=Math.sin(angle*rad)*(side?1.33:1/1.33),out=s>1?null:Math.asin(s)/rad;
  model={out};
  let picture=box(0,side?0:200,600,200,'#174e7a77',0)+line(0,200,600,200,blue,3)+line(300,16,300,384,dim,2,dash);
  const ray=(a,h,v,c,incoming)=>{
    const u=Math.sin(a*rad)*h,w=Math.cos(a*rad)*v;
    const dist=Math.min(265/Math.abs(u),165/Math.abs(w));
    const beam=line(300,200,300+dist*u,200+dist*w,c,4);
    const d=dist*(incoming?.52:.45),e=d+(incoming?-18:18);
    return beam+arrow(300+d*u,200+d*w,300+e*u,200+e*w,c,4)+(incoming?
      grip(300+dist*u*.77,200+dist*w*.77,'angle',(x,y)=>params.angle=clamp(Math.round(Math.atan2(300-x,200-y)/rad),0,89)):'');
  };
  picture+=ray(angle,-1,-1,gold,true)+ray(angle,1,-1,pink,false);
  if(out!==null)picture+=ray(out,1,1,mint,false);
  picture+=txt(55,25,side?'水':'空気',dim)+txt(55,374,side?'空気':'水',dim);
  picture+=txt(146,19,'入射 '+angle+'°',gold)+txt(449,19,'反射 '+angle+'°',pink);
  picture+=txt(166,311,out===null?'全反射':'屈折 '+round(out)+'°',mint,24)+dot(300,200,6,white);
  return {picture,summary:out===null?'全反射':'屈折角 '+round(out)+'°',rows:[['入射角',angle+'°'],['反射角',angle+'°'],['屈折角',out===null?'—':round(out)+'°']],note:angle===0?'垂直に入ると曲がらずに進む。反射光は入射光と重なる。':out===null?'光がすべて水の中に反射された。角度を少しずつ小さくしてみよう。':'黄色が入射光、赤が反射光、緑が屈折光。'};
});

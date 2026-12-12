slider('a','横の辺 a',2,9,1,3,' cm');
slider('b','縦の辺 b',2,9,1,4,' cm');
action('6・8・10 を試す',()=>{params.a=6;params.b=8});
start('<h3>小さい2枚で、大きい1枚分</h3><p>直角をはさむ辺をa、b、直角の向かいの斜辺をcとすると、a² ＋ b² ＝ c²。</p><p>図の1マスは1 cm²。斜めの正方形は面積を表す。面積から辺の長さに戻すには正の平方根をとる。</p>',({a,b})=>{
  const sum=a*a+b*b,c=Math.sqrt(sum),s=320/Math.max(2*a+b,a+2*b),x=194-a*s/2,y=199+b*s/2;
  const A=[x+a*s,y],B=[x,y-b*s],O=[x,y];
  model={sum,c};
  const square=(x,y,n,color)=>{
    let svg=box(x,y,n*s,n*s,color+'44',0,color);
    for(let i=1;i<n;i++)svg+=line(x+i*s,y,x+i*s,y+n*s,color+'88',1)+line(x,y+i*s,x+n*s,y+i*s,color+'88',1);
    return svg;
  };
  const label=(u,v,value,col)=>dot(u,v,16,'#091828ed')+txt(u,v,value,col,18);
  let picture=square(x,y,a,blue)+square(x-b*s,y-b*s,b,gold);
  picture+=polygon([A,B,[B[0]+b*s,B[1]-a*s],[A[0]+b*s,A[1]-a*s]],mint,'44');
  picture+=polygon([O,A,B],white,'12')+path(`M${x+9} ${y}v-9h-9`,white);
  picture+=label(x+a*s/2,y+a*s/2,a*a,blue)+label(x-b*s/2,y-b*s/2,b*b,gold)+label(x+(a+b)*s/2,y-(a+b)*s/2,sum,mint);
  picture+=txt(476,55,'面積の和（cm²）',white,18);
  const w=189*a*a/sum;
  picture+=box(381,92,w,28,blue,2)+box(381+w,92,189-w,28,gold,2)+box(381,133,189,28,mint,2);
  picture+=txt(476,197,a+'² ＋ '+b+'² ＝ '+sum,white,21)+stat(384,240,185,'斜辺 c',(Number.isInteger(c)?'':'約')+round(c,2)+' cm');
  const length=Number.isInteger(c)?c:'√'+sum+' ≈ '+round(c,2);
  return {picture,summary:'c² = '+sum,rows:[['a²',a*a+' cm²'],['b²',b*b+' cm²'],['c²',sum+' cm²'],['斜辺の長さ',length+' cm']],note:Number.isInteger(c)?'斜辺が整数になった！ 3辺を覚えておくと便利。':'面積は整数でも、斜辺の長さは整数とは限らない。'};
});

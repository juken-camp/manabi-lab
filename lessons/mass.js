segment('metal','金属',['銅','マグネシウム']);
slider('amount','金属の質量',0,12,.25,4,' g');
slider('oxygen','酸素の質量',.5,8,.5,2,' g');
action('ぴったり反応させる',()=>{params.oxygen=2;params.amount=params.metal?3:8});
start('<h3>反応できる相手を探そう</h3><p>銅と酸素は約4対1、マグネシウムと酸素は約3対2の質量比で結びつく。酸素がなくなると金属を増やしても酸化物は増えない。</p><p>密閉容器で酸化銅（CuO）または酸化マグネシウム（MgO）だけができ、片方がなくなるまで反応するモデル。入試でよく使う近似比を使う。</p>',({metal,amount:a,oxygen:o})=>{
  const ratio=metal?1.5:4,name=metal?'Mg':'Cu',used=Math.min(a,o*ratio),ox=used/ratio,product=used+ox;
  const left=a-used,extra=o-ox;
  model={used,ox,product,left,extra};
  const X=v=>338+v*18.5,Y=v=>326-v*10;
  let picture=txt(157,32,name+' : 酸素 ＝ '+(metal?'3 : 2':'4 : 1'),white,21)+txt(450,32,'酸化物（g）',mint,20);
  for(const [y,caption,total,part,col] of [[82,'金属',a,used,gold],[174,'酸素',o,ox,blue]]){
    picture+=txt(29,y,caption,col,19,'start')+txt(274,y,round(part,2)+' / '+total+' g',white,18,'end');
    // Show just the mass present. Both rows use the same length per gram.
    picture+=line(29,y+50,275,y+50,grey,1);
    if(total>0)picture+=box(29,y+19,total*20.5,30,col+'44',3)+box(29,y+19,part*20.5,30,col,3);
  }
  picture+=txt(153,256,'反応した量 / 初めの量',dim,17)+stat(29,281,245,'できた酸化物',round(product,2)+' g');
  for(let j=0;j<=20;j+=5)picture+=line(338,Y(j),560,Y(j),grey,1)+txt(326,Y(j),j,dim,15,'end');
  for(let j=0;j<=12;j+=3)picture+=txt(X(j),345,j,dim,15);
  const limit=Math.min(12,ratio*o);
  picture+=arrow(338,326,338,77,dim,2)+arrow(338,326,578,326,dim,2);
  picture+=path(`M338 326L${X(limit)} ${Y(limit+limit/ratio)}H560`,mint,4);
  picture+=line(X(a),326,X(a),Y(product),gold,2,dash)+txt(450,374,'金属（g）',gold,18);
  picture+=grip(X(a),Y(product),'mass',x=>params.amount=clamp(Math.round((x-338)/18.5*4)/4,0,12));
  return {picture,summary:'酸化物 '+round(product,2)+' g',rows:[['残った金属',round(left,2)+' g'],['残った酸素',round(extra,2)+' g'],['反応前の合計',round(a+o,2)+' g'],['反応後の合計',round(product+left+extra,2)+' g']],note:left?'酸素を使い切った！ 余った金属は酸化物に含めないよ。':extra?'酸素が余っている。金属を少し増やそう。':'両方使い切ったよ。折れ曲がる点を見よう。'};
});

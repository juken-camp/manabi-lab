segment('side','光の進む向き',['空気 → 水','水 → 空気']);
slider('angle','入射角',0,89,1,40,'°');
action('全反射を試す',()=>{params.side=1;params.angle=55;params.focus=2});
params.focus=-1;
const keys=[...document.querySelectorAll('#angleKeys button')];
keys.forEach((button,i)=>button.onclick=()=>{
  params.focus=params.focus===i?-1:i;
  refresh();
});
const rad=Math.PI/180;
function angleMark(index,degrees,color,focus){
  if(!degrees)return '';
  const top=index!==2,side=index===0?-1:1;
  const r=focus===index?106:84,dy=top?-1:1;
  const x=300+side*r*Math.sin(degrees*rad),y=200+dy*r*Math.cos(degrees*rad);
  const arc=`A${r} ${r} 0 0 ${index===1?1:0} ${x} ${y}`;
  const dimmed=focus!==-1&&focus!==index;
  return `<g data-angle="${index}">`+
    path(`M300 200V${200+dy*r}${arc}Z`,'none',0,color+(dimmed?'0b':focus===index?'60':'32'))+
    path(`M300 ${200+dy*r}${arc}`,color+(dimmed?'66':''),focus===index?6:4)+'</g>';
}
function ray(degrees,h,v,c,incoming=false){
  const u=Math.sin(degrees*rad)*h,w=Math.cos(degrees*rad)*v;
  const reach=Math.min(267/Math.abs(u),155/Math.abs(w));
  const beam=line(300,200,300+reach*u,200+reach*w,c,4);
  const tip=incoming?reach*.7:reach*.87;
  const tail=tip+(incoming?16:-16);
  return beam+arrow(300+tail*u,200+tail*w,300+tip*u,200+tip*w,c,4);
}
start(`<h3>角度の基準は法線</h3>
<p>光が当たる点で、水面に垂直に引いた線が<b>法線</b>だよ。上の角度を押すと、測るところの色が濃くなる。もう一度押すと全部を比べられるよ。</p>
<p>入ってくる光と法線の間が<b>入射角</b>。はね返る光と法線の間が<b>反射角</b>。反対側へ進んだ光と法線の間が<b>屈折角</b>。入射角と反射角はいつも等しいよ。</p>
<h3>空気と水を入れ替えよう</h3>
<p>斜めに空気から水に進むと光は法線に近づく。水から空気に出るときは法線から遠ざかるよ。水から空気に向かう入射角が約49°以上になると、水の中にすべてはね返る。これが<b>全反射</b>だよ。</p>
<p>線の太さは光の強さを表していないよ。</p>`,({side,angle,focus})=>{
  const s=Math.sin(angle*rad)*(side?1.33:1/1.33),out=s>1?null:Math.asin(s)/rad;
  model={out};
  const values=[angle,angle,out],colors=[gold,pink,mint];
  let picture=box(0,side?0:200,600,200,'#174e7a77',0)+line(0,200,600,200,blue,3);
  for(const [i,button] of keys.entries()){
    button.setAttribute('aria-pressed',focus===i);
    button.lastElementChild.textContent=values[i]===null?'なし':round(values[i])+'°';
    picture+=angleMark(i,values[i],colors[i],focus);
  }
  picture+=line(300,43,300,372,white,2.4,dash)+txt(300,21,'法線',white,22);
  picture+=txt(54,26,side?'水':'空気',dim,21)+txt(54,372,side?'空気':'水',dim,21);
  if(angle===0){
    // Opposite rays coincide. Put the two arrowheads at distinct heights.
    picture+=line(300,45,300,200,gold,6)+line(300,45,300,200,pink,3,dash);
    picture+=arrow(300,93,300,116,gold,5)+arrow(300,166,300,143,pink,5);
  }else picture+=ray(angle,-1,-1,gold,true)+ray(angle,1,-1,pink);
  if(out!==null)picture+=ray(out,1,1,mint);
  else picture+=txt(441,302,'全反射',white,26)+txt(441,342,'空気中に出ない',dim,20);
  const reach=Math.min(250/Math.sin(angle*rad),139/Math.cos(angle*rad));
  picture+=dot(300,200,6,white)+grip(300-reach*Math.sin(angle*rad),200-reach*Math.cos(angle*rad),'angle',
    (x,y)=>params.angle=clamp(Math.round(Math.atan2(300-x,200-y)/rad),0,89),gold);
  const summary=angle===0?'法線に重なると 0°':out===null?'全反射 ・ 屈折光なし':focus===-1?'法線から測ろう。上の角度をタップ':
    ['入ってくる光と法線の間','はね返る光と法線の間','通り抜けた光と法線の間'][focus];
  const rows=[['入射角',angle+'°'],['反射角',angle+'°'],['屈折角',out===null?'なし':round(out)+'°']];
  cv.setAttribute('aria-description',rows.map(row=>row.join(' ')).join('。'));
  const record='入射角 '+rows[0][1]+' ・ '+(out===null?'全反射':'屈折角 '+rows[2][1]);
  return {picture,summary,record,rows,note:angle===0?'まっすぐ入ると曲がらずに進むよ。反射光は入射光と同じ道を戻るよ。':out===null?'入射角を小さくして、屈折光が現れるところを探そう。':side?'水から空気に出ると、屈折角は入射角より大きいね。':'空気から水に入ると、屈折角は入射角より小さいね。'};
});

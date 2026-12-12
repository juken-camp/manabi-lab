const stops=[
  ['右心房',221,238,'全身から戻った血液を受け取る。'],
  ['右心室',221,164,'肺に向けて血液を送り出す。'],
  ['肺動脈',113,104,'酸素の少ない血液を肺まで運ぶ。'],
  ['肺の毛細血管',300,54,'二酸化炭素を渡し、酸素を受け取る。'],
  ['肺静脈',487,104,'酸素の多い血液が心臓へ戻る。'],
  ['左心房',379,164,'肺から戻った血液を受け取る。'],
  ['左心室',379,238,'全身に血液を送り出す。'],
  ['大動脈',487,294,'酸素の多い血液を全身へ運ぶ。'],
  ['全身の毛細血管',300,348,'細胞に酸素を渡し、二酸化炭素を受け取る。'],
  ['大静脈',113,294,'酸素の少ない血液を心臓まで運ぶ。']
];
params.index=0;

const advance=()=>{params.index=(params.index+1)%10};
action('次の場所へ →',()=>{advance()});
action('← 1つ前へ',()=>params.index=(params.index+9)%10);
play('▶ 自動で進む',()=>{advance();return params.index!==0},1200);
start('<h3>心臓を2回通る</h3><p>右心室から肺を通り左心房へ戻るのが肺循環。左心室から全身を通り右心房へ戻るのが体循環。</p><p>心臓から出るのが動脈、心臓に戻るのが静脈。血液中の酸素の多さと区別しよう。</p><p>経路を示す模式図で、位置や時間は実際と異なる。両方の循環は同時に進む。青は酸素が少ないことを表す記号で、実際の血液は暗い赤色。</p>',({index:i})=>{
  const [name,x,y,note]=stops[i];
  const rich=j=>j>=3&&j<8;
  model={rich:rich(i)};
  let picture=box(151,113,298,174,'#1f1e35',32,'#583549')+txt(300,200,'心臓',dim,16);
  for(let j=0;j<10;j++){
    const [,a,b]=stops[j],[,u,v]=stops[(j+1)%10],dx=u-a,dy=v-b,c=rich(j)?pink:blue;
    picture+=line(a,b,u,v,c,6)+arrow(a+dx*.45,b+dy*.45,a+dx*.59,b+dy*.59,c,4);
  }
  stops.forEach(([label,a,b],j)=>{
    const w=label.length>4?164:102;
    picture+=box(a-w/2,b-22,w,44,i===j?'#384534':'#102139',15,i===j?gold:grey)+txt(a,b,label,i===j?gold:white,17);
  });
  picture+=dot(x,y-25,12,gold)+dot(x,y-25,8,'#c6344d')+dot(x,y-25,4,'#842443');
  picture+=txt(76,197,'酸素 少',blue)+txt(524,197,'酸素 多',pink);
  return {picture,summary:name,rows:[['今いる場所',name],['次の場所',stops[(i+1)%10][0]],['ここを出る血液',rich(i)?'酸素が多い':'酸素が少ない']],note};
});

const stops=[
  ['右心房',225,151,'大静脈から、全身をめぐった血液を受け取る。'],
  ['右心室',225,247,'肺動脈に向けて血液を送り出す。'],
  ['肺動脈',68,116,'酸素の少ない血液を心臓から肺まで運ぶ。'],
  ['肺の毛細血管',300,36,'肺胞に二酸化炭素を渡し、酸素を受け取る。'],
  ['肺静脈',532,116,'酸素の多い血液が肺から心臓へ戻る。'],
  ['左心房',375,151,'肺静脈から、肺を通った血液を受け取る。'],
  ['左心室',375,247,'大動脈に向けて血液を送り出す。'],
  ['大動脈',532,300,'酸素の多い血液を心臓から全身へ運ぶ。'],
  ['全身の毛細血管',300,364,'細胞に酸素を渡し、二酸化炭素を受け取る。'],
  ['大静脈',115,300,'酸素の少ない血液を全身から心臓まで運ぶ。']
];
params.index=0;
const advance=()=>{params.index=(params.index+1)%stops.length};
action('次の場所へ →',advance);
action('← 1つ前へ',()=>params.index=(params.index+9)%10);
play('▶ 自動で進む',()=>{advance();return params.index!==0},1600);
cv.addEventListener('click',e=>{
  const target=e.target.closest('[data-stop]');
  if(!target)return;
  stop();params.index=+target.dataset.stop;refresh();
});

start('<h3>心臓を2回通る</h3><p>右心室から肺を通り左心房へ戻るのが肺循環。左心室から全身を通り右心房へ戻るのが体循環。</p><p>心臓から出るのが動脈、心臓に戻るのが静脈。酸素の多さと区別しよう。</p><p>体を正面から見た向きの経路図。血管が交差するところで血液は混ざらない。位置や時間は実際と異なり、両方の循環は同時に進む。青は酸素が少ないことを表す記号で、実際の血液は暗い赤色。</p>',({index:i})=>{
  const [name,,,note]=stops[i];
  const rich=j=>j>=3&&j<8;
  model={rich:rich(i)};
  const ink='#081326';
  let picture=box(154,106,292,185,'#1d192d',28,'#613b53')+txt(300,199,'心臓',white,20);
  // Pulmonary artery crosses in front of the vena cava without a junction.
  picture+=path('M300 364H137Q115 364 115 342V173Q115 151 137 151H225V247',blue,6);
  picture+=path('M225 247H90Q68 247 68 225V58Q68 36 90 36H300',ink,17);
  picture+=path('M225 247H90Q68 247 68 225V58Q68 36 90 36H300',blue,6);
  picture+=path('M300 36H510Q532 36 532 58V129Q532 151 510 151H375V247H510Q532 247 532 269V342Q532 364 510 364H300',pink,6);
  for(const [j,x,y,dx,dy] of [[0,225,199,0,1],[1,68,191,0,-1],[2,157,36,1,0],
    [3,443,36,1,0],[4,473,151,-1,0],[5,375,199,0,1],[6,473,247,1,0],
    [7,444,364,-1,0],[8,157,364,-1,0],[9,115,194,0,-1]]){
    const c=rich(j)?'#ffd0cc':'#bce8ff';
    picture+=arrow(x-9*dx,y-9*dy,x+9*dx,y+9*dy,c,5);
  }
  picture+=txt(208,81,'酸素が少ない',blue,19)+txt(392,81,'酸素が多い',pink,19);
  stops.forEach(([label,x,y],j)=>{
    const w=label.length>4?188:106,active=i===j;
    const c=active?gold:rich(j)?pink:blue;
    picture+=`<g data-stop="${j}" style="cursor:pointer">`+
      box(x-w/2,y-24,w,48,active?'#473326':rich(j)?'#371f31':'#102844',14,c)+
      txt(x,y,label,active?gold:white,20);
    if(active)picture+=dot(x-w/2+4,y-20,11,'#e94e62',gold)+dot(x-w/2+4,y-20,5,'#91233d');
    picture+='</g>';
  });
  const next=stops[(i+1)%10][0];
  return {picture,summary:name+' → '+next,rows:[['今いる場所',name],['次の場所',next],['ここを出る血液',rich(i)?'酸素が多い':'酸素が少ない']],note};
});

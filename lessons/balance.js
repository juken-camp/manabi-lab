const examples = [[2,4,3],[3,6,2],[4,8,1],[2,2,5]];
Object.assign(params,{problem:0,removed:0,divided:false});
const steps = [];
function remember() {
  steps.push({removed:params.removed,divided:params.divided});
}
const take = action('両辺から 1 を引く',() => {remember(); params.removed++});
const all = action('両辺から定数を引く',() => {
  remember();
  params.removed = examples[params.problem][1];
});
const divide = action('両辺を割る',() => {remember(); params.divided=true});
const next = action('別の問題',() => {
  steps.length=0;
  params.problem=(params.problem+1)%examples.length;
  params.removed=0;
  params.divided=false;
});
const undo = action('1つ戻す',() => Object.assign(params,steps.pop()));
const shortcuts = document.createElement('div');
shortcuts.className='quick-actions';
controls.append(shortcuts);
shortcuts.append(undo,next);

function weight(x,y,label) {
  const color=label==='x'?mint:gold;
  return box(x-13,y-12,26,25,color,5)+line(x-9,y-9,x+9,y-9,'#ffffff75',2)+
    txt(x,y,label,'#081329',19);
}

// While subtracting, keep every remaining block in the same position.
// Once the constant is gone, form the same number of groups on both pans.
function blocks(center,count,unknowns,start=0) {
  return times(count,i=>{
    const index=start+i;
    const x=center+(index%6-2.5)*32;
    const y=276-29*Math.floor(index/6);
    return weight(x,y,index<unknowns?'x':'1');
  });
}
function groups(center,number,height,label) {
  return times(number,i=>{
    const x=center+(i-(number-1)/2)*47;
    return box(x-20,284-height*29,40,height*29+9,'#19334b',7,'#4f7398')+
      times(height,j=>weight(x,273-29*j,label));
  });
}
let previous;
start('<h3>等しいまま変形する</h3><p>両辺に同じ数を足しても、両辺から同じ数を引いても、左右のつり合いは保たれる。</p><p>左辺の「1」がなくなったら、両辺を同じ数の組に分けてみよう。1組ずつ比べると、x の重さがわかるよ。0で割ることはできない。</p>',({problem,removed,divided})=>{
  const [a,b,x]=examples[problem], left=divided?1:a, extra=b-removed, right=left*x+extra;
  model={left,right,extra,x};
  take.disabled=all.disabled=!extra;
  divide.disabled=!!extra||divided;
  divide.textContent='両辺を '+a+' で割る';
  undo.disabled=!steps.length;
  const eq=(left===1?'':left)+'x'+(extra?' ＋ '+extra:'')+' ＝ '+right;
  let picture=txt(300,30,eq,mint,31);
  picture+=path('M300 123L273 329H327Z','#5a789f',2,'#203956')+
    box(251,322,98,13,'#4d6786',6)+line(41,120,559,120,'#adc6e2',8)+
    dot(300,120,17,'#15263e','#9fb8d5')+dot(300,120,9,gold);
  const operation=divided?' ÷ '+a:removed?' − '+removed:'';
  for(const [cx,label] of [[145,'左辺'],[455,'右辺']]){
    picture+=txt(cx,82,label+operation,operation?gold:dim,21);
    for (const x of [cx-110,cx+110]) {
      picture+=line(x,120,x,298,'#7997bb',3)+dot(x,120,5,'#122640',dim);
    }
    picture+=path('M'+(cx-122)+' 293h244l-16 16h-212Z','#93afcf',2,'#426083')+
      line(cx-122,293,cx+122,293,'#e1edff',4);
  }
  if (extra) {
    picture+=blocks(145,a+extra,a);
    picture+=blocks(455,right,0);
    if (previous?.problem===problem && previous.extra>extra) {
      // These weights are already subtracted. Hide them in still images.
      picture+='<g class="removed-weights" opacity="0" aria-hidden="true">';
      for(const [cx,n] of [[145,a+extra],[455,right]]){
        picture+=blocks(cx,previous.extra-extra,0,n);
      }
      picture+='</g>';
    }
  } else {
    picture+=groups(145,left,1,'x')+groups(455,left,x,'1');
  }
  previous={problem,extra};
  const note=divided?'x に '+x+' を入れて確かめよう。'+a+' × '+x+' ＋ '+b+' ＝ '+(a*x+b):
    extra?'左辺に「1」があと '+extra+' 個。右辺からも同じ数を取り除こう。':
      '左右をそれぞれ '+a+' 組に分けたよ。1組の重さを比べよう。';
  const caption=divided?'x の重さは「1」'+x+' 個分':!extra?'左右を '+a+' 組ずつに分ける':
    removed?'両辺から '+removed+' を引いた':'左右は同じ重さ';
  picture+=txt(300,369,caption,white,21);
  return {picture,summary:eq,rows:[['はじめの式',a+'x ＋ '+b+' ＝ '+(a*x+b)],['両辺から引いた数',removed],['いまの式',eq]],note};
});
controls.querySelector('.reset').addEventListener('click',()=>{
  steps.length=0;
  undo.disabled=true;
});

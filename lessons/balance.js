const examples=[[2,4,3],[3,6,2],[4,8,1],[2,2,5]];
params.problem=0;params.removed=0;params.divided=false;
const take=action('両辺から 1 を引く',()=>params.removed++);
const all=action('両辺から定数を引く',()=>params.removed=examples[params.problem][1]);
const divide=action('両辺を割る',()=>params.divided=true);
action('別の問題',()=>{params.problem=(params.problem+1)%examples.length;params.removed=0;params.divided=false});
start('<h3>等しいまま変形する</h3><p>両辺に同じ数を足しても、両辺から同じ数を引いても、左右のつり合いは保たれる。</p><p>最後に両辺を同じ数で割り、xを1個にしよう。0で割ることはできない。</p>',({problem,removed,divided})=>{
  const [a,b,x]=examples[problem],left=divided?1:a,extra=b-removed,right=left*x+extra;
  model={left,right,extra,x};
  take.disabled=all.disabled=!extra;divide.disabled=!!extra||divided;
  divide.textContent='両辺を '+a+' で割る';
  const eq=(left===1?'':left)+'x'+(extra?' ＋ '+extra:'')+' ＝ '+right;
  let picture=txt(300,46,eq,mint,30)+path('M300 135L245 351H355Z',grey,4,'#1a304b')+line(55,145,545,145,white,6)+dot(300,145,13,gold);
  const operation=divided?'÷ '+a:removed?'− '+removed:'';
  for(const cx of [152,448]){
    if(operation)picture+=txt(cx,100,operation,gold,25);
    picture+=line(cx-107,145,cx-107,288,dim)+line(cx+107,145,cx+107,288,dim)+box(cx-116,287,232,12,dim);
  }
  picture+=txt(300,374,divided?'両辺を '+a+' で割った':removed?'両辺から '+removed+' を引いた':'左右は同じ重さ',white,20);
  const cube=(cx,i,label,c)=>{const x=cx-81+i%6*32,y=267-34*Math.floor(i/6);return box(x-14,y-14,29,29,c,5)+txt(x,y,label,'#081329')};
  picture+=times(left,i=>cube(152,i,'x',mint))+times(extra,i=>cube(152,i+left,1,gold))+times(right,i=>cube(448,i,1,gold));
  return {picture,summary:eq,rows:[['はじめの式',a+'x ＋ '+b+' ＝ '+(a*x+b)],['両辺から引いた数',removed],['いまの式',eq]],note:divided?'xに'+x+'を入れて確かめよう。'+a+' × '+x+' ＋ '+b+' ＝ '+(a*x+b):extra?'左のおもり「1」をなくそう。':'両辺をxの個数で割ろう。'};
});

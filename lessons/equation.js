segment('reaction','何をつくる？',['水','アンモニア','二酸化炭素']);
for(const id of ['first','second','product'])slider(id,'分子の数',1,4,1,1,' 個');
action('すべて1個にする',()=>{params.first=params.second=params.product=1});
const recipes=[
  [['H₂','O₂','H₂O'],['HH','OO','OHH'],[2,1,2]],
  [['N₂','H₂','NH₃'],['NN','HH','NHHH'],[1,3,2]],
  [['CO','O₂','CO₂'],['CO','OO','OCO'],[2,1,2]]
];
const colors={H:white,O:pink,N:blue,C:'#ad9bdd'};
function molecule(x,y,str){
  const points=str.length===2?[[-12,0],[12,0]]:str==='OCO'?[[-24,0],[0,0],[24,0]]:str==='OHH'?[[0,-8],[-18,9],[18,9]]:[[0,-12],[-21,3],[21,3],[0,14]];
  return points.map(([u,v],i)=>orb(x+u,y+v,13,colors[str[i]])+txt(x+u,y+v,str[i],'#09152b',18)).join('');
}
start('<h3>数字を置く場所が大切</h3><p>式の前の数字は分子の数。数字の1は書かない。右下の小さい数字は1つの分子に含まれる原子の数。</p><p>反応の前後で原子の種類と数は変わらない。分子の組み合わせが変わる。すべてそろったら、いちばん小さい整数の比で表そう。</p><p>図は原子の数を数えるための模型。分子の立体構造や反応条件は省略している。</p>',({reaction,first,second,product})=>{
  const [names,strings,solution]=recipes[reaction],counts=[first,second,product],centers=[96,288,504];
  const labels=names.map((n,i)=>(counts[i]===1?'':counts[i])+n);
  const elements=[...new Set(strings.join(''))];
  const totals=elements.map(el=>strings.map((s,i)=>[...s].filter(e=>e===el).length*counts[i]));
  const balanced=totals.every(([a,b,c])=>a+b===c),minimal=solution.every((v,i)=>v===counts[i]);
  model={balanced,minimal,totals};
  let picture=orbLighting+txt(192,33,'＋',white,26)+txt(396,33,'→',white,27);
  centers.forEach((x,i)=>{
    controls.querySelectorAll('.sl label')[i].textContent=names[i]+' の分子';
    picture+=txt(x,33,labels[i],i===2?mint:blue,27)+box(x-81,63,162,128,'#13263c',14,grey);
    picture+=times(counts[i],j=>molecule(x+(counts[i]===1?0:j%2*74-37),counts[i]<=2?127:98+Math.floor(j/2)*58,strings[i]));
  });
  picture+=txt(162,221,'反応前',dim)+txt(438,221,'反応後',dim);
  totals.forEach(([a,b,c],i)=>{
    const col=colors[elements[i]],y=259+47*i;
    picture+=txt(49,y,elements[i],col,24)+txt(300,y,a+b===c?'＝':'≠',a+b===c?mint:gold,26);
    for(const [x,n] of [[84,a+b],[361,c]])picture+=times(n,j=>dot(x+j*13,y,5.7,col))+txt(x+174,y,n,white,23);
  });
  const msg=minimal?'完成！ 原子が全部そろった':balanced?'そろった！ もっと小さい整数の比にしよう':'数が違う原子を探そう';
  picture+=txt(300,366,msg,balanced?mint:gold,22);
  const record=labels[0]+' ＋ '+labels[1]+' → '+labels[2]+' ・ '+(balanced?'一致':'未完成');
  return {picture,record,summary:balanced?'左右が一致':'係数を調整',rows:totals.map(([a,b,c],i)=>[elements[i]+' 原子（前 → 後）',a+b+' → '+c]),note:minimal?labels[0]+' ＋ '+labels[1]+' → '+labels[2]:balanced?msg:'分子の数を変えると、その中の原子も一緒に増えるよ。'};
});

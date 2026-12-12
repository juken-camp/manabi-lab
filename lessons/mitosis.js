segment('pairs','もとの染色体の数',['2 本','4 本','6 本'],1);
slider('phase','分裂のステップ',0,4,1,1);
play('▶ 分裂を進める',()=>{params.phase=(params.phase+1)%5;return params.phase!==4},1450);
action('1段階進む →',()=>params.phase=(params.phase+1)%5);
segment('cycles','すべての細胞が分裂する回数',['1 回','2 回','3 回','4 回']);
const stages=['複製前','DNAを複製した後','中央に並ぶ','両側へ分かれる','分裂が完了'];
start('<h3>コピーして、両側へ</h3><p>体細胞分裂の前にDNAを複製する。X形の2本の腕の組は、同じDNAをもつ姉妹染色分体。分かれるまでは1本の染色体と数える。</p><p>分かれた後は両側に同じ本数が届く。分裂後の細胞がさらに分裂すると、細胞の数は2倍ずつ増える。</p><p>動物の体細胞の模式図。見やすくするため染色体を常に棒やX形で表し、色で追えるようにした。実際には分裂前後のDNAはほどけている。</p>',({pairs,phase:i,cycles})=>{
  const n=(pairs+1)*2,split=i>=3,duplicated=i===1||i===2,cells=2**(cycles+1);
  model={n,cells,dna:i===0?n:2*n,perSide:split?n:0};
  const membrane=(x,rx)=>`<ellipse cx="${x}" cy="185" rx="${rx}" ry="111" fill="#16395288" stroke="${blue}" stroke-width="3"/>`;
  let picture=txt(300,32,(i+1)+' / 5　'+stages[i],mint,24);
  picture+=i===4?membrane(158,127)+membrane(442,127):membrane(300,255);
  const colors=[pink,blue,mint,gold,'#c7a4ff','#f3a6db'];
  const rod=(x,y,j)=>{
    const l=12-2*Math.floor(j/2),c=colors[j];
    return line(x-6,y-l,x+6,y+l,c,6)+(duplicated?line(x+6,y-l,x-6,y+l,c,6):'')+dot(x,y,3,white);
  };
  if(i===2||i===3){
    for(const x of [83,517]){
      picture+=dot(x,185,7,gold);
      picture+=times(n,j=>line(x,185,i===2?300:x<300?195:405,185+(j-(n-1)/2)*32,dim+'88',1.5));
    }
  }
  for(let j=0;j<n;j++){
    const y=185+(j-(n-1)/2)*32;
    if(i<2)picture+=rod(300+(j%2?56:-56),185+(Math.floor(j/2)-pairs/2)*56,j);
    else if(i===2)picture+=rod(300,y,j);
    else if(i===3)picture+=rod(195,y,j)+rod(405,y,j);
    else for(const x of [158,442])picture+=rod(x+(j%2?32:-32),185+(Math.floor(j/2)-pairs/2)*52,j);
  }
  picture+=txt(300,319,split?'左に '+n+' 本　｜　右に '+n+' 本':duplicated?'X形も 1つで 1本 → '+n+' 本':'染色体 '+n+' 本',white,21);
  picture+=txt(30,368,(cycles+1)+'回後',dim,18,'start')+times(cells,j=>dot(134+j*22,368,9,'#17435b',mint))+txt(552,368,cells+'個',mint,21);
  return {picture,summary:stages[i],rows:[['分裂前',n+' 本'],['図全体のDNA分子',model.dna+' 個'],['分裂後の各細胞',n+' 本'],[(cycles+1)+'回後の細胞',cells+' 個']],note:['棒1本が1本の染色体。','DNAの量は2倍。染色体の本数はまだ同じ。','中央のXに注目。両側から引かれるよ。','コピーが分かれた！ 左右の色を比べよう。','2個の細胞ができた。どちらも最初と同じ本数だよ。'][i]};
});

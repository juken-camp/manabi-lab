const genes=['AA','Aa','aa'];
segment('first','親① の遺伝子',['AA','Aa','aa'],1);
segment('second','親② の遺伝子',['AA','Aa','aa'],1);
let sample=null;
params.clearSample=true;
action('子を100個、予想と比べる',()=>{
  params.clearSample=false;
  sample={key:params.first*3+params.second,round:0};
  for(let i=0;i<100;i++)sample.round+=Number(Math.random()<model.prob);
});
start('<h3>1つずつ受け継ぐ</h3><p>エンドウの種子の形に注目。Aは丸、aはしわに関係する。Aaでも丸になるので、丸は顕性形質、しわは潜性形質。</p><p>生殖細胞には対のうち一方だけが入る。表の縦と横から1つずつ組み合わせてみよう。</p><p>1遺伝子の完全顕性を仮定。表の4マスは同じ確率。顕性と潜性は、優劣や多さを表さない。</p>',({first,second})=>{
  let picture=txt(332,26,'親① '+genes[first]+' から1つ',mint,20)+txt(72,202,'親②',gold)+txt(72,229,genes[second],gold,21)+txt(72,256,'から1つ',gold);
  let count=0;
  for(let i=0;i<2;i++){
    picture+=txt(240+184*i,67,genes[first][i],mint,25)+txt(150,144+124*i,genes[second][i],gold,25);
    for(let j=0;j<2;j++){
      const inherited=[[genes[first][i],mint],[genes[second][j],gold]];
      if(inherited[0][0]==='a'&&inherited[1][0]==='A')inherited.reverse();
      const combo=inherited[0][0]+inherited[1][0];
      const x=240+184*i,y=144+124*j,isRound=combo!=='aa';
      if(isRound)count++;
      picture+=box(x-82,y-55,164,110,'#102640',12,grey);
      picture+=isRound?dot(x-34,y,26,'#bfe77a','#dff5ae'):path('M0 -24 Q11 -30 16 -15 Q32 -8 22 6 Q24 24 5 20 Q-13 31 -18 12 Q-34 0 -18 -11 Q-16 -28 0 -24Z',gold,2,'#bb8239',`transform="translate(${x-34} ${y})"`);
      picture+=dot(x-41,y-9,6,'#ffffff77')+inherited.map(([letter,color],k)=>txt(x+21+22*k,y-13,letter,color,24)).join('')+txt(x+32,y+18,isRound?'丸':'しわ',isRound?mint:gold);
    }
  }
  model={prob:count/4};
  if(sample?.key!==first*3+second||params.clearSample)sample=null;
  picture+=txt(300,362,sample?'今回の100個　丸 '+sample.round+' 個 ・ しわ '+(100-sample.round)+' 個':'確率　丸 '+count*25+' % ・ しわ '+(4-count)*25+' %',mint,22);
  return {picture,summary:'丸 '+count*25+' %',rows:[['親の組み合わせ',genes[first]+' × '+genes[second]],['丸の確率',count*25+' %'],['しわの確率',(4-count)*25+' %']],note:'100個の結果は毎回変わることがある。くり返し試して確率と比べよう。'};
});
document.querySelector('.controls .cbtn:last-child').addEventListener('click',()=>{sample=null;refresh()});

const genes=['AA','Aa','aa'];
segment('first','親① の遺伝子',['AA','Aa','aa'],1);
segment('second','親② の遺伝子',['AA','Aa','aa'],1);
let sample=null;
params.cell=-1;
function chooseSeed(event) {
  const selected=event.target.closest('[data-seed]');
  if(!selected)return;
  const key=Number(selected.dataset.seed);
  const keyboard=event.type==='keydown';
  if(keyboard) {
    if(!['Enter',' '].includes(event.key)||event.repeat)return;
    event.preventDefault();
  }
  params.cell=params.cell===key?-1:key;
  refresh();
  if(keyboard)cv.querySelector('[data-seed="'+key+'"]').focus({preventScroll:true});
}
cv.addEventListener('click',chooseSeed);
cv.addEventListener('keydown',chooseSeed);
params.clearSample=true;
action('子を100個、予想と比べる',()=>{
  params.clearSample=false;
  sample={key:params.first*3+params.second,round:0};
  for(let i=0;i<100;i++)sample.round+=Number(Math.random()<model.prob);
});
start('<h3>1つずつ受け継ぐ</h3><p>エンドウの種子の形に注目。Aは丸、aはしわに関係する。Aaでも丸になるので、丸は顕性形質、しわは潜性形質。</p><p>生殖細胞には対のうち一方だけが入る。表の縦と横から1つずつ組み合わせてみよう。</p><p>1遺伝子の完全顕性を仮定。表の4マスは同じ確率。顕性と潜性は、優劣や多さを表さない。</p>',({first,second,cell})=>{
  // Keep the headings centred on the same rows and columns as the seeds.
  const col=i=>252+184*i,row=j=>144+124*j;
  const midX=(col(0)+col(1))/2,midY=(row(0)+row(1))/2;
  const left=col(0)-82,top=row(0)-55;
  let picture=`<defs>
    <radialGradient id="pea" fx=".26" fy=".21" r=".54">
      <stop stop-color="#f5ffbf"/><stop offset=".38" stop-color="#cce67a"/>
      <stop offset=".77" stop-color="#91b744"/><stop offset="1" stop-color="#496b27"/>
    </radialGradient>
  </defs>`+txt(midX,23,'親① '+genes[first]+' から1つ',mint,20)+
    txt(68,midY-29,'親②',gold,20)+txt(68,midY,genes[second],gold,22)+txt(68,midY+29,'から1つ',gold,19);
  let count=0,trace='';
  picture+='<g id="geneHeaders">';
  for(let i=0;i<2;i++){
    if (cell>=0 && i===cell%2) picture+=dot(col(i),top-28,20,'#194847',mint);
    if (cell>=0 && i===Math.floor(cell/2)) picture+=dot(left-30,row(i),20,'#483824',gold);
    picture+=txt(col(i),top-28,genes[first][i],mint,26)+txt(left-30,row(i),genes[second][i],gold,26);
  }
  picture+='</g>';
  for(let j=0;j<2;j++){
    for(let i=0;i<2;i++){
      const inherited=[[genes[first][i],mint],[genes[second][j],gold]];
      if(inherited[0][0]==='a'&&inherited[1][0]==='A')inherited.reverse();
      const combo=inherited[0][0]+inherited[1][0];
      const x=col(i),y=row(j),isRound=combo!=='aa';
      if(isRound)count++;
      const key=j*2+i, chosen=key===cell;
      const trait=isRound?'丸':'しわ';
      const parents='親① '+genes[first][i]+' ＋ 親② '+genes[second][j];
      if(chosen)trace=parents+' → '+combo+'（'+trait+'）';
      picture+='<g data-seed="'+key+'" tabindex="0" role="button" aria-pressed="'+chosen+
        '" aria-label="'+combo+trait+'、'+parents+'">';
      picture+=box(x-82,y-55,164,110,chosen?'#183e46':'#102640',12,chosen?mint:grey);
      if(chosen)picture+=box(x-78,y-51,156,102,'none',9,mint+'77');
      // Colour is held constant: only the seed's shape is inherited here.
      picture+=`<g transform="translate(${x-34} ${y})">
        <ellipse cy="26" rx="23" ry="5" fill="#031021" opacity=".65"/>
        ${isRound?dot(0,0,28,'url(#pea)','#c9eb8699'):`
          <path d="M-8-24Q3-34 13-22L17-15Q32-10 24 3Q31 16 14 20Q7 31-5 24Q-17 27-19 14Q-32 9-24-4Q-26-20-8-24Z" fill="url(#pea)" stroke="#c6da78" stroke-width="1.5"/>
          <path d="M-23-3Q-12-12-6 1T13 3L23-4M-8-23Q3-18 2-8T15-13M-16 16Q-8 7-3 15T13 20" stroke="#415e21" stroke-opacity=".75" stroke-width="4" fill="none"/>
          <path d="M-21-7Q-12-16-5-4T15-3M-12 12Q-7 7-1 13" stroke="#e5f891" stroke-width="2" fill="none"/>`}
        <path d="M-21-4Q-18-13-10-17" stroke="#ffffdf" stroke-width="3" stroke-linecap="round" opacity=".48" fill="none"/>
      </g>`;
      picture+=inherited.map(([letter,color],k)=>txt(x+21+22*k,y-13,letter,color,24)).join('')+txt(x+32,y+18,trait,isRound?mint:gold)+'</g>';
    }
  }
  model={prob:count/4};
  if(sample?.key!==first*3+second||params.clearSample)sample=null;
  picture+=txt(300,362,sample?'今回の100個　丸 '+sample.round+' 個 ・ しわ '+(100-sample.round)+' 個':'確率　丸 '+count*25+' % ・ しわ '+(4-count)*25+' %',mint,22);
  const rows=[['親の組み合わせ',genes[first]+' × '+genes[second]],['丸の確率',count*25+' %'],['しわの確率',(4-count)*25+' %']];
  if(sample)rows.push(['今回の100個','丸 '+sample.round+' 個 ・ しわ '+(100-sample.round)+' 個']);
  const summary=trace||'丸は4マス中'+count+'マス → '+count*25+' %';
  const note=trace?'選んだマスは '+trace+'。同じ文字の組み合わせでも、どちらの親から受け継いだかを比べよう。':
    sample?'100個の結果は毎回変わることがある。くり返し試して確率と比べよう。':
    '表のマスを選んで、どちらの親からどの遺伝子を受け継いだか見てみよう。';
  return {picture,summary,rows,note};
});

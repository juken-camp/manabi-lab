slider('acid','塩酸',5,30,5,20,' mL');
slider('base','水酸化ナトリウム水溶液',0,40,5,10,' mL');
action('アルカリを 5 mL 加える',()=>params.base=Math.min(40,params.base+5));
action('中性にする',()=>params.base=params.acid);
start('<h3>消えるのはどのイオン？</h3><p>H⁺ ＋ OH⁻ → H₂O</p><p>水素イオンと水酸化物イオンは同じ個数ずつ反応する。酸性やアルカリ性のままでも中和は起きるよ。</p><p>両液はともに0.1 mol/L、約25℃。粒1個は0.5 mmol分を表す。水の電離は省略。液色はBTB溶液を入れたときの目安。</p>',({acid,base})=>{
  const h=Math.max(0,acid-base)/5,oh=Math.max(0,base-acid)/5,n=Math.min(acid,base)/5;
  const color=h?gold:oh?blue:mint,type=h?'酸性':oh?'アルカリ性':'中性';
  model={h,oh,n};
  let picture=txt(300,34,type+'　'+(h?'H⁺ が余る':oh?'OH⁻ が余る':'過不足なし'),color,24);
  // Make room for all excess ions, including the most dilute acid with extra base.
  const y=303-(acid+base)*3;
  picture+=box(52,y,300,330-y,color+'26',8)+line(54,y,350,y,color,3)+path('M42 60L52 77V310Q52 330 72 330H332Q352 330 352 310V77L362 60',dim,4);
  let j=0;
  for(const [symbol,count,c] of [['H⁺',h,gold],['OH⁻',oh,blue],['Na⁺',base/5,pink],['Cl⁻',acid/5,mint]]){
    for(let k=0;k<count;k++,j++){
      const x=87+(j%5)*57,py=309-Math.floor(j/5)*39;
      picture+=dot(x,py,18,'#0d192a',c)+txt(x,py,symbol,c,15);
    }
  }
  picture+=txt(472,96,'できた水',dim)+txt(472,132,'H₂O × '+n,white,24);
  picture+=times(n,i=>{const x=431+79*(i%2),y=183+53*Math.floor(i/2);return dot(x,y,15,pink)+dot(x-14,y+12,9,white)+dot(x+14,y+12,9,white)});
  picture+=txt(300,368,'H⁺  ＋  OH⁻   →   H₂O',mint,22);
  actions[0].disabled=base>=40;
  return {picture,summary:type,rows:[['液性',type],['H⁺',h+' 個分'],['OH⁻',oh+' 個分'],['Na⁺',base/5+' 個分'],['Cl⁻',acid/5+' 個分'],['できた水',n+' 個分']],note:'同じ体積に同じ個数のイオンを含む設定。中性でも電気は流れる。'};
});

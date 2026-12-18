slider('acid','塩酸',5,30,5,20,' mL');
slider('base','水酸化ナトリウム水溶液',0,40,5,10,' mL');
action('アルカリを 5 mL 加える',()=>params.base=Math.min(40,params.base+5));
action('中性にする',()=>params.base=params.acid);
start('<h3>消えるのはどのイオン？</h3><p>H⁺ ＋ OH⁻ → H₂O</p><p>水素イオンと水酸化物イオンは同じ個数ずつ反応する。酸性やアルカリ性のままでも中和は起きるよ。</p><p>両液はともに0.1 mol/L、約25℃。粒1個は0.5 mmol分を表す。水の電離は省略。液色はBTB溶液を入れたときの目安。</p>',({acid,base})=>{
  const h=Math.max(0,acid-base)/5,oh=Math.max(0,base-acid)/5,n=Math.min(acid,base)/5;
  const color=h?gold:oh?blue:mint,type=h?'酸性':oh?'アルカリ性':'中性';
  model={h,oh,n};
  // Each row consumes one unit from each solution. Unpaired ions remain.
  let picture=txt(143,30,'混ぜる前のイオン',white,23)+txt(445,30,'混ぜた後',white,23);
  picture+=txt(76,66,'塩酸',gold,19)+txt(208,66,'アルカリ',blue,19);
  for(let i=0;i<Math.max(acid,base)/5;i++){
    const y=99+i*34;
    if(i<n)picture+=box(37,y-15,210,30,'#123736',12)+line(107,y,177,y,mint,2,dash);
    if(i<acid/5)picture+=txt(76,y,'H⁺',gold,20);
    if(i<base/5)picture+=txt(208,y,'OH⁻',blue,20);
    if(i<n)picture+=dot(142,y,13,'#123736')+txt(142,y,'＋',mint,19);
  }
  picture+=arrow(254,195,293,195,white,3);
  picture+=txt(447,68,type+' ・ '+(h?'H⁺ が余る':oh?'OH⁻ が余る':'過不足なし'),color,19);
  const level=278-(acid+base)*2.45;
  const rows=Math.ceil((h+oh+(acid+base)/5)/5);
  const spacing=Math.min(42,(305-level-17)/Math.max(1,rows-1));
  picture+=box(319,level,254,328-level,color+'26',8)+line(320,level,572,level,color,3)+
    path('M311 94L319 105V309Q319 328 338 328H554Q573 328 573 309V105L581 94',dim,4);
  let j=0;
  for(const [symbol,count,c] of [['H⁺',h,gold],['OH⁻',oh,blue],['Na⁺',base/5,pink],['Cl⁻',acid/5,mint]]){
    for(let k=0;k<count;k++,j++){
      const x=346+(j%5)*50,y=305-Math.floor(j/5)*spacing;
      picture+=dot(x,y,Math.min(19,spacing/2-1),'#0d192a',c)+txt(x,y,symbol,c,16);
    }
  }
  picture+=txt(146,371,n+' 組が反応',mint,22)+txt(445,371,'できた水　H₂O × '+n,white,21);
  actions[0].disabled=base>=40;
  return {picture,summary:'H⁺ ＋ OH⁻ → H₂O ・ '+type,rows:[['液性',type],['H⁺',h+' 個分'],['OH⁻',oh+' 個分'],['Na⁺',base/5+' 個分'],['Cl⁻',acid/5+' 個分'],['できた水',n+' 個分']],note:'左は反応に関わるイオンだけを表示。緑の帯が水になるペア。塩酸の Cl⁻ とアルカリの Na⁺ は反応せず、液中に残るよ。'};
});

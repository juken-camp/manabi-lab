// Ideal heating curve, Q in kJ for 1 kg of water at 1 atm.
slider('heat','加えた熱量',0,3093,1,150,' kJ');
play('加熱する',()=>{params.heat=params.heat===3093?0:Math.min(3093,params.heat+10);return params.heat<3093},55);
action('氷がとけた瞬間',()=>params.heat=376);
action('沸騰が始まる瞬間',()=>params.heat=796);
const knots=[[0,-20],[42,0],[376,0],[796,100],[3053,100],[3093,120]];
start('<h3>平らな区間を見つけよう</h3><p>氷がとけるときも水が沸騰するときも、加えた熱は粒子どうしの結びつきを弱めたり、粒子を引き離したりするために使われる。</p><p>粒子の種類や総数は同じ。氷にはすき間が多く、とけると体積が減る。蒸気になると大きく広がる。</p><p>1気圧で−20℃の氷1 kgから出発。融解熱334 kJ、気化熱2257 kJ。熱損失なし。粒子図は拡大した模式図で、間隔と速さは実寸比ではない。</p>',({heat:q})=>{
  const i=knots.findIndex(([x],i)=>i>0&&q<=x);
  const [a,b]=knots[i-1],[u,v]=knots[i],t=(q-a)/(u-a);
  const temp=b+(v-b)*t;
  const phase=q<=42?'氷':q<376?'氷 ＋ 水':q<=796?'水':q<3053?'水 ＋ 水蒸気':'水蒸気';
  const gas=Math.round(36*clamp((q-796)/2257,0,1));
  const ice=Math.round(36*clamp((376-q)/334,0,1));
  model={temp,gas,ice};
  const X=x=>313+x*259/3093,Y=y=>290-y*1.75;
  let picture=orbLighting+txt(300,26,phase+'　'+round(temp)+' ℃',mint,25)+box(24,76,226,238,'#102440',16,grey);
  // The colour on each plateau matches the state that forms there.
  for(const [start,end,tempY,name,color] of [[42,376,0,'とける',blue],[796,3053,100,'沸騰する',gold]]){
    const active=q>=start&&q<end;
    picture+=box(X(start),Y(tempY)-13,X(end)-X(start),26,color+(active?'45':'15'),5);
    const cx=tempY?460:416;
    if(!tempY)picture+=line(358,286,377,260,blue,1.5);
    picture+=txt(cx,Y(tempY)-34,name,active?color:dim,18);
  }
  picture+=times(36,j=>{
    const solid=j>=36-ice, vapor=j>=36-gas;
    const x=solid?52+j%6*34:vapor?49+j%6*35:67+j%6*28+Math.sin(j*17)*3;
    const y=solid?293-Math.floor(j/6)*28-4:vapor?96+Math.floor((35-j)/6)*34:293-Math.floor(j/6)*28+Math.cos(j*53)*2;
    const d=solid?1:vapor?9:3, speed=solid?.9:vapor?.54:1.4-temp*.006;
    return `<g style="--dx:${j%2?d:-d}px;--dy:${d}px;animation:drift ${speed}s -${j*.31}s ease-in-out infinite alternate">`+orb(x,y,8,solid?white:vapor?gold:blue)+'</g>';
  });
  for(const y of [-20,0,100,120])picture+=line(X(0),Y(y),X(3093),Y(y),grey,1)+txt(284,Y(y),y,dim,18,'end');
  picture+=txt(315,68,'℃',dim,18)+line(X(0),76,X(0),330)+line(X(0),330,X(3093),330);
  picture+=path('M'+knots.map(([x,y])=>X(x)+' '+Y(y)).join('L'),mint,4)+line(X(q),Y(temp),X(q),330,gold,2,dash)+grip(X(q),Y(temp),'heat',x=>params.heat=clamp(Math.round((x-X(0))*3093/(X(3093)-X(0))),0,3093));
  picture+=txt(431,355,'加えた熱量 →',dim)+txt(62,355,'氷 '+ice,white,18)+txt(133,355,'水 '+(36-ice-gas),blue,18)+txt(216,355,'気体 '+gas,gold,18);
  return {picture,summary:q+' kJ ・ '+round(temp)+' ℃',rows:[['状態',phase],['温度',round(temp)+' ℃'],['熱量',q+' kJ']],note:phase.includes('＋')?'温度は一定。変化するのは2つの状態の割合だよ。':'グラフの傾きがあるところでは、加熱すると温度が上がる。'};
});

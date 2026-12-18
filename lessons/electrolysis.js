segment('polarity','左の電極',['− 陰極','＋ 陽極']);
slider('units','塩化銅の量（模型）',2,6,1,4,' 組');
slider('step','反応の進み具合',0,4,1,1,' 組');
play('▶ 電流を流す',()=>{params.step=params.step>=params.units?0:params.step+1;return params.step<params.units},1000);
action('電離したところに戻る',()=>params.step=0);
start('<h3>イオンの行き先を見よう</h3><p>水に溶けると電離する。CuCl₂ → Cu²⁺ ＋ 2Cl⁻。陰極には銅がつき、陽極には塩素が発生する。</p><p>陰極　Cu²⁺ ＋ 2e⁻ → Cu<br>陽極　2Cl⁻ → Cl₂ ＋ 2e⁻</p><p>炭素電極を用いた主な反応の模型。1組ごとに電子2個分の電気量が移動する。塩素の溶解や水の反応は省略。極を替えると、同じ進み具合の別の実験と比べられる。</p><p>塩素は有毒。実験は画面上で行おう。</p>',({polarity,units})=>{
  document.getElementById('step').max=units;
  const n=params.step=Math.min(params.step,units),rem=units-n;
  const cath=polarity?483:117,an=600-cath,cu='#ffa774',cl='#c9eb77';
  model={cu:rem,cl:2*rem,deposit:n,gas:n,electrons:2*n};
  let picture=orbLighting+`<defs>
    <linearGradient id="carbon"><stop stop-color="#1e2b3b"/><stop offset=".24" stop-color="#68788a"/><stop offset=".68" stop-color="#35465c"/><stop offset="1" stop-color="#1c293a"/></linearGradient>
    <linearGradient id="solution" x2="0" y2="1"><stop stop-color="#4ebef3" stop-opacity=".3"/><stop offset="1" stop-color="#224e81" stop-opacity=".33"/></linearGradient>
  </defs>`+box(52,152,496,199,'url(#solution)',9)+line(63,158,63,326,'#bef0ff55',4)+line(536,158,536,326,'#bef0ff33',3)+line(52,152,548,152,blue,3)+path('M52 115V338Q52 351 65 351H535Q548 351 548 338V115',dim,4);
  picture+=path('M117 100V33H483V100',dim,4)+box(222,11,156,44,'#1d324c',10,grey)+txt(300,33,'直流電源');
  for(const x of [cath,an]){
    const neg=x===cath,col=neg?cu:cl;
    picture+=box(x-17,96,34,213,'url(#carbon)',5,dim)+box(x-64,56,128,39,'#14253c',9)+txt(x,75,neg?'− 陰極':'＋ 陽極',col,20);
    picture+=txt(x,374,neg?'銅 Cu':'塩素 Cl₂',col,20);
    if(rem)picture+=arrow(x+(x<300?130:-130),124,x+(x<300?45:-45),124,col);
  }
  picture+=txt(300,86,'CuCl₂ → Cu²⁺ ＋ 2Cl⁻',white,18);
  for(let i=0;i<rem;i++){
    const x=polarity?425-i%2*50:175+i%2*50,y=191+Math.floor(i/2)*58;
    picture+=dot(x,y,22,'#422f2b',cu)+txt(x,y,'Cu²⁺',cu,16);
    for(let j=0;j<2;j++){
      const u=polarity?171+(i%2*2+j)*40:429-(i%2*2+j)*40;
      picture+=dot(u,y,18,'#243628',cl)+txt(u,y,'Cl⁻',cl,15);
    }
  }
  for(let j=0;j<n;j++){
    const u=an+(an<300?-38:38);
    picture+=orb(cath+(cath<300?20:-20),294-23*j,12,cu);
    picture+=orb(u-8,286-35*j,10,cl)+orb(u+8,286-35*j,10,cl);
  }
  return {picture,summary:'銅 '+n+'・塩素 '+n,rows:[['溶液中の Cu²⁺',rem+' 個'],['溶液中の Cl⁻',2*rem+' 個'],['銅原子 Cu',n+' 個'],['塩素分子 Cl₂',n+' 個'],['移動した電子',2*n+' 個分']],note:n===0?'電流を流す前からイオンに分かれているよ。':rem?'Cu²⁺ が1個減ると、Cl⁻ は何個減った？':'模型の反応はここまで。極を替えて銅の位置を比べよう。'};
});

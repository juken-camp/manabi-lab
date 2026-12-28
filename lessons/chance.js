slider('red','赤い玉（全部で10個）',0,10,1,3,' 個');
params.trials=0;
let lastRed=3,hits=0,samples=[],recent=[];
function draw(count){
  for(let i=0;i<count&&params.trials<10000;i++){
    const red=Math.random()<params.red/10;
    hits+=Number(red);params.trials++;
    samples.push(hits/params.trials);
    recent.push(red);if(recent.length>10)recent.shift();
  }
}
const caption=document.createElement('div');
caption.className='caption';
caption.textContent='玉を毎回戻しながら引く';
const batches=document.createElement('div');
batches.className='quick-actions';
controls.append(caption,batches);
for(const n of [1,10,100,1000]){
  batches.append(action('＋ '+n.toLocaleString('ja-JP')+' 回',()=>draw(n)));
}
play('連続で引く',()=>{draw(1);return params.trials<10000},95);
const repeat=action('同じ条件でもう一度',()=>params.trials=0);
start('<h3>1回ずつ、玉を戻そう</h3><p>どの玉も同じ確率で選ばれる。赤い玉の数を10で割ると、次に赤を引く確率がわかる。</p><p>赤が出た回数を試行回数で割ると相対度数になる。何度も試すと確率に近い値に落ち着きやすいけれど、毎回近づくとは限らない。</p><p>条件を変えると記録をリセット。最大1万回。グラフは長くなると間引いて表示する。</p>',({red})=>{
  if(lastRed!==red||params.trials===0){
    lastRed=red;hits=0;samples=[];recent=[];params.trials=0;
  }
  const n=params.trials,p=red/10,f=n?hits/n:null;
  model={n,p,hits,f};
  for(const button of actions.slice(0,5))button.disabled=n>=10000;
  repeat.disabled=n===0;
  // A ring makes the red outcomes identifiable without relying on hue.
  const ball=(x,y,isRed)=>orb(x,y,13,isRed?pink:blue)+(isRed?dot(x,y,5,'none','#651933'):'');
  let picture=orbLighting+txt(125,30,'袋の中',dim,19)+txt(410,30,'直近の結果　→',dim,19);
  picture+=box(28,50,194,86,'#172b45',20,grey)+times(10,i=>ball(60+i%5*32,76+Math.floor(i/5)*34,i<red));
  picture+=times(10,i=>i<recent.length?ball(268+i*32,90,recent[i]):dot(268+i*32,90,10,grey));
  picture+=line(34,166,75,166,gold,3,dash)+txt(84,166,'確率 '+red*10+'%',gold,21,'start');
  picture+=txt(410,166,n?'赤 '+hits.toLocaleString('ja-JP')+' / '+n.toLocaleString('ja-JP')+' 回':'まず 1 回 引こう',pink,21);
  const X=i=>72+480*i/Math.max(10,n),Y=y=>322-y*126;
  for(const i of [0,.5,1])picture+=line(72,Y(i),552,Y(i),grey)+txt(62,Y(i),i*100+'%',dim,18,'end');
  picture+=line(72,Y(p),552,Y(p),gold,3,dash);
  if(n){
    const step=Math.ceil(n/520);
    let curve='M';
    for(let i=0;i<n;i+=step)curve+=X(i+1)+' '+Y(samples[i])+' ';
    picture+=path(curve+X(n)+' '+Y(f),mint,3)+dot(X(n),Y(f),6,mint);
  }
  picture+=txt(72,346,0,dim,18)+txt(X(Math.floor(Math.max(10,n)/2)),346,Math.floor(Math.max(10,n)/2),dim,18)+txt(552,346,Math.max(10,n)+' 回',dim,18,'end');
  const percent=n?round(f*100,2)+'%':'—';
  picture+=line(173,378,213,378,mint,4)+txt(226,378,'赤の割合  '+percent,mint,22,'start');
  return {picture,summary:n+'回　'+percent,rows:[['赤が出る確率',red*10+'%'],['試行回数',n],['赤が出た回数',hits],['相対度数',n?round(f,4):'—']],note:n===10000?'1万回達成！ 同じ条件でもう一度比べてね。':'黄色の破線は確率。緑の線は実際に出た割合だよ。玉の数を変えると最初から。'};
});

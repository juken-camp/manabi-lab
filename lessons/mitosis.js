// One division and population growth have different time scales.
const steps=['コピー前','DNAをコピー','中央に並ぶ','左右に分かれる','分裂が完了'];
const pigments=[pink,blue,mint,gold,'#c4a0ff','#fc9d6d'];
const byId=id=>document.getElementById(id);
slider('phase','分裂のステップ',1,5,1,1);
const previous=action('← 前へ',()=>params.phase=Math.max(1,params.phase-1));
play('▶ 再生',()=>{params.phase++;return params.phase<5},3400);
const advance=action('次へ →',()=>params.phase=Math.min(5,params.phase+1));
const navigation=document.createElement('div');
navigation.className='quick-actions';
controls.append(navigation);
navigation.append(previous,playButton,advance);
const togglePlay=playButton.onclick;
playButton.onclick=()=>{
  if(params.phase===5){params.phase=1;refresh()}
  togglePlay();
};
document.addEventListener('DOMContentLoaded',()=>byId('check').addEventListener('click',stop));
segment('pairs','もとの染色体の数',['2 本','4 本','6 本'],1);
segment('cycles','すべての細胞が分裂する回数',['1 回','2 回','3 回','4 回']);
segment('focus','見たいもの',['染色体の動き','細胞の増え方']);
byId('focus').parentElement.classList.add('experiment');
const growthQuiz={
  question:'1個から始めて、すべての細胞が3回続けて分裂すると、細胞は何個になる？',
  choices:['4個','8個','6個'],answer:1,why:'1個 → 2個 → 4個 → 8個。毎回、前の2倍になるよ。'
};
fields.push(()=>{
  const {phase,focus}=params;
  for(const control of [navigation,byId('pairs').parentElement,byId('phase').parentElement])control.hidden=!!focus;
  byId('cycles').parentElement.hidden=!focus;
  previous.disabled=phase===1;
  advance.disabled=phase===5;
  byId('phase').nextElementSibling.textContent=phase+' / 5';
  byId('phase').setAttribute('aria-valuetext',phase+' / 5　'+steps[phase-1]);
  playButton.dataset.label=phase===5?'▶ もう一度':'▶ 再生';
  if(interval===null)playButton.textContent=playButton.dataset.label;
  window.lessonCheck=focus?growthQuiz:null;
});

function heading(index,title,cells){
  byId('stepNumber').textContent=index;
  byId('stepName').textContent=title;
  byId('cellCount').textContent='細胞 '+cells+' 個';
}
function growth(rounds){
  const cells=2**rounds;
  model={cells};
  heading(rounds+' 回後','細胞の増え方',cells);
  let picture='';
  const X=(row,j)=>300+440*((j+.5)/2**row-.5);
  const Y=row=>170+(row-rounds/2)*Math.min(88,264/rounds);
  for(let row=0;row<=rounds;row++){
    const y=Y(row),count=2**row,color=row===rounds?mint:dim;
    picture+=txt(18,y,row?row+' 回後':'最初',color,20,'start')+txt(582,y,count+' 個',color,21,'end');
    if(row)picture+=times(count,j=>line(X(row-1,Math.floor(j/2)),Y(row-1)+12,X(row,j),y-12,'#6388a6',2));
    picture+=times(count,j=>dot(X(row,j),y,11,'#133750',color)+dot(X(row,j),y,4,color));
  }
  return {picture,summary:'すべての細胞が分裂するたびに、\n細胞の数は2倍になるよ。',
    rows:Array.from({length:rounds+1},(_,i)=>[i?i+'回後':'最初',2**i+' 個']),
    note:'1個の細胞から始めて、すべてがいっせいに分裂すると仮定した図だよ。実際の体では細胞ごとに分裂する時期が違う。'};
}

const shading=`<defs>
  <radialGradient id="cytoplasm" cx=".46" cy=".4" r=".66">
    <stop stop-color="#163e5b"/><stop offset=".68" stop-color="#102b47"/><stop offset="1" stop-color="#215575"/>
  </radialGradient>
</defs>`;
function cell(x,rx,nucleus){
  let shape=`<ellipse cx="${x}" cy="151" rx="${rx}" ry="122" fill="url(#cytoplasm)" stroke="#77caff" stroke-width="3"/>`;
  if(nucleus)shape+=`<ellipse cx="${x}" cy="151" rx="87" ry="91" fill="#121e40" stroke="#a7a8e4" stroke-width="2.5"/>`;
  return shape;
}
function position(phase,n,j,side){
  const row=Math.floor(j/2)-(n/2-1)/2;
  if(phase<3)return [300+(j%2?35:-35),151+row*51];
  if(phase===5)return [300+side*144+(j%2?35:-35),151+row*51];
  return [300+(phase===4?side*86:0),151+(j-(n-1)/2)*36];
}
// Update the ends of the spindle fibres and their chromosomes in the same frame.
function animateSeparation(from,to,n){
  const start=performance.now();
  const parts=[...cv.querySelectorAll('[data-copy]')].map(node=>{
    const side=+node.dataset.side,j=+node.dataset.copy;
    const [a,b]=position(from,n,j,side),[x,y]=position(to,n,j,side);
    const thread=cv.querySelector('[data-thread="'+j+':'+side+'"]');
    return {node,thread,x,y,side,dx:a-x,dy:b-y};
  });
  const labels=cv.querySelector('[data-labels]');
  function frame(time){
    if(!parts[0].node.isConnected)return;
    const t=clamp((time-start)/550,0,1),remain=1-t*t*(3-2*t);
    for(const {node,thread,x,y,side,dx,dy} of parts){
      node.setAttribute('transform',`translate(${dx*remain} ${dy*remain})`);
      if(thread)thread.setAttribute('d',`M${300+side*186} 151L${x+dx*remain+side*3} ${y+dy*remain}`);
    }
    if(labels)labels.setAttribute('opacity',clamp(1-4*remain,0,1));
    if(t<1)requestAnimationFrame(frame);
  }
  frame(start);
}
let last=null;
function division(phase,n){
  const result=phase===5,split=phase>=4,paired=phase===2||phase===3;
  const dna=phase===1?n:2*n,cells=result?2:1;
  model={n,cells,dna,perSide:split?n:0,perCell:phase===4?2*n:n};
  heading(phase+' / 5',steps[phase-1],cells);
  const current={phase,n};
  if(last?.n===n&&Math.abs(last.phase-phase)===1&&[3,4].includes(Math.max(last.phase,phase))
      &&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    const from=last.phase;
    // refresh() installs the new SVG synchronously after this function returns.
    queueMicrotask(()=>{if(last===current)animateSeparation(from,phase,n)});
  }
  let picture=shading+(result?cell(156,128,true)+cell(444,128,true):cell(300,220,phase<3));
  const label=(word,x,y,u,v,end,color)=>txt(x,y,word,color,22)+
    path('M'+(x<300?x+word.length*12+6:x-word.length*12-6)+' '+y+'H'+end+'L'+u+' '+v,color,2)+dot(u,v,3.5,color);
  if(phase<3){
    picture+='<g data-labels>'+label('核',49,63,231,96,159,'#c5c2ff');
    picture+=label('染色体',538,63,paired?343:335,151-(n/2-1)*25.5-11,421,white)+'</g>';
  }
  if(phase===3||phase===4){
    if(!split)picture+=line(300,36,300,266,'#83c7d683',1.8,dash);
    for(const side of [-1,1]){
      const pole=300+side*186;
      picture+=times(n,j=>{
        const [x,y]=position(phase,n,j,side);
        return line(pole,151,x+side*3,y,'#9dccdbad',2,`data-thread="${j}:${side}"`);
      });
      picture+=dot(pole,151,10,'#1d415d',gold)+dot(pole,151,4,gold);
      if(split)picture+=arrow(300+side*20,151,300+side*58,151,gold,5);
    }
    if(!split){
      const top=151-(n-1)*18;
      picture+='<g data-labels>'+label('糸',49,63,207,(151+top)/2,143,'#c6eafa');
      picture+=label('染色体',538,63,311,top-10,419,white)+'</g>';
    }
  }
  // In the X each sister runs down one side. After separation the
  // centromere leads towards its own pole, with both arms trailing.
  function strand(j,side){
    const [x,y]=position(phase,n,j,side);
    const h=(phase===3||phase===4?12:15)-Math.floor(j/2)*1.5;
    const tip=side*(paired?9:phase===4?-11:0);
    const mid=side*(paired?2:0);
    const shape=path(`M${x+tip} ${y-h}L${x+mid} ${y}L${x+tip} ${y+h}`,pigments[j],7);
    return `<g data-copy="${j}" data-side="${side}">${shape}${dot(x+mid,y,2.9,white)}</g>`;
  }
  picture+=times(n,j=>strand(j,-1)+(phase>1?strand(j,1):''));
  last=current;
  if(split){
    for(const side of [-1,1])picture+=txt(300+side*144,309,(side<0?'左  ':'右  ')+n+' 本',mint,25);
  }else picture+=txt(300,309,paired?'X形が '+n+' 個　＝　染色体 '+n+' 本':'染色体 '+n+' 本',mint,24);
  const summary=[
    '核の中の色つきの棒が染色体。\n「次へ」でDNAをコピーしよう。',
    'DNAの量は2倍。図ではX形だよ。\n左右がつながっている間は1本。',
    '糸がXの左右について、\n染色体を細胞の中央に並べるよ。',
    '糸が引っぱり、左右に'+n+'本ずつ。\nまだ細胞は1個。中には計'+2*n+'本。',
    '左右に同じ色がそろったね。\nどちらの細胞も、もとの'+n+'本だよ。'
  ][phase-1];
  const notes=[
    '分裂前に核の中のDNAをコピーするよ。まずはピンクの棒がどこへ行くか、追ってみよう。',
    'DNAの量は2倍。染色体の本数はまだ変わらない。Xの左半分と右半分は同じ遺伝情報をもつよ。',
    'X形の左半分には左から、右半分には右から糸（紡錘糸）がつく。次に分かれるのはXのどこかな？',
    '分かれた瞬間から、左右それぞれを別の染色体と数える。まだ細胞が分かれる前なので、合計は一時的に'+2*n+'本になるよ。',
    '左右に核ができ、細胞も2個に分かれた。どちらにも、もとの細胞と同じ遺伝情報が受け継がれるよ。'
  ];
  return {picture,summary,rows:[['もとの染色体',n+' 本'],['今の細胞の数',cells+' 個'],
    ['細胞1個の染色体',model.perCell+' 本'],['DNA分子の合計（核由来）',dna+' 個']],
    note:notes[phase-1]};
}

start('<h3>染色体の数え方</h3><p>体細胞分裂の前にDNAが複製される。X形の左右は同じ遺伝情報をもつ「姉妹染色分体」。つながっている間は合わせて染色体1本、離れるとそれぞれ1本と数えるよ。</p><h3>この図の見方</h3><p>動物の体細胞を例にした模式図。青い外枠は細胞膜、紫の内枠は核膜。色は同じ染色体に由来するものを追うための目印だよ。</p><p>実際の染色体は分裂前後にはほどけていて、コピー直後にX形に見えるわけではない。図では本数を追えるように棒やX形で表し、核膜が消えたり細胞がくびれたりする途中の様子を省いているよ。</p>',({pairs,phase,cycles,focus})=>{
  if(focus){last=null;return growth(cycles+1)}
  return division(phase,(pairs+1)*2);
});
const note=document.querySelector('.summary');
note.id='divisionNote';
note.setAttribute('role','status');
note.setAttribute('aria-atomic','true');

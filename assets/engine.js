/* ===== まなびラボ共通基盤（サイズ・ループ・パネル・クイズ・描画ヘルパ） ===== */
const cv=document.getElementById('cv'), ctx=cv.getContext('2d');
let DPR=1, cw=0, ch=0;
function resize(){DPR=Math.min(window.devicePixelRatio||1,2);const r=cv.getBoundingClientRect();cw=r.width;ch=r.height;cv.width=Math.max(1,cw*DPR);cv.height=Math.max(1,ch*DPR);}
window.addEventListener('resize',resize);
let lastW=0,lastH=0;
function resizeIfNeeded(){const r=cv.getBoundingClientRect();if(r.width!==lastW||r.height!==lastH){lastW=r.width;lastH=r.height;resize();}}

const TAU=Math.PI*2;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const FJP=(s,w)=>`${w||400} ${s}px 'Zen Kaku Gothic New','Noto Sans CJK JP',sans-serif`;
const FMO=(s,w)=>`${w||400} ${s}px 'JetBrains Mono','Noto Sans CJK JP',monospace`;
function txt(t,x,y,o){o=o||{};ctx.save();ctx.font=o.mono?FMO(o.size||12,o.w):FJP(o.size||12,o.w);
  ctx.fillStyle=o.color||'#e8ecf6';ctx.textAlign=o.align||'center';ctx.textBaseline=o.base||'middle';
  if(o.alpha!=null)ctx.globalAlpha=o.alpha;ctx.fillText(t,x,y);ctx.restore();}
function rrect(c,x,y,w,h,r){r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);
  c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function arrow(x1,y1,x2,y2,o){o=o||{};const col=o.color||'#5fd3e0',w=o.w||3,hs=o.head||9;
  const a=Math.atan2(y2-y1,x2-x1),L=Math.hypot(x2-x1,y2-y1);if(L<0.6)return;
  const bx=x2-Math.cos(a)*hs*0.8, by=y2-Math.sin(a)*hs*0.8;
  ctx.save();ctx.lineCap='round';
  if(!o.flat){ctx.strokeStyle='rgba(5,8,16,0.7)';ctx.lineWidth=w+2.6;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(bx,by);ctx.stroke();}
  if(o.dash)ctx.setLineDash(o.dash);
  ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(bx,by);ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle=col;ctx.translate(x2,y2);ctx.rotate(a);
  ctx.beginPath();ctx.moveTo(hs*0.4,0);ctx.lineTo(-hs,-hs*0.56);ctx.lineTo(-hs*0.62,0);ctx.lineTo(-hs,hs*0.56);ctx.closePath();ctx.fill();
  ctx.restore();}

/* 背景（既定：実験室風グリッド。単元側で差し替え可） */
var drawBackdrop=function(){
  let g=ctx.createLinearGradient(0,0,0,ch);
  g.addColorStop(0,'#060911');g.addColorStop(0.55,'#04050b');g.addColorStop(1,'#070a13');
  ctx.fillStyle=g;ctx.fillRect(0,0,cw,ch);
  g=ctx.createRadialGradient(cw*0.58,ch*0.42,0,cw*0.58,ch*0.42,Math.max(cw,ch)*0.62);
  g.addColorStop(0,'rgba(95,160,224,0.05)');g.addColorStop(1,'rgba(95,160,224,0)');
  ctx.fillStyle=g;ctx.fillRect(0,0,cw,ch);
  ctx.fillStyle='rgba(140,170,230,0.05)';
  for(let gx=18;gx<cw;gx+=26)for(let gy=18;gy<ch;gy+=26)ctx.fillRect(gx,gy,1.2,1.2);
};

/* ===== ループ（FIT写像つき） ===== */
const VIEW={z:1,x:0,y:0};
let VST={s:1,ox:0,oy:0};
function ptrV(e){const r=cv.getBoundingClientRect();
  return {x:(e.clientX-r.left-VST.ox)/VST.s, y:(e.clientY-r.top-VST.oy)/VST.s};}
let lastRead=-100,last=performance.now();
function loop(t){
  const dt=Math.min((t-last)/1000,0.05);last=t;
  resizeIfNeeded();
  ctx.setTransform(DPR,0,0,DPR,0,0);
  ctx.clearRect(0,0,cw,ch);
  drawBackdrop(dt);
  const FIT=getFIT();
  const availW=cw;
  const s=VIEW.z*Math.min(availW/FIT.w, ch/FIT.h);
  const ox=VIEW.x+(availW-FIT.w*s)/2-FIT.x*s, oy=VIEW.y+(ch-FIT.h*s)/2-FIT.y*s;
  VST={s,ox,oy};
  ctx.save();ctx.translate(ox,oy);ctx.scale(s,s);
  drawSim(dt);
  ctx.restore();
  if(activeTab==='data' && t-lastRead>60){updateData();lastRead=t;}
  requestAnimationFrame(loop);
}

/* ===== コントロール部品ヘルパ ===== */
function trackP(el){const mn=+el.min,mx=+el.max;el.style.setProperty('--p',((el.value-mn)/(mx-mn)*100)+'%');}
function bindSlider(id,fmt,fn){const el=document.getElementById(id),lb=document.getElementById(id+'v');
  const f=()=>{const v=+el.value;if(lb)lb.textContent=fmt(v);trackP(el);fn(v);};
  el.oninput=f;trackP(el);return el;}
function bindToggle(id,fn){const el=document.getElementById(id);
  el.onclick=()=>{el.classList.toggle('on');fn(el.classList.contains('on'));};return el;}
function bindSeg(id,fn){document.querySelectorAll('#'+id+' button').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('#'+id+' button').forEach(x=>x.classList.remove('on'));
  b.classList.add('on');fn(b.dataset.m);});}
document.getElementById('ptog').onclick=()=>document.getElementById('aside').classList.add('open');
document.getElementById('pclose').onclick=()=>document.getElementById('aside').classList.remove('open');

/* ===== サイドパネル（タブ） ===== */
let activeTab='data';
document.querySelectorAll('.tabbar button').forEach(b=>b.onclick=()=>{
  activeTab=b.dataset.tab;
  document.querySelectorAll('.tabbar button').forEach(x=>x.classList.toggle('on',x.dataset.tab===activeTab));
  renderPanel();document.getElementById('aside').classList.add('open');
});
function renderPanel(){
  const body=document.getElementById('panelbody');
  if(activeTab==='data')body.innerHTML=dataHTML();
  else if(activeTab==='ex')body.innerHTML=exHTML();
  else{body.innerHTML=quizHTML();bindQuiz();body.scrollTop=0;}
}
function setT(id,val){const el=document.getElementById(id);if(el&&el.textContent!==String(val))el.textContent=val;}
function setW(id,pct){const el=document.getElementById(id);if(el)el.style.width=clamp(pct,0,100).toFixed(0)+'%';}

/* ===== クイズ（QBANK と QUIZ_PERFECT は単元側で定義） ===== */
let quiz=null;
function newQuiz(){return {active:true,order:[...Array(QBANK.length).keys()].sort(()=>Math.random()-0.5).slice(0,6),idx:0,score:0,answered:null};}
function quizHTML(){
  if(!quiz||!quiz.active)return `<div class="empty"><span class="big">📝</span>このページのクイズに挑戦！<br>予想してから答えよう。<button class="btn primary" id="qstart" style="margin-top:14px">クイズを始める</button></div>`;
  const Q=QBANK[quiz.order[quiz.idx]];
  const opts=Q.o.map((o,i)=>{
    let cls='quiz-opt';
    if(quiz.answered!=null){if(i===Q.a)cls+=' ok';else if(i===quiz.answered)cls+=' ng';}
    return `<button class="${cls}" data-i="${i}" ${quiz.answered!=null?'disabled':''}>${o}</button>`;
  }).join('');
  let fb='';
  if(quiz.answered!=null){const ok=quiz.answered===Q.a;
    fb=`<div class="quiz-fb show ${ok?'ok':'ng'}"><span class="lab">${ok?'正解':'おしい'}</span>${Q.e}</div>`;}
  const next=quiz.answered!=null?`<button class="btn primary" id="qnext">${quiz.idx<quiz.order.length-1?'次の問題 →':'結果を見る'}</button>`:'';
  return `<div class="quiz-prog">Q ${quiz.idx+1} / ${quiz.order.length} ・ SCORE ${quiz.score}</div>
    <div class="quiz-q"><span class="num">Q${quiz.idx+1}</span>${Q.q}</div>${opts}${fb}${next}`;
}
function bindQuiz(){
  const s=document.getElementById('qstart');if(s)s.onclick=()=>{quiz=newQuiz();renderPanel();};
  document.querySelectorAll('.quiz-opt').forEach(b=>b.onclick=()=>{
    if(quiz.answered!=null)return;quiz.answered=+b.dataset.i;
    if(quiz.answered===QBANK[quiz.order[quiz.idx]].a)quiz.score++;renderPanel();
  });
  const n=document.getElementById('qnext');if(n)n.onclick=()=>{
    if(quiz.idx<quiz.order.length-1){quiz.idx++;quiz.answered=null;renderPanel();}
    else{
      const sc=quiz.score,tot=quiz.order.length;
      const msg=sc===tot?QUIZ_PERFECT:sc>=tot*0.6?'よくできました！':'解説タブを見て復習しよう。';
      document.getElementById('panelbody').innerHTML=`<div class="quiz-result"><div class="score">${sc}/${tot}</div><div class="lab">${msg}</div><button class="btn primary" id="qretry">もう一度</button></div>`;
      document.getElementById('qretry').onclick=()=>{quiz=newQuiz();renderPanel();};
      quiz.active=false;
      window.Lab?.record(sc===tot);
    }
  };
}

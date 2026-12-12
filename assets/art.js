// Decorative illustration. Seeded so that stars and bands remain still on revisit.
(() => {
  const c=document.querySelector('#saturn').getContext('2d');
  let seed=381;
  function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
  const tau=2*Math.PI;
  function disk(x,y,r,col){
    c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
  }
  function light(x,y,r,colors){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));
    return g;
  }
  disk(960,337,538,light(960,337,538,['#ffd88a50','#c685bd27','#5060d800']));
  for(let i=0;i<470;i++){
    const x=rand()*1500,y=rand()*640,r=rand()**5*2.6+.45;
    c.globalAlpha=(.3+rand()*.7)*Math.min(1,x/390);
    disk(x,y,r,'#d5f3ff');
    if(r>2.65){
      disk(x,y,18,light(x,y,18,['#a5d9ff88','#5388ff00']));
      c.fillRect(x-.7,y-8,1.4,16);c.fillRect(x-8,y-.7,16,1.4);
    }
  }
  c.globalAlpha=1;
  c.save();c.translate(945,320);c.rotate(-.32);
  for(const r of [595,697,850]){
    c.beginPath();c.ellipse(0,0,r,r*.51,0,0,tau);c.strokeStyle='#99cafb35';c.lineWidth=1.5;c.stroke();
  }
  function rings(front){
    c.save();c.scale(1,.25);
    for(let i=259;i<=492;i++){
      if(i>392&&i<407||i>467&&i<470)continue;
      const a=(i<300?.2:i<392?.95:i<476?.56:.28)*(.55+rand()*.45);
      c.strokeStyle=i<300?'#c6bddf':i<392?'#ffe4ba':'#f0c68d';
      c.globalAlpha=a;c.lineWidth=1.8;
      c.beginPath();c.arc(0,0,i,front?0:Math.PI,front?Math.PI:tau);c.stroke();
    }
    c.restore();
  }
  rings(false);
  c.save();
  disk(0,0,211,'#e2ad78');c.clip();
  const stripes=['#e8cc9c','#f3d8ac','#f0c995','#fad18f','#e9a769','#d79768','#ca845e','#d99862','#f3c28a','#ffdda1','#ffe2a6','#edb875','#de935e','#c17152','#e49f63','#dfac7c','#bf7f63','#925c52','#d39161','#bd8064'];
  for(let i=-250;i<222;i++){
    const y=i+rand()*2;
    c.strokeStyle=stripes[Math.floor((i+250)/24)];c.globalAlpha=.52+rand()*.48;
    c.lineWidth=rand()*3+3;
    c.beginPath();c.moveTo(-230,y);c.quadraticCurveTo(0,y+74,230,y);c.stroke();
  }
  c.globalAlpha=1;
  disk(0,0,212,light(-120,-128,385,['#fff9dbbc','#ffdfa618','#34203620','#110f2cba','#060a22']));
  c.strokeStyle='#fff3c348';c.lineWidth=5;c.beginPath();c.arc(0,0,210,2.5,5.75);c.stroke();
  c.restore();
  rings(true);
  c.restore();
  for(const [x,y,r] of [[491,241,25],[1321,476,47],[1170,83,12]]){
    disk(x,y,r,light(x-r*.6,y-r*.6,r*1.62,['#f7efff','#90a7cd','#32405d','#0d142c']));
  }
})();

function illustration(id,c){
  const m='#75ecdb',w='#d6ecff',a='#ffcb78',b='#67b3ff',r='#ff978d';
  const line=(d,color=c,width=2,fill='none',ext='')=>`<path d="${d}" stroke="${color}" fill="${fill}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round" ${ext}/>`;
  const dot=(x,y,r,color)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
  const ring=(x,y,rx,ry,col)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" stroke="${col}" stroke-width="1.6" fill="none"/>`;
  const rep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const wave=(mul,amp,off=0)=>'M'+rep(155,i=>(i+62)+' '+(82+amp*Math.sin(i*mul+off))+' ');
  const bulb=(x,y)=>`<g transform="translate(${x} ${y})">`+dot(0,0,38,'url(#glow)')+line('M-10 15C-10 7 -19 6 -19 -6A19 19 0 1 1 19 -6C19 6 10 7 10 15Z',a,2,'#f7b33260')+line('M-5 13L-8 -6L0 1L8 -6L5 13','#fff6b5',2.5)+line('M-8 20H8M-6 25H6',w,3)+'</g>';
  const beaker=line('M99 39H111V100Q111 119 130 119H150Q169 119 169 100V39H181',w,2.8)+line('M115 78Q132 71 140 78T165 78V100Q165 115 150 115H130Q115 115 115 100Z',c,1,c+'44');
  const axis=line('M59 84H221M140 38V126',w+'77',1.5);
  const cards={
    circuit:()=>line('M113 79H69V114H205V79H165',b,3)+dot(69,98,4,m)+dot(179,114,4,m)+dot(205,83,4,m)+bulb(139,75)+line('M131 105V123M142 109V119',w,3),
    particle:()=>rep(15,i=>{const x=77+i%5*31+Math.sin(i*5)*9,y=51+Math.floor(i/5)*29+Math.cos(i*7)*9;return dot(x,y,8+i%4,'url(#orbparticle)')+dot(x-3,y-3,2,w)}),
    photo:()=>line('M136 118Q70 95 81 52Q149 52 139 104Q141 38 211 36Q205 109 138 104Z',m,2,'#24896b')+line('M136 124Q138 78 192 51M138 107L96 66M161 77L181 75M158 81L157 64',w,2.5)+dot(122,37,11,a),
    moon:()=>dot(140,82,42,'url(#orbmoon)')+dot(124,76,40,'#162039')+rep(6,i=>dot(65+i*31,56+(i*23)%61,1.8,w)),
    sound:()=>line(wave(.12,35),c,3)+line(wave(.12,19,1.3),m,1.8)+line('M55 82H226',w+'77',1),
    solubility:()=>beaker+rep(8,i=>dot(122+i*5,85+(i*7)%26,3,c)),
    neutral:()=>beaker+line('M127 88H139M133 82V94M148 103H158',w,2.6)+dot(139,52,6,a),
    blood:()=>line('M140 117C122 105 76 73 103 50Q121 36 140 60Q161 33 180 52C203 77 156 108 140 117Z',r,2,'#d85366')+line('M67 81H119L129 65L141 98L151 80H217',w,3),
    weather:()=>dot(172,63,25,a)+line('M93 99C72 86 89 62 109 69C112 36 163 34 167 73C204 65 208 106 173 103H98Z',w,2,'#aecae6')+rep(5,i=>line('M'+(105+i*17)+' 111l-4 9',b,3)),
    lens:()=>axis+line('M61 51H140L216 109M61 113H140L216 55',a,2)+line('M140 32Q177 81 140 131Q103 81 140 32Z',b,2,'#75badd66'),
    battery:()=>line('M83 62V99H190V62M136 72V99',w,3)+line('M103 80V44H178V80',c,2)+line('M103 59V89','#bfc8dc',9)+line('M178 59V89','#e09165',9)+dot(143,44,5,a),
    gene:()=>line(wave(.061,27),c,4)+line(wave(.061,-27),b,4)+rep(14,i=>{const x=68+i*11,y=Math.sin((x-62)*.061)*26;return line(`M${x} ${82-y}v${2*y}`,w+'aa',2)}),
    quake:()=>line('M44 85H80L85 80L89 89L94 72L102 96L110 80L120 92L132 34L141 126L150 51L159 100L166 71L177 90L186 80L194 85H236',c,3),
    pressure:()=>line('M64 69Q83 60 102 69T140 69T178 69T216 69V119H64Z',b,2,'#1675b944')+line('M114 45H166V94H114Z',a,2,'#89572c')+line('M140 118V83M133 90L140 83L147 90',m,3),
    sunpath:()=>line('M54 107Q140 -34 226 107',c,2)+ring(140,107,86,12,b)+dot(168,44,15,a),
    energy:()=>line('M60 42C90 177 122 24 160 93Q199 157 221 41',c,3)+dot(87,80,13,'url(#orbenergy)')+dot(85,77,3,w),
    strata:()=>rep(4,i=>line(`M75 ${63+17*i}l130 -23`,[a,w,r,'#b88767'][i],14)),
    light:()=>axis+line('M62 39L140 84L218 39',a,3)+line('M140 84L180 126',m,3),
    venus:()=>dot(140,82,39,'url(#orbvenus)')+ring(140,82,87,25,a+'88')+dot(218,92,6,w),
    force:()=>line('M77 118V42H200V118Z',w+'77',1.5,'none','stroke-dasharray="4 5"')+line('M77 40V118H200',b,3)+line('M77 118L200 42L181 44M200 42L189 59',a,4),
    solar:()=>ring(140,80,87,28,c)+ring(140,80,61,17,w)+dot(140,80,24,'url(#orbsolar)')+dot(78,100,9,b)+dot(210,63,6,r),
    motion:()=>line('M46 100H224M119 62H195V89H119Z',c,3,'#375f89')+dot(132,94,8,w)+dot(183,94,8,w)+line('M73 65H102M55 80H94',m,3),
    induction:()=>rep(6,i=>ring(159+i*10,80,12,36,a))+line('M57 80H96',b,26)+line('M96 80H131',r,26)+line('M77 52H126L116 42',w,3),
    equation:()=>rep(3,i=>dot(84+56*i,71,18,i===1?b:r)+dot(68+56*i,91,11,w)+dot(100+56*i,91,11,w)),
    mass:()=>rep(6,i=>line('M'+(85+i*23)+' 118v-'+Math.min(84,20+i*21),i<4?c:a,14))+line('M69 118H222',w),
    electrolysis:()=>beaker+line('M118 92V44H163V92',w,6)+rep(4,i=>dot(122+i%2*8,105-i*6,4,a)+dot(153+i%2*7,98-i*9,4,m)),
    mitosis:()=>rep(2,i=>ring(100+80*i,81,39,43,c)+line('M'+(85+80*i)+' 61l18 39m0 -39l-18 39',b,6)+line('M'+(106+80*i)+' 72l11 24m0 -24l-11 24',r,5)),
    front:()=>line('M69 118Q95 42 167 43',b,4)+rep(3,i=>dot(139+i*23,72-i%2*15,21,w))+rep(5,i=>line('M'+(119+i*15)+' 99l-6 13',b,3)),
    eclipse:()=>dot(140,79,46,a)+dot(153,75,41,'#081020')+ring(140,79,51,51,a+'66'),
    similar:()=>line('M56 119L123 37L224 119Z',c,3,c+'22')+line('M94 72H166L123 37Z',a,3,a+'44'),
    circle:()=>ring(140,80,49,49,c)+line('M105 114L152 33L175 114L140 80Z',w,2)+dot(152,33,6,a)+line('M105 114Q140 144 175 114',a,4),
    pythagoras:()=>line('M117 79V43H81V79H117V127H165V79H117',b,2,b+'33')+line('M117 43L165 79L192 43L144 7Z',c,2,c+'33'),
    moving:()=>line('M60 42H153V116H60Z',w,2)+line('M60 42L153 72L60 116Z',c,3,c+'33')+dot(153,72,7,a)+line('M170 107L188 67H208L227 107',a,3),
    chance:()=>rep(10,i=>dot(82+i%5*29,66+Math.floor(i/5)*31,12,i<3?r:b)),
    graph:()=>axis+line('M71 37Q140 198 209 37',c,3),
    balance:()=>line('M140 46V121M113 121H167M65 55H215M88 55L63 99H113L88 55M192 55L167 99H217L192 55',c,3)+dot(140,54,7,w),
    number:()=>line('M44 87H236',w,2)+rep(9,i=>line('M'+(56+21*i)+' 79v16',c,3))+dot(119,87,9,a)
  };
  return `<svg aria-hidden="true" viewBox="0 0 280 145"><defs><radialGradient id="orb${id}" cx=".3" cy=".2" r=".8"><stop stop-color="#fff"/><stop offset=".4" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity=".42"/></radialGradient>${id==='circuit'?'<radialGradient id="glow"><stop stop-color="#ffd566"/><stop offset="1" stop-color="#f7931c" stop-opacity="0"/></radialGradient>':''}</defs>${cards[id]()}</svg>`;
}

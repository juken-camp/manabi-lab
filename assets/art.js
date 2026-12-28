// Fixed lighting and a seeded sky keep the feature still on every visit.
(() => {
  const c = document.querySelector('#saturn').getContext('2d');
  const tau = 2 * Math.PI;
  let seed = 381;
  function rand() {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function disk(x,y,r,color) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x,y,r,0,tau);
    c.fill();
  }
  function light(x,y,r,colors) {
    const g = c.createRadialGradient(x,y,0,x,y,r);
    colors.forEach((col,i) => g.addColorStop(i / (colors.length - 1),col));
    return g;
  }
  function halo(x,y,r,color) {
    disk(x,y,r,light(x,y,r,[color,'#0c1f4c00']));
  }
  function star(x,y,r) {
    halo(x,y,9*r,'#8ec7ffbb');
    c.beginPath();
    c.moveTo(x,y-6*r);
    c.quadraticCurveTo(x+.33*r,y,x+5*r,y);
    c.quadraticCurveTo(x,y+.33*r,x,y+6*r);
    c.quadraticCurveTo(x-.33*r,y,x-5*r,y);
    c.quadraticCurveTo(x,y-.33*r,x,y-6*r);
    c.fillStyle = '#e1faff';
    c.fill();
    disk(x,y,r,'#fff');
  }

  // A narrow band of dust, with brighter stars in the foreground.
  c.save();
  c.translate(935,337);
  c.rotate(-.39);
  c.scale(1,.46);
  halo(0,0,830,'#5057c1aa');
  halo(-260,0,575,'#3dbeec72');
  halo(290,-40,580,'#995bdb70');
  c.globalCompositeOperation = 'lighter';
  for (let i=0; i<72; i++) {
    const x = rand()*1460-730, y = (rand()+rand()-1)*300;
    halo(x,y,rand()*120+55, i%3 ? '#88a6ff0c' : '#efc8ff0c');
  }
  c.restore();
  for (let i=0; i<1600; i++) {
    const x = rand()*1500, y = rand()*640, r = .38+rand()**5*1.9;
    c.globalAlpha = (.22 + rand()*.75) * Math.min(1,x/410);
    if (r>2.1) halo(x,y,7*r,'#8dc8ff88');
    disk(x,y,r,i%5 ? '#cfebff' : '#ffe8c2');
  }
  c.globalAlpha = 1;
  for (const p of [[289,335,3],[526,75,2],[416,497,2.5],[1326,104,3],[1060,589,2.2],[1430,383,1.8],[625,241,1.8]]) star(...p);
  c.save();
  c.translate(903,320);
  c.rotate(-.32);
  for (const r of [636,780,926]) {
    c.beginPath();
    c.ellipse(0,0,r,r*.45,0,0,tau);
    c.strokeStyle = '#99cafb40';
    c.lineWidth = 1.4;
    c.stroke();
  }
  halo(-93,-95,436,'#ffd78b5c');

  // Paint the far and near halves separately so the sphere occludes the rings.
  function rings(front) {
    c.save();
    c.scale(1,.268);
    for (let r=266; r<=522; r++) {
      if (r>409 && r<424 || r>494 && r<499) continue;
      const band = r<312 ? .22 : r<409 ? 1 : r<507 ? .71 : .27;
      c.globalAlpha = band*(.45+rand()*.5+Math.sin(r*.45)*.09);
      c.strokeStyle = r<312 ? '#abb9ec' : r<363 ? '#f4c698' : r<409 ? '#ffedc9' : '#f5c18f';
      c.lineWidth = 1.75;
      c.beginPath();
      c.arc(0,0,r,front ? 0 : Math.PI,front ? Math.PI : tau);
      c.stroke();
    }
    c.restore();
  }
  rings(false);
  c.save();
  disk(0,0,228,'#f4c688');
  c.clip();
  const stripes = ['#9e7c68','#baa287','#d3b791','#eacfa0','#f8d497','#f4c37f','#dfa16d','#c27a51','#e89f5e','#f6bc78','#ffe6ac','#f6d9a8','#e6ac77','#d5885f','#d57c4f','#cb754c','#ffca82','#ebd5b0','#eab379','#b76d4e','#c09872'];
  // Curves flatten towards each pole.
  for (let i=-260; i<242; i+=1.3) {
    const y = i+rand()*2;
    c.strokeStyle = stripes[Math.floor((i+260)/24)];
    c.globalAlpha = .42+rand()*.58;
    c.lineWidth = rand()*4+2.7;
    c.beginPath();
    c.moveTo(-234,y);
    c.quadraticCurveTo(0,y+92-60*(i/260)**2,234,y);
    c.stroke();
  }
  c.globalAlpha = 1;
  // Cast shadow and cool reflected light on the night side.
  c.beginPath();
  c.ellipse(0,-34,330,90,0,0,Math.PI);
  c.strokeStyle = '#4a254238';
  c.lineWidth = 18;
  c.stroke();
  disk(0,0,232,light(-125,-159,421,['#fffce6e5','#ffeab048','#ea882510','#391738a3','#130f2de6','#070b21']));
  disk(0,0,232,light(0,0,230,['#060c1700','#060c1700','#060c1700','#060c1700','#060c1700','#afdefa2e']));
  c.strokeStyle = '#fff7d09c';
  c.lineWidth = 5;
  c.beginPath();
  c.arc(0,0,227,3.25,5.12);
  c.stroke();
  c.restore();
  rings(true);
  c.restore();
  halo(760,147,116,'#fff1b848');

  for (const [x,y,r] of [[574,173,30],[1274,505,55],[1100,69,12]]) {
    disk(x,y,r,light(x-r*.58,y-r*.65,r*1.55,['#fff9e7','#afbfdc','#57698a','#121b3b','#060c23']));
    c.save();
    c.clip();
    for (let j=0; j<40; j++) {
      const a = rand()*tau, d = rand()*r, size = rand()**3*r*.13;
      disk(x+d*Math.cos(a),y+d*Math.sin(a),size,'#071d432b');
    }
    c.restore();
  }
})();

function illustration(id,c){
  const m='#75ecdb',w='#d6ecff',a='#ffcb78',b='#67b3ff',r='#ff978d';
  const line=(d,color=c,width=2,fill='none',ext='')=>`<path d="${d}" stroke="${color}" fill="${fill}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round" ${ext}/>`;
  const dot=(x,y,r,color)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
  const ring=(x,y,rx,ry,col)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" stroke="${col}" stroke-width="1.6" fill="none"/>`;
  const rep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const dash='stroke-dasharray="5 6"';
  const arrow=(x,y,X,Y,col,weight=3)=>{
    const angle=Math.atan2(Y-y,X-x)*180/Math.PI;
    return line(`M${x} ${y}L${X} ${Y}`,col,weight)+
      line('M-10 -5L0 0L-10 5',col,weight,'none',`transform="translate(${X} ${Y}) rotate(${angle})"`);
  };
  const ball=(x,y,radius,col)=>dot(x,y,radius,col)+dot(x,y,radius,'url(#shine-'+id+')');
  const glow=(x,y,radius)=>dot(x,y,radius,'url(#glow-'+id+')');
  const water='url(#water-'+id+')';
  const beam=paths=>`<g class="ray">${paths}</g>`;
  const wave=(cycles,amp)=>'M'+rep(81,i=>(48+i*2.3)+' '+(72-amp*Math.sin(i*Math.PI*cycles/40)).toFixed(1)+' ');
  const beaker=fluid=>line('M84 27H95V101Q95 118 112 118H168Q185 118 185 101V27H196',w,3.5)+
    line('M100 62H180V101Q180 113 168 113H112Q100 113 100 101Z',fluid,1,water)+
    line('M100 62H180',fluid,3)+line('M96 44H106M96 56H102M96 68H106M96 80H102M96 92H106',w,2)+line('M177 36V54M177 71V96',w+'77',2);
  const stars=[[54,52],[78,91],[198,35],[217,83],[188,118],[99,26]].map(([x,y],i)=>dot(x,y,1+i%3*.65,w)).join('');
  // A projected half-lit sphere has a semicircular limb and an elliptical terminator.
  const phase=(x,y,R,rx,col)=>dot(x,y,R,'#1a2942')+ring(x,y,R,R,col+'55')+
    line(`M${x} ${y-R}a${R} ${R} 0 0 1 0 ${2*R}a${Math.abs(rx)} ${R} 0 0 ${rx<0?1:0} 0 ${-2*R}Z`,col,1.5,col);
  const cell=(x,y)=>line(`M${x-7} ${y-14}v28`,w,3)+line(`M${x+7} ${y-8}v16`,w,5);
  const cards={
    heat:()=>rep(2,i=>{
      const x=55+i*98,col=i?a:m;
      return line(`M${x-6} 35h6v70q0 10 10 10h52q10 0 10 -10V35h6`,w,3)+
        line(`M${x+4} 62h64v43q0 6 -6 6h-52q-6 0 -6 -6Z`,b,1,water)+
        rep(3,j=>line(`M${x} ${54+j*12}h${j%2?6:10}`,w,2))+
        rep(4,j=>ring(x+22+j*9,68+j%2*8,1+j%2,1+j%2,w+'99'))+
        line(`M${x+17} 23v69h5l6 -9 8 18 8 -18 6 9h5V23`,col,4);
    }),
    ratio:()=>line('M47 47h144v21H47Z',m,2,m+'77')+line('M47 88h180v21H47Z',a,2,a+'77')+
      line('M191 29V122',w,2,'none',dash)+dot(191,29,5,w),
    journey:()=>line('M49 28V117H237',w,2.5)+line('M49 117L222 31',m,4)+
      line('M49 31L222 117',a,4)+line('M135.5 74V117',w,2,'none',dash)+dot(135.5,74,7,w),
    circuit:()=>line('M120 42H62V108H133M147 108H218V42H160',b,3.6)+
      cell(140,108)+glow(140,42,40)+dot(140,42,20,'#ffce70')+ring(140,42,20,20,'#fffae3')+
      line('M126 28L154 56M154 28L126 56','#975321',3.4)+
      dot(62,78,4,m)+dot(185,108,4,m)+dot(218,57,4,m),
    // Six identical particles in each state, separated rather than stacked.
    particle:()=>rep(6,i=>ball(55+i%2*19,56+Math.floor(i/2)*19,8,c))+
      arrow(91,75,111,75,w)+rep(6,i=>ball(...[[126,84],[143,94],[160,84],[127,63],[144,74],[146,54]][i],8,c))+
      arrow(177,75,197,75,w)+rep(6,i=>ball(...[[209,31],[237,45],[215,65],[241,80],[207,100],[235,115]][i],8,c)),
    photo:()=>glow(88,40,34)+dot(88,40,13,a)+
      line('M133 117Q123 41 214 27Q216 114 133 117Z',m,3,'#187e63')+
      line('M133 117Q63 111 64 65Q121 59 133 117Z',c,3,'#215e52')+
      line('M129 127Q145 84 195 47M135 111L81 77M158 85L158 63M154 90L182 86',w,3),
    moon:()=>stars+phase(140,73,47,20,'#ffe0a1')+
      dot(172,58,5,'#ddad6f')+dot(167,95,7,'#ebbf80')+dot(179,82,3,'#ddad6f'),
    sound:()=>line('M32 72H248',w+'66',1.8)+
      line('M48 26V118M94 26V118M140 26V118M186 26V118M232 26V118',w+'33',1.5,'none',dash)+
      beam(line(wave(2,36),m,3.4)+line(wave(4,36),'#86b7ff',3.4))+
      dot(71,36,4.3,m)+dot(151.5,36,4.3,'#86b7ff'),
    solubility:()=>beaker(c)+rep(6,i=>dot(116+i%3*24,71+(i%2)*8+Math.floor(i/3)*10,3.3,c))+
      line('M113 112L124 98L136 112L152 92L170 112Z','#eadbff',2,'#ac80ee'),
    neutral:()=>beaker(b)+line('M135 24Q119 44 135 47Q151 44 135 24Z',a,2,a)+
      dot(124,83,13,r)+dot(157,95,13,b)+line('M118 83H130M124 77V89M151 95H163','#0a2134',3),
    blood:()=>line('M140 121H96Q67 121 67 93V52Q67 24 96 24H140',b,4)+
      line('M140 24H184Q213 24 213 52V93Q213 121 184 121H140',r,4)+
      line('M56 78L67 63L78 78',b,5)+line('M202 66L213 81L224 66',r,5)+
      line('M140 104C123 91 87 67 111 47Q124 36 140 55Q156 36 169 47C193 67 157 91 140 104Z',r,3,'#cb415f')+
      line('M116 62Q118 52 126 54','#ffd3c6',4),
    weather:()=>line('M106 18C94 39 67 64 67 85A39 39 0 0 0 145 85C145 62 117 40 106 18Z',b,3,'#287db7')+
      line('M82 86Q84 105 101 108','#b0eeff',5)+line('M192 36V94',w,18)+dot(192,100,18,w)+
      line('M192 61V98',r,8)+dot(192,100,12,r)+line('M210 39h10M210 55h6M210 71h10',w,2.5),
    lens:()=>line('M28 72H252',w+'77',2,'none',dash)+
      line('M140 15Q183 72 140 129Q97 72 140 15Z','#a2e2ff',2.5,'url(#lens-glass)')+
      line('M135 33Q126 51 125 64','#d7faff',3)+
      line('M40 36H140L186 72L140 108H40Z','none',0,'#ffe4a51a')+
      beam(line('M40 36H140L232 108M40 108H140L232 36M40 72H232',a,3))+
      glow(186,72,25)+dot(186,72,5,'#fffde5')+dot(94,72,4,b),
    battery:()=>line('M68 47V116H212V47',w,3)+line('M73 68H207V111H73Z',b,1,b+'44')+
      line('M140 56V115',w,3,'none',dash)+line('M98 76V31H121M159 31H182V76',w,3)+
      line('M98 56V98','#c8d5e7',13)+line('M182 56V98','#ed9569',13)+line('M121 21H159V41H121Z',a,3,'#574025'),
    gene:()=>rep(15,i=>{const x=59+i*11,y=Math.sin((x-48)*Math.PI/46)*33;return line(`M${x} ${72-y}v${2*y}`,w+'99',2.5)})+
      line(wave(2,33),c,5)+line(wave(2,-33),b,5),
    quake:()=>line('M37 72H243',w+'55',2)+line('M40 72H68L75 65L81 82L88 58L98 86L108 67L119 76L128 24L139 121L151 41L162 93L174 59L185 81L194 68L202 72H240',c,3.6),
    pressure:()=>line('M42 73H238V127H42Z',b+'77',1,water)+
      line('M104 47H176V99H104Z',a,2.5,'#b87742')+
      line('M104 47H176V99H104Z',a,1,'url(#shine-'+id+')')+
      line('M104 73H176V99H104Z',b,1,b+'88')+
      line('M42 73H238','#8edfff',2.7)+
      line('M52 80h26m6 0h6m104 5h26m-20-6h31','#9ce2ff99',1.5)+
      rep(5,i=>ring(63+i*38,106+i%2*7,2+i%2,2+i%2,'#a3e7ff88'))+
      arrow(140,73,140,22,m,4)+arrow(140,73,140,124,r,4)+dot(140,73,4,w),
    stars:()=>glow(64,78,33)+ball(64,78,16,a)+
      line('M88 78H123',a,2,'none',dash)+ball(145,78,22,b)+
      line('M145 56A22 22 0 0 1 145 100Z','#122849',1,'#122849')+
      line('M167 31V124',b,2,'none',dash)+arrow(170,78,214,78,m,3)+
      dot(167,78,4,m)+glow(230,78,20)+line('M230 65L233 75L242 78L233 81L230 91L227 81L218 78L227 75Z',a,1,a)+
      dot(167,31,4,w)+dot(167,124,4,w),
    sky:()=>{
      // The Big Dipper, bowl towards the right.
      const points=[[44,79],[89,58],[121,66],[162,73],[178,103],[237,88],[236,47]];
      return line('M'+[...points,points[3]].join('L'),b,2.5)+
        points.map(([x,y],i)=>glow(x,y,15)+dot(x,y,i===3?3.5:5,i===6?a:w)).join('')+
        [[67,104],[94,86],[173,25],[118,111],[235,111],[200,73],[54,38],[132,28]].map(([x,y])=>dot(x,y,1.6,b)).join('');
    },
    // Equinox seen along the Earth's axis at 36° N. The horizon is an
    // ellipse and the Sun follows the upper semicircle, east to west.
    sunpath:()=>{
      const R=72,y=87,h=R*Math.sin(36*Math.PI/180);
      const x=140-R/2,v=y-R*Math.cos(Math.PI/6);
      return line('M68 87A72 72 0 0 1 212 87',a,3.6)+
        line(`M68 87A72 ${h} 0 0 1 212 87`,b+'99',2,'none',dash)+
        line(`M68 87A72 ${h} 0 0 0 212 87`,b,2.8)+
        line('M68 87H212',b+'88',2,'none',dash)+line(`M140 87L${x} ${v}`,a+'aa',2,'none',dash)+
        dot(140,y,4,w)+glow(x,v,24)+dot(x,v,12,a);
    },
    energy:()=>line('M55 26V36A85 85 0 0 0 225 36V26',c,4)+
      line('M70 36A70 70 0 0 0 210 36',w+'55',2,'none',dash)+
      ball(70,36,13,a)+ball(140,106,13,b)+arrow(163,88,198,63,m),
    // Two borehole logs, same elevation scale. The mint bed is a key layer.
    strata:()=>{
      const log=(x,top,ash)=>{
        const bounds=[top,ash-15,ash,ash+9,ash+24,126];
        return rep(5,i=>{
          const y=bounds[i],height=bounds[i+1]-y;
          const fill=i===2?m:i%2?'#6f829d':'#b78356';
          const pattern=i===2?'':i%2?rep(2,j=>line(`M${x+3} ${y+5+j*5}h40`,'#344561',1.6)):
            rep(Math.floor(height/7),j=>rep(4,k=>dot(x+6+k*10+j%2*4,y+4+j*7,1.4,'#ffe5b3')));
          return line(`M${x} ${y}h46v${height}h-46Z`,fill,1,fill)+pattern;
        })+line(`M${x} ${top}h46V126h-46Z`,w,2);
      };
      return log(56,32,66)+log(178,19,81)+line('M102 66L178 81',m,3,'none',dash);
    },
    light:()=>{
      const t=Math.atan2(72,48),dx=46*Math.tan(Math.asin(Math.sin(t)/1.33));
      return line('M33 74H247V129H33Z',b+'44',1,water)+line('M33 74H247','#87d9ff',2.5)+
        line('M44 82h23m6 0h8m125 6h28','#acf0ff80',1.5)+
        line('M115 57.33A30 30 0 0 1 165 57.33L140 74Z',a+'66',1.5,a+'22')+
        line('M140 14V130',w+'aa',2,'none',dash)+
        beam(arrow(68,26,140,74,a,3.5)+arrow(140,74,212,26,a,3.5)+arrow(140,74,140+dx,120,m,3.5))+
        glow(140,74,21)+dot(140,74,5,w);
    },
    venus:()=>{
      // Apparent radius is inversely proportional to distance. The middle
      // disk is at greatest elongation, where the phase angle is 90°.
      const orbit=.723,scale=26*Math.sqrt(1-orbit*orbit);
      return [[51,14],[121,26],[218,46]].map(([x,R])=>{
        const d=scale/R,cosAlpha=(d*d+orbit*orbit-1)/(2*d*orbit);
        return phase(x,73,R,Math.abs(cosAlpha)<1e-8?0:-R*cosAlpha,a);
      }).join('');
    },
    force:()=>line('M72 32H207V114',w+'88',2.5,'none',dash)+
      arrow(72,114,72,32,b,4)+arrow(72,114,207,114,m,4)+arrow(72,114,207,32,a,4)+dot(72,114,5,w),
    solar:()=>stars+ring(140,72,99,42,c+'99')+ring(140,72,63,25,w+'99')+
      glow(140,72,46)+ball(140,72,21,a)+ball(89.6,87,10,b)+ball(219.2,46.8,13,'#ecaa71'),
    motion:()=>line('M42 110H238',w+'aa',3)+line('M108 61H209V87H108Z',c,3,'#285486')+
      ball(127,98,11,w)+ball(190,98,11,w)+line('M54 67H93M69 81H93',m,3)+arrow(108,38,200,38,a),
    induction:()=>rep(6,i=>ring(157+i*12,79,13,38,a))+line('M49 62H93V96H49Z',b,2,b)+
      line('M93 62H137V96H93Z',r,2,r)+arrow(71,40,136,40,w),
    equation:()=>{
      // 2 H₂ + O₂ → 2 H₂O. Oxygen and hydrogen keep their colours and counts.
      const h=(x,y)=>ball(x,y,9,w),o=(x,y)=>ball(x,y,13,r);
      return rep(2,i=>h(39,51+i*42)+h(56,51+i*42))+line('M75 72H91M83 64V80',w,3)+
        o(112,72)+o(137,72)+arrow(161,72,187,72,a)+
        rep(2,i=>o(222,39+i*53)+h(206,52+i*53)+h(238,52+i*53));
    },
    mass:()=>line('M57 115H223M57 115V22',w+'99',2)+
      line('M57 115L151 35H223',c,4)+line('M151 35V115',w+'66',2,'none',dash)+dot(151,35,7,a),
    electrolysis:()=>beaker(b)+line('M118 64V24H133M147 24H162V64',w,3)+cell(140,24)+
      line('M118 46V99M162 46V99','#8d9db6',9)+line('M162 67V98','#ec9760',12)+
      rep(4,i=>ring(129+i%2*9,94-i*12,4,4,'#dcf383')),
    mitosis:()=>rep(2,i=>ring(90+100*i,72,41,45,c)+
      rep(4,j=>line(`M${75+100*i+j%2*30} ${47+32*Math.floor(j/2)}l0 ${j<2?19:16}`,j%2?r:b,7))),
    front:()=>line('M43 121H237',w+'99',2)+line('M43 57Q86 63 119 121H43Z',b,3,b+'44')+
      arrow(57,105,91,105,b)+arrow(218,107,186,72,r,4)+
      rep(4,i=>line(`M${123+i*13} 86l-6 20`,b,3.5))+
      line('M107 71C79 71 78 39 105 39C111 13 149 8 158 36C176 30 202 70 166 71Z',w,2,'#a9c2db'),
    eclipse:()=>glow(140,73,72)+dot(140,73,46,a)+dot(159,68,45,'#0a1428')+ring(159,68,45,45,'#fed68d55'),
    similar:()=>line('M50 119L130 23L230 119Z',c,3,c+'22')+
      line('M90 71H180L130 23Z',a,3,a+'44')+dot(90,71,4,w)+dot(180,71,4,w),
    circle:()=>{
      const x=50*Math.sin(Math.PI/3),left=140-x,right=140+x;
      return ring(140,72,50,50,w+'aa')+line(`M${left} 97L140 122L${right} 97L140 72Z`,b,3,b+'22')+
        line(`M${left} 97A50 50 0 1 1 ${right} 97`,m,5)+dot(140,72,4,w)+dot(140,122,7,a);
    },
    // Sides 30, 40, 50. The hypotenuse (40,30) has perpendicular (30,-40).
    pythagoras:()=>line('M125 82V52H95V82ZM125 82V122H165V82Z',b,3,b+'44')+
      line('M125 52L165 82L195 42L155 12Z',c,3,c+'44')+line('M125 73H134V82',w,2),
    // P and Q move at equal speeds along equal legs. Area peaks at halfway.
    moving:()=>line('M39 114V30L123 114Z',w,3)+line('M39 72V114H81Z',m,3,m+'55')+
      dot(39,72,7,b)+dot(81,114,7,a)+line('M147 26V114H247',w+'88',2)+
      line('M147 114Q196 -34 245 114',m,3.5)+dot(196,40,6,a),
    chance:()=>rep(10,i=>ball(70+i%5*35,53+Math.floor(i/5)*38,14,i<3?r:b)),
    graph:()=>line('M49 106H231M140 14V128',w+'88',2.5)+
      rep(9,i=>line(`M${60+i*20} 103v6`,w+'aa',1.5))+
      line('M72 23Q140 189 208 23',c,4)+dot(140,106,5,a),
    balance:()=>line('M140 37V120M108 120H172M60 49H220',c,4)+
      line('M86 49L55 92H117ZM194 49L163 92H225Z',w,2)+dot(140,49,7,a)+
      line('M55 92Q86 126 117 92ZM163 92Q194 126 225 92Z',b,2,b+'55'),
    number:()=>line('M43 104H237',w,2.5)+rep(9,i=>line('M'+(52+22*i)+' 97v14',c,3))+
      line('M140 38H206V104H140Z',b,3,b+'33')+line('M140 104H206',m,4)+dot(74,104,5,r)+dot(206,104,7,a)
  };
  const defs=`${id==='lens'?'<linearGradient id="lens-glass"><stop stop-color="#84ceff" stop-opacity=".85"/><stop offset=".35" stop-color="#52b4ff" stop-opacity=".25"/><stop offset=".78" stop-color="#6288ff" stop-opacity=".55"/><stop offset="1" stop-color="#b8faff"/></linearGradient>':''}
    <linearGradient id="water-${id}" x1="0" x2="0" y2="1"><stop stop-color="#358fee" stop-opacity=".7"/><stop offset="1" stop-color="#2465b1" stop-opacity=".15"/></linearGradient>
    <radialGradient id="shine-${id}" cx=".3" cy=".22" r=".82"><stop stop-color="#fff" stop-opacity=".85"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#05152a" stop-opacity=".45"/></radialGradient>
    <radialGradient id="glow-${id}"><stop stop-color="#ffd566" stop-opacity=".8"/><stop offset="1" stop-color="#f7931c" stop-opacity="0"/></radialGradient>`;
  return `<svg aria-hidden="true" viewBox="0 0 280 145"><defs>${defs}</defs>${cards[id]()}</svg>`;
}

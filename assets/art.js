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
  const dash='stroke-dasharray="5 6"';
  const arrow=(x,y,X,Y,col,weight=3)=>{
    const angle=Math.atan2(Y-y,X-x)*180/Math.PI;
    return line(`M${x} ${y}L${X} ${Y}`,col,weight)+
      line('M-10 -5L0 0L-10 5',col,weight,'none',`transform="translate(${X} ${Y}) rotate(${angle})"`);
  };
  const ball=(x,y,radius,col)=>dot(x,y,radius,col)+dot(x,y,radius,'url(#shine-'+id+')');
  const glow=(x,y,radius)=>dot(x,y,radius,'url(#glow-'+id+')');
  const wave=(cycles,amp)=>'M'+rep(81,i=>(48+i*2.3)+' '+(72-amp*Math.sin(i*Math.PI*cycles/40)).toFixed(1)+' ');
  const beaker=fluid=>line('M84 27H95V101Q95 118 112 118H168Q185 118 185 101V27H196',w,3.5)+
    line('M100 62H180V101Q180 113 168 113H112Q100 113 100 101Z',fluid,1,fluid+'42')+
    line('M100 62H180',fluid,3)+line('M96 44H106M96 56H102M96 68H106M96 80H102M96 92H106',w,2);
  const stars=[[54,52],[78,91],[198,35],[217,83],[188,118],[99,26]].map(([x,y],i)=>dot(x,y,1+i%3*.65,w)).join('');
  // A projected half-lit sphere has a semicircular limb and an elliptical terminator.
  const phase=(x,y,R,rx,col)=>dot(x,y,R,'#1a2942')+ring(x,y,R,R,col+'55')+
    line(`M${x} ${y-R}a${R} ${R} 0 0 1 0 ${2*R}a${Math.abs(rx)} ${R} 0 0 ${rx<0?1:0} 0 ${-2*R}Z`,col,1.5,col);
  const cell=(x,y)=>line(`M${x-7} ${y-14}v28`,w,3)+line(`M${x+7} ${y-8}v16`,w,5);
  const cards={
    circuit:()=>line('M120 42H62V108H133M147 108H218V42H160',b,3.6)+
      cell(140,108)+glow(140,42,40)+dot(140,42,20,'#ffce70')+ring(140,42,20,20,'#fffae3')+
      line('M126 28L154 56M154 28L126 56','#975321',3.4)+
      dot(62,78,4,m)+dot(185,108,4,m)+dot(218,57,4,m),
    // Six identical particles in each state, separated rather than stacked.
    particle:()=>rep(6,i=>ball(55+i%2*19,56+Math.floor(i/2)*19,8,c))+
      arrow(91,75,111,75,w)+rep(6,i=>ball(...[[129,85],[144,94],[160,86],[129,67],[145,74],[146,56]][i],8,c))+
      arrow(177,75,197,75,w)+rep(6,i=>ball(...[[209,31],[237,45],[215,65],[241,80],[207,100],[235,115]][i],8,c)),
    photo:()=>glow(88,40,34)+dot(88,40,13,a)+
      line('M133 117Q123 41 214 27Q216 114 133 117Z',m,3,'#187e63')+
      line('M133 117Q63 111 64 65Q121 59 133 117Z',c,3,'#215e52')+
      line('M129 127Q145 84 195 47M135 111L81 77M158 85L158 63M154 90L182 86',w,3),
    moon:()=>stars+phase(140,73,47,20,'#ffe0a1')+
      dot(172,58,5,'#ddad6f')+dot(167,95,7,'#ebbf80')+dot(179,82,3,'#ddad6f'),
    sound:()=>line('M43 72H237',w+'66',2)+line(wave(2,34),m,3)+line(wave(4,34),b,3.5),
    solubility:()=>beaker(c)+rep(6,i=>dot(116+i%3*24,71+(i%2)*8+Math.floor(i/3)*10,3.3,c))+
      line('M113 112L124 98L136 112L152 92L170 112Z','#eadbff',2,'#ac80ee'),
    neutral:()=>beaker(b)+line('M135 24Q119 44 135 47Q151 44 135 24Z',a,2,a)+
      dot(124,83,13,r)+dot(157,95,13,b)+line('M118 83H130M124 77V89M151 95H163','#0a2134',3),
    blood:()=>line('M140 120C126 110 66 74 97 43Q118 25 140 51Q162 25 183 43C214 74 154 110 140 120Z',r,2.5,'#cc4c65')+
      arrow(80,101,76,57,b)+arrow(202,49,206,93,r)+line('M101 76H125L135 59L146 91L155 76H178',w,3.5),
    weather:()=>line('M141 18C129 39 102 64 102 85A39 39 0 0 0 180 85C180 62 152 40 141 18Z',b,3,'#287db7')+
      line('M117 86Q119 105 136 108','#b0eeff',5)+line('M198 38V90',w,15)+dot(198,94,15,w)+
      line('M198 60V95',r,7)+dot(198,94,10,r),
    lens:()=>line('M39 72H241',w+'77',2,'none',dash)+
      line('M140 17Q181 72 140 127Q99 72 140 17Z',b,3,'#75badd55')+
      line('M47 38H140L228 106M47 106H140L228 38M47 72H228',a,3)+dot(184,72,5,w)+dot(96,72,4,b),
    battery:()=>line('M68 47V116H212V47',w,3)+line('M73 68H207V111H73Z',b,1,b+'44')+
      line('M140 56V115',w,3,'none',dash)+line('M98 76V31H121M159 31H182V76',w,3)+
      line('M98 56V98','#c8d5e7',13)+line('M182 56V98','#ed9569',13)+line('M121 21H159V41H121Z',a,3,'#574025'),
    gene:()=>rep(15,i=>{const x=59+i*11,y=Math.sin((x-48)*Math.PI/46)*33;return line(`M${x} ${72-y}v${2*y}`,w+'99',2.5)})+
      line(wave(2,33),c,5)+line(wave(2,-33),b,5),
    quake:()=>line('M37 72H243',w+'55',2)+line('M40 72H68L75 65L81 82L88 58L98 86L108 67L119 76L128 24L139 121L151 41L162 93L174 59L185 81L194 68L202 72H240',c,3.6),
    pressure:()=>line('M53 73H227V123H53Z',b,1,'#194b79')+line('M53 73H227',b,3)+
      line('M104 47H176V99H104Z',a,3,'#986538')+line('M104 73H176V99H104Z',b,1,b+'55')+
      dot(140,73,4,w)+arrow(140,73,140,24,m,4)+arrow(140,73,140,122,r,4),
    sunpath:()=>ring(140,105,90,14,b)+line('M50 105Q140 -45 230 105',c,3)+
      glow(185,48.75,32)+dot(185,48.75,14,a)+line('M59 105Q140 28 221 105',w+'77',2,'none',dash),
    energy:()=>line('M55 26V36A85 85 0 0 0 225 36V26',c,4)+
      line('M70 36A70 70 0 0 0 210 36',w+'55',2,'none',dash)+
      ball(70,36,13,a)+ball(140,106,13,b)+arrow(166,96,193,77,m),
    strata:()=>rep(5,i=>line(`M58 ${49+i*18}l104 -23`,[a,'#bd825f',w,'#bf8668','#f7af6a'][i],16))+
      rep(5,i=>line(`M190 ${38+i*18}h30`,[a,'#bd825f',w,'#bf8668','#f7af6a'][i],16)),
    light:()=>{
      const t=Math.atan2(72,48),dx=46*Math.tan(Math.asin(Math.sin(t)/1.33));
      return line('M45 74H235V120H45Z',b+'44',1,b+'22')+line('M45 74H235',b,3)+
        line('M140 16V130',w+'99',2,'none',dash)+line('M68 26L140 74L212 26',a,3.5)+
        line(`M140 74l${dx} 46`,m,3.5)+dot(140,74,5,w);
    },
    venus:()=>phase(75,73,20,-14,a)+phase(138,73,31,0,a)+phase(216,73,44,24,a),
    force:()=>line('M72 32H207V114',w+'88',2.5,'none',dash)+
      arrow(72,114,72,32,b,4)+arrow(72,114,207,114,c,4)+arrow(72,114,207,32,a,4)+dot(72,114,5,w),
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
    mitosis:()=>rep(2,i=>ring(96+88*i,72,41,45,c)+
      rep(4,j=>line(`M${81+88*i+j%2*30} ${47+32*Math.floor(j/2)}l0 ${j<2?19:16}`,j%2?r:b,7))),
    front:()=>line('M48 119H232',w+'77',2)+line('M48 56Q94 62 139 119H48Z',b,3,b+'33')+
      arrow(66,102,105,102,b)+arrow(195,108,171,76,r)+
      rep(5,i=>line(`M${126+i*12} 75l-6 14`,b,3))+
      line('M111 64C82 64 85 32 110 36C119 4 161 14 162 36C192 25 207 64 181 64Z',w,2,'#b9d4e7'),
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
    moving:()=>line('M39 35H123V109H39Z',w,3)+line('M39 35L123 72L39 109Z',c,3,c+'33')+
      dot(123,72,6,a)+line('M147 35V109H247',w+'88',2)+line('M147 109L181 46H211L245 109',a,3.5)+dot(196,46,5,w),
    chance:()=>rep(10,i=>ball(70+i%5*35,53+Math.floor(i/5)*38,14,i<3?r:b)),
    graph:()=>line('M49 106H231M140 14V128',w+'88',2.5)+
      line('M72 23Q140 189 208 23',c,4)+dot(140,106,5,a),
    balance:()=>line('M140 37V120M108 120H172M60 49H220',c,4)+
      line('M86 49L55 92H117ZM194 49L163 92H225Z',w,2)+dot(140,49,7,a)+
      line('M55 92Q86 126 117 92ZM163 92Q194 126 225 92Z',b,2,b+'55'),
    number:()=>line('M43 104H237',w,2.5)+rep(9,i=>line('M'+(52+22*i)+' 97v14',c,3))+
      line('M96 38H162V104H96Z',b,3,b+'33')+dot(162,104,7,a)
  };
  const defs=`<radialGradient id="shine-${id}" cx=".3" cy=".22" r=".82"><stop stop-color="#fff" stop-opacity=".85"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#05152a" stop-opacity=".45"/></radialGradient>
    <radialGradient id="glow-${id}"><stop stop-color="#ffd566" stop-opacity=".8"/><stop offset="1" stop-color="#f7931c" stop-opacity="0"/></radialGradient>`;
  return `<svg aria-hidden="true" viewBox="0 0 280 145"><defs>${defs}</defs>${cards[id]()}</svg>`;
}

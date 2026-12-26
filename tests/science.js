// Run in the lesson's browser context so tests exercise the actual models.
(id)=>{
  const close=(a,b,tol=1e-6)=>{if(!(Math.abs(a-b)<tol))throw Error(id+' '+a+' expected '+b)};
  const slider=(id,n)=>{const e=document.getElementById(id);e.value=n;e.dispatchEvent(new Event('input'))};
  const click=s=>document.querySelector(s).click();
  const value=id=>parseFloat(document.getElementById(id).textContent);
  switch(id){
    case 'heat':{
      close(model.A.joules,7200);close(model.B.joules,7200);
      close(model.A.temp,20+7200/420);close(model.B.temp,model.A.temp);
      slider('massB',200);close(model.A.rise,2*model.B.rise);
      for(const power of [10,35,60])for(const seconds of [0,30,240,360])for(const mass of [100,250,300]){
        Object.assign(params,{powerA:power,timeA:seconds,massA:mass});refresh();
        close(model.A.joules,power*seconds);
        close((model.A.temp-20)*4.2*mass,power*seconds);
        const area=cv.querySelector('rect[stroke="'+mint+'"]');
        close(area.width.baseVal.value*area.height.baseVal.value,200/360*1.4*power*seconds,.01);
      }
      params.elapsed=270;refresh();close(model.B.seconds,240);close(model.A.seconds,270);
      break;
    }
    case 'ratio':{
      close(model.rate,1.25);click('#basis button:last-child');close(model.rate,.8);
      for(const base of [10,35,80,200])for(const part of [10,30,100,200]){
        Object.assign(params,{amountA:part,amountB:base});refresh();
        close(model.rate,part/base);
        const lengths=[...cv.querySelectorAll('rect')].map(e=>e.width.baseVal.value);
        close(lengths[1]/lengths[3],part/base,.0001);
      }
      for(const mode of [1,2])for(const percent of [25,55,100,125,200]){
        Object.assign(params,{mode,percent});refresh();
        close(model.part/model.base,percent/100);
        if(mode===1)close(model.base,80);
        else close(model.part,100);
      }
      break;
    }
    case 'journey':{
      close(model.event,4);
      click('.controls .cbtn:not(.warm)');close(model.a,240);close(model.b,240);
      click('#mode button:nth-child(2)');close(model.event,6);
      slider('rest',4);close(model.event,2+300/90);
      slider('rest',0);slider('speedB',60);
      if(model.event!==null)throw Error('false catch');
      click('#mode button:last-child');slider('speedB',120);close(model.average,80);
      slider('rest',5);close(model.average,60);close(model.end,20);
      slider('time',13);close(model.a,600);
      slider('time',20);close(model.a,0);
      break;
    }
    case 'energy':
      for(mode of ['coaster','pend','fall'])for(h0 of [2,5,8,10])for(fric of [false,true]){
        resetSim();let biggest=0;
        for(let n=0;n<1600;n++){
          phys(1/50);
          const {U,K,Q}=energies();
          close(U+K+Q,E0(),1e-5);
          if(!fric)close(Q,0,1e-5);
          biggest=Math.max(biggest,K);
        }
        if(!fric&&biggest<0.8*E0())throw Error(mode+' stuck '+h0);
      }
      break;
    case 'force':
      setPreset('right');updateData();close(mag({x:F1.x+F2.x,y:F1.y+F2.y}),5);
      click('[data-m=slope]');slider('ang',30);slider('wt',10);updateData();close(value('dS'),5);close(value('dC'),8.66);break;
    case 'quake':
      slider('dist',120);slider('vs',2.5);slider('vp',8);close(tP(),15);close(tS(),48);close(tDur(),33);
      if(tS()>TMAX)throw Error('graph');tQ=50;drawMap();drawGraph();break;
    case 'pressure':
      updateData();close(value('dP'),3000);click('[data-m=water]');updateData();close(value('dWP'),4900);
      click('[data-m=buoy]');slider('ds',0.5);for(let i=0;i<800;i++)physBuoy(.01);
      close(buoyCalc().sub,.5,.005);slider('ds',1);close(buoyCalc().Fb,9.8);break;
    case 'sunpath':
      for(const [phi,season,alt] of [[0,1,66.6],[26,1,87.4],[36,0,54],[36,3,30.6]]){
        lat=phi;sea=season;tm=12;updateData();close(value('dNoon'),alt);close(altNow(),alt);
      }
      lat=36;projectionMode='axis';
      for(const projection of ["east","axis","dome"]){
        projectionMode=projection;
        for(const phi of [0,26,36,60,70,90]){
          lat=phi;
          const {project,x,y,R,angle}=camera();
          for(const dec of [0,23.4,-23.4]){
            const half=dayHalf(phi,dec);
            if(half===0||half===12||phi===90)continue;
            for(const h of [12-half,12+half]){
              const v=sunVec(phi,dec,h);
              close(v.U,0);close(v.E**2+v.N**2,1);
              const [u,w]=project(v);
              if(angle)close(((u-x)/R)**2+((w-y)/(R*Math.sin(angle)))**2,1);
              else close(w,y);
            }
          }
        }
      }
      lat=36;projectionMode='axis';
      if(!(dayHalf(lat,23.4)>6&&dayHalf(lat,-23.4)<6))throw Error('seasons');
      for(const dec of [0,23.4,-23.4]){
        const {project,x,y,R}=camera();
        const half=dayHalf(lat,dec);
        for(const hour of [12-half,10,12,15,12+half]){
          const [u,v]=project(sunVec(lat,dec,hour));
          close(Math.hypot(u-x,v-y),R*Math.cos(dec*Math.PI/180));
        }
        close(sunVec(lat,dec,12+half).U,0);
      }
      close(dayHalf(36,0),6);projectionMode='east';
      for(const dec of [-23.4,0,23.4]){
        const {project,x,y,R,angle}=camera();
        const [u,v]=project(sunVec(36,dec,12));
        close(((u-x)/R)**2+((v-y)/(R*Math.cos(angle)))**2,1);
        if(!(u<x&&project(sunVec(36,dec,9))[1]>project(sunVec(36,dec,15))[1]))throw Error('east view');
      }
      close(dayHalf(70,-23.4),0);close(dayHalf(70,23.4),12);if(fmtTm(11.999)!=='12:00')throw Error('time');break;
    case 'sound':
      close(monoF(),220);slider('ln',50);close(monoF(),440);slider('fq',800);close(fq,800);break;
    case 'solubility':
      slider('tp',20);close(calc().cry,28.4);close(calc().conc,3160/131.6);
      for(sub=0;sub<4;sub++)for(temp=0;temp<=80;temp++){const {dis,cry}=calc();close(dis+cry,amt)}
      sub=0;break;
    case 'lens':
      for(const [a,b] of [[16,16],[4,-8],[8.1,648],[7.9,-632]]){slider('aDist',a);close(compute().b,b)}
      slider('aDist',8);if(!compute().noImg)throw Error('focus');break;
    case 'circuit':
      slider('volt',6);slider('r1',20);slider('r2',30);
      for(const [i,r] of [20,50,12,35,15].entries()){
        document.querySelectorAll('#modeSeg button')[i].click();const c=build();close(c.Rtot,r);close(c.Itot,6/r);
        close(c.bulbs.reduce((v,b)=>v+b.P,0),6*c.Itot);
        close(parseFloat(document.querySelector('#currentValue').textContent),Number(fmtA(c.Itot)));
        for(const [w,h] of [[302,210],[375,230],[540,270],[740,540],[1600,800]]){
          const {x,y,scale,unit}=layoutCircuit(c,w,h);
          const margin=Math.min(x+150*scale,w-x-520*scale);
          if(margin<.1*w)throw Error('side margin '+mode);
          const wireWidth=360*scale;
          if(mode==='single'&&wireWidth>.65*w)throw Error('oversized loop');
          const top=y+scale*(c.bulbs[0].y-unit*(mode==='single'?17:37));
          const bottom=y+scale*(c.battery.y+unit*35);
          if(top<8||bottom>h-8)throw Error('vertical margin '+mode);
        }
      }
      click('#tgSw');updateMeter(build());close(build().Itot,0);close(value('oV'),0);break;
    case 'battery':
      for(const i of [1,0]){click('[data-on="'+i+'"]');close(Number(state.on),i);if(!document.querySelector('#mV').textContent.includes('1.1'))throw Error('emf')}
      break;
    case 'moon':
      for(let j=0;j<4;j++){
        click('#phaseSteps button:nth-child('+(j+1)+')');close(ageFrac(),j/4);
      }
      for(const a of [0,.25,.5,.75,1]){close(litFrac(a),1-Math.abs(2*a-1));close(elong(a),Math.min(a,1-a)*360)}
      break;
    case 'venus':
      close(litFrac(venusPos(0)),1);close(litFrac(venusPos(SYNODIC/2)),0);
      close(litFrac(venusPos(phaseDays[1])),.5);
      const checkIllumination=right=>{
        draw();
        const pixel=(x,y)=>ctx.getImageData(Math.floor((ox+x*scale)*DPR),Math.floor((oy+y*scale)*DPR),1,1).data[0];
        // Compare the lit half of the main disk and the middle comparison disk.
        for(const [y,offset] of [[GP.y,15],[383,7]]){
          const delta=pixel(GP.x+offset,y)-pixel(GP.x-offset,y);
          if((right?delta:-delta)<100)throw Error('Venus illumination at '+y);
        }
      };
      click('[data-phase="1"]');checkIllumination(true);
      const evening=venusPos(state.day);
      click('#mirror');checkIllumination(false);
      const morning=venusPos(state.day);
      close(distAU(evening),distAU(morning));close(litFrac(morning),.5);
      if(litRight(evening)===litRight(morning))throw Error('lit side');
      const poses=phaseDays.map(venusPos);
      for(let j=1;j<poses.length;j++){
        if(!(distAU(poses[j])<distAU(poses[j-1])&&litFrac(poses[j])<litFrac(poses[j-1])))throw Error('phase order');
      }
      close(distAU(venusPos(SYNODIC/2)),.277);close(elongDeg(venusPos(SYNODIC*(.5-Math.acos(dV)/TAU))),46.31,.1);break;
    case 'solar':
      close(PLANETS.length,8);close(PLANETS[2].period,365.25);select(4);close(state.selected,4);select(-2);break;
    case 'particle':
      for(const [q,t] of [[0,-20],[42,0],[257,0],[376,0],[586,50],[796,100],[3000,100],[3093,120]]){
        slider('heat',q);close(model.temp,t);
      }
      close(model.gas,36);break;
    case 'photo':
      slider('light',0);close(model.net,-2);slider('light',20);close(model.net,0);slider('light',100);close(model.net,6);
      click('#carbon button');close(model.net,1);break;
    case 'gene':
      for(let a=0;a<3;a++)for(let b=0;b<3;b++){
        click('#first button:nth-child('+(a+1)+')');click('#second button:nth-child('+(b+1)+')');
        close(model.prob,1-a*b/4);
        const cell=cv.querySelector('rect').getBBox();
        const headings=cv.querySelectorAll('#geneHeaders text');
        for(let i=0;i<4;i++){
          const label=headings[i].getBBox();
          const gap=i%2?cell.x-label.x-label.width:cell.y-label.y-label.height;
          if(gap<8)throw Error('gene heading too close to grid: '+gap);
        }
      }
      break;
    case 'stars':{
      const {model}=directions;
      // For an equatorial star the time from rising to transit is 6 h.
      for(let month=0;month<12;month++){
        for(let star=0;star<12;star++){
          const t=(star-month+12)*2;
          for(const [dt,az,alt] of [[-6,-90,0],[0,0,54],[6,90,0]]){
            const v=model((t+dt)%24,month,star);
            close(v.az,az);close(v.altitude,alt);close(v.transit,t%24);
            if(!v.above)throw Error('horizon');
          }
          for(let h=0;h<24;h++){
            const v=model(h,month,star);
            close(v.south,model((h+2)%24,(month+11)%12,star).south);
            close(v.east,(v.south+3)%12);close(v.west,(v.south+9)%12);
            if(v.above!==(v.altitude>=-1e-6))throw Error('visibility');
          }
        }
      }
      for(const [h,e,s,w] of [[18,0,9,6],[0,3,0,9],[6,6,3,0],[12,9,6,3]]){
        const v=model(h,0,0);
        close(v.east,e);close(v.south,s);close(v.west,w);
      }
      break;
    }
    case 'sky':{
      // Topocentric, no refraction. PyEphem, Tokyo, 2026-01-15 22:00 JST.
      const ms=Date.UTC(2026,0,15,13);
      const night=Sky.calculate(ms,3);
      for(const [id,az,alt] of [['Moon',57.975,-76.988],['Sun',293.794,-61.819],
        ['Jupiter',120.076,67.158],['2491',165.9,36.384],['424',359.474,36.133]]){
        const o=night.byId[id];
        close(o.az,az,.1);close(o.alt,alt,.1);close(+o.shown,+(alt>0));
      }
      const day=Sky.calculate(ms-36000000,3);
      if(!day.byId.Sun.shown||day.objects.some(o=>o.shown&&!o.body))throw Error('daylight');
      if(!Sky.figures.every(([, ...lines])=>lines.flat().every(id=>night.byId[id])))throw Error('unknown star');
      const all=Sky.projection(400,400,4);
      close(all(90,0).x,30);close(all(0,0).y,30);close(all(180,90).y,200);
      for(let i=0;i<4;i++){
        const project=Sky.projection(400,300,i);
        if(!(project(i*90-30,20).x<200&&project(i*90+30,20).x>200))throw Error('mirrored sky');
      }
      sky.change({ms:Date.UTC(2024,0,31,14,55)});click('#nextMonth');
      if(document.querySelector('#date').value!=='2024-02-29')throw Error('leap year');
      click('#later');close(sky.state.ms,Date.UTC(2024,1,29,15,55));
      break;
    }
    case 'blood':
      document.querySelector('[data-stop="0"]').dispatchEvent(new MouseEvent('click',{bubbles:true}));
      for(const [i,road] of roads.entries()){
        const end=road.getPointAtLength(lengths[i]),start=roads[(i+1)%count].getPointAtLength(0);
        close(end.x,start.x,.01);close(end.y,start.y,.01);
      }
      for(let i=0;i<10;i++){
        close(params.index,i);close(+model.rich,+(i>=3&&i<=7));actions[0].click();
      }
      close(params.index,0);
      for(let i=9;i>=0;i--){
        document.querySelector('[data-stop="'+i+'"]').dispatchEvent(new MouseEvent('click',{bubbles:true}));close(params.index,i);
        if(!document.querySelector('.summary').textContent.endsWith(stops[(i+1)%10][0]))throw Error('next organ');
      }
      break;
    case 'neutral':
      slider('acid',20);slider('base',10);close(model.h,2);close(model.oh,0);close(model.n,2);
      slider('base',20);close(model.h+model.oh,0);slider('base',40);close(model.oh,4);break;
    case 'weather':
      slider('temp',20);slider('water',17.3);close(model.humidity,100);close(model.dew,20);
      slider('temp',10);close(model.liquid,7.9);slider('temp',30);close(model.humidity,1730/30.4);
      for(const water of [5,11.2,23,30])for(const temp of [0,4.5,12,20,30,40]){
        Object.assign(params,{water,temp});refresh();
        close(model.liquid+model.humidity*model.sat/100,water);
        close(saturation(model.dew),water);
        if(model.humidity>100.00001||model.liquid<0)throw Error('humidity');
      }break;
    case 'motion':
      slider('acc',2);slider('time',5);close(model.distance,30);close(model.speed,11);
      slider('acc',0);close(model.distance,5);break;
    case 'light':
      slider('angle',30);close(model.out,22.08,.1);click('#side button:last-child');slider('angle',49);
      if(model.out!==null)throw Error('total reflection');slider('angle',0);close(model.out,0);break;
    case 'strata':
      slider('site',100);slider('slope',-10);close(model.ash,12);close(model.depth,33);
      slider('slope',10);close(model.ash,32);close(model.depth,13);
      for(const site of [10,30,60,100])for(const slope of [-10,-5,0,5,10])for(const level of [0,1,2]){
        Object.assign(params,{level,site,slope});refresh();
        close(model.ash+model.depth,40+site/20);
        close(model.yB-model.yA,5.2*(level===1?model.depth-18:22-model.ash));
        if(level===1&&cv.querySelector('path[stroke-dasharray]'))throw Error('false slope in depth view');
        if(level===2)close(model.xB-model.xA,site*4.32);
      }break;
    case 'number':
      for(let area=0;area<=16;area++){
        slider('area',area);
        close(model.value,Math.sqrt(area));close((model.x-model.origin)/model.unit,Math.sqrt(area));
      }
      click('#kind button');close(model.value,.75);
      for(const rangeMode of [0,1,2]){
        click('#rangeMode button:nth-child('+(rangeMode+1)+')');
        for(let d=1;d<=8;d++){
          slider('denominator',d);
          const input=document.getElementById('numerator');
          close(+input.max,[1,2,8][rangeMode]*d);
          for(const n of rangeMode?[+input.min,-1,0,1,+input.max]:Array.from({length:d+1},(_,j)=>j)){
            slider('numerator',n);
            close(model.value,n/d);
            const pos=+cv.querySelector('[data-grip="value"] circle').getAttribute('cx');
            close(pos,model.origin+model.unit*n/d);
            if(n===+input.max)close(pos,540);
            if(n===+input.min)close(pos,60);
            const portion=cv.querySelector('#portion rect');
            if(n){
              close(+portion.getAttribute('width'),Math.abs(n/d)*model.unit);
              close(+portion.getAttribute('x'),Math.min(pos,model.origin));
            }else if(portion)throw Error('zero bar');
          }
        }
      }break;
    case 'graph':
      close(model.y,-3);close(model.roots[0],4);click('#power button:last-child');
      if(document.getElementById('b').offsetWidth)throw Error('quadratic intercept');
      slider('x',2);
      for(const a of [-3,-2,-.5,0,.25,.5,1,2,3]){
        slider('a',a);close(model.limit,12);close(model.intercept,0);close(model.y,4*a);
        const marker=document.querySelector('g[data-grip=point] circle');
        close(+marker.getAttribute('cy'),191-4*a*10.5);
        slider('x',-2);close(model.y,4*a);slider('x',0);close(model.y,0);slider('x',2);
      }
      slider('x',5);close(model.y,75);close(model.limit,12);
      click('#scale button:last-child');close(model.limit,80);close(model.y,75);
      click('#power button');close(model.intercept,-4);break;
    case 'balance':
      for(let i=0;i<4;i++){
        actions[0].click();actions[1].click();actions[2].click();close(model.left,1);close(model.right,model.x);actions[3].click();
      }
      break;
    case 'induction': {
      close(model.emf,0);
      const move=(a,b,pole,turns)=>{
        previous=a;stamp=performance.now()-135;
        Object.assign(params,{pole,turns,position:b});refresh();return model.emf;
      };
      const v=move(75,80,0,0);
      if(v<=0)throw Error('approach');
      close(move(80,75,0,0),-v);
      close(move(75,80,1,0),-v);
      close(move(75,80,0,2),3*v);
      close(move(80,80,0,2),0);
      break;
    }
    case 'equation':
      for(const [reaction,[first,second,product]] of [[2,1,2],[1,3,2],[2,1,2]].entries()){
        Object.assign(params,{reaction,first,second,product});refresh();
        close(+model.minimal,1);close(+model.balanced,1);
        params.second++;refresh();close(+model.balanced,0);
      }
      Object.assign(params,{reaction:0,first:4,second:2,product:4});refresh();
      close(+model.minimal,0);close(+model.balanced,1);break;
    case 'mass':
      for(const metal of [0,1])for(const amount of [0,1.25,3,8,12])for(const oxygen of [.5,2,8]){
        Object.assign(params,{metal,amount,oxygen});refresh();
        const {used,ox,left,extra,product}=model;
        close(used,(metal?1.5:4)*ox);close(left*extra,0);
        close(product+left+extra,amount+oxygen);
        close(used+left,amount);close(ox+extra,oxygen);
      }break;
    case 'electrolysis':
      for(const polarity of [0,1])for(let units=2;units<=6;units++)for(let step=0;step<=units;step++){
        Object.assign(params,{polarity,units,step});refresh();
        close(model.cu+model.deposit,units);close(model.cl+model.gas*2,2*units);
        close(2*model.cu-model.cl,0);close(model.electrons,2*step);
      }break;
    case 'mitosis':
      for(const pairs of [0,1,2]){
        click('#pairs button:nth-child('+(pairs+1)+')');
        const n=2+2*pairs;
        for(let phase=1;phase<=5;phase++){
          slider('phase',phase);
          close(model.n,n);close(model.dna,(phase===1?1:2)*n);
          close(model.perSide,phase>=4?n:0);close(model.cells,phase===5?2:1);
          close(model.perCell,phase===4?2*n:n);
          close(cv.querySelectorAll('[data-copy]').length,model.dna);
          for(let j=0;j<n;j++){
            const copies=cv.querySelectorAll('[data-copy="'+j+'"] path');
            close(copies.length,phase===1?1:2);
            if(phase===1)continue;
            const [left,right]=[...copies].map(p=>p.getBBox().x);
            if(copies[0].getAttribute('stroke')!==copies[1].getAttribute('stroke'))throw Error('lost color');
            if(phase>=4&&!(left<300&&right>300))throw Error('sisters on same side');
          }
          const step=phase+' / 5';
          if(byId('stepNumber').textContent!==step||byId('phase').nextElementSibling.textContent!==step)
            throw Error('step mismatch');
          if(!byId('cellCount').textContent.includes(model.cells+' 個'))throw Error('cell count');
        }
      }
      click('#focus button:last-child');
      for(let i=1;i<=4;i++){
        click('#cycles button:nth-child('+i+')');
        close(model.cells,2**i);
        if(byId('phase').offsetWidth)throw Error('mixed time scales');
      }
      click('#focus button');close(params.phase,5);close(model.cells,2);
      break;
    case 'front':
      for(const kind of [0,1]){
        Object.assign(params,{kind,time:-9,speed:30,difference:8});refresh();
        close(model.temp,kind?16:24);close(model.duration,kind?6:1.2);
        slider('time',-.3);close(+model.rain,1);
        slider('time',1);close(+model.rain,0);slider('time',9);close(model.temp,kind?24:16);
        slider('speed',50);close(model.duration,kind?3.6:.72);
        for(const speed of [20,35,50]){
          const from=-(kind?180:12)/speed,to=(kind?0:24)/speed;
          for(const time of [from-.01,from,0,to,to+.01]){
            Object.assign(params,{speed,time});refresh();
            close(+model.rain,+(time>=from&&time<=to));
            close(model.duration,to-from);
            if(!time){close(model.f,300);close(model.temp,20)}
          }
        }
      }break;
    case 'eclipse':
      for(const [type,disc,offset,phase] of [[0,0,0,'金環日食'],[0,1,0,'皆既日食'],[0,0,10,'部分日食'],[0,0,31,'日食なし'],[1,1,26.5,'皆既月食'],[1,1,27,'部分月食'],[1,1,57.5,'半影月食'],[1,1,89.5,'月食なし']]){
        Object.assign(params,{type,disc,offset,travel:0});refresh();
        if(model.phase!==phase)throw Error(model.phase+' != '+phase);
        const position=name=>+Array.from(cv.querySelectorAll('text')).find(t=>t.textContent===name).getAttribute('x');
        const order=type?['太陽','地球','月']:['太陽','月','地球'];
        if(!(position(order[0])<position(order[1])&&position(order[1])<position(order[2])))throw Error('eclipse alignment');
        if(!cv.textContent.includes(type?'地球の影':'月の影')||!cv.textContent.includes(phase))throw Error('shadow or phase');
        Object.assign(params,{travel:-offset,offset:0});refresh();
        if(model.phase!==phase)throw Error('horizontal offset');
      }break;
    case 'circle':
      for(const arc of [20,40,120,179,180,181,240,270,300,340])for(const point of [-100,-30,0,45,100]){
        Object.assign(params,{arc,point,other:false});refresh();
        const {A,B,inscribed}=model;
        close(inscribed,arc/2);
        close(document.getElementById('selectedArc').getTotalLength(),149*Math.PI*arc/180,1);
        actions[1].click();
        close(model.inscribed+inscribed,180);
        for(const i of [0,1]){close(model.A[i],A[i]);close(model.B[i],B[i])}
        close(document.getElementById('selectedArc').getTotalLength(),149*Math.PI*(360-arc)/180,1);
      }break;
    case 'similar':
      for(const ratio of [2,5,7.5,9])for(const height of [4,8]){
        Object.assign(params,{ratio,height});refresh();
        close(model.area,5*height);close(model.small,ratio*height*ratio/20);
      }break;
    case 'pythagoras':
      for(let a=2;a<=9;a++)for(let b=2;b<=9;b++){
        for(const proof of [0,1]){
          Object.assign(params,{a,b,proof});refresh();close(model.c,Math.hypot(a,b));
          if(proof&&cv.querySelectorAll('g path').length!==9)throw Error('rearranged triangles');
        }
      }break;
    case 'moving':
      for(const pace of [0,1])for(const [d,A] of [[0,0],[3,9],[7,21],[12,21],[13,21],[18,6],[20,0]]){
        Object.assign(params,{pace,elapsed:d/(pace+1)});refresh();
        close(model.area,A);close(model.end,20/(pace+1));
      }
      for(const pace of [0,1,2]){
        // 4-3-5 right triangle. P covers half the hypotenuse after 6.5 cm.
        Object.assign(params,{shape:1,width:4,height:3,pace,elapsed:6.5/(pace+1)});refresh();
        close(model.end,9/(pace+1));close(model.dx,2);close(model.dy,1.5);close(model.area,3);
        for(const shape of [0,1])for(const route of [0,1,2])for(const paceQ of [0,1,2]){
          const p=pace+1,q=paceQ+1,L=shape&&route===2?5:3;
          const end=Math.min(4/p,L/q),peak=route===1?end:Math.min(end,L/(2*q));
          Object.assign(params,{shape,route,pair:1,paceQ});
          for(const elapsed of [0,end/4,peak,end,end+1]){
            params.elapsed=elapsed;refresh();
            const t=Math.min(end,elapsed),y=3*(route===1?q*t/L:1-q*t/L);
            close(model.end,end);close(model.peak,peak);close(model.qy,y);
            close(model.area,Math.abs(model.dx*model.qy-model.dy*model.qx)/2);
            close(model.area,p*t*y/2);
            if(model.area>model.cap+1e-8)throw Error('peak');
            const {P,Q}=experiment(params);
            close(P.nearest(...P.at(t)),t);close(Q.nearest(...Q.at(t)),t);
          }
        }
        params.pair=0;
      }break;
    case 'chance':
      for(const red of [0,3,10]){
        slider('red',red);close(model.n,0);
        draw(1000);refresh();close(model.p,red/10);close(model.n,1000);close(model.f,model.hits/1000);
        if(red!==3)close(model.f,model.p);
        draw(9500);refresh();close(model.n,10000);
      }break;
    default:throw Error('missing test '+id);
  }
}

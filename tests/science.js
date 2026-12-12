// Run in the lesson's browser context so tests exercise the actual models.
(id)=>{
  const close=(a,b,tol=1e-6)=>{if(!(Math.abs(a-b)<tol))throw Error(id+' '+a+' expected '+b)};
  const slider=(id,n)=>{const e=document.getElementById(id);e.value=n;e.dispatchEvent(new Event('input'))};
  const click=s=>document.querySelector(s).click();
  const value=id=>parseFloat(document.getElementById(id).textContent);
  switch(id){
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
      }
      click('#tgSw');updateMeter(build());close(build().Itot,0);close(value('oV'),0);break;
    case 'battery':
      for(const i of [1,0]){click('[data-on="'+i+'"]');close(Number(state.on),i);if(!document.querySelector('#mV').textContent.includes('1.1'))throw Error('emf')}
      break;
    case 'moon':
      for(const a of [0,.25,.5,.75,1]){close(litFrac(a),1-Math.abs(2*a-1));close(elong(a),Math.min(a,1-a)*360)}
      break;
    case 'venus':
      close(litFrac(venusPos(0)),1);close(litFrac(venusPos(SYNODIC/2)),0);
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
      }
      break;
    case 'blood':
      for(let i=0;i<10;i++){
        close(params.index,i);close(+model.rich,+(i>=3&&i<=7));actions[0].click();
      }
      close(params.index,0);break;
    case 'neutral':
      slider('acid',20);slider('base',10);close(model.h,2);close(model.oh,0);close(model.n,2);
      slider('base',20);close(model.h+model.oh,0);slider('base',40);close(model.oh,4);break;
    case 'weather':
      slider('temp',20);slider('water',17.3);close(model.humidity,100);close(model.dew,20);
      slider('temp',10);close(model.liquid,7.9);slider('temp',30);close(model.humidity,1730/30.4);break;
    case 'motion':
      slider('acc',2);slider('time',5);close(model.distance,30);close(model.speed,11);
      slider('acc',0);close(model.distance,5);break;
    case 'light':
      slider('angle',30);close(model.out,22.08,.1);click('#side button:last-child');slider('angle',49);
      if(model.out!==null)throw Error('total reflection');slider('angle',0);close(model.out,0);break;
    case 'strata':
      slider('site',100);slider('slope',-10);close(model.ash,12);close(model.depth,33);
      slider('slope',10);close(model.ash,32);close(model.depth,13);break;
    case 'number':
      slider('area',5);close(model.value,Math.sqrt(5));click('#kind button');close(model.value,-.75);break;
    case 'graph':
      close(model.y,-3);close(model.roots[0],4);click('#power button:last-child');
      close(model.roots[0],-2);close(model.roots[1],2);slider('a',0);close(model.roots.length,0);break;
    case 'balance':
      for(let i=0;i<4;i++){
        actions[0].click();actions[1].click();actions[2].click();close(model.left,1);close(model.right,model.x);actions[3].click();
      }
      break;
    default:throw Error('missing test '+id);
  }
}

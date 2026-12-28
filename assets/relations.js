// One amount = amount per unit × number of units. The two number lines
// always use the same x for corresponding quantities.
(() => {
  const pages={
    journey:[['speed','きはじ'],['lab','出会い・追いつき・往復']],
    ratio:[['rate','くもわ'],['lab','２つの量を比べる']],
    circuit:[['lab','回路図'],['ohm','オームの法則'],['power','電力']],
    heat:[['power','電力'],['energy','電力量'],['lab','水の加熱']],
    pressure:[['lab','圧力と浮力'],['area','圧力の式'],['density','密度']]
  };
  const topics={
    speed:{
      names:['距離','速さ','時間'],letters:['き','は','じ'],units:['m','m/分','分'],
      unit:10,initial:[60,3],one:'1分で',hint:'同じ速さで進むよ。時間を増やすと、距離は？'
    },
    rate:{
      names:['比べる量','もとの量','割合'],letters:['く','も','わ'],units:['円','円','％'],
      unit:20,initial:[80,.5],one:'100％で',hint:'もとの値段が100％。50％は半分、150％は1.5倍。'
    },
    ohm:{
      names:['電圧','抵抗','電流'],letters:['V','R','I'],units:['V','Ω','A'],
      unit:1,initial:[3,2],one:'1 A で',hint:'同じ抵抗に流す電流を2倍にすると、必要な電圧は？',
      note:'V・R・I は電圧・抵抗・電流の記号。抵抗の単位は Ω、電流の単位は A。'
    },
    power:{
      names:['電力','電流','電圧'],letters:['W','A','V'],units:['W','A','V'],
      unit:1,initial:[2,3],one:'1 V で',hint:'電流を同じにして、電圧を変えてみよう。電力はどうなる？',
      note:'W・A・V は単位で覚える並べ方。電力は1秒あたりに使う電気のエネルギー。'
    },
    energy:{
      names:['電力量','電力','時間'],letters:['J','W','s'],units:['J','W','秒'],
      unit:10,initial:[20,3],one:'1秒で',hint:'1 W は1秒に1 J。時間を2倍にすると、電力量は？',
      note:'J・W・s は単位。時間は秒（s）にそろえよう。1分は60秒だよ。'
    },
    area:{
      names:['力','圧力','面積'],units:['N','Pa','m²'],
      unit:10,initial:[20,3],goal:1,one:'1 m² に',hint:'同じ力を広い面に分けると、1 m² あたりの力は？',
      note:'面を垂直に、均等に押す場合。1 Pa は 1 m² あたり 1 N の圧力。'
    },
    density:{
      names:['質量','密度','体積'],units:['g','g/cm³','cm³'],
      unit:.5,initial:[2,3],one:'1 cm³ で',hint:'密度を変えずに体積を2倍にすると、質量は？',
      note:'同じ物質で温度と圧力が一定なら、量を変えても密度は同じだよ。'
    }
  };
  const page=location.pathname.split('/').pop().split('.')[0];
  const main=document.querySelector('main');
  const nav=document.createElement('nav');
  nav.className='relation-nav';
  nav.setAttribute('aria-label','学び方');
  document.querySelector('h1').after(nav);
  const panel=document.createElement('section');
  panel.id='relations';
  panel.setAttribute('role','main');
  main.after(panel);
  const tabs=pages[page];
  const saved=new Map();
  const colors=['#ffcb79','#72efda','#83c6ff'];
  const q=s=>panel.querySelector(s);
  const many=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  function select(key){
    for(const b of nav.children)b.setAttribute('aria-pressed',b.dataset.topic===key);
    const lab=key==='lab';
    main.hidden=!lab;
    panel.hidden=lab;
    document.body.classList.toggle('basic-view',!lab);
    if(!lab){
      if((page==='journey'||page==='heat')&&interval!==null)stop();
      show(key);
    }else{
      panel.replaceChildren();
      requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));
    }
    window.scrollTo(0,0);
  }
  for(const [key,label] of tabs){
    const button=document.createElement('button');
    button.dataset.topic=key;
    button.textContent=label;
    button.onclick=()=>select(key);
    nav.append(button);
  }

  function show(key){
    const {names,letters,units,unit,initial,goal=0,one,hint,note}=topics[key];
    const ratio=key==='rate',count=ratio?8:6,step=ratio ? .25 : 1;
    const values=(a,b)=>[a*b,a,b];
    // Use exact, short examples in every direction. Retain only totals
    // that can be split in at least two ways with this scale.
    const pool=many(16,i=>many(count,j=>values((i+1)*unit,(j+1)*step))).flat();
    const choices=pool.filter(r=>pool.some(s=>s[0]===r[0]&&s[1]!==r[1]));
    if(!saved.has(key))saved.set(key,{target:goal,row:values(...initial)});
    const state=saved.get(key);
    const number=(i,n)=>ratio&&i===2?n*100+'％':n+' '+units[i];
    const text=(i,label)=>`<span style="color:${colors[i]}">${label}</span>`;
    panel.innerHTML=`
      <div class="rel-graph">
        <div class="rel-example"></div>
        <svg viewBox="0 -10 600 266" role="img"></svg>
        <div class="rel-hint">${hint}</div>
      </div>
      <div class="rel-solve">
        <div class="rel-head">求めたいものを円から選ぼう</div>
        <div class="rel-pair">
          <div class="rel-wheel" role="group" aria-label="求めるもの">
            ${names.map((name,i)=>`<button style="--tone:${colors[i]}" data-quantity="${name}" aria-label="${letters?letters[i]+name:name+units[i]}を求める"><strong>${letters?letters[i]:name}</strong>${letters?name:units[i]}</button>`).join('')}
          </div>
          <div class="rel-equation" aria-live="polite"></div>
        </div>
        <div class="rel-inputs"></div>
        <div class="rel-bottom"><span>計算しやすい数で練習</span><button class="reset">${labIcon('reset')}はじめに戻す</button></div>
        ${note?`<p>${note}</p>`:''}
      </div>`;
    const buttons=[...q('.rel-wheel').children];
    buttons.forEach((b,i)=>b.onclick=()=>{state.target=i;build()});
    q('.rel-bottom button').onclick=()=>{
      state.target=goal;
      state.row=values(...initial);
      build();
    };
    let inputs;
    function build(){
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===state.target));
      inputs=[0,1,2].filter(i=>i!==state.target);
      q('.rel-inputs').innerHTML=inputs.map(i=>`<div class="sl">
        <label for="rel-${i}">${names[i]}</label>
        <b style="color:${colors[i]}"></b>
        <div class="rel-range">
          <button aria-label="${names[i]}を減らす">${labIcon('minus')}</button>
          <input id="rel-${i}" type="range" min="0" step="1">
          <button aria-label="${names[i]}を増やす">${labIcon('plus')}</button>
        </div>
      </div>`).join('');
      update();
    }
    function update(){
      const {row,target}=state;
      const [a,b]=inputs;
      for(const i of inputs){
        const fixed=i===a?b:a;
        const options=choices.filter(r=>r[fixed]===row[fixed]).sort((x,y)=>x[i]-y[i]);
        const slider=q('#rel-'+i);
        slider.max=options.length-1;
        slider.value=options.findIndex(r=>r[i]===row[i]);
        slider.setAttribute('aria-valuetext',number(i,row[i]));
        slider.style.setProperty('--p',100*slider.value/slider.max+'%');
        slider.parentElement.previousElementSibling.textContent=number(i,row[i]);
        for(const [button,delta] of [[slider.previousElementSibling,-1],[slider.nextElementSibling,1]]){
          const next=options[+slider.value+delta];
          button.disabled=!next;
          button.onclick=()=>{if(next){state.row=next;update()}};
        }
        slider.oninput=()=>{state.row=options[+slider.value];update()};
      }
      const op=target===0?' × ':' ÷ ';
      const result=ratio&&target===2?row[2]:number(target,row[target]);
      q('.rel-equation').innerHTML=`
        <b>${text(target,names[target])} を求める</b>
        <div>${text(a,names[a])+op+text(b,names[b])}</div>
        <strong>${row[a]+op+row[b]}</strong>
        <strong>= ${text(target,result)}</strong>
        ${ratio?`<div>${row[2]}倍 ＝ ${number(2,row[2])}</div>`:''}`;
      let fact=hint;
      if(target===1){
        fact=ratio?'比べる量を割合で割ると、100％の値段に戻るよ。':
         key==='area'?hint:number(0,row[0])+' を '+number(2,row[2])+' で割って、1 '+units[2]+' あたりを求めよう。';
      }else if(target===2){
        fact=ratio?'比べる量は、もとの量の何倍かな？':number(0,row[0])+' の中に '+number(0,row[1])+' がいくつ分あるかな？';
      }else if(key==='area'){
        fact='圧力を変えずに面積を増やすと、必要な力は？';
      }
      q('.rel-hint').textContent=fact;
      q('.rel-example').innerHTML=text(1,one+' '+number(0,row[1]))+' <span>→</span> '+text(2,number(2,row[2]))+(key==='area'?' に ':' で ')+text(0,number(0,row[0]));
      const svg=q('svg');
      svg.setAttribute('aria-label',q('.rel-example').textContent);
      svg.innerHTML=numberLines(row[1],row[2],step,count,units,names);
    }
    build();
  }

  function numberLines(per,n,step,count,units,names){
    const x=j=>48+504*j/count;
    const at=n/step,unit=1/step;
    const [gold,mint,blue]=colors;
    const label=(u,y,s,c,size=23)=>`<text text-anchor="middle" x="${u}" y="${y}" font-size="${size}" fill="${c}">${s}</text>`;
    const line=(a,b,c,d,color,w=3)=>`<path d="M${a} ${b}L${c} ${d}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`;
    let s='';
    for(const j of new Set([unit,at])){
      s+=`<rect x="${x(j)-30}" y="39" width="60" height="172" rx="15" fill="${j===at?gold:mint}" opacity=".10"/>`;
    }
    for(let j=0;j<=count;j++){
      const c=j===at?gold:j===unit?mint:'#39506a';
      s+=`<path d="M${x(j)} 86V163" stroke="${c}" stroke-dasharray="5 6" stroke-width="2"/>`;
    }
    // Equal increments sit between the matching ticks, including quarters of 100%.
    for(let j=0;j<at;j++){
      const u=(x(j)+x(j+1))/2;
      s+=`<rect x="${x(j)+5}" y="105" width="${504/count-10}" height="38" rx="8" fill="#163537"/>`;
      s+=label(u,131,'+'+step*per,mint,step===1?21:19);
    }
    for(const i of [0,2]){
      const y=i?163:86,c=colors[i];
      s+=label(110,i?234:24,names[i]+'（'+units[i]+'）',c,21);
      s+=line(x(0),y,x(count),y,'#49607d')+line(x(0),y,x(at),y,c,6);
      for(let j=0;j<=count;j++){
        const u=x(j),active=j===at;
        const color=active?c:j===unit?mint:'#bdcde1';
        s+=line(u,y-9,u,y+9,color);
        if(active||j===unit)s+=`<circle cx="${u}" cy="${y}" r="8" fill="${color}" stroke="#081829" stroke-width="3"/>`;
        const value=i?(step===1?j:j*25):j*step*per;
        s+=label(u,y+(i?39:-21),value,color,active?26:22);
      }
    }
    return s;
  }
  select(tabs[0][0]);
})();

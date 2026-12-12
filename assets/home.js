(() => {
  const $=s=>document.querySelector(s);
  const groups=['すべて','物理','化学','生物','地学','数学','要復習'];
  const colors=['#6bf1d5','#75c8ff','#c6a2ff','#71e3af','#ffc47e','#ff9ea6','#ffad88'];
  // The library asks one short question. The experiment keeps its full instructions.
  const prompts={
    circuit:['直列と並列、','どちらが明るい？'],
    particle:['熱を加えても','温度が一定なのは？'],
    photo:['光を弱めると','気体の出入りは？'],
    moon:['月の右半分が','光るのはどの位置？'],
    sound:['音が高くなると','波の数は？'],
    solubility:['水溶液を冷やすと','結晶は何 g 出る？'],
    blood:['赤血球はどの順に','体をめぐる？'],
    weather:['何℃まで冷やすと','水滴ができる？'],
    lens:['光源をどこに置くと','像が逆さになる？'],
    battery:['電流が流れると','亜鉛板はどうなる？'],
    gene:['子の種子が丸くなる','確率は？'],
    quake:['震源から遠いと','初期微動は長い？'],
    pressure:['水に浮くか沈むか、','何で決まる？'],
    neutral:['どれだけ加えると','中性になる？'],
    sunpath:['夏と冬で太陽の','通り道はどう違う？'],
    energy:['速さが最大に','なるのはどこ？'],
    strata:['離れた場所の地層は','どうつながる？'],
    light:['光がすべて反射する','角度は？'],
    venus:['金星が大きく','見えるときの形は？'],
    force:['力の向きを変えると','合力はどうなる？'],
    solar:['太陽を１周するのに','かかる時間は？'],
    motion:['台車が１秒ごとに','進む距離は？'],
    induction:['磁石を遠ざけると','針はどちらへ？'],
    equation:['反応の前後で','原子の数は合う？'],
    mass:['酸素を使い切る','金属の量は？'],
    electrolysis:['銅がつくのは','陽極と陰極のどっち？'],
    mitosis:['分裂後の染色体は','１つの細胞に何本？'],
    front:['前線が通ると','気温はどう変わる？'],
    eclipse:['月の見かけの大きさで','日食はどう変わる？'],
    similar:['辺が２倍になると','面積は何倍？'],
    circle:['同じ弧に対する','円周角はいつも同じ？'],
    pythagoras:['３つの正方形の','面積の関係は？'],
    moving:['点を2つ動かすと','面積はどう変わる？'],
    chance:['試行を増やすと','赤が出る割合は？'],
    number:['平方根は数直線の','どこにある？'],
    balance:['つり合いを保って','方程式を解ける？'],
    graph:['係数を変えると','放物線の開きは？']
  };
  const fresh=new Set(['induction','equation','mass','electrolysis','mitosis','front','eclipse','similar','circle','pythagoras','moving','chance']);
  const filters=$('#fields'),grid=$('#grid'),query=$('#query'),grade=$('#grade');
  const normalize=s=>s.normalize('NFKC').trim().toLowerCase();
  let field=0;
  groups.forEach((g,i)=>{
    const button=document.createElement('button');
    button.textContent=g;
    button.onclick=()=>{field=i;render()};
    filters.append(button);
  });
  function render(){
    const keywords=normalize(query.value).split(/\s+/);
    const results=Lessons.filter(l=>(field===0||l.field===groups[field]||field===6&&LabStore.read(l.id)==='review')&&
      (!grade.value||l.grades.includes(+grade.value))&&
      keywords.every(k=>normalize([l.field,l.title,l.tags,l.task,prompts[l.id]?.join(''),l.question,l.why,...l.grades.map(g=>'中'+g)].join(' ')).includes(k)));
    $('#total').textContent=results.length+'件';
    [...filters.children].forEach((b,i)=>b.setAttribute('aria-pressed',field===i));
    $('#empty').hidden=results.length>0;
    $('#empty p').textContent=field===6&&!grade.value&&!query.value?'要復習の教材はありません。':'一致する教材がありません。条件を変えてみよう。';
    grid.innerHTML=results.map(l=>{
      const status=LabStore.read(l.id);
      const prompt=(prompts[l.id]||[l.task]).map(s=>'<span>'+s+'</span>').join('');
      const color=colors[groups.indexOf(l.field)];
      return `<a href="${l.id}.html" class="card" style="--accent:${color}">
        <div class="art">${illustration(l.id,color)}${fresh.has(l.id)?'<span class="new">新着</span>':''}<span class="meta">${l.field}　中${l.grades.join('・')}</span></div>
        <div class="caption"><h3>${l.title}</h3><span class="go">↗</span>
        <p>${prompt}</p>
        ${status?'<small>'+(status==='review'?'要復習':'✓ 確認済み')+'</small>':''}</div></a>`;
    }).join('');
    const last=Lessons.find(l=>l.id===LabStore.read('last'));
    if(last){
      $('#resume').hidden=false;
      $('#resume').href=last.id+'.html';
      $('#resume').textContent='続きから';
      $('#resume').title=last.title;
    }
    const done=Lessons.filter(l=>LabStore.read(l.id)==='done').length;
    $('#count').textContent=done+' / '+Lessons.length;
    $('#stats').textContent='確認済み　'+done+' / '+Lessons.length+' 教材';
    $('#bar').max=Lessons.length;$('#bar').value=done;
    $('#historyList').innerHTML=Lessons.filter(l=>LabStore.read(l.id)).map(l=>'<a href="'+l.id+'.html">'+l.title+'<span>'+(LabStore.read(l.id)==='review'?'要復習':'✓ 確認済み')+' →</span></a>').join('');
    history.replaceState({field,query:query.value,grade:grade.value},'');
  }
  if(history.state){
    field=history.state.field||0;query.value=history.state.query||'';grade.value=history.state.grade||'';
  }
  query.oninput=grade.onchange=render;
  $('#empty button').onclick=()=>{field=0;query.value=grade.value='';render()};
  $('#history').onclick=()=>$('dialog').showModal();
  addEventListener('pageshow',render);
  addEventListener('storage',render);
  render();
})();

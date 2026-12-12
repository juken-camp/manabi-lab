(() => {
  const $=s=>document.querySelector(s);
  const groups=['すべて','物理','化学','生物','地学','数学','要復習'];
  const colors=['#6bf1d5','#75c8ff','#c6a2ff','#71e3af','#ffc47e','#ff9ea6','#ffad88'];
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
      keywords.every(k=>normalize([l.field,l.title,l.tags,l.task,l.question,l.why,...l.grades.map(g=>'中'+g)].join(' ')).includes(k)));
    $('#total').textContent=results.length+'件';
    [...filters.children].forEach((b,i)=>b.setAttribute('aria-pressed',field===i));
    $('#empty').hidden=results.length>0;
    $('#empty p').textContent=field===6&&!grade.value&&!query.value?'要復習の教材はありません。':'一致する教材がありません。条件を変えてみよう。';
    grid.innerHTML=results.map(l=>{
      const status=LabStore.read(l.id);
      const color=colors[groups.indexOf(l.field)];
      return `<a href="${l.id}.html" class="card" style="--accent:${color}">
        <div class="art">${illustration(l.id,color)}${fresh.has(l.id)?'<span class="new">新着</span>':''}<span class="meta">${l.field}　中${l.grades.join('・')}</span></div>
        <div class="caption"><h3>${l.title}</h3><span class="go">↗</span>
        <p>${l.task}</p>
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

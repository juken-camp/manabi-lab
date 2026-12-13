(() => {
  // Order by school topic, keeping closely related experiments side by side.
  const sections=[
    ['物理','#75c8ff','light lens sound pressure circuit heat induction force motion energy'],
    ['化学','#c6a2ff','particle solubility equation mass electrolysis neutral battery'],
    ['生物','#71e3af','photo blood mitosis gene'],
    ['地学','#ffc47e','quake strata weather front sunpath stars sky moon eclipse venus solar'],
    ['数学','#ff9ea6','number ratio balance journey graph moving chance similar circle pythagoras']
  ];
  // The library asks one short question. The experiment keeps its full instructions.
  const prompts={
    heat:['電力を半分にして','時間を倍にすると？'],
    ratio:['どちらをもとに','100％を決める？'],
    journey:['追いついた瞬間、','グラフはどうなる？'],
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
    stars:['真夜中に南の星は、','夕方はどっち？'],
    sky:['今夜、どの方角に','どんな星が見える？'],
    sunpath:['夏と冬で太陽の','通り道はどう違う？'],
    energy:['速さが最大に','なるのはどこ？'],
    strata:['離れた場所の地層は','どうつながる？'],
    light:['光がすべて反射する','角度は？'],
    venus:['金星が大きく','見えるときの形は？'],
    force:['力の向きを変えると','合力はどうなる？'],
    solar:['太陽を１周するのに','かかる時間は？'],
    motion:['台車が１秒ごとに','進む距離は？'],
    induction:['磁石を遠ざけると','電流の向きは？'],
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
    number:['分数や平方根は','数直線のどこ？'],
    balance:['つり合いを保って','方程式を解ける？'],
    graph:['係数を変えると','放物線の開きは？']
  };
  const lessons=new Map(Lessons.map(l=>[l.id,l]));
  document.getElementById('grid').innerHTML=sections.map(([field,color,order],index)=>{
    const cards=order.split(' ').map(id=>{
      const {title,task}=lessons.get(id);
      const prompt=(prompts[id]||[task]).map(s=>`<span>${s}</span>`).join('');
      return `<a href="${id}.html" id="lesson-${id}" class="card">
        <div class="art">${illustration(id,color)}</div>
        <div class="caption"><h3>${title}</h3><span class="go" aria-hidden="true">↗</span>
          <p>${prompt}</p>
        </div></a>`;
    }).join('');
    return `<section aria-labelledby="subject-${index}" style="--accent:${color}">
      <h2 id="subject-${index}">${field}</h2>
      <div class="subject-grid">${cards}</div>
    </section>`;
  }).join('');
})();

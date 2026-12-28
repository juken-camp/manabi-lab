(() => {
  // The library asks one short question. The experiment keeps its full instructions.
  const prompts = {
    heat: ['電流2 A、電圧3 V。', '電力は何 W？'],
    ratio: ['80円の50％は', 'いくら？'],
    journey: ['1分で60 m。', '3分で何 m 進む？'],
    circuit: ['直列と並列、', 'どちらが明るい？'],
    particle: ['熱を加えても', '温度が一定なのは？'],
    photo: ['光を弱めると', '気体の出入りは？'],
    moon: ['月の右半分が', '光るのはどの位置？'],
    sound: ['音が高くなると', '波の数は？'],
    solubility: ['水溶液を冷やすと', '結晶は何 g 出る？'],
    blood: ['赤血球はどの順に', '体をめぐる？'],
    weather: ['何℃まで冷やすと', '水滴ができる？'],
    lens: ['光源をどこに置くと', '像が逆さになる？'],
    battery: ['電流が流れると', '亜鉛板はどうなる？'],
    gene: ['子の種子が丸くなる', '確率は？'],
    quake: ['震源から遠いと', '初期微動は長い？'],
    pressure: ['水に浮くか沈むか、', '何で決まる？'],
    neutral: ['どれだけ加えると', '中性になる？'],
    stars: ['真夜中に南の星は、', '夕方はどっち？'],
    sky: ['今夜、どの方角に', 'どんな星が見える？'],
    sunpath: ['夏と冬で太陽の', '通り道はどう違う？'],
    energy: ['速さが最大に', 'なるのはどこ？'],
    strata: ['離れた場所の地層は', 'どうつながる？'],
    light: ['光がすべて反射する', '角度は？'],
    venus: ['金星が大きく', '見えるときの形は？'],
    force: ['力の向きを変えると', '合力はどうなる？'],
    solar: ['太陽を１周するのに', 'かかる時間は？'],
    motion: ['台車が１秒ごとに', '進む距離は？'],
    induction: ['磁石を遠ざけると', '電流の向きは？'],
    equation: ['反応の前後で', '原子の数は合う？'],
    mass: ['酸素を使い切る', '金属の量は？'],
    electrolysis: ['銅がつくのは', '陽極と陰極のどっち？'],
    mitosis: ['分裂後の染色体は', '１つの細胞に何本？'],
    front: ['前線が通ると', '気温はどう変わる？'],
    eclipse: ['日食と月食、', 'どの天体の影？'],
    similar: ['辺が２倍になると', '面積は何倍？'],
    circle: ['同じ弧に対する', '円周角はいつも同じ？'],
    pythagoras: ['３つの正方形の', '面積の関係は？'],
    moving: ['点を2つ動かすと', '面積はどう変わる？'],
    chance: ['試行を増やすと', '赤が出る割合は？'],
    number: ['分数や平方根は', '数直線のどこ？'],
    balance: ['つり合いを保って', '方程式を解ける？'],
    graph: ['係数を変えると', '放物線の開きは？'],
  };
  const nav = document.querySelector('.subjects');
  nav.innerHTML = Subjects.map(
    ({ name, id, color }) => `<a href="#${id}" style="--accent:${color}">${labIcon(id)}${name}</a>`
  ).join('');
  const grid = document.getElementById('grid');
  grid.innerHTML = Subjects.map(({ name, id, color }) => {
    const group = Lessons.filter(lesson => lesson.field === name);
    const cards = group
      .map(({ id, title, task }) => {
        const prompt = (prompts[id] || [task]).map(s => `<span>${s}</span>`).join('');
        const name = id === 'equation' ? title.replace('と', 'と<wbr>') : title;
        return `<a href="${id}.html" id="lesson-${id}" class="card">
        <div class="art">${illustration(id, color)}</div>
        <div class="caption">
          <h3>${name}</h3>${labIcon('arrow')}
          <p>${prompt}</p>
        </div>
      </a>`;
      })
      .join('');
    return `<section id="${id}" aria-labelledby="subject-${id}" style="--accent:${color}">
      <div class="section-head">
        ${labIcon(id)}<h2 id="subject-${id}">${name}</h2>
        <span>${group.length} 教材</span>
      </div>
      <div class="subject-grid">${cards}</div>
    </section>`;
  }).join('');

  setupFinder(document.querySelector('.search-open'));
  // Anchors work without intercepting clicks, including Back and shared URLs.
  const areas = [...grid.querySelectorAll('section')];
  const links = [...nav.querySelectorAll('a')];
  const header = nav.closest('header');
  let active = -1;
  function markSection() {
    const bar = nav.getBoundingClientRect();
    // Keep search within reach when the brand row scrolls off a phone.
    header.toggleAttribute('data-pinned', bar.top < 1);
    const edge = bar.bottom + 54;
    let index = areas.length - 1;
    while (index >= 0 && areas[index].getBoundingClientRect().top >= edge) index--;
    if (active === index) return;
    active = index;
    links.forEach((link, i) => {
      if (i === index) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  addEventListener('scroll', markSection, { passive: true });
  addEventListener('resize', markSection);
  addEventListener('pageshow', markSection);
  markSection();
})();

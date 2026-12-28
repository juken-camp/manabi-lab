// Icons are local so the library also works on a classroom network.
const labIcon = name =>
  `<svg class="icon" width="20" height="20" aria-hidden="true" focusable="false"><use href="assets/icons.svg#${name}"/></svg>`;

// Some lessons animate on a timer. Only update the button when its state changes.
function setPlayback(button, playing, label) {
  const icon = playing ? 'pause' : 'play';
  if (button.dataset.icon === icon && button.textContent === label && button.querySelector('svg')) return;
  button.dataset.icon = icon;
  button.textContent = label;
  button.insertAdjacentHTML('afterbegin', labIcon(icon));
}

function setupFinder(trigger, currentId) {
  // Full readings let younger learners search before they know the kanji.
  const readings = {
    light: 'ひかりのはんしゃとくっせつ 屈折角 反射角 ぜんはんしゃ',
    lens: 'とつれんずとひかり 焦点距離 しょうてん',
    sound: 'おとのせいしつ 周波数 音の性質 振動数 しんどうすう げん ことじ',
    pressure: 'あつりょくとふりょく すいあつ みつど',
    circuit: 'でんきかいろ 直列 並列 合成抵抗 でんりゅう でんあつ ていこう ちょくれつ へいれつ',
    heat: 'でんりょくでんりょくりょうねつりょう 加熱 でんりゅう でんあつ',
    induction: 'でんじゆうどうとじかい 磁石 じしゃく でんりゅう',
    force: 'ちからのごうせいとぶんかい つりあい ごうりょく',
    motion: 'うんどうとはやさ 台車 だいしゃ',
    energy: 'りきがくてきえねるぎー 位置エネルギー 運動エネルギー 振り子 まさつ',
    particle: 'じょうたいへんかとりゅうし 氷 水 沸騰 ふっとう ゆうてん ふってん',
    solubility: 'ようかいどとさいけっしょう すいようえき 結晶 硝酸カリウム ミョウバン 食塩 ホウ酸',
    equation: 'かがくはんのうしきとげんしぶんし 係数 アンモニア 二酸化炭素',
    mass: 'かがくへんかとしつりょうひ さんか',
    electrolysis: 'でんりとでんきぶんかい 塩化銅 えんかどう',
    neutral: 'ちゅうわといおん 中性 酸 塩酸 水酸化ナトリウム',
    battery: 'でんちのしくみ ダニエル 亜鉛 銅 電極',
    photo: 'こうごうせいとこきゅう 二酸化炭素 酸素 さんそ',
    blood: 'けつえきのじゅんかん しんぞう どうみゃく じょうみゃく 肺',
    mitosis: 'さいぼうぶんれつとせんしょくたい',
    gene: 'いでんのきそくせい 遺伝子 いでんし',
    quake: 'じしんのゆれ 揺れ P波 S波 しんげん しょきびどう',
    strata: 'ちそうとちゅうじょうず 標高 かざんばい',
    weather: 'しつどとろてん 湿り気 結露 すいじょうき',
    front: 'ぜんせんとてんきのへんか かんれいぜんせん おんだんぜんせん',
    sunpath: 'たいようのうごき 日の出 日の入り 夏至 冬至 春分 秋分',
    stars: 'ほしのみえかた じてん こうてん',
    sky: 'ほしぞらとほしのうごき せいざ よぞら',
    moon: 'つきのみちかけ 月のみちかけ 満月 まんげつ しんげつ 上弦 下弦',
    eclipse: 'にっしょくとげっしょく かいきにっしょく',
    venus: 'きんせいのみちかけ 金星のみちかけ',
    solar: 'たいようけい3d わくせい 水星 金星 地球 火星 木星 土星 天王星 海王星 公転周期',
    number: 'かずのせかい ふんすう へいほうこん 数直線 ルート √',
    ratio: 'わりあいとくらべるりょう くもわ ひゃくぶんりつ',
    balance: 'ほうていしきのてんびん 一次方程式 つり合い',
    journey: 'きょりはやさじかん きはじ みはじ たびびとざん',
    graph: 'かんすうぐらふ いちじかんすう にじかんすう 放物線 切片 傾き',
    moving: 'どうてんとぐらふ 面積 めんせき',
    chance: 'かくりつとしこうかいすう そうたいどすう',
    similar: 'そうじとひ めんせきひ',
    circle: 'えんしゅうかくのていり ちゅうしんかく',
    pythagoras: 'さんへいほうのていり 斜辺 しゃへん',
  };
  const normalize = value =>
    value
      .normalize('NFKC')
      .toLowerCase()
      .replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96))
      .replace(/[・、。]/g, '');
  const entries = Lessons.map(lesson => {
    const subject = Subjects.find(s => s.name === lesson.field);
    const [reading, ...keywords] = readings[lesson.id]?.split(' ') || [];
    const years = lesson.grades.map(n => '中' + n + ' 中学' + n + '年 ' + n + '年生').join(' ');
    const words = normalize(
      [
        lesson.field,
        subject.reading,
        lesson.field === '数学' ? '' : '理科 りか',
        years,
        lesson.tags,
        ...keywords,
      ].join(' ')
    );
    const title = normalize(lesson.title).replace(/\s/g, '');
    return { lesson, subject, title, reading: reading || '', words };
  });
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.setAttribute('aria-keyshortcuts', '/');
  trigger.addEventListener('click', open);
  document.addEventListener('keydown', event => {
    if (
      event.key !== '/' ||
      event.isComposing ||
      event.altKey ||
      event.metaKey ||
      event.ctrlKey ||
      event.target.matches('input,select,textarea,[contenteditable]') ||
      document.querySelector('dialog[open]')
    )
      return;
    event.preventDefault();
    open();
  });

  function open() {
    // A close event can follow the next keystroke when the finder reopens quickly.
    const previous = document.querySelector('dialog.finder');
    if (previous?.open) return;
    previous?.remove();
    const dialog = document.createElement('dialog');
    dialog.className = 'finder';
    dialog.setAttribute('aria-labelledby', 'finder-title');
    dialog.innerHTML = `
      <div class="finder-head">
        <h2 id="finder-title">教材を探す</h2>
        <button class="dismiss" aria-label="閉じる">${labIcon('close')}</button>
      </div>
      <label class="finder-input">
        ${labIcon('search')}
        <input type="search" aria-label="教材名・キーワード・学年" placeholder="教材名・用語・学年で検索" autocomplete="off" enterkeyhint="search" autofocus>
      </label>
      <div class="finder-count" role="status"></div>
      <div class="finder-results"></div>`;
    const input = dialog.querySelector('input');
    const list = dialog.querySelector('.finder-results');
    const count = dialog.querySelector('.finder-count');
    function render() {
      const terms = normalize(input.value).trim().split(/\s+/);
      const matches = entries.filter(({ title, reading, words }) =>
        terms.every(t => title.includes(t) || reading.includes(t) || words.includes(t))
      );
      if (terms[0]) {
        const rank = item =>
          terms.reduce(
            (score, t) =>
              score +
              (item.title === t || item.reading === t
                ? 3
                : item.title.startsWith(t) || item.reading.startsWith(t)
                  ? 2
                  : item.title.includes(t) || item.reading.includes(t)
                    ? 1
                    : 0),
            0
          );
        matches.sort((a, b) => rank(b) - rank(a));
      }
      count.textContent = terms[0]
        ? '検索結果　' + matches.length + '件'
        : 'すべての教材　' + entries.length + '件　　例「中2 電流」「ほし」';
      // Only catalog data goes into the markup. The search text stays in the input.
      list.innerHTML =
        matches
          .map(({ lesson, subject }) => {
            const current = lesson.id === currentId;
            return `<a href="${lesson.id}.html" style="--accent:${subject.color}" ${current ? 'aria-current="page"' : ''}>
          <span>${labIcon(subject.id)}${subject.name}</span>
          <b>${lesson.title}</b>
          ${current ? '<small>表示中</small>' : labIcon('chevron')}
        </a>`;
          })
          .join('') || '<p>教材が見つかりませんでした。<br>「電流」「ほし」など、短い言葉で試してみよう。</p>';
      list.scrollTop = 0;
    }
    render();
    input.oninput = render;
    dialog.onkeydown = event => {
      if (event.isComposing || event.keyCode === 229) return;
      const link = event.target.closest('a');
      if (event.key === 'Enter' && event.target === input) {
        event.preventDefault();
        list.querySelector('a')?.click();
      }
      if (link || event.target === input) {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault();
          if (event.key === 'ArrowDown') (link ? link.nextElementSibling : list.querySelector('a'))?.focus();
          else (link?.previousElementSibling || input).focus();
        }
      }
    };
    dialog.onclick = event => {
      const anchor = event.target.closest('a');
      if (anchor?.hasAttribute('aria-current')) event.preventDefault();
      if (anchor || event.target.closest('.dismiss')) dialog.close();
      else if (event.target === dialog) {
        const box = dialog.getBoundingClientRect();
        if (event.clientX < box.left || event.clientX > box.right ||
            event.clientY < box.top || event.clientY > box.bottom) dialog.close();
      }
    };
    // On mobile the keyboard can cover part of a 100dvh dialog. Keep the
    // whole results scroller above it, without following pinch-zoom gestures.
    const viewport = window.visualViewport;
    function fit() {
      const covered = viewport && Math.abs(viewport.scale - 1) < .02 && viewport.height < innerHeight - 4;
      const height = covered ? viewport.height : innerHeight;
      dialog.toggleAttribute('data-short', height < 400);
      input.placeholder = height < 400 ? '教材名・用語・学年' : '教材名・用語・学年で検索';
      dialog.toggleAttribute('data-covered', Boolean(covered));
      if (covered) {
        dialog.style.setProperty('--available', height + 'px');
        dialog.style.setProperty('--offset', viewport.offsetTop + 'px');
      }
    }
    fit();
    viewport?.addEventListener('resize', fit);
    viewport?.addEventListener('scroll', fit);
    dialog.onclose = () => {
      viewport?.removeEventListener('resize', fit);
      viewport?.removeEventListener('scroll', fit);
      dialog.remove();
    };
    document.body.append(dialog);
    dialog.showModal();
  }
}

// Related experiments are fixed curriculum links. Keep the experiment itself
// uncluttered and offer the links after the learner has read the explanation.
function relatedLessons(id = document.body.dataset.lesson) {
  const topics = {
    light: ['lens', 'eclipse'],
    lens: ['light', 'similar'],
    sound: ['motion', 'quake'],
    pressure: ['force'],
    circuit: ['heat', 'battery'],
    heat: ['circuit', 'particle'],
    induction: ['circuit', 'energy'],
    force: ['motion', 'pressure'],
    motion: ['energy', 'graph'],
    energy: ['motion', 'force'],
    particle: ['heat', 'weather'],
    solubility: ['particle', 'weather'],
    equation: ['mass', 'electrolysis'],
    mass: ['equation', 'ratio'],
    electrolysis: ['battery', 'neutral'],
    neutral: ['electrolysis', 'equation'],
    battery: ['electrolysis', 'circuit'],
    photo: ['blood', 'equation'],
    blood: ['photo'],
    mitosis: ['gene'],
    gene: ['mitosis', 'chance'],
    quake: ['motion', 'strata'],
    strata: ['quake', 'similar'],
    weather: ['front', 'particle'],
    front: ['weather', 'pressure'],
    sunpath: ['stars', 'sky'],
    stars: ['sunpath', 'solar'],
    sky: ['moon', 'venus'],
    moon: ['eclipse', 'venus'],
    eclipse: ['moon', 'light'],
    venus: ['moon', 'solar'],
    solar: ['venus', 'sky'],
    number: ['pythagoras', 'ratio'],
    ratio: ['journey', 'chance'],
    balance: ['graph', 'journey'],
    journey: ['graph', 'motion'],
    graph: ['moving', 'balance'],
    moving: ['graph', 'similar'],
    chance: ['ratio', 'gene'],
    similar: ['pythagoras', 'moving'],
    circle: ['similar', 'pythagoras'],
    pythagoras: ['number', 'similar'],
  };
  if (!topics[id]) return '';
  return (
    '<nav class="related" aria-label="関連する教材"><h3>関連する教材</h3>' +
    topics[id]
      .map(key => {
        const { title, field } = Lessons.find(item => item.id === key);
        const subject = Subjects.find(item => item.name === field);
        return `<a href="${key}.html" style="--tone:${subject.color}">${labIcon(subject.id)}${title}${labIcon('chevron')}</a>`;
      })
      .join('') +
    '</nav>'
  );
}

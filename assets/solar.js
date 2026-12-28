'use strict';
/* ============================================================
   太陽系 3D / まなびラボ
   太陽中心の固定視点。横ドラッグで方位を変更
   ============================================================ */
const TAU = Math.PI * 2;
const cv = document.getElementById('cv');
const stage = document.querySelector('.stage');

/* ---------- 惑星データ（表示用の距離・大きさは見やすく圧縮） ---------- */
const PLANETS = [
  {
    jp: '水星',
    en: 'MERCURY',
    type: '地球型（岩石）',
    col: 0xb8ada0,
    orb: 9,
    size: 0.55,
    period: 88,
    au: 0.39,
    dia: '4,879 km',
    fact: '太陽にいちばん近い惑星。大気がほとんどなく、昼は約400℃・夜は約−170℃と温度差がはげしい。',
  },
  {
    jp: '金星',
    en: 'VENUS',
    type: '地球型（岩石）',
    col: 0xe8c97a,
    orb: 12.5,
    size: 0.85,
    period: 224.7,
    au: 0.72,
    dia: '12,104 km',
    fact: '厚い二酸化炭素の大気の温室効果で表面は約460℃。地球から見ると月のように満ち欠けして見える。',
  },
  {
    jp: '地球',
    en: 'EARTH',
    type: '地球型（岩石）',
    col: 0x5f9fe0,
    orb: 16,
    size: 0.9,
    period: 365.25,
    au: 1.0,
    dia: '12,756 km',
    fact: '液体の水と生命が確認されている、いまのところ唯一の惑星。1回の公転がちょうど1年。',
  },
  {
    jp: '火星',
    en: 'MARS',
    type: '地球型（岩石）',
    col: 0xd97a52,
    orb: 20,
    size: 0.7,
    period: 687,
    au: 1.52,
    dia: '6,792 km',
    fact: '赤く見えるのは表面の酸化鉄（さび）の色。太陽系最大の火山オリンポス山がある。',
  },
  {
    jp: '木星',
    en: 'JUPITER',
    type: '木星型（ガス）',
    col: 0xd9a878,
    orb: 31,
    size: 3.0,
    period: 4333,
    au: 5.2,
    dia: '142,984 km',
    fact: '太陽系最大の惑星。おもに水素とヘリウムのガスでできていて、大赤斑という巨大なうずがある。',
  },
  {
    jp: '土星',
    en: 'SATURN',
    type: '木星型（ガス）',
    col: 0xe6cf9a,
    orb: 42,
    size: 2.5,
    period: 10759,
    au: 9.58,
    dia: '120,536 km',
    fact: '氷の粒でできた巨大な環をもつ。平均密度は水より小さく、「水に浮く」とたとえられる。',
  },
  {
    jp: '天王星',
    en: 'URANUS',
    type: '木星型（巨大氷）',
    col: 0x9fdce0,
    orb: 53,
    size: 1.6,
    period: 30687,
    au: 19.2,
    dia: '51,118 km',
    fact: '自転軸が横倒しになっていて、ころがるように公転している。メタンの大気で青緑色に見える。',
  },
  {
    jp: '海王星',
    en: 'NEPTUNE',
    type: '木星型（巨大氷）',
    col: 0x5f7fe0,
    orb: 64,
    size: 1.55,
    period: 60190,
    au: 30.1,
    dia: '49,528 km',
    fact: '太陽系のいちばん外側の惑星。計算によって存在が予言され、その場所で発見された。',
  },
];
const SUN = {
  jp: '太陽',
  en: 'SUN',
  type: '恒星',
  col: 0xffd76e,
  size: 4.2,
  dia: '1,392,700 km',
  fact: 'みずから光る恒星。太陽系の質量のほとんど（約99.8%）は太陽がしめている。惑星はそのまわりを公転する。',
};

/* ---------- 状態 ---------- */
const state = {
  playing: !reducedMotion.matches,
  speed: 10,
  simDays: 0,
  orbits: true,
  labels: true,
  selected: -2,
}; // -2:なし / -1:太陽 / 0..7:惑星

// Drawing sizes are tuned for the screen. Only the catalogue uses the actual diameters.
const art = [SUN, ...PLANETS].map(planetArt);
const periods = document.getElementById('periods');
const chip = document.getElementById('chip');
const facts = document.getElementById('facts');
const list = document.getElementById('planetList');
const back = document.getElementById('chipX');
periods.querySelector('h2').insertAdjacentHTML('afterbegin', labIcon('chart'));
back.insertAdjacentHTML('afterbegin', labIcon('arrow'));
const days = p => p.period.toLocaleString('ja-JP') + ' 日';
PLANETS.forEach((p, i) => {
  const button = document.createElement('button');
  button.className = 'planet-row';
  button.setAttribute('aria-controls', 'chip');
  button.innerHTML = p.jp + '<span>' + days(p) + '</span>' + labIcon('chevron');
  button.prepend(art[i + 1].disc);
  button.onclick = () => {
    select(i);
    back.focus({ preventScroll: true });
    bringIntoView(back);
  };
  list.append(button);
});
back.onclick = () => {
  const previous = list.children[state.selected] || list.children[0];
  select(-2);
  previous.focus({ preventScroll: true });
  bringIntoView(previous);
};

function bringIntoView(element) {
  const sticky = document.querySelector('.visual');
  const bounds = sticky.getBoundingClientRect();
  const box = element.getBoundingClientRect();
  if (getComputedStyle(sticky).position !== 'sticky' || bounds.right <= box.left) {
    element.scrollIntoView({ block: 'nearest' });
    return;
  }
  // The pinned figure is shorter than the generic keyboard scroll margin on
  // tall phones. Align the details with its real edge, preserving the list
  // position when the learner returns to an already visible planet.
  const main = document.querySelector('main');
  const inMain = getComputedStyle(main).overflowY === 'auto';
  const top = (inMain ? main.getBoundingClientRect().top : 0) + bounds.height + 10;
  const panel = facts.closest('aside').getBoundingClientRect().top - top;
  const reveal = Math.min(0, box.top - top) + Math.max(0, box.bottom - innerHeight + 10);
  const delta = element === back ? panel : Math.max(panel, reveal);
  if (inMain) main.scrollTop += delta;
  else window.scrollBy(0, delta);
}

const chooser = document.createElement('select');
chooser.setAttribute('aria-label', '天体を選択');
chooser.innerHTML =
  '<option value="-2">天体を選ぶ</option>' +
  [SUN, ...PLANETS].map((p, i) => '<option value="' + (i - 1) + '">' + p.jp + '</option>').join('');
document.querySelector('#playSeg').before(chooser);
chooser.onchange = () => select(+chooser.value);

function select(idx) {
  chooser.value = idx;
  state.selected = idx;
  chip.hidden = idx === -2;
  periods.hidden = !chip.hidden;
  document.getElementById('au').hidden = idx < 0;
  facts.scrollTop = 0;
  if (chip.hidden) return;
  const body = idx === -1 ? SUN : PLANETS[idx];
  const title = chip.querySelector('.planet-title');
  const image = art[idx + 1].disc;
  let picture = title.querySelector('canvas');
  if (!picture) {
    picture = image.cloneNode();
    title.prepend(picture);
  }
  const ctx = picture.getContext('2d');
  ctx.clearRect(0, 0, picture.width, picture.height);
  ctx.drawImage(image, 0, 0);
  document.getElementById('cName').textContent = body.jp;
  document.getElementById('cEn').textContent = body.en;
  document.getElementById('cType').textContent = body.type;
  const meter = (label, value) =>
    '<div class="meter"><span class="k">' + label + '</span><b class="v">' + value + '</b></div>';
  let rows = '';
  if (idx >= 0) {
    const years = body.period / PLANETS[2].period;
    const period = idx === 2 ? '1 年' : '約 ' + years.toFixed(years < 1 ? 2 : 1) + ' 年';
    rows +=
      meter('公転周期', days(body)) +
      meter('年に直すと', period) +
      meter('太陽からの距離', body.au.toFixed(2) + ' AU');
  }
  document.getElementById('cRows').innerHTML = rows + meter('直径', body.dia);
  document.getElementById('cFact').textContent = body.fact;
}
// 選択しても視点は固定。小さな惑星は画面上の中心までの距離で選べる。
const marker = document.createElement('span');
marker.className = 'planet-marker';
marker.hidden = true;
stage.append(marker);
// 画面上の文字サイズを保ち、他の名前や天体に重なるラベルは省く。
const labels = [SUN, ...PLANETS].map((p, i) => {
  const label = document.createElement('span');
  label.textContent = p.jp;
  label.className = 'planet-name';
  stage.append(label);
  return { label, i };
});
let projected = [];
function showNames(points) {
  projected = points;
  const selected = state.selected + 1;
  marker.hidden = selected < 0;
  const radius = marker.hidden ? 0 : Math.max(14, Math.ceil(points[selected].r + 4));
  if (!marker.hidden) {
    marker.style.setProperty('--radius', radius + 'px');
    const p = points[selected];
    marker.style.transform = 'translate(' + p.x + 'px,' + p.y + 'px)';
  }
  const placed = [];
  const w = cv.clientWidth,
    h = cv.clientHeight;
  const size = Math.min(18, Math.max(12, Math.round(Math.min(w, h) / 34)));
  // Resolve conflicts in a stable order. Prefer a short move to a nearby free side
  // over a detached label. Always reserve a position for the selected object.
  const order = labels.slice().sort((a, b) => (b.i === selected) - (a.i === selected) || b.i - a.i);
  for (const item of order) {
    const { label, i } = item;
    const p = points[i];
    const chosen = i === selected;
    const half = (label.textContent.length * size) / 2 + 3;
    const r = chosen ? radius : p.r;
    const dy = r + size / 2 + 6;
    const dx = r + half + 4;
    const possible = [
      [0, -dy],
      [0, dy],
      [dx, 0],
      [-dx, 0],
      [half, -dy],
      [-half, -dy],
      [half, dy],
      [-half, dy],
    ];
    item.box = null;
    if (state.labels)
      for (const [u, v] of possible) {
        const x = Math.max(half + 2, Math.min(w - half - 2, p.x + u));
        const y = p.y + v;
        if (y < size * 0.75 || y > h - size * 0.75) continue;
        if (placed.some(b => Math.abs(b.x - x) < half + b.half && Math.abs(b.y - y) < size * 1.4)) continue;
        if (points.some((q, j) => Math.abs(q.x - x) < half + q.r && Math.abs(q.y - y) < size * 0.6 + q.r + 2))
          continue;
        item.box = { x, y, half };
        break;
      }
    if (state.labels && chosen && !item.box) {
      item.box = { x: Math.max(half, Math.min(w - half, p.x)), y: p.y < h / 2 ? p.y + dy : p.y - dy, half };
    }
    label.hidden = !item.box;
    if (label.hidden) continue;
    placed.push(item.box);
    label.style.fontSize = size + 'px';
    label.classList.toggle('chosen', chosen);
    label.style.transform = 'translate(' + item.box.x + 'px,' + item.box.y + 'px) translate(-50%,-50%)';
  }
}
function pick(x, y) {
  const hit = labels.find(({ box }) => box && Math.abs(box.x - x) < box.half && Math.abs(box.y - y) < 10);
  let nearest = 19,
    index = -2;
  projected.forEach((p, i) => {
    const d = Math.hypot(x - p.x, y - p.y);
    if (d < nearest) {
      nearest = d;
      index = i - 1;
    }
  });
  if (hit && nearest > 8) select(hit.i - 1);
  else if (index !== -2) select(index);
}
const playSeg = document.getElementById('playSeg');

function setPlaying(on) {
  state.playing = on;
  playSeg.querySelectorAll('button').forEach(b => b.classList.toggle('on', (b.dataset.play === '1') === on));
}
playSeg.querySelectorAll('button').forEach(b => (b.onclick = () => setPlaying(b.dataset.play === '1')));
setPlaying(state.playing);
document.getElementById('startTime').onclick = () => {
  setPlaying(false);
  state.simDays = 0;
};
document.getElementById('nextYear').onclick = () => {
  setPlaying(false);
  state.simDays += PLANETS[2].period;
};
const spd = document.getElementById('spd');
function syncSpd() {
  spd.style.setProperty('--p', (spd.value / 60) * 100 + '%');
  document.getElementById('spdv').textContent = spd.value + '日/秒';
}
spd.addEventListener('input', () => {
  state.speed = +spd.value;
  syncSpd();
});
syncSpd();
for (const [id, key] of [
  ['orbTog', 'orbits'],
  ['lblTog', 'labels'],
]) {
  const button = document.getElementById(id);
  button.onclick = () => (state[key] = button.classList.toggle('on'));
}

// Elapsed time, selection and playback are shared by both renderers.
function animate(draw) {
  runDiagram(
    cv,
    (_, dt) => {
      if (state.playing) state.simDays += state.speed * dt;
      draw();
    },
    () => state.playing && state.speed > 0
  );
}

const view = { yaw: -0.65, pitch: 0.62, dist: 168 };
const phases = [1.6, 3.1, 4.6, 0.2, 2.1, 5.3, 0.7, 3.7];
const angle = i => phases[i] + (state.simDays / PLANETS[i].period) * TAU;
if (
  !window.THREE ||
  !(cv.getContext('webgl2', { antialias: true }) || cv.getContext('webgl', { antialias: true }))
) {
  flatOrbits();
} else {
  solarSystem();
}

function solarSystem() {
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: false });
  renderer.setClearColor(0x050a16, 1);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 2000);

  /* カメラ（自前オービット） */
  const cam = view;
  const startYaw = cam.yaw;
  function applyCamera() {
    const radius = cam.dist * Math.cos(cam.pitch);
    camera.position.set(radius * Math.cos(cam.yaw), cam.dist * Math.sin(cam.pitch), radius * Math.sin(cam.yaw));
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
  }

  /* Keep the *projected* outer orbit centered, including the larger near half. */
  function fitOrbit(w, h) {
    const radius = PLANETS[PLANETS.length - 1].orb / cam.dist;
    const k = radius / Math.tan((camera.fov * Math.PI) / 360);
    const u = radius * Math.cos(cam.pitch);
    const yScale = (k * Math.sin(cam.pitch)) / (1 - u * u);
    const paddingX = Math.min(38, Math.max(16, w * 0.05));
    const paddingY = Math.min(42, Math.max(18, h * 0.065));
    camera.zoom = Math.min(
      (((w - 2 * paddingX) / h) * Math.sqrt(1 - u * u)) / k,
      (h - 2 * paddingY) / h / yScale
    );
    camera.setViewOffset(w, h, 0, (h * yScale * u * camera.zoom) / 2, w, h);
  }

  /* ライト */
  scene.add(new THREE.AmbientLight(0xe0eaff, 0.65));
  const sunLight = new THREE.PointLight(0xfff1d0, 0.88, 0, 2);
  scene.add(sunLight);

  /* 星空 */
  (function stars() {
    let seed = 573;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const [n, size, opacity] of [
      [4600, 1.15, 0.48],
      [750, 1.6, 0.8],
    ]) {
      const pos = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        const r = 420 + rand() * 380,
          th = rand() * TAU,
          ph = Math.acos(2 * rand() - 1);
        pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
        pos[i * 3 + 1] = r * Math.cos(ph);
        pos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      scene.add(
        new THREE.Points(
          g,
          new THREE.PointsMaterial({
            color: 0xaabfe6,
            size,
            sizeAttenuation: false,
            transparent: true,
            opacity,
          })
        )
      );
    }
  })();

  /* テクスチャ（発光スプライト）をcanvasで作る */
  function glowTexture(inner, outer) {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(64, 64, 2, 64, 64, 62);
    g.addColorStop(0, inner);
    g.addColorStop(0.24, outer);
    g.addColorStop(1, 'rgba(233,138,21,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }
  /* 太陽 */
  const sunGroup = new THREE.Group();
  scene.add(sunGroup);
  const sunMesh = new THREE.Mesh(
    new THREE.SphereGeometry(SUN.size, 40, 40),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(art[0].surface) })
  );
  sunGroup.add(sunMesh);
  const sunGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexture('rgba(255,236,170,0.95)', 'rgba(251,161,38,0.48)'),
      transparent: true,
      depthWrite: false,
    })
  );
  sunGlow.scale.set(SUN.size * 7.5, SUN.size * 7.5, 1);
  sunGroup.add(sunGlow);

  /* 惑星 */
  const planetObjs = [],
    orbitLines = [];
  PLANETS.forEach((p, i) => {
    const grp = new THREE.Group();
    scene.add(grp);
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(p.size, 28, 28),
      new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(art[i + 1].surface) })
    );
    grp.add(mesh);
    if (p.en === 'SATURN') {
      grp.rotation.z = 0.43;
      for (const [a, b, color] of [
        [1.25, 1.76, 0xf0d69f],
        [1.83, 2.08, 0xc6a36f],
      ]) {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(p.size * a, p.size * b, 72),
          new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, opacity: 0.88 })
        );
        ring.rotation.x = Math.PI / 2;
        grp.add(ring);
      }
    }
    /* 軌道線 */
    const N = 200,
      pos = new Float32Array(N * 3);
    for (let k = 0; k < N; k++) {
      const a = (k / N) * TAU;
      pos[k * 3] = Math.cos(a) * p.orb;
      pos[k * 3 + 1] = 0;
      pos[k * 3 + 2] = Math.sin(a) * p.orb;
    }
    const og = new THREE.BufferGeometry();
    og.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const ol = new THREE.LineLoop(
      og,
      new THREE.LineBasicMaterial({ color: 0x8da8d6, transparent: true, opacity: 0.42 })
    );
    scene.add(ol);
    orbitLines.push(ol);
    planetObjs.push({ grp, mesh });
  });

  /* ---------- 配置更新 ---------- */
  const temp = new THREE.Vector3();
  function updatePositions(w, h) {
    const pixels = (h * camera.zoom) / (2 * Math.tan((camera.fov * Math.PI) / 360));
    const positions = [];
    for (let i = -1; i < PLANETS.length; i++) {
      const sun = i === -1;
      const p = sun ? SUN : PLANETS[i];
      const grp = sun ? sunGroup : planetObjs[i].grp;
      if (!sun) {
        const a = angle(i);
        grp.position.set(Math.cos(a) * p.orb, 0, -Math.sin(a) * p.orb);
        planetObjs[i].mesh.rotation.y = state.simDays * 0.016;
        const orbit = orbitLines[i];
        orbit.visible = state.orbits;
        orbit.material.color.set(state.selected === i ? 0x6bf1d5 : 0x8da8d6);
        orbit.material.opacity = state.selected === i ? 0.95 : 0.42;
      }
      temp.copy(grp.position).applyMatrix4(camera.matrixWorldInverse);
      const scale = pixels / -temp.z;
      // Keep small planets visible even on the far side and on narrow screens.
      const min = Math.min(6, Math.max(3, Math.min(w, h) * 0.011));
      const r = Math.max(min * (sun ? 2.25 : 1), p.size * scale * (sun ? 1 : 1.35));
      grp.scale.setScalar(r / (p.size * scale));
      temp.applyMatrix4(camera.projectionMatrix);
      positions.push({ x: ((1 + temp.x) * w) / 2, y: ((1 - temp.y) * h) / 2, r: i === 5 ? r * 1.55 : r });
    }
    return positions;
  }

  const views = document.querySelectorAll('[data-pitch]');
  for (const b of views)
    b.onclick = () => {
      cam.pitch = Number(b.dataset.pitch);
      cam.yaw = startYaw;
      views.forEach(v => v.classList.toggle('on', v === b));
    };
  cv.classList.add('horizontal');
  let turn = null;
  cv.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) {
      turn = null;
      return;
    }
    turn = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: cam.yaw, rotating: false };
    cv.setPointerCapture(e.pointerId);
  });
  cv.addEventListener('pointermove', e => {
    if (turn?.id !== e.pointerId) return;
    const dx = e.clientX - turn.x,
      dy = e.clientY - turn.y;
    if (!turn.rotating) {
      if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 7) {
        turn = null;
        return;
      }
      if (Math.abs(dx) < 7) return;
      turn.rotating = true;
    }
    cam.yaw = turn.yaw + dx * 0.008;
  });
  cv.addEventListener('pointerup', e => {
    if (turn?.id === e.pointerId && !turn.rotating && Math.hypot(e.clientX - turn.x, e.clientY - turn.y) < 7)
      pick(e.offsetX, e.offsetY);
    turn = null;
  });
  cv.addEventListener('pointercancel', () => (turn = null));

  /* ---------- ループ＆リサイズ ---------- */
  let width, height, dpr, pitch;
  animate(() => {
    const w = cv.clientWidth,
      h = cv.clientHeight;
    if (w < 40 || h < 40) return;
    const ratio = Math.min(devicePixelRatio, 2);
    if (w !== width || h !== height || dpr !== ratio || cam.pitch !== pitch) {
      width = w;
      height = h;
      dpr = ratio;
      pitch = cam.pitch;
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      fitOrbit(w, h);
    }
    applyCamera();
    const points = updatePositions(w, h);
    renderer.render(scene, camera);
    showNames(points);
  });
}

// WebGL が無効な教室端末では同じ公転周期で俯瞰図を表示する。
function flatOrbits() {
  const c = cv.getContext('2d');
  const ctl = document.querySelector('.controls');
  ctl.insertAdjacentHTML('beforeend', '<p class="note">この端末では上から見た平面図を表示中です。</p>');
  document.querySelector('#views').remove();
  document.querySelector('#hint').textContent = '天体をタップしてデータを見よう。';
  cv.onclick = e => pick(e.offsetX, e.offsetY);
  animate(() => {
    const w = cv.clientWidth,
      h = cv.clientHeight;
    if (w < 40 || h < 40) return;
    if (cv.width !== 2 * w || cv.height !== 2 * h) {
      cv.width = w * 2;
      cv.height = h * 2;
    }
    c.setTransform(2, 0, 0, 2, 0, 0);
    c.fillStyle = '#050a16';
    c.fillRect(0, 0, w, h);
    const scale = Math.min(w, h);
    const points = [SUN, ...PLANETS].map((p, k) => {
      const orbit = (k * scale) / 18.7,
        a = k ? angle(k - 1) : 0;
      if (k && state.orbits) {
        c.beginPath();
        c.arc(w / 2, h / 2, orbit, 0, TAU);
        c.strokeStyle = state.selected === k - 1 ? '#6bf1d5' : '#415271';
        c.stroke();
      }
      const r = Math.max(4, ((p.size + 1) * scale) / 160);
      return { x: w / 2 + orbit * Math.cos(a), y: h / 2 - orbit * Math.sin(a), r };
    });
    points.forEach(({ x, y, r }, i) => {
      const size = r * (i === 6 ? 1.8 : 1.15);
      c.drawImage(art[i].disc, x - size, y - size, 2 * size, 2 * size);
    });
    showNames(points);
  });
}
window.observation = () => {
  const elapsed = '経過 ' + Math.floor(state.simDays).toLocaleString('ja-JP') + ' 日';
  if (state.selected === -2) return elapsed;
  if (state.selected === -1) return '太陽　' + elapsed;
  const p = PLANETS[state.selected];
  return p.jp + '　公転 ' + days(p) + '　' + elapsed;
};

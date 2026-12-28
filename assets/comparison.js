// Each snapshot stays on this page, independent of the running experiment.
// Store only the readouts and the rendered figure. Never write learner data.
function setupComparison({ id, visual, stage, controls, dialog, openDialog }) {
  const $ = selector => document.querySelector(selector);
  const compare = document.createElement('button');
  compare.id = 'compare';
  compare.title = '図を記録';
  compare.innerHTML = labIcon('camera') + '図を記録';
  $('#wide').before(compare);
  const notice = document.createElement('div');
  notice.className = 'record-notice';
  notice.setAttribute('role', 'status');
  $('header').after(notice);
  let saved, noticeTimer;

  function announce(message) {
    clearTimeout(noticeTimer);
    notice.textContent = message;
    if (message) noticeTimer = setTimeout(() => (notice.textContent = ''), 2800);
  }
  // A short confirmation should never cover the next part of the experiment.
  for (const type of ['pointerdown', 'keydown', 'scroll']) {
    window.addEventListener(
      type,
      () => {
        if (notice.textContent) announce('');
      },
      { capture: true, passive: true }
    );
  }

  // Reuse the displayed precision, units and mode-specific wording, even in
  // projection mode where the entire controls column is out of view.
  function conditions(basic) {
    const result = new Map();
    if (id === 'solar') result.set('経過時間', Math.floor(state.simDays).toLocaleString('ja-JP') + ' 日');
    const topic = $('.relation-nav [aria-pressed=true]');
    if (topic) result.set('画面', topic.textContent);
    if (basic) {
      const target = $('.rel-wheel [aria-pressed=true]');
      result.set('求めるもの', target.dataset.quantity);
    }
    const root = basic ? $('.rel-inputs') : controls;
    for (const el of root.querySelectorAll('.sl,.seg,.toggle,select,input[type=date]')) {
      if (el.closest('[hidden],.hide') && !(id === 'heat' && el.matches('.sl'))) continue;
      if (el.matches('.sl')) {
        const label = el.querySelector('label').textContent;
        result.set(label.replace('（日本時間）', ''), el.querySelector('b').textContent);
      } else if (el.matches('.seg')) {
        const key = el.getAttribute('aria-label'),
          active = el.querySelector('button.on');
        if (key && active && !el.matches('#sample,#phaseSteps,#focusSteps,#times'))
          result.set(key, active.textContent);
      } else if (el.matches('.toggle')) {
        result.set(el.textContent.trim(), el.classList.contains('on') ? 'オン' : 'オフ');
      } else if (el.id !== 'preset') {
        const key =
          id === 'solar'
            ? '天体'
            : el.getAttribute('aria-label') || el.labels[0]?.firstChild.textContent.trim();
        const value = el.matches('select') ? el.selectedOptions[0]?.textContent : el.value;
        if (key && value) result.set(key, id === 'solar' && el.value === '-2' ? '全体' : value);
      }
    }
    return result;
  }

  // SVG fills and clip paths use local IDs. Give each copy its own tree.
  function frame() {
    const basic = document.body.classList.contains('basic-view');
    const source = basic ? $('.rel-graph svg') : visual;
    const { width, height } = source.getBoundingClientRect();
    const host = document.createElement('div');
    host.className = 'still';
    host.style.setProperty('--ratio', width / height);
    host.inert = true;
    const root = host.attachShadow({ mode: 'closed' });
    const copy = source.cloneNode(true);
    const style = document.createElement('style');
    style.textContent =
      '*{animation:none!important;pointer-events:none} svg text{font-weight:600}svg .flow{stroke-dasharray:8 9}svg .beam{filter:drop-shadow(0 0 5px currentColor)}';
    root.append(style);
    if (source instanceof HTMLCanvasElement) {
      source.dispatchEvent(new Event('snapshot'));
      const context = copy.getContext('2d');
      context.drawImage(source, 0, 0);
      // Planet names and the selection ring live outside the WebGL canvas.
      if (id === 'solar') {
        const bounds = source.getBoundingClientRect();
        context.scale(copy.width / width, copy.height / height);
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        for (const el of stage.querySelectorAll('.planet-name:not([hidden]),.planet-marker:not([hidden])')) {
          const box = el.getBoundingClientRect(),
            css = getComputedStyle(el);
          const x = box.left - bounds.left + box.width / 2,
            y = box.top - bounds.top + box.height / 2;
          if (el.classList.contains('planet-marker')) {
            context.strokeStyle = css.borderColor;
            context.lineWidth = 2;
            context.beginPath();
            context.arc(x, y, box.width / 2, 0, 2 * Math.PI);
            context.stroke();
          } else {
            context.shadowBlur = 5;
            context.shadowColor = '#02050c';
            context.fillStyle = css.color;
            context.font = css.fontWeight + ' ' + css.fontSize + ' ' + css.fontFamily;
            context.fillText(el.textContent, x, y);
          }
        }
      }
    }
    if (id === 'stars') {
      root.append($('link[href$="stars.css"]').cloneNode());
      const wrapper = document.createElement('div');
      wrapper.className = 'stars';
      wrapper.style.height = '100%';
      wrapper.append(copy);
      root.append(wrapper);
    } else root.append(copy);
    copy.style.cssText = 'width:100%;height:100%;display:' + (id === 'stars' ? 'flex' : 'block');
    const strip = $('.summary');
    let summary = basic
      ? $('.rel-example').innerText
      : window.observation?.() || strip?.dataset.record || strip?.innerText || '';
    if (id === 'stars') summary = $('#dateLabel').textContent + '　' + $('#timeLabel').textContent;
    if (id === 'sky') summary = $('#stamp').textContent + '　' + $('#skyStatus').firstChild.textContent;
    const readings = new Map();
    if (!basic)
      for (const row of document.querySelectorAll('aside .meter')) {
        const key = row.querySelector('.k')?.textContent,
          value = row.querySelector('.v')?.textContent;
        if (key && value) readings.set(key, value);
      }
    return { host, summary: summary.replace(/\s+/g, ' '), settings: conditions(basic), readings };
  }

  function changes(current) {
    function difference(field) {
      const rows = [];
      for (const [key, value] of current[field]) {
        const old = saved[field].get(key);
        if (old && old !== value) rows.push([key, old, value]);
      }
      return rows;
    }
    let rows = difference('settings'),
      label = '変わった条件';
    if (!rows.length) {
      rows = difference('readings');
      label = '変わった値';
    }
    if (!rows.length) return;
    const table = document.createElement('table');
    table.className = 'differences';
    const header = table.createTHead().insertRow();
    for (const text of [label, '記録した図', '今の図']) {
      const th = document.createElement('th');
      th.scope = 'col';
      th.textContent = text;
      header.append(th);
    }
    const body = table.createTBody();
    for (const [key, old, value] of rows) {
      const row = body.insertRow(),
        title = document.createElement('th');
      title.scope = 'row';
      title.textContent = key;
      row.append(title);
      row.insertCell().textContent = old;
      row.insertCell().textContent = value;
    }
    $('.comparison').append(table);
  }

  compare.onclick = () => {
    if (!saved) {
      saved = frame();
      compare.innerHTML = labIcon('compare') + '図を比較';
      compare.classList.add('recorded');
      compare.title = '図を比較';
      compare.setAttribute('aria-haspopup', 'dialog');
      announce('図を記録しました。条件を変えて比較できます。');
      return;
    }
    announce('');
    const current = frame();
    openDialog(
      '図を見比べる',
      `
      <div class="comparison"><div class="frames"></div></div>
      <div class="frame-actions">
        <button>${labIcon('trash')}記録を消す</button>
        <button class="primary">${labIcon('camera')}今の図を基準にする</button>
      </div>`
    );
    for (const [name, item] of [
      ['記録した図', saved],
      ['今の図', current],
    ]) {
      const fig = document.createElement('figure');
      const caption = document.createElement('figcaption');
      const heading = document.createElement('b');
      heading.textContent = name;
      caption.append(heading, document.createTextNode(item.summary));
      fig.append(caption, item.host);
      $('.frames').append(fig);
    }
    changes(current);
    $('.frame-actions button').onclick = () => {
      saved = null;
      compare.innerHTML = labIcon('camera') + '図を記録';
      compare.classList.remove('recorded');
      compare.title = '図を記録';
      compare.removeAttribute('aria-haspopup');
      dialog.close();
      announce('記録を消しました');
    };
    $('.frame-actions button:last-child').onclick = () => {
      saved = current;
      dialog.close();
      announce('比較の基準を今の図に変えました');
    };
  };
}

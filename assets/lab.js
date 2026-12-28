(() => {
  const $ = selector => document.querySelector(selector);
  const id = location.pathname
    .split('/')
    .pop()
    .replace(/\.html$/, '');
  const { title, task, field } = Lessons.find(lesson => lesson.id === id);
  const subject = Subjects.find(subject => subject.name === field);
  const stage = $('.stage'),
    controls = $('.controls'),
    main = $('main'),
    header = $('header');
  const visual = $('#cv');
  document.body.dataset.lesson = id;
  document.body.style.setProperty('--accent', subject.color);
  const back = header.querySelector('.home');
  back.setAttribute('aria-label', '教材一覧へ');
  back.href = './#lesson-' + id;
  back.innerHTML = labIcon('arrow') + '<span>一覧</span>';
  const heading = $('h1');
  heading.innerHTML = `<button class="lesson-picker" aria-label="${title}　教材を探す" title="教材を探す">
    ${labIcon(subject.id)}<span>${title}</span>${labIcon('chevron')}</button>`;
  setupFinder($('.lesson-picker'), id);
  header.insertAdjacentHTML(
    'beforeend',
    `
    <button id="wide" aria-pressed="false" title="大画面">${labIcon('expand')}大画面</button>
    <button id="settings" aria-expanded="false">${labIcon('sliders')}条件を変える</button>`
  );

  main.prepend(controls);
  for (const el of controls.querySelectorAll('[data-icon]')) {
    if (!el.querySelector('svg')) el.insertAdjacentHTML('afterbegin', labIcon(el.dataset.icon));
  }
  controls.setAttribute('aria-labelledby', 'control-title');
  controls.setAttribute('role', 'region');
  controls.insertAdjacentHTML(
    'afterbegin',
    `
    <div class="control-head">
      <h2 id="control-title">${labIcon('sliders')}操作</h2>
      <button id="help" aria-haspopup="dialog">${labIcon('help')}使い方</button>
    </div>`
  );
  visual.setAttribute('aria-label', title + 'のシミュレーション');
  const pane = document.createElement('section');
  pane.className = 'visual';
  pane.setAttribute('aria-label', '実験の図');
  main.insertBefore(pane, stage);
  const guide = stage.querySelector('.task');
  if (guide) pane.append(guide);
  else
    pane.innerHTML = `<div class="task prompt"><b>${labIcon('target')}やってみよう</b><span>${window.lessonTask || task}</span></div>`;
  pane.append(stage);
  const tools = document.createElement('div');
  tools.className = 'tools';
  pane.append(tools);
  if ($('.summary')) tools.append($('.summary'));
  if (window.observation) {
    const output = document.createElement('span');
    output.className = 'reading';
    tools.append(output);
    const update = () => {
      if (document.hidden) return;
      const result = window.observation();
      if (output.textContent !== result) output.textContent = result;
    };
    update();
    visual.addEventListener('diagramdraw', update);
  }
  // Keep native document scrolling on phones. Shortcuts move keyboard focus too.
  const sidePanel = $('aside');
  if (!sidePanel.hasAttribute('aria-label')) sidePanel.setAttribute('aria-label', '観察データと解説');
  const explanationBody = sidePanel.querySelector('#explanation,#tab-explain,#facts');
  if (explanationBody) explanationBody.insertAdjacentHTML('beforeend', relatedLessons(id));
  const tabs = [...sidePanel.querySelectorAll('.tabbar button')];
  const dataTab = tabs[0],
    explanation = tabs[1];
  // Let keyboard users scroll a long readout. Short panels and the stacked
  // phone layout don't need another stop in the tab order.
  const panelBody = sidePanel.querySelector('.panelbody');
  function syncScrollable(element, label) {
    const scrollable =
      getComputedStyle(element).overflowY === 'auto' && element.scrollHeight > element.clientHeight + 1;
    if (scrollable) {
      element.tabIndex = 0;
      element.setAttribute('role', 'region');
      element.setAttribute('aria-label', label);
    } else {
      for (const name of ['tabindex', 'role', 'aria-label']) element.removeAttribute(name);
    }
  }
  function syncPanelAccess() {
    const selected = tabs.find(el => el.classList.contains('on'));
    syncScrollable(panelBody, selected?.textContent || sidePanel.getAttribute('aria-label'));
  }
  // Canvas lessons rebuild the panel when the tab or experiment changes.
  // Watch the current children without retaining the old diagrams.
  const panelObserver = new ResizeObserver(syncPanelAccess);
  function watchPanel() {
    panelObserver.disconnect();
    panelObserver.observe(panelBody);
    for (const content of panelBody.children) panelObserver.observe(content);
  }
  watchPanel();
  new MutationObserver(watchPanel).observe(panelBody, { childList: true });
  for (const button of tabs) {
    button.insertAdjacentHTML('afterbegin', labIcon(button === dataTab ? 'chart' : 'book'));
    button.addEventListener('click', () => ($('.panelbody').scrollTop = 0));
  }
  const jump = document.createElement('button');
  jump.id = 'jump';
  tools.append(jump);
  const inData = () =>
    sidePanel.getBoundingClientRect().top <= pane.getBoundingClientRect().bottom + 18 ||
    (scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2);
  function jumpLabel() {
    if (!jump.offsetWidth) return;
    const goUp = inData();
    const label = goUp ? '操作へ' : id === 'solar' ? '天体データ' : 'データ';
    if (jump.textContent === label) return;
    jump.classList.toggle('up', goUp);
    jump.innerHTML = label + labIcon('arrow');
  }
  function goTo(target, tab) {
    if (tab) tab.click();
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
    window.scrollTo(
      0,
      target === controls ? 0 : scrollY + target.getBoundingClientRect().top - pane.offsetHeight - 10
    );
    jumpLabel();
  }
  jump.onclick = () => (inData() ? goTo(controls) : goTo(sidePanel, dataTab));
  if (explanation) {
    $('.control-head').insertAdjacentHTML(
      'beforeend',
      `<button id="read-more">${labIcon('book')}解説</button>`
    );
    $('#read-more').onclick = () => goTo(sidePanel, explanation);
  }
  addEventListener('scroll', jumpLabel, { passive: true });
  addEventListener('resize', jumpLabel);
  new ResizeObserver(jumpLabel).observe(main);
  jumpLabel();

  const wide = $('#wide'),
    settings = $('#settings');
  function expose(on) {
    document.body.classList.toggle('adjust', on);
    settings.setAttribute('aria-expanded', on);
    settings.innerHTML = labIcon('sliders') + (on ? '条件を隠す' : '条件を変える');
  }
  settings.onclick = () => expose(!document.body.classList.contains('adjust'));
  function setWide(on) {
    expose(false);
    document.body.classList.toggle('wide', on);
    wide.innerHTML = on ? labIcon('shrink') + '戻す' : labIcon('expand') + '大画面';
    wide.setAttribute('aria-pressed', on);
    wide.title = on ? '元の表示に戻す' : '大画面';
    if (on) window.scrollTo(0, 0);
  }
  const compact = matchMedia('(max-width:720px) and (orientation:portrait), (max-width:539px)');
  compact.addEventListener('change', () => {
    if (compact.matches) setWide(false);
  });
  wide.onclick = () => setWide(!document.body.classList.contains('wide'));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !$('dialog[open]') && document.body.classList.contains('wide')) {
      setWide(false);
      wide.focus();
    }
  });

  const dialog = document.createElement('dialog');
  dialog.className = 'lesson-dialog';
  dialog.setAttribute('aria-labelledby', 'dialogTitle');
  document.body.append(dialog);
  const dialogObserver = new ResizeObserver(entries => {
    for (const { target } of entries) {
      if (dialog.open && target.isConnected) syncScrollable(target, $('#dialogTitle').textContent);
    }
  });
  function openDialog(heading, body) {
    dialogObserver.disconnect();
    dialog.innerHTML = `<div class="dialog-head"><h2 id="dialogTitle">${heading}</h2>
      <form method="dialog"><button class="dismiss" aria-label="閉じる">${labIcon('close')}</button></form></div>${body}`;
    dialog.showModal();
    dialogObserver.observe(dialog.querySelector('.instructions,.comparison'));
  }
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    )
      dialog.close();
  });
  $('#help').onclick = () => {
    const mode = controls.querySelector('.seg button.on[data-help]');
    const hint = mode?.dataset.help || $('.hint')?.innerHTML;
    const drag = !hint && (visual.querySelector('[data-grip]') || $('.drag-zone:not([hidden])'));
    const hasSlider = [...controls.querySelectorAll('.sl')].some(row => row.offsetWidth);
    openDialog(
      '使い方',
      `<div class="instructions">
      <h3>${labIcon('target')}${mode ? mode.textContent : title}</h3>
      <p>${$('.prompt span')?.textContent || task}</p>
      ${hint ? '<p>' + hint + '</p>' : drag ? '<p>図の中の点をドラッグして条件を変えられます。</p>' : ''}
      ${hasSlider ? '<p>「−」「＋」で値を少しずつ変えられます。</p>' : ''}
      <h3>${labIcon('compare')}変化を見比べる</h3>
      <p>「図を記録」を押し、条件を変えてから「図を比較」を押します。教材の移動や再読み込みで記録は消えます。</p>
    </div>`
    );
  };

  setupComparison({ id, visual, stage, controls, dialog, openDialog });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    dialogObserver.disconnect();
    dialog.replaceChildren();
  });

  // Leave label, input and displayed value adjacent for lesson-specific formatting.
  function addSteppers(sl) {
    const range = sl.querySelector('input[type=range]'),
      label = sl.querySelector('label');
    const value = sl.querySelector('b');
    if (!range || !label || !value) return;
    label.htmlFor = range.id;
    const hasValueText = range.hasAttribute('aria-valuetext');
    const less = document.createElement('button'),
      more = document.createElement('button');
    for (const [button, dir] of [
      [less, -1],
      [more, 1],
    ]) {
      button.className = 'nudge';
      button.type = 'button';
      button.innerHTML = labIcon(dir < 0 ? 'minus' : 'plus');
      button.onclick = () => {
        // A gesture can be continuous. Step at the precision of the readout.
        if (range.step === 'any') range.value = (Number(range.value) + dir * 0.1).toFixed(2);
        else range.stepUp(dir * ({ age: 10, day: 25 }[range.id] || 1));
        range.dispatchEvent(new Event('input', { bubbles: true }));
        range.dispatchEvent(new Event('change', { bubbles: true }));
      };
    }
    sl.prepend(less);
    sl.append(more);
    function update() {
      const text = label.textContent;
      if (!hasValueText && range.getAttribute('aria-valuetext') !== value.textContent)
        range.setAttribute('aria-valuetext', value.textContent);
      if (less.getAttribute('aria-label') !== text + 'を減らす') {
        less.setAttribute('aria-label', text + 'を減らす');
        more.setAttribute('aria-label', text + 'を増やす');
      }
      less.disabled = range.disabled || +range.value <= +range.min;
      more.disabled = range.disabled || +range.value >= +range.max;
    }
    const observer = new MutationObserver(update);
    observer.observe(value, { childList: true, subtree: true, characterData: true });
    observer.observe(label, { childList: true });
    observer.observe(range, { attributes: true, attributeFilter: ['min', 'max', 'disabled'] });
    update();
  }
  controls.querySelectorAll('.sl').forEach(addSteppers);
  for (const group of controls.querySelectorAll('.seg')) {
    const caption = group.previousElementSibling;
    if (caption?.matches('.caption')) {
      group.setAttribute('role', 'group');
      group.setAttribute('aria-label', caption.textContent);
    }
  }
  for (const toggle of controls.querySelectorAll('.toggle')) {
    toggle.tabIndex = 0;
    toggle.setAttribute('role', 'switch');
    toggle.onkeydown = event => {
      if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        toggle.click();
      }
    };
  }
  const selection = '.seg button,.tabbar button,.toggle';
  // Arrow keys change one choice in place. Keep ordinary Tab navigation
  // and the native keyboard behavior of range inputs and select menus.
  document.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey || event.isComposing) return;
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    if (!event.target.matches('button')) return;
    const group = event.target.closest('.seg,.tabbar,.relation-nav,.rel-wheel');
    if (!group) return;
    const options = [...group.querySelectorAll('button:enabled')].filter(button => button.offsetWidth);
    const at = options.indexOf(event.target);
    if (at < 0 || options.length < 2) return;
    const offset = event.key === 'ArrowLeft' ? -1 : 1;
    const index =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? options.length - 1
          : (at + offset + options.length) % options.length;
    event.preventDefault();
    if (index !== at) {
      options[index].focus();
      options[index].click();
    }
  });
  function sync(button) {
    const attr = button.matches('.toggle') ? 'aria-checked' : 'aria-pressed';
    const next = String(button.classList.contains('on'));
    if (button.getAttribute(attr) !== next) button.setAttribute(attr, next);
  }
  const obs = new MutationObserver(changes => {
    for (const { target } of changes) if (target.matches(selection)) sync(target);
  });
  for (const el of [controls, $('.tabbar')]) {
    if (el) obs.observe(el, { subtree: true, attributes: true, attributeFilter: ['class'] });
  }
  document.querySelectorAll(selection).forEach(sync);
})();

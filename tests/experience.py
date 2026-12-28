"""Shared lesson navigation, experiment controls and the WebGL-free view.

Serve the project root on port 4173. Set WEBKIT=1 to exercise the WebKit build.
"""
import os
import sys
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:4173/'
STEP_CHECK = """async () => {
  const next = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  const checked = new Set(), failures = [];
  const fail = (range, why) => failures.push(range.id + ' ' + why);
  async function check() {
    for (const range of document.querySelectorAll('.controls .sl input[type=range]')) {
      if (checked.has(range) || range.disabled || !range.offsetWidth) continue;
      checked.add(range);
      const group = range.closest('.sl'), label = group.querySelector('label');
      const [less, more] = group.querySelectorAll('.nudge');
      if (!less || !more || label.control !== range || !range.getAttribute('aria-valuetext')) {
        fail(range,'missing value or buttons');
        continue;
      }
      if (!less.getAttribute('aria-label').includes(label.textContent) ||
          !more.getAttribute('aria-label').includes(label.textContent)) fail(range,'button names');
      if (less.disabled !== (+range.value <= +range.min) ||
          more.disabled !== (+range.value >= +range.max)) fail(range,'endpoints');
      if (+range.max === +range.min) continue;
      const before = +range.value;
      const sign = more.disabled ? -1 : 1;
      (sign < 0 ? less : more).click();
      await next();
      if ((range.value - before)*sign <= 0) fail(range,'no step: '+before+' to '+range.value);
      (sign < 0 ? more : less).click();
      await next();
    }
    for (const b of document.querySelectorAll('.seg button,.tabbar button,.toggle')) {
      const attr = b.matches('.toggle') ? 'aria-checked' : 'aria-pressed';
      if (b.getAttribute(attr) !== String(b.classList.contains('on'))) fail(b,'wrong '+attr);
    }
  }
  await next();
  await check();
  for (const option of document.querySelectorAll('#modeSeg button, #mode button, #kind button')) {
    if (option.offsetWidth) {
      option.click();
      await next();
      await check();
    }
  }
  return {count:checked.size,failures};
}"""


def run(browser):
    errors = []
    page = browser.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True,
                            has_touch=True, locale='ja-JP', reduced_motion='reduce')
    page.set_default_timeout(6000)
    page.on('pageerror', lambda e: errors.append((page.url, str(e))))

    def open_lesson(name):
        page.goto(BASE + name + '.html')
        page.wait_for_selector('#help', state='attached')
        if page.locator('[data-topic=lab]').count():
            page.tap('[data-topic=lab]')

    page.goto(BASE)
    links = page.locator('#grid a').evaluate_all("els=>els.map(e=>e.getAttribute('href').split('.')[0])")
    assert len(links) == len(set(links)) == 42
    page.tap('.subjects a[href="#math"]')
    page.wait_for_selector('header[data-pinned]')
    assert page.locator('.search-open').evaluate("""e=>{
        const r=e.getBoundingClientRect();
        return r.top>=0 && r.bottom<=55 && r.width>=44 && r.height>=44;
    }""")
    page.tap('.search-open')
    page.wait_for_selector('.finder input')
    # Native dialog close notifications can arrive after a second open.
    assert page.evaluate("""() => {
        document.querySelector('dialog.finder').close();
        document.querySelector('.search-open').click();
        return document.querySelectorAll('#finder-title').length === 1 &&
          document.activeElement === document.querySelector('dialog.finder input');
    }""")
    page.keyboard.press('Escape')
    assert page.evaluate('scrollY > innerHeight')
    page.keyboard.press('/')
    search = page.locator('dialog.finder input')
    results = page.locator('.finder-results a')
    assert search.evaluate('e=>e===document.activeElement')
    assert results.count() == 42
    for term, target in [('ひかりのはんしゃとくっせつ', 'light'), ('トツレンズ', 'lens'),
                         ('すうがく　ピタゴラス', 'pythagoras'), ('中２ 電流', 'circuit'),
                         ('くもわ', 'ratio'), ('ﾓﾉｺｰﾄﾞ', 'sound'), ('ｐ波', 'quake')]:
        search.fill(term)
        assert results.first.get_attribute('href') == target + '.html', term
    search.fill('検索結果がない言葉')
    assert results.count() == 0 and page.locator('.finder-results p').is_visible()
    search.fill('電気回路')
    search.dispatch_event('keydown', {'key': 'Enter', 'isComposing': True})
    assert search.is_visible()
    page.keyboard.press('ArrowDown')
    assert results.first.evaluate('e=>e===document.activeElement')
    page.keyboard.press('Enter')
    page.wait_for_url(BASE + 'circuit.html')
    page.tap('#volt + b + button')
    voltage = page.locator('#volt').input_value()
    page.tap('.lesson-picker')
    page.tap('.finder-results [aria-current]')
    assert page.locator('#volt').input_value() == voltage
    page.tap('#read-more')
    page.wait_for_selector('.tabbar button:last-child[aria-pressed=true]')
    assert '操作' in page.locator('#jump').inner_text()
    page.tap('#jump')
    page.wait_for_function('scrollY===0')
    page.tap('a.home')
    page.wait_for_url(BASE + '#lesson-circuit')
    assert page.locator('#lesson-circuit').evaluate('e=>e.getBoundingClientRect().bottom<=innerHeight')
    print('PASS search, keyboard, current experiment, explanation and return')

    count = 0
    for name in links:
        open_lesson(name)
        result = page.evaluate(STEP_CHECK)
        count += result['count']
        if result['failures']:
            errors.append((name, result['failures']))
            print(name, result['failures'], flush=True)
    print('Checked', count, 'range controls on', len(links), 'lessons')

    open_lesson('light')
    page.tap('#compare')
    page.tap('#angle + b + button')
    page.tap('#compare')
    table = page.locator('table.differences')
    assert '入射角' in table.inner_text()
    captions = page.locator('.frames figcaption').all_inner_texts()
    assert '入射角 40°' in captions[0] and '屈折角 28.9°' in captions[0]
    assert '入射角 41°' in captions[1]
    assert table.locator('td').all_inner_texts() == ['40°', '41°']
    page.tap('.frame-actions button:last-child')
    page.tap('#compare')
    assert table.count() == 0
    page.tap('.frame-actions button:first-child')
    assert page.locator('#compare').inner_text() == '図を記録'
    print('PASS comparison values, replacement and deletion')

    open_lesson('balance')
    page.tap('.controls .cbtn:nth-of-type(2)')
    assert page.evaluate('model.extra === 0 && model.left === 2 && model.right === 6')
    page.tap('.controls .cbtn:nth-of-type(3)')
    assert page.evaluate('model.left === 1 && model.right === 3')
    for left, right in [(2, 6), (2, 10)]:
        page.tap('.quick-actions button:first-child')
        assert page.evaluate('[model.left,model.right]') == [left, right]
    assert page.locator('.quick-actions button:first-child').is_disabled()

    open_lesson('gene')
    cell = page.locator('[data-seed="3"]')
    cell.tap()
    assert 'aa（しわ）' in page.locator('.summary').inner_text()
    cell.focus()
    page.keyboard.press('Space')
    assert cell.get_attribute('aria-pressed') == 'false'
    assert cell.evaluate('e=>e===document.activeElement')
    page.tap('#read-more')
    page.tap('.related a[href="chance.html"]')
    page.wait_for_url(BASE + 'chance.html')
    page.tap('.quick-actions button:nth-child(2)')
    assert page.evaluate('model.n === 10')
    page.tap('.quick-actions button:nth-child(4)')
    assert page.evaluate('model.n === 1010')

    open_lesson('quake')
    for wave in ['P', 'S']:
        page.locator('#arrival' + wave).evaluate('el=>el.click()')
        seconds = float(page.locator('#time').input_value())
        assert abs(seconds - (60 / (7 if wave == 'P' else 3.5))) < .06
    open_lesson('energy')
    assert page.evaluate('paused')
    page.locator('#stepTime').evaluate('el=>el.click()')
    assert page.evaluate('paused && energies().v > 0')
    print('PASS scale undo, inheritance, related lessons, trials and time controls')

    # The visible experiment determines the instructions and the keyboard target.
    open_lesson('force')
    page.locator('#modeSeg button:first-child').focus()
    page.keyboard.press('ArrowRight')
    page.wait_for_selector('#modeSeg button:last-child[aria-pressed=true]')
    page.tap('#help')
    assert '斜面の角度' in page.locator('.instructions').inner_text()
    assert '矢印の先をドラッグ' not in page.locator('.instructions').inner_text()
    page.keyboard.press('Escape')
    page.locator('#modeSeg button:last-child').focus()
    page.keyboard.press('Home')
    page.wait_for_selector('#modeSeg button:first-child[aria-pressed=true]')
    page.tap('#help')
    assert '矢印の先をドラッグ' in page.locator('.instructions').inner_text()
    assert '少しずつ' not in page.locator('.instructions').inner_text()
    page.keyboard.press('Escape')

    open_lesson('pressure')
    page.locator('.relation-nav [data-topic=lab]').focus()
    page.keyboard.press('End')
    page.wait_for_selector('[data-topic=density][aria-pressed=true]')
    page.locator('.rel-wheel button:first-child').focus()
    page.keyboard.press('ArrowLeft')
    page.wait_for_selector('.rel-wheel button:last-child[aria-pressed=true]')
    page.locator('[data-topic=density]').focus()
    page.keyboard.press('Home')
    page.wait_for_selector('[data-topic=lab][aria-pressed=true]')
    page.locator('.tabbar button:first-child').focus()
    page.keyboard.press('ArrowRight')
    page.wait_for_selector('.tabbar button:last-child[aria-pressed=true]')
    assert page.locator('.related').is_visible()
    print('PASS choice keys, current instructions, formula and data tabs')

    # A short screen still needs access to the entire comparison table.
    page.set_viewport_size({'width': 568, 'height': 320})
    open_lesson('light')
    page.click('#compare')
    page.click('#side button:nth-child(2)')
    page.click('#angle + b + button')
    page.click('#compare')
    page.wait_for_selector('.comparison[tabindex="0"]')
    page.locator('.comparison').focus()
    page.keyboard.press('End')
    page.wait_for_function("document.querySelector('.comparison').scrollTop>0")
    assert page.locator('dialog .dismiss').evaluate('e=>e.getBoundingClientRect().top>=0')
    page.keyboard.press('Escape')
    print('PASS keyboard scrolling in a short comparison dialog')

    page.set_viewport_size({'width': 1366, 'height': 768})
    open_lesson('battery')
    panel = page.locator('.panelbody')
    if panel.evaluate('e=>e.scrollHeight>e.clientHeight+1'):
        assert panel.evaluate('e=>e.tabIndex===0')
        panel.focus()
        page.keyboard.press('End')
        page.wait_for_function("document.querySelector('.panelbody').scrollTop>0")
    page.click('#wide')
    page.click('#settings')
    page.click('#help')
    page.keyboard.press('Escape')
    page.wait_for_selector('dialog[open]', state='detached')
    assert page.locator('#wide').get_attribute('aria-pressed') == 'true'
    page.keyboard.press('Escape')
    assert page.locator('#wide').get_attribute('aria-pressed') == 'false'

    # Playback must not continue behind a dialog that hides the sound switches.
    open_lesson('sound')
    if page.evaluate('Boolean(AudioDriver)'):
        page.tap('#tgSnd')
        assert page.evaluate('sndOn && !!oscB && soundStatus.hidden')
        page.tap('.lesson-picker')
        assert page.evaluate('!sndOn && !sndAOn')
        page.keyboard.press('Escape')
        page.tap('#modeSeg button:nth-child(2)')
        page.tap('#tgSndA')
        assert page.evaluate('sndAOn && !!oscA')
        page.tap('#help')
        assert page.evaluate('!sndOn && !sndAOn')
        page.keyboard.press('Escape')
        page.tap('#modeSeg button:last-child')
        page.tap('#btnPluck')
        page.tap('#btnPluck')
        page.tap('#modeSeg button:first-child')
        assert page.evaluate('!activePluck')
    page.add_init_script("""if (location.pathname.endsWith('/sound.html')) {
        window.AudioContext = window.webkitAudioContext = undefined;
    }""")
    open_lesson('sound')
    assert page.locator('#soundStatus').is_visible()
    assert page.locator('#tgSnd').is_hidden()
    page.tap('#modeSeg button:last-child')
    page.tap('#btnPluck')
    assert page.evaluate('!AU && pluck>0')
    print('PASS sound switches, rapid plucking and visual-only mode')

    page.add_init_script("""const getContext = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function(type,...options) {
        return type.startsWith('webgl') ? null : getContext.call(this,type,...options);
      }""")
    open_lesson('solar')
    assert page.locator('#views').count() == 0
    assert page.locator('.planet-row').count() == 8
    page.click('.planet-row:nth-child(5)')
    assert page.locator('#cName').inner_text() == '木星'
    assert '4,333 日' in page.locator('#cRows').inner_text()
    page.click('#nextYear')
    assert page.evaluate('!state.playing && state.simDays===365.25 && state.selected===4')
    page.click('#startTime')
    page.click('#chipX')
    assert page.evaluate('state.simDays===0 && state.selected===-2')
    page.set_viewport_size({'width': 390, 'height': 844})
    page.tap('#jump')
    page.tap('.planet-row:nth-child(5)')
    page.wait_for_function("document.querySelector('#jump').textContent.includes('操作')")
    assert page.evaluate("""() => {
        const top = document.querySelector('aside').getBoundingClientRect().top;
        const bottom = document.querySelector('.visual').getBoundingClientRect().bottom;
        return top >= bottom && top <= bottom+18 && document.activeElement.id === 'chipX';
    }""")
    page.tap('#chipX')
    page.wait_for_function("document.querySelector('#jump').textContent.includes('操作')")
    assert page.locator('.planet-row:nth-child(5)').evaluate('e=>e===document.activeElement')
    assert not errors, errors
    print('PASS projection, keyboard scrolling, solar data and 2D fallback')

    if browser.browser_type.name == 'chromium':
        for scheme in ('light', 'dark'):
            page.emulate_media(forced_colors='active', color_scheme=scheme, reduced_motion='reduce')
            open_lesson('light')
            page.tap('#side button:last-child')
            assert page.evaluate("""() => {
              const css = s => getComputedStyle(document.querySelector(s));
              const active = css('#side button.on');
              return matchMedia('(forced-colors: active)').matches &&
                active.color !== active.backgroundColor &&
                active.backgroundColor !== css('#side button:not(.on)').backgroundColor &&
                css('.stage').forcedColorAdjust === 'none' &&
                css('.stage').backgroundColor !== 'rgba(0, 0, 0, 0)';
            }"""), scheme
            page.tap('#compare')
            page.tap('#angle + b + button')
            page.tap('#compare')
            assert page.locator('.still').first.evaluate(
                "e=>getComputedStyle(e).forcedColorAdjust==='none'")
            page.keyboard.press('Escape')
        assert not errors, errors
        print('PASS light and dark forced colours, selections and diagrams')
    page.close()


with sync_playwright() as playwright:
    browser = (playwright.webkit.launch(executable_path=playwright.webkit.executable_path)
               if os.getenv('WEBKIT') else playwright.chromium.launch(
                   executable_path=os.getenv('CHROMIUM', '/usr/bin/chromium')))
    run(browser)
    browser.close()

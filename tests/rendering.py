"""Exercise idle, input, capture, resize, playback and pause with motion reduced."""
import os
import sys
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:4173/'
# One visible change on each of the independent Canvas renderers.
CONTROLS = {
    'force': '#presetSeg button:nth-child(2)',
    'pressure': '#areaSeg button:nth-child(2)',
    'circuit': '#tgSw',
    'quake': '#arrivalS',
    'sound': '#modeSeg button:last-child',
    'energy': '#stepTime',
    'solubility': '#subSeg2 button:first-child',
    'sunpath': '#seaSeg button:nth-child(2)',
    'battery': '#viewSeg button:last-child',
    'lens': '#focusSteps button:first-child',
    'moon': '#phaseSteps button:nth-child(3)',
    'venus': '#phaseSteps button:nth-child(2)',
    'solar': '#nextYear',
}
PLAY = {
    'moon': ('[data-anim="1"]', '[data-anim="0"]', 'state.age'),
    'venus': ('[data-anim="1"]', '[data-anim="0"]', 'state.day'),
    'lens': ('[data-anim="1"]', '[data-anim="0"]', 'state.a'),
    'solar': ('[data-play="1"]', '[data-play="0"]', 'state.simDays'),
    'sunpath': ('#tgRun', '#tgRun', 'tm'),
    'energy': ('#pause', '#pause', 'energies().v'),
    'battery': ('[data-on="1"]', '[data-on="0"]', 'state.blue'),
    'quake': ('#tgPlay', '#tgPlay', 'tQ'),
}
FRAMES = """async n => {
  for (let i=0; i<n; ++i) await new Promise(ok=>requestAnimationFrame(ok));
}"""
DRAW_COUNT = """() => {
  const canvas = document.querySelector('#cv');
  window.drawCount = 0;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const method = document.body.dataset.lesson==='solar' ? 'fillRect' : 'clearRect';
    const paint = ctx[method].bind(ctx);
    ctx[method] = (...args) => {++window.drawCount; return paint(...args)};
  } else {
    canvas.addEventListener('diagramdraw',()=>++window.drawCount);
  }
}"""


def run(browser):
    page = browser.new_page(viewport={'width': 390, 'height': 844}, reduced_motion='reduce',
                            is_mobile=True, has_touch=True, locale='ja-JP')
    page.set_default_timeout(6000)
    errors = []
    page.on('pageerror', lambda e: errors.append((page.url, str(e))))
    for name, selector in CONTROLS.items():
        page.goto(BASE + name + '.html')
        page.wait_for_selector('#compare')
        if page.locator('[data-topic=lab]').count():
            page.click('[data-topic=lab]')
        page.evaluate('document.fonts.ready')
        page.evaluate(FRAMES, 5)
        page.evaluate(DRAW_COUNT)
        page.evaluate(FRAMES, 8)
        assert page.evaluate('drawCount===0'), (name, 'redrawing at rest')
        # Record before the next animation frame, as in a quick keyboard action.
        page.evaluate("""selector => {
          document.querySelector(selector).click();
          document.querySelector('#compare').click();
        }""", selector)
        assert page.evaluate('drawCount>0'), (name, 'stale snapshot')
        page.evaluate(FRAMES, 3)
        if name != 'circuit':
            assert page.evaluate("document.querySelector('.reading').textContent===observation()"), name
        if name == 'venus':
            assert page.locator('[data-phase="1"]').get_attribute('aria-pressed') == 'true'
            assert page.locator('#phaseSteps').get_attribute('aria-label') == '金星の形'
        if name in PLAY:
            start, stop, value = PLAY[name]
            initial = page.evaluate(value)
            page.click(start)
            page.wait_for_function('initial => (' + value + ')!==initial', arg=initial)
            page.click(stop)
            page.evaluate(FRAMES, 3)
            before = page.evaluate('[drawCount,' + value + ']')
            page.evaluate(FRAMES, 8)
            assert page.evaluate('[drawCount,' + value + ']') == before, (name, 'failed to pause')
            assert page.evaluate("document.querySelector('.reading').textContent===observation()"), name
        prior = page.evaluate('drawCount')
        page.set_viewport_size({'width': 844, 'height': 390})
        page.wait_for_function('before => drawCount>before', arg=prior)
        page.evaluate(FRAMES, 4)
        assert page.evaluate("""() => {
          const c = document.querySelector('#cv');
          return !!c.height && Math.abs(c.width/c.height - c.clientWidth/c.clientHeight)<.05;
        }"""), (name, 'stale canvas dimensions after rotation')
        page.set_viewport_size({'width': 390, 'height': 844})
        print('PASS', name, flush=True)
    assert not errors, errors
    page.close()


with sync_playwright() as p:
    b = p.webkit.launch(executable_path=p.webkit.executable_path) if os.getenv('WEBKIT') else p.chromium.launch(
        executable_path=os.getenv('CHROMIUM', '/usr/bin/chromium'))
    run(b)
    b.close()

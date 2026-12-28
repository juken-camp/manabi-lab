// Coalesce input and resize events. A paused experiment has no animation timer.
// start and resume deliberately use dt=0 so time spent away never advances it.
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
function runDiagram(canvas, paint, moving, resize) {
  let pending = 0,
    last = null,
    lastReading = -Infinity,
    sizeChanged = true;

  function request() {
    if (!pending && !document.hidden) pending = requestAnimationFrame(frame);
  }
  function redraw(time, dt) {
    if (!canvas.clientWidth || !canvas.clientHeight) return false;
    if (sizeChanged) {
      resize?.();
      sizeChanged = false;
    }
    paint(time, dt);
    // Keep the observation strip in step with the picture. No polling when
    // paused, and always publish the final reading even on short animations.
    if (window.observation && (!dt || !moving() || time - lastReading >= 100)) {
      lastReading = time;
      canvas.dispatchEvent(new Event('diagramdraw'));
    }
    return true;
  }
  function frame(time) {
    pending = 0;
    const dt = last === null ? 0 : Math.min(0.05, Math.max(0, (time - last) / 1000));
    if (redraw(time, dt) && moving()) {
      last = time;
      request();
    } else last = null;
  }
  function fit() {
    sizeChanged = true;
    request();
  }

  new ResizeObserver(fit).observe(canvas);
  canvas.addEventListener('webglcontextrestored', fit);
  window.addEventListener('resize', fit);
  window.addEventListener('pageshow', fit);
  document.fonts.ready.then(request);
  reducedMotion.addEventListener('change', request);
  document.addEventListener('visibilitychange', () => {
    last = null;
    if (pending) cancelAnimationFrame(pending);
    pending = 0;
    request();
  });
  // Capture also covers synthetic input events sent by a drag handle.
  for (const type of ['input', 'change', 'click', 'pointerdown', 'pointerup', 'pointercancel']) {
    document.addEventListener(type, request, true);
  }
  document.addEventListener(
    'pointermove',
    event => {
      if (event.buttons) request();
    },
    true
  );
  // A record made in the same frame as a change should already show that change.
  canvas.addEventListener('snapshot', () => redraw(performance.now(), 0));
  request();
}

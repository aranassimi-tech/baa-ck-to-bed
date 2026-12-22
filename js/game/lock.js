// Baa-ck to Bed: lock.js, the black-screen lock fallback (spec 1.7). Theo.
// BB.lock.init(canvas), wakeOn(), wakeOff(), full(), unfull(), black(now), isBlack(), paint() (black over the whole device canvas). Emits 'wake'.
// On black: canvas #000, no rAF or timers (only while a finger holds), Wake Lock released so the phone auto-locks.
// Taps ignored for TUNE.lockIgnore ms; after that a press-and-hold of TUNE.lockHold ms anywhere wakes (a dim moon grows under the thumb).
(function (B) {
  const T = B.TUNE, L = B.lock = {};
  let cv = null, sent = null, want = false, blk = false, since = 0, hold = null, raf = 0;
  const meta = () => document.querySelector('meta[name=theme-color]');
  L.init = c => { cv = c; };
  L.isBlack = () => blk;
  L.held = () => !!sent;
  L.wakeOn = () => { want = true; req(); };
  L.wakeOff = () => { want = false; if (sent) { const s = sent; sent = null; s.release().catch(() => {}); } };
  function req() {
    if (!want || sent || !navigator.wakeLock || document.visibilityState !== 'visible') return;
    navigator.wakeLock.request('screen').then(s => {
      if (!want) { s.release().catch(() => {}); return; }
      sent = s; s.addEventListener('release', () => { if (sent === s) sent = null; });
    }).catch(() => {});
  }
  document.addEventListener('visibilitychange', req); // browsers drop the lock when hidden; take it back while the night runs
  L.unfull = () => { const d = document, f = d.exitFullscreen || d.webkitExitFullscreen;   // leave fullscreen (back button, wake); guarded
    if (f && (d.fullscreenElement || d.webkitFullscreenElement)) { try { const r = f.call(d); r && r.catch && r.catch(() => {}); } catch (x) {} } };
  L.full = () => { const e = document.documentElement, f = e.requestFullscreen || e.webkitRequestFullscreen;
    if (f && !document.fullscreenElement) { try { const r = f.call(e); r && r.catch && r.catch(() => {}); } catch (x) {} } };

  function paint() { if (!cv) return; const x = cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    x.fillStyle = '#000'; x.fillRect(0, 0, cv.width, cv.height); x.setTransform(B.K || 1, 0, 0, B.KY || B.K || 1, 0, 0); }   // whole device canvas, then logical units
  L.paint = paint;
  L.black = now => {
    if (blk) return; blk = true; since = now || Date.now(); hold = null;
    L.wakeOff(); B.sound && B.sound.stop && B.sound.stop();
    document.body.classList.add('blk'); const m = meta(); m && m.setAttribute('content', '#000');
    paint();
  };
  function wake() {
    blk = false; hold = null; cancelAnimationFrame(raf); raf = 0;
    document.body.classList.remove('blk'); const m = meta(); m && m.setAttribute('content', '#0b0d1e');
    L.unfull(); B.emit('wake', {});
  }
  function spot(e) { const r = cv.getBoundingClientRect();
    return {x: (e.clientX - r.left) / r.width * B.W, y: (e.clientY - r.top) / r.height * B.H}; }   // logical units
  function frame() {
    raf = 0; if (!blk || !hold) return;
    const k = Math.min(1, (Date.now() - hold.t) / T.lockHold);
    if (k >= 1) return wake();
    paint(); const x = cv.getContext('2d'); x.globalAlpha = 0.5 * k; x.fillStyle = '#262a52';
    x.beginPath(); x.arc(hold.x, hold.y - 10, 1 + 5 * k, 0, 7); x.fill(); x.globalAlpha = 1;
    const w = B.ui && B.ui.T ? B.ui.T('wake.hold', 'Hold to wake') : 'Hold to wake';   // the wake word (text-plan 7): night ink, 14 px, alpha 0.5, under the moon
    x.font = '700 4.7px ' + ((B.ui2 && B.ui2.font) || 'system-ui, sans-serif'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.globalAlpha = 0.5 * Math.min(1, k * 4);
    x.fillStyle = '#8a86b8'; const h = x.measureText(w).width / 2 + 2; x.fillText(w, Math.max(h, Math.min(B.W - h, hold.x)), Math.min(B.H - 4, hold.y - 1), B.W - 4); x.globalAlpha = 1;
    raf = requestAnimationFrame(frame);
  }
  function down(e) {
    if (!blk) return; e.preventDefault(); e.stopImmediatePropagation();
    if (hold || Date.now() - since < T.lockIgnore) return;
    hold = Object.assign({id: e.pointerId, t: Date.now()}, spot(e)); raf = raf || requestAnimationFrame(frame);
  }
  function up(e) {
    if (!blk) return; e.stopImmediatePropagation();
    if (hold && hold.id === e.pointerId) { hold = null; cancelAnimationFrame(raf); raf = 0; paint(); }
  }
  function move(e) { if (blk && hold && hold.id === e.pointerId) { const s = spot(e); hold.x = s.x; hold.y = s.y; } }
  window.addEventListener('pointerdown', down, true);
  window.addEventListener('pointerup', up, true);
  window.addEventListener('pointercancel', up, true);
  window.addEventListener('pointermove', move, true);
  window.addEventListener('contextmenu', e => { if (blk) e.preventDefault(); }, true);
})(window.BB);

// Breathing lab: the screen, the clock, touch and sound (Theo). docs/breath-v3.md, versions A, B and C side by side.
// URL: ?v=a|b|c starts that version at once; &r=easy|soft478|478|own; &t=<seconds> starts at that point; &p=14-18,20.5-24 C's presses
// (lab seconds); &still=1 freezes the clock (frames are then taken with __lab.seek).
// window.__lab: {t, phase, breath, u, next, left, v, r, state} live; seek(sec) -> state (freezes the clock and draws that frame at once);
//   play() lets the clock run again from where it is; press(down) as a touch on C's pillow; skip(); back().
(function () {
  const B = window.BB, L = window.LAB, D = L.draw, q = new URLSearchParams(location.search), snd = () => L.sound || {};
  const cv = document.getElementById('c'), x = cv.getContext('2d', {alpha: false});
  let K = 3;
  function fit() { const s = Math.min(innerWidth / B.W, innerHeight / B.H), d = Math.min(window.devicePixelRatio || 1, 3);
    cv.style.width = Math.round(B.W * s) + 'px'; cv.style.height = Math.round(B.H * s) + 'px';
    cv.width = Math.round(B.W * s * d); cv.height = Math.round(B.H * s * d); K = cv.width / B.W; }
  addEventListener('resize', fit); fit();
  const R0 = {easy: 1, soft478: 1, '478': 1};
  const app = {mode: 'cards', v: null, r: R0[q.get('r')] ? q.get('r') : 'easy', rc: q.get('r') || 'own', t: 0, base: 0, still: q.get('still') === '1', skip: null,
    presses: [], S: null, key: null, cardsAt: 0, press: null, pid: null};
  if (q.get('p')) app.presses = q.get('p').split(',').map(s => { const [d, u] = s.split('-').map(Number); return {d, u: isNaN(u) ? null : u}; });
  const nowS = () => performance.now() / 1000;
  const cfg = () => ({r: app.v === 'c' ? app.rc : app.r, skip: app.skip, field: 'meadow'});
  const stateAt = t => L.tl[app.v](t, cfg(), app.presses);
  function start(v, t, keep) { app.mode = 'night'; app.v = v; app.skip = null; app.key = null; app.pid = null; if (!keep) app.presses = [];
    app.base = nowS() - (t || 0); app.t = t || 0; }
  function toCards() { app.mode = 'cards'; app.v = null; app.cardsAt = nowS(); const s = snd(); if (s.stop) s.stop(); }
  // sound and buzz at each phase start (exactly Sol's calls); never while seeking
  const vib = p => { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} };
  function cues(S) {
    if (S.key === app.key) return; const first = app.key == null; app.key = S.key; if (first || app.still) return;
    const s = snd(), lv = S.lv, early = S.kind === 'guide' && S.b <= 6;
    if (S.cue === 'bell' && s.bell) { s.bell(lv); if (early) vib(15); }
    if (S.cue === 'tok' && s.tok) { s.tok(lv); if (early) vib([10, 80, 10]); }
    if (!s.phase) return; const d = S.d || (S.phase === 'in' ? 4 : 6);
    if (S.phase === 'in' || S.phase === 'out' || S.phase === 'hold') s.phase(S.phase, d, lv);
    else if (S.phase === 'turn' || S.phase === 'rest' || S.phase === 'wait') s.phase('rest', S.phase === 'wait' ? 8 : d, lv); }
  function frame() {
    const now = app.still ? 1e6 + app.t * 1000 : performance.now();
    x.setTransform(K, 0, 0, K, 0, 0); x.globalAlpha = 1; x.imageSmoothingEnabled = true;
    if (app.mode === 'cards') { D.scene(x, 0.12, now); const k = Math.min(1, (nowS() - app.cardsAt) / 0.8); D.cards(x, app.r, now, 1, app.press);
      if (k < 1 && app.cardsAt) { x.globalAlpha = 1 - k; x.fillStyle = '#000'; x.fillRect(0, 0, B.W, B.H); x.globalAlpha = 1; } return null; }
    if (!app.still) app.t = nowS() - app.base;
    const S = stateAt(app.t); app.S = S; cues(S);
    D.night(x, S, now);
    if (app.t < 0.6) { const a = 1 - B.smooth(0, 0.6, app.t); D.cards(x, app.r, now, a, null); }   // the cards fade as the veil comes in
    if (S.done && !app.still) toCards();
    return S; }
  function loop() { frame(); requestAnimationFrame(loop); }
  // ---------- touch ----------
  const pt = e => { const r = cv.getBoundingClientRect(); return {x: (e.clientX - r.left) / r.width * B.W, y: (e.clientY - r.top) / r.height * B.H}; };
  const inBox = (p, b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;
  function down(p, id) {
    const s = snd(); if (s.start) s.start();
    if (app.mode === 'cards') { const c = D.LAY.cards.find(c => inBox(p, c)), r = D.LAY.pills.find(b => inBox(p, {x: b.x, y: b.y - 1.5, w: b.w, h: b.h + 3}));
      app.press = c ? {v: c.v} : r ? {r: r.r} : null; return; }
    const bk = D.LAY.back; if (Math.hypot(p.x - bk.x, p.y - bk.y) < 13) { toCards(); return; }
    const sk = D.LAY.skip; if (app.S && app.S.skipA > 0.05 && app.skip == null && Math.abs(p.x - sk.x) < sk.hw / 2 + 2 && Math.abs(p.y - sk.y) < sk.hh / 2 + 2) { app.skip = app.t; return; }
    if (app.v === 'c' && p.y >= D.LAY.pad.y0 && app.pid == null) { app.pid = id; app.presses.push({d: app.t, u: null}); } }
  function up(p, id) {
    if (app.mode === 'cards') { const pr = app.press; app.press = null; if (!pr) return;
      if (pr.v) { const c = D.LAY.cards.find(c => c.v === pr.v); if (c && inBox(p, {x: c.x - 4, y: c.y - 4, w: c.w + 8, h: c.h + 8})) { app.rc = 'own'; start(pr.v, 0); } }
      else app.r = pr.r; return; }
    if (app.pid != null && id === app.pid) { app.pid = null; const l = app.presses[app.presses.length - 1]; if (l && l.u == null) l.u = Math.max(l.d + 0.05, app.t); } }
  const opt = {passive: false};
  cv.addEventListener('pointerdown', e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (_) {} down(pt(e), e.pointerId); }, opt);
  cv.addEventListener('pointerup', e => { e.preventDefault(); const s = snd(); if (s.start) s.start(); up(pt(e), e.pointerId); }, opt);
  cv.addEventListener('pointercancel', e => { if (app.pid === e.pointerId) up({x: -99, y: -99}, e.pointerId); else app.press = null; });
  ['touchstart', 'touchmove', 'touchend', 'gesturestart', 'dblclick', 'contextmenu'].forEach(n => document.addEventListener(n, e => { if (e.target === cv || n !== 'touchstart') e.preventDefault(); }, opt));
  // ---------- the test hook ----------
  const pick = () => { const S = app.S || {}; return {t: app.t, phase: app.mode === 'cards' ? 'cards' : S.phase, breath: S.breath, u: S.u, next: S.next, left: S.left, v: app.v, r: cfg().r}; };
  window.__lab = {
    get t() { return app.t; }, get phase() { return pick().phase; }, get breath() { return pick().breath; }, get u() { return pick().u; }, get next() { return pick().next; },
    get left() { return pick().left; }, get v() { return app.v; }, get r() { return cfg().r; }, get state() { return app.S; }, get mode() { return app.mode; },
    seek(sec) { app.still = true; if (app.mode !== 'night') start(app.v || q.get('v') || 'b', sec, true); app.t = +sec; app.key = null; const S = frame(); return Object.assign(pick(), {S}); },
    play() { app.still = false; app.base = nowS() - app.t; },
    press(dn) { if (app.v !== 'c') return; if (dn) { if (app.pid == null) { app.pid = 'api'; app.presses.push({d: app.t, u: null}); } } else up({x: 0, y: 0}, 'api'); },
    skip() { if (app.mode === 'night' && app.skip == null) app.skip = app.t; }, back: toCards,
    setRhythm(r) { if (R0[r]) app.r = r; else if (r === 'own') app.rc = 'own'; if (app.v === 'c') app.rc = r; }};
  const v0 = q.get('v'); if (v0 === 'a' || v0 === 'b' || v0 === 'c') start(v0, q.has('t') ? +q.get('t') : 0, true);
  loop();
})();

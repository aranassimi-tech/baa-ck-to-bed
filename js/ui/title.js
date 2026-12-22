// Baa-ck to Bed: ui/title.js, the title yawn (spec 1.1) and shared screen helpers (B.ui). Programmer B.
// B.ui.<screen> = {enter(now), draw(ctx, now), tap(p, now)}; main.js picks the screen from BB.night.stage().
// Helpers: B.ui.bg(ctx, dim) dim fallback field, B.ui.digits(ctx, text, x, y), B.ui.word(ctx, text, x, y, k, wide),
// B.ui.fadeIn(ctx, t0, now) black overlay that lifts over FADE ms (fades in are >= 0.5 s, spec 3).
window.BB = window.BB || {};
(function (B) {
  const T = B.TUNE, U = B.ui = B.ui || {}, FADE = 700;
  U.FADE = FADE;
  U.STARS = [[12, 20], [40, 52], [70, 18], [22, 90], [60, 110], [115, 80], [96, 40], [8, 140], [124, 150], [84, 66], [30, 170], [104, 120]];
  U.GROUND = 190;
  U.bg = (x, dim) => {
    x.globalAlpha = 1; x.fillStyle = '#0b0d1e'; x.fillRect(0, 0, B.W, B.H);
    x.globalAlpha = dim; x.fillStyle = '#141834'; x.fillRect(0, U.GROUND, B.W, B.H - U.GROUND);
    x.fillStyle = '#2e3248'; U.STARS.forEach(s => x.fillRect(s[0], s[1], 1, 1));
    x.globalAlpha = 1;
  };
  U.moon = (x, mx, my, r, cut, back) => {   // cut = offset of the shadow disc (99 = full)
    x.save(); x.fillStyle = '#4a4e70'; x.beginPath(); x.arc(mx, my, r, 0, 7); x.fill(); x.clip();
    if (cut < 99) { x.fillStyle = back; x.beginPath(); x.arc(mx + cut, my - 1, r, 0, 7); x.fill(); } x.restore();
  };
  U.blob = (x, sx, sy, a) => {              // curled sleeping sheep, fallback only
    x.globalAlpha = a; x.fillStyle = '#3a3e58'; x.fillRect(sx - 5, sy - 4, 10, 4); x.fillRect(sx - 4, sy - 5, 8, 6);
    x.fillStyle = '#22253c'; x.fillRect(sx + 3, sy - 3, 2, 2); x.globalAlpha = 1;
  };
  // v1.3 shared: comfort (fallback until core has it), art icon present?, the sleeping flock, the dimmer overlay
  U.comfort = () => (typeof B.comfort === 'function' && B.comfort()) || B.save.get().comfort || {dim: false, night: false, breath: false, vol: 1};
  U.setComfort = o => { if (typeof B.setComfort === 'function') return B.setComfort(o);
    const c = Object.assign({}, U.comfort(), o); B.save.set({comfort: c}); B.emit('comfort', {comfort: c}); return c; };
  const IC = {};
  U.hasIcon = n => { if (IC[n] != null) return IC[n]; if (!(B.art && B.art.icon)) return false;
    try { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); B.art.icon(n, g, 16, 16, 1, 1);
      const d = g.getImageData(0, 0, 32, 32).data; let s = 0; for (let i = 3; i < d.length; i += 4) s += d[i]; return (IC[n] = s > 0); }
    catch (e) { return (IC[n] = false); } };
  U.FLOCK = [[50, 210], [80, 212], [65, 224], [46, 234], [86, 236], [12, 248], [38, 250], [64, 246], [92, 250], [118, 248], [26, 262], [104, 262]];   // pick: clear of Zz, the barn and the jar
  const CAPC = {plain: '#2e2048', striped: '#2a2e4e', gold: '#46341f', star: '#2e2048'};
  U.art13 = () => !!(B.art && (B.art.v13 || typeof B.art.flock === 'function'));   // v1.3 art: draw/drawPick apply the comfort dimmer
  let fc = null;
  U.flock = (x, where, k) => {   // k < 1: the flock alone multiplied by k (drawn offscreen, darkened source-atop)
    const l = typeof B.flock === 'function' ? B.flock() : []; if (!l.length) return;
    if (k < 1) { fc = fc || document.createElement('canvas'); fc.width = B.W; fc.height = B.H; const g = fc.getContext('2d');
      U.flock(g, where); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 1 - k; g.fillStyle = '#000'; g.fillRect(0, 0, B.W, B.H);
      x.globalAlpha = 1; x.drawImage(fc, 0, 0); return; }
    if (B.art && typeof B.art.flock === 'function') { try { B.art.flock(x, l, where); return; } catch (e) {} }
    l.forEach((s, i) => { const o = U.FLOCK[i % 12]; U.blob(x, o[0], o[1], 0.7);
      x.globalAlpha = 0.7; x.fillStyle = CAPC[s.cap] || CAPC.plain; x.fillRect(o[0] + 2, o[1] - 6, 3, 2);
      if (s.cap === 'striped') { x.fillStyle = '#1c2040'; x.fillRect(o[0] + 3, o[1] - 6, 1, 2); }
      if (s.cap === 'star') { x.fillStyle = '#3a3e68'; x.fillRect(o[0] + 5, o[1] - 7, 1, 1); }
      x.globalAlpha = 1; });
  };
  U.dimmer = (x, k) => { if (!(k < 1)) return; x.globalAlpha = 1 - k; x.fillStyle = '#000'; x.fillRect(0, 0, B.W, B.H); x.globalAlpha = 1; };
  U.undim = fn => {   // run fn with the comfort dim off (title and pick stay bright; the dim toggle is for the night only)
    const c0 = B.comfort; if (typeof c0 !== 'function' || !c0().dim) return fn();
    B.comfort = () => Object.assign({}, c0(), {dim: false}); try { return fn(); } finally { B.comfort = c0; } };
  U.dimK = () => U.comfort().dim ? ((B.TUNE.comfort && B.TUNE.comfort.dimmer) || 0.8) : 1;
  const DG = {0: [7, 5, 5, 5, 7], 1: [2, 6, 2, 2, 7], 2: [7, 1, 7, 4, 7], 3: [7, 1, 3, 1, 7], 4: [5, 5, 7, 1, 1], 5: [7, 4, 7, 1, 7],
    6: [7, 4, 7, 5, 7], 7: [7, 1, 1, 2, 2], 8: [7, 5, 7, 5, 7], 9: [7, 5, 7, 1, 7], '.': [0, 0, 0, 0, 2]};
  U.digits = (x, s, px, py) => String(s).split('').forEach((d, k) => { const g = DG[d]; if (!g) return;
    g.forEach((r, j) => { for (let i = 0; i < 3; i++) if (r >> (2 - i) & 1) x.fillRect(px + k * 4 + i, py + j, 1, 1); }); });
  const FT = {B: [6, 5, 6, 5, 6], a: [0, 3, 5, 5, 3], c: [0, 3, 4, 4, 3], k: [4, 5, 6, 5, 5], t: [2, 7, 2, 2, 3], o: [0, 2, 5, 5, 2],
    e: [0, 2, 7, 4, 3], d: [1, 3, 5, 5, 3], '-': [0, 0, 7, 0, 0], ' ': [0, 0, 0, 0, 0], Z: [7, 1, 2, 4, 7], z: [0, 7, 1, 2, 7]};
  // pixel word, glyphs 3x5 scaled by k; wide(i) -> x stretch of glyph i (the yawn); yo(i) -> y offset of glyph i (a wave). Centered on cx.
  U.word = (x, s, cx, py, k, wide, yo) => {
    const ws = s.split('').map((c, i) => (wide ? wide(i) : 1) * 3 * k), gap = k;
    let px = cx - (ws.reduce((a, b) => a + b, 0) + gap * (s.length - 1)) / 2;
    s.split('').forEach((c, i) => { const g = FT[c] || FT[c.toLowerCase()] || [7, 7, 7, 7, 7], pw = ws[i] / 3;
      g.forEach((r, j) => { for (let q = 0; q < 3; q++) if (r >> (2 - q) & 1) x.fillRect(px + q * pw, py + (yo ? yo(i) : 0) + j * k, pw, k); });
      px += ws[i] + gap; });
  };
  U.fadeIn = (x, t0, now) => { const a = 1 - Math.min(1, (now - t0) / FADE); if (a <= 0) return;
    x.globalAlpha = a; x.fillStyle = '#000'; x.fillRect(0, 0, B.W, B.H); x.globalAlpha = 1; };

  // changelog: tap the version text; one block per build from BB.CHANGES (newest first); tap anywhere to close
  U.log = () => {
    if (document.getElementById('log')) return; const d = document.createElement('div'); d.id = 'log';
    (B.CHANGES || []).forEach(c => { const h = document.createElement('b'); h.textContent = 'b' + c.b + '  ' + c.d; d.appendChild(h);
      c.items.forEach(t => { const p = document.createElement('p'); p.textContent = t; d.appendChild(p); }); });
    d.addEventListener('pointerdown', e => e.stopPropagation());
    d.addEventListener('click', () => { d.classList.remove('on'); setTimeout(() => d.remove(), 600); });
    document.body.appendChild(d); requestAnimationFrame(() => d.classList.add('on'));
  };
  U.logOpen = () => !!document.getElementById('log');
  const ver = document.getElementById('ver');
  if (ver) { ver.addEventListener('pointerdown', e => e.stopPropagation()); ver.addEventListener('click', U.log); }

  let t0 = 0, out = 0, tapT = 0;
  const TI = {x: 65, y: 112}, SHEEP = {x: 65, y: U.GROUND + 4};
  const total = () => T.titleIn + T.titleYawn + T.titleWait;
  // yawn: the "aa" stretch to 1.9x over titleYawn, hold, then settle back to 1.15x
  function wide(el, s) {
    const a = s.search(/aa/i); if (a < 0) return () => 1;
    const u = el - T.titleIn, Y = T.titleYawn, st = u < 0 ? 0 : u < Y ? B.smooth(0, 1, u / Y) * 0.9
      : u < Y + 800 ? 0.9 : 0.9 - 0.75 * B.smooth(0, 1, (u - Y - 800) / 900);
    return i => (i === a || i === a + 1) ? 1 + st : 1;
  }
  U.title = {
    enter(now) { t0 = now; out = 0; tapT = 0; },
    draw(x, now) {
      const el = now - t0;
      if (U.logOpen()) { t0 += now - (U.seen || now); U.seen = now; } else U.seen = 0;   // the title waits while the changelog is open
      if (!out && el > total()) out = now;
      if (out && now - out > 500) { B.night.go('pick'); return; }
      if (B.art && B.art.draw) {
        const bob = Math.round(1.5 * Math.sin(el / 650)), sq = tapT ? Math.max(0, 1 - (now - tapT) / 400) : 0;   // the sleepy sheep bobs; a tap squashes it
        try { B.art.draw(x, {p: 0, dim: 1, drift: 0, stage: 'title', sheep: {x: SHEEP.x, y: SHEEP.y + bob + Math.round(2 * sq), frame: 0, curl: 1, wobble: Math.sin(el / 1300) * 0.5},
          nums: [], ripples: [], stars: U.STARS.map(s => ({x: s[0], y: s[1], a: 1})), line: {text: '', a: 0}, fade: 0, dimmer: 1}); }
        catch (e) { U.bg(x, 1); }
      } else { U.bg(x, 1); U.moon(x, 100, 40, 7, 4, '#0b0d1e'); U.blob(x, SHEEP.x, SHEEP.y + Math.round(1.5 * Math.sin(el / 650)), 1); }
      U.flock(x, 'title');
      const s = (B.TEXT && B.TEXT.title) || 'Baa-ck to Bed', C = U.UI || {}, wv = i => Math.round(1.5 * Math.sin(el / 420 - i * 0.6));   // letters ride a slow wave
      const ti = B.smooth(0, T.titleIn, el), pop = 1 + 0.25 * (1 - B.smooth(0, 1, Math.min(1, el / T.titleIn))) * Math.sin(Math.min(1, el / T.titleIn) * Math.PI);
      x.save(); x.translate(TI.x, TI.y + 5); x.scale(pop, pop); x.translate(-TI.x, -TI.y - 5);
      x.globalAlpha = ti; x.fillStyle = C.dark || '#3a1d4a';   // a plum outline and drop, cream letters with a gold underside
      [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 2], [0, 2], [2, 2]].forEach(d => U.word(x, s, TI.x + d[0], TI.y + d[1], 2, wide(el, s), wv));
      x.fillStyle = C.on || '#ffd166'; U.word(x, s, TI.x, TI.y, 2, wide(el, s), wv);
      x.fillStyle = C.ink || '#fff1c9'; x.save(); x.beginPath(); x.rect(0, 0, B.W, TI.y + 5); x.clip(); U.word(x, s, TI.x, TI.y, 2, wide(el, s), wv); x.restore(); x.restore(); x.globalAlpha = 1;
      U.fadeIn(x, t0, now);
      if (out) { x.globalAlpha = Math.min(1, (now - out) / 500); x.fillStyle = '#000'; x.fillRect(0, 0, B.W, B.H); x.globalAlpha = 1; }
    },
    tap(p, now) { if (!out) { out = now; tapT = now; } }
  };
})(window.BB);

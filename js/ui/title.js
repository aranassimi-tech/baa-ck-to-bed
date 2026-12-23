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
    if (k < 1) { fc = fc || document.createElement('canvas'); const K = B.K || 1; fc.width = Math.round(B.W * K); fc.height = Math.round(B.H * K); const g = fc.getContext('2d');
      g.setTransform(K, 0, 0, K, 0, 0); U.flock(g, where); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 1 - k; g.fillStyle = '#000'; g.fillRect(0, 0, B.W, B.H);
      x.globalAlpha = 1; x.drawImage(fc, 0, 0, B.W, B.H); return; }   // offscreen at device pixels too
    if (B.art && typeof B.art.flock === 'function') { try { B.art.flock(x, l, where); return; } catch (e) {} }
    l.forEach((s, i) => { const o = U.FLOCK[i % 12]; U.blob(x, o[0], o[1], 0.7);
      x.globalAlpha = 0.7; x.fillStyle = CAPC[s.cap] || CAPC.plain; x.fillRect(o[0] + 2, o[1] - 6, 3, 2);
      if (s.cap === 'striped') { x.fillStyle = '#1c2040'; x.fillRect(o[0] + 3, o[1] - 6, 1, 2); }
      if (s.cap === 'star') { x.fillStyle = '#3a3e68'; x.fillRect(o[0] + 5, o[1] - 7, 1, 1); }
      x.globalAlpha = 1; });
  };
  U.dimmer = (x, k) => { if (!(k < 1)) return; x.globalAlpha = 1 - k; x.fillStyle = '#000'; x.fillRect(0, 0, B.W, B.H); x.globalAlpha = 1; };
  // words (docs/text-plan.md): U.T('pick.min', '{m} min', {m: 20}) reads B.TEXT.ui.pick.min (Wren), else the fallback; {k} filled from vars
  U.T = (key, fb, v) => { let o = B.TEXT && B.TEXT.ui; for (const k of String(key).split('.')) o = o && typeof o === 'object' ? o[k] : undefined;
    const s = typeof o === 'string' ? o : fb == null ? '' : String(fb); return v ? s.replace(/\{(\w+(?::\w+)?)\}/g, (m, k) => v[k] != null ? v[k] : m) : s; };
  // U.say(u, str, x, y, o): ui2 text that never clips: shrinks to o.max width (to 90% of its size, then further if it must) and stays on screen
  // o.style 'scene' (cream, brown outline) | 'card' (brown ink) | 'soft' (second line) | 'button' (o.sh = the button's dark shade) | 'night'
  U.STY = {scene: {color: '#fff4e0', out: '#6b4430', weight: 900}, card: {color: '#5a3a2e', weight: 800}, soft: {color: '#9a7662', weight: 700},
    button: {color: '#fffaf0', weight: 900}, night: {color: '#8a86b8', weight: 700}};
  U.say = (u, str, x, y, o) => { if (!u || !str) return 0; o = Object.assign({size: 5}, U.STY[o && o.style] || {}, o);
    if (o.style === 'button') o.out = o.sh || '#a83c5e';
    const mw = Math.min(o.max || B.W - 4, B.W - 4); let w = u.textW(str, o); if (w > mw) { o.size *= mw / w; w = mw; }
    const al = o.align || 'center', h = al === 'center' ? w / 2 : 0, x0 = al === 'center' ? Math.max(2 + h, Math.min(B.W - 2 - h, x)) : al === 'left' ? Math.max(2, Math.min(B.W - 2 - w, x)) : Math.max(2 + w, Math.min(B.W - 2, x));
    return u.text(str, x0, y, o); };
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
    const at = Date.now(); d.addEventListener('click', () => { if (Date.now() - at < 400) return; d.classList.remove('on'); setTimeout(() => d.remove(), 600); });
    document.body.appendChild(d); requestAnimationFrame(() => d.classList.add('on'));
  };
  U.logOpen = () => !!document.getElementById('log');
  const ver = document.getElementById('ver');
  if (ver) { ver.addEventListener('pointerdown', e => e.stopPropagation()); ver.addEventListener('click', U.log); }

  let t0 = 0, out = 0, tapT = 0;
  const TI0 = {x: 65, y: 112}, TI = TI0, SHEEP = {x: 65, y: U.GROUND + 4};
  const total = () => T.titleIn + T.titleYawn;   // the logo settles and yawns, then on to the main menu (docs/menu-declutter.md 1); a tap skips
  // yawn: the "aa" stretch to 1.9x over titleYawn, hold, then settle back to 1.15x
  function wide(el, s) {
    const a = s.search(/aa/i); if (a < 0) return () => 1;
    const u = el - T.titleIn, Y = T.titleYawn, st = u < 0 ? 0 : u < Y ? B.smooth(0, 1, u / Y) * 0.9
      : u < Y + 800 ? 0.9 : 0.9 - 0.75 * B.smooth(0, 1, (u - Y - 800) / 900);
    return i => (i === a || i === a + 1) ? 1 + st : 1;
  }
  // the cozy logo on the hi-res layer: rounded cream letters, a soft brown outline, a warm drop; the "aa" yawns; a tap ripple after 2 s
  function logo(u, s, el, ti, pop, wv, now, at0) {   // at0 {y, sz, gap}: the main menu's small settled logo (no tap prompt)
    const TI = at0 ? {x: 65, y: at0.y} : TI0, c = u.ctx, K = U.COZY || {}, sz = at0 ? at0.sz : 13, st = {size: sz, weight: 900}, w = wide(el, s), ws = s.split('').map((ch, i) => u.textW(ch, st) * w(i)), sp = 0.3;
    let px = TI.x - (ws.reduce((a, b) => a + b, 0) + sp * (s.length - 1)) / 2;
    c.save(); c.globalAlpha = ti; c.translate(TI.x, TI.y); c.scale(pop, pop); c.translate(-TI.x, -TI.y);
    const at = s.split('').map((ch, i) => { const o = {ch, x: px + ws[i] / 2, y: TI.y + wv(i), k: w(i)}; px += ws[i] + sp; return o; });
    const each = (dy, o2) => at.forEach(o => { c.save(); c.translate(o.x, o.y + dy); c.scale(o.k, 1); u.text(o.ch, 0, 0, Object.assign({size: sz, weight: 900}, o2)); c.restore(); });
    each(1.3, {color: 'rgba(74,36,60,.35)', out: 'rgba(74,36,60,.35)'});   // the drop, then every outline, then the cream faces, so letters never cover each other
    each(0, {color: K.line || '#6b4430', out: K.line || '#6b4430'}); each(0, {color: K.cream || '#fff4e0'});
    c.restore();
    c.save(); c.globalAlpha = ti * Math.min(1, Math.max(0, (el - T.titleIn * 0.6) / 600));   // the tagline settles in after the logo
    U.say(u, U.T('title.tag', 'Count sheep. Drift off.'), TI.x, TI.y + (at0 ? at0.gap : 13), {style: 'scene', size: 5.3, max: 120}); c.restore();
    if (at0) return;
    if (el > total() && !out) { const b = 0.5 + 0.5 * Math.sin((el - 2000) / 2400 * 2 * Math.PI - Math.PI / 2); c.save(); c.globalAlpha = 0.8 * (0.55 + 0.45 * b);
      U.say(u, U.T('title.tap', 'Tap to begin'), SHEEP.x, SHEEP.y - 16, {style: 'scene', size: 4.7, max: 110}); c.restore(); }
    if (el > total() && !out) { const k = ((el - 2000) % 2400) / 2400, a = Math.sin(k * Math.PI);   // tour: a soft round tap ripple breathes under the sheep
      c.globalAlpha = 0.6 * a; u.round(SHEEP.x - 8 - 5 * k, SHEEP.y + 2 - 2 - 1.5 * k, 16 + 10 * k, 4 + 3 * k, 4, null, [K.cream || '#fff4e0', 0.8]); c.globalAlpha = 1; }
  }
  U.logo = (u, y, now, sz, gap) => logo(u, (B.TEXT && B.TEXT.title) || 'Baa-ck to Bed', 9e9, 1, 1, i => 1.2 * Math.sin(now / 420 - i * 0.6), now, {y, sz: sz || 13, gap: gap || 11});
  U.title = {
    enter(now) { t0 = now; out = 0; tapT = 0; },
    draw(x, now) {
      const el = now - t0;
      if (U.logOpen()) { t0 += now - (U.seen || now); U.seen = now; } else U.seen = 0;   // the title waits while the changelog is open
      if (!out && el > total()) out = now;
      if (out && now - out > 500) { B.night.go('menu'); return; }
      if (B.art && B.art.draw) {
        const bob = Math.round(1.5 * Math.sin(el / 650)), sq = tapT ? Math.max(0, 1 - (now - tapT) / 400) : 0;   // the sleepy sheep bobs; a tap squashes it
        try { B.art.draw(x, {p: 0, dim: 1, drift: 0, stage: 'title', sheep: {x: SHEEP.x, y: SHEEP.y + bob + Math.round(2 * sq), frame: 0, curl: 1, wobble: Math.sin(el / 1300) * 0.5},
          nums: [], ripples: [], stars: U.STARS.map(s => ({x: s[0], y: s[1], a: 1})), line: {text: '', a: 0}, fade: 0, dimmer: 1}); }
        catch (e) { U.bg(x, 1); }
      } else { U.bg(x, 1); U.moon(x, 100, 40, 7, 4, '#0b0d1e'); U.blob(x, SHEEP.x, SHEEP.y + Math.round(1.5 * Math.sin(el / 650)), 1); }
      U.flock(x, 'title');
      const s = (B.TEXT && B.TEXT.title) || 'Baa-ck to Bed', wv = i => 1.2 * Math.sin(el / 420 - i * 0.6);   // letters ride a slow wave
      const ti = B.smooth(0, T.titleIn, el), u = Math.min(1, el / T.titleIn), pop = 1 + 0.25 * (1 - B.smooth(0, 1, u)) * Math.sin(u * Math.PI);
      if (B.ui2) logo(B.ui2, s, el, ti, pop, wv, now);
      else { x.save(); x.translate(TI.x, TI.y + 5); x.scale(pop, pop); x.translate(-TI.x, -TI.y - 5); x.globalAlpha = ti; x.fillStyle = '#fff4e0'; U.word(x, s, TI.x, TI.y, 2, wide(el, s), i => Math.round(wv(i))); x.restore(); x.globalAlpha = 1; }
      U.fadeIn(x, t0, now);
      const fo = out ? Math.min(1, (now - out) / 500) : 0;
      if (out) { x.globalAlpha = fo; x.fillStyle = '#000'; x.fillRect(0, 0, B.W, B.H); x.globalAlpha = 1; }
      if (B.ui2) B.ui2.shade('#000', Math.max(fo, 1 - Math.min(1, el / FADE)));
    },
    tap(p, now) { if (!out) { out = now; tapT = now; } }
  };
})(window.BB);

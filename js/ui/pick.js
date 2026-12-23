// Baa-ck to Bed: ui/pick.js, the pick screen (docs/cozy-ui.md 3). Programmer B, C.
// The pixel scene (sky, field, flock) stays on #c; every control is a cozy sticker on the hi-res layer BB.ui2, in the same logical px.
// Layout B.ui.PICK (logical 130x267, x3 = 390x800; B.ui.pick.lay() returns it):
//   comfort / mute {x, y, r}: round cream buttons (gear; speaker that cycles off -> low -> mid -> high, cozy Q2);
//   cal {x, y, gap, r}: 7 moons on a string (display only); card {x, y, w, h, r, pic}: tonight's bed, the field picture;
//   prev / next {x, y, r}: chevrons through the unlocked fields; fence {x, y, r}: the fence chip, it opens the fence row frow {y, r, gap};
//   moons [{m, x, y, r}] with number pills (pill {dy, w, h}); hit {w, up, dn}; go {x, y, w, h}: the berry start pill (picked moon, minutes,
//   sleeping sheep); barn / jar {x, y, s}: 32x32 cards (the jar has a red badge: stars caught since you last looked, save.jarSeen).
//   dye {x, y, w, h} the card sheep's hit box (cycles sel.dye once a dye is owned), {cx, cy} its swatch;
//   cfc {x, y, w, h, t}: the comfort card, 4 tiles (lamp = dim, always-night, breathing sheep, Puff); toggles() gives their centres.
// Tap a moon to pick it, then the start pill starts the night (fullscreen + Wake Lock + sound need this gesture). Only unlocked fields show.
// Jar: tap -> the drill-down sky of the constellations found (pixel layer), tap closes. Icons: BB.ui2.icons (Mira, js/icons.js), names in
//   docs/cozy-ui.md 6; moonPhase gets state = minutes (10 20 30 45), speaker 0-3, jar 0-4, lamp / alwaysNight / breathSheep 'on' | 'off'.
// Motion: a press squashes 0.94 -> 1.04 -> 1 over 160 ms with a ring pop; the picked moon lifts, glows and bounces; the start pill breathes.
(function (B) {
  const T = B.TUNE, U = B.ui;
  U.PICK = {comfort: {x: 11.5, y: 12, r: 9}, mute: {x: 118.5, y: 12, r: 9}, cal: {x: 29, y: 11.5, gap: 12, r: 3.8},
    card: {x: 28, y: 26, w: 74, h: 50, r: 6, pic: {x: 32, y: 30, w: 66, h: 37}}, prev: {x: 21, y: 51, r: 7.3}, next: {x: 109, y: 51, r: 7.3},
    fence: {x: 97, y: 71, r: 7.3}, frow: {y: 89, r: 7.3, gap: 17},
    moons: T.mins.map((m, i) => ({m, x: 30 + (i % 3) * 35, y: 98 + Math.floor(i / 3) * 31, r: 8.5})), pill: {dy: 14.5, w: 28, h: 9}, hit: {w: 15, up: 11, dn: 19.5}, how: {y: 84},
    cust: {m: 'c', x: 30 + (T.mins.length % 3) * 35, y: 98 + Math.floor(T.mins.length / 3) * 31, r: 8.5},   // the 6th tile: a custom length
    cc: {x: 65, y: 124, w: 104, h: 60, minus: {x: 31, y: 122, r: 9}, plus: {x: 99, y: 122, r: 9}, ok: {x: 65, y: 145, w: 50, h: 12}, lo: 5, hi: 120, step: 5},
    go: {x: 65, y: 177, w: 84, h: 25}, barn: {x: 21.5, y: 219, s: 32}, jar: {x: 108.5, y: 219, s: 32},
    cfc: {x: 65, y: 51, w: 124, h: 56, t: 25.5, gap: 29.5, ty: 46}, calc: {x: 65, y: 40, w: 84, h: 26}, plate: {y: 71.5}, dye: {x: 64, y: 54, w: 22, h: 18, cx: 74, cy: 47}, toast: {y: 32}};
  const W = (k, fb, v) => U.T(k, fb, v), say = (str, x, y, o) => U.say(B.ui2, str, x, y, o);   // words: B.TEXT.ui (Wren) through U.T, drawn by U.say
  // style guide (docs/cozy-ui.md 1); the night variant swaps panels, lines and ink when always-night is on
  const C = U.COZY = {cream: '#fff4e0', creamSh: '#f3dfbf', butter: '#ffd873', butterSh: '#e8b24a', peach: '#ffb38a', rose: '#f48fb1', berry: '#d4577a',
    berrySh: '#a83c5e', lilac: '#b9a3e3', plum: '#4a3461', night: '#3b2f66', mint: '#8fd6a8', sky: '#8fcbf2', moon: '#fff1c4', moonSh: '#e6cf8e',
    ink: '#5a3a2e', inkSoft: '#9a7662', line: '#6b4430', red: '#e8574a', white: '#fffaf0', shadow: 'rgba(74,36,60,.28)',
    nPanel: '#2a2547', nLine: '#514a7a', nInk: '#d8cfee'};
  const P = U.PICK, CUT = [5, 9, 12, 99], LW = 0.83, PRESS = 160, POP = 400, NAV = 140;
  const U2 = () => B.ui2, NUI = () => !!U.comfort().night, hasI = n => !!(B.ui2 && typeof B.ui2.icons[n] === 'function');
  const pal = () => NUI() ? {panel: C.nPanel, line: C.nLine, ink: C.nInk, sh: C.nPanel} : {panel: C.cream, line: C.line, ink: C.ink, sh: C.creamSh};
  let t0 = 0, qt = 0, popT = 0, sky = 0, cf = 0, fr = 0, bdg = 0, bdgT = 0, cl = 0, toasts = [], tt = 0, said = {};   // cl: calendar card open since; toasts: queued words   // sky / cf / fr: drill-downs open since (ms); bdg: jar badge count shown, bdgT its pop
  const J = () => P.jar, JR = T.play.jar;
  const news = sv => sv.consts.map(c => 'c:' + c).concat(sv.jar > 0 || sv.consts.length ? ['jar'] : []).filter(k => sv.toursSeen.indexOf(k) < 0);
  function jar(x, sv, a, cx, cy) {   // centred on cx, cy (default: the jar's spot)
    const j = J(), jx = cx == null ? j.x : cx, jy = cy == null ? j.y : cy, f = sv.jar / JR.cap, g = Math.min(sv.jar, sv.jarGold) / JR.cap;
    if (B.art && B.art.jar) { try { B.art.jar(x, jx, jy, f, g, a); return; } catch (e) {} }
    const l = jx - 4, t = jy - 5, ih = 8, fh = Math.round(ih * f), gh = Math.round(ih * g);
    x.globalAlpha = a; x.fillStyle = '#2a2e4e'; x.fillRect(l, t, 1, 10); x.fillRect(l + 7, t, 1, 10); x.fillRect(l, t + 9, 8, 1); x.fillRect(l + 1, t - 1, 6, 1);
    x.fillStyle = '#1c2040'; x.fillRect(l + 2, t - 2, 4, 1);
    if (fh) { x.fillStyle = '#2e3260'; x.fillRect(l + 1, t + 9 - fh, 6, fh); }
    if (gh) { x.fillStyle = '#46341f'; x.fillRect(l + 1, t + 9 - gh, 6, gh); }
    x.globalAlpha = 1;
  }
  function skyStars(sv) {            // the found constellations at their night-sky spots, lifted to the middle of the screen
    const N = B.night, a = [];
    sv.consts.forEach((id, i) => { const sh = N.CONST && N.CONST[id], o = N.SLOTS[i % N.SLOTS.length]; if (sh) sh.forEach(q => a.push({x: o[0] + q[0], y: o[1] + q[1] + 60, c: id})); });
    let s = 11; for (let i = 0; i < sv.extraStars; i++) { s = (s * 16807) % 2147483647; const x = 6 + s % 118; s = (s * 16807) % 2147483647; a.push({x, y: 68 + s % 110, c: 'plain'}); }
    return a;
  }
  function drawSky(x, sv, now) {
    const k = Math.min(1, (now - sky) / 500), st = skyStars(sv);
    if (B.art && B.art.drawSky) { try { B.art.drawSky(x, st); x.globalAlpha = 1 - k; x.fillStyle = '#000'; x.fillRect(0, 0, B.W, B.H); x.globalAlpha = 1; return; } catch (e) {} }
    x.globalAlpha = 1; x.fillStyle = '#07081a'; x.fillRect(0, 0, B.W, B.H);
    x.globalAlpha = 0.5 * k; x.strokeStyle = '#1c2040'; x.lineWidth = 1;
    sv.consts.forEach(id => { const p = st.filter(s => s.c === id); x.beginPath(); p.forEach((s, i) => i ? x.lineTo(s.x + 0.5, s.y + 0.5) : x.moveTo(s.x + 0.5, s.y + 0.5)); x.stroke(); });
    x.globalAlpha = 0.8 * k; x.fillStyle = '#3a3e68'; st.forEach(s => x.fillRect(s.x, s.y, 1, 1));
    x.globalAlpha = 1; jar(x, sv, 0.6 * k);
  }
  // ---- sticker kit (ui2): shadow 4 px down, body, a white shine band, a soft brown outline; pressed = 1 px shadow, 3 px down ----
  const PR = {};
  const press = (id, now) => { PR[id] = now; B.sound && B.sound.tick && B.sound.tick(); };
  const pressed = (id, now) => now - (PR[id] || -1e9) < PRESS * 0.4;
  const sq = (id, now) => { const u = (now - (PR[id] || -1e9)) / PRESS; if (u >= 1 || u < 0) return 1;
    return u < 0.35 ? 1 - 0.06 * u / 0.35 : u < 0.7 ? 0.94 + 0.1 * (u - 0.35) / 0.35 : 1.04 - 0.04 * (u - 0.7) / 0.3; };
  function body(path, fill, o) {   // path(c, dy) traces the shape; o {line, lw, shine, pr}
    const c = U2().ctx, pl = pal(), dy = o.pr ? 1 : 0;
    c.save(); c.translate(0, o.pr ? 0.33 : 1.33); path(c, dy); c.fillStyle = NUI() ? 'rgba(0,0,0,.25)' : C.shadow; c.fill(); c.restore();
    path(c, dy); c.fillStyle = fill; c.fill();
    if (o.shine !== false && !NUI()) { c.save(); path(c, dy); c.clip(); c.globalAlpha *= 0.35; c.fillStyle = '#fff'; c.fillRect(-1e3, -1e3, 2e3, 1e3 + o.top + dy + 2); c.restore(); }
    path(c, dy); c.strokeStyle = o.line || pl.line; c.lineWidth = o.lw || LW; c.lineJoin = 'round'; c.stroke();
  }
  const stk = (cx, cy, w, h, r, fill, o) => { o = o || {}; const l = cx - w / 2, t = cy - h / 2; o.top = t;
    body((c, dy) => { c.beginPath(); c.roundRect ? c.roundRect(l, t + dy, w, h, Math.min(r, h / 2)) : c.rect(l, t + dy, w, h); }, fill, o); };
  const disc = (cx, cy, r, fill, o) => { o = o || {}; o.top = cy - r; body((c, dy) => { c.beginPath(); c.arc(cx, cy + dy, r, 0, 7); }, fill, o); };
  function juice(id, cx, cy, now, fn, w, h) {   // fn drawn squashed about cx, cy, then a butter ring pop
    const c = U2().ctx, s = sq(id, now); if (s !== 1) { c.save(); c.translate(cx, cy); c.scale(s, s); c.translate(-cx, -cy); fn(); c.restore(); } else fn();
    const u = (now - (PR[id] || -1e9)) / POP; if (u >= 1 || u < 0) return;
    const e = 1 - (1 - u) * (1 - u), gw = (w || 18) / 2 + 1 + 4 * e, gh = (h || w || 18) / 2 + 1 + 4 * e, a0 = c.globalAlpha;
    c.globalAlpha = a0 * (1 - u) * 0.9; U2().round(cx - gw, cy - gh, 2 * gw, 2 * gh, Math.min(gw, gh), null, [C.butter, 0.9]); c.globalAlpha = a0;
  }
  const ic = (n, x, y, sz, st, fb) => { if (hasI(n) || !fb) U2().icon(n, x, y, sz, st); else { const c = U2().ctx; c.save(); c.translate(x, y); try { fb(c, sz, st); } catch (e) {} c.restore(); } };
  // fallbacks until Mira's icons land: moon faces, chevrons, tick
  function moonFace(c, sz, m) {   // crescent .. full in the moon colours, the 45 in its nightcap
    const r = sz / 2, i = Math.max(0, T.mins.indexOf(m)), cut = CUT[i] * r / 7;
    c.save(); c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = C.moon; c.fill(); c.clip();
    if (cut < 50) { c.beginPath(); c.arc(-cut * 1.15, 0, r * 1.02, 0, 7); c.fillStyle = C.night; c.fill(); }
    c.fillStyle = C.moonSh; [[0.35, -0.3, 0.16], [0.15, 0.4, 0.12], [0.55, 0.25, 0.09]].forEach(q => { c.beginPath(); c.arc(q[0] * r, q[1] * r, q[2] * r, 0, 7); c.fill(); });
    c.restore(); U2().circle(0, 0, r, null, [C.line, LW * 0.8]);
    if (m === 45) { c.beginPath(); c.moveTo(-r * 0.8, -r * 0.45); c.quadraticCurveTo(0, -r * 1.25, r * 0.95, -r * 0.95); c.lineTo(r * 0.75, -r * 0.2); c.closePath();
      c.fillStyle = C.rose; c.fill(); c.strokeStyle = C.line; c.lineWidth = LW * 0.7; c.stroke(); U2().circle(r * 1.0, -r * 1.0, r * 0.2, C.cream, [C.line, LW * 0.6]); }
  }
  const chev = d => (c, sz) => { c.beginPath(); c.moveTo(-d * sz * 0.12, -sz * 0.28); c.lineTo(d * sz * 0.16, 0); c.lineTo(-d * sz * 0.12, sz * 0.28);
    c.strokeStyle = pal().line; c.lineWidth = sz * 0.14; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); };
  const tick = (c, sz) => { c.beginPath(); c.moveTo(-sz * 0.3, 0); c.lineTo(-sz * 0.08, sz * 0.25); c.lineTo(sz * 0.32, -sz * 0.25); c.strokeStyle = C.white; c.lineWidth = sz * 0.2; c.lineCap = 'round'; c.stroke(); };
  const zz = (c, sz) => { U2().text('z', -sz * 0.12, sz * 0.12, {size: sz * 0.6, color: C.white, out: C.berrySh}); U2().text('z', sz * 0.25, -sz * 0.22, {size: sz * 0.42, color: C.white, out: C.berrySh}); };
  // ---- the comfort card (3 tiles) ----
  const CF = ['dim', 'night', 'breath', 'puff'], CFI = {dim: 'lamp', night: 'alwaysNight', breath: 'breathSheep', puff: 'puff'};
  const TG = () => CF.map((k, i) => ({k, x: P.cfc.x + (i - (CF.length - 1) / 2) * P.cfc.gap, y: P.cfc.ty}));
  if (B.ui2 && !B.ui2.icons.puff) B.ui2.icons.puff = (c, sz, st) => { if (!(B.art && B.art.puff)) return;   // Puff asleep (puffart.js), for the comfort tile
    if (st === 'off') c.globalAlpha *= 0.6; B.art.puff(c, 0, sz * 0.3, sz / 38, 0, 'idle', 0, {p: 0.3, ring: 0}); };
  function cfCard(now) {
    if (!cf) return; const c = U2().ctx, k = Math.min(1, (now - cf) / 220), s = 0.85 + 0.15 * (1 - Math.pow(1 - k, 3)) + 0.04 * Math.sin(k * Math.PI), q = P.cfc, cm = U.comfort(), pl = pal();
    c.save(); c.globalAlpha = Math.min(1, k * 1.5); c.translate(P.comfort.x, P.comfort.y); c.scale(s, s); c.translate(-P.comfort.x, -P.comfort.y);
    stk(q.x, q.y, q.w, q.h, 7.3, pl.panel);
    TG().forEach(o => { const on = o.k === 'puff' ? cm.puff !== false : !!cm[o.k]; juice('t:' + o.k, o.x, o.y, now, () => {
      stk(o.x, o.y, q.t - 2, q.t - 2, 5, on ? C.butter : pl.sh, {pr: pressed('t:' + o.k, now), shine: false});
      ic(CFI[o.k], o.x, o.y, 17, on ? 'on' : 'off');
      if (on) { disc(o.x + q.t / 2 - 4, o.y - q.t / 2 + 4, 3.2, C.leaf || '#4fae6c', {shine: false}); ic('tick', o.x + q.t / 2 - 4, o.y - q.t / 2 + 4, 5, null, tick); } }, q.t - 2);
      const nm = {dim: W('comfort.dim.name', 'Dimmer'), night: W('comfort.night.name', 'Always night'), breath: W('comfort.breath.name', 'Breathe'), puff: W('puff.name', 'Puff')}[o.k];
      say(nm, o.x, o.y + q.t / 2 + 3.5, {style: 'card', color: pl.ink, size: 5, max: q.gap - 2});
      say(on ? W('comfort.dim.on', 'On') : W('comfort.dim.off', 'Off'), o.x, o.y + q.t / 2 + 8.5, {style: 'soft', size: 4.3, max: q.gap - 4}); });
    say(W('comfort.title', 'Comfort'), q.x, q.y - q.h / 2 + 5.5, {style: 'card', color: pl.ink, size: 6.3, max: q.w - 10});
    c.restore();
  }
  function cfTap(p, now) {   // true when the tap belonged to the gear or its card
    const g = P.comfort, sv = B.save.get();
    if (Math.hypot(p.x - g.x, p.y - g.y) <= g.r + 1) { press('comfort', now); cf = cf ? 0 : now; fr = 0; if (cf && sv.toursSeen.indexOf('comfort') < 0) B.save.set({toursSeen: sv.toursSeen.concat('comfort')}); return true; }
    if (!cf) return false;
    const h = P.cfc.t / 2, o = TG().find(o => Math.abs(p.x - o.x) <= h && Math.abs(p.y - o.y) <= h), c = U.comfort();
    if (!o) { const q = P.cfc; if (Math.abs(p.x - q.x) > q.w / 2 || Math.abs(p.y - q.y) > q.h / 2) cf = 0; return true; }
    press('t:' + o.k, now); U.setComfort({[o.k]: !(o.k === 'puff' ? c.puff !== false : c[o.k])}); return true;
  }
  // ---- speaker: off -> low -> mid -> high (save.mute + comfort.vol 0-1-2) ----
  const muted = () => B.sound && B.sound.mute ? B.sound.mute() : !!B.save.get().mute;
  const vol = () => { const v = U.comfort().vol; return v == null ? 1 : v; };
  const lvl = () => muted() ? 0 : vol() + 1;
  function setLvl(n) { const m = n === 0; B.sound && B.sound.mute ? B.sound.mute(m) : B.save.set({mute: m}); if (!m) U.setComfort({vol: n - 1});
    toast(W('toast.vol', 'Sound: {lv}', {lv: W('comfort.vol.lv' + n, ['Off', 'Soft', 'Mid', 'Loud'][n])}), 1); }
  // ---- toasts: a cream pill that slides down under the top bar, 2.5 s, one at a time (rep: replaces the one showing, for the speaker) ----
  function toast(str, rep) { if (!str) return; const now = Date.now(); if (rep && toasts.length && toasts[0].rep) { toasts[0] = {str, rep}; tt = now; return; }
    toasts.push({str, rep}); if (toasts.length === 1) tt = now; }
  function toastDraw(now) {
    if (!toasts.length) return; if (now - tt > 2500) { toasts.shift(); tt = now; if (!toasts.length) return; }
    const c = U2().ctx, u = (now - tt) / 2500, k = Math.min(1, u * 10, (1 - u) * 8), y = P.toast.y - 6 * (1 - k), q = toasts[0], w = Math.min(122, U2().textW(q.str, {size: 5.3, weight: 800}) + 12), pl = pal();
    c.save(); c.globalAlpha = Math.max(0, k); stk(65, y, w, 11, 5.5, pl.panel); say(q.str, 65, y, {style: 'card', color: pl.ink, size: 5.3, max: w - 8}); c.restore();
  }
  if (B.on) B.on('wake', () => { toast(W('wake.morning', 'Good morning!')); });
  // ---- fields and fences ----
  U.qt = v => { qt = v; };
  const flds = () => B.unlocks.list('fields'), fncs = () => B.unlocks.list('fences');
  const selF = sv => B.unlocks.has('fences', sv.sel.fence) ? sv.sel.fence : 'picket';
  const selD = sv => B.unlocks.has('fields', sv.sel.field) ? sv.sel.field : 'meadow';
  const chips = () => { const f = fncs(), q = P.frow, w = (f.length - 1) * q.gap; return f.map((id, i) => ({id, x: 65 - w / 2 + i * q.gap, y: q.y, r: q.r})); };
  const cap = s => s[0].toUpperCase() + s.slice(1);
  function picture(sv) {   // tonight's bed: the field tile and its fence, drawn by the art straight into the hi-res layer, clipped and scaled
    const q = P.card.pic, c = U2().ctx, f = selD(sv), fe = selF(sv), A = B.art, t = (A && A.PICK && A.PICK.tiles) || {w: 34, h: 26}, k = q.w / (t.w - 2);
    c.save(); U2().round(q.x, q.y, q.w, q.h, 3.5); c.clip(); c.fillStyle = '#2a2e5a'; c.fillRect(q.x, q.y, q.w, q.h);
    try { if (A && A.pickTile) { c.translate(q.x - k, q.y + q.h - t.h * k); c.scale(k, k); A.pickTile(c, 'field', f, 0, 0, false);
      const pl = A.palAt ? A.palAt(0, f) : B.PAL && (B.PAL[f] || B.PAL.meadow); if (A.fence && pl) { c.translate(26, t.h - 7); c.scale(0.5, 0.5); A.fence(c, fe, 0, 0, pl); } } } catch (e) {}   // a small fence by the sheep
    c.restore(); c.globalAlpha = 1;
    U2().round(q.x, q.y, q.w, q.h, 3.5, null, [pal().line, 0.6]);
  }
  // wool dyes (v2.3, game-design 12): once one is owned, tap the card's sheep to cycle white -> each owned dye (sel.dye); a swatch shows the worn one
  const DYES = () => B.unlocks.list('extras').filter(id => /^dye/.test(id)), DYEC = {dyelilac: '#c6a6ec', dyemint: '#9fe0c4'};
  const dyeNow = () => (B.farm && B.farm.dye ? B.farm.dye() : null);
  function dyeChip(now) {
    if (!DYES().length) return; const o = P.dye, d = dyeNow();
    juice('dye', o.cx, o.cy, now, () => disc(o.cx, o.cy, 3.3, (d && DYEC[d]) || C.white, {shine: false, lw: 0.7}), 8);
    const u = (now - (PR.dye || -1e9)) / 600; if (u < 1) { const c = U2().ctx; c.save(); c.globalAlpha = 1 - u; U2().circle(o.x, o.y, 6 + 5 * u, null, [(d && DYEC[d]) || C.white, 0.8]); c.restore(); }
  }
  function dyeNext() { const l = [null].concat(DYES()), i = Math.max(0, l.indexOf(dyeNow())), sv = B.save.get();
    B.save.set({sel: Object.assign({}, sv.sel, {dye: l[(i + 1) % l.length]})}); }
  function card(sv, now) {
    const q = P.card, pl = pal(), f = flds(), i = Math.max(0, f.indexOf(selD(sv)));
    stk(q.x + q.w / 2, q.y + q.h / 2, q.w, q.h, q.r, pl.panel); picture(sv); dyeChip(now);
    const fn = W('pick.field.' + selD(sv), cap(selD(sv))), fe = W('pick.fence.' + selF(sv), cap(selF(sv)));   // the name plate under the picture
    const fx = fncs().length > 1, bl = q.x + 4, br = fx ? P.fence.x - P.fence.r - 1.5 : q.x + q.w - 4;   // left of the fence badge when it shows
    say(W('pick.bed', '{field} · {fence}', {field: fn, fence: fe}), (bl + br) / 2, P.plate.y, {style: 'card', color: pl.ink, size: 5.3, max: br - bl});
    if (f.length > 1) { f.forEach((id, j) => U2().circle(65 + (j - (f.length - 1) / 2) * 4.5, q.pic.y + q.pic.h - 3, 1.3, j === i ? C.berry : C.cream, [C.line, 0.4]));
      [['prev', -1], ['next', 1]].forEach(([k, d]) => { const o = P[k]; juice(k, o.x, o.y, now, () => { disc(o.x, o.y, o.r, pl.panel, {pr: pressed(k, now)});
        ic(d < 0 ? 'chevL' : 'chevR', o.x + (pressed(k, now) ? 0 : 0), o.y + (pressed(k, now) ? 1 : 0), 9, null, chev(d)); }, 2 * o.r); }); }
    if (fncs().length > 1) { const o = P.fence; juice('fence', o.x, o.y, now, () => { disc(o.x, o.y, o.r, fr ? C.butter : pl.panel, {pr: pressed('fence', now)}); ic('fence' + cap(selF(sv)), o.x, o.y, 10); }, 2 * o.r); }
  }
  function fenceRow(sv, now) {
    if (!fr) return; const c = U2().ctx, k = Math.min(1, (now - fr) / 200), ch = chips(), sf = selF(sv), w = (ch.length - 1) * P.frow.gap + 2 * P.frow.r + 6, pl = pal();
    c.save(); c.globalAlpha = k; c.translate(0, (1 - k) * -4);
    stk(65, P.frow.y, w, 2 * P.frow.r + 6, P.frow.r + 3, pl.panel);
    ch.forEach(o => juice('n:' + o.id, o.x, o.y, now, () => { disc(o.x, o.y, o.r, o.id === sf ? C.butter : pl.sh, {pr: pressed('n:' + o.id, now), shine: false}); ic('fence' + cap(o.id), o.x, o.y, 10); }, 2 * o.r));
    c.restore();
  }
  // ---- moons, the start pill, the top bar, the corner cards ----
  // ---- custom length: the 6th tile opens a card with a - / + stepper (5-min steps, 5-120) and an OK pill; saved as sel.custom + lastMins ----
  const isCu = sv => T.mins.indexOf(sv.lastMins) < 0 && sv.lastMins > 0;
  const curM = sv => sv.lastMins > 0 ? sv.lastMins : 20;
  const ph = m => m < 15 ? 10 : m < 25 ? 20 : m < 38 ? 30 : 45;   // the moon face nearest a length (60 and long customs: the full moon)
  function star(c, x, y, r) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; c.lineTo(x + q * Math.cos(a), y + q * Math.sin(a)); }
    c.closePath(); c.fillStyle = C.butter; c.fill(); c.strokeStyle = C.line; c.lineWidth = 0.5; c.lineJoin = 'round'; c.stroke(); }
  function custIc(c, x, y, sz, on) {   // a dashed moon ring with a little + : "your own length"
    const r = sz / 2 * 0.8; c.save(); c.setLineDash([1.2, 1]); U2().circle(x, y, r, on ? 'rgba(255,241,196,.9)' : 'rgba(255,241,196,.55)', [C.line, 0.7]); c.setLineDash([]);
    c.strokeStyle = C.line; c.lineWidth = 1.1; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - r * 0.45, y); c.lineTo(x + r * 0.45, y); c.moveTo(x, y - r * 0.45); c.lineTo(x, y + r * 0.45); c.stroke(); c.restore(); }
  let cc = 0, cv = 25;   // cc: the custom card open since (ms); cv: the length on its stepper
  function ccCard(now) {
    if (!cc) return; const c = U2().ctx, q = P.cc, k = Math.min(1, (now - cc) / 200), pl = pal();
    c.save(); c.globalAlpha = k; c.translate(q.x, q.y); c.scale(0.92 + 0.08 * k, 0.92 + 0.08 * k); c.translate(-q.x, -q.y);
    stk(q.x, q.y, q.w, q.h, 8, pl.panel);
    say(W('pick.customTitle', 'Your own night'), q.x, q.y - q.h / 2 + 7, {style: 'card', color: pl.ink, size: 6, max: q.w - 10});
    [['minus', -1], ['plus', 1]].forEach(([n, d]) => { const o = q[n], off = d < 0 ? cv <= q.lo : cv >= q.hi;
      juice('cc' + n, o.x, o.y, now, () => { disc(o.x, o.y, o.r, off ? C.creamSh : C.butter, {pr: pressed('cc' + n, now)});
        const yy = o.y + (pressed('cc' + n, now) ? 1 : 0); c.strokeStyle = off ? C.inkSoft : C.ink; c.lineWidth = 1.6; c.lineCap = 'round'; c.beginPath();
        c.moveTo(o.x - 3.5, yy); c.lineTo(o.x + 3.5, yy); if (d > 0) { c.moveTo(o.x, yy - 3.5); c.lineTo(o.x, yy + 3.5); } c.stroke(); }, 2 * o.r); });
    juice('ccv', q.x, q.y - 3, now, () => say(String(cv), q.x, q.y - 3, {style: 'card', color: pl.ink, size: 14, weight: 900, max: 40}), 30, 14);
    say(W('pick.min', '{m} min', {m: ''}).replace(/^\s+|\s+$/g, '') || 'min', q.x, q.y + 7, {style: 'soft', size: 4.7, max: 30});
    const o = q.ok; juice('ccok', o.x, o.y, now, () => { stk(o.x, o.y, o.w, o.h, o.h / 2, C.berry, {line: C.berrySh, pr: pressed('ccok', now)});
      say(W('pick.customOk', 'OK'), o.x, o.y + (pressed('ccok', now) ? 1 : 0), {style: 'button', sh: C.berrySh, size: 5.3, max: o.w - 6}); }, o.w, o.h);
    c.restore();
  }
  function ccTap(p, now) {   // true when the tap belonged to the open custom card
    if (!cc) return false; const q = P.cc, inC = (o) => Math.hypot(p.x - o.x, p.y - o.y) <= Math.max(o.r + 1.5, 9);
    if (inC(q.minus)) { press('ccminus', now); if (cv > q.lo) { cv -= q.step; press('ccv', now); } return true; }
    if (inC(q.plus)) { press('ccplus', now); if (cv < q.hi) { cv += q.step; press('ccv', now); } return true; }
    if (Math.abs(p.x - q.ok.x) <= q.ok.w / 2 + 2 && Math.abs(p.y - q.ok.y) <= Math.max(q.ok.h, 17) / 2) { press('ccok', now); const sv = B.save.get();
      B.save.set({lastMins: cv, sel: Object.assign({}, sv.sel, {custom: cv})}); popT = now; setTimeout(() => { cc = 0; }, NAV); return true; }
    if (Math.abs(p.x - q.x) > q.w / 2 || Math.abs(p.y - q.y) > q.h / 2) cc = 0; return true;
  }
  function moons(sv, now) {
    const c = U2().ctx, pl = pal();
    P.moons.concat([P.cust]).forEach(o => { const cu = o.m === 'c', pk = cu ? isCu(sv) : o.m === sv.lastMins, k2 = pk ? Math.max(0, 1 - (now - popT) / 450) : 0;
      const lift = pk ? 2 + Math.abs(Math.sin((now - t0) / 900 * Math.PI)) * 0.9 : 0, y = o.y - lift, s = 1 + 0.22 * k2 * Math.sin(k2 * Math.PI);
      if (pk) { const b = 0.5 + 0.5 * Math.sin((now - t0) / 700), g = c.createRadialGradient(o.x, y, o.r * 0.6, o.x, y, o.r + 6 + 1.5 * b);   // a warm halo that breathes
        g.addColorStop(0, 'rgba(255,216,115,.75)'); g.addColorStop(1, 'rgba(255,216,115,0)'); c.fillStyle = g; c.beginPath(); c.arc(o.x, y, o.r + 6 + 1.5 * b, 0, 7); c.fill(); }
      juice('m:' + o.m, o.x, y, now, () => { c.save(); c.translate(o.x, y); c.scale(s, s); c.translate(-o.x, -y);
        disc(o.x, y, o.r, pk ? C.butter : pl.panel, {lw: pk ? LW * 1.2 : LW, pr: pressed('m:' + o.m, now)});
        const iy = y + (pressed('m:' + o.m, now) ? 1 : 0); if (cu) custIc(c, o.x, iy, o.r * 1.6, pk); else ic('moonPhase', o.x, iy, o.r * 1.6, ph(o.m), moonFace);
        if (o.m === 60) star(c, o.x + o.r * 0.62, iy - o.r * 0.62, 2.4); c.restore(); }, 2 * o.r);
      if (k2 > 0) { c.globalAlpha = k2; U2().circle(o.x, y, o.r + 2 + 6 * (1 - k2), null, [C.butter, 0.9]); c.globalAlpha = 1; }
      const pq = P.pill, py = o.y + pq.dy;
      juice('c:' + o.m, o.x, py, now, () => { stk(o.x, py, pq.w, pq.h, pq.h / 2, pk ? C.butter : pl.panel, {shine: false});
        say(cu ? (sv.sel.custom ? W('pick.min', '{m} min', {m: sv.sel.custom}) : W('pick.custom', 'Custom')) : W('pick.min', '{m} min', {m: o.m}), o.x, py, {style: 'card', size: 5.3, color: pl.ink === C.nInk && !pk ? C.nInk : C.ink, max: pq.w - 3}); }, pq.w, pq.h);
    });
    say(W('pick.how', 'How long tonight?'), 65, P.how.y, {style: 'scene', size: 6, max: 110});
    if (!sv.nights && !cc) bubble(W('tour.pick.moon', 'Pick a moon, then Sleep'), (isCu(sv) ? P.cust : P.moons.find(o => o.m === sv.lastMins) || P.moons[1]).x, P.cust.y + P.pill.dy + P.pill.h / 2 + 0.5, now);
  }
  function bubble(str, tx, ty, now) {   // a tour bubble: cream, brown outline, a tail up to (tx, ty); line 2 after a \n; it bobs softly
    const c = U2().ctx, lines = String(str).split('\n').slice(0, 2), o = {size: 5.3, weight: 800}, w = Math.min(122, Math.max(...lines.map(l => U2().textW(l, o))) + 10), h = 6 + 6.5 * lines.length;
    const bx = Math.max(2 + w / 2, Math.min(B.W - 2 - w / 2, 65)), by = ty + 2.5 + h / 2 + 0.6 * Math.sin((now - t0) / 700);
    stk(bx, by, w, h, 5, C.cream, {shine: false}); c.beginPath(); c.moveTo(tx - 2.5, by - h / 2 + 0.3); c.lineTo(tx, by - h / 2 - 2.5); c.lineTo(tx + 2.5, by - h / 2 + 0.3);
    c.fillStyle = C.cream; c.fill(); c.strokeStyle = C.line; c.lineWidth = LW; c.lineJoin = 'round'; c.stroke(); c.fillRect(tx - 2, by - h / 2 - 0.2, 4, 1.2);
    lines.forEach((l, i) => say(l, bx, by - h / 2 + 3 + 3.25 + 6.5 * i, {style: i ? 'soft' : 'card', size: i ? 4.7 : 5.3, max: w - 6}));
  }
  function go(sv, now) {
    const g = P.go, c = U2().ctx, br = 0.5 - 0.5 * Math.cos((now - t0) / 3000 * 2 * Math.PI), m = curM(sv), pr = pressed('go', now);
    juice('go', g.x, g.y, now, () => { c.save(); c.translate(g.x, g.y); c.scale(1 + 0.02 * br, 1 + 0.02 * br); c.translate(-g.x, -g.y);
      stk(g.x, g.y, g.w, g.h, g.h / 2, C.berry, {line: C.berrySh, lw: 1, pr});
      const dy = pr ? 1 : 0; disc(g.x - 29, g.y + dy, 7, C.night, {shine: false, line: C.berrySh}); ic('moonPhase', g.x - 29, g.y + dy, 11, ph(m), moonFace); if (m >= 60) star(c, g.x - 24.5, g.y - 4.5 + dy, 2);
      say(W('pick.start', 'Sleep'), g.x - 3, g.y - 3.2 + dy, {style: 'button', sh: C.berrySh, size: 9.3, max: 34});
      c.save(); c.globalAlpha *= 0.85; say(W('pick.startSub', '{m} min', {m}), g.x - 3, g.y + 6.3 + dy, {style: 'button', sh: C.berrySh, size: 5, max: 30}); c.restore();
      const bob = Math.sin((now - t0) / 1200) * 0.6; ic('sleepSheep', g.x + 22, g.y + 2 + dy + bob, 13); ic('zz', g.x + 32, g.y - 5 + dy - bob, 7, null, zz);
      c.restore(); }, g.w, g.h);
    if (!sv.nights) { c.globalAlpha = 0.8 * br; U2().round(g.x - g.w / 2 - 2.5, g.y - g.h / 2 - 2.5, g.w + 5, g.h + 5, g.h / 2 + 2.5, null, [C.butter, 1]); c.globalAlpha = 1; }   // first-night tour
  }
  function top(sv, now) {
    const g = P.comfort, m = P.mute, pl = pal(), c = U2().ctx;
    juice('comfort', g.x, g.y, now, () => { disc(g.x, g.y, g.r, cf ? C.butter : pl.panel, {pr: pressed('comfort', now)}); ic('gear', g.x, g.y + (pressed('comfort', now) ? 1 : 0), 12); }, 2 * g.r);
    if (sv.nights && sv.toursSeen.indexOf('comfort') < 0 && !cf) { const k = 0.5 - 0.5 * Math.cos((now - t0) / 2400 * 2 * Math.PI); c.globalAlpha = 0.8 * k; U2().circle(g.x, g.y, g.r + 1.5 + 2 * k, null, [C.butter, 0.9]); c.globalAlpha = 1; }
    juice('mute', m.x, m.y, now, () => { disc(m.x, m.y, m.r, pl.panel, {pr: pressed('mute', now)}); ic('speaker', m.x, m.y + (pressed('mute', now) ? 1 : 0), 12, lvl()); }, 2 * m.r);
    const q = P.cal, n = typeof B.cal === 'function' ? B.cal().n : 0, x0 = q.x, x1 = q.x + 6 * q.gap, sag = 2.5;   // a little bunting string of moons
    c.beginPath(); c.moveTo(x0 - 5, q.y - 2); c.quadraticCurveTo((x0 + x1) / 2, q.y + 2 * sag, x1 + 5, q.y - 2); c.strokeStyle = pl.line; c.lineWidth = 0.45; c.stroke();
    for (let i = 0; i < 7; i++) { const t = (i + 0.5) / 7, x = x0 + i * q.gap, y = q.y - 2 + 2 * sag * 2 * t * (1 - t) * 1.0 + 1.5, sw = Math.sin((now - t0) / 1400 + i * 0.8) * 0.12;
      c.save(); c.translate(x, y - q.r); c.rotate(sw); c.translate(0, q.r);
      if (i < n) ic('moonPhase', 0, 0, q.r * 2, T.mins[Math.min(3, Math.floor(i / 2))], moonFace);
      else if (hasI('moonDash')) U2().icon('moonDash', 0, 0, q.r * 2); else { c.setLineDash([1, 0.9]); U2().circle(0, 0, q.r - 0.4, 'rgba(255,244,224,.25)', [pl.line, 0.55]); c.setLineDash([]); }
      c.restore(); }
    if (sv.nights && !cf) { c.save(); c.globalAlpha *= 0.7; say(W('pick.week', 'This week'), (x0 + x1) / 2, q.y + 9.5, {style: 'scene', size: 4.3, max: 60}); c.restore(); }
  }
  function calCard(now) {   // tap the moon string: how many nights this week; a full week gives a star
    if (!cl) return; const c = U2().ctx, k = Math.min(1, (now - cl) / 200), q = P.calc, n = typeof B.cal === 'function' ? B.cal().n : 0, pl = pal();
    c.save(); c.globalAlpha = k; c.translate(0, (1 - k) * -3); stk(q.x, q.y, q.w, q.h, 6, pl.panel);
    say(W('cal.title', 'Moon week'), q.x, q.y - 6, {style: 'card', color: pl.ink, size: 6.3, max: q.w - 8});
    say(n >= 7 ? W('cal.full', 'A new star joins your sky!') : W('cal.sub', '{n} of 7 nights slept', {n}), q.x, q.y + 4, {style: n >= 7 ? 'card' : 'soft', size: n >= 7 ? 5 : 4.7, max: q.w - 6});
    c.restore();
  }
  function corners(sv, now) {
    const bn = P.barn, j = P.jar, pl = pal(), c = U2().ctx;
    juice('barn', bn.x, bn.y, now, () => { const pr = pressed('barn', now); stk(bn.x, bn.y, bn.s, bn.s, 6, pl.panel, {pr}); ic('barnDay', bn.x, bn.y + (pr ? 1 : 0), 24); }, bn.s);
    const fill = Math.min(4, Math.ceil(4 * Math.min(1, sv.jar / JR.cap)));
    juice('jar', j.x, j.y, now, () => { const pr = pressed('jar', now); stk(j.x, j.y, j.s, j.s, 6, pl.panel, {pr}); ic('jar', j.x, j.y + (pr ? 1 : 0), 24, fill); }, j.s);
    const nb = Math.max(0, (sv.jar || 0) - (sv.jarSeen || 0)); if (nb !== bdg) { if (nb > bdg) bdgT = now; bdg = nb; }
    if (bdg > 0) { const u = Math.min(1, (now - bdgT) / 300), s = u < 0.6 ? 1.2 * u / 0.6 : 1.2 - 0.2 * (u - 0.6) / 0.4, bx = j.x + j.s / 2 - 2, by = j.y - j.s / 2 + 2;   // badge pops 0 -> 1.2 -> 1
      c.save(); c.translate(bx, by); c.scale(s, s); disc(0, 0, 4, C.red, {line: C.white, lw: 0.7, shine: false}); U2().text(bdg > 99 ? '99' : bdg, 0, 0, {size: 4.6, color: C.white}); c.restore(); }
    say(W('pick.farm', 'Farm'), bn.x, bn.y + bn.s / 2 + 6, {style: 'scene', size: 5.7, max: 40}); say(W('pick.jar', 'Dream Jar'), j.x, j.y + j.s / 2 + 6, {style: 'scene', size: 5.7, max: 40});
    if (news(sv).length) { const k = 0.5 - 0.5 * Math.cos((now - t0) / 2400 * 2 * Math.PI); c.globalAlpha = 0.7 * k; U2().round(j.x - j.s / 2 - 2 - k, j.y - j.s / 2 - 2 - k, j.s + 4 + 2 * k, j.s + 4 + 2 * k, 8, null, [C.butter, 0.9]); c.globalAlpha = 1; }
  }
  function scene(x, sv) {   // the pixel layer: the bedtime sky (sunset, or the starry night when always-night), the field and the flock
    const A = B.art, d = NUI() ? ((A && A.DRIFT && A.DRIFT.starry) || 0.55) : 0;
    let ok = false; if (A && A.draw) { try { U.undim(() => A.draw(x, {p: d, drift: d, dim: 1, stage: 'title', sheep: null, field: selD(sv), fence: selF(sv), nums: [], ripples: [],
      stars: U.STARS.map(s => ({x: s[0], y: s[1], a: d > 0.2 ? 1 : 0.4})), line: {text: '', a: 0}, fade: 0, dimmer: 1})); ok = true; } catch (e) {} }
    if (!ok) U.bg(x, 1);
    const F = A && A.FLOCK; if (!F) { U.flock(x, 'pick'); return; }
    const keep = F.map(f => f.slice()), sp = clear(F); sp.forEach((f, i) => { F[i][0] = f[0]; F[i][1] = f[1]; });   // the flock sleeps clear of the corner cards
    try { U.flock(x, 'pick'); } finally { keep.forEach((f, i) => { F[i][0] = f[0]; F[i][1] = f[1]; }); }
  }
  let fs = null, fk = '';
  function clear(F) {   // spots whose sheep box (x-7..x+7, y-12..y) comes within 4 of the barn or jar card move to free grass, greedily 13 apart
    const k = JSON.stringify(F); if (k === fk) return fs;
    const bad = f => [P.barn, P.jar].some(o => f[0] + 7 > o.x - o.s / 2 - 4 && f[0] - 7 < o.x + o.s / 2 + 4 && f[1] > o.y - o.s / 2 - 4 && f[1] - 12 < o.y + o.s / 2 + 11);   // the card and its label
    const out = F.map(f => bad(f) ? null : f.slice()), far = f => out.every(o => !o || Math.hypot(o[0] - f[0], o[1] - f[1]) >= 13);
    const cand = []; for (let y = 206; y <= 266; y += 6) for (let x = 10; x <= 120; x += 7) if (!bad([x, y])) cand.push([x, y]);
    out.forEach((o, i) => { if (o) return; const c = cand.find(far) || cand[i % cand.length]; out[i] = c.slice(); });
    fk = k; fs = out; return out;
  }
  function skyWords(sv, now) {   // the jar's sky: title, count, every found constellation by name, how to catch more
    const c = U2().ctx, k = Math.min(1, (now - sky) / 500), st = skyStars(sv), nm = (B.TEXT && B.TEXT.consts) || {};
    c.save(); c.globalAlpha = k;
    say(W('jar.title', 'Dream Jar'), 65, 16, {style: 'scene', size: 7.3, max: 110});
    say(W('jar.count', '{n} dream stars', {n: sv.jar || 0}), 65, 25, {style: 'scene', size: 5, color: '#d8cfee', max: 100});
    const box = []; sv.consts.forEach(id => { const p = st.filter(s => s.c === id); if (!p.length) return; const n = nm[id] || id, w = Math.min(60, U2().textW(n, {size: 5, weight: 900}));
      let x = p.reduce((a, s) => a + s.x, 0) / p.length, y = Math.max(...p.map(s => s.y)) + 6; x = Math.max(2 + w / 2, Math.min(B.W - 2 - w / 2, x));
      while (box.some(b => Math.abs(b[0] - x) < (b[2] + w) / 2 + 2 && Math.abs(b[1] - y) < 7)) y += 7;   // names never sit on each other
      box.push([x, y, w]); say(n, x, Math.min(240, y), {style: 'scene', size: 5, max: 60}); });
    say(W('jar.how', 'Tap dream stars at night to catch them'), 65, 255, {style: 'scene', size: 4.7, color: '#d8cfee', max: 120});
    c.restore();
  }
  U.pick = {
    cap: now => B.idleCap ? B.idleCap(now) : 0,   // Theo: 30 fps when untouched (BB.idleCap)
    enter(now) { t0 = now; sky = 0; cf = 0; fr = 0; bdg = 0; cl = 0; cc = 0;
      const sv = B.save.get(), nm = (B.TEXT && B.TEXT.consts) || {};   // a constellation finished at night: say so here, once (never at night)
      news(sv).filter(k => k.indexOf('c:') === 0 && !said[k]).forEach(k => { said[k] = 1; toast(W('toast.const', 'New constellation: {name}', {name: nm[k.slice(2)] || k.slice(2)})); });
      if (sv.puffNew > 0) { B.save.set({puffNew: 0}); toast(W('puff.star', 'Puff sent a dream star')); } },   // Puff's stars: told here, after the night
    toast: s => toast(s), custom: () => ({open: !!cc, v: cv}), toasts: () => toasts.map(t => t.str),
    open: () => !!sky,
    cfOpen: () => !!cf, toggles: () => TG(), lay: () => P, fenceChips: () => chips(), level: () => lvl(),
    draw(x, now) {
      const sv = B.save.get();
      if (sky) { drawSky(x, sv, now); if (B.ui2) skyWords(sv, now); return; }
      scene(x, sv);
      if (B.ui2) { top(sv, now); card(sv, now); moons(sv, now); go(sv, now); corners(sv, now); fenceRow(sv, now); calCard(now); cfCard(now); ccCard(now); toastDraw(now);
        B.ui2.shade('#000', 1 - Math.min(1, (now - t0) / (U.FADE || 700))); }
      U.fadeIn(x, t0, now);
    },
    tap(p, now) {
      const sv = B.save.get(), j = P.jar, bn = P.barn, inS = (o, s) => Math.abs(p.x - o.x) <= s / 2 && Math.abs(p.y - o.y) <= s / 2, inC = (o, r) => Math.hypot(p.x - o.x, p.y - o.y) <= r;
      if (sky) { sky = 0; return; }
      if (cl) { cl = 0; return; }
      if (ccTap(p, now)) return;
      if (cfTap(p, now)) return;
      if (fr) { const o = chips().find(o => inC(o, 8.5)); if (o) { press('n:' + o.id, now); B.save.set({sel: Object.assign({}, sv.sel, {fence: o.id})}); setTimeout(() => { fr = 0; }, NAV * 2); return; }
        fr = 0; if (!inC(P.fence, 8.5)) return; }
      if (U.farm && inS(bn, bn.s + 2)) { press('barn', now); setTimeout(() => { if (B.night.stage() !== 'pick') return; B.sound && B.sound.farm && B.sound.farm(true); B.night.go('farm'); }, NAV); return; }
      if (inS(j, j.s + 2)) { press('jar', now); const n = news(sv); B.save.set({jarSeen: sv.jar || 0}); if (n.length) B.save.set({toursSeen: sv.toursSeen.concat(n)}); setTimeout(() => { sky = Date.now(); }, NAV); return; }
      if (p.y <= 21 && p.x > P.cal.x - 8 && p.x < P.cal.x + 6 * P.cal.gap + 8) { cl = now; return; }   // the moon string opens the week card
      if (inC(P.mute, P.mute.r + 1)) { press('mute', now); setLvl((lvl() + 1) % 4); return; }
      const f = flds();
      if (f.length > 1) for (const [k, d] of [['prev', -1], ['next', 1]]) if (inC(P[k], 8.5)) { press(k, now); const i = Math.max(0, f.indexOf(selD(sv)));
        B.save.set({sel: Object.assign({}, sv.sel, {field: f[(i + d + f.length) % f.length]})}); return; }
      if (fncs().length > 1 && inC(P.fence, 8.5)) { press('fence', now); fr = now; return; }
      if (DYES().length && Math.abs(p.x - P.dye.x) <= P.dye.w / 2 && Math.abs(p.y - P.dye.y) <= P.dye.h / 2) { press('dye', now); dyeNext(); return; }   // the card sheep
      const h = P.hit, o = P.moons.concat([P.cust]).find(o => Math.abs(o.x - p.x) <= h.w && p.y >= o.y - h.up && p.y <= o.y + h.dn);
      if (o) { press('m:' + o.m, now); press('c:' + o.m, now); popT = now; if (o.m === 'c') { cc = now; cv = sv.sel.custom || 25; return; } B.save.set({lastMins: o.m}); return; }
      const g = P.go; if (Math.abs(p.x - g.x) > g.w / 2 + 2 || Math.abs(p.y - g.y) > g.h / 2 + 2) return;
      press('go', now); const mins = curM(sv);
      B.lock.full(); B.lock.wakeOn(); B.sound && B.sound.start && B.sound.start();
      B.save.set({lastMins: mins});
      document.body.classList.add('run');
      B.night.start({mins, ms: qt ? qt * 1000 : 0, field: selD(sv), fence: selF(sv), now, routine: true});   // Puff's routine opens the night (comfort.puff)
    }
  };
})(window.BB);

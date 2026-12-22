// Baa-ck to Bed: ui/pick.js, the pick screen (ux-rework 3): top bar, "your bed" panel, four moons, Zz, barn and jar corners. Programmer B, C.
// Layout B.ui.PICK in logical px (130x267, x3 = 390x800); BB.art.PICK overrides any key it has (same shape). B.ui.pick.lay() = the merged layout.
//   comfort / mute {x, y, s}: 17x17 frames in the top bar; cal {x, y, gap}: 7 tiny moons between them.
//   tiles {y, w, h, gap} fields, fences {y, w, h, gap} (2nd row once one is bought): both inside the panel frame (pad).
//   moons [{m, x, y, r}] r 9, hit 22x30 with digits (hit {w, up, dn}); go {x, y, w, h}: the one start button, it shows the picked moon.
//   barn / jar {x, y, s, k}: 30x30 corner frames, icon drawn at k x; the barn door always opens (no farm lock, the Director's call).
//   F: frame colours (fill, edge, selected); every framed icon reads as "tap me". The selected lilac stays under the 0x80 pick ceiling.
// Tap a moon to pick it, then Zz starts the night (fullscreen + Wake Lock + sound need this gesture). Only unlocked fields show (section 7).
// jar: the dream jar (8.2.1), its fill from save.jar; tap -> the drill-down sky of the constellations found, tap closes.
//   Art hooks, used when present: BB.art.jar(ctx, x, y, fill, gold, a) centred, BB.art.drawSky(ctx, stars) with stars [{x, y, c}].
//   Tour: the jar pulses while it holds stars or a constellation not yet looked at ('jar', 'c:<id>' in save.toursSeen).
(function (B) {
  const T = B.TUNE, U = B.ui;
  U.PICK = {comfort: {x: 11, y: 11, s: 17}, mute: {x: 119, y: 11, s: 17}, cal: {x: 35, y: 11, gap: 10},
    tiles: {y: 34, w: 34, h: 26, gap: 5}, fences: {y: 66, w: 24, h: 23, gap: 4}, pad: 5,
    moons: T.mins.map((m, i) => ({m, x: 17 + i * 32, y: 122, r: 9})), hit: {w: 11, up: 11, dn: 21}, go: {x: 65, y: 168, w: 70, h: 22},
    barn: {x: 18, y: 214, s: 30, k: 2}, jar: {x: 112, y: 214, s: 30, k: 2}};
  // juicy UI colours (BB.art.UI overrides, same keys): frame fill, top shine, edge, drop shadow, picked gold, cream ink, Zz coral and its glow
  U.UI = {c: '#3d2a7a', hi: '#5c43b0', e: '#9b7bff', sh: '#170c33', on: '#ffd166', ink: '#fff1c9', dark: '#3a1d4a', go: '#ff7a59', goHi: '#ffa27a', glow: '#ffb347'};
  // press juice: squash 0.86, spring back with a small overshoot (SQ ms), a ring pop (POP ms); navigation waits NAV ms so the squash shows
  const SQ = 520, POP = 420, NAV = 140;
  const Q = k => (B.art && B.art.PICK && B.art.PICK[k]) || U.PICK[k], CUT = [5, 9, 12, 99];
  const L = () => ({moons: Q('moons'), tiles: Q('tiles'), mute: Q('mute'), jar: Q('jar'), comfort: Q('comfort'), cal: Q('cal'), barn: Q('barn'), fences: Q('fences')});
  const FR = () => Object.assign({}, U.UI, B.art && B.art.PICK && B.art.PICK.F, {ink: INK}), JA = () => !!(B.art && B.art.UI),
    CA = () => !!(B.art && B.art.candy), NUI = () => !!U.comfort().night, base = () => NUI() ? 'navy' : 'cream',
    sz = o => o.s || 2 * (o.r || 9), inF = (p, o) => Math.abs(p.x - o.x) <= sz(o) / 2 + 1 && Math.abs(p.y - o.y) <= sz(o) / 2 + 1;
  let INK = U.UI.ink;   // the label colour of the button being drawn (icons are tinted to it)
  const rr = (x, l, t, w, h, r) => { x.beginPath(); x.roundRect ? x.roundRect(l, t, w, h, r) : x.rect(l, t, w, h); };
  function frame(x, cx, cy, w, h, o) {   // the shared candy button, centred (BB.art.candy, else a rounded fallback); o {kind, on, glow, pressed} -> ink
    o = o || {}; const l = Math.round(cx - w / 2), t = Math.round(cy - h / 2), kind = o.kind || (o.on ? 'gold' : base());
    if (CA()) { try { return (INK = B.art.candy(x, l, t, w, h, {kind, glow: o.glow, pressed: o.pressed}) || U.UI.ink); } catch (e) {} }
    const f = U.UI, C = {gold: [f.on, f.dark], pink: [f.go, f.ink], navy: [f.c, f.ink], cream: ['#fff3d6', '#5c3a28']}[kind] || [f.c, f.ink];
    x.globalAlpha = 1; x.fillStyle = f.sh; rr(x, l + 0.5, t + 1.5, w - 1, h - 1, 4); x.fill();
    x.fillStyle = C[0]; rr(x, l + 0.5, t + 0.5, w - 1, h - 1, 4); x.fill();
    x.globalAlpha = 0.5; x.fillStyle = '#ffffff'; x.fillRect(l + 3, t + 2, w - 6, 1); x.globalAlpha = 1;
    rr(x, l + 0.5, t + 0.5, w - 1, h - 1, 4); x.strokeStyle = f.sh; x.lineWidth = 1; x.stroke();
    return (INK = C[1]);
  }
  function pane(x, l, t, w, h) {   // a panel (BB.art.panel: cream by sunset, navy at always-night), else a plain rounded box
    if (B.art && B.art.panel) { try { B.art.panel(x, l, t, w, h); INK = B.art.ink ? B.art.ink() : INK; return; } catch (e) {} }
    x.globalAlpha = 1; x.fillStyle = U.UI.c; rr(x, l + 0.5, t + 0.5, w - 1, h - 1, 4); x.fill(); x.strokeStyle = U.UI.e; x.stroke(); INK = U.UI.ink;
  }
  const PR = {};   // press id -> time
  let PRS = false;   // the button now drawn is mid-squash: candy draws it pressed
  const press = (id, now) => { PR[id] = now; B.sound && B.sound.tick && B.sound.tick(); };
  const sq = (id, now) => { const u = (now - (PR[id] || -1e9)) / 1000; return u * 1000 > SQ ? 1 : 1 - 0.14 * Math.exp(-9 * u) * Math.cos(18 * u); };
  function juice(x, id, cx, cy, now, fn, w, h) {   // fn drawn squashed about cx, cy; then the pop ring and four sparks
    const s = sq(id, now); PRS = s < 0.97; if (s !== 1) { x.save(); x.translate(cx, cy); x.scale(1 + (1 - s) * 0.4, s); x.translate(-cx, -cy); fn(); x.restore(); } else fn();
    const u = (now - (PR[id] || -1e9)) / POP; if (u >= 1 || u < 0) return;
    const f = FR(), e = B.smooth ? B.smooth(0, 1, u) : u, gw = (w || 20) / 2 + 2 + 6 * e, gh = (h || w || 20) / 2 + 2 + 6 * e;
    x.globalAlpha = 1 - u; x.strokeStyle = f.on; x.lineWidth = 1; rr(x, cx - gw, cy - gh, 2 * gw, 2 * gh, 5); x.stroke();
    x.fillStyle = f.ink; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(d => x.fillRect(Math.round(cx + d[0] * (gw + 3)), Math.round(cy + d[1] * (gh + 3)), 1, 1));
    x.globalAlpha = 1;
  }
  let tc = null;
  function tint(x, col, a, fn) {   // an art icon recoloured in one bright ink (art icons are drawn for the dark night)
    tc = tc || document.createElement('canvas'); tc.width = B.W; tc.height = B.H; const g = tc.getContext('2d');
    g.clearRect(0, 0, B.W, B.H); g.setTransform(x.getTransform()); try { fn(g); } catch (e) {} g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-in'; g.globalAlpha = 1; g.fillStyle = col; g.fillRect(0, 0, B.W, B.H); g.globalCompositeOperation = 'source-over';
    x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = a; x.drawImage(tc, 0, 0); x.restore(); x.globalAlpha = 1;
  }
  const later = fn => setTimeout(fn, NAV);
  const big = (x, o, fn) => { const k = o.k || 1; x.save(); x.translate(o.x, o.y); x.scale(k, k); try { fn(); } catch (e) {} x.restore(); };   // icon at 0, 0, k x
  let t0 = 0, qt = 0, popT = 0, sky = 0, cf = 0, wob = 0;   // wob: barn wobble start (unused while the farm never shuts)   // sky / cf: drill-down (constellations / comfort) open since (ms), 0 = closed
  const J = () => L().jar || U.PICK.jar, JR = T.play.jar;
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
  // v1.3 (9.5-9.7): moon calendar strip, gear-moon with its 4 toggles (dim, night, breath, vol 0-1-2). Art icons when drawn, else dim shapes.
  const GR = () => L().comfort || U.PICK.comfort, CL = () => L().cal || U.PICK.cal;
  const TG = () => { const g = GR(), x0 = Math.max(16, Math.min(B.W - 82, g.x + 4)), y = g.y + 24; return ['dim', 'night', 'breath', 'vol'].map((k, i) => ({k, x: x0 + i * 22, y})); };
  function ico(x, n, cx, cy, a, on, ph) {
    if (U.hasIcon(n) && (JA() || n === 'cal')) { B.art.icon(n, x, cx, cy, n === 'cal' ? on : a, ph); return; }
    if (U.hasIcon(n) && n !== 'comfort') { tint(x, INK, a, g => B.art.icon(n, g, cx, cy, 1, ph)); return; }
    x.globalAlpha = n === 'cal' ? 1 : a; const ICO = INK; x.fillStyle = ICO; x.strokeStyle = ICO; x.lineWidth = 1; x.beginPath();
    if (n === 'cal') { if (on) { x.arc(cx, cy, 3, 0, 7); x.fill(); } else { x.globalAlpha = 0.6; x.arc(cx, cy, 2.5, 0, 7); x.stroke(); } }
    else if (n === 'comfort') { x.arc(cx, cy, 5, 0, 7); x.fill(); x.fillStyle = (B.art && B.art.CANDY && (B.art.CANDY[cf ? 'gold' : base()] || {}).fill) || U.UI.c; x.beginPath(); x.arc(cx, cy, 2, 0, 7); x.fill();
      x.fillStyle = ICO; for (let i = 0; i < 6; i++) { const t = i * Math.PI / 3; x.fillRect(Math.round(cx + 6 * Math.cos(t)) - 1, Math.round(cy + 6 * Math.sin(t)) - 1, 2, 2); } }
    else if (n === 'dim') { x.arc(cx, cy, 5, 0, 7); x.stroke(); x.beginPath(); x.arc(cx, cy, 5, Math.PI / 2, Math.PI * 1.5); x.fill(); }
    else if (n === 'night') { x.arc(cx, cy, 5, 0, 7); x.fill(); x.fillStyle = '#0b0d1e'; x.beginPath(); x.arc(cx + 3, cy - 2, 4, 0, 7); x.fill(); }
    else if (n === 'breath') { for (let i = -6; i <= 6; i++) x.fillRect(cx + i, Math.round(cy + 3 * Math.sin(i / 6 * Math.PI)), 1, 1); }
    else { const v = +n.slice(3); for (let i = 0; i < 3; i++) { x.globalAlpha = a * (i <= v ? 1 : 0.3); x.fillRect(cx - 5 + i * 4, cy + 3 - 2 * (i + 1), 2, 2 * (i + 1)); } }
    x.globalAlpha = 1;
  }
  function cal(x) { const c = CL(), n = typeof B.cal === 'function' ? B.cal().n : 0, f = FR();
    if (!JA()) { for (let i = 0; i < 7; i++) { const cx = c.x + i * c.gap, cy = c.y; x.globalAlpha = 1; x.beginPath(); x.arc(cx, cy, 3, 0, 7);   // gold = nights done, rings to come
      if (i < n) { x.fillStyle = f.on; x.fill(); x.fillStyle = f.sh; x.beginPath(); x.arc(cx + 1.5 - i * 0.5, cy - 0.5, 2.5, 0, 7); if (i < 6) x.fill(); }
      else { x.fillStyle = f.c; x.fill(); x.strokeStyle = f.e; x.stroke(); } } x.globalAlpha = 1; return; }
    for (let i = 0; i < 7; i++) ico(x, 'cal', c.x + i * c.gap, c.y, 1, i < n, i); }
  function comfort(x, sv, now) {
    const g = GR(); juice(x, 'comfort', g.x, g.y, now, () => { frame(x, g.x, g.y, sz(g), sz(g), {on: !!cf, pressed: PRS}); ico(x, 'comfort', g.x, g.y, 1); }, sz(g));
    if (sv.nights && sv.toursSeen.indexOf('comfort') < 0 && !cf) { const k = 0.5 - 0.5 * Math.cos((now - t0) / 2400 * 2 * Math.PI);   // tour: the gear breathes until opened
      x.globalAlpha = 0.35 * k; x.strokeStyle = FR().on; x.beginPath(); x.arc(g.x, g.y, sz(g) / 2 + 2 + 3 * k, 0, 7); x.stroke(); x.globalAlpha = 1; }
  }
  function cfBox(x, now) {   // the 4 toggles, drawn last so they sit over the panel
    if (!cf) return;
    const k = Math.min(1, (now - cf) / 500), c = U.comfort(), t = TG();
    const bx = t[0].x - 11, bw = t[3].x - t[0].x + 22; x.globalAlpha = k; pane(x, bx, t[0].y - 11, bw, 22);
    const IA = (B.art && B.art.ICON_A) || {on: 0.9, off: 0.35};
    t.forEach(o => juice(x, 't:' + o.k, o.x, o.y, now, () => ico(x, o.k === 'vol' ? 'vol' + (c.vol == null ? 1 : c.vol) : o.k, o.x, o.y, k * (o.k === 'vol' || c[o.k] ? 1 : 0.4)), 18));
    x.globalAlpha = 1;
  }
  function cfTap(p, now) {   // true when the tap belonged to the comfort gear or its drill-down
    const g = GR(), sv = B.save.get();
    if (inF(p, g)) { press('comfort', now); cf = cf ? 0 : now; if (cf && sv.toursSeen.indexOf('comfort') < 0) B.save.set({toursSeen: sv.toursSeen.concat('comfort')}); return true; }
    if (!cf) return false;
    const o = TG().find(o => Math.abs(p.x - o.x) < 11 && Math.abs(p.y - o.y) < 11), c = U.comfort();
    if (!o) { cf = 0; return true; }
    press('t:' + o.k, now);
    U.setComfort(o.k === 'vol' ? {vol: ((c.vol == null ? 1 : c.vol) + 1) % 3} : {[o.k]: !c[o.k]}); return true;
  }
  const GO = () => Q('go');   // the sleep button under the moons: tap a moon to pick, tap this to start
  U.qt = v => { qt = v; };
  const row = (kind, t) => { const f = B.unlocks.list(kind), w = f.length * t.w + (f.length - 1) * t.gap;
    return f.map((id, i) => ({kind, id, x: (B.W - w) / 2 + i * (t.w + t.gap), y: t.y, w: t.w, h: t.h})); };
  const tiles = () => row('fields', Q('tiles')), fences = () => row('fences', Q('fences'));   // fences: a 2nd row once one is bought
  const selF = sv => B.unlocks.has('fences', sv.sel.fence) ? sv.sel.fence : 'picket';
  function ptile(x, o, sel) {   // art hook BB.art.pickTile(ctx, kind, id, x, y, sel), else a dim tile (fences: the art fence, clipped)
    const f = B.art && B.art.pickTile, T0 = (B.art && B.art.PICK && B.art.PICK.tiles) || o;   // art tiles are PICK.tiles sized: centred and clipped into o
    if (typeof f === 'function') { x.save(); try { x.beginPath(); x.rect(o.x, o.y, o.w, o.h); x.clip(); f(x, o.kind.slice(0, -1), o.id, o.x + Math.round((o.w - T0.w) / 2), o.y + o.h - T0.h, sel); x.restore();
      return; } catch (e) { x.restore(); } }
    if (o.kind === 'fields') { tile(x, o, sel); return; }
    x.globalAlpha = 1; x.fillStyle = '#0b0d1e'; x.fillRect(o.x, o.y, o.w, o.h); x.fillStyle = '#141834'; x.fillRect(o.x, o.y + o.h - 5, o.w, 5);
    let ok = false; if (B.art && B.art.fence && B.PAL) { x.save(); try { x.beginPath(); x.rect(o.x, o.y, o.w, o.h); x.clip(); B.art.fence(x, o.id, o.x + o.w / 2, o.y + o.h - 4, B.PAL.meadow); ok = true; } catch (e) {} x.restore(); }
    if (!ok) { x.fillStyle = '#2a2e48'; for (let i = 3; i < o.w; i += 4) x.fillRect(o.x + i, o.y + o.h - 10, 1, 6); x.fillRect(o.x + 2, o.y + o.h - 8, o.w - 4, 1); }
    edge(x, o, sel);
  }
  function edge(x, o, sel) { x.globalAlpha = 1; x.lineWidth = 1; x.strokeStyle = sel ? FR().on : FR().e; x.strokeRect(o.x - 0.5, o.y - 0.5, o.w + 1, o.h + 1);
    if (sel) x.strokeRect(o.x - 1.5, o.y - 1.5, o.w + 3, o.h + 3); }
  function tile(x, o, on) {
    x.fillStyle = '#0b0d1e'; x.fillRect(o.x, o.y, o.w, o.h);
    x.fillStyle = '#141834'; x.fillRect(o.x, o.y + o.h - 8, o.w, 8);
    x.fillStyle = '#2a2e48'; for (let i = 4; i < o.w; i += 5) x.fillRect(o.x + i, o.y + o.h - 13, 1, 6);
    x.fillRect(o.x + 2, o.y + o.h - 11, o.w - 4, 1);
    x.fillStyle = '#3a3e58'; x.fillRect(o.x + o.w / 2 - 3, o.y + o.h - 10, 6, 3);
    edge(x, o, on);
  }
  function mute(x, now) {
    const m = Q('mute'), on = B.sound && B.sound.mute ? B.sound.mute() : B.save.get().mute;
    juice(x, 'mute', m.x, m.y, now, () => muteIn(x, m, on), sz(m));
  }
  function muteIn(x, m, on) {
    frame(x, m.x, m.y, sz(m), sz(m), {pressed: PRS}); if (U.hasIcon('mute')) { ico(x, on ? 'mute' : 'sound', m.x, m.y, 1); return; }
    x.fillStyle = FR().ink; x.fillRect(m.x - 5, m.y - 1, 2, 3);
    for (let i = 0; i < 3; i++) x.fillRect(m.x - 3 + i, m.y - 1 - i, 1, 3 + 2 * i);
    if (on) for (let i = 0; i < 4; i++) { x.fillRect(m.x + 2 + i, m.y - 2 + i, 1, 1); x.fillRect(m.x + 5 - i, m.y - 2 + i, 1, 1); }
    else { x.fillRect(m.x + 2, m.y, 1, 1); x.fillRect(m.x + 4, m.y - 2, 1, 5); }
  }
  function panel(x) {   // "your bed": one frame around the field row and (once bought) the fence row
    const t = tiles(), fl = fences(), r = t.concat(fl.length > 1 ? fl : []), d = Q('pad') || 5; if (!r.length) return;
    const l = Math.min(...r.map(o => o.x)) - d, rt = Math.max(...r.map(o => o.x + o.w)) + d, tp = Math.min(...r.map(o => o.y)) - d, bt = Math.max(...r.map(o => o.y + o.h)) + d;
    pane(x, l, tp, rt - l, bt - tp);
  }
  function moonAt(x, m, cx, cy, r, sel, now) { const i = Q('moons').findIndex(o => o.m === m);
    if (B.art && B.art.moonBig) { try { B.art.moonBig(x, m, cx, cy, r, !!sel, now); return; } catch (e) {} }
    if (U.hasIcon('moon' + m)) B.art.icon('moon' + m, x, cx, cy); else U.moon(x, cx, cy, r, CUT[i < 0 ? 1 : i], FR().c); }
  function moons(x, sv, now) {   // number chips under every moon; the picked one glows, bounces and pops in
    const f = FR();
    Q('moons').forEach(o => { const pk = o.m === sv.lastMins, w = String(o.m).length * 4 + 5, cy = o.y + o.r + 6;
      juice(x, 'c:' + o.m, o.x, cy, now, () => { const ink = frame(x, o.x, cy, w + 4, 11, {on: pk, pressed: PRS});
        x.fillStyle = ink; U.digits(x, o.m, Math.round(o.x - (String(o.m).length * 4 - 1) / 2), cy - 3); }, w + 4, 11);
      if (!pk) return;
      const br = 0.5 + 0.5 * Math.sin((now - t0) / 700), gr = x.createRadialGradient ? x.createRadialGradient(o.x, o.y, 2, o.x, o.y, o.r + 9 + 2 * br) : null;
      if (gr) { gr.addColorStop(0, f.on); gr.addColorStop(0.55, f.glow); gr.addColorStop(1, 'rgba(255,179,71,0)'); x.globalAlpha = 0.85; x.fillStyle = gr; x.beginPath(); x.arc(o.x, o.y, o.r + 9 + 2 * br, 0, 7); x.fill(); }
      x.globalAlpha = 1; x.fillStyle = f.on; x.beginPath(); x.arc(o.x, o.y, o.r + 2, 0, 7); x.fill();   // covers the scene's moon so the bouncing one floats free
      const hop = Math.round(-2.5 * Math.abs(Math.sin((now - t0) / 900 * Math.PI))), k2 = Math.max(0, 1 - (now - popT) / 450), s = 1 + 0.35 * k2 * Math.sin(k2 * Math.PI);
      x.save(); x.translate(o.x, o.y + hop); x.scale(s, s); x.translate(-o.x, -o.y - hop); moonAt(x, o.m, o.x, o.y + hop, o.r - 1, true, now); x.restore();
      if (k2 > 0) { x.globalAlpha = k2; x.strokeStyle = f.ink; x.beginPath(); x.arc(o.x, o.y, o.r + 4 + 10 * (1 - k2), 0, 7); x.stroke(); x.globalAlpha = 1; }
    });
  }
  function barnArt(x, now) {   // the day farm: a red barn, white trim, a warm sun on the roof that turns
    const f = FR(); if (JA() && U.hasIcon('barnDay')) { B.art.icon('barnDay', x, 0, 0, 1); return; }
    const t = (now - t0) / 1000; x.globalAlpha = 1;
    x.fillStyle = f.glow; x.beginPath(); x.arc(6, -6, 3, 0, 7); x.fill(); x.fillStyle = f.on; for (let i = 0; i < 6; i++) { const a = t * 0.6 + i * Math.PI / 3; x.fillRect(Math.round(6 + 4.5 * Math.cos(a)) - 0.5, Math.round(-6 + 4.5 * Math.sin(a)) - 0.5, 1, 1); }
    x.fillStyle = '#8c2f39'; x.beginPath(); x.moveTo(-7.5, -1); x.lineTo(0, -7.5); x.lineTo(7.5, -1); x.fill();
    x.fillStyle = '#d94f4f'; x.fillRect(-6, -1, 12, 8); x.fillStyle = f.ink; x.fillRect(-6, -1, 12, 1); x.fillRect(-3, 1, 6, 6);
    x.fillStyle = '#7a3322'; x.fillRect(-2, 2, 4, 5); x.fillStyle = f.ink; x.fillRect(-2, 2, 4, 0.5); x.fillRect(-0.25, 2, 0.5, 5);
    x.fillStyle = '#5bb85b'; x.fillRect(-7.5, 7, 15, 0.75);
  }
  function jarArt(x, sv, now) {   // the dream jar: glass, a wooden lid, star dots that twinkle as it fills
    const f = FR(); if (JA()) { jar(x, sv, 1, 0, 0); return; }
    const n = Math.round(10 * Math.min(1, sv.jar / JR.cap)), g = Math.round(10 * Math.min(sv.jar, sv.jarGold) / JR.cap);
    x.globalAlpha = 1; x.fillStyle = '#c58b4e'; x.fillRect(-4, -7, 8, 2); x.fillStyle = '#e0a868'; x.fillRect(-4, -7, 8, 0.5);
    x.fillStyle = 'rgba(143,211,255,0.28)'; x.fillRect(-5, -5, 10, 12); x.fillStyle = '#8fd3ff'; x.fillRect(-5, -5, 0.5, 12); x.fillRect(4.5, -5, 0.5, 12); x.fillRect(-5, 6.5, 10, 0.5);
    x.fillStyle = f.ink; x.globalAlpha = 0.7; x.fillRect(-3.5, -4, 0.5, 4);
    for (let i = 0; i < n; i++) { const cx = -3 + (i % 3) * 2.5 + (i / 3 & 1) * 1, cy = 5 - Math.floor(i / 3) * 2.2;
      x.globalAlpha = 0.65 + 0.35 * Math.sin((now - t0) / 500 + i * 1.7); x.fillStyle = i < g ? f.glow : f.on; x.fillRect(cx, cy, 1, 1); }
    x.globalAlpha = 1;
  }
  function own(x, sv) {   // fallback scene: field, moons r9 (picked one lifts 2 px in a halo), big digits
    U.bg(x, 1);
    Q('moons').forEach((o, i) => {
      const last = o.m === sv.lastMins, y = o.y - (last ? 2 : 0);
      if (last) { x.fillStyle = '#161a38'; x.beginPath(); x.arc(o.x, y, o.r + 4, 0, 7); x.fill(); }
      U.moon(x, o.x, y, o.r, CUT[i] === 99 ? 99 : Math.round(CUT[i] * o.r / 7), last ? '#161a38' : '#0b0d1e');
      x.fillStyle = last ? '#3a3e68' : '#2a2e4e'; const w = String(o.m).length * 8 - 2; x.save(); x.translate(Math.round(o.x - w / 2), o.y + o.r + 4); x.scale(2, 2); U.digits(x, o.m, 0, 0); x.restore();
    });
  }
  function chrome(x, sv, now) {   // everything framed: top bar, panel tiles, moons, corners, Zz
    const g = GO(), f = FR();
    comfort(x, sv, now); mute(x, now); cal(x);
    panel(x); { const sf = selF(sv), fl = fences(); tiles().forEach(o => juice(x, 'f:' + o.id, o.x + o.w / 2, o.y + o.h / 2, now, () => ptile(x, o, o.id === sv.sel.field), o.w, o.h));
      if (fl.length > 1) fl.forEach(o => juice(x, 'n:' + o.id, o.x + o.w / 2, o.y + o.h / 2, now, () => ptile(x, o, o.id === sf), o.w, o.h)); }
    moons(x, sv, now);
    const bn = Q('barn'); juice(x, 'barn', bn.x, bn.y, now, () => { frame(x, bn.x, bn.y, sz(bn), sz(bn), {pressed: PRS}); big(x, bn, () => barnArt(x, now)); }, sz(bn));
    const j = J(); juice(x, 'jar', j.x, j.y, now, () => { frame(x, j.x, j.y, sz(j), sz(j), {pressed: PRS}); big(x, j, () => jarArt(x, sv, now)); }, sz(j));
    if (news(sv).length) { const k = 0.5 - 0.5 * Math.cos((now - t0) / 2400 * 2 * Math.PI);   // tour: a new thing in the jar
      x.globalAlpha = 0.6 * k; x.strokeStyle = f.on; x.lineWidth = 1; x.strokeRect(j.x - sz(j) / 2 - 2.5 - 2 * k, j.y - sz(j) / 2 - 2.5 - 2 * k, sz(j) + 5 + 4 * k, sz(j) + 5 + 4 * k); x.globalAlpha = 1; }
    const br = 0.5 - 0.5 * Math.cos((now - t0) / 2400 * 2 * Math.PI), m = (Q('moons').find(o => o.m === sv.lastMins) || Q('moons')[1]).m;   // Zz: a gentle pulse and glow
    juice(x, 'go', g.x, g.y, now, () => {
      x.save(); x.translate(g.x, g.y); x.scale(1 + 0.03 * br, 1 + 0.05 * br); x.translate(-g.x, -g.y);
      const zi = frame(x, g.x, g.y, g.w, g.h, {kind: 'pink', glow: 0.4 + 0.6 * br, pressed: PRS});
      moonAt(x, m, g.x - 16, g.y, 6);
      const zy = Math.round(1.5 * Math.sin((now - t0) / 800));
      x.fillStyle = f.dark; U.word(x, 'Z', g.x + 6, g.y - 4 + zy, 2); U.word(x, 'z', g.x + 14, g.y - 1 - zy, 1);
      x.fillStyle = zi; U.word(x, 'Z', g.x + 5, g.y - 5 + zy, 2); U.word(x, 'z', g.x + 13, g.y - 2 - zy, 1); x.restore(); }, g.w, g.h);
    if (!sv.nights) { const k = br;   // first-night tour: a gold ring breathes round the button
      x.globalAlpha = 0.7 * k; x.strokeStyle = f.on; rr(x, g.x - g.w / 2 - 3, g.y - g.h / 2 - 3, g.w + 6, g.h + 6, 6); x.stroke(); x.globalAlpha = 1; }
  }
  U.pick = {
    enter(now) { t0 = now; sky = 0; cf = 0; wob = 0; },
    open: () => !!sky,
    cfOpen: () => !!cf, toggles: () => TG(), lay: () => Object.assign({}, U.PICK, B.art && B.art.PICK),
    draw(x, now) {
      const sv = B.save.get();
      if (sky) { drawSky(x, sv, now); return; }
      const dk = !U.comfort().night;   // always-night: the pick scene skips the sunset too
      U.undim(() => { if (B.art && B.art.drawPick) { try { B.art.drawPick(x, sv.sel, sv.lastMins, {dusk: dk}); } catch (e) { own(x, sv); } } else own(x, sv); });   // the dim toggle is for the night only
      U.flock(x, 'pick'); chrome(x, sv, now);
      cfBox(x, now);
      U.fadeIn(x, t0, now);
    },
    tap(p, now) {
      const l = L(), m = l.mute, sv = B.save.get(), j = J();
      if (sky) { sky = 0; return; }
      if (cfTap(p, now)) return;
      const bn = Q('barn');   // the barn door always opens the farm
      if (U.farm && inF(p, bn)) { press('barn', now); later(() => { if (B.night.stage() !== 'pick') return; B.sound && B.sound.farm && B.sound.farm(true); B.night.go('farm'); }); return; }
      if (inF(p, j)) { press('jar', now); const n = news(sv); if (n.length) B.save.set({toursSeen: sv.toursSeen.concat(n)}); later(() => { sky = Date.now(); }); return; }
      if (inF(p, m)) { press('mute', now);
        const on = !(B.sound && B.sound.mute ? B.sound.mute() : sv.mute);
        B.sound && B.sound.mute ? B.sound.mute(on) : B.save.set({mute: on}); return;
      }
      const t = tiles().find(o => p.x >= o.x - 3 && p.x <= o.x + o.w + 3 && p.y >= o.y - 3 && p.y <= o.y + o.h + 3);
      if (t) { press('f:' + t.id, now); B.save.set({sel: Object.assign({}, sv.sel, {field: t.id})}); return; }
      const fl = fences(), q = fl.length > 1 && fl.find(o => p.x >= o.x - 2 && p.x <= o.x + o.w + 2 && p.y >= o.y - 3 && p.y <= o.y + o.h + 3);
      if (q) { press('n:' + q.id, now); B.save.set({sel: Object.assign({}, sv.sel, {fence: q.id})}); return; }
      const h = Q('hit') || U.PICK.hit, o = l.moons.find(o => Math.abs(o.x - p.x) <= h.w && p.y >= o.y - h.up && p.y <= o.y + h.dn);
      if (o) { press('c:' + o.m, now); B.save.set({lastMins: o.m}); popT = now; return; }
      const g = GO(); if (Math.abs(p.x - g.x) > g.w / 2 + 2 || Math.abs(p.y - g.y) > g.h / 2 + 2) return;
      press('go', now); const mins = (l.moons.find(o => o.m === sv.lastMins) || l.moons[1]).m;
      B.lock.full(); B.lock.wakeOn(); B.sound && B.sound.start && B.sound.start();
      B.save.set({lastMins: mins});
      document.body.classList.add('run');
      B.night.start({mins, ms: qt ? qt * 1000 : 0, field: B.unlocks.has('fields', sv.sel.field) ? sv.sel.field : 'meadow', fence: selF(sv), now});
    }
  };
})(window.BB);

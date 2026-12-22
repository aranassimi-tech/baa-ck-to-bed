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
    barn: {x: 18, y: 214, s: 30, k: 2}, jar: {x: 112, y: 214, s: 30, k: 2}, F: {c: '#1e2244', e: '#3a3f70', on: '#5e5880'}};
  const Q = k => (B.art && B.art.PICK && B.art.PICK[k]) || U.PICK[k], CUT = [5, 9, 12, 99];
  const L = () => ({moons: Q('moons'), tiles: Q('tiles'), mute: Q('mute'), jar: Q('jar'), comfort: Q('comfort'), cal: Q('cal'), barn: Q('barn'), fences: Q('fences')});
  const FR = () => Q('F') || U.PICK.F, sz = o => o.s || 2 * (o.r || 9), inF = (p, o) => Math.abs(p.x - o.x) <= sz(o) / 2 + 1 && Math.abs(p.y - o.y) <= sz(o) / 2 + 1;
  function frame(x, cx, cy, w, h, on, ea) {   // the shared dark rounded frame, centred; on = lilac edge; ea = edge alpha
    const f = FR(), l = Math.round(cx - w / 2), t = Math.round(cy - h / 2);
    x.globalAlpha = 1; x.fillStyle = f.c; x.beginPath(); x.roundRect ? x.roundRect(l + 0.5, t + 0.5, w - 1, h - 1, 3) : x.rect(l + 0.5, t + 0.5, w - 1, h - 1); x.fill();
    x.globalAlpha = ea == null ? 1 : ea; x.strokeStyle = on ? f.on : f.e; x.lineWidth = 1; x.stroke(); x.globalAlpha = 1;
  }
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
  const ICO = '#3a3e68';
  function ico(x, n, cx, cy, a, on, ph) {
    if (U.hasIcon(n)) { B.art.icon(n, x, cx, cy, n === 'cal' ? on : a, ph); return; }
    x.globalAlpha = n === 'cal' ? 1 : a; x.fillStyle = ICO; x.strokeStyle = ICO; x.lineWidth = 1; x.beginPath();
    if (n === 'cal') { if (on) { x.arc(cx, cy, 3, 0, 7); x.fill(); } else { x.globalAlpha = 0.6; x.arc(cx, cy, 2.5, 0, 7); x.stroke(); } }
    else if (n === 'comfort') { x.arc(cx, cy, 5, 0, 7); x.fill(); x.fillStyle = '#0b0d1e'; x.beginPath(); x.arc(cx, cy, 2, 0, 7); x.fill();
      x.fillStyle = ICO; for (let i = 0; i < 6; i++) { const t = i * Math.PI / 3; x.fillRect(Math.round(cx + 6 * Math.cos(t)) - 1, Math.round(cy + 6 * Math.sin(t)) - 1, 2, 2); } }
    else if (n === 'dim') { x.arc(cx, cy, 5, 0, 7); x.stroke(); x.beginPath(); x.arc(cx, cy, 5, Math.PI / 2, Math.PI * 1.5); x.fill(); }
    else if (n === 'night') { x.arc(cx, cy, 5, 0, 7); x.fill(); x.fillStyle = '#0b0d1e'; x.beginPath(); x.arc(cx + 3, cy - 2, 4, 0, 7); x.fill(); }
    else if (n === 'breath') { for (let i = -6; i <= 6; i++) x.fillRect(cx + i, Math.round(cy + 3 * Math.sin(i / 6 * Math.PI)), 1, 1); }
    else { const v = +n.slice(3); for (let i = 0; i < 3; i++) { x.globalAlpha = a * (i <= v ? 1 : 0.3); x.fillRect(cx - 5 + i * 4, cy + 3 - 2 * (i + 1), 2, 2 * (i + 1)); } }
    x.globalAlpha = 1;
  }
  function cal(x) { const c = CL(), n = typeof B.cal === 'function' ? B.cal().n : 0;
    for (let i = 0; i < 7; i++) ico(x, 'cal', c.x + i * c.gap, c.y, 1, i < n, i); }
  function comfort(x, sv, now) {
    const g = GR(); frame(x, g.x, g.y, sz(g), sz(g), !!cf); ico(x, 'comfort', g.x, g.y, cf ? 1 : 0.8);
    if (sv.nights && sv.toursSeen.indexOf('comfort') < 0 && !cf) { const k = 0.5 - 0.5 * Math.cos((now - t0) / 2400 * 2 * Math.PI);   // tour: the gear breathes until opened
      x.globalAlpha = 0.35 * k; x.strokeStyle = '#2e3260'; x.beginPath(); x.arc(g.x, g.y, sz(g) / 2 + 2 + 3 * k, 0, 7); x.stroke(); x.globalAlpha = 1; }
  }
  function cfBox(x, now) {   // the 4 toggles, drawn last so they sit over the panel
    if (!cf) return;
    const k = Math.min(1, (now - cf) / 500), c = U.comfort(), t = TG();
    x.globalAlpha = 0.92 * k; x.fillStyle = '#0b0d1e'; x.strokeStyle = FR().e; x.beginPath();
    const bx = t[0].x - 11, bw = t[3].x - t[0].x + 22; x.roundRect ? x.roundRect(bx + 0.5, t[0].y - 10.5, bw, 21, 4) : x.rect(bx, t[0].y - 10, bw, 21); x.fill(); x.stroke();
    const IA = (B.art && B.art.ICON_A) || {on: 0.9, off: 0.35};
    t.forEach(o => ico(x, o.k === 'vol' ? 'vol' + (c.vol == null ? 1 : c.vol) : o.k, o.x, o.y, k * (o.k === 'vol' || c[o.k] ? IA.on : IA.off)));
    x.globalAlpha = 1;
  }
  function cfTap(p, now) {   // true when the tap belonged to the comfort gear or its drill-down
    const g = GR(), sv = B.save.get();
    if (inF(p, g)) { cf = cf ? 0 : now; if (cf && sv.toursSeen.indexOf('comfort') < 0) B.save.set({toursSeen: sv.toursSeen.concat('comfort')}); return true; }
    if (!cf) return false;
    const o = TG().find(o => Math.abs(p.x - o.x) < 11 && Math.abs(p.y - o.y) < 11), c = U.comfort();
    if (!o) { cf = 0; return true; }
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
      x.globalAlpha = 1; edge(x, o, sel); return; } catch (e) { x.restore(); } }
    if (o.kind === 'fields') { tile(x, o, sel); return; }
    x.globalAlpha = 1; x.fillStyle = '#0b0d1e'; x.fillRect(o.x, o.y, o.w, o.h); x.fillStyle = '#141834'; x.fillRect(o.x, o.y + o.h - 5, o.w, 5);
    let ok = false; if (B.art && B.art.fence && B.PAL) { x.save(); try { x.beginPath(); x.rect(o.x, o.y, o.w, o.h); x.clip(); B.art.fence(x, o.id, o.x + o.w / 2, o.y + o.h - 4, B.PAL.meadow); ok = true; } catch (e) {} x.restore(); }
    if (!ok) { x.fillStyle = '#2a2e48'; for (let i = 3; i < o.w; i += 4) x.fillRect(o.x + i, o.y + o.h - 10, 1, 6); x.fillRect(o.x + 2, o.y + o.h - 8, o.w - 4, 1); }
    edge(x, o, sel);
  }
  function edge(x, o, sel) { x.globalAlpha = 1; x.lineWidth = 1; x.strokeStyle = sel ? FR().on : '#191c34'; x.strokeRect(o.x - 0.5, o.y - 0.5, o.w + 1, o.h + 1);
    if (sel) x.strokeRect(o.x - 1.5, o.y - 1.5, o.w + 3, o.h + 3); }
  function tile(x, o, on) {
    x.fillStyle = '#0b0d1e'; x.fillRect(o.x, o.y, o.w, o.h);
    x.fillStyle = '#141834'; x.fillRect(o.x, o.y + o.h - 8, o.w, 8);
    x.fillStyle = '#2a2e48'; for (let i = 4; i < o.w; i += 5) x.fillRect(o.x + i, o.y + o.h - 13, 1, 6);
    x.fillRect(o.x + 2, o.y + o.h - 11, o.w - 4, 1);
    x.fillStyle = '#3a3e58'; x.fillRect(o.x + o.w / 2 - 3, o.y + o.h - 10, 6, 3);
    edge(x, o, on);
  }
  function mute(x) {
    const m = Q('mute'), on = B.sound && B.sound.mute ? B.sound.mute() : B.save.get().mute;
    frame(x, m.x, m.y, sz(m), sz(m)); if (U.hasIcon('mute')) { ico(x, on ? 'mute' : 'sound', m.x, m.y, 0.9); return; }
    x.fillStyle = '#3a3e68'; x.fillRect(m.x - 5, m.y - 1, 2, 3);
    for (let i = 0; i < 3; i++) x.fillRect(m.x - 3 + i, m.y - 1 - i, 1, 3 + 2 * i);
    if (on) for (let i = 0; i < 4; i++) { x.fillRect(m.x + 2 + i, m.y - 2 + i, 1, 1); x.fillRect(m.x + 5 - i, m.y - 2 + i, 1, 1); }
    else { x.fillRect(m.x + 2, m.y, 1, 1); x.fillRect(m.x + 4, m.y - 2, 1, 5); }
  }
  function panel(x) {   // "your bed": one frame around the field row and (once bought) the fence row
    const t = tiles(), fl = fences(), r = t.concat(fl.length > 1 ? fl : []), d = Q('pad') || 5; if (!r.length) return;
    const l = Math.min(...r.map(o => o.x)) - d, rt = Math.max(...r.map(o => o.x + o.w)) + d, tp = Math.min(...r.map(o => o.y)) - d, bt = Math.max(...r.map(o => o.y + o.h)) + d;
    frame(x, (l + rt) / 2, (tp + bt) / 2, rt - l, bt - tp);
  }
  function moonAt(x, m, cx, cy, r) { const i = Q('moons').findIndex(o => o.m === m);
    if (U.hasIcon('moon' + m)) B.art.icon('moon' + m, x, cx, cy); else U.moon(x, cx, cy, r, CUT[i < 0 ? 1 : i], FR().c); }
  function own(x, sv) {   // fallback scene: field, moons r9 (picked one lifts 2 px in a halo), big digits
    U.bg(x, 1);
    Q('moons').forEach((o, i) => {
      const last = o.m === sv.lastMins, y = o.y - (last ? 2 : 0);
      if (last) { x.fillStyle = '#161a38'; x.beginPath(); x.arc(o.x, y, o.r + 4, 0, 7); x.fill(); }
      U.moon(x, o.x, y, o.r, CUT[i] === 99 ? 99 : Math.round(CUT[i] * o.r / 7), last ? '#161a38' : '#0b0d1e');
      x.fillStyle = last ? '#3a3e68' : '#2a2e4e'; const w = String(o.m).length * 8 - 2; x.save(); x.translate(Math.round(o.x - w / 2), o.y + o.r + 4); x.scale(2, 2); U.digits(x, o.m, 0, 0); x.restore();
    });
  }
  function chrome(x, sv, now) {   // everything framed: top bar, panel tiles, corners, Zz
    const g = GO(), k2 = Math.max(0, 1 - (now - popT) / 500);
    Q('moons').forEach(o => { if (o.m !== sv.lastMins) return;   // picked moon: a dim ring that pops once when chosen
      x.globalAlpha = 0.55 + 0.35 * k2; x.strokeStyle = FR().e; x.lineWidth = 1; x.beginPath(); x.arc(o.x, o.y, o.r + 5 + 3 * k2, 0, 7); x.stroke(); x.globalAlpha = 1; });
    comfort(x, sv, now); mute(x); cal(x);
    panel(x); { const sf = selF(sv), fl = fences(); tiles().forEach(o => ptile(x, o, o.id === sv.sel.field)); if (fl.length > 1) fl.forEach(o => ptile(x, o, o.id === sf)); }
    const bn = Q('barn'); frame(x, bn.x, bn.y, sz(bn), sz(bn));
    big(x, bn, () => { U.barn && U.barn(x, {x: 0, y: 0, r: 8}, false, now, wob); x.globalAlpha = 0.9; x.fillStyle = '#4a3a22'; x.beginPath(); x.arc(5.5, -7, 2, 0, 7); x.fill(); x.globalAlpha = 1; });   // the day side: a dim sun on the roof
    const j = J(); frame(x, j.x, j.y, sz(j), sz(j)); big(x, j, () => jar(x, sv, 1, 0, 0));
    if (news(sv).length) { const k = 0.5 - 0.5 * Math.cos((now - t0) / 2400 * 2 * Math.PI);   // tour: a new thing in the jar
      x.globalAlpha = 0.35 * k; x.strokeStyle = '#2e3260'; x.lineWidth = 1; x.strokeRect(j.x - sz(j) / 2 - 2.5 - 2 * k, j.y - sz(j) / 2 - 2.5 - 2 * k, sz(j) + 5 + 4 * k, sz(j) + 5 + 4 * k); x.globalAlpha = 1; }
    const br = 0.7 + 0.3 * (0.5 - 0.5 * Math.cos((now - t0) / 4800 * 2 * Math.PI)), m = (Q('moons').find(o => o.m === sv.lastMins) || Q('moons')[1]).m;   // Zz: slow breathing edge
    frame(x, g.x, g.y, g.w, g.h, true, br); moonAt(x, m, g.x - 16, g.y, 7);
    x.fillStyle = '#4a4e70'; U.word(x, 'Z', g.x + 5, g.y - 5, 2); U.word(x, 'z', g.x + 13, g.y - 1, 1);
    if (!sv.nights) { const k = 0.5 - 0.5 * Math.cos((now - t0) / 2400 * 2 * Math.PI);   // first-night tour: the button breathes
      x.globalAlpha = 0.4 * k; x.strokeStyle = '#2e3260'; x.beginPath(); x.roundRect ? x.roundRect(g.x - g.w / 2 - 3, g.y - g.h / 2 - 3, g.w + 6, g.h + 6, 5) : x.rect(g.x - g.w / 2 - 3, g.y - g.h / 2 - 3, g.w + 6, g.h + 6); x.stroke(); x.globalAlpha = 1; }
  }
  let lc = null;
  U.pick = {
    enter(now) { t0 = now; sky = 0; cf = 0; wob = 0; },
    open: () => !!sky,
    cfOpen: () => !!cf, toggles: () => TG(), lay: () => Object.assign({}, U.PICK, B.art && B.art.PICK),
    draw(x, now) {
      const sv = B.save.get();
      if (sky) { drawSky(x, sv, now); return; }
      const dk = !U.comfort().night;   // always-night: the pick scene skips the sunset too
      let ad = 0; if (B.art && B.art.drawPick) { try { B.art.drawPick(x, sv.sel, sv.lastMins, {dusk: dk}); ad = U.art13(); } catch (e) { own(x, sv); } } else own(x, sv);
      const dm = U.dimK();
      if (ad) U.flock(x, 'pick', dm); else U.flock(x, 'pick');
      if (dm < 1) { lc = lc || document.createElement('canvas'); lc.width = B.W; lc.height = B.H; const g = lc.getContext('2d');   // the chrome dims with the scene
        chrome(g, sv, now); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 1 - dm; g.fillStyle = '#000'; g.fillRect(0, 0, B.W, B.H);
        if (!ad) U.dimmer(x, dm); x.globalAlpha = 1; x.drawImage(lc, 0, 0); }
      else chrome(x, sv, now);
      cfBox(x, now);
      U.fadeIn(x, t0, now);
    },
    tap(p, now) {
      const l = L(), m = l.mute, sv = B.save.get(), j = J();
      if (sky) { sky = 0; return; }
      if (cfTap(p, now)) return;
      const bn = Q('barn');   // the barn door always opens the farm
      if (U.farm && inF(p, bn)) { B.sound && B.sound.farm && B.sound.farm(true); B.night.go('farm'); return; }
      if (inF(p, j)) { const n = news(sv); if (n.length) B.save.set({toursSeen: sv.toursSeen.concat(n)}); sky = now; return; }
      if (inF(p, m)) {
        const on = !(B.sound && B.sound.mute ? B.sound.mute() : sv.mute);
        B.sound && B.sound.mute ? B.sound.mute(on) : B.save.set({mute: on}); return;
      }
      const t = tiles().find(o => p.x >= o.x - 3 && p.x <= o.x + o.w + 3 && p.y >= o.y - 3 && p.y <= o.y + o.h + 3);
      if (t) { B.save.set({sel: Object.assign({}, sv.sel, {field: t.id})}); return; }
      const fl = fences(), q = fl.length > 1 && fl.find(o => p.x >= o.x - 2 && p.x <= o.x + o.w + 2 && p.y >= o.y - 3 && p.y <= o.y + o.h + 3);
      if (q) { B.save.set({sel: Object.assign({}, sv.sel, {fence: q.id})}); return; }
      const h = Q('hit') || U.PICK.hit, o = l.moons.find(o => Math.abs(o.x - p.x) <= h.w && p.y >= o.y - h.up && p.y <= o.y + h.dn);
      if (o) { B.save.set({lastMins: o.m}); popT = now; return; }
      const g = GO(); if (Math.abs(p.x - g.x) > g.w / 2 + 2 || Math.abs(p.y - g.y) > g.h / 2 + 2) return;
      const mins = (l.moons.find(o => o.m === sv.lastMins) || l.moons[1]).m;
      B.lock.full(); B.lock.wakeOn(); B.sound && B.sound.start && B.sound.start();
      B.save.set({lastMins: mins});
      document.body.classList.add('run');
      B.night.start({mins, ms: qt ? qt * 1000 : 0, field: B.unlocks.has('fields', sv.sel.field) ? sv.sel.field : 'meadow', fence: selF(sv), now});
    }
  };
})(window.BB);

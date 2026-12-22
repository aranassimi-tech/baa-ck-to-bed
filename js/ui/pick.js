// Baa-ck to Bed: ui/pick.js, scene row + four moons + mute icon (spec 1.2, 7). Programmer B.
// Layout B.ui.PICK (art may override with BB.art.PICK, same shape): moons [{m, x, y, r}], tiles {y, w, h, gap}, mute {x, y, r}.
// Tapping a moon starts the night (fullscreen + Wake Lock + sound need this gesture). Only unlocked fields show (section 7).
// jar {x, y, r}: the dream jar (8.2.1), its fill from save.jar; tap -> the drill-down sky of the constellations found, tap closes.
//   Art hooks, used when present: BB.art.jar(ctx, x, y, fill, gold, a) centred, BB.art.drawSky(ctx, stars) with stars [{x, y, c}].
//   Tour: the jar pulses while it holds stars or a constellation not yet looked at ('jar', 'c:<id>' in save.toursSeen).
(function (B) {
  const T = B.TUNE, U = B.ui;
  U.PICK = {moons: T.mins.map((m, i) => ({m, x: 20 + i * 30, y: 150, r: 7})), tiles: {y: 84, w: 36, h: 26, gap: 6}, mute: {x: 118, y: 14, r: 10},
    jar: {x: 112, y: 195, r: 14}, comfort: {x: 12, y: 14, r: 10}, cal: {x: 38, y: 14, gap: 9}, barn: {x: 34, y: 14, r: 10}, fences: {y: 116, w: 20, h: 18, gap: 4}};
  const L = () => (B.art && B.art.PICK) || U.PICK, CUT = [5, 9, 12, 99];
  let t0 = 0, qt = 0, popT = 0, sky = 0, cf = 0, wob = 0;   // wob: the shut barn's wobble start   // sky / cf: drill-down (constellations / comfort) open since (ms), 0 = closed
  const J = () => L().jar || U.PICK.jar, JR = T.play.jar;
  const news = sv => sv.consts.map(c => 'c:' + c).concat(sv.jar > 0 || sv.consts.length ? ['jar'] : []).filter(k => sv.toursSeen.indexOf(k) < 0);
  function jar(x, sv, a) {
    const j = J(), f = sv.jar / JR.cap, g = Math.min(sv.jar, sv.jarGold) / JR.cap;
    if (B.art && B.art.jar) { try { B.art.jar(x, j.x, j.y, f, g, a); return; } catch (e) {} }
    const l = j.x - 4, t = j.y - 5, ih = 8, fh = Math.round(ih * f), gh = Math.round(ih * g);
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
    const g = GR(); ico(x, 'comfort', g.x, g.y, cf ? 1 : 0.8);
    if (sv.nights && sv.toursSeen.indexOf('comfort') < 0 && !cf) { const k = 0.5 - 0.5 * Math.cos((now - t0) / 2400 * 2 * Math.PI);   // tour: the gear breathes until opened
      x.globalAlpha = 0.35 * k; x.strokeStyle = '#2e3260'; x.beginPath(); x.arc(g.x, g.y, 8 + 3 * k, 0, 7); x.stroke(); x.globalAlpha = 1; }
    if (!cf) return;
    const k = Math.min(1, (now - cf) / 500), c = U.comfort(), t = TG();
    x.globalAlpha = 0.92 * k; x.fillStyle = '#0b0d1e'; x.strokeStyle = '#1c2040'; x.beginPath();
    const bx = t[0].x - 10, bw = t[3].x - t[0].x + 20; x.roundRect ? x.roundRect(bx, t[0].y - 10, bw, 20, 6) : x.rect(bx, t[0].y - 10, bw, 20); x.fill(); x.stroke();
    const IA = (B.art && B.art.ICON_A) || {on: 0.9, off: 0.35};
    t.forEach(o => ico(x, o.k === 'vol' ? 'vol' + (c.vol == null ? 1 : c.vol) : o.k, o.x, o.y, k * (o.k === 'vol' || c[o.k] ? IA.on : IA.off)));
    x.globalAlpha = 1;
  }
  function cfTap(p, now) {   // true when the tap belonged to the comfort gear or its drill-down
    const g = GR(), sv = B.save.get();
    if (Math.hypot(p.x - g.x, p.y - g.y) < g.r) { cf = cf ? 0 : now; if (cf && sv.toursSeen.indexOf('comfort') < 0) B.save.set({toursSeen: sv.toursSeen.concat('comfort')}); return true; }
    if (!cf) return false;
    const o = TG().find(o => Math.abs(p.x - o.x) < 11 && Math.abs(p.y - o.y) < 11), c = U.comfort();
    if (!o) { cf = 0; return true; }
    U.setComfort(o.k === 'vol' ? {vol: ((c.vol == null ? 1 : c.vol) + 1) % 3} : {[o.k]: !c[o.k]}); return true;
  }
  const GO = {x: 65, y: 194, w: 40, h: 15};   // the sleep button under the moons: tap a moon to pick, tap this to start
  U.qt = v => { qt = v; };
  const row = (kind, t) => { const f = B.unlocks.list(kind), w = f.length * t.w + (f.length - 1) * t.gap;
    return f.map((id, i) => ({kind, id, x: (B.W - w) / 2 + i * (t.w + t.gap), y: t.y, w: t.w, h: t.h})); };
  const tiles = () => row('fields', L().tiles), fences = () => row('fences', L().fences || U.PICK.fences);   // fences: a 2nd row once one is bought
  const selF = sv => B.unlocks.has('fences', sv.sel.fence) ? sv.sel.fence : 'picket';
  function ptile(x, o, sel) {   // art hook BB.art.pickTile(ctx, kind, id, x, y, sel), else a dim tile (fences: the art fence, clipped)
    const f = B.art && B.art.pickTile, T0 = (B.art && B.art.PICK && B.art.PICK.tiles) || o;   // art tiles are PICK.tiles sized: centred and clipped into o
    if (typeof f === 'function') { x.save(); try { x.beginPath(); x.rect(o.x, o.y, o.w, o.h); x.clip(); f(x, o.kind.slice(0, -1), o.id, o.x + Math.round((o.w - T0.w) / 2), o.y + o.h - T0.h, sel); x.restore();
      x.globalAlpha = 1; x.strokeStyle = sel ? '#2e3256' : '#191c34'; x.lineWidth = 1; x.strokeRect(o.x - 0.5, o.y - 0.5, o.w + 1, o.h + 1); return; } catch (e) { x.restore(); } }
    if (o.kind === 'fields') { tile(x, o, sel); return; }
    x.globalAlpha = 1; x.fillStyle = '#0b0d1e'; x.fillRect(o.x, o.y, o.w, o.h); x.fillStyle = '#141834'; x.fillRect(o.x, o.y + o.h - 5, o.w, 5);
    let ok = false; if (B.art && B.art.fence && B.PAL) { x.save(); try { x.beginPath(); x.rect(o.x, o.y, o.w, o.h); x.clip(); B.art.fence(x, o.id, o.x + o.w / 2, o.y + o.h - 4, B.PAL.meadow); ok = true; } catch (e) {} x.restore(); }
    if (!ok) { x.fillStyle = '#2a2e48'; for (let i = 3; i < o.w; i += 4) x.fillRect(o.x + i, o.y + o.h - 10, 1, 6); x.fillRect(o.x + 2, o.y + o.h - 8, o.w - 4, 1); }
    x.globalAlpha = 1; x.strokeStyle = sel ? '#2e3256' : '#191c34'; x.lineWidth = 1; x.strokeRect(o.x - 0.5, o.y - 0.5, o.w + 1, o.h + 1);
  }
  function tile(x, o, on) {
    x.fillStyle = '#0b0d1e'; x.fillRect(o.x, o.y, o.w, o.h);
    x.fillStyle = '#141834'; x.fillRect(o.x, o.y + o.h - 8, o.w, 8);
    x.fillStyle = '#2a2e48'; for (let i = 4; i < o.w; i += 5) x.fillRect(o.x + i, o.y + o.h - 13, 1, 6);
    x.fillRect(o.x + 2, o.y + o.h - 11, o.w - 4, 1);
    x.fillStyle = '#3a3e58'; x.fillRect(o.x + o.w / 2 - 3, o.y + o.h - 10, 6, 3);
    x.strokeStyle = on ? '#2e3256' : '#191c34'; x.lineWidth = 1; x.strokeRect(o.x - 0.5, o.y - 0.5, o.w + 1, o.h + 1);
  }
  function mute(x) {
    const m = L().mute, on = B.sound && B.sound.mute ? B.sound.mute() : B.save.get().mute;
    x.fillStyle = '#2a2e4e'; x.fillRect(m.x - 5, m.y - 1, 2, 3);
    for (let i = 0; i < 3; i++) x.fillRect(m.x - 3 + i, m.y - 1 - i, 1, 3 + 2 * i);
    if (on) for (let i = 0; i < 4; i++) { x.fillRect(m.x + 2 + i, m.y - 2 + i, 1, 1); x.fillRect(m.x + 5 - i, m.y - 2 + i, 1, 1); }
    else { x.fillRect(m.x + 2, m.y, 1, 1); x.fillRect(m.x + 4, m.y - 2, 1, 5); }
  }
  function own(x, sv) {
    U.bg(x, 1); tiles().forEach(o => tile(x, o, o.id === sv.sel.field));
    L().moons.forEach((o, i) => {
      const last = o.m === sv.lastMins, back = last ? '#161a38' : '#0b0d1e';
      if (last) { x.fillStyle = '#161a38'; x.beginPath(); x.arc(o.x, o.y, o.r + 4, 0, 7); x.fill(); }
      U.moon(x, o.x, o.y, o.r, CUT[i], back);
      if (CUT[i] === 99) { x.fillStyle = '#2a2e58'; x.beginPath(); x.moveTo(o.x - 6, o.y - 4); x.lineTo(o.x + 6, o.y - 4); x.lineTo(o.x + 7, o.y - 12); x.fill();
        x.fillStyle = '#3a3e68'; x.fillRect(o.x + 7, o.y - 13, 2, 2); }
      x.fillStyle = '#2a2e4e'; U.digits(x, o.m, o.x - String(o.m).length * 2 + 1, o.y + 12);
    });
  }
  U.pick = {
    enter(now) { t0 = now; sky = 0; cf = 0; wob = 0; },
    open: () => !!sky,
    cfOpen: () => !!cf, toggles: () => TG(),
    draw(x, now) {
      const sv = B.save.get();
      if (sky) { drawSky(x, sv, now); return; }
      const dk = !U.comfort().night;   // always-night: the pick scene skips the sunset too
      let ad = 0; if (B.art && B.art.drawPick) { try { B.art.drawPick(x, sv.sel, sv.lastMins, {dusk: dk}); ad = U.art13(); } catch (e) { own(x, sv); } } else own(x, sv);
      { const fl = fences(), sf = selF(sv); if (fl.length > 1) fl.forEach(o => ptile(x, o, o.id === sf)); }
      if (ad) U.flock(x, 'pick', U.dimK()); else { U.flock(x, 'pick'); U.dimmer(x, U.dimK()); }   // v1.3 art dims its own scene
      mute(x); cal(x);
      const bn = L().barn || U.PICK.barn; U.barn && U.barn(x, bn, !!(B.farm && B.farm.shut(now)), now, wob);   // v2 farm door (10.2)
      const g = GO, k2 = Math.max(0, 1 - (now - popT) / 500);
      L().moons.forEach(o => { if (o.m !== sv.lastMins) return;   // picked moon: a dim ring that pops once when chosen
        x.globalAlpha = 0.55 + 0.35 * k2; x.strokeStyle = '#3a3e70'; x.lineWidth = 1; x.beginPath(); x.arc(o.x, o.y, o.r + 5 + 3 * k2, 0, 7); x.stroke(); x.globalAlpha = 1; });
      x.fillStyle = '#141838'; x.beginPath(); x.roundRect ? x.roundRect(g.x - g.w / 2, g.y - g.h / 2, g.w, g.h, 7) : x.rect(g.x - g.w / 2, g.y - g.h / 2, g.w, g.h); x.fill();
      x.strokeStyle = '#2e3260'; x.lineWidth = 1; x.stroke();
      if (B.art && B.art.text) B.art.text(x, 'Zz', g.x + 5, g.y, {a: 0.8, col: '#4a4e70'});
      x.fillStyle = '#3a3e68'; x.beginPath(); x.arc(g.x - 8, g.y, 4, 0, 7); x.fill(); x.fillStyle = '#141838'; x.beginPath(); x.arc(g.x - 6, g.y - 1.5, 3.5, 0, 7); x.fill();
      if (!sv.nights) { const k = 0.5 - 0.5 * Math.cos((now - t0) / 2400 * 2 * Math.PI);   // first-night tour: the button breathes
        x.globalAlpha = 0.4 * k; x.strokeStyle = '#2e3260'; x.beginPath(); x.roundRect ? x.roundRect(g.x - g.w / 2 - 3, g.y - g.h / 2 - 3, g.w + 6, g.h + 6, 9) : x.rect(g.x - g.w / 2 - 3, g.y - g.h / 2 - 3, g.w + 6, g.h + 6); x.stroke(); x.globalAlpha = 1; }
      jar(x, sv, 1);
      if (news(sv).length) { const j = J(), k = 0.5 - 0.5 * Math.cos((now - t0) / 2400 * 2 * Math.PI);   // tour: a new thing in the jar
        x.globalAlpha = 0.35 * k; x.strokeStyle = '#2e3260'; x.beginPath(); x.arc(j.x, j.y, 8 + 3 * k, 0, 7); x.stroke(); x.globalAlpha = 1; }
      comfort(x, sv, now);
      U.fadeIn(x, t0, now);
    },
    tap(p, now) {
      const l = L(), m = l.mute, sv = B.save.get(), j = J();
      if (sky) { sky = 0; return; }
      if (cfTap(p, now)) return;
      const bn = l.barn || U.PICK.barn;   // v2: the barn door opens the farm, unless shut after a night (10.6): then it only wobbles
      if (U.farm && Math.hypot(p.x - bn.x, p.y - bn.y) < bn.r) { if (B.farm.shut(now)) wob = now;
        else { B.sound && B.sound.farm && B.sound.farm(true); B.night.go('farm'); } return; }
      if (Math.hypot(p.x - j.x, p.y - j.y) < j.r) { const n = news(sv); if (n.length) B.save.set({toursSeen: sv.toursSeen.concat(n)}); sky = now; return; }
      if (Math.hypot(p.x - m.x, p.y - m.y) < m.r) {
        const on = !(B.sound && B.sound.mute ? B.sound.mute() : sv.mute);
        B.sound && B.sound.mute ? B.sound.mute(on) : B.save.set({mute: on}); return;
      }
      const t = tiles().find(o => p.x >= o.x - 3 && p.x <= o.x + o.w + 3 && p.y >= o.y - 3 && p.y <= o.y + o.h + 3);
      if (t) { B.save.set({sel: Object.assign({}, sv.sel, {field: t.id})}); return; }
      const fl = fences(), q = fl.length > 1 && fl.find(o => p.x >= o.x - 2 && p.x <= o.x + o.w + 2 && p.y >= o.y - 3 && p.y <= o.y + o.h + 3);
      if (q) { B.save.set({sel: Object.assign({}, sv.sel, {fence: q.id})}); return; }
      const o = l.moons.find(o => Math.abs(o.x - p.x) < 15 && Math.abs(o.y + 4 - p.y) < 20);
      if (o) { B.save.set({lastMins: o.m}); popT = now; return; }
      const g = GO; if (Math.abs(p.x - g.x) > g.w / 2 + 6 || Math.abs(p.y - g.y) > g.h / 2 + 6) return;
      const mins = (l.moons.find(o => o.m === sv.lastMins) || l.moons[1]).m;
      B.lock.full(); B.lock.wakeOn(); B.sound && B.sound.start && B.sound.start();
      B.save.set({lastMins: mins});
      document.body.classList.add('run');
      B.night.start({mins, ms: qt ? qt * 1000 : 0, field: B.unlocks.has('fields', sv.sel.field) ? sv.sel.field : 'meadow', fence: selF(sv), now});
    }
  };
})(window.BB);

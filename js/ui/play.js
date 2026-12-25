// Baa-ck to Bed: ui/play.js, the night (spec 1.3-1.6; Sleep v2, docs/sleep-v2.md). Programmer B.
// draw() ticks BB.night and paints the view with BB.art.draw (dim fallback until art lands); returns the view so main.js
// can stop the loop on black. view.drift 0..1 (smooth over the first 60% of the night): art fades the colourful sunset to dark by it. The whole field is one tap zone -> BB.night.tap (it routes dream star, golden sheep, field).
// Tours (8.2): the first time each special kind appears (dream, gold, capless, stubborn: once it sits), one slow dim pulse follows it; the kind goes into save.toursSeen.
// Until art.js sets BB.art.v11 (it draws view.dream, jar, sun and sheep.kind/ring), a plain fallback draws dream stars and the jar.
(function (B) {
  const U = B.ui, JR = B.TUNE.play.jar, DRIFT = 0.6;   // view.drift reaches 1 at DRIFT of the night
  // back (the Director, 22 Dec 2026): a calm moonBack top-left; a tap shows "Hold to go back" and a ring; holding BK.ms leaves the night:
  // B.night.quit() (nothing counted), out of fullscreen, Wake Lock off, sound off. Alpha fades with drift, never under BK.a1.
  const BK = {x: 11, y: 12, r: 8, hit: 11, ms: 800, a0: 0.55, a1: 0.22};
  let bh = null, hint = 0;   // bh: the hold {t, id}; hint: when the words were last shown
  function back(u, v, now) {
    const c = u.ctx, d = Math.max(0, Math.min(1, v.drift || 0)), a = Math.max(BK.a1, BK.a0 * (1 - 0.6 * d)) * (1 - (v.fade || 0) * 0.5), k = bh ? Math.min(1, (now - bh.t) / BK.ms) : 0;
    c.save(); c.globalAlpha = a; u.circle(BK.x, BK.y, BK.r, 'rgba(42,37,71,.75)', ['#514a7a', 0.6]); u.icon('moonBack', BK.x, BK.y, 11); c.restore();
    if (k > 0) { c.save(); c.globalAlpha = Math.max(a, 0.5); c.beginPath(); c.arc(BK.x, BK.y, BK.r + 1.6, -Math.PI / 2, -Math.PI / 2 + k * 2 * Math.PI);
      c.strokeStyle = '#d8cfee'; c.lineWidth = 1; c.lineCap = 'round'; c.stroke(); c.restore(); }
    const h = hint ? now - hint : 1e9; if (h < 2500 || bh) { const ha = bh ? 1 : Math.min(1, h / 200, (2500 - h) / 500);
      U.say(u, U.T('night.back', 'Hold to go back'), BK.x + BK.r + 3, BK.y, {style: 'night', color: '#d8cfee', size: 5, align: 'left', a: Math.max(a, 0.55) * ha, max: 90}); }
  }
  function quit() { if (!B.night.quit()) return; document.body.classList.remove('run'); B.lock && (B.lock.unfull && B.lock.unfull(), B.lock.wakeOff && B.lock.wakeOff()); B.sound && B.sound.stop && B.sound.stop(); }
  let t0 = 0, tour = 0, sp = null;   // sp = {kind, t}: the tour pulse on a new special
  // Build 23, Puff Breathes With You (docs/breath-v3.md version C). Every value comes from the view (night.js owns the curves): view.veil
  // is the sleep veil over the scene (5.1; the frame never brightens; it dims a touch more as Puff fills), view.guide the breath. Puff
  // lies big on a small cloud mid-sky with a soft glow in the breath's colour; while he hands over to the night he sinks to his sleeping
  // spot and melts under the veil (lift). The pillow near the bottom is the pad: a touch anywhere on its band (y > hitY, not Back or Skip)
  // is BB.night.press at once, the lift lets go; it sinks and glows while pressed, its thumb mark mirrors Puff's in-breath. ui2: Skip
  // and the soft words of the first two breaths (view.guide.word).
  const PT = B.TUNE.puff, PW = PT.pillow, IN = '#d8cfee', NAVY = '#2a2547', TAU = Math.PI * 2;
  const SK = {x: 114, y: 12, w: 26, h: 12, hx: 15, hy: 9};   // Skip: drawn 26 x 12, hit 30 x 18 (>= 51 px)
  let pid = false, ga = 0, drT = 0, lw = {s: null, t: 0};   // lw: the last soft word drawn (tests)   // pid: the guide touch's pointer id (false = none); ga: Puff's brightness last drawn; drT: when drift began
  const muted = () => !!B.save.get().mute;
  const vib = q => { try { if (!muted() && typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(q); } catch (e) {} };
  B.on('puff', e => { const s = e && e.state, I = e.I == null ? 1 : e.I, S = B.sound;   // sound and buzz per phase; never a catch-up (night.js emits the current phase only)
    if (S && S.puff) { const o = {I, at: e.at || 0, inMs: e.inMs, mark: e.mark || null};   // play.js is the one caller of B.sound.puff (tok as an in starts, bell as an out starts)
      if (s === 'in' || s === 'hold' || s === 'out') S.puff(s, e.ms, 1, o); else if (s === 'settle' || s === 'rest') S.puff('rest', e.ms, 0.4, o); else if (s === 'drift') S.puff('drift', e.ms, 0.4, o); else S.puff(s, e.ms, 0, o); }
    if (I > PT.buzzI && !(e.at > 300)) { if (e.mark === 'bell') vib(PT.buzzOut); else if (e.mark === 'tok') vib(PT.buzzIn); } });
  const PO = {a: 1, ring: 0, glow: 0, held: 0, f: 0, thumb: 0, p: 0.6, I: 1};
  const CL = [[-0.36, 0.1, 0.3], [-0.14, -0.22, 0.42], [0.14, -0.1, 0.38], [0.36, 0.12, 0.27], [0, 0.18, 0.4]];
  function cloud(x, cx, cy, w, h, a) {   // a soft cartoon cloud: one fill of overlapping puffs (even alpha), a small light on top
    if (!(a > 0.004)) return; x.save(); x.globalAlpha = a; x.fillStyle = '#efe0d2'; x.beginPath();
    CL.forEach(q => { const r = q[2] * h * 1.15; x.moveTo(cx + q[0] * w + r * 1.25, cy + q[1] * h); x.ellipse(cx + q[0] * w, cy + q[1] * h, r * 1.25, r, 0, 0, TAU); });
    x.fill(); x.globalAlpha = a * 0.45; x.fillStyle = '#fff6e6'; x.beginPath(); x.ellipse(cx - w * 0.12, cy - h * 0.42, w * 0.16, h * 0.12, 0, 0, TAU); x.fill(); x.restore(); }
  function pillow(x, P, k) {             // the breath pad: navy, a lilac edge and seam, the thumb mark; sinks 1 and glows while pressed
    const a = P.a * k; if (!(a > 0.004)) return; const hd = Math.max(0, Math.min(1, P.held || 0)), wm = Math.max(0, Math.min(1, P.warm || 0)), y = PW.y - PW.h / 2 + hd, mx = B.mix;
    x.save();
    if (hd > 0.01 && B.art && B.art.glow) B.art.glow(x, PW.x, y + PW.h / 2, PW.w * 0.62, mx('#9d8fd0', '#e8c8b0', wm), 0.35 * hd * a / PW.a);
    x.globalAlpha = a; x.beginPath(); x.roundRect(PW.x - PW.w / 2, y, PW.w, PW.h, PW.r); x.fillStyle = mx(NAVY, mx('#322c55', '#3a2f4f', wm), hd); x.fill();
    x.globalAlpha = a * 0.7; x.lineWidth = 0.7; x.strokeStyle = mx('#8a86b8', mx('#b9a3e3', '#e8c8b0', wm), hd); x.stroke();
    x.globalAlpha = a * 0.35; x.beginPath(); x.moveTo(PW.x - PW.w / 2 + 9, y + 3); x.lineTo(PW.x + PW.w / 2 - 9, y + 3); x.lineWidth = 0.8; x.strokeStyle = '#8a86b8'; x.stroke();
    const th = (P.thumb || 0) * k; if (th > 0.004) { const cy = y + PW.h / 2; x.globalAlpha = th; x.beginPath(); x.ellipse(PW.x, cy + 0.5, 4.2, 5.4, -0.12, 0, TAU); x.fillStyle = IN; x.fill();
      x.globalAlpha = Math.min(1, th * 1.2); x.lineWidth = 0.35; x.strokeStyle = '#6a5f9a';
      for (let i = 0; i < 4; i++) { const r = 0.8 + i * 0.75; x.beginPath(); x.ellipse(PW.x, cy + 0.9, r * 0.75, r, -0.12, Math.PI * (0.95 + i * 0.04), Math.PI * (2.25 - i * 0.05)); x.stroke(); } }
    x.restore(); }
  const stOf = G => G.sub === 'in' || G.sub === 'hold' || G.sub === 'out' ? (G.ph === 'settle' || G.ph === 'drift' ? 'drift' : G.sub) : G.ph === 'settle' || G.ph === 'drift' ? 'drift' : 'rest';
  function under(x, v, now) {           // the #c part under the veil: Puff as part of the scene while he melts into it
    pp = Math.max(0.55, v.drift || 0); const G = v.guide, dm = (v.dimmer || 1) * (1 - (v.fade || 0)), k = (G.a == null ? 1 : G.a) * dm, lf = G.lift == null ? 1 : G.lift, fa = G.fa == null ? 1 : G.fa;
    if (!(B.art && B.art.puff)) return; const z = G.zz;
    if (z && z.a > 0.003 && dm > 0.003) { ZZ.x = z.x; ZZ.y = z.y; ZZ.s = z.s; ZZ.f = 0; ZZ.u = 0; ZZ.warm = 0; ZZ.I = G.I; pz(x, ZZ, dm, 'drift', now, z.a); }   // Puff asleep, in the scene
    if (lf > 0.999 || !(k > 0.003) || !(fa > 0.003)) return; pz(x, G, k, stOf(G), now, fa); }
  const ZZ = {x: 0, y: 0, s: 1, f: 0, u: 0, warm: 0, I: 1};
  function guide(x, v, now) {           // the #c part, over the veil: the pillow, the cloud, the glow, Puff
    const G = v.guide, dm = (v.dimmer || 1) * (1 - (v.fade || 0)), k = (G.a == null ? 1 : G.a) * dm, lf = (G.lift == null ? 1 : G.lift) * (G.fa == null ? 1 : G.fa); ga = k * lf;
    if (G.pillow) pillow(x, G.pillow, dm);
    if (G.cloud) cloud(x, G.x, G.cloud.y, G.cloud.w, PT.cloud.h, G.cloud.a * dm);
    if (!(k * lf > 0.003) || !(B.art && B.art.puff) || G.x == null) return;
    const gl = (0.12 + 0.3 * (G.f || 0)) * lf * k; if (gl > 0.004 && B.art.glow) B.art.glow(x, G.x, G.y - 9 * G.s, 22 * G.s, G.col || '#6f80b4', gl);
    pz(x, G, k, stOf(G), now, lf); }
  let pp = 0.55;
  function pz(x, G, k, st, now, al) {   // Puff, at brightness k (darker, never see-through) and alpha al (the melt)
    PO.f = G.f || 0; PO.thumb = 0; PO.held = G.warm || 0; PO.I = G.I == null ? 1 : G.I; PO.p = pp;
    if (k > 0.995 && al > 0.995) { PO.a = 1; B.art.puff(x, G.x, G.y, G.s || 1, G.u || 0, st, now, PO); } else puffDim(x, G, k, st, now, al); }
  const WK = {rule: ['rule', 'Breathe with Puff'], in: ['in', 'Breathe in'], hold: ['hold', 'Hold'], out: ['out', 'Breathe out'], press: ['press', 'Press while you breathe in'], letgo: ['letgo', 'Let go to breathe out']};
  function guideUI(u, v, now) {         // the ui2 part: Skip, and the soft words of the first two breaths (never a number)
    const G = v.guide, c = u.ctx, dm = (v.dimmer || 1) * (1 - (v.fade || 0));
    const sa = (G.skip || 0) * dm; if (sa > 0.01) { c.save(); c.globalAlpha = 0.75 * sa; u.round(SK.x - SK.w / 2, SK.y - SK.h / 2, SK.w, SK.h, SK.h / 2, NAVY, ['#514a7a', 0.6]);
      u.text(U.T('puff.skip', 'Skip'), SK.x, SK.y, {size: 5, color: IN, weight: 800}); c.restore(); }
    const w = G.word, q = w && WK[w.k]; if (!q || !(w.a > 0.01)) return;
    const str = U.T('puff.guide.' + q[0], q[1]); U.say(u, str, 65, PT.guideSpot.y - 56, {style: 'night', color: IN, size: 7.5, a: w.a * dm, max: 124}); lw = {s: str, t: now, k: w.k};
  }
  // the veil as drawn: view.veil (night.js, from view.sky), never thinner than the same rule on the sky the art really paints (A.skyAt at
  // A.drift), so the frame can't brighten when the two skies drift apart. Latched on with the first veiled frame of the night.
  let vOn = false, vL0 = null, vS = null;
  const LK = [['mid'], ['zen', 'mid', 'hor', 'ground']], skL = (i, f, ks) => { const k = B.art.skyAt(i / 200, f); return ks.reduce((n, q) => n + B.luma(k[q]), 0) / ks.length; };
  const lumAt = (d, f, ks) => { const q = Math.max(0, Math.min(1, d)) * 200, i = Math.floor(q), a = skL(i, f, ks); return a + (skL(Math.min(200, i + 1), f, ks) - a) * (q - i); };   // between the cached sky steps, so the veil glides
  function veilOf(v) {
    const A = B.art, st = B.night.state && B.night.state(); if (st !== vS) { vS = st; vOn = false; vL0 = null; }   // a new night starts unveiled
    if (v.veil > 0) vOn = true; if (!vOn) return 0;
    if (!(A && A.skyAt && A.drift && B.luma)) return v.veil || 0;
    const f = (st && st.field) || 'meadow', Ln = B.luma(PT.veilCol || '#0b0d1e'), d = A.drift(v); if (vL0 == null) vL0 = LK.map(ks => lumAt(0, f, ks));   // always from the dusk the night began with, also after a reload
    const a = Math.max(...LK.map((ks, i) => 1 - (1 - PT.veil0) * (vL0[i] - Ln) / Math.max(1, lumAt(d, f, ks) - Ln)));   // held by the middle of the sky and by the whole scene
    return Math.max(PT.veilMin || 0, Math.min(PT.veil0, a)) * B.smooth(0, PT.veilIn || 1, st ? st.el : 1e9); }
  // Puff dims by getting darker, never see-through: drawn solid on its own layer, then shaded with black by 1 - k (dimmer, and the fade at the end)
  let pc = null;
  function puffDim(x, G, k, st, now, al) {
    const s = G.s || 1, bx = G.x - 30 * s, by = G.y - 30 * s, bw = 64 * s, bh = 38 * s, m = x.getTransform(), w = Math.ceil(bw * m.a), h = Math.ceil(bh * m.d);
    if (!pc) pc = document.createElement('canvas'); if (pc.width < w || pc.height < h) { pc.width = w; pc.height = h; }
    const c = pc.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, pc.width, pc.height);
    c.setTransform(m.a, 0, 0, m.d, -bx * m.a, -by * m.d); PO.a = 1; B.art.puff(c, G.x, G.y, s, G.u || 0, st, now, PO);
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = 1 - k; c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    const a0 = x.globalAlpha; x.globalAlpha = a0 * (al == null ? 1 : al); x.drawImage(pc, 0, 0, w, h, bx, by, w / m.a, h / m.d); x.globalAlpha = a0; }
  const onSkip = p => Math.abs(p.x - SK.x) <= SK.hx && Math.abs(p.y - SK.y) <= SK.hy;
  B.on('special', e => { const sv = B.save.get(); if (sv.toursSeen.indexOf(e.kind) >= 0) return;
    sp = {kind: e.kind, t: Date.now()}; B.save.set({toursSeen: sv.toursSeen.concat(e.kind)}); });
  function extra(x, v) {             // plain fallback for the v1.1 view fields
    const a = v.dim * (1 - v.fade);
    x.globalAlpha = a; x.fillStyle = '#2a2e4e'; x.fillRect(JR.x, JR.y - JR.h, 1, JR.h); x.fillRect(JR.x + JR.w - 1, JR.y - JR.h, 1, JR.h);
    x.fillRect(JR.x, JR.y - 1, JR.w, 1); x.fillRect(JR.x + 1, JR.y - JR.h - 1, JR.w - 2, 1);
    const j = v.jar || {fill: 0, gold: 0}, ih = JR.h - 2, fh = Math.round(ih * j.fill), gh = Math.round(ih * j.gold);
    if (fh) { x.fillStyle = '#2e3260'; x.fillRect(JR.x + 1, JR.y - 1 - fh, JR.w - 2, fh); }
    if (gh) { x.fillStyle = '#46341f'; x.fillRect(JR.x + 1, JR.y - 1 - gh, JR.w - 2, gh); }
    (v.dream || []).forEach(d => { x.globalAlpha = d.a * a; x.fillStyle = d.gold ? '#5a4428' : '#3a3e68';
      x.fillRect(d.x - 1, d.y, 3, 1); x.fillRect(d.x, d.y - 1, 1, 3); });
    const s = v.sheep; if (s && s.kind === 'gold') { x.globalAlpha = 0.35 * a; x.strokeStyle = '#5a4428'; x.beginPath(); x.arc(s.x, s.y - 6, 9, 0, 7); x.stroke(); }
    if (s && s.ring > 0) { x.globalAlpha = 0.4 * s.ring * a; x.strokeStyle = '#664a2c'; x.beginPath(); x.arc(s.x, s.y - 6, 14 - 6 * s.ring, 0, 7); x.stroke(); }
    x.globalAlpha = 1;
  }
  function pulse(x, cx, cy, k, a) { x.globalAlpha = 0.3 * k * a; x.strokeStyle = '#2e3260'; x.beginPath(); x.arc(cx, cy, 10 + 6 * k, 0, 7); x.stroke(); x.globalAlpha = 1; }
  function own(x, v) {
    U.bg(x, v.dim);
    x.globalAlpha = v.dim; x.fillStyle = '#2a2e48';
    for (let i = 60; i < 72; i += 4) x.fillRect(i, U.GROUND - 10, 1, 10); x.fillRect(58, U.GROUND - 7, 16, 1);
    const s = v.sheep; if (s) U.blob(x, s.x, s.y, v.dim);
    (v.ripples || []).forEach(r => { x.globalAlpha = r.a; x.strokeStyle = '#2e3256'; x.beginPath(); x.arc(r.x, r.y, r.r, 0, 7); x.stroke(); });
    (v.nums || []).forEach(n => { x.globalAlpha = n.a; x.fillStyle = '#4a4e7a'; U.digits(x, n.text, n.x - String(n.text).length * 2, n.y); });
    x.globalAlpha = 1;
    if (v.fade) { x.globalAlpha = v.fade; x.fillStyle = '#000'; x.fillRect(0, 0, B.W, B.H); x.globalAlpha = 1; }
  }
  // floating digits on ui2 (docs/cozy-ui.md 4): 26 px rounded digits, cream with a brown outline at the sunset, drifting to the night
  // ink #8a86b8 on #2a2547 as view.drift goes 0 -> 1; alpha = the number's own a x comfort dimmer x (1 - fade)
  function nums(u, v) {
    const d = Math.max(0, Math.min(1, v.drift == null ? v.p || 0 : v.drift)), mx = B.mix || ((a, b, t) => t < 0.5 ? a : b);
    const col = mx('#fff4e0', '#8a86b8', d), out = mx('#6b4430', '#2a2547', d), k = (v.dimmer || 1) * (1 - (v.fade || 0));
    (v.nums || []).forEach(n => { if (!(n.a > 0)) return; const sz = 8.7, h = u.textW(n.text, {size: sz}) / 2 + 1;
      u.text(n.text, Math.max(h, Math.min(B.W - h, n.x)), n.y, {size: sz, color: col, out, a: n.a * k}); });
  }
  // night words (docs/text-plan.md 6): the goodnight line types in, low centre, in the night ink; on the first night only, a soft hint at
  // p 0.02-0.1. Alpha = dim x 0.8 x comfort dimmer x (1 - fade); from p 0.4 nothing but numbers and the goodnight line.
  function words(u, v) {
    const k = (v.dim == null ? 1 : v.dim) * 0.8 * (v.dimmer || 1) * (1 - (v.fade || 0)), d = Math.max(0, Math.min(1, v.drift == null ? v.p || 0 : v.drift));
    const col = (B.mix || ((a, b) => b))('#d8cfee', '#8a86b8', d), sv = B.save.get(), p = v.p || 0;
    const G = v.guide, dr = !G || G.ph === 'drift', now = Date.now(); if (!dr) drT = 0; else if (!drT) drT = now;   // the field hint waits for the settle (8)
    const hu = (now - drT) / 9000; if (!sv.nights && dr && drT && hu < 1 && p < B.TUNE.play.endP) { const a = Math.min(1, hu / 0.15, (1 - hu) / 0.3);
      U.say(u, U.T('night.first', 'Tap softly, if you like'), B.W / 2, 92, {style: 'night', color: col, size: 5, a: k * a, max: 120}); }
    const L = v.line; if (!(L && L.text && L.a > 0)) return;
    const st = B.night.state && B.night.state(), full = (st && st.lineTxt) || L.text, o = {size: 6, weight: 700}, rows = [''];
    String(full).split(' ').forEach(w => { const t = rows[rows.length - 1] ? rows[rows.length - 1] + ' ' + w : w; if (u.textW(t, o) > 118 && rows[rows.length - 1]) rows.push(w); else rows[rows.length - 1] = t; });
    let left = L.text.length; const a = Math.min(1, L.a / 0.35) * k;   // rows of the full line, filled as letters arrive, so nothing shifts
    rows.forEach((r, i) => { const n = Math.max(0, Math.min(r.length, left)); left -= r.length + 1; if (!n) return;
      const x0 = B.W / 2 - u.textW(r, o) / 2; u.text(r.slice(0, n), x0, 120 + i * 8.5, {size: 6, weight: 700, color: col, align: 'left', a}); });
  }
  function field(x, y, now) { tour = 0; B.night.tap(Math.max(0, Math.min(B.W, x)), Math.max(0, Math.min(B.H, y)), now); }
  let lv = null;   // the last view, for cap()
  U.play = {
    up(p, now, id) { if (bh && (id == null || bh.id == null || bh.id === id)) bh = null;
      if (pid !== false && (id == null || pid == null || pid === id)) { pid = false; B.night.press(false, now); } },
    move(p, now, id) { if (bh && (id == null || bh.id === id) && Math.hypot(p.x - BK.x, p.y - BK.y) > BK.hit + 6) bh = null; },
    back: () => BK, quit: () => quit(), skipAt: () => SK, veil: v => veilOf(v), word: () => lw,
    enter(now) { bh = null; hint = 0; pid = false; ga = 0; drT = 0; vOn = false; vL0 = null; t0 = now; tour = B.save.get().nights ? 0 : now; },
    // frame rate (the calm night needs no 60 fps; battery in bed): 30 fps, 20 once dim and drifting; after the first minute, once dim, 1.5x density
    cap(now) { const v = lv; if (!v || v.stage !== 'run' || now - t0 < 800) return 0; const st = B.night.state(), el = st ? st.el : 0, lo = (v.drift || 0) >= 0.5;
      if (B.dprCap) B.dprCap(lo && el > 60000 ? 1.5 : 2); return lo ? 50 : 33; },
    draw(x, now) {
      const v = lv = B.night.tick(now);
      if (v.stage === 'black') return v;
      if (v.drift == null) v.drift = B.smooth(0, (B.TUNE.night && B.TUNE.night.driftEnd) || DRIFT, v.p || 0);   // 0 colourful sunset -> 1 dark, by ~60% of the night
      if (v.dimmer == null) v.dimmer = U.dimK();   // comfort dim (9.7): art multiplies the scene by view.dimmer; older art, a black overlay
      const hi = !!B.ui2, va = Object.assign({}, v, hi ? {nums: [], line: {text: '', a: 0}} : {}, v.guide ? {puff: null} : {});   // numbers go to the hi-res layer; Puff goes over the veil
      if (B.art && B.art.draw) { try { B.art.draw(x, va); } catch (e) { own(x, va); } } else own(x, va);
      let vl = veilOf(v); if (v.guide) { const G = v.guide; under(x, v, now); vl = vl <= 0 ? 0 : Math.min(0.9, vl + (PT.veilF || 0) * (G.f || 0) * (G.a == null ? 1 : G.a) * (G.lift == null ? 1 : G.lift) * (G.fa == null ? 1 : G.fa)); }
      if (vl > 0) { x.globalAlpha = Math.min(1, vl); x.fillStyle = PT.veilCol || '#0b0d1e'; x.fillRect(0, 0, B.W, B.H); x.globalAlpha = 1; }   // the sleep veil (5.1)
      if (v.guide) { guide(x, v, now); if (hi) guideUI(B.ui2, v, now); if (tour && v.guide.ph !== 'drift') tour = now; }   // the field tour waits for the settle
      if (hi) { nums(B.ui2, v); words(B.ui2, v); }
      if (!U.art13()) U.dimmer(x, v.dimmer);
      if (!(B.art && B.art.v11)) extra(x, v);
      if (sp) { const o = sp.kind === 'dream' ? v.dream && v.dream[0] : v.sheep && v.sheep.kind === sp.kind ? {x: v.sheep.x, y: v.sheep.y - 6} : null;
        const sh = v.sheep || {}, sub = sp.kind === 'stubborn';   // the stubborn pulse waits until it sits; caught or capped ends it
        if (sub && o && !sp.sat && sh.sit) { sp.sat = 1; sp.t = now; }
        const u = now - sp.t; if (!o || o.glide > 0 || sh.ring > 0 || (sp.kind === 'capless' && sh.capDrop > 0) || (sub && sp.sat && !sh.sit) || u > (sub && !sp.sat ? 20000 : 8000) || v.p >= B.TUNE.play.endP) sp = null;
        else if (!sub || sp.sat) pulse(x, o.x, o.y, 0.5 - 0.5 * Math.cos(u / 2000 * 2 * Math.PI), v.dim); }
      const hT = tour && v.guide ? drT : tour;   // after the breathing, with its words
      if (hT && now - hT < 12000) {   // first-night tour: one slow dim pulse on the field
        const k = Math.sin(Math.PI * (now - hT) / 12000) * (0.5 - 0.5 * Math.cos((now - hT) / 3000 * 2 * Math.PI));
        pulse(x, B.W / 2, 118, k, v.dim);   // in the open sky under the hint words, clear of Puff and the floating sheep
      }
      if (B.ui2) back(B.ui2, v, now); if (bh && now - bh.t >= BK.ms) { bh = null; quit(); return v; }
      B.sound && B.sound.setLevel && B.sound.setLevel(v.dim * (1 - v.fade));
      return v;
    },
    tap(p, now, id) { if (Math.hypot(p.x - BK.x, p.y - BK.y) <= BK.hit) { bh = {t: now, id}; hint = now; return; }   // the back button: hold, never a tap
      if (B.night.guiding && B.night.guiding()) {   // the guide: Skip, or a touch on the lower half breathes in at once; no field taps until the settle
        if (onSkip(p)) { if ((lv && lv.guide && lv.guide.skip) > 0.05) B.night.skip(now); return; }
        if (p.y > PT.hitY && pid === false && B.night.press(true, now)) pid = id == null ? null : id;   // the press's tok and buzz come with its phase
        return; }
      field(p.x, p.y, now); }
  };
})(window.BB);

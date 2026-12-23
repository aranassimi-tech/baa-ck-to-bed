// Breathing lab: drawing (Theo). Reads a timeline state (timeline.js) and paints it with the game's own art (js/art.js, puffart.js,
// icons.js) in logical units (130 x 267). Nothing here decides timing: every value comes from the state.
//   LAB.draw.night(ctx, S, now)        a version's frame          LAB.draw.cards(ctx, sel, now, a)   the start screen over the dusk scene
//   LAB.draw.LAY                       hit boxes: cards [{v, x, y, w, h}], pills [{r, ...}], back, skip, pad (C's press band)
window.LAB = window.LAB || {};
(function (L) {
  const B = window.BB, A = B.art, U2 = B.ui2 || {}, TAU = Math.PI * 2, FIELD = 'meadow', FENCE = 'picket';
  const LIL = '#d8cfee', VC = '#0b0d1e', INK = '#d8cfee';
  const LAY = {
    cards: [{v: 'b', n: '1', x: 12, y: 24, w: 106, h: 52}, {v: 'c', n: '2', x: 12, y: 82, w: 106, h: 52}, {v: 'a', n: '3', x: 12, y: 140, w: 106, h: 52}],
    pills: [{r: 'easy', t: 'Easy', x: 17, y: 203, w: 96, h: 17}, {r: 'soft478', t: 'Ease into 4-7-8', x: 17, y: 223, w: 96, h: 17}, {r: '478', t: 'Full 4-7-8', x: 17, y: 243, w: 96, h: 17}],
    back: {x: 11, y: 11, r: 8.5}, skip: {x: 115, y: 12, w: 26, h: 12, hw: 30, hh: 18}, pad: {y0: 214, y1: 267}};
  L.draw = {LAY};
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  // an offscreen layer, so a part drawn at partial alpha has no seams where its own pieces overlap
  const pool = {};
  function layer(ctx, key, a, x0, y0, w, h, fn) {
    if (!(a > 0.004)) return; if (a > 0.995) { fn(ctx); return; }
    const K = ctx.getTransform().a, c = pool[key] || (pool[key] = document.createElement('canvas')), W = Math.ceil(w * K) + 2, H = Math.ceil(h * K) + 2;
    if (c.width < W || c.height < H) { c.width = Math.max(c.width, W); c.height = Math.max(c.height, H); }
    const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(K, 0, 0, K, -x0 * K, -y0 * K); g.globalAlpha = 1;
    fn(g);
    const m = ctx.getTransform(); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a;
    ctx.drawImage(c, 0, 0, W, H, m.e + x0 * m.a, m.f + y0 * m.d, W, H); ctx.restore(); }
  const VIEW = {stage: 'play', now: 0, field: FIELD, fence: FENCE, drift: 0.12, night: false, dim: 1, sheep: null, puff: null, stars: [], nums: [], ripples: [],
    dream: [], line: null, fade: 0, dimmer: 1, jar: null, extras: []};
  function scene(ctx, p, now) { VIEW.drift = p; VIEW.now = now; A.draw(ctx, VIEW); }
  const txt = (ctx, s, x, y, a, k, col) => A.text(ctx, s, x, y - 2.6 * (k || 1.36), {a, k: k || 1.36, col: col || INK});
  // ---------- sheep: the game's sheep at s, with a lean, a squash, tucked legs or a sit ----------
  const FX = {blink: true, wob: 0, dy: 0};
  function sheep(ctx, sh, s, pal, now, key) {
    if (!sh || !(sh.a > 0.004)) return;
    const box = 15 * s;
    layer(ctx, key || 'sh', sh.a, sh.x - box, sh.y - (sh.lift || 0) - box * 1.3, box * 2, box * 1.6, g => {
      g.save(); g.translate(sh.x, sh.y - (sh.lift || 0)); g.rotate(sh.rot || 0); const q = sh.squash || 0; g.scale(s * (1 + 0.06 * q), s * (1 - 0.07 * q));
      const o = {sit: sh.sit || 0}; let fr = sh.frame || 0, walk = 0;
      if (sh.pose === 'walk') { o.swing = Math.sin(sh.x / 2.2 * Math.PI) * 0.9; }
      else if (sh.pose === 'slide') o.tuck = 1;
      if (sh.walk != null) walk = sh.walk;
      if (sh.close > 0.5) o.fx = FX;
      A.sheep(g, 0, 0, fr, 0, 0, pal, walk, o); g.restore(); }); }
  // ---------- a soft cartoon cloud (union of puffs, one fill, so its alpha is even) ----------
  const CL = [[-0.36, 0.1, 0.3], [-0.14, -0.22, 0.42], [0.14, -0.1, 0.38], [0.36, 0.12, 0.27], [0, 0.18, 0.4]];
  function cloud(ctx, c, col, a) {
    if (!(a > 0.004)) return; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = col; ctx.beginPath();
    CL.forEach(q => { const r = q[2] * c.h * 1.15; ctx.moveTo(c.x + q[0] * c.w + r, c.y + q[1] * c.h); ctx.ellipse(c.x + q[0] * c.w, c.y + q[1] * c.h, r * 1.25, r, 0, 0, TAU); });
    ctx.fill(); ctx.globalAlpha = a * 0.45; ctx.fillStyle = '#fff6e6'; ctx.beginPath(); ctx.ellipse(c.x - c.w * 0.12, c.y - c.h * 0.42, c.w * 0.16, c.h * 0.12, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  function puff(ctx, q, S, now, st, o) {
    if (!q || !(q.a > 0.004)) return; const w = 26 * q.s;
    layer(ctx, 'pf' + (o && o.key || ''), q.a, q.x - w, q.y - 30 * q.s, 2 * w, 34 * q.s, g => A.puff(g, q.x, q.y, q.s, o && o.ph || 0, st, now, Object.assign({p: Math.min(S.p, 0.6), field: FIELD}, o || {}))); }
  function chrome(ctx, S) {
    const k = LAY.back; ctx.save(); ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.arc(k.x, k.y, k.r, 0, TAU); ctx.fillStyle = 'rgba(42,37,71,.75)'; ctx.fill();
    ctx.lineWidth = 0.6; ctx.strokeStyle = '#514a7a'; ctx.stroke(); ctx.translate(k.x, k.y); if (U2.icons && U2.icons.moonBack) U2.icons.moonBack(ctx, 11, {night: true}); ctx.restore();
    const sp = LAY.skip; if (S.skipA > 0.01) { ctx.save(); ctx.globalAlpha = S.skipA; ctx.beginPath(); ctx.roundRect(sp.x - sp.w / 2, sp.y - sp.h / 2, sp.w, sp.h, sp.h / 2);
      ctx.fillStyle = 'rgba(42,37,71,.8)'; ctx.fill(); ctx.lineWidth = 0.5; ctx.strokeStyle = '#514a7a'; ctx.stroke(); ctx.restore(); txt(ctx, 'Skip', sp.x, sp.y + 0.3, S.skipA * 0.85, 0.85); } }
  function word(ctx, S) { const w = S.word; if (w && w.a > 0.004) txt(ctx, w.text, w.x, w.y, w.a, 1.36); }
  const palG = S => A.palAt(Math.min(S.p, 0.55), FIELD);   // the guide's sheep: the scene's palette, never brighter than at Sleep

  // ---------- Version A ----------
  function verA(ctx, S, now) {
    const pz = S.puff; A.puff(ctx, pz.x, pz.y, pz.s, 0, 'idle', now, {p: S.p, field: FIELD});
    veil(ctx, S);
    const R = S.rings, bb = S.bub; ctx.save(); ctx.setLineDash([2, 2]); ctx.lineWidth = 0.8; ctx.strokeStyle = LIL;
    [[R.r1, R.a1], [R.r0, R.a0]].forEach(q => { if (q[1] > 0.004) { ctx.globalAlpha = q[1]; ctx.beginPath(); ctx.arc(R.x, R.y, q[0], 0, TAU); ctx.stroke(); } }); ctx.setLineDash([]); ctx.restore();
    if (bb.a > 0.004) { const col = B.mix(bb.col, '#e8d2b0', bb.warm); ctx.save();
      const gr = ctx.createRadialGradient(bb.x - bb.r * 0.3, bb.y - bb.r * 0.35, bb.r * 0.1, bb.x, bb.y, bb.r); gr.addColorStop(0, B.mix(col, '#ffffff', 0.18)); gr.addColorStop(1, col);
      ctx.globalAlpha = 0.3 * bb.a; ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(bb.x, bb.y, bb.r, 0, TAU); ctx.fill();
      ctx.globalAlpha = 0.6 * bb.a; ctx.lineWidth = 1.2; ctx.strokeStyle = B.mix(LIL, '#f3dfc0', bb.warm); ctx.stroke();
      ctx.globalAlpha = 0.28 * bb.a; ctx.lineWidth = 1; ctx.strokeStyle = '#ffffff'; ctx.beginPath(); ctx.arc(bb.x, bb.y, bb.r * 0.72, Math.PI * 1.08, Math.PI * 1.4); ctx.stroke(); ctx.restore(); }
    sheep(ctx, S.hop, 1, palG(S), now, 'hop'); }
  // ---------- Version B ----------
  function arcPts(H) { const P = [], top = 190 - H; for (let i = 0; i <= 40; i++) { const u = i / 40; P.push([22 + 43 * u, 190 - H * Math.sin(Math.PI * u / 2)]); }
    for (let i = 1; i <= 40; i++) { const v = i / 40; P.push([65 + 43 * v, top + H * (1 - Math.cos(Math.PI * v / 2))]); } return P; }
  function verB(ctx, S, now) {
    const pz = S.puff, c = S.cloud;
    if (pz.lift < 0.999) A.puff(ctx, pz.x, pz.y, pz.s, 0, 'idle', now, {p: S.p, field: FIELD, a: pz.a});
    veil(ctx, S);
    const ar = S.arc; if (ar.a > 0.004 && ar.draw > 0) { const P = arcPts(ar.H); let acc = 0, nx = 0; ctx.save(); ctx.fillStyle = LIL;
      for (let i = 1; i < P.length; i++) { const dx = P[i][0] - P[i - 1][0], dy = P[i][1] - P[i - 1][1], l = Math.hypot(dx, dy);
        while (nx <= acc + l) { const k = (nx - acc) / l, x = P[i - 1][0] + dx * k, y = P[i - 1][1] + dy * k; nx += 6;
          if (x > 22 + 86 * ar.draw) break; const ahead = x > ar.sx + 4 ? 1.9 : 0.8; ctx.globalAlpha = ar.a * ahead * Math.min(1, (22 + 86 * ar.draw - x) / 6 + 0.2);
          ctx.beginPath(); ctx.arc(x, y - 4, 0.8, 0, TAU); ctx.fill(); } acc += l; } ctx.restore(); }
    cloud(ctx, c, '#efe0d2', c.a);
    puff(ctx, {x: pz.x, y: pz.y, s: pz.s, a: pz.a * pz.lift}, S, now, 'idle', {key: 'b'});
    const pal = palG(S); sheep(ctx, S.nextSheep, 1.4, pal, now, 'shn'); sheep(ctx, S.sheep, 1.4, pal, now, 'sh');
    if (S.num && S.num.a > 0.004) A.text(ctx, S.num.text, S.num.x, S.num.y, {a: S.num.a * 0.8, k: 2, col: A.palAt(S.p, FIELD).digit, out: '#0b0d1e', outA: 0.6}); }
  // ---------- Version C ----------
  function verC(ctx, S, now) {
    const pz = S.puff, c = S.cloud, pl = S.pillow, st = S.phase === 'in' ? 'in' : S.phase === 'out' ? 'out' : S.phase === 'turn' || S.phase === 'hold' ? 'hold' : 'rest';
    if (pz.lift < 0.999) A.puff(ctx, pz.x, pz.y, pz.s, 0, 'idle', now, {p: S.p, field: FIELD, a: pz.a, f: S.f});
    veil(ctx, S);
    if (pl.a > 0.004) { const y = pl.y - pl.h / 2 + (pl.held ? 1 : 0); ctx.save();
      if (pl.held) A.glow(ctx, pl.x, y + pl.h / 2, pl.w * 0.62, pl.warm ? '#e8c8b0' : '#9d8fd0', 0.35 * pl.a / 0.7);
      ctx.globalAlpha = pl.a; ctx.beginPath(); ctx.roundRect(pl.x - pl.w / 2, y, pl.w, pl.h, 8); ctx.fillStyle = pl.held ? (pl.warm ? '#3a2f4f' : '#322c55') : '#2a2547'; ctx.fill();
      ctx.globalAlpha = pl.a * 0.7; ctx.lineWidth = 0.7; ctx.strokeStyle = pl.held ? (pl.warm ? '#e8c8b0' : '#b9a3e3') : '#8a86b8'; ctx.stroke();
      ctx.globalAlpha = pl.a * 0.35; ctx.beginPath(); ctx.moveTo(pl.x - pl.w / 2 + 9, y + 3); ctx.lineTo(pl.x + pl.w / 2 - 9, y + 3); ctx.lineWidth = 0.8; ctx.strokeStyle = '#8a86b8'; ctx.stroke();   // the seam
      if (pl.thumb > 0.004) { ctx.globalAlpha = pl.thumb; ctx.beginPath(); ctx.ellipse(pl.x, y + pl.h / 2 + 0.5, 4.2, 5.4, -0.12, 0, TAU); ctx.fillStyle = LIL; ctx.fill();
        ctx.globalAlpha = pl.thumb * 1.2; ctx.lineWidth = 0.35; ctx.strokeStyle = '#6a5f9a';
        for (let i = 0; i < 4; i++) { const r = 0.8 + i * 0.75; ctx.beginPath(); ctx.ellipse(pl.x, y + pl.h / 2 + 0.9, r * 0.75, r, -0.12, Math.PI * (0.95 + i * 0.04), Math.PI * (2.25 - i * 0.05)); ctx.stroke(); } }
      ctx.restore(); }
    cloud(ctx, c, '#efe0d2', c.a);
    if (pz.lift > 0.004) { const g = (0.12 + 0.3 * S.f) * pz.lift * pz.a; if (g > 0.004) A.glow(ctx, pz.x, pz.y - 9 * pz.s, 22 * pz.s, S.col, g); }
    if (S.fillLine > 0.004) { ctx.save(); ctx.globalAlpha = S.fillLine; ctx.setLineDash([1.6, 1.6]); ctx.lineWidth = 0.7; ctx.strokeStyle = LIL; ctx.beginPath();
      ctx.ellipse(pz.x - 1.5 * pz.s, pz.y - 10.2 * pz.s, 21 * pz.s, 12 * pz.s, 0, 0, TAU); ctx.stroke(); ctx.restore(); }
    puff(ctx, {x: pz.x, y: pz.y, s: pz.s * (0.95 + 0.1 * S.f), a: pz.a * pz.lift}, S, now, st, {key: 'c', f: S.f, held: pl.warm ? 1 : 0, I: 1});
    sheep(ctx, S.hop, 1, palG(S), now, 'hop'); }
  function veil(ctx, S) { if (S.veil > 0) { ctx.save(); ctx.globalAlpha = S.veil; ctx.fillStyle = VC; ctx.fillRect(0, 0, B.W, B.H); ctx.restore(); } }
  L.draw.night = function (ctx, S, now) {
    scene(ctx, S.p, now);
    (S.v === 'a' ? verA : S.v === 'b' ? verB : verC)(ctx, S, now);
    word(ctx, S); chrome(ctx, S);
    if (S.fade > 0) { ctx.save(); ctx.globalAlpha = S.fade; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, B.W, B.H); ctx.restore(); } };

  // ---------- the start screen: three cards and the rhythm switch ----------
  function mini(ctx, v, x, y, w, h, now) {   // a little dusk window with the version's picture
    ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 5); ctx.clip();
    const sk = A.skyAt(0.3, FIELD), g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, sk.zen); g.addColorStop(0.75, sk.hor); g.addColorStop(0.75, '#2c2a4a'); g.addColorStop(1, '#232140');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h); const cx = x + w / 2, gy = y + h * 0.75, pal = A.palAt(0.3, FIELD), u = (now % 6000) / 6000;
    if (v === 'b') { ctx.fillStyle = LIL; ctx.globalAlpha = 0.55; for (let i = 0; i <= 12; i++) { const k = i / 12, px = x + 5 + (w - 10) * k, py = gy - (gy - y - 8) * Math.sin(Math.PI * k); ctx.beginPath(); ctx.arc(px, py, 0.5, 0, TAU); ctx.fill(); }
      ctx.globalAlpha = 1; cloud(ctx, {x: cx, y: y + 11, w: 22, h: 7}, '#e8d2b0', 0.6); A.puff(ctx, cx - 4, y + 10, 0.36, 0, 'idle', now, {p: 0.3, field: FIELD});
      const k = 0.5 - 0.5 * Math.cos(TAU * u), px = x + 5 + (w - 10) * k * 0.5 + (w - 10) * 0.5 * (u > 0.5 ? 1 : 0) * 0, sx = x + 5 + (w - 10) * (u < 0.5 ? 0.5 * k : 1 - 0.5 * k);
      ctx.save(); ctx.translate(sx, gy - (gy - y - 8) * Math.sin(Math.PI * (sx - x - 5) / (w - 10)) - 4); ctx.scale(0.75, 0.75); A.sheep(ctx, 0, 0, 0, 0, 0, pal, 0, {tuck: u > 0.5 ? 1 : 0}); ctx.restore(); }
    else if (v === 'c') { const f = 0.5 - 0.5 * Math.cos(TAU * u); cloud(ctx, {x: cx, y: y + 21, w: 30, h: 7}, '#e8d2b0', 0.5);
      A.puff(ctx, cx, y + 20, 0.85, 0, f > 0.5 ? 'in' : 'out', now, {p: 0.3, field: FIELD, f});
      ctx.beginPath(); ctx.roundRect(cx - 13, gy + 0.5, 26, 7, 3.5); ctx.fillStyle = '#2a2547'; ctx.fill(); ctx.lineWidth = 0.5; ctx.strokeStyle = '#8a86b8'; ctx.stroke();
      ctx.globalAlpha = 0.4 + 0.4 * f; ctx.beginPath(); ctx.ellipse(cx, gy + 4, 1.6, 2.1, 0, 0, TAU); ctx.fillStyle = LIL; ctx.fill(); }
    else { const f = 0.5 - 0.5 * Math.cos(TAU * u), r = 5 + 9 * f; ctx.setLineDash([1.4, 1.4]); ctx.lineWidth = 0.5; ctx.strokeStyle = LIL; ctx.globalAlpha = 0.5;
      [14, 5].forEach(q => { ctx.beginPath(); ctx.arc(cx, y + 15, q, 0, TAU); ctx.stroke(); }); ctx.setLineDash([]);
      ctx.globalAlpha = 0.45; ctx.fillStyle = '#8a86b8'; ctx.beginPath(); ctx.arc(cx, y + 15, r, 0, TAU); ctx.fill(); ctx.globalAlpha = 0.85; ctx.lineWidth = 0.8; ctx.strokeStyle = LIL; ctx.stroke();
      ctx.globalAlpha = 1; A.puff(ctx, cx, gy + 7, 0.42, 0, 'idle', now, {p: 0.3, field: FIELD}); }
    ctx.restore(); }
  L.draw.cards = function (ctx, sel, now, a, press) {
    if (!(a > 0.004)) return; ctx.save(); ctx.globalAlpha = a;
    LAY.cards.forEach(c => { const dn = press && press.v === c.v ? 1 : 0, y = c.y + dn; A.panel(ctx, c.x, y, c.w, c.h);
      mini(ctx, c.v, c.x + 5, y + 5, 52, c.h - 10, now);
      A.text(ctx, c.n, c.x + 82, y + c.h / 2 - 10, {k: 3, col: A.ink()}); });
    LAY.pills.forEach(p => { const on = sel === p.r, ink = A.candy(ctx, p.x, p.y, p.w, p.h, {kind: on ? 'gold' : 'cream', pressed: press && press.r === p.r, now});
      if (on) { ctx.save(); ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(p.x + 9, p.y + p.h / 2 + (press && press.r === p.r ? 1 : 0), 2.6, 0, TAU); ctx.fillStyle = '#6b4430'; ctx.fill(); ctx.restore(); }
      A.text(ctx, p.t, p.x + p.w / 2 + 4, p.y + p.h / 2 - 3.3 + (press && press.r === p.r ? 1 : 0), {k: 1, col: ink}); });
    ctx.restore(); };
  L.draw.scene = scene;
})(window.LAB);

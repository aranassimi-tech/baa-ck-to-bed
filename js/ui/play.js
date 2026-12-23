// Baa-ck to Bed: ui/play.js, the night (spec 1.3-1.6). Programmer B.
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
  // Breathe with Puff, the bedtime routine (docs/puff-routine.md): drawn over a dimmed field while view.rt is set. #c: veil, bubble, timer arc,
  // big Puff, thumb pad; ui2: dots, phase word, countdown, pad label, Skip. A touch on the lower half (y > pad.hitY) is BB.night.press at
  // once (no 300 ms wait: field taps aren't read in the routine); the lift lets go. Skip jumps to the curl. Sound per phase on 'puff' events.
  const PT = B.TUNE.puff, RL = PT.R, IN = '#d8cfee', MID = '#8a86b8', NAVY = '#2a2547', TAU = Math.PI * 2, DASH = [1.6, 1.6], NODASH = [];
  let pid = false, dig = {n: -1, t: 0}, rtA = 0;   // pid: the routine touch's pointer id (false = none); dig: the countdown digit and when it changed
  B.on('puff', e => { if (!e.routine || !(B.sound && B.sound.puff)) return; const s = e.state;
    if (s === 'in' || s === 'hold' || s === 'out') B.sound.puff(s, e.ms, 1); else if (s === 'rest') B.sound.puff('rest', e.ms, 0.4); });
  const ease = u => 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, u)));
  const full = (R, now) => R.ph === 'in' ? ease(R.u / R.dur) : R.ph === 'hold' ? 1 : R.ph === 'out' ? 1 - ease(R.u / R.dur) : 0;
  const paused = R => (R.ph === 'in' || R.ph === 'hold') && !R.down && !R.free;
  const curlK = (R, now) => R.ph === 'curl' ? Math.max(0, Math.min(1, (now - R.curlT) / 1500)) : 0;   // the layer fades out over 1.5 s of the curl
  function disc(c, key, col) { return B.cache && B.cache(key, 2, 2, g => { const q = g.createRadialGradient(1, 1, 0, 1, 1, 1); q.addColorStop(0, col + '00'); q.addColorStop(1, col);
    g.fillStyle = q; g.beginPath(); g.arc(1, 1, 1, 0, TAU); g.fill(); }, 48); }
  function glowS() { return B.cache && B.cache('pf:glow', 2, 2, g => { const q = g.createRadialGradient(1, 1, 0, 1, 1, 1); q.addColorStop(0, 'rgba(138,134,184,0.45)'); q.addColorStop(0.66, 'rgba(138,134,184,0.3)');
    q.addColorStop(1, 'rgba(138,134,184,0)'); g.fillStyle = q; g.fillRect(0, 0, 2, 2); }, 48); }
  const PO = {a: 1, ring: 0, held: false, p: 0.6, glow: null};
  function routine(x, v, now) {          // the #c part
    const R = v.rt, k0 = Math.min(1, (now - t0) / 500) * (1 - curlK(R, now)), dm = (v.dimmer || 1) * (1 - (v.fade || 0)), k = k0 * dm; rtA = k;
    x.save(); x.globalAlpha = 0.74 * k0; x.fillStyle = '#0b0d1e'; x.fillRect(0, 0, B.W, B.H); x.globalAlpha = 1;   // the field stays dim behind
    const F = full(R, now), id = R.ph === 'wait' || R.ph === 'rest', r = RL.r0 + (RL.r1 - RL.r0) * F + (id ? 0.8 * Math.sin(now / 1100) : 0), cx = RL.x, cy = RL.y;
    const bs = disc(x, 'pf:bub', MID); if (bs) { x.globalAlpha = (R.ph === 'hold' ? 0.32 + 0.03 * Math.sin(now / 700) : 0.22) * k; x.drawImage(bs, cx - r, cy - r, 2 * r, 2 * r); }
    x.lineWidth = 1; x.strokeStyle = IN; x.globalAlpha = 0.55 * k; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.stroke();
    x.setLineDash(DASH); x.globalAlpha = 0.25 * k; x.lineWidth = 0.6; x.beginPath(); x.arc(cx, cy, RL.r1, 0, TAU); x.stroke(); x.setLineDash(NODASH);
    const q = PT.sets[R.set] || PT.sets[0];
    if (q.arc && (R.ph === 'in' || R.ph === 'hold' || R.ph === 'out')) { x.globalAlpha = 0.6 * k; x.lineWidth = 1.3; x.lineCap = 'round'; x.beginPath();
      x.arc(cx, cy, RL.arcR, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, R.u / R.dur)); x.stroke(); }
    // Puff, big in the bubble; on the curl it tucks up, then shrinks and floats to its corner
    const S1 = 0.85 * RL.w / PT.corner.w, C = PT.corner; let px = cx - 1.5 * S1, py = cy + 9 * S1, ps = S1, st = 'idle', ph = 0;
    if (R.ph === 'in' || R.ph === 'hold' || R.ph === 'out') { st = R.ph; ph = Math.min(1, R.u / R.dur); }
    else if (R.ph === 'curl') { const u = now - R.curlT; st = 'curl'; ph = Math.min(1, u / PT.curlMs); const m = ease((u - PT.curlMs) / PT.toCornerMs);
      px += (C.x - px) * m; py += (C.y - py) * m; ps += (1 - ps) * m; }
    x.globalAlpha = 1; PO.held = !!R.down; PO.p = Math.max(0.55, v.drift || 0); PO.a = dm * Math.min(1, (now - t0) / 500);
    if (B.art && B.art.puff) B.art.puff(x, px, py, ps, ph, st, now, PO);
    // the thumb pad: idle dashed with a slow pulse; held glows at once; the glow fades over 0.5 s as the out-breath starts
    const P = RL.pad, held = R.down && R.ph !== 'out' && R.ph !== 'curl', gk = held ? 1 : R.ph === 'out' && R.down ? Math.max(0, 1 - R.u / 500) : 0;
    const pu = !held && (R.ph === 'wait' || paused(R)) ? 0.5 - 0.5 * Math.cos(now / 2400 * TAU) : 0, pr = P.r * (1 + 0.04 * pu);
    if (gk > 0) { const g = glowS(); if (g) { x.globalAlpha = gk * k; x.drawImage(g, P.x - 27, P.y - 27, 54, 54); } }
    x.globalAlpha = (0.7 + (0.55 - 0.7) * gk) * k; x.fillStyle = gk > 0.5 ? '#5a508c' : NAVY; x.beginPath(); x.arc(P.x, P.y, pr, 0, TAU); x.fill();
    x.lineWidth = 0.8; x.strokeStyle = gk > 0.5 ? IN : MID; x.globalAlpha = (gk > 0.5 ? 0.8 : 0.6 + 0.3 * pu) * k; if (gk <= 0.5) x.setLineDash(DASH);
    x.beginPath(); x.arc(P.x, P.y, pr, 0, TAU); x.stroke(); x.setLineDash(NODASH);
    x.globalAlpha = (0.35 + 0.3 * gk) * k; x.lineWidth = 0.7; x.beginPath(); x.ellipse(P.x, P.y, 9, 12, 0, 0, TAU); x.stroke();
    x.restore();
  }
  function routineUI(u, v, now) {        // the ui2 part: dots, words, countdown, pad label, Skip
    const R = v.rt, c = u.ctx, k = rtA, T = U.T, D = RL.dots; if (!(k > 0.01)) return;
    c.save();
    for (let i = 0; i < R.n; i++) { const dx = 30 + i * D.gap + Math.floor(i / PT.per) * D.setGap, d = R.dots[i], pt = now - R.dotT[i];
      if (d) { const m = pt < 300 ? (pt < 150 ? 1.2 * pt / 150 : 1.2 - 0.2 * (pt - 150) / 150) : 1;   // the soft pop: 0 -> 1.2 -> 1
        c.globalAlpha = 0.85 * k; if (d === 1) u.circle(dx, D.y, D.r * m, IN, null); else { u.circle(dx, D.y, D.r * m, null, [IN, 0.5]); u.circle(dx, D.y, 0.6 * m, IN, null); } }
      else if (i === R.i && R.ph !== 'curl') { c.globalAlpha = 0.25 * k * (0.6 + 0.4 * Math.sin(now / 900)); u.circle(dx, D.y, 3.2, MID, null); c.globalAlpha = 0.9 * k; u.circle(dx, D.y, D.r, null, [IN, 0.55]); }
      else { c.globalAlpha = 0.5 * k; u.circle(dx, D.y, D.r, null, [MID, 0.5]); } }
    const wk = R.ph === 'wait' ? 'in' : R.ph === 'in' || R.ph === 'hold' || R.ph === 'out' ? R.ph : null, wa = Math.min(1, (now - R.pt) / 200);
    if (wk) { c.globalAlpha = 0.9 * k * (R.ph === 'wait' ? 1 : wa); u.text(T('puff.' + wk, {in: 'Breathe in', hold: 'Hold', out: 'Breathe out'}[wk]), 65, RL.word.y, {size: RL.word.size, color: IN, weight: 800}); }
    if (R.ph === 'curl') { const b = (now - R.curlT) / PT.byeMs; if (b < 1) { c.globalAlpha = Math.min(1, b * 4) * (1 - b) * (v.dimmer || 1); u.text(T('puff.bye', 'Goodnight, Puff'), 65, RL.word.y, {size: 7, color: IN, weight: 800}); } }
    const q = PT.sets[R.set] || PT.sets[0];
    if (q.count && (R.ph === 'in' || R.ph === 'hold' || R.ph === 'out')) { const n = Math.max(1, Math.ceil((R.dur - R.u) / 1000)); if (n !== dig.n) { dig.n = n; dig.t = now; }
      c.globalAlpha = 0.7 * k * (q.count === true ? 1 : q.count) * (paused(R) ? 0.4 / 0.7 : 1) * Math.min(1, (now - dig.t) / 150);
      u.text(String(n), 65, RL.count.y, {size: RL.count.size, color: IN, weight: 700}); } else dig.n = -1;
    const lb = R.ph === 'wait' || paused(R) ? 'pad' : R.ph === 'out' ? 'letgo' : (R.ph === 'in' || R.ph === 'hold') && R.down ? 'keep' : null;
    if (lb) { c.globalAlpha = 0.85 * k; u.text(T('puff.' + lb, {pad: 'Hold here', letgo: 'Let go', keep: 'Keep holding'}[lb]), 65, RL.pad.label, {size: 5.3, color: IN, weight: 800}); }
    if (R.ph !== 'curl') { const K = RL.skip; c.globalAlpha = 0.8 * k; u.round(K.x - K.w / 2, K.y - K.h / 2, K.w, K.h, K.h / 2, NAVY, ['#514a7a', 0.6]);
      u.text(T('puff.skip', 'Skip'), K.x, K.y, {size: 5, color: IN, weight: 800}); }
    c.restore();
  }
  const onSkip = p => { const K = RL.skip; return Math.abs(p.x - K.x) <= 15 && Math.abs(p.y - K.y) <= 8.5; };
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
    if (!sv.nights && p >= 0.02 && p < 0.1) { const a = Math.min(1, (p - 0.02) / 0.02, (0.1 - p) / 0.03);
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
    back: () => BK, quit: () => quit(),
    enter(now) { bh = null; hint = 0; pid = false; dig.n = -1; t0 = now; tour = B.save.get().nights ? 0 : now; },
    // frame rate (the calm night needs no 60 fps; battery in bed): 30 fps, 20 once dim and drifting; after the first minute, once dim, 1.5x density
    cap(now) { const v = lv; if (!v || v.stage !== 'run' || now - t0 < 800) return 0; const st = B.night.state(), el = st ? st.el : 0, lo = (v.drift || 0) >= 0.5;
      if (B.dprCap) B.dprCap(lo && el > 60000 ? 1.5 : 2); return lo ? 50 : 33; },
    draw(x, now) {
      const v = lv = B.night.tick(now);
      if (v.stage === 'black') return v;
      if (v.drift == null) v.drift = B.smooth(0, (B.TUNE.night && B.TUNE.night.driftEnd) || DRIFT, v.p || 0);   // 0 colourful sunset -> 1 dark, by ~60% of the night
      if (v.dimmer == null) v.dimmer = U.dimK();   // comfort dim (9.7): art multiplies the scene by view.dimmer; older art, a black overlay
      const hi = !!B.ui2, va = hi ? Object.assign({}, v, {nums: [], line: {text: '', a: 0}}) : v;   // numbers go to the hi-res layer: crisp, the same fade
      if (B.art && B.art.draw) { try { B.art.draw(x, va); } catch (e) { own(x, va); } } else own(x, va);
      if (v.rt) { routine(x, v, now); if (hi) routineUI(B.ui2, v, now); if (tour) tour = now; }   // Puff's routine opens the night; the field tour waits for it
      if (hi) { nums(B.ui2, v); words(B.ui2, v); }
      if (!U.art13()) U.dimmer(x, v.dimmer);
      if (!(B.art && B.art.v11)) extra(x, v);
      if (sp) { const o = sp.kind === 'dream' ? v.dream && v.dream[0] : v.sheep && v.sheep.kind === sp.kind ? {x: v.sheep.x, y: v.sheep.y - 6} : null;
        const sh = v.sheep || {}, sub = sp.kind === 'stubborn';   // the stubborn pulse waits until it sits; caught or capped ends it
        if (sub && o && !sp.sat && sh.sit) { sp.sat = 1; sp.t = now; }
        const u = now - sp.t; if (!o || o.glide > 0 || sh.ring > 0 || (sp.kind === 'capless' && sh.capDrop > 0) || (sub && sp.sat && !sh.sit) || u > (sub && !sp.sat ? 20000 : 8000) || v.p >= B.TUNE.play.endP) sp = null;
        else if (!sub || sp.sat) pulse(x, o.x, o.y, 0.5 - 0.5 * Math.cos(u / 2000 * 2 * Math.PI), v.dim); }
      if (tour && now - tour < 12000) {   // first-night tour: one slow dim pulse on the field
        const k = Math.sin(Math.PI * (now - tour) / 12000) * (0.5 - 0.5 * Math.cos((now - tour) / 3000 * 2 * Math.PI));
        pulse(x, B.W / 2, U.GROUND + 30, k, v.dim);
      }
      if (B.ui2) back(B.ui2, v, now); if (bh && now - bh.t >= BK.ms) { bh = null; quit(); return v; }
      U.fadeIn(x, t0, now);
      B.sound && B.sound.setLevel && B.sound.setLevel(v.dim * (1 - v.fade));
      return v;
    },
    tap(p, now, id) { if (Math.hypot(p.x - BK.x, p.y - BK.y) <= BK.hit) { bh = {t: now, id}; hint = now; return; }   // the back button: hold, never a tap
      if (B.night.routine && B.night.routine()) {   // Puff's routine: Skip, or a touch on the lower half holds at once
        if (onSkip(p)) { B.night.skip(now); return; }
        if (p.y > RL.pad.hitY && pid === false && B.night.press(true, now)) { pid = id == null ? null : id;
          if (PT.buzzAll && !B.save.get().mute && B.sound && B.sound.buzz) B.sound.buzz(PT.buzzTouch); }
        return; }
      field(p.x, p.y, now); }
  };
})(window.BB);

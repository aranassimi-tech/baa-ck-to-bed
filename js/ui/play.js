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
  // Breathe with Puff (docs/sleep-play.md 3): while a set reads input a press waits pressMs: lifted sooner it is the field tap (on release),
  // held longer it is a breath hold (BB.night.hold). Cue words and set 1's count under Puff on ui2; sound and the Android tick on puff events.
  const PT = B.TUNE.puff; let ph = null, pHint = 0;   // ph: the press {t, id, x, y, h}; pHint: when the first-night hint started
  B.on('special', e => { if (e.kind === 'puff' && B.save.get().toursSeen.indexOf('puff') < 0) pHint = Date.now(); });
  B.on('puff', e => { const st = B.night.state(), p = st ? st.el / Math.max(1, B.night.len()) : 0, rest = e.state === 'rest' || e.state === 'drift';
    const lv = (rest ? 0.4 : 1) * (1 - B.smooth(B.TUNE.play.endP, PT.swellEnd, p)); B.sound && B.sound.puff && lv > 0.01 && B.sound.puff(e.state, e.ms, lv);
    const q = PT.sets[e.set]; if (q && q.buzz && e.held && B.sound && B.sound.buzz) { if (e.state === 'in') B.sound.buzz(PT.buzzIn); else if (e.state === 'out') B.sound.buzz(PT.buzzOut); } });
  const CUE = {in: 'puff.in', hold: 'puff.hold', out: 'puff.out'}, CUEF = {in: 'Breathe in...', hold: 'Hold...', out: 'And out...'};
  function cue(k, n) { const L = B.TEXT && B.TEXT.ui && B.TEXT.ui.puff && B.TEXT.ui.puff[k + 'V']; return L && L.length ? L[n % L.length] : U.T(CUE[k], CUEF[k]); }
  function puffWords(u, v, now) {
    const q = v.puff; if (!q) return; const k = (v.dim == null ? 1 : v.dim) * (v.dimmer || 1) * (1 - (v.fade || 0)), d = Math.max(0, Math.min(1, v.drift || 0));
    const col = (B.mix || ((a, b) => b))('#d8cfee', '#8a86b8', d), e = Math.min(1, q.ph * 6, (1 - q.ph) * 6);   // fade in and out over a phase
    if (q.cue) U.say(u, cue(q.cue, B.save.get().nights), q.x, q.y + 10, {style: 'night', color: col, size: 5.5, a: PT.cueA * k * e, max: 110});
    if (q.count != null) u.text(String(q.count), q.x, q.y + 19.5, {size: 7, color: col, a: PT.countA * k * Math.min(1, e * 2)});
    const h = pHint ? now - pHint : 1e9; if (h < PT.hintMs) U.say(u, U.T('puff.hint', 'Hold as Puff breathes in'), B.W / 2, 104, {style: 'night', color: col, size: 5, max: 120,
      a: 0.8 * k * Math.min(1, h / 600, (PT.hintMs - h) / 800)});
  }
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
      if (ph && (id == null || ph.id == null || ph.id === id)) { const q = ph; ph = null; if (q.h) B.night.hold(false, now); else field(q.x, q.y, now); } },
    move(p, now, id) { if (bh && (id == null || bh.id === id) && Math.hypot(p.x - BK.x, p.y - BK.y) > BK.hit + 6) bh = null; },
    back: () => BK, quit: () => quit(),
    enter(now) { bh = null; hint = 0; ph = null; pHint = 0; t0 = now; tour = B.save.get().nights ? 0 : now; },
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
      if (hi) { nums(B.ui2, v); words(B.ui2, v); puffWords(B.ui2, v, now); }
      if (ph && !ph.h && now - ph.t >= PT.pressMs) { ph.h = true; B.night.hold(true, now, ph.t); }   // the press became a breath hold
      if (!U.art13()) U.dimmer(x, v.dimmer);
      if (!(B.art && B.art.v11)) extra(x, v);
      if (sp) { const o = sp.kind === 'puff' ? v.puff && {x: v.puff.x - 1, y: v.puff.y - 8} : sp.kind === 'dream' ? v.dream && v.dream[0] : v.sheep && v.sheep.kind === sp.kind ? {x: v.sheep.x, y: v.sheep.y - 6} : null;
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
      if (B.night.puffLive && B.night.puffLive()) { if (!ph) ph = {t: now, id, x: p.x, y: p.y, h: false}; return; }   // tap or breath: decided by the lift
      field(p.x, p.y, now); }
  };
})(window.BB);

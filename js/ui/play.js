// Baa-ck to Bed: ui/play.js, the night (spec 1.3-1.6). Programmer B.
// draw() ticks BB.night and paints the view with BB.art.draw (dim fallback until art lands); returns the view so main.js
// can stop the loop on black. view.drift 0..1 (smooth over the first 60% of the night): art fades the colourful sunset to dark by it. The whole field is one tap zone -> BB.night.tap (it routes dream star, golden sheep, field).
// Tours (8.2): the first time each special kind appears (dream, gold, capless, stubborn: once it sits), one slow dim pulse follows it; the kind goes into save.toursSeen.
// Until art.js sets BB.art.v11 (it draws view.dream, jar, sun and sheep.kind/ring), a plain fallback draws dream stars and the jar.
(function (B) {
  const U = B.ui, JR = B.TUNE.play.jar, DRIFT = 0.6;   // view.drift reaches 1 at DRIFT of the night
  let t0 = 0, tour = 0, sp = null;   // sp = {kind, t}: the tour pulse on a new special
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
  U.play = {
    enter(now) { t0 = now; tour = B.save.get().nights ? 0 : now; },
    draw(x, now) {
      const v = B.night.tick(now);
      if (v.stage === 'black') return v;
      if (v.drift == null) v.drift = B.smooth(0, (B.TUNE.night && B.TUNE.night.driftEnd) || DRIFT, v.p || 0);   // 0 colourful sunset -> 1 dark, by ~60% of the night
      if (v.dimmer == null) v.dimmer = U.dimK();   // comfort dim (9.7): art multiplies the scene by view.dimmer; older art, a black overlay
      const hi = !!B.ui2, va = hi ? Object.assign({}, v, {nums: []}) : v;   // numbers go to the hi-res layer: crisp, the same fade
      if (B.art && B.art.draw) { try { B.art.draw(x, va); } catch (e) { own(x, va); } } else own(x, va);
      if (hi) nums(B.ui2, v);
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
      U.fadeIn(x, t0, now);
      B.sound && B.sound.setLevel && B.sound.setLevel(v.dim * (1 - v.fade));
      return v;
    },
    tap(p, now) { tour = 0; B.night.tap(Math.max(0, Math.min(B.W, p.x)), Math.max(0, Math.min(B.H, p.y)), now); }
  };
})(window.BB);

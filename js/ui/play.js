// Baa-ck to Bed: ui/play.js, the night (spec 1.3-1.6). Programmer B.
// draw() ticks BB.night and paints the view with BB.art.draw (dim fallback until art lands); returns the view so main.js
// can stop the loop on black. The whole field is one tap zone -> BB.night.tap.
(function (B) {
  const U = B.ui;
  let t0 = 0, tour = 0;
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
  U.play = {
    enter(now) { t0 = now; tour = B.save.get().nights ? 0 : now; },
    draw(x, now) {
      const v = B.night.tick(now);
      if (v.stage === 'black') return v;
      if (B.art && B.art.draw) { try { B.art.draw(x, v); } catch (e) { own(x, v); } } else own(x, v);
      if (tour && now - tour < 12000) {   // first-night tour: one slow dim pulse on the field
        const k = Math.sin(Math.PI * (now - tour) / 12000) * (0.5 - 0.5 * Math.cos((now - tour) / 3000 * 2 * Math.PI));
        x.globalAlpha = 0.3 * k * v.dim; x.strokeStyle = '#2e3260'; x.beginPath(); x.arc(B.W / 2, U.GROUND + 30, 10 + 6 * k, 0, 7); x.stroke(); x.globalAlpha = 1;
      }
      U.fadeIn(x, t0, now);
      B.sound && B.sound.setLevel && B.sound.setLevel(v.dim * (1 - v.fade));
      return v;
    },
    tap(p, now) { tour = 0; B.night.tap(Math.max(0, Math.min(B.W, p.x)), Math.max(0, Math.min(B.H, p.y)), now); }
  };
})(window.BB);

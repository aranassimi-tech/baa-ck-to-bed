// Baa-ck to Bed: ui/pick.js, scene row + four moons + mute icon (spec 1.2, 7). Programmer B.
// Layout B.ui.PICK (art may override with BB.art.PICK, same shape): moons [{m, x, y, r}], tiles {y, w, h, gap}, mute {x, y, r}.
// Tapping a moon starts the night (fullscreen + Wake Lock + sound need this gesture). Only unlocked fields show (section 7).
(function (B) {
  const T = B.TUNE, U = B.ui;
  U.PICK = {moons: T.mins.map((m, i) => ({m, x: 20 + i * 30, y: 150, r: 7})), tiles: {y: 84, w: 36, h: 26, gap: 6}, mute: {x: 118, y: 14, r: 10}};
  const L = () => (B.art && B.art.PICK) || U.PICK, CUT = [5, 9, 12, 99];
  let t0 = 0, qt = 0;
  U.qt = v => { qt = v; };
  const tiles = () => { const t = L().tiles, f = B.unlocks.list('fields'), w = f.length * t.w + (f.length - 1) * t.gap;
    return f.map((id, i) => ({id, x: (B.W - w) / 2 + i * (t.w + t.gap), y: t.y, w: t.w, h: t.h})); };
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
    enter(now) { t0 = now; },
    draw(x, now) {
      const sv = B.save.get();
      if (B.art && B.art.drawPick) { try { B.art.drawPick(x, sv.sel, sv.lastMins); } catch (e) { own(x, sv); } } else own(x, sv);
      mute(x);
      if (!sv.nights) {   // first-night tour: a slow dim pulse on the last-used moon
        const o = L().moons.find(o => o.m === sv.lastMins) || L().moons[1], k = 0.5 - 0.5 * Math.cos((now - t0) / 2400 * 2 * Math.PI);
        x.globalAlpha = 0.35 * k; x.strokeStyle = '#2e3260'; x.lineWidth = 1; x.beginPath(); x.arc(o.x, o.y, o.r + 6 + 3 * k, 0, 7); x.stroke(); x.globalAlpha = 1;
      }
      U.fadeIn(x, t0, now);
    },
    tap(p, now) {
      const l = L(), m = l.mute, sv = B.save.get();
      if (Math.hypot(p.x - m.x, p.y - m.y) < m.r) {
        const on = !(B.sound && B.sound.mute ? B.sound.mute() : sv.mute);
        B.sound && B.sound.mute ? B.sound.mute(on) : B.save.set({mute: on}); return;
      }
      const t = tiles().find(o => p.x >= o.x - 3 && p.x <= o.x + o.w + 3 && p.y >= o.y - 3 && p.y <= o.y + o.h + 3);
      if (t) { B.save.set({sel: Object.assign({}, sv.sel, {field: t.id})}); return; }
      const o = l.moons.find(o => Math.hypot(o.x - p.x, o.y - p.y) < 14); if (!o) return;
      B.lock.full(); B.lock.wakeOn(); B.sound && B.sound.start && B.sound.start();
      B.save.set({lastMins: o.m});
      document.body.classList.add('run');
      B.night.start({mins: o.m, ms: qt ? qt * 1000 : 0, field: sv.sel.field, fence: sv.sel.fence, now});
    }
  };
})(window.BB);

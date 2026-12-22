// Baa-ck to Bed: ui/pick.js, scene row + four moons + mute icon (spec 1.2, 7). Programmer B.
// Layout B.ui.PICK (art may override with BB.art.PICK, same shape): moons [{m, x, y, r}], tiles {y, w, h, gap}, mute {x, y, r}.
// Tapping a moon starts the night (fullscreen + Wake Lock + sound need this gesture). Only unlocked fields show (section 7).
(function (B) {
  const T = B.TUNE, U = B.ui;
  U.PICK = {moons: T.mins.map((m, i) => ({m, x: 20 + i * 30, y: 150, r: 7})), tiles: {y: 84, w: 36, h: 26, gap: 6}, mute: {x: 118, y: 14, r: 10}};
  const L = () => (B.art && B.art.PICK) || U.PICK, CUT = [5, 9, 12, 99];
  let t0 = 0, qt = 0, popT = 0;
  const GO = {x: 65, y: 194, w: 40, h: 15};   // the sleep button under the moons: tap a moon to pick, tap this to start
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
      const g = GO, k2 = Math.max(0, 1 - (now - popT) / 500);
      L().moons.forEach(o => { if (o.m !== sv.lastMins) return;   // picked moon: a dim ring that pops once when chosen
        x.globalAlpha = 0.55 + 0.35 * k2; x.strokeStyle = '#3a3e70'; x.lineWidth = 1; x.beginPath(); x.arc(o.x, o.y, o.r + 5 + 3 * k2, 0, 7); x.stroke(); x.globalAlpha = 1; });
      x.fillStyle = '#141838'; x.beginPath(); x.roundRect ? x.roundRect(g.x - g.w / 2, g.y - g.h / 2, g.w, g.h, 7) : x.rect(g.x - g.w / 2, g.y - g.h / 2, g.w, g.h); x.fill();
      x.strokeStyle = '#2e3260'; x.lineWidth = 1; x.stroke();
      if (B.art && B.art.text) B.art.text(x, 'Zz', g.x + 5, g.y, {a: 0.8, col: '#4a4e70'});
      x.fillStyle = '#3a3e68'; x.beginPath(); x.arc(g.x - 8, g.y, 4, 0, 7); x.fill(); x.fillStyle = '#141838'; x.beginPath(); x.arc(g.x - 6, g.y - 1.5, 3.5, 0, 7); x.fill();
      if (!sv.nights) { const k = 0.5 - 0.5 * Math.cos((now - t0) / 2400 * 2 * Math.PI);   // first-night tour: the button breathes
        x.globalAlpha = 0.4 * k; x.strokeStyle = '#2e3260'; x.beginPath(); x.roundRect ? x.roundRect(g.x - g.w / 2 - 3, g.y - g.h / 2 - 3, g.w + 6, g.h + 6, 9) : x.rect(g.x - g.w / 2 - 3, g.y - g.h / 2 - 3, g.w + 6, g.h + 6); x.stroke(); x.globalAlpha = 1; }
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
      const o = l.moons.find(o => Math.abs(o.x - p.x) < 15 && Math.abs(o.y + 4 - p.y) < 20);
      if (o) { B.save.set({lastMins: o.m}); popT = now; return; }
      const g = GO; if (Math.abs(p.x - g.x) > g.w / 2 + 6 || Math.abs(p.y - g.y) > g.h / 2 + 6) return;
      const mins = (l.moons.find(o => o.m === sv.lastMins) || l.moons[1]).m;
      B.lock.full(); B.lock.wakeOn(); B.sound && B.sound.start && B.sound.start();
      B.save.set({lastMins: mins});
      document.body.classList.add('run');
      B.night.start({mins, ms: qt ? qt * 1000 : 0, field: sv.sel.field, fence: sv.sel.fence, now});
    }
  };
})(window.BB);

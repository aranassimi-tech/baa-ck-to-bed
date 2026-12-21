// Baa-ck to Bed: main.js, minimal flow (pick a moon -> night -> black lock -> hold -> pick). Placeholder drawing until
// BB.art lands (Programmer B owns this file and the screens next). ?t=10 makes any moon a 10 s test night.
(function (B) {
  const T = B.TUNE, cv = document.getElementById('c'), x = cv.getContext('2d');
  cv.width = B.W; cv.height = B.H; B.lock.init(cv);
  const qt = +(new URLSearchParams(location.search).get('t')) || 0;
  let raf = 0;
  function fit() { const s = Math.min(innerWidth / B.W, innerHeight / B.H);
    cv.style.width = B.W * s + 'px'; cv.style.height = B.H * s + 'px'; if (B.lock.isBlack()) x.fillRect(0, 0, B.W, B.H); }
  addEventListener('resize', fit); fit();
  const MO = T.mins.map((m, i) => ({m, x: 20 + i * 30, y: 150}));
  function digit(d, px, py) { const g = {0: [7,5,5,5,7], 1: [2,6,2,2,7], 2: [7,1,7,4,7], 3: [7,1,3,1,7], 4: [5,5,7,1,1], 5: [7,4,7,1,7]}[d] || [7,5,7,5,7];
    g.forEach((r, j) => { for (let i = 0; i < 3; i++) if (r >> (2 - i) & 1) x.fillRect(px + i, py + j, 1, 1); }); }
  function field(dim) {
    x.globalAlpha = 1; x.fillStyle = '#0b0d1e'; x.fillRect(0, 0, B.W, B.H);
    x.globalAlpha = dim; x.fillStyle = '#141834'; x.fillRect(0, 190, B.W, 77);
    x.fillStyle = '#3a3f50'; for (const [a, b] of [[12, 20], [40, 52], [70, 18], [22, 90], [60, 110], [115, 80]]) x.fillRect(a, b, 1, 1);
    x.globalAlpha = 1;
  }
  function pick() {
    field(1); const last = B.save.get().lastMins;
    MO.forEach((o, i) => {
      if (o.m === last) { x.fillStyle = '#161a38'; x.beginPath(); x.arc(o.x, o.y, 11, 0, 7); x.fill(); }
      x.save(); x.fillStyle = '#4a4e70'; x.beginPath(); x.arc(o.x, o.y, 7, 0, 7); x.fill(); x.clip();
      const cut = [5, 9, 12, 99][i]; if (cut < 99) { x.fillStyle = o.m === last ? '#161a38' : '#0b0d1e'; x.beginPath(); x.arc(o.x + cut, o.y - 1, 7, 0, 7); x.fill(); } x.restore();
      x.fillStyle = '#2a2e4e'; String(o.m).split('').forEach((d, k) => digit(+d, o.x - 3 + k * 4, o.y + 12));
    });
  }
  function night(v) {
    field(v.dim);
    if (v.fade) { x.globalAlpha = v.fade; x.fillStyle = '#000'; x.fillRect(0, 0, B.W, B.H); x.globalAlpha = 1; }
  }
  function loop() {
    raf = 0; const v = B.night.tick(Date.now());
    if (v.stage === 'black') { B.lock.black(Date.now()); return; }   // no rAF on black
    (B.art && B.art.draw ? B.art.draw(x, v) : night(v));
    B.sound && B.sound.setLevel && B.sound.setLevel(v.dim * (1 - v.fade));
    raf = requestAnimationFrame(loop);
  }
  function lpos(e) { const r = cv.getBoundingClientRect(); return {x: (e.clientX - r.left) / r.width * B.W, y: (e.clientY - r.top) / r.height * B.H}; }
  cv.addEventListener('pointerdown', e => {
    const s = B.night.stage(), p = lpos(e);
    if (s === 'pick') {
      const o = MO.find(o => Math.hypot(o.x - p.x, o.y - p.y) < 14); if (!o) return;
      B.lock.full(); B.lock.wakeOn(); B.sound && B.sound.start && B.sound.start();
      B.save.set({lastMins: o.m}); const sv = B.save.get();
      document.body.classList.add('run');
      B.night.start({mins: o.m, ms: qt ? qt * 1000 : 0, field: sv.sel.field, fence: sv.sel.fence, now: Date.now()});
      loop();
    } else if (s === 'run' || s === 'end') B.night.tap(p.x, p.y, Date.now());
  });
  B.on('wake', () => { document.body.classList.remove('run'); B.night.go('pick'); pick(); });
  document.addEventListener('visibilitychange', () => {   // a hidden tab jumps to the right moment (or straight to black)
    if (document.visibilityState === 'visible' && !raf && /run|end/.test(B.night.stage())) loop();
  });
  pick();
  window.__bb = B;
})(window.BB);

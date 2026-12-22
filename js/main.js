// Baa-ck to Bed: main.js, canvas, input and the render loop (Programmer B). Flow: title -> pick -> run/end -> black -> hold -> pick.
// The screen comes from BB.night.stage(); B.ui.<screen>.draw/tap (js/ui/*). No rAF on black (BB.lock owns that screen).
// ?t=10 makes any moon a 10 s test night and skips the title.
(function (B) {
  const U = B.ui, cv = document.getElementById('c'), x = cv.getContext('2d');
  cv.width = B.W; cv.height = B.H; B.lock.init(cv);
  const qt = +(new URLSearchParams(location.search).get('t')) || 0; U.qt(qt);
  const scr = s => s === 'title' ? U.title : s === 'pick' ? U.pick : s === 'farm' && U.farm ? U.farm : /run|end/.test(s) ? U.play : null;
  let raf = 0;
  function fit() { const s = Math.min(innerWidth / B.W, innerHeight / B.H);
    cv.style.width = B.W * s + 'px'; cv.style.height = B.H * s + 'px'; if (B.lock.isBlack()) { x.fillStyle = '#000'; x.fillRect(0, 0, B.W, B.H); } }
  addEventListener('resize', fit); fit();
  function loop() {
    raf = 0; const now = Date.now(), s = B.night.stage(), sc = scr(s);
    if (s === 'black') { B.lock.black(now); return; }
    if (!sc) return;
    const v = sc.draw(x, now);
    if (v && v.stage === 'black') { B.lock.black(now); return; }
    run();
  }
  const run = () => { raf = raf || requestAnimationFrame(loop); };
  B.on('stage', e => { const sc = scr(e.to); if (sc && sc !== scr(e.from)) sc.enter(Date.now());
    if (e.to !== 'black') run(); });
  function lpos(e) { const r = cv.getBoundingClientRect(); return {x: (e.clientX - r.left) / r.width * B.W, y: (e.clientY - r.top) / r.height * B.H}; }
  addEventListener('pointerdown', e => {   // the whole screen is the tap zone; BB.lock swallows taps on black
    if (B.lock.isBlack()) return;
    const sc = scr(B.night.stage()); if (!sc) return;
    if (back && live()) { back = false; B.lock.wakeOn(); snd.start && snd.start(); }   // sound needs this first gesture after a reload
    e.preventDefault(); wakeSnd(); sc.tap(lpos(e), Date.now(), e.pointerId); run();
  });
  ['pointermove', 'pointerup', 'pointercancel'].forEach(n => addEventListener(n, e => {   // drags (the farm panel scrolls); screens without move/up ignore them
    if (B.lock.isBlack()) return; const sc = scr(B.night.stage()), h = sc && sc[n === 'pointermove' ? 'move' : 'up']; if (!h) return;
    h(lpos(e), Date.now(), e.pointerId); run(); }));
  B.on('wake', () => { document.body.classList.remove('run'); B.night.go('pick'); });
  const snd = B.sound || {}, live = () => /run|end/.test(B.night.stage());
  const wakeSnd = () => { const s = B.sound; if (s && s.resume && s.state && s.state() === 'suspended' && (live() || B.night.stage() === 'farm')) s.resume(); };   // back from another app: the next tap resumes the night or the farm
  let endT = 0;   // the night ends on time even when no frame is drawn (hidden page): sound stops, black lock
  function atEnd() { endT = 0; if (!live()) return; const v = B.night.tick(Date.now());
    if (v.stage === 'black') B.lock.black(Date.now()); else endT = setTimeout(atEnd, 500); }
  B.on('stage', e => { if (e.to === 'run') { clearTimeout(endT);
      endT = setTimeout(atEnd, Math.max(0, B.night.state() ? B.night.len() - B.night.state().el : 0) + 50); }
    if (e.to === 'black' || e.to === 'pick' || e.to === 'title') { clearTimeout(endT); endT = 0; snd.stop && snd.stop(); }
    if (e.from === 'farm') snd.farm && snd.farm(false);
    document.body.classList.toggle('farm', e.to === 'farm'); });   // the version text would sit on the prizes tab
  B.on('black', () => snd.stop && snd.stop());
  B.on('catch', e => e && (e.kind === 'dream' || e.kind === 'gold') && snd.catch && snd.catch(e.kind === 'gold'));   // caps and nudges stay silent (8.2.3-4)
  document.addEventListener('visibilitychange', () => {   // a hidden tab jumps to the right moment (or straight to black)
    if (document.visibilityState !== 'visible') { snd.pause && snd.pause(); return; }
    if (B.lock.isBlack()) return;
    if (live()) { const v = B.night.tick(Date.now()); if (v.stage === 'black') { B.lock.black(Date.now()); return; } snd.resume && snd.resume(); }
    else if (B.night.stage() === 'farm') snd.resume && snd.resume();
    run();
  });
  let back = false;   // a reload mid-night resumes it (already dim, no title or pick); one already over goes straight to black
  const rr = B.save.get().run;
  if (rr && rr.ms > 0 && rr.t0 <= Date.now()) { document.body.classList.add('run'); B.lock.wakeOn(); back = true;
    if (B.night.resume(rr, Date.now()) === 'black') B.lock.black(Date.now()); }
  else if (qt) { B.night.go('pick'); if (B.night.stage() === 'pick') U.pick.enter(Date.now()); } else B.night.go('title');
  run();
  window.__bb = B;
})(window.BB);

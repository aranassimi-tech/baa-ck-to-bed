// Screens test at 390x800: node tools/tests/ui.js (Playwright + Chromium; own server on 8767). Title -> pick -> mute -> night tap. DPR=1 for a plain screen (default 3).
const {chromium} = require('playwright'), {spawn} = require('child_process'), path = require('path'), os = require('os');
const root = path.join(__dirname, '..', '..'), PORT = 8767, sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const srv = spawn('python3', ['-m', 'http.server', PORT], {cwd: root, stdio: 'ignore'}); await sleep(800);
  const br = await chromium.launch(); const pg = await br.newPage({viewport: {width: 390, height: 800}, deviceScaleFactor: +process.env.DPR || 3, hasTouch: true});
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const shot = n => pg.screenshot({path: path.join(os.tmpdir(), 'ui-' + n + '.png')});
  const maxCh = () => pg.evaluate(() => { const d = (c => c.getContext('2d').getImageData(0, 0, c.width, c.height).data)(document.getElementById('c'));
    let m = 0; for (let i = 0; i < d.length; i += 4) m = Math.max(m, d[i], d[i + 1], d[i + 2]); return m; });
  const lum = () => pg.evaluate(() => { const d = (c => c.getContext('2d').getImageData(0, 0, c.width, c.height).data)(document.getElementById('c'));
    let m = 0; for (let i = 0; i < d.length; i += 4) m = Math.max(m, 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]); return Math.round(m); });
  const dusk = async n => { const m = await maxCh(), l = await lum();   // 8.1.3: max channel <= 0x80 (sun core); luma <= the moon's 0x5d
    ok(m > 0 && m <= 0x80 && l <= 0x5e, n + ' drawn, dusk ceiling (0x' + m.toString(16) + ', luma 0x' + l.toString(16) + ')'); };
  const mean = () => pg.evaluate(() => { const d = (c => c.getContext('2d').getImageData(0, 0, c.width, c.height).data)(document.getElementById('c'));
    let s = 0; for (let i = 0; i < d.length; i += 4) s += Math.max(d[i], d[i + 1], d[i + 2]); return Math.round(s / (d.length / 4)); });
  const bright = async n => { const m = Math.max(await maxCh(), await pg.evaluate(() => { const u = document.getElementById('u'); if (!u) return 0;   // both layers
      const d = u.getContext('2d').getImageData(0, 0, u.width, u.height).data; let m = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) m = Math.max(m, d[i], d[i + 1], d[i + 2]); return m; }));   // juicy (the Director, 22 Dec 2026): title and pick are colourful, never greyed
    ok(m >= 0xc0, n + ' drawn bright and colourful (max channel 0x' + m.toString(16) + ')'); };
  const at = (lx, ly) => pg.evaluate(([lx, ly]) => { const r = document.getElementById('c').getBoundingClientRect();
    return {x: r.left + lx / 130 * r.width, y: r.top + ly / 267 * r.height}; }, [lx, ly]);
  const click = async (lx, ly) => { const p = await at(lx, ly); await pg.mouse.click(p.x, p.y); };
  const stage = () => pg.evaluate(() => __bb.night.stage());
  try {
    await pg.goto(`http://localhost:${PORT}/index.html`);
    ok(await stage() === 'title', 'opens on the title');
    await sleep(3600); await shot('title');
    let m; await bright('title');
    await click(65, 60); await sleep(700);
    ok(await stage() === 'pick', 'tap leaves the title');
    await sleep(900); await shot('pick');
    await bright('pick');
    const L = await pg.evaluate(() => __bb.ui.pick.lay());
    { const lv = () => pg.evaluate(() => __bb.ui.pick.level()), l0 = await lv(), seq = [];   // cozy Q2: the speaker cycles off -> low -> mid -> high
      for (let i = 0; i < 4; i++) { await click(L.mute.x, L.mute.y); await sleep(60); seq.push(await lv()); }
      ok(seq.join() === [1, 2, 3, 4].map(i => (l0 + i) % 4).join() && await pg.evaluate(() => !!__bb.save.get().mute) === (l0 === 0), 'speaker cycles the sound level (' + l0 + ': ' + seq.join() + ')'); }
    await click(65, 230); ok(await stage() === 'pick', 'empty tap on pick does nothing');
    // v2.1 farm (spec 11, Uma 1): barn -> farm with the Helpers panel open, tap the flock, x10 buy, tabs, prize + preview, collapse, drag, night, sack
    const BN = L.barn, FS = () => pg.evaluate(() => __bb.ui.farm.state());
    const shut = async () => { for (let i = 0; i < 4 && (await FS()).modal; i++) { await click(65, 173); await sleep(150); } };
    await pg.evaluate(() => { const f = __bb.save.get().farm; f.last = Date.now(); f.pend = 0; __bb.save.set({farm: f}); });
    await click(BN.x, BN.y); await sleep(800); ok(await stage() === 'farm', 'barn door opens the farm');
    let st = await FS(); ok(st.open && st.tab === 'helpers', 'helpers panel open on arrival'); await shut();
    const w0 = await pg.evaluate(() => __bb.save.get().farm.wool);
    const sh = await pg.evaluate(() => { const l = __bb.ui.farm.flockNow(); return l && l.length ? l[1] : {x: 66, y: 100}; });
    let pn = 0; for (let i = 0; i < 12; i++) { await click(sh.x, sh.y - 5); pn = Math.max(pn, (await FS()).pops); }   // pops live 800 ms; slow DPR 3 frames await sleep(40); await shot('farm-tap'); await sleep(200); await shot('farm-tap2');
    ok(await pg.evaluate(() => __bb.save.get().farm.wool) > w0, 'tapping the flock gives wool');
    ok(pn > 0, 'taps pop numbers'); ok((await FS()).combo, 'combo meter shows while tapping');
    await sleep(300); await shot('farm'); await sleep(1600); ok(!(await FS()).combo, 'combo meter hides after tapping');
    ok(await pg.evaluate(() => !!__bb.ui.farm.at('quest:0')), 'quests show as rings');
    ok(await pg.evaluate(() => { const d = (c => c.getContext('2d').getImageData(0, 0, c.width, c.height).data)(document.getElementById('c')); let n = 0;
      for (let i = 0; i < d.length; i += 4) if (d[i] === 255 && d[i + 1] === 255 && d[i + 2] === 255) n++; return n === 0; }), 'farm has no pure white');
    const Z = await pg.evaluate(() => __bb.ui.farm.zones());
    ok(Z.tabs.every(t => t.w >= 15 && t.h >= 15) && Z.goal.h >= 13, 'tab and goal tap targets >= 44 px');
    await pg.evaluate(() => { const f = __bb.save.get().farm; f.wool = 1e6; __bb.save.set({farm: f}); });
    const lv0 = await pg.evaluate(() => __bb.save.get().farm.own.lamb || 0);
    const AT = k => pg.evaluate(k => __bb.ui.farm.at(k), k);
    let q = await AT('mode:10'); await click(q.x, q.y); await sleep(50);
    q = await AT('buy:lamb'); await click(q.x, q.y); await sleep(100);
    ok(await pg.evaluate(() => __bb.save.get().farm.own.lamb || 0) === lv0 + 10, 'x10 buys ten lambs');
    await shot('farm-helpers');
    for (const [i, id] of [[1, 'upgrades'], [3, 'badges'], [2, 'prizes']]) { await click(Z.tabs[i].x + 16, Z.tabs[i].y + 11); await sleep(400); await shot('farm-' + id);
      ok((await FS()).tab === id, id + ' tab opens'); }
    q = await AT('prize:0'); await click(q.x, q.y); await sleep(400); await shot('farm-preview');
    ok(await pg.evaluate(() => __bb.unlocks.has('fences', 'stone')), 'stone wall bought for Sleep Mode');
    ok((await FS()).modal === 'preview', 'a prize plays the night preview'); await sleep(1500); ok(!(await FS()).modal, 'preview ends by itself');
    await click(Z.tabs[2].x + 16, Z.tabs[2].y + 11); await sleep(100); ok(!(await FS()).open, 'active tab collapses the panel'); await shot('farm-collapsed');
    await click(Z.tabs[0].x + 16, Z.tabs[0].y + 11); await sleep(200); ok((await FS()).open, 'a tab opens it again');
    await pg.evaluate(() => { const f = __bb.save.get().farm; f.wool = 1e12; __bb.save.set({farm: f}); }); await sleep(200);
    const mx = (await FS()).max; const d0 = await at(65, Z.panel.y + 70), d1 = await at(65, Z.panel.y + 30);
    await pg.mouse.move(d0.x, d0.y); await pg.mouse.down(); await pg.mouse.move(d1.x, d1.y, {steps: 5}); await pg.mouse.up(); await sleep(50);
    ok(mx === 0 || (await FS()).scroll > 0, 'dragging scrolls the panel (max ' + mx + ')');
    await pg.evaluate(() => { window.__dp = __bb.farm.dayPhase; __bb.farm.dayPhase = () => ({t: 0.5, part: 'night'}); }); await sleep(400); await shot('farm-night');
    await pg.evaluate(() => { __bb.farm.dayPhase = __dp; });
    await click(10, 10); await sleep(100); ok(await stage() === 'pick', 'back moon returns to pick');
    await pg.evaluate(() => { const f = __bb.save.get().farm; f.last = Date.now() - 3 * 3600e3; __bb.save.set({farm: f}); });
    await click(BN.x, BN.y); await sleep(900); await shot('farm-card');
    ok((await FS()).modal === 'sack', 'morning sack after time away');
    const w1 = await pg.evaluate(() => __bb.save.get().farm.wool); await click(65, 173); await sleep(1600);
    ok((await FS()).modal !== 'sack' && await pg.evaluate(() => __bb.save.get().farm.wool) > w1, 'tap collects the morning wool');
    await shut(); await click(10, 10); await sleep(100);
    await sleep(300); await click(L.fence.x, L.fence.y); await sleep(300); await shot('pick-fences');
    const FN = await pg.evaluate(() => __bb.ui.pick.fenceChips().find(o => o.id === 'stone')); await click(FN.x, FN.y); await sleep(400);
    ok(await pg.evaluate(() => __bb.save.get().sel.fence) === 'stone', 'fence tile picks the stone wall');
    // flock + moon calendar drawn; gear opens 3 comfort tiles, a tap outside closes
    await pg.evaluate(() => __bb.save.set({nights: 14, gold: 2, cal: {n: 4, day: ''}, toursSeen: []})); await sleep(300); await shot('pick-flock');
    await bright('pick with flock and calendar');
    const G = L.comfort;
    await click(G.x, G.y); await sleep(600); await shot('pick-comfort');
    ok(await pg.evaluate(() => __bb.ui.pick.cfOpen()), 'gear opens the comfort drill-down');
    ok(await pg.evaluate(() => __bb.save.get().toursSeen.includes('comfort')), 'comfort tour seen once opened');
    await bright('comfort drill-down');
    const c0 = await pg.evaluate(() => JSON.stringify(__bb.save.get().comfort));
    const tg = await pg.evaluate(() => __bb.ui.pick.toggles());
    for (const i of [0, 1, 2]) await click(tg[i].x, tg[i].y);
    let cm = await pg.evaluate(() => __bb.save.get().comfort);
    ok(cm.dim && cm.night && cm.breath, 'dim, night and breath toggle on');
    ok(tg.length === 4, 'comfort card has 4 tiles (volume lives on the speaker)');
    ok(cm.puff === true, 'Breathe with Puff on by default');
    await click(tg[3].x, tg[3].y); ok((await pg.evaluate(() => __bb.save.get().comfort.puff)) === false, 'Puff tile turns it off');
    await click(tg[3].x, tg[3].y); ok((await pg.evaluate(() => __bb.save.get().comfort.puff)) === true, 'and on again');
    await sleep(300); await shot('pick-comfort-on'); await bright('pick with the dim toggle on (night only)');
    await click(65, 240); await sleep(50);
    ok(!(await pg.evaluate(() => __bb.ui.pick.cfOpen())) && await stage() === 'pick', 'tap outside closes the drill-down');
    await pg.evaluate(c0 => __bb.save.set({comfort: JSON.parse(c0), nights: 0}), c0);
    await pg.evaluate(() => __bb.save.set({jar: 9, jarGold: 3, consts: ['sheep', 'nightcap'], toursSeen: []})); await sleep(300); await shot('pick-jar');
    await click(L.jar.x, L.jar.y); await sleep(700); await shot('pick-sky');
    ok(await pg.evaluate(() => __bb.ui.pick.open()) && await stage() === 'pick', 'jar opens the constellation sky');
    ok(await pg.evaluate(() => ['jar', 'c:sheep', 'c:nightcap'].every(k => __bb.save.get().toursSeen.includes(k))), 'jar tour seen once opened');
    m = await maxCh(); ok(m > 0, 'constellation sky drawn (0x' + m.toString(16) + ')');
    await click(65, 60); await sleep(100); ok(!(await pg.evaluate(() => __bb.ui.pick.open())), 'tap closes the sky');
    ok(L.moons.length === 5 && L.moons[4].m === 60, 'a 1-hour moon');
    await click(L.cust.x, L.cust.y); await sleep(250); await shot('pick-custom');
    ok(await pg.evaluate(() => __bb.ui.pick.custom().open), 'custom tile opens its card');
    await click(L.cc.plus.x, L.cc.plus.y); await sleep(30); await click(L.cc.minus.x, L.cc.minus.y); await sleep(30);
    ok(await pg.evaluate(() => __bb.ui.pick.custom().v) === 25, 'stepper + then - is back at 25');
    await click(L.cc.ok.x, L.cc.ok.y); await sleep(300);
    ok(await pg.evaluate(() => !__bb.ui.pick.custom().open && __bb.save.get().lastMins === 25 && __bb.save.get().sel.custom === 25), 'OK saves a custom 25');
    await shot('pick-custom-set'); await click(L.go.x, L.go.y); await sleep(50);
    ok(await stage() === 'run' && await pg.evaluate(() => __bb.night.len()) === 25 * 60000, 'a custom 25-min night starts with len 25 min');
    await pg.evaluate(() => __bb.ui.play.quit()); await sleep(300); ok(await stage() === 'pick', 'back to pick');
    await click(L.moons[3].x, L.moons[3].y); await sleep(50);
    ok(await stage() === 'pick', 'tapping a moon picks it, the night waits');
    ok(await pg.evaluate(() => __bb.save.get().lastMins) === 45, 'picked moon saved');
    await click(L.go.x, L.go.y); await sleep(50);
    ok(await stage() === 'run', 'sleep button starts the night');
    ok(await pg.evaluate(() => __bb.night.state().fence) === 'stone', 'night starts with the picked fence');
    ok(await pg.evaluate(() => __bb.save.get().lastMins) === 45, 'last moon saved');
    // Puff's bedtime routine (docs/puff-routine.md) opens the night: one full breath driven by a real touch (CDP touch events), then Skip
    { const R = () => pg.evaluate(() => { const r = __bb.night.routine(); return r && {ph: r.ph, down: r.down, i: r.i, dots: r.dots.slice(), el: __bb.night.state().el}; });
      const cdp = await pg.context().newCDPSession(pg), pad = await at(65, 215), tch = (type, q) => cdp.send('Input.dispatchTouchEvent', {type, touchPoints: q ? [{x: q.x, y: q.y}] : []});
      let r = await R(); ok(r && r.ph === 'wait' && r.el === 0, 'Sleep opens with Puff\'s routine, the night clock waits'); await sleep(400); await shot('puff-wait');
      await pg.evaluate(() => { const P = __bb.TUNE.puff; window.__pt = [P.inMs, P.keepMs, P.outMs]; P.inMs = 900; P.keepMs = 1400; P.outMs = 1500;
        window.__pe = []; window.__tp = 0; __bb.on('puff', e => __pe.push(e.state)); __bb.on('breath', () => __pe.push('breath')); __bb.on('tap', () => __tp++); });
      const b0 = await pg.evaluate(() => __bb.save.get().breaths || 0);
      await tch('touchStart', pad); r = await R(); ok(r.down && r.ph === 'in', 'a touch on the pad starts the in-breath at once (no 300 ms wait)');
      await sleep(1300); r = await R(); ok(r.ph === 'hold' && r.down, 'still held: Puff holds'); await shot('puff-hold');
      await sleep(1200); r = await R(); ok(r.ph === 'out', 'then breathes out'); await tch('touchEnd'); await shot('puff-out');
      await sleep(1700); r = await R();
      ok(r.i === 1 && r.dots[0] === 1, 'the first dot fills'); ok((await pg.evaluate(() => __bb.save.get().breaths)) === b0 + 1, 'one breath counted');
      ok(await pg.evaluate(() => ['in', 'hold', 'out', 'breath'].every(k => __pe.includes(k)) && __tp === 0), 'puff events in, hold, out, breath; no field tap');
      await tch('touchStart', pad); await sleep(300); await tch('touchEnd'); await sleep(300); r = await R(); ok(r.ph === 'in' && !r.down, 'a lift pauses the in-breath');
      const sk = await at(115, 12); await pg.touchscreen.tap(sk.x, sk.y); await sleep(100); r = await R(); ok(r.ph === 'curl', 'Skip curls Puff up');
      await sleep(4000); ok(await pg.evaluate(() => !__bb.night.routine() && __bb.night.tick().puff.state === 'drift'), 'then Puff sleeps in its corner and the night runs');
      await pg.evaluate(() => { const P = __bb.TUNE.puff; [P.inMs, P.keepMs, P.outMs] = __pt; }); await cdp.detach(); }
    await pg.evaluate(() => { window.__taps = 0; __bb.on('tap', () => __taps++); });
    await pg.mouse.click(195, 790); await sleep(1500); await shot('night');
    ok(await pg.evaluate(() => __taps) === 1, 'field tap reaches BB.night.tap');
    await bright('night at p 0 (sunset)');
    // a dream star: force the next spawn, tap it, it is caught and its tour is marked seen
    await pg.evaluate(() => { window.__ev = []; __bb.on('catch', e => __ev.push(e.kind)); __bb.on('special', e => __ev.push('s:' + e.kind));
      const S = __bb.night.state(); S.dq.unshift(S.el); }); await sleep(1600); await shot('dream');
    const d = await pg.evaluate(() => __bb.night.tick(Date.now()).dream[0]);
    ok(!!d, 'dream star on screen');
    if (d) { await click(d.x, d.y + 1); await sleep(100); }
    ok(await pg.evaluate(() => __ev.includes('dream')), 'tapping the dream star catches it');
    ok(await pg.evaluate(() => __bb.save.get().toursSeen.includes('dream')), 'dream tour seen');
    await sleep(2300); ok(await pg.evaluate(() => __bb.save.get().jar) === 10, 'caught star lands in the jar');
    // capless and stubborn (8.2.3-4): force the next sheep, tap it, check the cap and the nudge and their tours
    for (const k of ['capless', 'stubborn']) {
      await pg.evaluate(k => { const N = __bb.night, S = N.state(); S.dr = null; S.dq = []; S.goldT = -1;
        const T = __bb.TUNE.play, c = T.capless.ch0, o = T.stubborn.odds; T.capless.ch0 = k === 'capless' ? 1 : 0; T.stubborn.odds = k === 'stubborn' ? 1 : 0;
        S.c = 0.999; N.tick(Date.now() + 300); window.__restore = () => { T.capless.ch0 = c; T.stubborn.odds = o; }; }, k);
      await pg.waitForFunction(k => { const s = __bb.night.tick(Date.now()).sheep; return s && s.kind === k && s.x > 10 && (k !== 'stubborn' || s.sit === 2); }, k, {timeout: 20000});
      await pg.evaluate(() => __restore()); await shot(k);
      const s = await pg.evaluate(() => __bb.night.tick(Date.now()).sheep); await click(s.x, s.y - 6); await sleep(150);
      ok(await pg.evaluate(k => __ev.includes(k === 'capless' ? 'cap' : 'stubborn'), k), k + ' sheep tapped');
      ok(await pg.evaluate(k => __bb.save.get().toursSeen.includes(k), k), k + ' tour seen');
    }
    ok(await pg.evaluate(() => __bb.save.get().caps) === 1, 'cap given saved');
    for (const p of [0.15, 0.35, 0.55]) {   // 390x800 shots across the sunset
      await pg.evaluate(p => { const n = Date.now(); __bb.night.start({mins: 20, now: n - p * 1200000, field: 'meadow', fence: 'picket'}); }, p);
      await sleep(1200); await shot('p' + p);
      if (p < 0.35) await bright('night at p ' + p); else { const a = await mean(); ok(p < 0.55 ? a < 0x70 : a > 0 && a <= 0x30, 'night at p ' + p + ' drifting dark (mean 0x' + a.toString(16) + ')'); }   // view.drift: dark by ~60%
      if (p >= 0.55) { const e0 = await pg.evaluate(() => __ev.length);
        for (const q of [[60, 120], [65, 185], [30, 200]]) await click(q[0], q[1]);
        ok(await pg.evaluate(e0 => __ev.slice(e0).every(k => k !== 'dream' && k !== 'gold'), e0), 'no catch at p 0.55'); }
    }
    await pg.evaluate(() => __bb.night.go('pick')); await sleep(300); await sleep(300); await shot('pick-after');
    await click(BN.x, BN.y); await sleep(400); ok(await stage() === 'farm', 'barn door opens after a night (no farm lock)');
    // back button (the Director, 22 Dec 2026): a tap only hints; holding ~0.8 s mid-night returns to pick with nothing counted
    await pg.evaluate(() => __bb.night.go('pick')); await sleep(200);
    const n0 = await pg.evaluate(() => { const s = __bb.save.get(); return JSON.stringify([s.nights, s.cal, s.farm && s.farm.rested]); });
    await pg.evaluate(() => { const n = Date.now(); __bb.night.start({mins: 20, now: n - 0.6 * 1200000, field: 'meadow', fence: 'picket'}); }); await sleep(300);
    ok(await pg.evaluate(() => !__bb.night.routine() && __bb.night.tick().puff.state === 'drift'), 'without the routine Puff sleeps in its corner');
    await pg.evaluate(() => { const n = Date.now(); __bb.night.start({mins: 20, now: n - 0.3 * 1200000, field: 'meadow', fence: 'picket'}); }); await sleep(600);
    const BKp = await pg.evaluate(() => __bb.ui.play.back()), bp = await at(BKp.x, BKp.y);
    await pg.mouse.click(bp.x, bp.y); await sleep(300); ok(/run|end/.test(await stage()), 'a tap on back only hints'); await shot('night-back-hint');
    await pg.mouse.move(bp.x, bp.y); await pg.mouse.down(); await sleep(450); await shot('night-back-hold'); await sleep(700); await pg.mouse.up(); await sleep(200);
    ok(await stage() === 'pick', 'holding back mid-night returns to pick');
    ok(await pg.evaluate(n0 => { const s = __bb.save.get(); return JSON.stringify([s.nights, s.cal, s.farm && s.farm.rested]) === n0 && !s.run; }, n0), 'the quit night is not counted (nights, calendar, rested, run)');
    ok(errs.length === 0, 'no page errors ' + errs.join('; '));
  } catch (e) { ok(false, e.message); }
  await br.close(); srv.kill();
  console.log(fails ? fails + ' failed' : 'all passed'); process.exit(fails ? 1 : 0);
})();

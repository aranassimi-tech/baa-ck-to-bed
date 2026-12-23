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
    await sleep(2600); await shot('title');
    let m; await bright('title');
    await click(65, 60); await sleep(700);
    ok(await stage() === 'menu', 'tap leaves the title for the main menu');
    await sleep(900); await shot('menu');
    await bright('menu');
    const ML = await pg.evaluate(() => __bb.ui.menu.lay()), mid = q => ({x: q.x + q.w / 2, y: q.y + q.h / 2});
    ok([ML.gear, ML.snd].every(o => o.r >= 8.5) && [ML.game, ML.sleep].every(q => q.w >= 17 && q.h >= 17) && ML.game.x + ML.game.w < ML.sleep.x && ML.game.y === ML.sleep.y && ML.game.w === ML.sleep.w && ML.game.h === ML.sleep.h, 'menu targets >= 51 px, two equal cards side by side');
    const toMenu = async () => { if (await stage() !== 'menu') await pg.evaluate(() => __bb.night.go('menu')); await sleep(300); };
    const toSleep = async () => { await toMenu(); const c = mid(ML.sleep); await click(c.x, c.y); await sleep(700); };
    const toGame = async () => { await toMenu(); const c = mid(ML.game); await click(c.x, c.y); await sleep(800); };
    { const lv = () => pg.evaluate(() => __bb.ui.pick.level()), l0 = await lv(), seq = [];   // cozy Q2: the speaker cycles off -> low -> mid -> high
      for (let i = 0; i < 4; i++) { await click(ML.snd.x, ML.snd.y); await sleep(60); seq.push(await lv()); }
      ok(seq.join() === [1, 2, 3, 4].map(i => (l0 + i) % 4).join() && await pg.evaluate(() => !!__bb.save.get().mute) === (l0 === 0), 'speaker cycles the sound level (' + l0 + ': ' + seq.join() + ')'); }
    await click(65, 250); ok(await stage() === 'menu', 'empty tap on the menu does nothing');
    await click(ML.gear.x, ML.gear.y); await sleep(400); await shot('menu-settings'); ok(await pg.evaluate(() => __bb.ui.menu.setOpen()), 'gear opens the settings card');
    await click(65, 250); await sleep(100); ok(!(await pg.evaluate(() => __bb.ui.menu.setOpen())) && await stage() === 'menu', 'tap outside closes it');
    // v2.1 farm (spec 11, Uma 1): barn -> farm with the Helpers panel open, tap the flock, x10 buy, tabs, prize + preview, collapse, drag, night, sack
    const FS = () => pg.evaluate(() => __bb.ui.farm.state());
    const shut = async () => { for (let i = 0; i < 4 && (await FS()).modal; i++) { await click(65, i < 2 ? 173 : 252); await sleep(150); } };   // tall sheets close on a tap below them
    await pg.evaluate(() => { const f = __bb.save.get().farm; f.last = Date.now(); f.pend = 0; __bb.save.set({farm: f}); });
    await toGame(); ok(await stage() === 'farm', 'the Game card opens the Game');
    let st = await FS(); ok(st.open && st.tab === 'helpers', 'helpers panel open on arrival'); await shut();
    const w0 = await pg.evaluate(() => __bb.save.get().farm.wool);
    const sh = await pg.evaluate(() => { const l = __bb.ui.farm.flockNow(); return l && l.length ? l[1] : {x: 66, y: 100}; });
    let pn = 0; for (let i = 0; i < 12; i++) { await click(sh.x, sh.y - 5); pn = Math.max(pn, (await FS()).pops); }   // pops live 800 ms; slow DPR 3 frames await sleep(40); await shot('farm-tap'); await sleep(200); await shot('farm-tap2');
    ok(await pg.evaluate(() => __bb.save.get().farm.wool) > w0, 'tapping the flock gives wool');
    ok(pn > 0, 'taps pop numbers'); ok((await FS()).combo, 'combo meter shows while tapping');
    await sleep(300); await shot('farm'); await sleep(1600); ok(!(await FS()).combo, 'combo meter hides after tapping');
    ok(await pg.evaluate(() => !!__bb.ui.farm.at('ribbon')), 'one goal ribbon shows the next goal');
    { const R = await pg.evaluate(() => __bb.ui.farm.hud.ribbon); await click(R.x + 40, R.y + R.h / 2); await sleep(400); ok((await FS()).modal === 'goals', 'the ribbon opens the Goals sheet'); await shut(); }
    { const H = await pg.evaluate(() => __bb.ui.farm.hud.level); await click(H.cx, H.cy); await sleep(400); ok((await FS()).modal === 'level', 'the level star opens the level card (with Badges)'); await shut(); }
    ok(await pg.evaluate(() => { const d = (c => c.getContext('2d').getImageData(0, 0, c.width, c.height).data)(document.getElementById('c')); let n = 0;
      for (let i = 0; i < d.length; i += 4) if (d[i] === 255 && d[i + 1] === 255 && d[i + 2] === 255) n++; return n === 0; }), 'farm has no pure white');
    const Z = await pg.evaluate(() => __bb.ui.farm.zones());
    ok(Z.tabs.length === 3 && Z.tabs.every(t => t.w >= 17 && t.h >= 17) && Z.goal.h >= 17, '3 tabs, tab and goal tap targets >= 51 px');
    await pg.evaluate(() => { const f = __bb.save.get().farm; f.wool = 1e6; __bb.save.set({farm: f}); });
    const lv0 = await pg.evaluate(() => __bb.save.get().farm.own.lamb || 0);
    const AT = k => pg.evaluate(k => __bb.ui.farm.at(k), k);
    if ((await FS()).tab !== 'helpers') { await click(Z.tabs[0].x + 16, Z.tabs[0].y + 11); await sleep(200); }
    if (!(await FS()).open) { await click(Z.tabs[0].x + 16, Z.tabs[0].y + 11); await sleep(200); }
    let q = await AT('mode:10'); await click(q.x, q.y); await sleep(50);
    q = await AT('buy:lamb'); await click(q.x, q.y); await sleep(100);
    ok(await pg.evaluate(() => __bb.save.get().farm.own.lamb || 0) === lv0 + 10, 'x10 buys ten lambs');
    await shot('farm-helpers');
    for (const [i, id] of [[1, 'upgrades'], [2, 'prizes']]) { await click(Z.tabs[i].x + 16, Z.tabs[i].y + 11); await sleep(400); await shot('farm-' + id);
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
    await click(10, 10); await sleep(300); ok(/menu|pick/.test(await stage()), 'the Game back button leaves the Game (' + await stage() + ')');
    await pg.evaluate(() => { const f = __bb.save.get().farm; f.last = Date.now() - 3 * 3600e3; __bb.save.set({farm: f}); });
    await toGame(); await sleep(100); await shot('farm-card');
    ok((await FS()).modal === 'morning', 'morning card after time away');
    // the card must pay what it shows: nothing is paid while it is open, and a rested sack pays x2
    await pg.evaluate(() => { const s = __bb.save.get(), f = s.farm; f.own.lamb = Math.max(10, f.own.lamb || 0); f.last = Date.now() - 3 * 3600e3; __bb.save.set({nights: (f.seenNight || 0) + 1, farm: f}); });
    const m1 = await pg.evaluate(() => { const f = __bb.save.get().farm; return {w: f.wool, last: f.last, m: BB.farm.morning()}; }); await sleep(700);
    const m2 = await pg.evaluate(() => { const f = __bb.save.get().farm; return {w: f.wool, last: f.last}; });
    ok(m2.w === m1.w && m2.last === m1.last, 'no wool is paid while the morning card is open'); ok(m1.m.rested && m1.m.sack > 0, 'the morning sack is rested');
    await click(65, 173); await sleep(1600); const w1 = await pg.evaluate(() => __bb.save.get().farm.wool);
    ok((await FS()).modal !== 'morning' && w1 - m1.w >= m1.m.sack * 0.99, 'collect pays the whole sack shown (' + Math.round(w1 - m1.w) + ' of ' + Math.round(m1.m.sack) + ')');
    await shut(); await click(10, 10); await sleep(100);
    await toSleep(); ok(await stage() === 'pick', 'the Sleep Mode card opens the Sleep Mode menu'); await shot('pick'); await bright('pick');
    const L = await pg.evaluate(() => __bb.ui.pick.lay());
    ok([L.back, L.jar].every(o => o.r >= 8.5) && [L.pill, L.puff, L.cfchip, L.go].every(q => q.w >= 17 && q.h >= 17), 'Sleep Mode targets >= 51 px');
    { const bx = [...L.moons, L.cust].map(o => [o.x - L.pill.w / 2, o.y - L.pill.h / 2, o.x + L.pill.w / 2, o.y + L.pill.h / 2]).concat([L.puff, L.cfchip, L.go].map(q => [q.x - q.w / 2, q.y - q.h / 2, q.x + q.w / 2, q.y + q.h / 2]), [[L.card.x, L.card.y, L.card.x + L.card.w, L.card.y + L.card.h]]);
      ok(bx.every((a, i) => bx.every((b, j) => i === j || a[2] <= b[0] || b[2] <= a[0] || a[3] <= b[1] || b[3] <= a[1])) && bx.every(a => a[0] >= 0 && a[2] <= 130), 'no Sleep Mode controls overlap'); }
    await click(65, 50); await sleep(300); await shot('pick-bed'); ok(await pg.evaluate(() => __bb.ui.pick.bedOpen()), 'the bed card opens the Bed sheet');
    const FN = await pg.evaluate(() => __bb.ui.pick.fenceChips().find(o => o.id === 'stone')); await click(FN.x, FN.y); await sleep(400);
    ok(await pg.evaluate(() => __bb.save.get().sel.fence) === 'stone', 'fence chip picks the stone wall');
    await click(65, 250); await sleep(100); ok(!(await pg.evaluate(() => __bb.ui.pick.bedOpen())), 'tap outside closes the Bed sheet');
    await click(L.puff.x, L.puff.y); ok((await pg.evaluate(() => __bb.save.get().comfort.puff)) === false, 'Puff switch turns Puff off');
    await click(L.puff.x, L.puff.y); ok((await pg.evaluate(() => __bb.save.get().comfort.puff)) === true, 'and on again');
    // flock + moon calendar drawn; gear opens 3 comfort tiles, a tap outside closes
    await pg.evaluate(() => __bb.save.set({nights: 14, gold: 2, cal: {n: 4, day: ''}, toursSeen: []})); await sleep(300); await shot('pick-flock');
    await bright('pick with flock and calendar');
    const G = L.cfchip;
    await click(G.x, G.y); await sleep(600); await shot('pick-comfort');
    ok(await pg.evaluate(() => __bb.ui.pick.cfOpen()), 'the Comfort chip opens the comfort card');
    ok(await pg.evaluate(() => __bb.save.get().toursSeen.includes('comfort')), 'comfort tour seen once opened');
    await bright('comfort drill-down');
    const c0 = await pg.evaluate(() => JSON.stringify(__bb.save.get().comfort));
    const tg = await pg.evaluate(() => __bb.ui.pick.toggles());
    for (const i of [0, 1, 2]) await click(tg[i].x, tg[i].y);
    let cm = await pg.evaluate(() => __bb.save.get().comfort);
    ok(cm.dim && cm.night && cm.breath, 'dim, night and breath toggle on');
    ok(tg.length === 4 && tg[3].k === 'vol', 'comfort card has 4 tiles, Sound last');
    ok(cm.puff === true, 'Breathe with Puff on by default');
    { const l0 = await pg.evaluate(() => __bb.ui.pick.level()); await click(tg[3].x, tg[3].y); ok(await pg.evaluate(() => __bb.ui.pick.level()) === (l0 + 1) % 4, 'Sound tile cycles the level'); }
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
    await click(L.back.x, L.back.y); await sleep(500); ok(await stage() === 'menu', 'Sleep Mode back returns to the main menu');
    await toSleep(); ok(await stage() === 'pick', 'and Sleep Mode again');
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
    // Sleep v2 (docs/sleep-v2.md): Puff's guide opens the night, by real touches (CDP). A short test night (ts) keeps it quick.
    { const GV = () => pg.evaluate(() => { const v = __bb.night.tick(Date.now()), G = v.guide; return G && {ph: G.ph, b: G.b, u: G.u, a: G.ring, sk: G.skip, x: G.x, y: G.y, words: G.words, held: G.held, veil: v.veil}; });
      const cdp = await pg.context().newCDPSession(pg), pad = await at(65, 215), tch = (type, q) => cdp.send('Input.dispatchTouchEvent', {type, touchPoints: q ? [{x: q.x, y: q.y}] : []});
      const until = (ph, ms) => pg.waitForFunction(ph => { const G = __bb.night.tick(Date.now()).guide; return G && ph.split('|').includes(G.ph); }, ph, {timeout: ms || 8000});
      let g = await GV(); ok(g && /intro|invite/.test(g.ph) && g.veil > 0 && await pg.evaluate(() => __bb.night.guiding()), 'Sleep opens with Puff\'s guide under the sleep veil');
      ok(g && g.words === true, 'first guided night: soft words allowed');
      await until('invite'); await sleep(900); await shot('sleep-invite');
      ok(await pg.evaluate(() => __bb.ui.play.word().s) === 'Rest your thumb on Puff', 'the invite asks for a thumb on Puff');
      const night = ms => pg.evaluate(ms => { __bb.night.start({ms, now: Date.now(), field: 'meadow', fence: 'stone', guide: true});
        window.__pe = []; window.__br = []; window.__tp = 0; }, ms);
      await pg.evaluate(() => { __bb.on('puff', e => window.__pe && __pe.push(e.state)); __bb.on('breath', e => window.__br && __br.push(e)); __bb.on('tap', () => window.__tp != null && __tp++); });
      await night(120000); await until('invite');   // ts 0.2: in 0.8 s, hold 1.4 s, out 1.6 s
      const b0 = await pg.evaluate(() => __bb.save.get().breaths || 0);
      await tch('touchStart', pad); g = await GV(); ok(g.ph === 'in', 'a touch on the lower half breathes in at once');
      await sleep(200); ok(await pg.evaluate(() => __bb.ui.play.word().s) === 'Breathe in', 'first night: a soft "Breathe in"');
      await until('hold'); g = await GV(); ok(g.held > 0, 'still held: Puff holds, the thumb is felt');
      await until('out'); await tch('touchEnd'); await pg.waitForFunction(() => __br.length >= 1, null, {timeout: 5000});
      ok(await pg.evaluate(() => __br[0].touched), 'the touched breath counts'); ok((await pg.evaluate(() => __bb.save.get().breaths)) === b0 + 1, 'one touched breath saved');
      ok(await pg.evaluate(() => ['in', 'hold', 'out'].every(k => __pe.includes(k)) && __tp === 0), 'puff events in, hold, out; no field tap');
      await until('in|invite');   // lifting early never pauses: a 0.2 s touch, then the breath carries on to hold and out by itself
      if ((await GV()).ph === 'invite') { await tch('touchStart', pad); await sleep(200); await tch('touchEnd'); }
      await until('hold', 4000); await until('out', 4000); ok(true, 'lifting early never pauses the breath');
      const n0 = await pg.evaluate(() => __br.length); await pg.waitForFunction(n0 => __br.length >= n0 + 2, n0, {timeout: 15000});   // never touching: Puff leads
      ok(await pg.evaluate(n0 => __br.slice(n0 + 1).every(e => !e.touched), n0), 'never touching still completes breaths');
      await until('in'); await sleep(250); await shot('sleep-in'); await until('hold'); await sleep(500); await shot('sleep-hold'); await until('out'); await sleep(500); await shot('sleep-out');
      const sk = await pg.evaluate(() => __bb.ui.play.skipAt()), skp = await at(sk.x, sk.y); const a0 = (await GV()).a; await pg.touchscreen.tap(skp.x, skp.y);
      const as = []; for (let i = 0; i < 6; i++) { await sleep(70); const q = await GV(); as.push(q ? q.a : 0); }
      ok(a0 > 0.3 && as[0] > 0.5 * a0 && as.every((a, i) => i === 0 || a <= as[i - 1] + 1e-6) && as[5] < as[0], 'Skip glides: the ring and guide fade, no jump (' + as.map(a => a.toFixed(2)).join(' ') + ')');
      await until('settle|drift', 8000); await sleep(300); await shot('sleep-settle'); ok(!(await pg.evaluate(() => __bb.night.guiding())), 'after Skip touches are no longer the guide');
      await until('drift', 20000); await sleep(400); await shot('sleep-drift');
      // a second guided night: no words at all
      await pg.evaluate(() => __bb.save.set({nights: 3})); await night(120000); await until('invite'); await sleep(300);
      g = await GV(); const w0 = await pg.evaluate(() => __bb.ui.play.word().t); await tch('touchStart', pad); await sleep(400); await tch('touchEnd'); await sleep(200);
      ok(g.words !== true && (await pg.evaluate(() => __bb.ui.play.word().t)) === w0, 'later nights: no words');
      await pg.touchscreen.tap(skp.x, skp.y); await until('drift', 20000);
      await pg.evaluate(() => __bb.save.set({nights: 0})); await cdp.detach(); }
    await pg.evaluate(() => { window.__taps = 0; __bb.on('tap', () => __taps++); });
    await pg.mouse.click(195, 790); await sleep(1500); await shot('night');
    ok(await pg.evaluate(() => __taps) === 1, 'field tap reaches BB.night.tap');
    await bright('night at p 0 (sunset)');
    // a dream star: force the next spawn, tap it, it is caught and its tour is marked seen
    await pg.evaluate(() => { window.__ev = []; __bb.on('catch', e => __ev.push(e.kind)); __bb.on('special', e => __ev.push('s:' + e.kind));
      const S = __bb.night.state(); S.dq.unshift(S.el); }); const jar0 = await pg.evaluate(() => __bb.save.get().jar); await sleep(1600); await shot('dream');
    const d = await pg.evaluate(() => __bb.night.tick(Date.now()).dream[0]);
    ok(!!d, 'dream star on screen');
    if (d) { await click(d.x, d.y + 1); await sleep(100); }
    ok(await pg.evaluate(() => __ev.includes('dream')), 'tapping the dream star catches it');
    ok(await pg.evaluate(() => __bb.save.get().toursSeen.includes('dream')), 'dream tour seen');
    await sleep(2300); ok(await pg.evaluate(j0 => __bb.save.get().jar === j0 + 1, jar0), 'caught star lands in the jar');
    // capless and stubborn (8.2.3-4): force the next sheep, tap it, check the cap and the nudge and their tours
    await pg.evaluate(() => __bb.night.start({mins: 20, now: Date.now() - 0.1 * 1200000, field: 'meadow', fence: 'stone'})); await sleep(300);   // a plain night (no guide) for the specials
    for (const k of ['capless', 'stubborn']) {
      await pg.evaluate(k => { const N = __bb.night, S = N.state(); S.dr = null; S.dq = []; S.goldT = -1;
        const T = __bb.TUNE.play, c = T.capless.ch0, o = T.stubborn.odds; T.capless.ch0 = k === 'capless' ? 1 : 0; T.stubborn.odds = k === 'stubborn' ? 1 : 0;
        S.dq = []; S.c = 0.999; N.tick(Date.now() + 300); /* no dream star due: a special sheep waits for those */ window.__restore = () => { T.capless.ch0 = c; T.stubborn.odds = o; }; }, k);
      await pg.waitForFunction(k => { const s = __bb.night.tick(Date.now()).sheep; return s && s.kind === k && s.x > 10 && (k !== 'stubborn' || s.sit === 2); }, k, {timeout: 20000});
      await pg.evaluate(() => __restore()); await shot(k);
      const s = await pg.evaluate(() => __bb.night.tick(Date.now()).sheep); await click(s.x, s.y - (s.lift || 0) - 6); await sleep(150);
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
    await toMenu(); await shot('menu-after');
    await toGame(); ok(await stage() === 'farm', 'the Game opens after a night (no farm lock)');
    // back button (the Director, 22 Dec 2026): a tap only hints; holding ~0.8 s mid-night returns to pick with nothing counted
    await pg.evaluate(() => __bb.night.go('pick')); await sleep(200);
    const n0 = await pg.evaluate(() => { const s = __bb.save.get(); return JSON.stringify([s.nights, s.cal, s.farm && s.farm.rested]); });
    await pg.evaluate(() => { const n = Date.now(); __bb.night.start({mins: 20, now: n - 0.6 * 1200000, field: 'meadow', fence: 'picket'}); }); await sleep(300);
    ok(await pg.evaluate(() => !__bb.night.guiding() && !__bb.night.tick().guide), 'a night without the guide: Puff just sleeps');
    await pg.evaluate(() => { const n = Date.now(); __bb.night.start({mins: 20, now: n - 0.3 * 1200000, field: 'meadow', fence: 'picket'}); }); await sleep(600);
    const BKp = await pg.evaluate(() => __bb.ui.play.back()), bp = await at(BKp.x, BKp.y);
    await pg.mouse.click(bp.x, bp.y); await sleep(300); ok(/run|end/.test(await stage()), 'a tap on back only hints'); await shot('night-back-hint');
    await pg.mouse.move(bp.x, bp.y); await pg.mouse.down(); await sleep(450); await shot('night-back-hold'); await sleep(700); await pg.mouse.up(); await sleep(200);
    ok(await stage() === 'pick', 'holding back mid-night returns to pick');
    ok(await pg.evaluate(n0 => { const s = __bb.save.get(); return JSON.stringify([s.nights, s.cal, s.farm && s.farm.rested]) === n0 && !s.run; }, n0), 'the quit night is not counted (nights, calendar, rested, run)');
    // the frame never brightens from the Sleep tap to black (5.1): composite luma (#c under #u), sampled every 2 s on a 40 s test night
    await pg.goto(`http://localhost:${PORT}/index.html?t=40`); await pg.waitForFunction(() => window.__bb && __bb.night.stage() === 'pick'); await sleep(1200);
    { const lum2 = () => pg.evaluate(() => { const c = document.getElementById('c'), u = document.getElementById('u'), w = 65, h = 134, o = document.createElement('canvas'); o.width = w; o.height = h;
        const g = o.getContext('2d'); g.drawImage(c, 0, 0, w, h); if (u && getComputedStyle(u).display !== 'none') g.drawImage(u, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data; let s = 0;
        const m = y1 => { let s = 0; for (let i = 0; i < w * y1 * 4; i += 4) s += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; return s / (w * y1); }; return [m(h), m(70)]; });   // the frame, and the scene above Puff's ring (y < 140)
      const L2 = await pg.evaluate(() => __bb.ui.pick.lay()), gp = await at(L2.go.x, L2.go.y); await pg.touchscreen.tap(gp.x, gp.y); await sleep(100);
      const ls = []; for (let i = 0; i < 25 && await stage() !== 'black'; i++) { ls.push(await lum2()); await sleep(2000); }
      ok(ls.length >= 5 && ls.every((l, i) => i === 0 || l[1] <= Math.min(...ls.slice(0, i).map(q => q[1])) + 1.2), 'scene luma never rises from Sleep to black (' + ls.map(l => l[1].toFixed(0)).join(' ') + ')');
      ok(ls.every((l, i) => i === 0 || l[0] <= ls[i - 1][0] + 2.5), 'the whole frame never brightens beyond Puff\'s breath (' + ls.map(l => l[0].toFixed(0)).join(' ') + ')'); }
    ok(errs.length === 0, 'no page errors ' + errs.join('; '));
  } catch (e) { ok(false, e.message); }
  await br.close(); srv.kill();
  console.log(fails ? fails + ' failed' : 'all passed'); process.exit(fails ? 1 : 0);
})();

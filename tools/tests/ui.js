// Screens test at 390x800: node tools/tests/ui.js (Playwright + Chromium; own server on 8767). Title -> pick -> mute -> night tap.
const {chromium} = require('playwright'), {spawn} = require('child_process'), path = require('path'), os = require('os');
const root = path.join(__dirname, '..', '..'), PORT = 8767, sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const srv = spawn('python3', ['-m', 'http.server', PORT], {cwd: root, stdio: 'ignore'}); await sleep(800);
  const br = await chromium.launch(); const pg = await br.newPage({viewport: {width: 390, height: 800}, hasTouch: true});
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const shot = n => pg.screenshot({path: path.join(os.tmpdir(), 'ui-' + n + '.png')});
  const maxCh = () => pg.evaluate(() => { const d = document.getElementById('c').getContext('2d').getImageData(0, 0, 130, 267).data;
    let m = 0; for (let i = 0; i < d.length; i += 4) m = Math.max(m, d[i], d[i + 1], d[i + 2]); return m; });
  const lum = () => pg.evaluate(() => { const d = document.getElementById('c').getContext('2d').getImageData(0, 0, 130, 267).data;
    let m = 0; for (let i = 0; i < d.length; i += 4) m = Math.max(m, 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]); return Math.round(m); });
  const dusk = async n => { const m = await maxCh(), l = await lum();   // 8.1.3: max channel <= 0x80 (sun core); luma <= the moon's 0x5d
    ok(m > 0 && m <= 0x80 && l <= 0x5e, n + ' drawn, dusk ceiling (0x' + m.toString(16) + ', luma 0x' + l.toString(16) + ')'); };
  const at = (lx, ly) => pg.evaluate(([lx, ly]) => { const r = document.getElementById('c').getBoundingClientRect();
    return {x: r.left + lx / 130 * r.width, y: r.top + ly / 267 * r.height}; }, [lx, ly]);
  const click = async (lx, ly) => { const p = await at(lx, ly); await pg.mouse.click(p.x, p.y); };
  const stage = () => pg.evaluate(() => __bb.night.stage());
  try {
    await pg.goto(`http://localhost:${PORT}/index.html`);
    ok(await stage() === 'title', 'opens on the title');
    await sleep(3600); await shot('title');
    let m = await maxCh(); ok(m > 0 && m <= 0x70, 'title drawn, darkness ceiling (0x' + m.toString(16) + ')');
    await click(65, 60); await sleep(700);
    ok(await stage() === 'pick', 'tap leaves the title');
    await sleep(900); await shot('pick');
    await dusk('pick');
    const L = await pg.evaluate(() => __bb.ui.PICK);
    const mu0 = await pg.evaluate(() => !!__bb.save.get().mute);
    await click(L.mute.x, L.mute.y); await sleep(100);
    ok(await pg.evaluate(() => !!__bb.save.get().mute) === !mu0, 'mute icon toggles');
    await click(L.mute.x, L.mute.y);
    await click(65, 230); ok(await stage() === 'pick', 'empty tap on pick does nothing');
    // v2 farm (10.2, 10.6): barn door -> farm, tap the grass, buy a lamb, unlock the stone wall (preview), morning card, back moon
    const BN = await pg.evaluate(() => (__bb.art.PICK && __bb.art.PICK.barn) || __bb.ui.PICK.barn);
    await pg.evaluate(() => { const f = __bb.save.get().farm; f.last = Date.now(); f.pend = 0; __bb.save.set({farm: f}); });
    await click(BN.x, BN.y); await sleep(800); ok(await stage() === 'farm', 'barn door opens the farm');
    ok(!(await pg.evaluate(() => __bb.ui.farm.card())), 'no morning card without time away');
    const w0 = await pg.evaluate(() => __bb.save.get().farm.wool);
    for (let i = 0; i < 3; i++) await click(65, 180);
    ok(await pg.evaluate(() => __bb.save.get().farm.wool) >= w0 + 3, 'tapping the grass gives wool');
    await sleep(700); await shot('farm');
    m = await maxCh(); ok(m > 0 && m <= 0x90, 'farm drawn, day ceiling (0x' + m.toString(16) + ')');
    const FM = await pg.evaluate(() => __bb.ui.FARM);
    await pg.evaluate(() => { const f = __bb.save.get().farm; f.wool = 400; __bb.save.set({farm: f}); });
    await click(FM.tabs[0].x, FM.tabs[0].y); await sleep(600); await shot('farm-helpers');
    ok(await pg.evaluate(() => __bb.ui.farm.sheet()) === 'helpers', 'helpers tab opens its sheet');
    const rw = await pg.evaluate(() => __bb.ui.FARM.rows()[0]); await click(rw.x + 20, rw.y + 15);
    ok(await pg.evaluate(() => __bb.save.get().farm.own.lamb) === 1, 'tapping a row buys a lamb');
    await click(FM.tabs[1].x, FM.tabs[1].y); await sleep(600); await shot('farm-fields');
    const tl = await pg.evaluate(() => __bb.ui.FARM.tiles()[0]); await click(tl.x + tl.w / 2, tl.y + tl.h / 2); await sleep(700); await shot('farm-preview');
    ok(await pg.evaluate(() => __bb.unlocks.has('fences', 'stone')), 'stone wall unlocked for Sleep Mode');
    ok(await pg.evaluate(() => __bb.ui.farm.pv()), 'unlock plays the night preview');
    await sleep(1200); await click(100, 24); await sleep(50); ok(!(await pg.evaluate(() => __bb.ui.farm.sheet())), 'tap outside closes the sheet');
    await click(FM.hud.back.x, FM.hud.back.y); await sleep(100); ok(await stage() === 'pick', 'back moon returns to pick');
    await pg.evaluate(() => { const f = __bb.save.get().farm; f.last = Date.now() - 3 * 3600e3; __bb.save.set({farm: f, nights: __bb.save.get().nights}); });
    await click(BN.x, BN.y); await sleep(900); await shot('farm-card');
    ok(await pg.evaluate(() => __bb.ui.farm.card()), 'morning card after time away');
    const w1 = await pg.evaluate(() => __bb.save.get().farm.wool); await click(65, 120); await sleep(1100);
    ok(!(await pg.evaluate(() => __bb.ui.farm.card())) && await pg.evaluate(() => __bb.save.get().farm.wool) > w1, 'tap collects the morning wool');
    await click(FM.hud.back.x, FM.hud.back.y); await sleep(100);
    const FN = await pg.evaluate(() => { const P = __bb.art.PICK.fences || __bb.ui.PICK.fences, f = __bb.unlocks.list('fences'), w = f.length * P.w + (f.length - 1) * P.gap;
      return {x: (130 - w) / 2 + P.w + P.gap + P.w / 2, y: P.y + P.h / 2}; });
    await sleep(300); await shot('pick-fences'); await click(FN.x, FN.y);
    ok(await pg.evaluate(() => __bb.save.get().sel.fence) === 'stone', 'fence tile picks the stone wall');
    // v1.3: flock + moon calendar drawn and dark; gear opens 4 toggles, vol cycles, a tap outside closes
    await pg.evaluate(() => __bb.save.set({nights: 14, gold: 2, cal: {n: 4, day: ''}, toursSeen: []})); await sleep(300); await shot('pick-flock');
    await dusk('pick with flock and calendar');
    const G = await pg.evaluate(() => (__bb.art.PICK && __bb.art.PICK.comfort) || __bb.ui.PICK.comfort);
    await click(G.x, G.y); await sleep(600); await shot('pick-comfort');
    ok(await pg.evaluate(() => __bb.ui.pick.cfOpen()), 'gear opens the comfort drill-down');
    ok(await pg.evaluate(() => __bb.save.get().toursSeen.includes('comfort')), 'comfort tour seen once opened');
    await dusk('comfort drill-down');
    const c0 = await pg.evaluate(() => JSON.stringify(__bb.save.get().comfort));
    const tg = await pg.evaluate(() => __bb.ui.pick.toggles());
    for (const i of [0, 1, 2]) await click(tg[i].x, tg[i].y);
    let cm = await pg.evaluate(() => __bb.save.get().comfort);
    ok(cm.dim && cm.night && cm.breath, 'dim, night and breath toggle on');
    const vs = []; for (let i = 0; i < 3; i++) { await click(tg[3].x, tg[3].y); vs.push(await pg.evaluate(() => __bb.save.get().comfort.vol)); }
    ok(vs.join() === '2,0,1', 'vol cycles 1 -> 2 -> 0 -> 1 (' + vs.join() + ')');
    await sleep(300); await shot('pick-comfort-on'); m = await maxCh(); ok(m > 0 && m <= 0x70, 'dimmed night pick under 0x70 (0x' + m.toString(16) + ')');
    await click(65, 240); await sleep(50);
    ok(!(await pg.evaluate(() => __bb.ui.pick.cfOpen())) && await stage() === 'pick', 'tap outside closes the drill-down');
    await pg.evaluate(c0 => __bb.save.set({comfort: JSON.parse(c0), nights: 0}), c0);
    await pg.evaluate(() => __bb.save.set({jar: 9, jarGold: 3, consts: ['sheep', 'nightcap'], toursSeen: []})); await sleep(300); await shot('pick-jar');
    await click(L.jar.x, L.jar.y); await sleep(700); await shot('pick-sky');
    ok(await pg.evaluate(() => __bb.ui.pick.open()) && await stage() === 'pick', 'jar opens the constellation sky');
    ok(await pg.evaluate(() => ['jar', 'c:sheep', 'c:nightcap'].every(k => __bb.save.get().toursSeen.includes(k))), 'jar tour seen once opened');
    m = await maxCh(); ok(m > 0 && m <= 0x70, 'constellation sky drawn, darkness ceiling (0x' + m.toString(16) + ')');
    await click(65, 60); await sleep(100); ok(!(await pg.evaluate(() => __bb.ui.pick.open())), 'tap closes the sky');
    await click(L.moons[3].x, L.moons[3].y); await sleep(50);
    ok(await stage() === 'pick', 'tapping a moon picks it, the night waits');
    ok(await pg.evaluate(() => __bb.save.get().lastMins) === 45, 'picked moon saved');
    await click(65, 194); await sleep(50);
    ok(await stage() === 'run', 'sleep button starts the night');
    ok(await pg.evaluate(() => __bb.farm.shut(Date.now())), 'farm shut once a night starts');
    ok(await pg.evaluate(() => __bb.night.state().fence) === 'stone', 'night starts with the picked fence');
    ok(await pg.evaluate(() => __bb.save.get().lastMins) === 45, 'last moon saved');
    await pg.evaluate(() => { window.__taps = 0; __bb.on('tap', () => __taps++); });
    await pg.mouse.click(195, 790); await sleep(1500); await shot('night');
    ok(await pg.evaluate(() => __taps) === 1, 'field tap reaches BB.night.tap');
    await dusk('night at p 0');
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
      if (p < 0.55) await dusk('night at p ' + p); else { m = await maxCh(); ok(m > 0 && m <= 0x70, 'night at p 0.55 back under 0x70 (0x' + m.toString(16) + ')'); }
      if (p >= 0.55) { const e0 = await pg.evaluate(() => __ev.length);
        for (const q of [[60, 120], [65, 185], [30, 200]]) await click(q[0], q[1]);
        ok(await pg.evaluate(e0 => __ev.slice(e0).every(k => k !== 'dream' && k !== 'gold'), e0), 'no catch at p 0.55'); }
    }
    await pg.evaluate(() => __bb.night.go('pick')); await sleep(300); await click(BN.x, BN.y); await sleep(100);
    ok(await stage() === 'pick', 'shut barn only wobbles'); await shot('pick-shut');
    ok(errs.length === 0, 'no page errors ' + errs.join('; '));
  } catch (e) { ok(false, e.message); }
  await br.close(); srv.kill();
  console.log(fails ? fails + ' failed' : 'all passed'); process.exit(fails ? 1 : 0);
})();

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
    m = await maxCh(); ok(m > 0 && m <= 0x70, 'pick drawn, darkness ceiling (0x' + m.toString(16) + ')');
    const L = await pg.evaluate(() => __bb.ui.PICK);
    const mu0 = await pg.evaluate(() => !!__bb.save.get().mute);
    await click(L.mute.x, L.mute.y); await sleep(100);
    ok(await pg.evaluate(() => !!__bb.save.get().mute) === !mu0, 'mute icon toggles');
    await click(L.mute.x, L.mute.y);
    await click(65, 230); ok(await stage() === 'pick', 'empty tap on pick does nothing');
    await click(L.moons[3].x, L.moons[3].y); await sleep(50);
    ok(await stage() === 'pick', 'tapping a moon picks it, the night waits');
    ok(await pg.evaluate(() => __bb.save.get().lastMins) === 45, 'picked moon saved');
    await click(65, 194); await sleep(50);
    ok(await stage() === 'run', 'sleep button starts the night');
    ok(await pg.evaluate(() => __bb.save.get().lastMins) === 45, 'last moon saved');
    await pg.evaluate(() => { window.__taps = 0; __bb.on('tap', () => __taps++); });
    await pg.mouse.click(195, 790); await sleep(1500); await shot('night');
    ok(await pg.evaluate(() => __taps) === 1, 'field tap reaches BB.night.tap');
    m = await maxCh(); ok(m > 0 && m <= 0x70, 'night drawn, darkness ceiling (0x' + m.toString(16) + ')');
    ok(errs.length === 0, 'no page errors ' + errs.join('; '));
  } catch (e) { ok(false, e.message); }
  await br.close(); srv.kill();
  console.log(fails ? fails + ' failed' : 'all passed'); process.exit(fails ? 1 : 0);
})();

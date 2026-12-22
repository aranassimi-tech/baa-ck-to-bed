// Black-screen lock test at 390x800: node tools/tests/lock.js (Playwright + Chromium; starts its own server on 8766).
const {chromium} = require('playwright'), {spawn} = require('child_process'), path = require('path');
const root = path.join(__dirname, '..', '..'), PORT = 8766, sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const srv = spawn('python3', ['-m', 'http.server', PORT], {cwd: root, stdio: 'ignore'}); await sleep(800);
  const br = await chromium.launch(); const pg = await br.newPage({viewport: {width: 390, height: 800}, hasTouch: true});
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => { window.__wl = {req: 0, rel: 0, held: 0};   // fake Wake Lock to watch request/release
    Object.defineProperty(navigator, 'wakeLock', {configurable: true, value: {request: () => { __wl.req++; __wl.held = 1; const s = new EventTarget();
      s.release = () => { __wl.rel++; __wl.held = 0; return Promise.resolve(); }; return Promise.resolve(s); }}}); });
  try {
    await pg.goto(`http://localhost:${PORT}/index.html?t=10`);
    const at = (lx, ly) => pg.evaluate(([lx, ly]) => { const r = document.getElementById('c').getBoundingClientRect();
      return {x: r.left + lx / 130 * r.width, y: r.top + ly / 267 * r.height}; }, [lx, ly]);
    const stage = () => pg.evaluate(() => __bb.night.stage());
    const allBlack = () => pg.evaluate(() => { const d = document.getElementById('c').getContext('2d').getImageData(0, 0, 130, 267).data;
      for (let i = 0; i < d.length; i += 4) if (d[i] || d[i + 1] || d[i + 2]) return false; return true; });
    const maxCh = await pg.evaluate(() => { const d = document.getElementById('c').getContext('2d').getImageData(0, 0, 130, 267).data;
      let m = 0; for (let i = 0; i < d.length; i += 4) m = Math.max(m, d[i], d[i + 1], d[i + 2]); return m; });
    ok(maxCh <= 0x70, 'pick screen darkness ceiling (max channel 0x' + maxCh.toString(16) + ')');
    await pg.screenshot({path: path.join(require('os').tmpdir(), 'lock-pick.png')});
    const m = await at(20, 150); await pg.mouse.click(m.x, m.y); const g = await at(65, 194); await pg.mouse.click(g.x, g.y);
    ok(await stage() === 'run', 'moon then sleep button starts the night'); await sleep(100);
    ok((await pg.evaluate(() => __wl.held)) === 1, 'wake lock held during the night');
    await pg.waitForFunction(() => __bb.night.stage() === 'black', null, {timeout: 15000});
    const tb = Date.now(); await sleep(200);
    ok(await allBlack(), 'canvas pure black');
    ok((await pg.evaluate(() => __wl.held)) === 0, 'wake lock released on black');
    ok(await pg.evaluate(() => getComputedStyle(document.body).backgroundColor) === 'rgb(0, 0, 0)', 'page background black');
    ok(await pg.evaluate(() => JSON.parse(localStorage.bb_save).nights) === 1, 'night counted');
    await pg.screenshot({path: path.join(require('os').tmpdir(), 'lock-black.png')});
    // taps and even a long hold during the first 10 s do nothing
    for (let i = 0; i < 3; i++) await pg.mouse.click(195, 400);
    await pg.mouse.move(195, 400); await pg.mouse.down(); await sleep(2500); await pg.mouse.up();
    ok(await stage() === 'black' && await allBlack(), 'taps and hold in first 10 s ignored');
    await sleep(Math.max(0, 10300 - (Date.now() - tb)));
    for (let i = 0; i < 3; i++) await pg.mouse.click(195, 400);
    await pg.mouse.down(); await sleep(1000); await pg.mouse.up(); await sleep(300);
    ok(await stage() === 'black' && await allBlack(), 'after 10 s: taps and a 1 s hold do not wake');
    await pg.mouse.down(); await sleep(1200); await pg.screenshot({path: path.join(require('os').tmpdir(), 'lock-hold.png')});
    await sleep(1100); await pg.mouse.up(); await sleep(200);
    ok(await stage() === 'pick', '2 s hold wakes to the pick screen');
    ok(!(await allBlack()), 'pick screen drawn again');
    ok(errs.length === 0, 'no page errors ' + errs.join('; '));
  } catch (e) { ok(false, e.message); }
  await br.close(); srv.kill();
  console.log(fails ? fails + ' failed' : 'all passed'); process.exit(fails ? 1 : 0);
})();

// Black-screen lock test at 390x800: node tools/tests/lock.js (Playwright + Chromium; starts its own server on 8766).
const {chromium} = require('playwright'), {spawn} = require('child_process'), path = require('path');
const root = path.join(__dirname, '..', '..'), PORT = 8766, sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const srv = spawn('python3', ['-m', 'http.server', PORT], {cwd: root, stdio: 'ignore'}); await sleep(800);
  const br = await chromium.launch(); const pg = await br.newPage({viewport: {width: 390, height: 800}, deviceScaleFactor: +process.env.DPR || 3, hasTouch: true});
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => { window.__wl = {req: 0, rel: 0, held: 0};   // fake Wake Lock to watch request/release
    Object.defineProperty(navigator, 'wakeLock', {configurable: true, value: {request: () => { __wl.req++; __wl.held = 1; const s = new EventTarget();
      s.release = () => { __wl.rel++; __wl.held = 0; return Promise.resolve(); }; return Promise.resolve(s); }}}); });
  try {
    await pg.goto(`http://localhost:${PORT}/index.html?t=10`);
    const at = (lx, ly) => pg.evaluate(([lx, ly]) => { const r = document.getElementById('c').getBoundingClientRect();
      return {x: r.left + lx / 130 * r.width, y: r.top + ly / 267 * r.height}; }, [lx, ly]);
    const stage = () => pg.evaluate(() => __bb.night.stage());
    const allBlack = () => pg.evaluate(() => { const d = (c => c.getContext('2d').getImageData(0, 0, c.width, c.height).data)(document.getElementById('c'));
      for (let i = 0; i < d.length; i += 4) if (d[i] || d[i + 1] || d[i + 2]) return false; return true; });
    await pg.waitForFunction(() => __bb.night.stage() === 'pick'); await sleep(1200);   // past the fade-in
    const maxCh = await pg.evaluate(() => { const d = (c => c.getContext('2d').getImageData(0, 0, c.width, c.height).data)(document.getElementById('c'));
      let m = 0; for (let i = 0; i < d.length; i += 4) m = Math.max(m, d[i], d[i + 1], d[i + 2]); return m; });
    ok(maxCh >= 0xc0, 'pick screen bright and colourful (max channel 0x' + maxCh.toString(16) + ')');
    await pg.screenshot({path: path.join(require('os').tmpdir(), 'lock-pick.png')});
    const PL = await pg.evaluate(() => __bb.ui.pick.lay()), m = await at(PL.moons[0].x, PL.moons[0].y); await pg.mouse.click(m.x, m.y); const g = await at(PL.go.x, PL.go.y); await pg.mouse.click(g.x, g.y);
    ok(await stage() === 'run', 'moon then sleep button starts the night'); await sleep(100);
    const skip = async () => { const k = await at(115, 12); await pg.mouse.click(k.x, k.y); await pg.waitForFunction(() => !__bb.night.guiding(), null, {timeout: 8000}); };   // Puff's guide: Skip (the clock runs from Sleep either way)
    ok(await pg.evaluate(() => !!__bb.night.guiding() && !!__bb.night.tick(Date.now()).guide), 'the night opens with Puff\'s guide'); await skip();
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
    ok(await stage() === 'pick', '2 s hold wakes to the Sleep Mode menu'); await sleep(900);
    ok(!(await allBlack()), 'Sleep Mode menu drawn again');
    ok(await pg.evaluate(() => __bb.ui.pick.toasts().length > 0), 'with a good-morning toast');
    // resume after reload: mid-night comes back running (no title or pick); after the end it goes straight to black.
    // A 20 s night so a slow reload still lands mid-night (a 10 s night enters its ending at 5 s); waits are on conditions, not delays.
    await pg.goto(`http://localhost:${PORT}/index.html?t=20`); await pg.waitForFunction(() => __bb.night.stage() === 'pick');
    { const PL = await pg.evaluate(() => __bb.ui.pick.lay()), m = await at(PL.moons[0].x, PL.moons[0].y); await pg.mouse.click(m.x, m.y); const g = await at(PL.go.x, PL.go.y); await pg.mouse.click(g.x, g.y); await skip(); }
    await pg.waitForFunction(() => __bb.night.state() && __bb.night.state().el > 3500 && JSON.parse(localStorage.bb_save).run.p > 0.1);
    await pg.reload(); await pg.waitForFunction(() => window.__bb && __bb.night.state());
    ok(/run|end/.test(await stage()) && await pg.evaluate(() => __bb.night.state().el) > 3000, 'reload mid-night resumes the night');
    await pg.evaluate(() => { const s = JSON.parse(localStorage.bb_save); s.run.t0 += 60000; localStorage.bb_save = JSON.stringify(s); });   // clock set back
    const saved = await pg.evaluate(() => { const r = JSON.parse(localStorage.bb_save).run; return r.p * r.ms; });
    await pg.reload(); await pg.waitForFunction(() => window.__bb && __bb.night.state());
    ok(/run|end/.test(await stage()) && Math.abs(await pg.evaluate(() => __bb.night.state().el) - saved) < 1500, 'clock set back: resumes at the saved moment');
    const endAt = await pg.evaluate(() => { const r = JSON.parse(localStorage.bb_save).run; return r.t0 + r.ms; });
    await pg.goto('about:blank'); await sleep(Math.max(0, endAt - Date.now()) + 500);
    await pg.goto(`http://localhost:${PORT}/index.html?t=20`); await pg.waitForFunction(() => window.__bb && __bb.night.stage() === 'black', null, {timeout: 5000});
    ok(await allBlack(), 'reload after the night ended goes straight to black');
    ok(await pg.evaluate(() => JSON.parse(localStorage.bb_save).nights) === 2 && await pg.evaluate(() => !JSON.parse(localStorage.bb_save).run), 'resumed night counted once');
    ok(errs.length === 0, 'no page errors ' + errs.join('; '));
  } catch (e) { ok(false, e.message); }
  await br.close(); srv.kill();
  console.log(fails ? fails + ' failed' : 'all passed'); process.exit(fails ? 1 : 0);
})();

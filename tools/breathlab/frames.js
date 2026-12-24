// Breathing lab: phone-size frames at any second, and an optional contact sheet (Theo). Needs Node and Playwright (npm i -g playwright;
// npx playwright install chromium).
//   node tools/breathlab/frames.js <a|b|c> <seconds...> [--r easy|soft478|478|own] [--p 14-18,20.5-24] [--out dir] [--sheet file.png] [--cols 7]
//   seconds: single values (4.5) or ranges from:to:step (0:25:1). Files are <version>-<seconds>.png, e.g. b-04.5.png, 390 x 800.
const {chromium} = require('playwright'), {spawn} = require('child_process'), path = require('path'), fs = require('fs'), net = require('net');
const ROOT = path.resolve(__dirname, '../..'), argv = process.argv.slice(2), opt = {r: 'easy', p: '', out: path.resolve('lab-frames'), sheet: '', cols: 7}, secs = [];
let v = null; for (let i = 0; i < argv.length; i++) { const a = argv[i];
  if (a.startsWith('--')) { opt[a.slice(2)] = argv[++i]; continue; }
  if (!v) { v = a; continue; }
  if (a.includes(':')) { const [f, t, s] = a.split(':').map(Number); for (let x = f; x <= t + 1e-9; x += s || 1) secs.push(Math.round(x * 10) / 10); } else secs.push(+a); }
if (!/^[abc]$/.test(v || '') || !secs.length) { console.log('usage: node tools/breathlab/frames.js <a|b|c> <seconds | from:to:step ...> [--r easy] [--p 14-18,20.5-24] [--out dir] [--sheet file.png]'); process.exit(1); }
const name = s => v + '-' + (s < 10 ? '0' : '') + s.toFixed(1) + '.png';
const freePort = () => new Promise(r => { const s = net.createServer().listen(0, () => { const p = s.address().port; s.close(() => r(p)); }); });
(async () => {
  const port = await freePort(), srv = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], {cwd: ROOT, stdio: 'ignore'});
  await new Promise(r => setTimeout(r, 700)); fs.mkdirSync(opt.out, {recursive: true});
  const br = await chromium.launch(), pg = await br.newPage({viewport: {width: 390, height: 800}, deviceScaleFactor: 1, hasTouch: true}), errs = [];
  pg.on('pageerror', e => errs.push(String(e)));
  const url = `http://127.0.0.1:${port}/tools/breathlab/index.html?v=${v}&r=${opt.r}&still=1` + (opt.p ? '&p=' + opt.p : '');
  await pg.goto(url); await pg.waitForFunction(() => window.__lab && window.BB && BB.art); await pg.evaluate(() => document.fonts && document.fonts.ready);
  const files = [];
  for (const s of secs) { const st = await pg.evaluate(t => { const r = __lab.seek(t); return {phase: r.phase, breath: r.breath, next: r.next, left: r.left}; }, s);
    const f = path.join(opt.out, name(s)); await pg.screenshot({path: f}); files.push({f, s, st}); }
  if (opt.sheet) {   // a grid of the frames at a quarter size, each labelled with its second and phase
    const cols = +opt.cols || 7, w = 98, h = 201, rows = Math.ceil(files.length / cols), sp = await br.newPage({viewport: {width: cols * w, height: rows * (h + 14)}});
    const cells = files.map(o => `<div style="width:${w}px"><div style="font:10px/14px sans-serif;color:#eee;background:#222;white-space:nowrap;overflow:hidden">${o.s.toFixed(1)}s ${o.st.phase}${o.st.breath ? ' b' + o.st.breath : ''}</div><img style="width:${w}px;height:${h}px;display:block" src="data:image/png;base64,${fs.readFileSync(o.f).toString('base64')}"></div>`).join('');
    await sp.setContent(`<body style="margin:0;background:#111;display:grid;grid-template-columns:repeat(${cols},${w}px)">${cells}</body>`);
    await sp.waitForFunction(() => [...document.images].every(i => i.complete)); await sp.screenshot({path: opt.sheet, fullPage: true}); }
  console.log(files.map(o => path.basename(o.f) + ' ' + o.st.phase + (o.st.breath ? ' b' + o.st.breath : '')).join('\n')); if (errs.length) console.log('errors', errs);
  await br.close(); srv.kill(); })();

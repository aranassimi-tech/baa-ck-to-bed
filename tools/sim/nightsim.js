// Night sim: node tools/sim/nightsim.js  -> sheep per timer (no taps / max taps), slips, stage order, palette ceiling.
const fs = require('fs'), path = require('path'), vm = require('vm'), root = path.join(__dirname, '..', '..');
let errs = 0; const bad = m => { console.log('ERR ' + m); errs++; };
function load(lsData) {
  const store = Object.assign({}, lsData || {});
  const win = {localStorage: {getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }}};
  const ctx = vm.createContext({window: win, console, Math, Date, JSON, Object, String, Number, Array, parseInt});
  for (const f of ['js/core.js', 'js/content.js', 'js/art.js', 'js/game/night.js']) {
    const p = path.join(root, f); if (!fs.existsSync(p)) continue;
    try { vm.runInContext(fs.readFileSync(p, 'utf8'), ctx, {filename: f}); } catch (e) { if (f === 'js/art.js') console.log('art.js skipped: ' + e.message); else bad(f + ': ' + e.message); }
  }
  return {B: win.BB, store};
}
function night(mins, taps, seed) {
  const {B} = load(), N = B.night, st = [], hops = []; let shownMax = 0, sig = null, nums = 0, lastFade = 0, maxNums = 0;
  B.on('stage', d => st.push(d.to)); B.on('hop', d => hops.push(d.n));
  N.start({mins, field: 'meadow', fence: 'picket', now: 0, seed});
  const len = mins * 60000; let tapsLeft = taps ? B.TUNE.tapCap : 0;
  for (let t = 0; t <= len + 100; t += 50) {
    if (tapsLeft && t % 1600 === 0 && t > 0) { N.tap(60, 150, t); tapsLeft--; }
    const v = N.tick(t);
    if (v.stage === 'black') break;
    maxNums = Math.max(maxNums, v.nums.length);
    if (v.fade < lastFade - 1e-9) bad('fade went down at ' + t); lastFade = v.fade;
    for (const q of v.nums) if (q.a > B.TUNE.numA + 1e-9) bad('number too bright');
    if (N.state().nums.some(o => o.t >= 0.9 * len)) { bad(mins + 'm number after 90%'); break; }
  }
  const S = N.state(); sig = S.sigShown;
  if (st.join() !== 'run,end,black') bad(mins + 'm stage order ' + st.join());
  if (maxNums > B.TUNE.numMax + 1) bad('too many numbers ' + maxNums);
  return {n: S.n, taps: S.taps, sig, shown: S.sh};
}
console.log('timer  no-taps  max-taps  (spec 138/96 280/194 421/292 633/439)');
for (const m of [10, 20, 30, 45]) {
  const a = night(m, 0, 1), b = night(m, 1, 1);
  console.log(String(m).padStart(3) + 'm ' + String(a.n).padStart(8) + String(b.n).padStart(10) + '   shown ' + a.shown + '  sig ' + JSON.stringify(a.sig));
  if (b.taps !== 15) bad('taps counted ' + b.taps);
}
// short test night (?t=10) reaches black
{ const {B, store} = load(), N = B.night; N.start({ms: 10000, now: 0, seed: 3}); let v;
  for (let t = 0; t <= 10100; t += 50) v = N.tick(t);
  if (v.stage !== 'black') bad('10 s night did not reach black'); if (JSON.parse(store.bb_save).nights !== 1) bad('night not saved'); }
// hidden-tab jump: one tick at the end
{ const {B} = load(), N = B.night; N.start({mins: 20, now: 0, seed: 1}); N.tick(5 * 60000); const n = N.state().n;
  if (n < 40) bad('jump caught up only ' + n); }
// slip templates
{ const {B} = load(); if (B.TEXT) for (const s of B.TEXT.slips) if (B.TUNE.slipW[s.kind] == null) bad('slip kind ' + s.kind); }
// every signature slip expands cleanly
{ const {B} = load(); const L = B.TEXT ? B.TEXT.slips.length : 5;
  for (let i = 0; i < L; i++) { const {B: b} = load({bb_save: JSON.stringify({slipIdx: i})}), N = b.night; N.start({mins: 10, now: 0, seed: i});
    for (let t = 0; t <= 600000; t += 250) { N.tick(t); if (t % 2000 === 0) N.tap(60, 150, t); }
    const g = N.state().sigShown; if (!g) bad('slip ' + i + ' never shown'); else if (/[{}]/.test(g.text)) bad('slip ' + i + ' text ' + g.text); } }
// palette ceiling (spec 3): every colour <= 0x70 and blue largest; scene colours other than moon <= 0x50 (warn)
{ const {B} = load(); let n = 0, w = 0;
  const walk = (o, k) => { if (typeof o === 'string') { if (/^#[0-9a-f]{6}$/i.test(o)) { n++;
        if (!B.darkOk(o)) bad('palette ' + k + ' ' + o); else if (!/moon/i.test(k) && !B.darkOk(o, 0x50)) { w++; console.log('warn ' + k + ' ' + o + ' above 0x50'); } } }
      else if (o && typeof o === 'object') for (const j in o) walk(o[j], k ? k + '.' + j : j); };
  if (B.PAL) walk(B.PAL, ''); console.log('palette colours ' + n + (B.PAL ? '' : ' (no BB.PAL yet)') + ', warnings ' + w); }
console.log('errs ' + errs); process.exit(errs ? 1 : 0);

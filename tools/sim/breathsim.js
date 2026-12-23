// Breath sim (docs/sleep-v2.md): node tools/sim/breathsim.js
// Every night length x touch style, ticked at 50 ms: Puff's fullness f, Puff's place and each sheep's x / lift never jump in value or speed
// (second difference per step under a small bound), the night reaches black exactly on time, N and the jar stars are as specified.
const fs = require('fs'), path = require('path'), vm = require('vm'), root = path.join(__dirname, '..', '..');
let errs = 0; const seenE = {}, bad = m => { const k = m.split(' at ')[0].replace(/ [0-9.]+$/, ''); seenE[k] = (seenE[k] || 0) + 1; if (seenE[k] <= 2) console.log('ERR ' + m); errs++; };
function load(lsData) {
  const store = Object.assign({}, lsData || {});
  const win = {localStorage: {getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }}};
  const ctx = vm.createContext({window: win, console, Math, Date, JSON, Object, String, Number, Array, parseInt});
  for (const f of ['js/core.js', 'js/content.js', 'js/art.js', 'js/game/farm.js', 'js/game/night.js']) {
    const p = path.join(root, f); if (!fs.existsSync(p)) continue;
    try { vm.runInContext(fs.readFileSync(p, 'utf8'), ctx, {filename: f}); } catch (e) { if (f === 'js/art.js') console.log('art.js skipped: ' + e.message); else bad(f + ': ' + e.message); }
  }
  return {B: win.BB, store};
}
const DT = 50, TOL = {x: 0.25, lift: 0.3, f: 0.004, px: 0.05, py: 0.05, ps: 0.003};
// touch styles: each gets (view.guide, t, state) and returns 1 (press), -1 (lift) or 0
const STYLES = {
  touched: (G, t, m) => (G.sub === 'invite' && t - m.ph >= 400 || G.sub === 'in' && t - m.ph < 100) && !m.down ? 1 : G.sub === 'out' && m.down && t - m.ph >= 200 ? -1 : 0,
  early: (G, t, m) => G.sub === 'invite' && !m.down && t - m.ph >= 400 ? 1 : G.sub === 'in' && m.down && t - m.ph >= 1500 ? -1 : 0,
  never: () => 0,
  held: (G, t, m) => !m.once && t >= 3000 ? (m.once = 1) : 0,
  skipped: (G, t, m) => G.b >= 2 && G.sub === 'hold' && !m.sk ? (m.sk = 1, 9) : G.sub === 'invite' && !m.down && t - m.ph >= 400 ? 1 : G.sub === 'out' && m.down && t - m.ph >= 200 ? -1 : 0,
  skipInvite: (G, t, m) => G.b >= 1 && G.sub === 'invite' && t - m.ph >= 1000 && !m.sk ? (m.sk = 1, 9) : G.sub === 'invite' && !m.down && t - m.ph >= 1500 ? 1 : G.sub === 'out' && m.down ? -1 : 0,
};
const MAX = {};
function run(mins, style) {
  const {B} = load(), N = B.night, PT = B.TUNE.puff, len = mins * 60000, ev = {breath: [], puff: 0, black: -1, tap: 0, star: 0};
  B.on('breath', e => ev.breath.push(e)); B.on('catch', e => { if (e.kind === 'puff') ev.star++; });
  B.on('stage', d => { if (d.to === 'black' && ev.black < 0) ev.black = T; }); B.on('tap', () => ev.tap++);
  let T = 0; N.start({mins, field: 'meadow', fence: 'picket', now: 0, seed: 5, guide: true});
  const exp = B.breath.count(len, 1, N.endMs()), m = {down: false, ph: 0, sub: ''}, hist = {}, tag = mins + 'm ' + style;
  const chk = (k, id, v, q) => { const h = hist[k + id] || (hist[k + id] = []); h.push(v); if (h.length > 3) h.shift();
    if (h.length === 3) { const d2 = Math.abs(h[2] - 2 * h[1] + h[0]); if (d2 > (MAX[q] || 0)) MAX[q] = d2; if (d2 > TOL[q]) bad(tag + ' ' + k + ' jumps ' + d2.toFixed(4) + ' at ' + T + ' (' + m.sub + ')'); } };
  let guided = 0;
  for (T = 0; T <= len + 200; T += DT) {
    const v = N.tick(T); if (N.stage() === 'black') break;
    const G = v.guide; if (!G) { if (exp) bad(tag + ' no guide view'); break; }
    if (G.sub !== m.sub) { m.sub = G.sub; m.ph = T; }
    if (N.guiding()) { guided = T; const a = STYLES[style](G, T, m);
      if (a === 9) N.skip(T); else if (a === 1) { N.press(true, T); m.down = true; } else if (a === -1) { N.press(false, T); m.down = false; }
      if (T % 5000 === 0) N.tap(60, 60, T); }
    chk('f', '', G.f, 'f'); chk('px', '', G.x, 'px'); chk('py', '', G.y, 'py'); chk('ps', '', G.s, 'ps');
    const seen = {}; [v.sheep, v.next].forEach(s => { if (!s || s.id == null) return; seen[s.id] = 1; chk('x', s.id, s.x, 'x'); chk('lift', s.id, s.lift, 'lift'); });
    for (const k in hist) { const id = k.replace(/^(x|lift)/, ''); if ((k.startsWith('x') || k.startsWith('lift')) && !seen[id]) delete hist[k]; }   // off screen: a new run
    if (G.I < PT.Imin - 1e-9 || G.I > 1 + 1e-9) bad(tag + ' I out of range');
  }
  if (ev.black !== len) bad(tag + ' black at ' + ev.black + ' not ' + len);
  const n = ev.breath.length, stars = Math.min(PT.maxStars, Math.floor(exp / PT.per));
  if (n !== exp && !/skip/.test(style)) bad(tag + ' guided breaths ' + n + ' (want ' + exp + ')');
  if (style !== 'skipped' && style !== 'skipInvite' && ev.star !== stars) bad(tag + ' jar stars ' + ev.star + ' (want ' + stars + ')');
  if (ev.tap) bad(tag + ' field taps during the guide ' + ev.tap);
  const tch = ev.breath.filter(e => e.touched).length, sv = B.save.get();
  if (style === 'never' && tch) bad(tag + ' untouched breaths counted as touched');
  if (style === 'touched' && tch !== n) bad(tag + ' touched ' + tch + '/' + n);
  if ((sv.breaths || 0) !== tch) bad(tag + ' save.breaths ' + sv.breaths + ' != ' + tch);
  if (guided > len - N.endMs() - PT.tailMs + PT.introMs) bad(tag + ' guide runs into the tail ' + guided);
  return {n, stars: ev.star, tch, end: Math.round(guided / 1000)};
}
console.log('night  style       N  stars touched  guide-end');
for (const m of [3, 5, 10, 20, 60, 120]) for (const s of Object.keys(STYLES)) { const r = run(m, s);
  console.log(String(m).padStart(4) + 'm  ' + s.padEnd(10) + String(r.n).padStart(3) + String(r.stars).padStart(7) + String(r.tch).padStart(8) + String(r.end).padStart(9) + 's'); }
const {B: b0} = load(); const want = {3: 4, 5: 11, 10: 12, 20: 12};
for (const k in want) if (b0.breath.count(k * 60000, 1, Math.min(30000, k * 30000)) !== want[k]) bad('N for ' + k + ' min');
// hidden page: a 40 s gap mid-guide joins the current phase (one puff event, with at), and no sounds are replayed
{ const {B} = load(), N = B.night, pe = []; B.on('puff', e => pe.push(Object.assign({T}, e))); let T = 0;
  N.start({mins: 20, now: 0, seed: 2, guide: true}); for (T = 0; T <= 30000; T += 50) N.tick(T);
  const k = pe.length; T = 70000; N.tick(T); for (T = 70050; T <= 71000; T += 50) N.tick(T);
  const after = pe.slice(k); if (after.length !== 1 || !(after[0].at > 0 || after[0].state === 'invite')) bad('hidden page rejoin ' + JSON.stringify(after)); }
// guide off (comfort.puff false): no guide, the old curve
{ const {B} = load({bb_save: JSON.stringify({comfort: {puff: false}})}), N = B.night; N.start({mins: 20, now: 0, guide: true}); const v = N.tick(5000);
  if (v.guide || v.puff == null || N.guiding()) bad('guide off still guides'); if (!(v.veil > 0)) bad('veil off on Sleep'); }
// the veil never lets the frame brighten: veil alpha falls only while the sky darkens
{ const {B} = load(), N = B.night; N.start({mins: 20, now: 0, guide: true}); let pv = null, pl = null;
  for (let t = 1300; t < 20 * 60000; t += 2000) { const v = N.tick(t), L = B.luma(v.sky.mid), F = L * (1 - v.veil) + B.luma('#0b0d1e') * v.veil;
    if (pv != null && F > pl + 0.5) bad('frame brightens at ' + t + ' ' + pl.toFixed(1) + ' -> ' + F.toFixed(1)); pv = v.veil; pl = F; } }
console.log('max second difference per 50 ms: ' + Object.keys(MAX).map(k => k + ' ' + MAX[k].toFixed(4)).join(', '));
console.log('errs ' + errs);
process.exitCode = errs ? 1 : 0;

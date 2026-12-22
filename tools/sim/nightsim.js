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
const B0 = load().B;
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
// palette (spec 3 + 8.1.3): night keys <= 0x70 and blue largest; dusk keys (sun*, rim, gold*, sky keys before duskEnd) under the dusk caps
{ const {B} = load(); let n = 0, w = 0, nd = 0; const dk = k => /(^|\.)(sun|rim|gold|wool$|woolHi$|woolSh$|core$)/.test(k) && /sun|rim|gold/.test(k);
  const chk = (h, k) => { n++; if (dk(k)) { nd++; if (!B.darkOk(h, /core/i.test(k) ? 0x80 : 0, true) && !B.darkOk(h)) bad('dusk palette ' + k + ' ' + h); return; }
    if (!B.darkOk(h)) bad('palette ' + k + ' ' + h); else if (!/moon/i.test(k) && !B.darkOk(h, 0x50)) { w++; console.log('warn ' + k + ' ' + h + ' above 0x50'); } };
  const walk = (o, k) => { if (typeof o === 'string') { if (/^#[0-9a-f]{6}$/i.test(o)) chk(o, k); }
      else if (o && typeof o === 'object') for (const j in o) walk(o[j], k ? k + '.' + j : j); };
  if (B.PAL) walk(B.PAL, '');
  const SK = B.TUNE.sky; walk({sun: {core: SK.sun.core, rim: SK.sun.rim}, gold: B.TUNE.play.gold}, '');
  SK.keys.forEach(o => ['zen', 'mid', 'hor', 'ground', 'rim'].forEach(k => { if (!o[k]) return; n++;
    if (o.p < SK.duskEnd ? !B.darkOk(o[k], 0, true) : !B.darkOk(o[k])) bad('sky key p ' + o.p + ' ' + k + ' ' + o[k]); }));
  const warned = {};
  for (const f of B.PAL ? Object.keys(B.PAL) : ['meadow']) {   // sampled sky: limits per side of duskEnd, luma never rises
    const pal = (B.PAL && B.PAL[f]) || {sky: '#0b0d1e', skyLo: '#0d1024', ground: '#141834'}, last = {};
    for (let i = 0; i <= 1000; i++) { const p = i / 1000, o = B.skyAt(p, pal);
      for (const k of ['zen', 'mid', 'hor', 'ground', 'rim']) { const h = o[k]; if (!h) continue;
        if (p < SK.duskEnd ? !B.darkOk(h, 0, true) : !B.darkOk(h)) { bad(f + ' sky ' + k + ' p ' + p + ' ' + h); break; }
        const l = B.luma(h); if (last[k] != null && l > last[k] + 0.75) { if (p < SK.duskEnd) bad(f + ' sky ' + k + ' luma rises at p ' + p);
          else if (!warned[f + k]) { warned[f + k] = 1; console.log('warn ' + f + ' sky ' + k + ' luma rises ' + (l - last[k]).toFixed(1) + ' at p ' + p + ' (night side)'); } }
        last[k] = l; } } }
  console.log('palette colours ' + n + ' (dusk ' + nd + ')' + (B.PAL ? '' : ' (no BB.PAL yet)') + ', warnings ' + w); }
// gentle play (8.2): dream stars and golden sheep per timer with a perfect tapper; nothing interactive at or after endP
function playNight(mins, seed, tapper, save) {
  const {B, store} = load(save ? {bb_save: JSON.stringify(save)} : null), N = B.night, P = B.TUNE.play, ev = [];
  B.on('special', d => ev.push({e: 'special', kind: d.kind, p: N.tick ? null : 0})); B.on('catch', d => ev.push({e: 'catch', kind: d.kind, n: d.n}));
  B.on('const', d => ev.push({e: 'const', id: d.id}));
  N.start({mins, field: 'meadow', fence: 'picket', now: 0, seed}); const len = mins * 60000; let gold = 0, gMin = 1e9, late = 0, inter = 0, sitMax = 0, v;
  for (let t = 0; t <= len + 100; t += 100) {
    const k = ev.length; v = N.tick(t); if (v.stage === 'black') break;
    for (let i = k; i < ev.length; i++) { ev[i].p = t / len; ev[i].n = N.state().n; if (ev[i].e === 'special' && t / len >= P.endP) late++;
      if (ev[i].e === 'special' && /capless|stubborn/.test(ev[i].kind) && t / len >= 0.5) bad(mins + 'm ' + ev[i].kind + ' after p 0.5'); }
    if (v.sheep && v.sheep.kind === 'stubborn' && v.sheep.sit) sitMax = Math.max(sitMax, t - N.state().sitT);
    if (v.sheep && v.sheep.kind === 'gold' && !gold) { gold = 1; gMin = N.state().gcyc; }
    const dr = N.state().dr; if (t / len >= P.endP && ((dr && dr.cT == null && t - dr.t < dr.fall) || (v.sheep && v.sheep.kind === 'gold' && !N.state().gHit))) inter++;
    if (!tapper) continue;
    const e0 = ev.length;
    if (v.dream.length && v.dream[0].glide === 0 && t % 700 === 0) N.tap(v.dream[0].x, v.dream[0].y, t);
    if (v.sheep && v.sheep.kind === 'gold' && t % 900 === 0) N.tap(v.sheep.x, v.sheep.y - 6, t);
    if (v.sheep && v.sheep.kind === 'capless' && v.sheep.capDrop === 0 && v.sheep.phase === 'in' && t % 500 === 0) N.tap(v.sheep.x, v.sheep.y - 6, t);
    if (v.sheep && v.sheep.kind === 'stubborn' && v.sheep.sit === 2 && t % 700 === 0) N.tap(v.sheep.x, v.sheep.y - 6, t);
    if (t / len >= P.endP && t % 300 === 0) { N.tap(60, 150, t); if (v.sheep) N.tap(v.sheep.x, v.sheep.y - 6, t);
      for (let i = e0; i < ev.length; i++) if (ev[i].e === 'catch') inter++; }
  }
  if (late) bad(mins + 'm special after endP'); if (inter) bad(mins + 'm catch after endP');
  if (gold && gMin < P.gold.minMs) bad('golden sheep too fast ' + gMin);
  const sb = ev.filter(e => e.e === 'special' && e.kind === 'stubborn');
  if (sb.length > P.stubborn.max) bad('too many stubborn ' + sb.length);
  sb.forEach((e, i) => { if (i && e.n - sb[i - 1].n < 2) bad('two stubborn in a row'); });
  if (!tapper && sitMax > P.stubborn.waitMs + 300) bad('stubborn sat ' + sitMax);
  return {S: N.state(), ev, save: JSON.parse(store.bb_save), B, sitMax};
}
console.log('timer  dream(spec)  caught  gold%  (perfect tapper, 20 seeds)');
for (const m of [10, 20, 30, 45]) { let d = 0, c = 0, g = 0, gc = 0, mn = 99; const R = 20;
  for (let s = 1; s <= R; s++) { const r = playNight(m, s, true), S = r.S;
    d += S.spawned.dream; c += S.caught.dream; g += S.spawned.gold; gc += S.caught.gold; mn = Math.min(mn, S.spawned.dream);
    if (S.spawned.gold > 1) bad('two golden sheep');
    const want = S.caught.dream + 3 * S.caught.gold; if (r.save.jar !== Math.min(24, want)) bad(m + 'm jar ' + r.save.jar + ' want ' + want);
    if (r.save.gold !== S.caught.gold) bad('gold total not saved'); }
  const n = B0.TUNE.play.dream.n[m];
  console.log(String(m).padStart(3) + 'm ' + (d / R).toFixed(1).padStart(8) + '(' + n + ')' + (c / R).toFixed(1).padStart(8) + String(Math.round(g / R * 100)).padStart(6) + '%  min ' + mn + '  gold caught ' + gc + '/' + g);
  if (mn < n - 1) bad(m + 'm dream stars ' + mn + ' < ' + n);
  if (c !== d || gc !== g) bad(m + 'm perfect tapper missed some'); }
{ const r = playNight(20, 5, false); if (r.save.jar || r.S.caught.dream) bad('jar filled without taps'); }
console.log('timer  capless  capped  stubborn  nudged  untapped sit s  (20 seeds)');
for (const m of [10, 20, 30, 45]) { let a = 0, b = 0, c = 0, d = 0, w = 0; const R = 20;
  for (let s = 1; s <= R; s++) { const r = playNight(m, s, true), S = r.S;
    a += S.spawned.capless; b += S.caught.cap; c += S.spawned.stubborn; d += S.caught.stubborn;
    if (r.save.caps !== S.caught.cap) bad('caps not saved');
    const u = playNight(m, s, false); w = Math.max(w, u.sitMax); if (u.save.caps) bad('caps without taps'); }
  console.log(String(m).padStart(3) + 'm ' + (a / R).toFixed(1).padStart(9) + (b / R).toFixed(1).padStart(8) + (c / R).toFixed(1).padStart(10) + (d / R).toFixed(1).padStart(8) + (w / 1000).toFixed(1).padStart(14));
  if (b !== a || d !== c) bad(m + 'm perfect tapper missed a capless or stubborn sheep'); }
// full jar -> constellation at night's end; next night shows its stars; after all six a plain star
{ let r = playNight(10, 2, true, {jar: 23}); if (!(r.save.consts.length === 1 && r.save.consts[0] === 'sheep' && r.save.jar === 0)) bad('constellation roll ' + JSON.stringify(r.save));
  if (!r.ev.some(e => e.e === 'const' && e.id === 'sheep')) bad('no const event');
  const {B} = load({bb_save: JSON.stringify(r.save)}); B.night.start({mins: 10, now: 0, seed: 1}); const v = B.night.tick(330000);
  const cs = v.stars.filter(s => s.c === 'sheep'); if (cs.length !== B.night.CONST.sheep.length || !cs.every(s => s.a > 0)) bad('constellation stars ' + cs.length);
  r = playNight(10, 2, true, {jar: 23, consts: B0.TUNE.play.consts.slice()}); if (r.save.extraStars !== 1 || r.save.jar !== 0) bad('plain extra star ' + JSON.stringify(r.save));
  for (const id of B0.TUNE.play.consts) if (!B.night.CONST[id]) bad('no shape for ' + id); }
console.log('errs ' + errs); process.exit(errs ? 1 : 0);

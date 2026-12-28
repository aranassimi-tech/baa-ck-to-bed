// Breath sim (docs/breath-v3.md, Build 23 "As built"): node tools/sim/breathsim.js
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
// the curves may turn sharply only where the design turns them: ease() starts and ends a phase at 0.35 of its mean speed (the Director's
// "movement shows at once", docs/breath-v3.md), so f's second difference may reach 0.35 * DT / (shortest planned phase, 2 s at ts 1);
// a press or a lift turns Puff at once (that is the point), so there only the value is checked: no step bigger than his fastest speed
const DT = 50, TOL = {x: 0.25, lift: 0.3, f: 0.35 * DT / 2000 * 1.2, px: 0.05, py: 0.05, ps: 0.35 * DT / 2000 * 1.2 * 0.8}, STEP = {f: 0.04, ps: 0.035};
const XSTEP = 2;   // the sheep's fastest step per 50 ms (walking up, or leaving the fence top as Puff lets go)
let rs = 7; const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
// touch styles: each gets (view.guide, t, state) and returns 1 (press), -1 (lift), 9 (skip) or 0
const STYLES = {
  never: () => 0,
  follow: (G, t, m) => !m.down && t - m.u >= 5000 && t > 15500 ? 1 : m.down && t - m.d >= 3500 ? -1 : 0,                 // breathes 3.5 in, 5 out all along
  slow: (G, t, m) => !m.down && t - m.u >= 12000 && t > 15500 ? 1 : m.down && t - m.d >= 12000 ? -1 : 0,                // the longest case: presses held past the cap, long outs
  random: (G, t, m) => rnd() < (m.down ? 0.012 : 0.008) ? (m.down ? -1 : 1) : 0,                                         // presses at any moment
  spam: (G, t, m) => t > 15500 && t < 17500 ? (m.down ? -1 : 1) : 0,                                                    // tap spam: one breath, not eight
  short: (G, t, m) => !m.down && t - m.u >= 6000 && t > 15500 ? 1 : m.down && t - m.d >= 750 ? -1 : 0,                   // lets go far too early: every sheep still gets over
  held: (G, t, m) => !m.once && t >= 3000 ? (m.once = 1) : 0,                                                           // a thumb down from the intro on
  skipped: (G, t, m) => G.b >= 2 && G.sub === 'hold' && !m.sk ? (m.sk = 1, 9) : 0,
  skipIntro: (G, t, m) => G.sub === 'intro' && t >= 1500 && !m.sk ? (m.sk = 1, 9) : 0,
};
const MAX = {};
function run(mins, style, o) {
  o = o || {}; const {B} = load(o.ls), N = B.night, PT = B.TUNE.puff, len = o.ms || mins * 60000, ev = {breath: [], puff: [], black: -1, tap: 0, star: 0, words: {}, hop: []}, PS = PT.sheep, sx = {}, sb = {}, sm = {}, hmax = {};
  B.on('breath', e => ev.breath.push(Object.assign({T}, e))); B.on('hop', () => ev.hop.push(T)); B.on('catch', e => { if (e.kind === 'puff') ev.star++; }); B.on('puff', e => ev.puff.push(Object.assign({T}, e)));
  B.on('stage', d => { if (d.to === 'black' && ev.black < 0) ev.black = T; }); B.on('tap', () => ev.tap++);
  let T = 0; N.start({mins, ms: o.ms, field: 'meadow', fence: 'picket', now: 0, seed: 5, guide: true}); rs = 7;
  const ts = o.ms ? Math.min(1, len / 600000) : 1, exp = B.breath.count(len, ts, N.endMs()), m = {down: false, d: -1e9, u: -1e9, sub: '', turn: -1e9}, hist = {}, tag = (o.tag || mins + 'm') + ' ' + style;
  const chk = (k, id, v, q) => { const h = hist[k + id] || (hist[k + id] = []); h.push(v); if (h.length > 3) h.shift();
    if (STEP[q] && h.length >= 2 && Math.abs(h[h.length - 1] - h[h.length - 2]) > STEP[q]) bad(tag + ' ' + k + ' steps ' + Math.abs(h[h.length - 1] - h[h.length - 2]).toFixed(4) + ' at ' + T + ' (' + m.sub + ')');
    if (h.length === 3 && T - m.turn > 2 * DT * ts) { const d2 = Math.abs(h[2] - 2 * h[1] + h[0]); if (d2 > (MAX[q] || 0)) MAX[q] = d2; const down = q === 'lift' && h[2] === 0 && h[1] < 0.5,   // the last half pixel of a touch-down
        fast = style === 'short' && (q === 'lift' || q === 'x') ? 1.1 : 1;   // the 2 s in, the shortest there is
      if (d2 > TOL[q] * fast && !down) bad(tag + ' ' + k + ' jumps ' + d2.toFixed(4) + ' at ' + T + ' (' + m.sub + ')'); } };
  let guided = 0;
  const dt = DT * ts;   // test nights: the same steps in the night's own time
  for (T = 0; T <= len + 200; T += dt) {
    const v = N.tick(T); if (N.stage() === 'black') break;
    const G = v.guide; if (!G) { if (exp) bad(tag + ' no guide view'); break; }
    if (G.sub !== m.sub || G.mode !== m.mode) { if (G.mode === 'follow' || m.mode === 'follow') m.turn = T; m.sub = G.sub; m.mode = G.mode; }   // a turn your press or its cap made
    if (G.word) ev.words[G.word.k] = (ev.words[G.word.k] || 0) + 1;
    if (N.guiding()) { guided = T; const a = STYLES[style](G, T / ts, m);
      if (a === 9) N.skip(T); else if (a === 1) { N.press(true, T); m.down = true; m.d = T / ts; m.turn = T; } else if (a === -1) { N.press(false, T); m.down = false; m.u = T / ts; m.turn = T; }
      if (T % 5000 === 0) N.tap(60, 60, T); }
    else if (m.down) { N.press(false, T); m.down = false; }
    chk('f', '', G.f, 'f'); chk('px', '', G.x, 'px'); chk('py', '', G.y, 'py'); chk('ps', '', G.s, 'ps');
    const seen = {}; [v.sheep, v.next].forEach(s => { if (!s || s.id == null) return; seen[s.id] = 1; chk('x', s.id, s.x, 'x'); chk('lift', s.id, s.lift, 'lift'); });
    for (const k in hist) { const id = k.replace(/^(x|lift)/, ''); if ((k.startsWith('x') || k.startsWith('lift')) && !seen[id]) delete hist[k]; }   // off screen: a new run
    if (G.I < PT.Imin - 1e-9 || G.I > 1 + 1e-9) bad(tag + ' I out of range');
    if (!(G.held >= 0 && G.held <= 1) || !(G.fa >= 0 && G.fa <= 1) || !(G.zz && G.zz.a >= 0 && G.zz.a <= 1)) bad(tag + ' guide view out of range (held ' + G.held + ') at ' + T);
    // Build 24: the sheep jumps with the breath. A sheep on every guided breath; its lift moves only the way Puff's fullness moves (up
    // as he fills, still in a hold, down as he empties) and is 0 while he is nearly empty; x never runs backwards or jumps; one sheep
    // moving at a time; never touching Puff, his cloud or the pillow.
    const s = v.sheep, nx = v.next, gm = G.mode !== 'settle' && G.mode !== 'drift' && G.ph !== 'settle' && G.ph !== 'drift';
    [s, nx].forEach(q => { if (!q) return; const p0 = sx[q.id]; if (p0 != null && (q.x < p0 - 1e-9 || q.x - p0 > XSTEP)) bad(tag + ' sheep x ' + (q.x < p0 ? 'backwards ' : 'jumps ') + (q.x - p0).toFixed(3) + ' at ' + T); sx[q.id] = q.x; });
    if (gm && G.sub === 'in' && s) sb[G.b] = 1;
    if (gm && s && s.fly && Math.abs(s.x - 65) < 7 && s.lift < 8) bad(tag + ' a small hop too low over the fence ' + s.lift.toFixed(1) + ' at ' + T);
    if (gm && s) { if (!s.fly && !sm.fly && s.id === sm.id && sm.f != null) { const df = G.f - sm.f, dl = s.lift - sm.lift; if (df * dl < -1e-9 || (Math.abs(df) < 1e-12 && Math.abs(dl) > 1e-9)) bad(tag + ' sheep lift against Puff (df ' + df.toFixed(4) + ' dl ' + dl.toFixed(4) + ') at ' + T + ' ' + G.sub); }
      if (!s.fly && s.lift > 0.05 && G.f <= PS.fl + 1e-9) bad(tag + ' sheep aloft with Puff empty at ' + T);
      if (G.sub === 'hold') hmax[G.b] = Math.max(hmax[G.b] || 0, s.lift);
      if (190 - s.lift - 15 < G.y + 8 || 190 > PT.pillow.y - PT.pillow.h / 2) bad(tag + ' sheep touches Puff or the pillow at ' + T); }
    sm.id = s ? s.id : null; sm.fly = !!(s && s.fly); sm.f = G.f; sm.lift = s ? s.lift : 0;
    if (s && nx && s.a > 0.99 && nx.a > 0.1) bad(tag + ' two sheep moving at ' + T);
  }
  const hb = {}; ev.hop.forEach(h => { const i = ev.breath.filter(e => e.T < h).length; if (i < ev.breath.length) hb[i] = (hb[i] || 0) + 1; });
  for (let i = 0; i < ev.breath.length; i++) { if ((hb[i] || 0) > (style === 'spam' || style === 'random' ? 5 : 1)) bad(tag + ' breath ' + i + ' hops ' + hb[i]);
    if (!hb[i] && /never|follow|slow|held|short/.test(style) && !(o.ms && style !== 'never')) bad(tag + ' breath ' + i + ' no hop'); if (!sb[i]) bad(tag + ' breath ' + i + ' no sheep'); }
  if (style === 'never') for (const i in hmax) if (hmax[i] < 0.95 * PS.lift) bad(tag + ' hold lift ' + hmax[i].toFixed(1));
  if (ev.black !== len) bad(tag + ' black at ' + ev.black + ' not ' + len);
  if (style === 'spam') { const q = ev.puff.filter(e => e.mark && e.T >= 15500 * ts && e.T < 17600 * ts); if (q.length > 1) bad(tag + ' tap spam rings ' + q.length + ' marks'); }
  const n = ev.breath.length, stars = Math.min(PT.maxStars, Math.floor(n / PT.per));
  if (n !== exp && !/skip/.test(style) && style !== 'slow') bad(tag + ' guided breaths ' + n + ' (want ' + exp + ')');
  if (style === 'slow' && exp && (n > exp || n < Math.min(exp, PT.minN))) bad(tag + ' slow breather got ' + n + ' of ' + exp);   // too slow for a short night: Puff hands over early, on time
  if (ev.star !== stars) bad(tag + ' jar stars ' + ev.star + ' (want ' + stars + ')');
  if (ev.tap) bad(tag + ' field taps during the guide ' + ev.tap);
  const tch = ev.breath.filter(e => e.touched).length, sv = B.save.get();
  if (style === 'never' && tch) bad(tag + ' untouched breaths counted as touched');
  if (style === 'follow' && exp && tch < n - 1) bad(tag + ' touched ' + tch + '/' + n);
  if ((sv.breaths || 0) - (o.b0 || 0) !== tch) bad(tag + ' save.breaths ' + sv.breaths + ' != ' + tch);
  if (guided > len - N.endMs() - PT.tailMs * ts) bad(tag + ' guide runs into the tail ' + guided);
  const gp = ev.puff.filter(e => e.T <= guided + DT);   // marks: tok only as an in starts, bell only as an out starts, never at the top
  gp.forEach(e => { if (e.mark === 'bell' && e.state !== 'out' || e.mark === 'tok' && e.state !== 'in' || e.state === 'hold' && e.mark) bad(tag + ' ' + e.mark + ' on ' + e.state); });
  const outs = gp.filter(e => e.state === 'out' && !(style === 'spam' && !e.mark && e.T >= 15500 * ts && e.T < 17600 * ts)).length, bells = gp.filter(e => e.mark === 'bell').length; if (outs !== bells) bad(tag + ' outs ' + outs + ' bells ' + bells);
  const holds = gp.filter(e => e.state === 'hold').map(e => e.ms / ts);
  if (exp && !/skip/.test(style) && !o.ms) { if (Math.abs(holds[0] - 2000) > 1) bad(tag + ' first hold ' + holds[0]);
    if (style !== 'slow' && style !== 'random' && n === PT.N && Math.abs(holds[holds.length - 1] - 7000) > 1) bad(tag + ' last hold ' + holds[holds.length - 1]);
    for (let i = 1; i < holds.length; i++) if (holds[i] < holds[i - 1] - 1) bad(tag + ' the hold shrinks ' + holds.join(','));
    if (!ev.words.rule || !ev.words.in || !ev.words.hold || !ev.words.out) bad(tag + ' words ' + JSON.stringify(ev.words)); }
  if (style === 'follow' && exp && (!ev.words.press || !ev.words.letgo)) bad(tag + ' press words ' + JSON.stringify(ev.words));
  return {n, stars: ev.star, tch, end: Math.round(guided / 1000), holds: holds.map(h => (h / 1000).toFixed(1)).join(' '), words: ev.words};
}
console.log('night  style       N  stars touched  guide-end  holds');
for (const m of [3, 5, 10, 20, 60, 120]) for (const s of Object.keys(STYLES)) { const r = run(m, s);
  console.log(String(m).padStart(4) + 'm  ' + s.padEnd(10) + String(r.n).padStart(3) + String(r.stars).padStart(7) + String(r.tch).padStart(8) + String(r.end).padStart(9) + 's  ' + r.holds); }
for (const ms of [60000, 120000, 300000]) for (const s of ['never', 'follow', 'random']) run(0, s, {ms, tag: 'test ' + ms / 1000 + 's'});   // test speed (?t=, ts < 1)
const {B: b0} = load(); const want = {3: 4, 5: 10, 10: 12, 20: 12};
for (const k in want) if (b0.breath.count(k * 60000, 1, Math.min(30000, k * 30000)) !== want[k]) bad('N for ' + k + ' min ' + b0.breath.count(k * 60000, 1, Math.min(30000, k * 30000)));
// a returning player (night 2 and on): the words still show on the first two breaths
{ const ls = {bb_save: JSON.stringify({nights: 7, breaths: 40})}, r = run(20, 'never', {ls, tag: 'returning', b0: 40});
  if (!r.words.in || !r.words.hold || !r.words.rule || !r.words.press) bad('returning player gets no words ' + JSON.stringify(r.words)); }
// the hold grows 2 -> 7 s, never pressed: the plan; pressed: the lead from breath 5 to 4-7-8
{ const r = run(20, 'never', {tag: 'plan'}), h = r.holds.split(' ').map(Number); if (h[0] !== 2 || h[h.length - 1] !== 7 || h.length !== 12) bad('plan holds ' + r.holds); }
{ const r = run(20, 'follow', {tag: 'lead'}), h = r.holds.split(' ').map(Number); if (h[1] !== 2 || h[h.length - 1] !== 7) bad('lead holds ' + r.holds); }
// hidden page: a 40 s gap mid-guide joins the current phase (one puff event, with at), and no sounds are replayed
{ const {B} = load(), N = B.night, pe = []; B.on('puff', e => pe.push(Object.assign({T}, e))); let T = 0;
  N.start({mins: 20, now: 0, seed: 2, guide: true}); for (T = 0; T <= 30000; T += 50) N.tick(T);
  const k = pe.length; T = 70000; N.tick(T); for (T = 70050; T <= 71000; T += 50) N.tick(T);
  const after = pe.slice(k); if (after.length !== 1 || !(after[0].at > 0) || after[0].mark) bad('hidden page rejoin ' + JSON.stringify(after)); }
// guide off (comfort.puff false): no guide, the old curve
{ const {B} = load({bb_save: JSON.stringify({comfort: {puff: false}})}), N = B.night; N.start({mins: 20, now: 0, guide: true}); const v = N.tick(5000);
  if (v.guide || v.puff == null || N.guiding()) bad('guide off still guides'); if (!(v.veil > 0)) bad('veil off on Sleep'); }
// the veil never lets the frame brighten: veil alpha falls only while the sky darkens (play.js adds veilF * f on top while Puff fills)
{ const {B} = load(), N = B.night; N.start({mins: 20, now: 0, guide: true}); let pl = null;
  for (let t = 1300; t < 20 * 60000; t += 2000) { const v = N.tick(t), L = B.luma(v.sky.mid), F = L * (1 - v.veil) + B.luma('#0b0d1e') * v.veil;
    if (pl != null && F > pl + 0.5) bad('frame brightens at ' + t + ' ' + pl.toFixed(1) + ' -> ' + F.toFixed(1)); pl = F; } }
// a reload mid-guide goes back to the moon screen (no save.run yet); a reload after it resumes with drift breaths, black on time
{ const {B} = load(), N = B.night; N.start({mins: 10, now: 0, seed: 3, guide: true}); let T = 0; for (; T < 40000; T += 50) N.tick(T);
  if (B.save.get().run && B.save.get().run.p > 0.05) bad('save.run mid-guide'); for (; T < 330000; T += 50) N.tick(T);
  const r = B.save.get().run; if (!r) bad('no save.run after the guide'); else { const {B: B2} = load({bb_save: JSON.stringify(B.save.get())}), N2 = B2.night; let bl = -1;
    B2.on('stage', d => { if (d.to === 'black' && bl < 0) bl = T; }); N2.resume(r, 340000);
    for (T = 340000; T <= 600200; T += 50) { const v = N2.tick(T); if (N2.stage() === 'black') break; if (!v.guide || N2.guiding()) { bad('resume: no drift view'); break; } }
    if (bl !== 600000) bad('resume black at ' + bl); } }
console.log('max second difference per 50 ms: ' + Object.keys(MAX).map(k => k + ' ' + MAX[k].toFixed(4)).join(', '));
console.log('errs ' + errs);
process.exitCode = errs ? 1 : 0;

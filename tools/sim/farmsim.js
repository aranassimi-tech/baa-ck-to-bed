// Farm sim: node tools/sim/farmsim.js  -> loads js/core.js + js/game/farm.js headlessly. Rules (offline share and cap, clock-back,
// rested bonus, flock and gold bonuses, helper cap, unlock order, 05:00 lock, v2 save) and the pace table of spec 10.3 (Gus's player:
// 2 sessions a day, taps 40% of the time at 1.5 taps/s, buys the best-value helper, saves when the next unlock is under 60 s away).
const fs = require('fs'), path = require('path'), vm = require('vm'), root = path.join(__dirname, '..', '..');
let errs = 0; const bad = m => { console.log('ERR ' + m); errs++; };
function load(save) {
  const store = save ? {bb_save: JSON.stringify(save)} : {};
  const win = {localStorage: {getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }}};
  const ctx = vm.createContext({window: win, console, Math, Date, JSON, Object, String, Number, Array, parseInt, Infinity});
  for (const f of ['js/core.js', 'js/game/farm.js']) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, {filename: f});
  return {B: win.BB, store};
}
const near = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b));
const at = (d, h, m) => new Date(2027, 0, d, h, m || 0).getTime();
// ---- rules ----
{ const {B} = load({v: 2, nights: 0}), F = B.farm, T = B.TUNE.farm, f = B.save.get().farm;
  if (B.save.get().v !== 3 || f.wool || f.own.lamb || !(Math.abs(f.last - Date.now()) < 5000)) bad('v2 save -> v3 empty farm, last = now');
  f.own.lamb = 10; f.own.dog = 2; f.last = at(1, 8); const r = 10 * 0.1 + 2 * 0.5;
  if (!near(F.rate(), r)) bad('rate ' + F.rate());
  let o = F.open(at(1, 9)); if (!near(o.gain, r * 0.25 * 3600) || o.rested) bad('offline 1 h ' + JSON.stringify(o));
  o = F.open(at(2, 9)); if (!near(o.gain, r * 0.25 * 8 * 3600)) bad('offline cap 8 h ' + o.gain);
  const w0 = B.save.get().farm.wool; F.collect(); if (!near(B.save.get().farm.wool - w0, r * 0.25 * 9 * 3600)) bad('collect');
  o = F.open(at(2, 7)); if (o.gain !== 0 || B.save.get().farm.last !== at(2, 7)) bad('clock back gives 0 and resets last');
  B.save.set({nights: 1}); o = F.open(at(2, 8)); if (!o.rested || !near(o.gain, r * 1.5 * (1 + T.flockK) * 0.25 * 3600)) bad('rested x1.5 with 1 dream sheep ' + JSON.stringify(o));
  o = F.open(at(2, 9)); if (o.rested) bad('rested twice');
  B.save.set({nights: 30, gold: 50}); if (!near(F.rate(), r * (1 + 12 * T.flockK))) bad('flock bonus capped at 12');
  if (!near(F.tapValue(), (1 + 0.02 * F.rate()) * (1 + 20 * T.goldK))) bad('gold bonus capped at 20');
  const fm = B.save.get().farm; fm.wool = 1e12; for (let i = 0; i < 15; i++) F.buy('loom');
  if (fm.own.loom !== 10 || F.price('loom') !== Infinity || F.buy('loom')) bad('helpers cap at 10');
  if (F.unlock('fields', 'hilltop')) bad('unlock out of order'); if (!F.unlock('fences', 'stone') || !F.unlock('fields', 'hilltop')) bad('unlock in order');
  if (!B.unlocks.has('fields', 'hilltop') || F.unlock('fences', 'stone')) bad('unlock saved once');
  fm.last = at(3, 10); const t0 = F.tick(at(3, 10, 0) + 1000); if (!near(t0, F.rate())) bad('tick 1 s at full rate');
  const t1 = F.tick(at(3, 12)); if (!near(t1, F.rate() * 5 + F.rate() * 0.25 * (7200 - 1 - 5))) bad('long tick gap counts as away');
  if (F.tick(at(3, 11)) !== 0) bad('tick clock back');
  F.lockFromNight(at(3, 23)); if (!F.shut(at(3, 23, 30)) || !F.shut(at(4, 4, 59)) || F.shut(at(4, 5))) bad('lock until 05:00');
  F.lockFromNight(at(5, 2)); if (!F.shut(at(5, 4)) || F.shut(at(5, 5, 1))) bad('a 02:00 night locks until 05:00 that morning');
  if (F.fmt(950) !== '950' || F.fmt(12400) !== '12.4k' || F.fmt(3.1e6) !== '3.1M') bad('fmt');
  let ev = 0; ['wool', 'buy', 'unlock'].forEach(k => B.on(k, () => ev++)); fm.wool = 1e9; F.tap(at(6, 9)); F.buy('dog'); F.unlock('fences', 'hedge'); if (ev !== 3) bad('events ' + ev); }
// ---- pace (spec 10.3 table) ----
function run(act, tapShare, rested, f0, label) {
  const {B} = load({v: 2, nights: f0}), F = B.farm, T = B.TUNE.farm, f = () => B.save.get().farm, got = {}; let maxR = 0;
  B.save.get().farm.last = at(1, 7, 59);
  for (let day = 1; day <= 30; day++) {
    for (const [h, m] of [[8, 0], [14, 0]]) {
      let now = at(day, h, m); if (F.shut(now)) bad(label + ' shut at ' + h + ':00');
      F.open(now); F.collect(); let tp = 0;
      for (let s = 0; s < act; s++) {
        now += 1000; F.tick(now);
        if (s < act * tapShare) { tp += 1.5; while (tp >= 1) { F.tap(now); tp--; } }
        const nx = T.order.find(o => !B.unlocks.has(o[0], o[1]));
        if (nx && F.unlock(nx[0], nx[1])) got[nx[1]] = day + (h > 12 ? 'b' : 'a');
        const nc = nx && (B.CATALOG[nx[0]].find(o => o.id === nx[1]).cost - f().wool);
        let bi = null, bv = 0; T.helpers.forEach(hp => { const p = F.price(hp.id), v = hp.rate / p; if (p <= f().wool && v > bv) { bv = v; bi = hp.id; } });
        if (bi && !(nc != null && nc < F.rate() * 60)) F.buy(bi);
      }
      maxR = Math.max(maxR, F.rate());
    }
    F.lockFromNight(at(day, 23)); if (!F.shut(at(day, 23, 30))) bad(label + ' not shut after a night starts');
    if (rested) B.save.set({nights: B.save.get().nights + 1});
  }
  const own = T.helpers.map(h => f().own[h.id]);
  if (own.some(n => n > T.helperMax)) bad(label + ' helper over cap');
  if (maxR > 406 * (1 + 12 * T.flockK) + 1e-6) bad(label + ' runaway rate ' + maxR);
  console.log(label.padEnd(18) + T.order.map(o => (o[1] + ' ' + (got[o[1]] || '-')).padEnd(13)).join('') + 'own ' + own.join('/') + '  rate ' + maxR.toFixed(0));
  return got;
}
const dayOf = g => g ? parseInt(g) : 99;
const a = run(300, 0.4, true, 0, '5min x2 rested'), b = run(300, 0.4, false, 0, '5min x2 no-sleep');
run(120, 0.5, true, 0, '2min x2 rested'); run(900, 0.3, true, 0, '15min x2 rested'); const v = run(300, 0.4, true, 12, 'veteran 12 sheep');
if (dayOf(a.moongate) < 12 || dayOf(a.moongate) > 18) bad('sleeper pace: moon gate on day ' + a.moongate + ' (want about 15)');
if (dayOf(b.moongate) <= dayOf(a.moongate)) bad('not sleeping should be slower');
if (dayOf(v.moongate) < 10) bad('veteran blitz: moon gate on day ' + v.moongate);
if (dayOf(a.stone) > 1 || dayOf(a.hilltop) > 1) bad('first unlocks should land on day 1');
console.log('errs ' + errs); process.exit(errs ? 1 : 0);

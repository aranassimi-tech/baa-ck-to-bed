// Farm sim: node tools/sim/farmsim.js  -> loads js/core.js (+ js/game/farm.js, farmgoals.js) headlessly. Checks the v4 save, migration
// from Build 13, fmt, badges, prize prices and the farm's day/night cycle, then runs Gus's v2.1 pace players on S21 (spec 11.14).
const fs = require('fs'), path = require('path'), vm = require('vm'), root = path.join(__dirname, '..', '..');
let errs = 0; const bad = m => { console.log('ERR ' + m); errs++; };
function load(save, seed) {   // seed: a seeded Math.random inside the game (crits, events, quests)
  const store = save ? {bb_save: JSON.stringify(save)} : {};
  const win = {localStorage: {getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }}};
  const M2 = Object.create(Math); if (seed) { let x = seed; M2.random = () => (x = (x * 16807) % 2147483647) / 2147483647; }
  const ctx = vm.createContext({window: win, console, Math: M2, Date, JSON, Object, String, Number, Array, parseInt, Infinity, Set});
  for (const f of ['js/core.js', 'js/game/farm.js', 'js/game/farmgoals.js']) if (fs.existsSync(path.join(root, f))) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, {filename: f});
  return {B: win.BB, store};
}
const near = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b));
const at = (d, h, m) => new Date(2027, 0, d, h, m || 0).getTime();
// ---- v4 interface in core.js (spec 11.13, 11.16); the Build 13 (v3) rule checks were retired with the v3 save ----
const dayOf = g => g ? parseInt(g) : 99;
{ const {B} = load(null), F = B.farm, T = B.TUNE.farm21, f = B.save.get().farm;
  if (B.save.get().v !== 4 || f.wool || f.start !== B.dayOf(Date.now()) || Object.keys(f.own).length !== 8 || !(Math.abs(f.last - Date.now()) < 5000)) bad('new save: v4 empty farm, last = now');
  if (F.fmt(950) !== '950' || F.fmt(12400) !== '12.4k' || F.fmt(3.1e6) !== '3.1M' || F.fmt(4.2e9) !== '4.2B' || F.fmt(7.7e12) !== '7.7T' || F.fmt(5e15) !== '5.0Qa' || F.fmt(1.2e18) !== '1.2Qi') bad('fmt');
  const nA = F.achList().length; if (nA !== 23 || new Set(F.achList().map(a => a.id)).size !== nA) bad(nA + ' badges (want 23 with unique ids, mechanics fix 4)');
  const sz = F.season(new Date(2027, 0, 1).getTime()); B.save.get().farm.start = '2026-12-10';
  const s2 = F.season(new Date(2026, 11, 24, 12).getTime()); if (s2.id !== T.year.seasons[2] || s2.i !== 2 || s2.day !== 1 || s2.daysLeft !== 6) bad('season calendar ' + JSON.stringify(s2));
  for (const u of T.unlocks) { const c = B.CATALOG[u[0]].find(o => o.id === u[1]); if (!c || c.cost !== u[2]) bad('catalog cost ' + u[1]); }
  const K = T.clock, ph = h => F.dayPhase(new Date(2027, 0, 3, Math.floor(h), Math.round((h % 1) * 60)).getTime()).part;
  if (ph(K.dawn + 0.1) !== 'dawn' || ph(K.day + 0.1) !== 'day' || ph(12) !== 'day' || ph(K.dusk + 0.1) !== 'dusk' || ph(K.night + 0.1) !== 'night' || ph(2) !== 'night') bad('dayPhase parts');
  const dp = F.dayPhase(new Date(2027, 0, 3, 1).getTime()); if (dp.part !== 'night' || !(Math.abs(dp.t - (1 + 24 - K.night) / (24 - K.night + K.dawn)) < 1e-9)) bad('dayPhase t at 01:00 ' + JSON.stringify(dp));
  const tp = F.tap(0, 60, 150); if ((tp && typeof tp === 'object' && !('sheep' in tp)) || F.canNewSeason || F.newSeason) bad('v2.1 form: tap shape, no prestige'); }
{ const {B} = load({v: 3, nights: 5, unlocked: {fields: ['meadow', 'hilltop'], fences: ['picket', 'stone', 'hedge']},
    farm: {wool: 900, total: 5000, own: {lamb: 10, dog: 5, wheel: 3}, last: 123, seenNight: 4, tours: ['grass']}});
  const s = B.save.get(), f = s.farm, T = B.TUNE.farm21;
  if (s.v !== 4 || f.wool || f.own.lamb || f.own.wheel) bad('v3 -> v4: wool and helpers start at 0');
  if (!B.unlocks.has('fences', 'hedge') || !B.unlocks.has('fields', 'hilltop')) bad('v3 -> v4: prizes kept');
  if (f.start !== B.dayOf(Date.now()) || B.farm.season(Date.now()).id !== T.year.seasons[0] || 'stars' in f || 'sw' in f) bad('v3 -> v4: calendar starts today in spring, no prestige fields');
  const old = (10 * 0.1 + 5 * 0.5 + 3 * 2) * (1 + 0.1 * 5); if (Math.abs(f.basket.welcome - old * 3600) > 1e-6) bad('v3 -> v4: welcome basket ' + f.basket.welcome);
  if (f.last !== 123 || f.seenNight !== 4 || f.tours[0] !== 'grass') bad('v3 -> v4: visit fields kept');
  const {B: b4} = load({v: 4, farm: Object.assign({}, s.farm, {wool: 77})}); if (b4.save.get().farm.wool !== 77 || b4.save.get().farm.start !== s.farm.start) bad('v4 save reloads as is'); }

// ==== v2.1 farm rework (spec 11): economy model and pace checks ====
// ---- v2.1 rules against the real modules (js/game/farm.js, farmgoals.js) ----
{ const {B} = load({v: 4, nights: 3, gold: 30, farm: {start: '2027-01-01', last: at(1, 8)}}, 5), F = B.farm, T = B.TUNE.farm21, f = () => B.save.get().farm, ev = {};
  ['wool', 'crit', 'buy', 'milestone', 'level', 'quest', 'ach', 'golden', 'small', 'phase', 'season', 'prize'].forEach(k => B.on(k, () => ev[k] = (ev[k] || 0) + 1));
  f().wool = 1e4; if (F.buy('lamb', 10) !== 10 || f().own.lamb !== 10) bad('buy x10');
  const p10 = Array.from({length: 10}, (_, i) => Math.ceil(15 * Math.pow(1.15, i))).reduce((a, b) => a + b, 0); if (!near(1e4 - f().wool, p10)) bad('x10 price ' + (1e4 - f().wool));
  if (!ev.milestone || F.helpers()[0].ms !== 1) bad('milestone at 10');
  if (!near(F.rate(), 0.1 * 10 * 2 * (1 + 0.1 * 3) * (1 + 0.01 * f().ach.length))) bad('rate with milestone, flock and badges ' + F.rate());
  f().wool = 10; if (F.buy('dog', 10) !== 0 || F.buy('shearer') !== 0) bad('x10 all or none; shearer locked at level 1');
  const t0 = at(1, 9); let r = F.tap(t0, 999, 999); const tv = (1 + 0.03 * F.rate()) * (1 + 0.1 * 20) * (1 + 1 / 25);
  if (r.sheep !== -1 || !(near(r.n, tv) || near(r.n, tv * 10))) bad('tap value ' + r.n + ' want ' + tv);
  const fl = F.flockAt(t0); r = F.tap(t0 + 100, fl[0].x, fl[0].y); if (r.sheep !== 0 || r.combo !== 2) bad('tap hits the nearest sheep, combo grows');
  if (F.combo(t0 + 100 + 800 + 1000).n !== 0) bad('combo drains after 0.8 s');
  let c = 0; for (let i = 0; i < 2000; i++) if (F.tap(t0 + 5000 + i * 100).crit) c++; if (c < 60 || c > 140) bad('crit rate ' + c / 2000);
  if (F.combo(t0 + 5000 + 1999 * 100).n !== 50) bad('combo caps at 50');
  f().last = at(1, 10); f().pend = 0; let o = F.open(at(1, 11)); if (!o.rested || !near(o.gain, 0.5 * F.rate() * 3600 * 2)) bad('offline 50% x2 rested ' + JSON.stringify(o));
  o = F.open(at(2, 11)); if (o.rested || !near(o.gain, 0.5 * F.rate() * 8 * 3600)) bad('offline cap 8 h');
  o = F.open(at(1, 11)); if (o.gain !== 0 || f().last !== at(1, 11)) bad('clock back gives 0');
  const w0 = f().wool, pend = f().pend; F.collect(); if (!near(f().wool - w0, pend) || f().pend) bad('collect');
  F.lockFromNight(at(2, 22)); if (F.shut(at(2, 23))) bad('no farm lock (the Director)');
  if (F.dayPhase(at(3, 12)).part !== 'day' || F.dayPhase(at(3, 23)).part !== 'night') bad('real-clock day and night');
  if (F.feature('golden')) bad('golden opens at level 2'); f().xp = 2;
  if (!F.feature('golden') || F.level() !== 2) bad('xp 2 is level 2');
  F.tick(at(3, 12)); f().last = at(3, 12); F.tick(at(3, 12, 5)); F._.M.gNext = 1; F.tick(at(3, 12, 6)); let g = F.golden(at(3, 12, 6));
  if (!g || g.kind !== 'golden') bad('golden sheep by day'); const gw = f().golds; if (!F.catchGolden(at(3, 12, 6)) || f().golds !== gw + 1 || F.golden(at(3, 12, 6))) bad('catch golden');
  f().last = at(3, 23); F.tick(at(3, 23)); F._.M.gNext = 1; F.tick(at(3, 23, 0) + 1000); g = F.golden(at(3, 23, 0) + 1000); if (!g || g.kind !== 'star') bad('shooting star by night');
  F._.M.smNext = 1; F.tick(at(3, 23, 0) + 2000); const sm = F.smalls(at(3, 23, 0) + 2000); if (!sm.length || sm[0].kind !== 'firefly') bad('fireflies by night');
  const ff = f().flies; if (!(F.catchSmall(0, at(3, 23, 0) + 2000) > 0) || f().flies !== ff + 1) bad('catch a firefly');
  if (F.upgrades().length) bad('upgrades before level 3'); f().xp = 4; f().wool = 1e6; const u = F.upgrades();
  if (u.length !== 2 || !u[0].can || !F.buyUpgrade(u[0].id)) bad('upgrades open at level 3, two shown ' + JSON.stringify(u));
  const pz = F.prizes(); if (pz[1].can || !pz[0].can || F.buyPrize('fields', 'hilltop') || !F.buyPrize('fences', 'stone') || !B.unlocks.has('fences', 'stone')) bad('prizes in order');
  const q = F.quests(at(3, 13)); if (q.length !== 3) bad('three quests');
  const fq = f().quests[0]; fq.id = 'taps'; fq.n = f().taps; fq.goal = 1; F.tap(at(3, 13)); const lv = F.xp().xp, pay = F.claimQuest(0, at(3, 13));
  if (!(pay > 0) || F.xp().xp !== lv + 1 || F.quests(at(3, 13)).length !== 3) bad('claim a quest: wool, 1 xp, a new one');
  if (F.achList().length !== 23 || f().ach.includes('lamb0') || !f().ach.includes('golds0')) bad('badges earned ' + f().ach);
  f().xp = 9; const fe = F.festival(at(3, 13)); if (!fe || fe.id !== 'spring' || fe.kind !== 'lambs') bad('spring festival ' + JSON.stringify(fe));
  f().wool = 1e9; F.buy('lamb', fe.goal); const r0 = F.rate(); if (!F.claimFestival(at(3, 13)) || f().ros !== 1 || !(F.rate() > r0 * 1.09) || !f().keep.length) bad('festival: rosette +10% and a keepsake');
  if (F.season(at(9, 12)).id !== 'summer' || F.season(at(30, 12)).id !== 'spring') bad('7-day seasons cycle');
  { const k = F.keepsakes(at(3, 13)); if (k.length !== 1 || !k[0].worn || k[0].season !== 'spring' || !F.flockAt(at(3, 13)).some(o => o.hat === k[0].kind)) bad('keepsake worn by the flock ' + JSON.stringify(k)); }
  f().basket = {step: 0, day: '', nights: 3, welcome: 0}; if (F.basket(at(4, 8))) bad('no basket on the first visit');
  f().seenNight = 3; B.save.set({cal: {n: 0, day: ''}}); f().basket = {step: 0, day: '2027-01-01', nights: 3, welcome: 0}; let b = F.basket(at(4, 9)); if (!b || b.kind !== 'rest' || !near(b.n, 600 * F._.calm())) bad('basket without a night: 10 min');
  F.openBasket(at(4, 9)); if (F.basket(at(4, 20)) || f().basket.step !== 0) bad('one basket a day');
  B.save.set({nights: 4, cal: {n: 1, day: ''}}); b = F.basket(at(5, 9)); if (!b || b.kind !== 'min' || !b.rested || b.step !== 0 || !near(b.n, 1800 * F._.calm())) bad('rested basket, moon 1: 30 min');
  { const m = F.morning(at(5, 9)); if (!m.rested || m.dream !== 1 || !m.bonus || m.bonus.step !== 0) bad('morning peek: rested, 1 new dream sheep, the moon-1 bonus ' + JSON.stringify(m)); }
  F.open(at(5, 9)); b = F.basket(at(5, 9)); if (!b || !b.rested) bad('the basket stays rested after the sack opens (fix 1)');
  F.openBasket(at(5, 9)); B.save.set({nights: 5, cal: {n: 2, day: ''}}); b = F.basket(at(6, 4)); if (b) bad('the basket day turns at 05:00');
  b = F.basket(at(6, 9)); if (!b || b.kind !== 'gold') bad('basket step 2: a golden sheep'); F.openBasket(at(6, 9)); if (!F.golden(at(6, 9))) bad('basket golden sheep shows');
  for (const k of ['wool', 'crit', 'buy', 'milestone', 'level', 'quest', 'ach', 'golden', 'small', 'prize']) if (!ev[k]) bad('event ' + k + ' never raised'); }
// ---- the same player as the 5 min x2 sleeper, played through the real modules (taps, events, quests, buying, prizes) ----
function real(P) {
  const {B} = load({v: 4, nights: P.f0 || 0, farm: {start: '2027-01-01', last: at(1, 7, 59)}}, 11), F = B.farm, f = () => B.save.get().farm, got = {}, rates = [];
  for (let day = 1; day <= P.days; day++) for (const h of P.sessions) {
    let now = at(day, h); F.open(now); F.collect(); const bk = F.basket(now); if (bk) F.openBasket(now);
    for (let s = 0; s < P.act; s++) {
      now += 1000; F.tick(now);
      if (s < P.act * P.tapShare) for (let k = 0; k < P.tps; k++) F.tap(now + k * 300, 60, 90);
      if (F.golden(now) && Math.random() < P.catchP) F.catchGolden(now);
      if (F.smalls(now).length && Math.random() < P.catchP) F.catchSmall(0, now);
      F.quests(now).forEach((q, i) => { if (q.done) F.claimQuest(i, now); }); const fe = F.festival(now); if (fe && fe.done && !fe.claimed) F.claimFestival(now);
      const gl = F.goal(); if (gl && gl.share >= 1) { F.buyPrize(gl.kind, gl.id); got[gl.id] = day; }
      if (s % 2 === 0) for (let k = 0; k < 20; k++) {   // best value by payback, saving up when the next prize is close
        const g2 = F.goal(), c = F._.calm(); if (g2 && g2.cost > f().wool && g2.cost - f().wool < c * 60) break;
        let best = null, bv = 0; F.helpers().forEach(hp => { if (!hp.open || hp.price > f().wool) return; const r = (hp.rate / Math.max(1, hp.lvl) || B.TUNE.farm21.helpers.find(o => o.id === hp.id).r) / hp.price; if (r > bv) { bv = r; best = () => F.buy(hp.id, 1); } });
        F.upgrades().forEach(u => { if (!u.can) return; const hr = u.helper === 'tap' ? 0.02 * c * P.tapShare * P.tps : (F.helpers().find(o => o.id === u.helper) || {}).rate; if (hr / u.cost > bv) { bv = hr / u.cost; best = () => F.buyUpgrade(u.id); } });
        if (!best || 1 / bv > P.payback) break; best();
      }
    }
    if (h === P.sessions[P.sessions.length - 1]) { rates.push(F._.calm()); if (P.sleeps) { const s = B.save.get(); B.save.set({nights: s.nights + 1, cal: {n: (s.cal.n + 1) % 7, day: ''}}); } }
  }
  return {got, rates, lvl: F.level(), ach: f().ach.length, ros: f().ros};
}
{ const P = {days: 45, sessions: [8, 14], act: 300, tapShare: 0.4, tps: 3, catchP: 0.85, sleeps: true, payback: 4 * 3600}, r = real(P), U = load().B.TUNE.farm21.unlocks;
  console.log('-- real modules, 5 min x2 sleeper: ' + U.map(u => u[1] + ' ' + (r.got[u[1]] || '-')).join('  ') + '  level ' + r.lvl + ' ach ' + r.ach + ' ros ' + r.ros + '  rate d7 ' + (r.rates[6] || 0).toExponential(1) + ' d30 ' + (r.rates[29] || 0).toExponential(1));
  const e = dayOf(r.got.moongate); if (e < 22 || e > 40) bad('real-module sleeper ends on day ' + r.got.moongate + ' (want about a month)');
  if (dayOf(r.got.stone) > 2) bad('real-module first prize late'); }
{ const {B} = load({v: 4, farm: {start: '2027-01-01', last: at(1, 8)}}); const F = B.farm, now = at(1, 9);
  if (F.basket(now)) bad('a new farm opens on a basket'); B.save.get().farm.basket.day = '2026-12-31'; if (F.basket(now)) bad('a 0-wool basket is offered'); }
// S21 is the source of the numbers; js/core.js mirrors it as TUNE.farm21 (the check below fails if they drift).
// The Director's answers of 22 Dec 2026: one long year with no reset (seasons are a cycling calendar), the farm follows the real clock
// (day and night each have their own events), tap the whole flock, about a month to the end.
// Player: sessions at the given hours, `act` s active, taps tapShare of the time at tps, catches 85% of events,
// buys the best-value helper / upgrade / tap upgrade unless it takes longer than `payback` s to pay off; buys prizes in order.
const S21 = {
  helpers: [{id: 'lamb', c: 15, r: 0.1, lvl: 1}, {id: 'dog', c: 100, r: 1, lvl: 1}, {id: 'shearer', c: 1100, r: 8, lvl: 2},
    {id: 'wheel', c: 12e3, r: 47, lvl: 3}, {id: 'mill', c: 130e3, r: 260, lvl: 4}, {id: 'barn', c: 1.4e6, r: 1400, lvl: 6},
    {id: 'loom', c: 20e6, r: 7800, lvl: 8}, {id: 'starloom', c: 330e6, r: 44e3, lvl: 10}],
  priceK: 1.15, milestones: [10, 25, 50, 100, 150, 200, 300, 400],
  upgAt: [1, 10, 25, 50, 100], upgCost: [10, 50, 500, 5e4, 5e6], upgMul: 2,
  tap: {base: 1, pct: 0.03, upPct: 0.02, upCost: [500, 5e4, 5e6, 5e8, 5e10], comboAvg: 2.2, critP: 0.05, critX: 10},
  goldTapK: 0.1, flockK: 0.1, achK: 0.025,
  // big event: golden sheep by day, shooting star by night; same odds and rewards (bag / rush / frenzy)
  gold: {every: 180, pBag: 0.5, pRush: 0.35, bagBank: 0.15, bagMin: 15, rushMul: 7, rushS: 30, frenzyMul: 10, frenzyS: 10},
  // small event: butterflies by day, fireflies by night: one every `every` s, up to `max`, each stays `stay` s, worth `s` seconds of wool/s
  small: {every: 15, max: 3, stay: 6, s: 10},
  offline: {share: 0.5, capS: 8 * 3600, rested: 2},
  // 11.17 real local clock (hours): dawn 05-06, day 06-20, dusk 20-21, night 21-05
  clock: {dawn: 5, day: 6, dusk: 20, night: 21},
  // 11.6 the year: a calendar of 7-day seasons from the farm's first day, cycling for ever; nothing resets.
  //   Finishing a season's festival quest gives a rosette (+rosK all wool, for good, up to rosMax).
  year: {seasons: ['spring', 'summer', 'autumn', 'winter'], days: 7, rosK: 0.1, rosMax: 20},
  basket: [{min: 30}, {gold: 1}, {min: 60}, {min: 30}, {min: 120}, {gold: 1}, {min: 240}], basketNoSleep: {min: 10},
  quest: {every: 120, min: 5, flat: 50}, xp: {quest: 1, gold: 1, unlock: 3},
  levels: [0, 0, 2, 4, 6, 9, 12, 16, 20, 25, 30, 36, 42, 50, 60, 70, 80, 90, 100, 115, 130],
  feat: {golden: 2, upgrades: 3, basket: 1, festival: 5},
  ach: {total: [1e3, 1e5, 1e7, 1e9, 1e11, 1e13, 1e15], own: [], golds: [1, 10, 50, 100], seasons: [1, 3, 5, 10], taps: [100, 1000, 1e4, 1e5]},
  // prizes, bought in order at any time; the 4th value is the season whose look it belongs to (art only, no gate)
  // 12.4 guaranteed first big event: inS s after farm level 2 (golden feature), again every againS s until one is caught; stays `stay` s
  first: {inS: 15, againS: 30, stay: 12},
  // prizes, bought in order at any time; the 4th value is the season whose look it belongs to (art only, no gate).
  // v2.3 (spec 12): stone wall 1.5k; six small night extras fill days 11-29 (kind 'extras').
  unlocks: [['fences', 'stone', 1500, 0], ['fields', 'hilltop', 5e7, 0], ['fences', 'hedge', 3e11, 1], ['fields', 'pond', 6e12, 1],
    ['fences', 'log', 3.5e13, 2], ['extras', 'lanterns', 2.4e13, 2], ['extras', 'dyelilac', 2.9e13, 2], ['extras', 'moonface', 3.4e13, 3],
    ['extras', 'aurora', 3.9e13, 3], ['extras', 'dyemint', 4.4e13, 3], ['extras', 'meteors', 4.9e13, 3], ['fences', 'moongate', 6e13, 3]]
};
function run21(S, P) {
  const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(P.seed || 7);
  const H = S.helpers, n = H.length;
  const st = {wool: 0, total: 0, ros: 0, own: H.map(() => 0), upg: H.map(() => 0), tapU: 0, golds: 0, seasons: 0, small: 0,
    unl: 0, got: {}, gotT: {}, nights: P.f0 || 0, basket: 0, quests: 0, xp: 0, rushT: 0, frenzyT: 0, taps: 0, rateByDay: []};
  const flock = () => Math.min(12, st.nights);
  const ms = i => S.milestones.filter(m => st.own[i] >= m).length;
  const ach = () => {
    let a = 0; for (const t of S.ach.total) if (st.total >= t) a++;
    for (let i = 0; i < n; i++) for (const t of S.ach.own) if (st.own[i] >= t) a++;
    for (const t of S.ach.golds) if (st.golds >= t) a++; for (const t of S.ach.seasons) if (st.seasons >= t) a++;
    for (const t of S.ach.taps) if (st.taps >= t) a++; return a; };
  let achN = 0;
  const level = () => { let l = 1; while (l < S.levels.length && st.xp >= S.levels[l]) l++; return l; };
  const glob = () => (1 + S.flockK * flock()) * (1 + S.year.rosK * Math.min(S.year.rosMax, st.ros)) * (1 + S.achK * achN);
  const hRate = i => H[i].r * st.own[i] * Math.pow(2, ms(i)) * Math.pow(S.upgMul, st.upg[i]);
  const base = () => { let r = 0; for (let i = 0; i < n; i++) r += hRate(i); return r; };
  const calm = () => base() * glob();
  const rate = () => calm() * (st.rushT > 0 ? S.gold.rushMul : 1);
  const price = i => Math.ceil(H[i].c * Math.pow(S.priceK, st.own[i]));
  const upPrice = i => st.upg[i] < S.upgAt.length && st.own[i] >= S.upgAt[st.upg[i]] ? H[i].c * S.upgCost[st.upg[i]] : Infinity;
  const tapPrice = () => st.tapU < S.tap.upCost.length ? S.tap.upCost[st.tapU] : Infinity;
  const tapVal = () => (S.tap.base + (S.tap.pct + S.tap.upPct * st.tapU) * calm()) * (1 + S.goldTapK * Math.min(20, P.gold || 0))
    * S.tap.comboAvg * (1 + S.tap.critP * (S.tap.critX - 1)) * (st.frenzyT > 0 ? S.gold.frenzyMul : 1);
  const add = w => { st.wool += w; st.total += w; };
  function buyBest(nextCost) {
    for (let k = 0; k < 40; k++) {
      let best = null, bv = 0; const b0 = base(), L = level();
      for (let i = 0; i < n; i++) {
        if (L < H[i].lvl) continue;
        const p = price(i); if (p <= st.wool) { st.own[i]++; const v = (base() - b0) / p; st.own[i]--; if (v > bv) { bv = v; best = ['h', i, p]; } }
        const u = upPrice(i); if (u <= st.wool && L >= S.feat.upgrades) { const v = hRate(i) * (S.upgMul - 1) / u; if (v > bv) { bv = v; best = ['u', i, u]; } }
      }
      const tp = tapPrice(); if (tp <= st.wool && L >= S.feat.upgrades) { const v = S.tap.upPct * calm() * P.tapShare * P.tps / tp; if (v > bv) { bv = v; best = ['t', 0, tp]; } }
      if (!best) return; if (nextCost != null && nextCost > st.wool && nextCost - st.wool < calm() * 60) return;
      if (1 / bv / glob() > P.payback) return;   // a sensible player stops buying what takes longer than `payback` s to pay off
      st.wool -= best[2]; if (best[0] === 'h') st.own[best[1]]++; else if (best[0] === 'u') st.upg[best[1]]++; else st.tapU++;
    }
  }
  const at = (d, h) => (d * 24 + h) * 3600;
  let last = at(1, 8), goldNext = 0;
  for (let day = 1; day <= P.days; day++) {
    const si = Math.floor((day - 1) / S.year.days);                 // calendar season index since the farm's first day
    if (si > st.seasons) { st.seasons = si; if (level() >= S.feat.festival) st.ros++; }   // last season's festival quest done (active players)
    for (const h of P.sessions) {
      const now = at(day, h), away = now - last;
      const rested = st.nights > (st.seenN || 0); st.seenN = st.nights;
      add(S.offline.share * calm() * Math.min(away, S.offline.capS) * (rested ? S.offline.rested : 1));
      if (h === P.sessions[0] && level() >= S.feat.basket) {           // daily basket
        const b = rested ? S.basket[st.basket % S.basket.length] : S.basketNoSleep; if (rested) st.basket++;
        if (b.min) add(b.min * 60 * calm()); if (b.gold) goldNext = 0;
      }
      for (let s = 0; s < P.act; s++) {
        if (s % 60 === 0) achN = ach();
        add(rate()); if (st.rushT > 0) st.rushT--; if (st.frenzyT > 0) st.frenzyT--;
        if (s % S.small.every === 0 && rnd() < P.catchP) { add(S.small.s * calm()); st.small++; }   // butterfly or firefly
        if (s < P.act * P.tapShare) { add(tapVal() * P.tps); st.taps += P.tps; }
        if (level() >= S.feat.golden && st.golds === 0 && S.first && goldNext > S.first.inS) goldNext = S.first.inS;   // 12.4 guaranteed first event
        if (level() >= S.feat.golden && --goldNext <= 0) { goldNext = st.golds === 0 && S.first ? S.first.againS : S.gold.every; if (rnd() < P.catchP) { if (st.golds === 0 && day === 1) st.firstGoldS = s; st.golds++; st.xp += S.xp.gold;
          const r = rnd(); if (r < S.gold.pBag) add(Math.min(S.gold.bagBank * st.wool, S.gold.bagMin * 60 * calm()) + 60 * calm()); else if (r < S.gold.pBag + S.gold.pRush) st.rushT = S.gold.rushS; else st.frenzyT = S.gold.frenzyS; } }
        if (s % S.quest.every === S.quest.every - 1) { st.quests++; add(S.quest.min * 60 * calm() + S.quest.flat * level()); st.xp += S.xp.quest; }
        const nx = S.unlocks[st.unl];
        if (nx && st.wool >= nx[2]) { st.wool -= nx[2]; st.got[nx[1]] = day + (h > 12 ? 'b' : 'a'); st.gotT[nx[1]] = day + (h > 12 ? 0.5 : 0) + (day === 1 && h === P.sessions[0] ? s / 1e6 : 0); if (day === 1 && st.firstS == null) st.firstS = s; st.unl++; st.xp += S.xp.unlock; }
        if (s % 2 === 0) buyBest(nx ? nx[2] : null);
      }
      last = now + P.act;
    }
    st.rateByDay.push(calm());
    if (P.sleeps) st.nights++;
  }
  st.ach = ach(); st.level = level(); return st;
}

{ const S = S21, T21 = load().B.TUNE.farm21;   // pace runs on the spec numbers; core.js must mirror them
  if (T21) { const diff = Object.keys(S21).filter(k => JSON.stringify(T21[k]) !== JSON.stringify(S21[k]));
    if (diff.length) bad('TUNE.farm21 in js/core.js differs from S21 (re-sync): ' + diff.join(', ')); }
  const P0 = {days: +process.env.DAYS || 60, sessions: [8, 14], act: 300, tapShare: 0.4, tps: 3, catchP: 0.85, sleeps: true, f0: 0, payback: 4 * 3600, seed: 7};
  const players = [['5min x2 sleeps', {}], ['5min x2 no sleep', {sleeps: false}], ['2min x2 sleeps', {act: 120, tapShare: 0.5}],
    ['15min x2 sleeps', {act: 900, tapShare: 0.3}], ['veteran 12 sheep', {f0: 12}], ['30min x3 grinder', {act: 1800, sessions: [8, 13, 18], tapShare: 0.5}]];
  const R = {}; console.log('-- v2.1 (spec 11): day each prize is bought; rosettes; wool/s on days 1, 7, 14, 30, 60');
  for (const [l, p] of players) { const r = R[l] = run21(S, Object.assign({}, P0, p)), d = r.rateByDay, g = i => d[i] ? d[i].toExponential(1) : '-';
    console.log(l.padEnd(18) + S.unlocks.map(u => (u[1] + ' ' + (r.got[u[1]] || '-')).padEnd(13)).join('') + 'ros ' + r.ros + ' ach ' + r.ach + '  rate ' + [0, 6, 13, 29, 59].map(g).join(' ')); }
  const end = l => dayOf(R[l].got.moongate), sl = end('5min x2 sleeps');
  if (sl < 26 || sl > 34) bad('v2.1 sleeper end on day ' + sl + ' (want about 30)');
  if (end('5min x2 no sleep') <= sl + 10) bad('v2.1 not sleeping should be the slowest by 10+ days');
  if (end('2min x2 sleeps') > 40) bad('v2.1 short sessions too slow');
  if (Object.keys(R).some(l => l !== '30min x3 grinder' && end(l) < end('30min x3 grinder'))) bad('v2.1 grinder should be fastest');
  if (end('30min x3 grinder') < 14) bad('v2.1 grinder blitz: day ' + end('30min x3 grinder'));
  if (end('veteran 12 sheep') < 20) bad('v2.1 veteran blitz: day ' + end('veteran 12 sheep'));
  if (dayOf(R['5min x2 sleeps'].got.stone) > 1 || dayOf(R['2min x2 sleeps'].got.hilltop) > 2) bad('v2.1 first prizes should land on days 1-2');
  // v2.3 (spec 12): nightly players never wait more than 4 days for the next prize from day 9 on; first prize and first event in session 1
  for (const l of ['5min x2 sleeps', '2min x2 sleeps', '15min x2 sleeps', 'veteran 12 sheep']) { const ds = S.unlocks.map(u => dayOf(R[l].got[u[1]]));
    let prev = 9; ds.filter(d => d > 9).forEach(d => { if (d - prev > 4) bad('v2.3 ' + l + ': ' + (d - prev) + '-day prize gap before day ' + d); prev = d; });
    if (R[l].firstS == null || R[l].firstS > 180) bad('v2.3 ' + l + ': stone wall not in the first 3 minutes (' + R[l].firstS + ' s)'); }
  { const g = R['5min x2 sleeps'].firstGoldS; if (g == null || g > 120) bad('v2.3 first big event not caught in the first 2 minutes (' + g + ' s)'); }
  if (sl < 29 || sl > 31) bad('v2.3 sleeper end on day ' + sl + ' (want 29-31)');
  console.log('v2.3: sleeper prize days ' + S.unlocks.map(u => dayOf(R['5min x2 sleeps'].got[u[1]])).join(' ') + '; stone at ' + R['5min x2 sleeps'].firstS + ' s; first big event at ' + R['5min x2 sleeps'].firstGoldS + ' s');
  for (const l in R) { const d = R[l].rateByDay, e = end(l); if (e < 99 && d[59] > 10 * d[Math.min(58, e)]) bad('v2.1 runaway after the end: ' + l); } }
console.log('errs ' + errs); process.exit(errs ? 1 : 0);

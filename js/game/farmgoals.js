// Baa-ck to Bed: game/farmgoals.js, the farm's goals (spec 11.5, 11.6, 11.8). Programmer A (Theo). Load after game/farm.js.
// Farm level and XP, three rotating quests, the season's festival quest (rosette + keepsake), the badges and the daily basket.
// Saved: farm.quests [{id kind, n counter at start, goal, h helper | combo target}], farm.fest {season i: {k, b, g, claimed}},
//   farm.ach [ids], farm.basket {step, day (local date, the day turns at 05:00), nights (save.nights at the last basket), welcome}.
(function (B) {
  const F = B.TUNE.farm21, FM = B.farm, _ = FM._, sv = () => B.save.get(), fs = () => { const f = sv().farm; f.stats = f.stats || {}; return f; };
  const st = k => fs().stats[k] || 0, ABS = {own: 1, milestone: 1, rate: 1};
  const lvlOf = x => { let l = 1; while (l < F.levels.length - 1 && x >= F.levels[l + 1]) l++; return l; };   // levels[l] = xp to reach level l
  const msOf = id => { const n = fs().own[id] || 0; return F.milestones.filter(m => n >= m).length; };
  const KEEP = {spring: 'crown', summer: 'sunhat', autumn: 'acorn', winter: 'bobble'};
  function ctr(q) { const f = fs();
    switch (q.id) {
      case 'own': return f.own[q.h] || 0; case 'milestone': return msOf(q.h); case 'rate': return FM.rate();
      case 'taps': return f.taps; case 'combo': return st('c' + q.h); case 'crits': return st('crits'); case 'gold': return f.golds;
      case 'flies': return st('smalls'); case 'upgrades': return st('upgs'); case 'earn': return f.total; case 'sack': return st('sacks');
      case 'basket': return st('baskets'); } return 0; }
  const prog = q => q.hit ? q.goal : ABS[q.id] ? ctr(q) : ctr(q) - q.n;
  const SCRIPT = [{id: 'taps', goal: 30}, {id: 'own', h: 'lamb', goal: 5}, {id: 'own', h: 'dog', goal: 1}];   // 12.2.4 the first three quests a farm deals
  function okKinds(now, strict) { const f = fs(), L = FM.level(), op = F.helpers.filter(h => L >= h.lvl), ups = FM.feature('upgrades') ? FM.upgrades() : [];
    return {own: op.length > 0, milestone: op.some(h => (f.own[h.id] || 0) > 0 && msOf(h.id) < F.milestones.length), taps: true, combo: true, crits: true,
      gold: FM.feature('golden'), flies: true, upgrades: strict ? ups.some(u => u.cost <= f.wool + 300 * FM.rate()) : ups.length > 0, earn: true, rate: _.calm() > 0,
      sack: (f.pend || 0) > 0, basket: !!(FM.basket(now) || {}).due}; }
  const pick = a => a[Math.floor(Math.random() * a.length)];
  function make(now, not) {             // not: a kind to skip (a reroll never deals the same kind again)
    const f = fs(), L = FM.level(), have = f.quests.map(q => q.id), op = F.helpers.filter(h => L >= h.lvl), calm = _.calm();
    if ((f.qn || 0) < SCRIPT.length && !not) { const q = Object.assign({n: 0}, SCRIPT[f.qn || 0]); f.qn = (f.qn || 0) + 1; if (!ABS[q.id]) q.n = ctr(q); return q; }
    f.qn = (f.qn || 0) + 1; const ok = okKinds(now, true);
    const k = pick(F.quests.kinds.filter(x => ok[x] && have.indexOf(x) < 0 && x !== not)) || (not === 'taps' ? 'earn' : 'taps'), q = {id: k, n: 0, goal: 1};
    if (k === 'own') { const h = pick(op); q.h = h.id; q.goal = (f.own[h.id] || 0) + 5 + Math.floor(L / 2); }
    else if (k === 'milestone') { const h = pick(op.filter(h => (f.own[h.id] || 0) > 0 && msOf(h.id) < F.milestones.length)); q.h = h.id; q.goal = msOf(h.id) + 1; }
    else if (k === 'taps') q.goal = 50 + 25 * L;
    else if (k === 'combo') { q.h = L >= 6 ? 50 : 25; q.goal = 1; }
    else if (k === 'crits') q.goal = 3 + Math.floor(L / 2);
    else if (k === 'flies') q.goal = 3 + Math.floor(L / 3);
    else if (k === 'earn') q.goal = Math.max(500, Math.round(calm * 600 * (1 + L / 10)));
    else if (k === 'rate') q.goal = Math.ceil(FM.rate() * 1.5 + 1);
    if (!ABS[k]) q.n = ctr(q); return q;
  }
  function fill(now) { const f = fs(); let ch = false;
    const ok = okKinds(now, false); f.quests.forEach((q, i) => { if (ok[q.id] === false && !(prog(q) >= q.goal)) { f.quests[i] = make(now, q.id); ch = true; } });   // 12.2.3 impossible now: swapped for free
    while (f.quests.length < F.quests.shown) { f.quests.push(make(now)); ch = true; } if (ch) B.save.set({farm: f}); }
  function festK(id) { return {spring: 'lambs', summer: 'fair', autumn: 'harvest', winter: 'snow'}[id]; }
  function festCtr(k) { const f = fs(); return k === 'lambs' ? f.own.lamb || 0 : k === 'fair' ? st('c50') : k === 'harvest' ? f.total : f.flies; }
  let chkT = -1e9;
  Object.assign(FM, {
    level: () => lvlOf(fs().xp),
    xp() { const x = fs().xp, l = lvlOf(x); return {xp: x, at: F.levels[l], next: l < F.levels.length - 1 ? F.levels[l + 1] : null}; },
    feature(name) { const h = F.helpers.find(o => o.id === name); return FM.level() >= (F.feat[name] != null ? F.feat[name] : h ? h.lvl : 1); },
    _lvl(n) { const f = fs(), l0 = lvlOf(f.xp); f.xp += n; const l1 = lvlOf(f.xp); B.save.set({farm: f});
      for (let l = l0 + 1; l <= l1; l++) B.emit('level', {lvl: l, feat: Object.keys(F.feat).filter(k => F.feat[k] === l).concat(F.helpers.filter(h => h.lvl === l).map(h => h.id))}); },
    quests(now) { if (now == null) now = Date.now(); fill(now); const calm = _.calm(), L = FM.level();
      const cb = FM.combo(now).n; let ch = false;
      fs().quests.forEach(q => { if (q.id === 'combo' && !q.hit && (prog(q) >= q.goal || cb >= q.h)) { q.hit = true; ch = true; } }); if (ch) B.save.set({farm: fs()});   // 12.2.1 mid-combo counts
      return fs().quests.map(q => { const n = Math.max(0, prog(q)); return {id: q.id, h: q.h, n: Math.min(n, q.goal), goal: q.goal, done: n >= q.goal, reward: F.quest.min * 60 * calm + F.quest.flat * L}; }); },
    claimQuest(i, now) { if (now == null) now = Date.now(); const qs = FM.quests(now), q = qs[i], f = fs(); if (!q || !q.done) return 0;
      f.quests.splice(i, 1); _.add(q.reward, 'quest', now, true); FM._lvl(F.xp.quest); B.emit('quest', {i, id: q.id, n: q.reward});
      f.quests.splice(i, 0, make(now)); B.save.set({farm: f}); return q.reward; },
    canReroll(i, now) { if (now == null) now = Date.now(); const q = fs().quests[i]; return !!q && !(prog(q) >= q.goal) && FM.rerollWait(i, now) <= 0; },
    rerollWait(i, now) { if (now == null) now = Date.now(); return Math.max(0, ((fs().rr || [])[i] || 0) - now); },   // ms until slot i can reroll again
    rerollQuest(i, now) { if (now == null) now = Date.now(); if (!FM.canReroll(i, now)) return false; const f = fs(); if (!Array.isArray(f.rr)) f.rr = [0, 0, 0];
      f.quests[i] = make(now, f.quests[i].id); f.rr[i] = now + F.quests.rerollS * 1000; B.save.set({farm: f}); B.emit('reroll', {i, id: f.quests[i].id}); return true; },
    festival(now) { if (now == null) now = Date.now(); if (!FM.feature('festival')) return null; const se = FM.season(now), f = fs(), k = festK(se.id);
      if (!f.fest[se.i]) { const c = festCtr(k);
        f.fest[se.i] = {k, b: k === 'lambs' ? 0 : c, g: k === 'lambs' ? Math.max(25, c + 15) : k === 'fair' ? 5 : k === 'harvest' ? Math.max(1e6, Math.round(_.calm() * 7200)) : 20, claimed: false};
        B.save.set({farm: f}); }
      const o = f.fest[se.i], n = festCtr(o.k) - o.b;   // fix 5: one reward, the season hat (keepsake) that is the +rosK rosette
      return {id: se.id, season: se.i, kind: o.k, n: Math.min(o.g, Math.max(0, n)), goal: o.g, done: n >= o.g, claimed: o.claimed, reward: 'rosette', hat: KEEP[se.id], pct: F.year.rosK}; },
    questsAll(now) {                     // fix 5: the three quests, then the festival pinned as a fourth {id: 'festival', ...festival()}
      const a = FM.quests(now), fe = FM.festival(now); if (fe) a.push(Object.assign({}, fe, {id: 'festival', season: fe.id, fest: fe.season})); return a; },
    nextLevel() {                        // fix 6: what the next farm level opens {lvl, xp, feat [names], helpers [ids]} | null at the top
      const l = FM.level() + 1; if (l > (F.maxLevel || F.levels.length - 1)) return null;
      return {lvl: l, xp: F.levels[l], feat: Object.keys(F.feat).filter(k => F.feat[k] === l), helpers: F.helpers.filter(h => h.lvl === l).map(h => h.id)}; },
    claimFestival(now) { const fe = FM.festival(now), f = fs(); if (!fe || !fe.done || fe.claimed) return 0;
      f.fest[fe.season].claimed = true; f.ros = Math.min(F.year.rosMax, (f.ros || 0) + 1);
      f.keep.push(KEEP[fe.id] + Math.floor(fe.season / F.year.seasons.length)); B.save.set({farm: f});
      B.emit('quest', {i: -1, id: 'festival:' + fe.id, n: 0}); return 1; },
    ach: () => fs().ach.slice(),
    keepsakes(now) {                     // [{id, kind, season, year, worn}]: the flock wears this season's newest keepsake, else the newest one
      const ks = fs().keep.map(id => { const m = /^([a-z]+)(\d+)$/.exec(id) || [0, id, 0], season = Object.keys(KEEP).find(k => KEEP[k] === m[1]);
        return {id, kind: m[1], season, year: +m[2], worn: false}; });
      const se = FM.season(now).id, mine = ks.filter(k => k.season === se), w = (mine.length ? mine : ks).slice(-1)[0]; if (w) w.worn = true; return ks; },
    worn: now => (FM.keepsakes(now).find(k => k.worn) || {}).id || null,
    _check(now) { if (now - chkT < 500 && now >= chkT) return; chkT = now; const f = fs(), have = new Set(f.ach), se = FM.season(now).i, nw = []; let ch = false;
      FM.achList().forEach(a => { if (have.has(a.id)) return;
        const v = a.kind === 'total' ? f.total : a.kind === 'own' ? f.own[a.helper] || 0 : a.kind === 'golds' ? f.golds : a.kind === 'seasons' ? se : a.kind === 'taps' ? f.taps : f.flies;
        if (v >= a.t) { f.ach.push(a.id); ch = true; nw.push(a.id); } });
      if (ch) { B.save.set({farm: f}); B.emit('ach', {id: nw[0], ids: nw, n: nw.length}); } },   // fix 4: several new badges are one event
    basket(now, day) { if (now == null) now = Date.now(); if (!FM.feature('basket')) return null; const f = fs(), b = f.basket, s = sv(), calm = _.calm();   // day: skip a pending welcome (morning() peeks both)
      if (b.welcome > 0 && !day) return {due: true, kind: 'welcome', n: b.welcome, step: b.step, rested: false};
      const today = B.dayOf(now - 5 * 3600e3); if (b.day === today) return null;
      if (!b.day) { b.day = today; b.nights = s.nights; B.save.set({farm: f}); return null; }   // the very first visit: no basket yet
      const L = F.basket.length, rested = !!b.rest || s.nights > (f.seenNight || 0);   // fix 1: the sack's rested test (open() keeps it in basket.rest)
      const step = (((s.cal || {}).n || 0) + L - 1) % L;   // the night's place in the moon week (cal.n); basket.step is kept in old saves, unused
      const t = rested ? F.basket[step] : F.basketNoSleep, n = t.min ? t.min * 60 * calm : 0;
      if (!t.gold && !(n >= 1)) return null;   // nothing to give yet (no helpers): keep it for a day it is worth something
      return {due: true, kind: t.gold ? 'gold' : rested ? 'min' : 'rest', n, step, rested, moons: (s.cal || {}).n || 0}; },
    openBasket(now) { if (now == null) now = Date.now(); const o = FM.basket(now), f = fs(), b = f.basket; if (!o) return null;
      if (o.kind === 'welcome') b.welcome = 0;
      else { b.day = B.dayOf(now - 5 * 3600e3); b.nights = sv().nights; b.rest = false; _.stat('baskets'); }
      B.save.set({farm: f}); if (o.n) _.add(o.n, 'basket', now, true); if (o.kind === 'gold') _.spawnGolden(now); return {kind: o.kind, n: o.n}; }
  });
})(window.BB);

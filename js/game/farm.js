// Baa-ck to Bed: game/farm.js, the v2.1 farm economy (spec 11; shapes in core.js). Programmer A (Theo). Load after core.js, then farmgoals.js.
// Economy, flock tap with combo and crit, helpers with milestones, upgrades, prizes, real-clock day and night events, offline and collect.
// No prestige, no farm lock. Wool is a float in save.farm (shown floored). Event and combo state is in memory only (lost on reload, by design).
// Internals for farmgoals.js: B.farm._ = {add(n, src, now), calm(), xp(n), stat(k, d), spawnGolden(now), save(now), M}.
(function (B) {
  const F = B.TUNE.farm21, H = F.helpers, sv = () => B.save.get(), fs = () => { const f = sv().farm; f.stats = f.stats || {}; return f; };
  const FULL = 5, FIELD = {x0: 4, x1: 126, y0: 30, y1: 130}, M = {c: 0, last: -1e9, rush: 0, frenzy: 0, g: null, gNext: 0, sm: [], smNext: 0, part: null, si: null};
  let saveT = 0;
  const put = (now, force) => { if (force || !(Math.abs(now - saveT) < 1000)) { saveT = now; B.save.set({farm: fs()}); } };
  const add = (n, src, now, force) => { const f = fs(); if (!(n > 0)) return 0; f.wool += n; f.total += n; put(now == null ? Date.now() : now, force);
    B.emit('wool', {n, wool: f.wool, src}); return n; };
  const stat = (k, d) => { const s = fs().stats; s[k] = (s[k] || 0) + (d == null ? 1 : d); return s[k]; };
  const xp = n => { if (B.farm._lvl) return B.farm._lvl(n); fs().xp += n; };   // farmgoals.js sets _lvl to raise 'level'
  const lvl = () => B.farm.level();
  const msOf = id => { const n = fs().own[id] || 0; return F.milestones.filter(m => n >= m).length; };
  let AIDS = null; const achIds = () => AIDS || (AIDS = new Set(B.farm.achList().map(a => a.id)));
  const kept = () => (fs().ach || []).filter(id => achIds().has(id)).length;   // badges that still count (per-helper ones were cut, fix 4)
  const achPct = () => Math.max(fs().achFloor || 0, F.achK * kept());           // never below what the save had (achFloor)
  const flockN = () => Math.min(12, B.flock ? B.flock().length : 0), hatPct = () => F.year.rosK * Math.min(F.year.rosMax, fs().ros || 0);
  const glob = () => (1 + F.flockK * flockN()) * (1 + hatPct()) * (1 + achPct());
  const luckyPct = () => F.goldTapK * Math.min(20, sv().gold || 0);   // lucky dream sheep (golden caps caught at night): taps only
  const hBase = h => h.r * (fs().own[h.id] || 0) * Math.pow(2, msOf(h.id)) * Math.pow(F.upgMul, fs().upg[h.id] || 0);
  const calm = () => H.reduce((a, h) => a + hBase(h), 0) * glob();
  const rushOn = now => (now == null ? Date.now() : now) < M.rush, frenzyOn = now => (now == null ? Date.now() : now) < M.frenzy;
  const rate = now => calm() * (rushOn(now) ? F.gold.rushMul : 1);
  const comboAt = now => { const dt = (now - M.last) / 1000; return dt <= F.combo.win ? M.c : Math.max(0, M.c - F.combo.drain * (dt - F.combo.win)); };
  const comboMul = c => 1 + Math.floor(c) / F.combo.div;
  const tapBase = now => (F.tap.base + (F.tap.pct + F.tap.upPct * fs().tapU) * calm()) * (1 + luckyPct()) * (frenzyOn(now) ? F.gold.frenzyMul : 1);
  const priceAt = (h, l) => Math.ceil(h.c * Math.pow(F.priceK, l));
  const hOf = id => H.find(h => h.id === id);
  const open = h => lvl() >= h.lvl;
  const away = s => F.offline.share * calm() * Math.min(Math.max(0, s), F.offline.capS);
  const part = now => B.farm.dayPhase(now).part;
  const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const check = now => B.farm._check && B.farm._check(now);
  function upgList() {
    const f = fs(), a = []; if (!B.farm.feature('upgrades')) return a;
    H.forEach(h => { const u = f.upg[h.id] || 0; if (u < F.upgAt.length && (f.own[h.id] || 0) >= F.upgAt[u]) a.push({id: h.id + ':' + u, helper: h.id, i: u, cost: h.c * F.upgCost[u]}); });
    if (f.tapU < F.tap.upCost.length) a.push({id: 'tap:' + f.tapU, helper: 'tap', i: f.tapU, cost: F.tap.upCost[f.tapU]});
    return a.sort((x, y) => x.cost - y.cost).map(o => Object.assign(o, {can: o.cost <= f.wool}));
  }
  const nextG = now => now + (F.gold.every + (Math.random() * 2 - 1) * F.goldShow.jit) * 1000;
  function spawnGolden(now) { const f1 = fs().golds === 0 && F.first;   // 12.3 until one is caught: stays longer, comes back soon
    M.g = {kind: part(now) === 'night' ? 'star' : 'golden', t0: now, until: now + (f1 ? F.first.stay : F.goldShow.stay) * 1000, first: !!f1};
    M.gNext = f1 ? now + F.first.againS * 1000 : nextG(now); B.emit('golden', {kind: 'show', ev: B.farm.golden(now)}); }
  function events(now) {                 // big and small events, only while the farm ticks; phase and season turns
    const p = part(now); if (M.part && p !== M.part) B.emit('phase', {part: p, prev: M.part}); M.part = p;
    const se = B.farm.season(now); if (M.si != null && se.i !== M.si) B.emit('season', {id: se.id, i: se.i}); M.si = se.i;
    if (M.g && now >= M.g.until) { const g = {kind: M.g.kind, t0: M.g.t0, until: M.g.until, k: 1}; M.g = null; B.emit('golden', {kind: 'gone', ev: g}); }
    if (B.farm.feature('golden') && !M.f1 && fs().golds === 0 && F.first) { M.f1 = 1; if (!M.g && (!M.gNext || M.gNext > now + F.first.inS * 1000)) M.gNext = now + F.first.inS * 1000; }   // 12.3 first big event 15 s in
    if (B.farm.feature('golden')) { if (!M.gNext) M.gNext = nextG(now); else if (!M.g && now >= M.gNext) spawnGolden(now); }
    M.sm = M.sm.filter(o => now < o.until);
    if (!M.smNext) M.smNext = now + F.small.every * 1000;
    else if (now >= M.smNext) { M.smNext = now + F.small.every * 1000;
      if (M.sm.length < F.small.max) M.sm.push({kind: p === 'night' ? 'firefly' : 'butterfly', x: FIELD.x0 + 8 + Math.random() * (FIELD.x1 - FIELD.x0 - 16),
        y: FIELD.y0 + 6 + Math.random() * (FIELD.y1 - FIELD.y0 - 12), t0: now, until: now + F.small.stay * 1000}); }
  }
  Object.assign(B.farm, {
    FIELD, rate: now => rate(now), tapValue: now => { if (now == null) now = Date.now(); return tapBase(now) * comboMul(comboAt(now)); },
    tick(now) {
      if (now == null) now = Date.now(); const f = fs(), dt = (now - f.last) / 1000; events(now);
      if (!(dt > 0)) { f.last = now; return 0; }
      const n = rate(now) * Math.min(dt, FULL) + away(dt - FULL); f.last = now; check(now);
      return n > 0 ? add(n, 'idle', now) : (put(now), 0);
    },
    flockAt(now) {                       // at most 14 grazing sprites: dream sheep (caps) first, then the farm's own six, then lambs
      if (now == null) now = Date.now(); const caps = B.flock ? B.flock() : [], L = Math.min(fs().own.lamb || 0, 14), a = [], nap = part(now) === 'night';
      const w0 = B.farm.worn ? B.farm.worn(now) : null, hat = w0 ? String(w0).replace(/\d+$/, '') : null;   // the art takes the kind ('crown'), not the id ('crown0')
      caps.forEach(c => a.push({cap: c.cap, lamb: false})); for (let i = 0; i < 6; i++) a.push({cap: null, lamb: false});
      for (let i = 0; i < L; i++) a.push({cap: null, lamb: true});
      return a.slice(0, 14).map((o, i) => { const r0 = hash(i, 3), r1 = hash(i, 7), row = Math.floor(i / 5);
        const x = 14 + (i % 5) * 24 + (row & 1) * 12 + Math.round((r0 - 0.5) * 6) + Math.round(3 * Math.sin(now / 7000 + i * 1.7));
        return {x: Math.max(10, Math.min(120, x)), y: 70 + row * 18 + Math.round((r1 - 0.5) * 6), r: o.lamb ? 7 : 10, cap: o.cap, lamb: o.lamb, nap: nap && i % 3 === 0,
          hat: !o.cap && !o.lamb ? hat : null}; });   // hat: the worn festival keepsake id on the farm's own sheep (dream sheep keep their nightcaps)
    },
    tap(now, x, y) {                     // anywhere on the field pays; the nearest sheep within 16 px takes it
      if (now == null) now = Date.now(); const f = fs(), c0 = comboAt(now);
      M.c = Math.min(F.combo.max, Math.floor(c0) + 1); M.last = now;
      [25, 50].forEach(k => { if (c0 < k && M.c >= k) stat('c' + k); });
      const crit = Math.random() < F.tap.critP, n = tapBase(now) * comboMul(M.c) * (crit ? F.tap.critX : 1);
      let sheep = -1; if (x != null) { let best = 16; B.farm.flockAt(now).forEach((s, i) => { const d = Math.hypot(x - s.x, y - s.y); if (d <= best) { best = d; sheep = i; } }); }
      f.taps++; if (crit) { stat('crits'); B.emit('crit', {n}); }
      add(n, 'tap', now, true); check(now);
      return {n, crit, combo: M.c, sheep};
    },
    combo(now) { const c = comboAt(now == null ? Date.now() : now); return {n: Math.floor(c), mul: comboMul(c), tier: F.combo.tiers.filter(t => c >= t).length}; },
    boosts(now) { if (now == null) now = Date.now(); return {rush: Math.max(0, M.rush - now), frenzy: Math.max(0, M.frenzy - now)}; },
    helpers() { const f = fs(), g = glob();
      return H.map(h => { const l = f.own[h.id] || 0, m = msOf(h.id), r = hBase(h) * g;
        const at = n => h.r * n * Math.pow(2, F.milestones.filter(x => n >= x).length) * Math.pow(F.upgMul, f.upg[h.id] || 0) * g;   // wool/s at level n
        return {id: h.id, lvl: l, open: open(h), openAt: h.lvl, rate: r, price: priceAt(h, l), ms: m, prev: m ? F.milestones[m - 1] : 0, next: F.milestones[m] || null,
          gain: k => { const n = k === 'max' ? Math.max(1, B.farm.maxBuy(h.id)) : k || 1; return at(l + n) - r; }}; }); },   // fix 3: wool/s this buy adds (x1, x10, 'max'), milestones in
    price(id, k) { const h = hOf(id); if (!h) return Infinity; const l = fs().own[id] || 0; if (k === 'max') k = Math.max(1, B.farm.maxBuy(id));
      let c = 0; for (let i = 0; i < (k || 1); i++) c += priceAt(h, l + i); return c; },
    maxBuy(id) { const h = hOf(id), f = fs(); if (!h || !open(h)) return 0; let n = 0, c = 0; const l = f.own[id] || 0;
      while (n < 1000 && c + priceAt(h, l + n) <= f.wool) { c += priceAt(h, l + n); n++; } return n; },
    buy(id, k) {                         // all k levels or none ('max' = as many as affordable)
      const h = hOf(id), f = fs(); if (!h || !open(h)) return 0; if (k === 'max') k = B.farm.maxBuy(id); k = k || 1; if (k < 1) return 0;
      const c = B.farm.price(id, k); if (!(c <= f.wool)) return 0; const m0 = msOf(id);
      f.wool -= c; f.own[id] = (f.own[id] || 0) + k; B.save.set({farm: f});
      B.emit('buy', {id, lvl: f.own[id], k, cost: c});
      F.milestones.slice(m0, msOf(id)).forEach(at => B.emit('milestone', {id, at}));
      check(Date.now()); return k;
    },
    upgrades: () => upgList().slice(0, 2),
    buyUpgrade(id) { const o = upgList().find(u => u.id === id), f = fs(); if (!o || !o.can) return false;
      f.wool -= o.cost; if (o.helper === 'tap') f.tapU++; else f.upg[o.helper] = (f.upg[o.helper] || 0) + 1; stat('upgs');
      B.save.set({farm: f}); B.emit('buy', {id, lvl: o.i + 1, k: 1, cost: o.cost}); check(Date.now()); return true; },
    prizes() { const f = fs(), logO = B.unlocks.has('fences', 'log'); let prev = true;   // in order; an extra also opens once the log fence is owned (v4 saves with the moon gate)
      return F.unlocks.map(u => { const owned = B.unlocks.has(u[0], u[1]), can = (prev || u[0] === 'extras' && logO) && !owned && f.wool >= u[2]; prev = owned;
        return {kind: u[0], id: u[1], cost: u[2], season: u[3], owned, can}; }); },
    goal() { const p = B.farm.prizes().find(o => !o.owned); return p ? {kind: p.kind, id: p.id, cost: p.cost, share: Math.min(1, fs().wool / p.cost)} : null; },
    buyPrize(kind, id) { const p = B.farm.prizes().find(o => o.kind === kind && o.id === id), f = fs(), u = sv().unlocked; if (!p || !p.can) return false;
      f.wool -= p.cost; B.save.set({farm: f, unlocked: Object.assign({}, u, {[kind]: (u[kind] || []).concat(id)})});
      if (/^dye/.test(id)) B.save.set({sel: Object.assign({}, sv().sel, {dye: id})});   // the newest dye is worn
      xp(F.xp.unlock); B.emit('prize', {kind, id, cost: p.cost}); return true; },
    golden(now) { if (now == null) now = Date.now(); const g = M.g; if (!g || now >= g.until) return null;
      return {kind: g.kind, t0: g.t0, until: g.until, k: (now - g.t0) / (g.until - g.t0), first: !!g.first}; },
    goalEta(now) {                       // 12.4 {s: seconds of play, nights: rested nights' sacks} to the next prize; null before any helper
      const g = B.farm.goal(), c = calm(), w = fs().wool; if (!g || !(c > 0)) return null; const d = Math.max(0, g.cost - w), O = F.offline;
      const s = d / rate(now == null ? Date.now() : now), nights = d ? Math.ceil(d / (c * O.share * O.capS * O.rested)) : 0;   // fix 6: show = what to draw
      return {s, nights, show: s < (F.etaClockS || 7200) ? 'clock' : nights >= 1 && nights <= (F.etaMoons || 30) ? 'moons' : null}; },
    extras: () => B.unlocks.list('extras'),   // v2.3 owned night extras, bought order
    dye: () => { const d = sv().sel.dye; return d && B.unlocks.has('extras', d) ? d : null; },   // the worn dye id or null
    catchGolden(now) { if (now == null) now = Date.now(); const g = B.farm.golden(now); if (!g) return null; M.g = null;
      const r = Math.random(), G = F.gold, f = fs(); let o;
      if (r < G.pBag) o = {kind: 'bag', n: Math.min(G.bagBank * f.wool, G.bagMin * 60 * calm()) + 60 * calm(), until: now};
      else if (r < G.pBag + G.pRush) { M.rush = now + G.rushS * 1000; o = {kind: 'rush', n: 0, until: M.rush}; }
      else { M.frenzy = now + G.frenzyS * 1000; o = {kind: 'frenzy', n: 0, until: M.frenzy}; }
      if (!f.golds) M.gNext = nextG(now); f.golds++; xp(F.xp.gold); if (o.n) add(o.n, 'golden', now, true); else put(now, true);
      B.emit('golden', {kind: 'catch', ev: g, reward: o}); check(now); return o; },
    smalls(now) { if (now == null) now = Date.now(); return M.sm.filter(o => now < o.until).map(o => Object.assign({}, o)); },
    catchSmall(i, now) { if (now == null) now = Date.now(); const L = M.sm.filter(o => now < o.until), o = L[i]; if (!o) return 0;
      M.sm.splice(M.sm.indexOf(o), 1); const f = fs(), n = F.small.s * calm(); stat('smalls'); if (o.kind === 'firefly') f.flies++;
      add(n, 'small', now, true); B.emit('small', {kind: o.kind, n}); check(now); return n; },
    open(now) {                          // offline since the last visit, held (farm.pend) until collect()
      if (now == null) now = Date.now(); const f = fs(), s = sv(), a = (now - f.last) / 1000, rested = s.nights > (f.seenNight || 0);
      const gain = a > 0 ? away(a) * (rested ? F.offline.rested : 1) : 0;
      if (rested) f.basket.rest = true;   // fix 1: the basket uses the same rested test as the sack, taken before seenNight moves
      f.last = now; f.seenNight = s.nights; f.pend = (f.pend || 0) + gain; B.save.set({farm: f}); events(now);
      return {gain, rested: rested && gain > 0, away: Math.max(0, a)}; },
    collect() { const f = fs(), n = f.pend || 0; f.pend = 0; if (!n) { B.save.set({farm: f}); return 0; } stat('sacks'); return add(n, 'collect', Date.now(), true); },
    canAny(tab) { const f = fs();
      if (tab === 'helpers') return H.some(h => open(h) && priceAt(h, f.own[h.id] || 0) <= f.wool);
      if (tab === 'upgrades') return upgList().slice(0, 2).some(o => o.can);
      if (tab === 'prizes') return B.farm.prizes().some(o => o.can);
      const fe = B.farm.festival(); return B.farm.quests().some(q => q.done) || !!(fe && fe.done && !fe.claimed); },
    shut: now => false, lockFromNight: now => {},
    canUnlock: (kind, id) => !!(B.farm.prizes().find(o => o.kind === kind && o.id === id) || {}).can, unlock: (kind, id) => B.farm.buyPrize(kind, id),   // Build 13 names, until ui/farm.js moves to prizes()
    scarves: () => 0,   // the Director's pick (Q4): scarves are cut; save.caps is kept
    income(now) {                        // fix 2, 5: every bonus behind wool/s and taps, as rows the income card can draw
      if (now == null) now = Date.now(); const f = fs(), base = H.reduce((a, h) => a + hBase(h), 0), n = flockN();
      return {base, rate: rate(now), tap: B.farm.tapValue(now), rush: rushOn(now) ? F.gold.rushMul : 1, rows: [
        {id: 'flock', n, pct: F.flockK * n}, {id: 'hats', n: Math.min(F.year.rosMax, f.ros || 0), pct: hatPct()},
        {id: 'badges', n: kept(), pct: achPct(), floor: (f.achFloor || 0) > F.achK * kept()}, {id: 'lucky', n: Math.min(20, sv().gold || 0), pct: luckyPct(), taps: true}]}; },
    morning(now) {                       // fix 1: one morning result, a peek (nothing changes): the sack, the day's bonus, new dream sheep
      if (now == null) now = Date.now(); const f = fs(), s = sv(), a = Math.max(0, (now - f.last) / 1000), rested = s.nights > (f.seenNight || 0);
      const sack = (f.pend || 0) + (a > 0 ? away(a) * (rested ? F.offline.rested : 1) : 0), bk = B.farm.basket ? B.farm.basket(now, true) : null;
      const dream = Math.max(0, Math.min(12, s.nights) - Math.min(12, f.seenNight || 0));
      return {away: a, sack, rested, bonus: bk, welcome: f.basket.welcome > 0 && B.farm.feature('basket') ? f.basket.welcome : 0,
        moons: (s.cal || {}).n || 0, dream, dreamPct: F.flockK * dream, due: sack >= 1 || !!bk || f.basket.welcome > 0}; },
    claimMorning(now) {                  // applies it: the sack (x2 when rested), the welcome basket if pending, then the day's bonus
      if (now == null) now = Date.now(); const m = B.farm.morning(now), o = B.farm.open(now), sack = B.farm.collect();
      let welcome = 0, bonus = null; if (B.farm.openBasket) { let b = B.farm.openBasket(now); if (b && b.kind === 'welcome') { welcome = b.n; b = B.farm.openBasket(now); } bonus = b; }
      return {sack, rested: o.rested || m.rested, away: o.away, welcome, bonus, dream: m.dream}; },
    _: {add, calm, xp, stat, spawnGolden, save: now => put(now == null ? Date.now() : now, true), M}
  });
})(window.BB);

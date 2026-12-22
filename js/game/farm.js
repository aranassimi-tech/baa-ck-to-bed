// Baa-ck to Bed: game/farm.js, the Sleepy Sheep Farm economy (spec 10.3-10.6). Programmer A (Theo). Replaces the BB.farm stubs in core.js;
// the shapes and events are documented there. Load after core.js (before the ui scripts). Wool is a float in save.farm; shown floored.
// Full rate only while the farm screen ticks; everything else is away time, worked out once by open(now). No timers, no background work.
(function (B) {
  const F = B.TUNE.farm, O = F.offline, sv = () => B.save.get(), fs = () => sv().farm;
  const FULL = 5;                          // s: a longer gap between ticks (hidden tab) counts as away time
  let saveT = 0;
  const put = (now, force) => { if (force || !(now - saveT < 1000)) { saveT = now; B.save.set({farm: fs()}); } };
  const add = (n, src, now, force) => { const f = fs(); if (!(n > 0)) return 0; f.wool += n; f.total += n; put(now, force);
    B.emit('wool', {n, wool: f.wool, src}); return n; };
  const base = () => F.helpers.reduce((a, h) => a + h.rate * (fs().own[h.id] || 0), 0);
  const flockN = () => Math.min(F.flockMax, B.flock ? B.flock().length : 0);
  const rate = () => base() * (1 + F.flockK * flockN());
  const tapValue = () => (F.tap.base + F.tap.rateK * rate()) * (1 + F.goldK * Math.min(F.goldMax, sv().gold || 0));
  const away = s => O.share * rate() * Math.min(Math.max(0, s), O.capS);
  const order = (kind, id) => F.order.findIndex(o => o[0] === kind && o[1] === id);
  const cost = (kind, id) => { const c = (B.CATALOG[kind] || []).find(o => o.id === id); return c ? c.cost : null; };
  function next5(now) { const d = new Date(now); d.setHours(F.lockHour, 0, 0, 0); if (d.getTime() <= now) d.setDate(d.getDate() + 1); return d.getTime(); }
  Object.assign(B.farm, {
    rate, tapValue,
    tap(now) { return add(tapValue(), 'tap', now, true); },
    tick(now) {                            // full rate since farm.last; a long gap is away time (offline share, capped)
      const f = fs(); if (now == null) now = Date.now(); const dt = (now - f.last) / 1000; f.last = now;
      if (!(dt > 0)) { put(now); return 0; }
      const n = rate() * Math.min(dt, FULL) + away(dt - FULL);
      return n > 0 ? add(n, 'idle', now) : (put(now), 0);
    },
    buy(id) { const f = fs(), p = B.farm.price(id); if (!(p <= f.wool)) return false;
      f.wool -= p; f.own[id] = (f.own[id] || 0) + 1; B.save.set({farm: f}); B.emit('buy', {id, own: f.own[id], cost: p}); return true; },
    canUnlock(kind, id) { const i = order(kind, id), c = cost(kind, id); if (i < 0 || c == null || B.unlocks.has(kind, id)) return false;
      return F.order.slice(0, i).every(o => B.unlocks.has(o[0], o[1])) && fs().wool >= c; },
    unlock(kind, id) { if (!B.farm.canUnlock(kind, id)) return false; const f = fs(), c = cost(kind, id), u = sv().unlocked;
      f.wool -= c; B.save.set({farm: f, unlocked: Object.assign({}, u, {[kind]: (u[kind] || []).concat(id)})});
      B.emit('unlock', {kind, id, cost: c}); return true; },
    open(now) {                            // offline gain since the last visit; held (saved as farm.pend) until collect()
      const f = fs(), s = sv(); if (now == null) now = Date.now(); const a = (now - f.last) / 1000;
      const rested = s.nights > (f.seenNight || 0), gain = a > 0 ? away(a) * (rested ? O.rested : 1) : 0;
      f.last = now; f.seenNight = s.nights; f.pend = (f.pend || 0) + gain; B.save.set({farm: f});
      return {gain, rested: rested && gain > 0, away: Math.max(0, a)}; },
    collect() { const f = fs(), n = f.pend || 0; f.pend = 0; if (!n) { B.save.set({farm: f}); return 0; } return add(n, 'collect', Date.now(), true); },
    shut: now => (now == null ? Date.now() : now) < (fs().lockUntil || 0),
    lockFromNight(now) { const f = fs(); if (now == null) now = Date.now(); f.lockUntil = Math.max(f.lockUntil || 0, next5(now)); B.save.set({farm: f}); },
    scarves: () => Math.floor((sv().caps || 0) / F.scarfCaps)   // cosmetic: helper sprites wearing a scarf (10.5)
  });
})(window.BB);

// Baa-ck to Bed: night.js, the night (spec 1.3-1.6, 2, 7). Theo (Programmer A).
// BB.night: start({mins, ms?, field, fence, now, seed?}), tick(now) -> view, tap(x, y, now), stage(), go(stage), len(), endMs(), state(), quit() (leave mid-night, nothing counted).
// Times come from the wall clock passed in; a big jump (hidden tab) is caught up in steps and its hop events carry quiet: true.
// view.sheep = {x, y (bottom centre, logical px), frame (0-3 in the hop, else 0), walk (0|1 leg step), phase 'in'|'hop'|'out'|'stop',
//               curl 0..1, wobble px, n} or null when off screen. nums[].tap false = faint per-hop number, true = brighter tap number.
// Signature slip: BB.TEXT.slips[save.slipIdx] = {kind, shown}; shown expands {n}, {n+K}, {n-K} (count +/- K) and {d} (first digit).
// v1.1 (spec 8): view.sky (BB.skyAt, once per sky.recalcMs), sun, moon, star fade-in, dream stars, golden sheep, jar.
//   view.jar {fill, gold}: both shares of jar.cap (gold <= fill; golden stars sit at the bottom). sheep.ring 1 -> 0 after a golden catch.
//   Nothing is tappable at or after play.endP. A caught star lands in the jar (saved) when its glide ends; at night's end any star
//   still gliding is saved and a full jar rolls into the next constellation (BB.jarRoll), so the pick screen shows it at once.
//   Capless and stubborn sheep (8.2.3-4): sheep.capDrop / sheep.sit; neither starts beside a dream star, dream stars wait for them.
//   v1.3 (9.4, 9.7): S.cf = comfort at start. night: skyAt(max(p, duskEnd)), no sun, stars in, moon up, setDusk(1), view.night true.
//   breath: cycle = max(curve, in + out) from breath.p0; view.breath. dim: view.dimmer. A finished night calls BB.calMark(now).
//   N.CONST {id: [[dx, dy]]} constellation shapes, N.SLOTS [[x, y]] their sky spots in the order found (pick.js reuses both).
// Sleep v2 (docs/sleep-v2.md): start({guide: true}) (Sleep; routine: true also works) runs one breathing night on one clock from Sleep:
//   Puff guides N 4-7-8 breaths (press(down, now), skip(now), guiding()), then settle and drift breaths, one sheep per breath, to the
//   end. N, the curves and the view: see core.js (view.guide, view.next, view.veil, BB.breath). Guide off or N < minN: the old curve.
(function (B) {
  const T = B.TUNE, N = B.night = {}, KINDS = ['repeat', 'skip', 'back', 'trail', 'stretch'];
  const FX = T.fenceX, GY = T.groundY, X0 = T.sheepX0, X1 = T.sheepX1, HW = T.hopW;
  let st = 'pick', t0 = 0, len = 0, S = null, rnd = Math.random;
  function go(to) { if (to === st) return; const from = st; st = to; B.emit('stage', {from, to}); }
  N.stage = () => st;
  N.go = go;
  N.len = () => len;
  N.endMs = () => Math.min(T.endMs, len / 2);   // short test nights squeeze the ending
  N.state = () => S;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  function rng(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function mkStars(r) { const a = []; for (let i = 0; i < T.stars; i++) a.push({x: 6 + Math.floor(r() * (B.W - 12)), y: 8 + Math.floor(r() * 120)}); return a; }
  const PT = T.puff, PL = T.play, SK = T.sky, DR = PL.dream, GD = PL.gold, JR = PL.jar, CL = PL.capless, SB = PL.stubborn, SHAKE = 400;
  N.CONST = {sheep: [[0, 4], [4, 1], [9, 1], [13, 3], [3, 8], [11, 8]], nightcap: [[0, 10], [6, 9], [12, 10], [8, 4], [14, 0]],
    crook: [[0, 12], [0, 6], [1, 2], [4, 0], [7, 2]], moonCap: [[0, 5], [3, 1], [7, 0], [5, 6], [1, 9]],
    fence: [[0, 8], [0, 2], [6, 8], [6, 2], [12, 8], [12, 2]], pillow: [[0, 2], [12, 0], [13, 8], [1, 9]],
    lamb: [[0, 4], [5, 3], [9, 4], [12, 1], [6, 8]], bell: [[5, 0], [2, 4], [8, 4], [0, 9], [10, 9], [5, 11]],   // 9.8 content pack (Mira)
    hay: [[0, 6], [4, 2], [10, 2], [14, 6], [12, -2]], star: [[6, 0], [12, 5], [10, 11], [2, 11], [0, 5]],
    slipper: [[0, 6], [3, 3], [8, 4], [12, 6], [6, 8]], candle: [[3, 0], [1, 4], [5, 4], [5, 11], [1, 11]]};
  N.SLOTS = [[8, 14], [44, 8], [12, 52], [62, 30], [30, 84], [70, 96], [76, 4], [30, 30], [74, 50], [44, 62], [4, 100], [112, 6]];
  N.JAR = () => ({x: JR.x + JR.w / 2, y: JR.y - JR.h});        // jar mouth, where caught stars glide to
  function mkExtra(sv) {                  // constellation stars (in found order) then the plain extra stars, after index 11
    const a = [], nc = Math.max(1, sv.consts.length);
    sv.consts.forEach((id, j) => { const sh = N.CONST[id], o = N.SLOTS[j % N.SLOTS.length]; if (!sh) return;
      sh.forEach(q => a.push({x: o[0] + q[0], y: o[1] + q[1], c: id, pin: 0.30 + 0.03 * j, out: (j + 0.5) / nc})); });
    const r = rng(11);
    for (let i = 0; i < sv.extraStars; i++) { let x, y; do { x = 6 + Math.floor(r() * (B.W - 12)); y = 8 + Math.floor(r() * 110); } while (Math.hypot(x - 100, y - 42) < 14);
      a.push({x, y, c: 'plain', pin: 0.45, out: 0.5}); }
    return a;
  }
  function dreamN(mins) { const k = Object.keys(DR.n).map(Number); let b = k[0];
    k.forEach(m => { if (Math.abs(m - mins) < Math.abs(b - mins)) b = m; });
    return mins < k[0] ? Math.max(2, Math.round(DR.n[k[0]] * mins / k[0])) : DR.n[b]; }   // under the shortest moon: fewer dreams, at least 2

  N.start = o => {
    t0 = o.now != null ? o.now : Date.now(); len = o.ms || o.mins * 60000;
    const seed = o.seed != null ? o.seed : t0 & 0x7fffffff; rnd = rng(seed);
    S = {el: 0, c: 0, n: 0, sh: 0, taps: 0, lastTap: -1e9, fixed: 0, last: false, lastT: 0, stop: false,
      nums: [], rip: null, wobT: -1e9, sig: false, sigShown: null, stars: mkStars(rng(7)), field: o.field, fence: o.fence};
    B.farm && B.farm.lockFromNight && B.farm.lockFromNight(t0);   // v2: the farm shuts once a night starts (10.6)
    if (!o.resume) B.jarRoll && B.jarRoll();   // safety: a full jar left by an unfinished night rolls now (a resumed night keeps it for its end)
    const sv = B.save.get(), ts = o.ms ? Math.min(1, len / 600000) : 1, mins = o.mins || len / 60000;   // ts squeezes play times on test nights (?t=) only: a real 5-min night keeps human-paced breaths, Puff's sets end at its cut
    S.order = S.stars.map((s, i) => i).sort((a, b) => S.stars[a].y - S.stars[b].y || a - b);
    S.rank = []; S.order.forEach((i, r) => { S.rank[i] = r; });
    S.cf = Object.assign({}, B.comfort ? B.comfort() : {});   // v1.3 comfort, fixed for the night
    S.extra = mkExtra(sv); S.ts = ts; S.skyT = -1e9; S.sky = null; S.kind = 'plain'; S.gcyc = 0; S.ringT = -1e9;
    S.dr = null; S.caught = {dream: 0, gold: 0, cap: 0, stubborn: 0}; S.spawned = {dream: 0, gold: 0, capless: 0, stubborn: 0}; S.stubN = 0; S.prevStub = false;
    let n = dreamN(mins); const endT = PL.endP * len - (DR.fallMsLate + DR.fadeMs) * ts, a = DR.p0 * len, sp = (endT - a) / n;
    S.dq = []; for (let i = 0; i < n; i++) S.dq.push(Math.max(a, Math.min(endT, a + sp * (i + 0.5 + (rnd() * 2 - 1) * DR.jit))));
    S.dEnd = endT;
    S.goldT = GD.on && rnd() < GD.chance ? (GD.p0 + (GD.p1 - GD.p0) * rnd()) * len : -1;
    S.run = {t0, ms: len, mins: o.mins || 0, seed, field: o.field, fence: o.fence}; S.runT = -1e9;
    const gOn = !!(o.guide || o.routine), gN = gOn && !o.resume && PT.guide && S.cf.puff !== false ? BR2.count(len, ts, N.endMs()) : 0;   // Sleep v2: the guide
    S.pst = null; S.vOn = o.resume ? !!o.v : gOn; S.vL0 = o.resume && o.vL ? o.vL : null; S.run.v = S.vOn;   // pst: Puff's jar star gliding; vOn: the sleep veil (5.1)
    S.G = gN || (o.resume && o.g) ? mkG(gN, !(sv.breaths > 0)) : null; S.run.g = !!S.G;   // a resumed breathing night carries on with drift breaths
    if (S.G && gN) { const W = PT.wait.slice(0, gN).reduce((a, b) => a + b, 0), gE = Math.min(lb(gN), (PT.introMs + W + gN * PT.cycleMs) * ts);   // dream stars, gold,
      const a2 = Math.max(DR.p0 * len, gE + 0.02 * len); S.dq = a2 >= endT ? [] : S.dq.map((q, i) => Math.max(a2, Math.min(endT, a2 + (endT - a2) / n * (i + 0.5 + (rnd() * 2 - 1) * DR.jit))));   // capless and stubborn
      if (S.goldT >= 0) S.goldT = Math.max(S.goldT, a2); }   // sheep come after the guided breaths
    go('run');
  };
  // resume after a reload (save.run, written at start and every RUN_MS): the same night from the same seed, caught up quietly
  const RUN_MS = 3000;
  function keep(el, p) { if (el - S.runT < RUN_MS) return; S.runT = el; B.save.set({run: Object.assign({}, S.run, {taps: S.taps, p})}); }
  const fixT0 = (r, now) => { const at = (r.p || 0) * r.ms; return now - r.t0 < at ? now - at : r.t0; };   // clock went back: no time passed
  { const r = B.save && B.save.get().run, now = Date.now();   // on load, before main.js reads save.run: undo a clock set back mid-night
    if (r && r.ms > 0 && fixT0(r, now) !== r.t0) B.save.set({run: Object.assign({}, r, {t0: fixT0(r, now)})}); }
  N.resume = (r, now) => { if (!r || !(r.ms > 0)) return st; if (now == null) now = Date.now();
    N.start({mins: r.mins, ms: r.ms, now: fixT0(r, now), seed: r.seed, field: r.field, fence: r.fence, resume: true, g: r.g, v: r.v, vL: r.vL}); S.taps = Math.min(T.tapCap, r.taps || 0);
    N.tick(now); return st; };

  const BR = T.breath, brIn = p => BR.in0 + (BR.in1 - BR.in0) * B.smooth(BR.p0, BR.p1, p), brOut = p => BR.out0 + (BR.out1 - BR.out0) * B.smooth(BR.p0, BR.p1, p);
  const breathOn = p => S.cf.breath && p >= BR.p0;
  const cyc = p => { const c = Math.min(T.cycMax, (T.cyc0 + T.cycK * Math.pow(p, T.cycE)) * (1 + T.tapK * S.taps)) * 1000;
    if (!breathOn(p)) return c; const b = (brIn(p) + brOut(p)) * S.ts;   // 9.4: one sheep per breath, never faster than the curve;
    return S.ts < 1 ? b : Math.max(c, b); };   // test nights (?t=) scale the breath by ts like the other play times and lock to it alone
  N.breathMs = p => ({in: brIn(p) * S.ts, out: brOut(p) * S.ts});
  const sc = () => N.endMs() / T.endMs;               // ending time scale (1 on real nights)
  const landC = T.split[0] + T.split[1];
  const hopH = p => T.hop0 + (T.hop1 - T.hop0) * B.smooth(0, 1, p);
  function slipChance(p) { for (const [u, ch] of T.slip) if (p < u) return ch; return -1; }
  function pickKind() { let w = 0; for (const k of KINDS) w += T.slipW[k]; let r = rnd() * w;
    for (const k of KINDS) if ((r -= T.slipW[k]) < 0) return k; return 'repeat'; }
  function sigList() { const l = B.TEXT && B.TEXT.slips; return l && l.length ? l : KINDS.map(k => ({kind: k})); }
  // expand a slip template; returns {text, last} where last is the last number written (the count moves there)
  function expand(tp, n) { let last = null;
    const text = String(tp).replace(/\{(n|d)([+-]\d+)?\}/g, (m, v, k) => {
      if (v === 'd') return String(n)[0];
      const x = Math.max(1, n + (k ? +k : 0)); last = x; return String(x); });
    return {text, last}; }
  function applyKind(kind) {               // the kind rule on the shown count; returns text
    if (kind === 'repeat') { S.sh = Math.max(1, S.sh - 1); return String(S.sh); }
    if (kind === 'skip') { S.sh += 2 + (rnd() < 0.5 ? 1 : 0); return String(S.sh); }
    if (kind === 'back') { S.sh = Math.max(1, S.sh - 1 - Math.floor(rnd() * 3)); return String(S.sh); }
    if (kind === 'trail') return String(S.sh)[0];
    if (kind === 'stretch') { const s = String(S.sh); return s + ' ' + s.slice(-1); }
    return String(S.sh);
  }
  // the text of the next number (null = none shown); adv: a hop moves the count on. Slips really lose the count.
  function shown(p, adv) {
    const ch = slipChance(p); if (ch < 0) return null;
    if (adv) S.sh++; S.sh = Math.max(1, S.sh);
    if (!(ch > 0 && rnd() < ch)) return String(S.sh);
    if (!S.sig && p >= T.sigP) {
      const l = sigList(), g = l[B.save.get().slipIdx % l.length]; S.sig = true;
      let txt;
      if (g.shown) { const base = adv ? S.sh - 1 : S.sh, r = expand(g.shown, Math.max(1, base));
        txt = r.text; if (r.last != null) S.sh = r.last; else if (g.kind !== 'trail' && g.kind !== 'stretch') applyKind(g.kind); }
      else txt = applyKind(KINDS.indexOf(g.kind) >= 0 ? g.kind : pickKind());
      S.sigShown = {kind: g.kind, text: txt};
      return txt;
    }
    return applyKind(pickKind());
  }
  const tw = t => B.art && B.art.textW ? B.art.textW(t) : String(t).length * 4 - 1;   // text width, px
  const edge = (x, w) => { const h = Math.ceil(w / 2) + 1; return h * 2 >= B.W ? B.W / 2 : Math.max(h, Math.min(B.W - h, x)); };  // whole string on screen
  function addNum(txt, x, y, tap, el, p) {
    if (txt == null) return;
    const late = p > T.numLateP;
    S.nums.push({x0: x, y0: y, t: el, life: late ? T.numMsLate : T.numMs, dx: late ? (rnd() * 2 - 1) * T.numDrift : 0,
      a0: (tap ? T.numA : T.hopNumA) * B.dim(p), text: txt, tap});
    if (S.nums.length > T.numMax) { const o = S.nums[0]; o.life = Math.min(o.life, el - o.t + 600); }  // oldest fades out faster
    while (S.nums.length > T.numMax + 1) S.nums.shift();
  }
  function pos(c, h) {                    // sheep along a cycle, c 0..1
    const a = T.split[0];
    if (c < a) return {x: X0 + (FX - HW - X0) * c / a, y: GY, phase: 'in', k: 0};
    if (c < landC) { const k = (c - a) / (landC - a); return {x: FX - HW + 2 * HW * k, y: GY - h * Math.sin(Math.PI * k), phase: 'hop', k}; }
    return {x: FX + HW + (X1 - FX - HW) * (c - landC) / (1 - landC), y: GY, phase: 'out', k: 1};
  }
  function landed(t, p, quiet, lead) {   // lead: a guided out starts here and plays the tok itself
    S.n++; S.wobT = t; B.emit('hop', {n: S.n, quiet: !!quiet});
    if (!quiet && !lead) B.sound && B.sound.hop && B.sound.hop(S.n);   // one sound per sheep as it clears the fence
    addNum(st === 'run' ? shown(p, true) : null, FX + HW, GY - 16, false, t, p);
  }
  function step(el, quiet) {              // move the world from S.el to el
    if (S.G) return gStep(el, quiet);
    const endS = len - N.endMs(); S.q = !!quiet;   // quiet catch-up (hidden tab, reload): no 'special' events, so no tours for unseen things
    while (S.el < el) {
      const dt = Math.min(250, el - S.el), t = S.el + dt, p = clamp(t / len);
      if (!S.last) {
        let c = S.c + dt / (S.gcyc || S.fixed || cyc(p));
        if (S.kind === 'stubborn') {      // 8.2.4: walks up, sits; a nudge (or waitMs) and a short head shake, then it hops on
          if (S.sitT == null) { if (c >= S.cStop) { c = S.cStop; S.sitT = t; } }
          else if (S.goT == null) { c = S.c; if (t - S.sitT >= SB.waitMs * S.ts) { S.goT = t; S.wobT = t; } }
          else if (t - S.goT < SHAKE * S.ts) c = S.c;
        }
        if (S.c < landC && c >= landC) landed(t, p, quiet);
        if (c >= 1) {                     // next sheep walks in; the last loop cycles stretch to meet the ending exactly
          c -= 1; const R = endS - t, k = R / cyc(p);
          const was = S.kind; S.kind = 'plain'; S.gcyc = 0;
          if (R <= 0 || (S.fixed && R < S.fixed / 2)) { S.last = true; S.lastT = t; c = 0; }   // a step's leftover is no extra sheep
          else if (k < 2.5) S.fixed = R / Math.max(1, Math.floor(k));   // stretch only: the last cycles never run faster
          else if (S.goldT >= 0 && t >= S.goldT && !S.dr) {   // the golden sheep walks in (one per night, never beside a dream star)
            const gc = Math.max(GD.minMs, cyc(p) * GD.cyc);
            if (t <= GD.p1 * len && t + gc <= PL.endP * len) { S.kind = 'gold'; S.gcyc = gc; S.gT = t; S.gHit = false;
              S.spawned.gold++; !S.q && B.emit('special', {kind: 'gold'}); }
            S.goldT = -1;
          }
          if (S.kind === 'plain' && !S.last && !S.dr && k >= 2.5) special(t, p, was);
        }
        S.c = c;
      } else if (!S.stop) {               // the last sheep walks in, hops, lands and stops
        const u = clamp((t - S.lastT) / ((T.endMs - T.curlAt) * sc()));
        const c = u < 0.8 ? landC * u / 0.8 : landC + 0.1 * (1 - Math.pow(1 - (u - 0.8) / 0.2, 2));
        if (S.c < landC && c >= landC) landed(t, p, quiet);
        S.c = c; if (u >= 1) S.stop = true;
      }
      S.el = t; play(t);
      if (st === 'run' && t >= endS) go('end');
    }
  }
  function capCh(p) { return p < CL.p0 ? CL.ch0 : CL.ch0 * (1 - clamp((p - CL.p0) / (CL.p1 - CL.p0))); }
  function special(t, p, was) {          // a new sheep walks in: stubborn (8.2.4) or capless (8.2.3); both stop by p 0.5
    const e = PL.endP * len, walk = cyc(p) * T.split[0];
    if (SB.on && p < SB.pMax && S.stubN < SB.max && was !== 'stubborn' && t + walk + SB.waitMs * S.ts <= e && rnd() < SB.odds) {
      S.kind = 'stubborn'; S.stubN++; S.sitT = S.goT = null;
      S.cStop = T.split[0] * clamp((FX - 6 - SB.stopPx - 8 - X0) / (FX - HW - X0));   // front of the sheep stopPx before the fence
    } else if (CL.on && t + walk <= e && rnd() < capCh(p)) { S.kind = 'capless'; S.capT = null; }
    else return;
    S.spawned[S.kind]++; !S.q && B.emit('special', {kind: S.kind});
  }
  const live = () => S.G ? S.kind === 'gold' || (S.kind === 'capless' && S.capT == null && S.G.ph === 'out') || (S.kind === 'stubborn' && S.goT == null) : S.kind === 'gold' || (S.kind === 'capless' && S.capT == null && S.c < T.split[0]) || (S.kind === 'stubborn' && S.goT == null);
  function play(t) {                      // dream-star spawns, falls, settles and glides into the jar
    const d = S.dr, ts = S.ts;
    if (d) {
      if (d.cT != null) { if (t - d.cT >= DR.glideMs * ts) land(d); }
      else if (t - d.t >= d.fall + DR.fadeMs * ts) S.dr = null;
    }
    if (!S.dr && S.dq.length && t >= S.dq[0]) {
      const at = S.dq.shift(), late = at / len >= PL.lateP;
      if (live()) { if (t + 250 <= S.dEnd) S.dq.unshift(t + 250); return; }   // wait while a special sheep can be tapped
      const fall = (late ? DR.fallMsLate : DR.fallMs) * ts;
      if (t - at > fall) return;            // missed while hidden: it fell and faded unseen
      S.dr = {t, fall, x0: 20 + Math.floor(rnd() * 90), y0: 12 + Math.floor(rnd() * 30), y1: GY + 6 + Math.floor(rnd() * 30), gold: false};
      S.spawned.dream++; !S.q && B.emit('special', {kind: 'dream'});
    }
  }
  function land(d) { S.dr = null; B.jarAdd(d.n, d.gold); if (d.gold) B.save.set({gold: B.save.get().gold + 1}); }
  function dpos(d, t) {                   // {x, y, a, glide, live}
    const J = N.JAR();
    if (d.cT != null) { const g = clamp((t - d.cT) / (DR.glideMs * S.ts)), e = B.smooth(0, 1, g);
      return {x: d.cx + (J.x - d.cx) * e, y: d.cy + (J.y - d.cy) * e - 10 * Math.sin(Math.PI * e), a: 0.9 * (1 - 0.4 * g), glide: g, live: false}; }
    const k = (t - d.t) / d.fall;
    if (k < 1) return {x: d.x0 + DR.zig * Math.sin(k * Math.PI * 4), y: d.y0 + (d.y1 - d.y0) * k, a: 0.9 * clamp((t - d.t) / 600), glide: 0, live: true};
    return {x: d.x0, y: d.y1, a: 0.9 * (1 - clamp((t - d.t - d.fall) / (DR.fadeMs * S.ts))), glide: 0, live: false};
  }
  const idle = () => ({p: st === 'black' ? 1 : 0, dim: B.dim(st === 'black' ? 1 : 0), stage: st, sheep: null, nums: [], ripples: [],
    stars: [], line: {text: '', a: 0}, fade: st === 'black' ? 1 : 0, dimmer: B.comfort && B.comfort().dim ? T.comfort.dimmer : 1, night: false, breath: null, sky: null, sun: null, moon: null, dream: [], jar: jarV()});
  const PALF = {sky: '#0b0d1e', skyLo: '#0d1024', ground: '#141834'};   // meadow, used when art.js is not loaded (sims)
  function jarV() { const s = B.save.get(); return {fill: s.jar / JR.cap, gold: Math.min(s.jar, s.jarGold) / JR.cap}; }
  N.jarV = jarV;
  // quit(): the player leaves mid-night (the back button). Back to pick with nothing counted: no nights + 1, no calendar moon, no sack stamp;
  // save.run is cleared so a reload doesn't resume it; a star still gliding is dropped (it never reached the jar)
  N.quit = () => { if (!S || (st !== 'run' && st !== 'end')) return false; S.dr = null; S.pst = null; B.save.set({run: null}); go('pick'); B.emit('quit', {}); return true; };
  function finish() {                     // night's end: a star still gliding lands, a full jar becomes a constellation
    if (S.dr && S.dr.cT != null) land(S.dr); S.dr = null; if (S.pst) pfLand(); B.jarRoll && B.jarRoll(); }
  // ---------- Sleep v2: one breathing night (docs/sleep-v2.md 3-5, 10) ----------
  // S.G (null: the old curve) runs one breath at a time on the night clock: guided breaths (intro, invite until a touch or wait(b), in, hold,
  // out; tempo 1.0, no pauses), then settle breaths (the hold melts), then drift breaths (in, out) to the end. Each breath's lengths are fixed
  // when it starts and every curve is a pure function of time from its records, so nothing jumps however the frames fall. One sheep per
  // breath: it waits at xWait, rises on the in, floats over the hold, lands as the out starts and walks off while the next walks in.
  const PS = PT.sheep, lerp = (a, b, k) => a + (b - a) * k;
  const ss = u => (u = clamp(u), u * u * (3 - 2 * u)), sss = u => (u = clamp(u), u * u * u * (u * (u * 6 - 15) + 10));
  const BR2 = B.breath = {ss, sss,
    I: g => 1 - (1 - PT.Imin) * sss(g),
    fIdle: t => PT.idleF * (1 - Math.cos(2 * Math.PI * Math.max(0, t) / PT.idleMs)) / 2,
    fIn: (u, i0) => (i0 || 0) + (1 - (i0 || 0)) * sss(u),            // from the idle breath (i0 at that moment) to full, no kink
    fHold: u => 1 + PT.holdBob * (1 - Math.cos(2 * Math.PI * clamp(u))) / 2,
    fOut: u => 1 - sss(Math.pow(clamp(u), PT.outPow)),
    air(t, a, h, L) {                     // the sheep from the in's start: in a ms, hold h ms, lift L px -> {x, lift}; h 0 is a plain arc hop
      const k = Math.min(1, h / PS.landMs), Rd = lerp(a / 2, a, k), Fd = lerp(a / 2, PS.landMs, k), fl = Math.max(0, a + h - Rd - Fd),
        xm = PS.xHold - (PS.xHold - PS.xIn) * Math.min(1, h / PT.keepMs);
      const x = t < a ? lerp(PS.xWait, xm, ss(t / a)) : h > 0 ? lerp(xm, PS.xHold, ss((t - a) / h)) : PS.xHold;
      let lift = 0; if (t > 0 && t < Rd) lift = L * sss(t / Rd);
      else if (t >= Rd && t < Rd + fl) { const v = (t - Rd) / fl, s = Math.sin(Math.PI * v); lift = L + PS.bob * s * s * (1 - v); }   // a soft bob that dies out
      else if (t >= Rd + fl && t < a + h) lift = L * (1 - sss((t - Rd - fl) / Fd));
      return {x, lift}; },
    walkIn: (u, x0) => lerp(x0 == null ? X0 : x0, PS.xWait, ss(u)), walkOff: u => lerp(PS.xHold, X1, ss(u)),
    place(k) { const g = PT.guideSpot, z = PT.sleepSpot; return {x: lerp(g.x, z.x, k), y: lerp(g.y, z.y, k), s: lerp(g.s, z.s, k)}; },
    count(len, ts, endMs) { const n = Math.max(0, Math.min(PT.N, Math.floor((len - endMs - PT.tailMs * ts) / (PT.cycleMs * ts)))); return n < PT.minN ? 0 : n; }};
  function mkG(n, first) { const ie = n ? PT.introMs * S.ts : 0;
    return {N: n, mode: n ? 'guide' : 'drift', ph: n ? 'intro' : 'out', pt: 0, pm: ie || PT.drift.out * S.ts, ie, rT: 0, b: 0, gb: 0, j: 0, stars: 0,
      br: {kind: 'pre', t: -1e9, a: 0, h: 0, o: ie || PT.drift.out * S.ts}, lv: null, sid: 1, down: false, fresh: false, hv: 0, hc: -1e9, hd: false,
      skipT: null, gEnd: n ? null : 0, first, miss: false, th0: 0, LU: 0, land: false}; }
  function heldAt(t) { const G = S.G, d = t - G.hc; return G.hd ? G.hv + (1 - G.hv) * ss(d / PS.cloud.inMs) : G.hv * (1 - ss(d / PS.cloud.outMs)); }
  function gAt(t) { const G = S.G, br = G.br; if (!G.N) return 1;   // guided progress 0..1, continuous (it rests during an invite)
    return Math.min(1, (G.gb + (br.kind === 'guide' && (G.ph === 'in' || G.ph === 'hold' || G.ph === 'out') ? clamp((t - br.t) / (br.a + br.h + br.o)) : 0)) / G.N); }
  function kAt(t) { const G = S.G, ie = G.ie; let k = !G.N ? 1 : t < ie ? 1 - sss(t / ie) : sss((gAt(t) - PT.sinkFrom) / (1 - PT.sinkFrom));
    if (G.skipT != null) k += (1 - k) * sss((t - G.skipT) / (PT.skipMs * S.ts)); return k; }
  function pe(state, ms, at, inMs) { const G = S.G; if (S.q) { G.miss = true; return; }   // sound and buzz per phase; never a catch-up
    B.emit('puff', {state, ms, b: G.mode === 'guide' ? G.br.b : G.N, I: BR2.I(gAt(S.el)), at: at || 0, inMs}); }
  function peNow(t) { const G = S.G, br = G.br;   // back from a hidden page: join the current phase only
    if (G.ph === 'intro' || G.ph === 'invite') return pe('invite', 0);
    if (G.ph !== 'in' && G.ph !== 'hold' && G.ph !== 'out') return;
    if (br.kind === 'guide') pe(G.ph, G.ph === 'in' ? br.a : G.ph === 'hold' ? br.h : br.o, t - (G.ph === 'in' ? br.t : G.ph === 'hold' ? br.t + br.a : G.pt));
    else if (br.kind !== 'pre') pe(G.mode === 'settle' ? 'settle' : 'drift', br.a + br.h + br.o, t - br.t, br.a + br.h); }
  function lb(b) { const G = S.G; return len - N.endMs() - PT.tailMs * S.ts - (G.N - b) * PT.cycleMs * S.ts; }   // the latest start that still fits
  function gIn(t, touched) { const G = S.G, ts = S.ts, th = thumbAt(t);
    G.br = {kind: 'guide', b: G.b, t, a: PT.inMs * ts, h: PT.keepMs * ts, o: PT.outMs * ts, L: PS.lift, amp: 1, touched: !!touched}; G.b++;
    G.ph = 'in'; G.pt = t; G.th0 = th; G.fresh = false; pe('in', G.br.a); }
  function gInvite(t) { const G = S.G; G.ph = 'invite'; G.pt = t; G.pm = Math.max(0, Math.min(PT.wait[G.b] == null ? 0 : PT.wait[G.b] * S.ts, lb(G.b) - t));
    if (G.fresh) return gIn(t, true); pe('invite', 0); }
  function curve(p) { return Math.min(T.cycMax, (T.cyc0 + T.cycK * Math.pow(p, T.cycE)) * (1 + T.tapK * S.taps)) * 1000; }
  function gNext(t) {                     // the next settle or drift breath, stretched to meet the ending; or the last sheep
    const G = S.G, ts = S.ts, p = clamp(t / len);
    if (G.mode === 'settle' && G.j >= PT.settle.n) G.mode = 'drift';
    let a, h, o, L, amp;
    if (G.mode === 'settle') { const k = ss(++G.j / PT.settle.n); a = lerp(PT.inMs, PT.settle.in1, k); h = PT.keepMs * (1 - k); o = lerp(PT.outMs, PT.settle.out1, k);
      L = lerp(PS.lift, hopH(p), k); amp = lerp(1, 0.6, k); }
    else { const D = PT.drift, k = ss((p - D.slowFrom) / (1 - D.slowFrom)); a = lerp(D.in, D.in2, k); h = 0; o = lerp(D.out, D.out2, k); L = hopH(p); amp = 0.6; }
    a *= ts; h *= ts; o *= ts;
    const c0 = a + h + o, c = ts < 1 ? c0 : Math.max(c0, curve(p)), R = len - N.endMs() - t, k = R / c;
    if (k < 1) return gLast(t);
    const m = (k < 2.5 ? R / Math.floor(k) : c) / c0;      // never faster: only stretched
    G.br = {kind: G.mode, j: G.j, t, a: a * m, h: h * m, o: o * m, L, amp}; G.ph = 'in'; G.pt = t;
    pe(G.mode, G.br.a + G.br.h + G.br.o, 0, G.br.a + G.br.h); }
  function gLast(t) { const G = S.G; G.ph = 'last'; G.pt = t; G.LU = (T.endMs - T.curlAt) * sc(); G.land = false; G.br = {kind: 'last', t, a: 0, h: 0, o: 0, L: hopH(clamp(t / len)), amp: 0.6};
    S.last = true; S.lastT = t; }
  function gOut(t) {                      // the sheep lands: the out starts, the next sheep walks in (and maybe is special)
    const G = S.G, br = G.br, p = clamp(t / len), lead = br.kind === 'guide';
    G.ph = 'out'; G.pt = t; landed(t, p, S.q, lead);
    G.lv = {id: G.sid++, kind: S.kind}; const was = S.kind; S.kind = 'plain'; S.capT = null; S.sitT = S.goT = null;
    if (G.mode !== 'guide' && !S.last) {
      if (S.goldT >= 0 && t >= S.goldT && !S.dr) { if (t <= GD.p1 * len && t + br.o + 15000 * S.ts <= PL.endP * len) { S.kind = 'gold'; S.gHit = false;
        S.spawned.gold++; !S.q && B.emit('special', {kind: 'gold'}); } S.goldT = -1; }
      if (S.kind === 'plain' && !S.dr) specialG(t, p, was, br.o); }
    if (lead) pe('out', br.o); }
  function specialG(t, p, was, walk) {    // as special(): stubborn sits at the fence until a nudge (or waitMs), capless walks in bare-headed
    const e = PL.endP * len;
    if (SB.on && p < SB.pMax && S.stubN < SB.max && was !== 'stubborn' && t + walk + SB.waitMs * S.ts <= e && rnd() < SB.odds) { S.kind = 'stubborn'; S.stubN++; }
    else if (CL.on && t + walk <= e && rnd() < capCh(p)) S.kind = 'capless';
    else return;
    S.spawned[S.kind]++; !S.q && B.emit('special', {kind: S.kind}); }
  function gDone(t) {                     // the out ends: a guided breath counts (maybe a jar star); then the next invite, settle or drift breath
    const G = S.G, br = G.br; G.lv = null; G.rT = t;
    if (br.kind === 'guide') { G.gb++;
      if (br.touched) B.save.set({breaths: (B.save.get().breaths || 0) + 1});
      B.emit('breath', {n: G.gb, touched: !!br.touched});
      if (G.gb % PT.per === 0 && G.stars < PT.maxStars) { G.stars++; const q = BR2.place(kAt(t)); S.pst = {t, x0: q.x + 4, y0: q.y - 14 * q.s}; B.emit('catch', {kind: 'puff', n: 1}); } }
    if (G.mode === 'guide' && G.b < G.N && G.skipT == null) return gInvite(t);
    if (G.mode === 'guide') { G.mode = 'settle'; G.j = 0; G.gEnd = t; }
    if (S.kind === 'stubborn' && S.goT == null) { G.ph = 'wait'; G.pt = t; S.sitT = t; return; }
    gNext(t); }
  function gEv(t) {                       // the time of the current phase's next change (or null)
    const G = S.G, br = G.br;
    switch (G.ph) {
      case 'intro': return G.ie;
      case 'invite': return G.pt + G.pm;
      case 'in': return br.t + br.a;
      case 'hold': return br.t + br.a + br.h;
      case 'out': return G.pt + br.o;
      case 'wait': return S.goT == null ? S.sitT + SB.waitMs * S.ts : S.goT + SHAKE * S.ts;
      case 'last': return G.land ? G.pt + G.LU : G.pt + 0.8 * G.LU;
    }
    return null; }
  function gGo(e) {
    const G = S.G, br = G.br;
    switch (G.ph) {
      case 'intro': if (G.skipT != null) { G.mode = 'settle'; G.j = 0; G.gEnd = e; return gNext(e); } return gInvite(e);
      case 'invite': return gIn(e, false);
      case 'in': if (br.h > 0) { G.ph = 'hold'; G.pt = e; if (br.kind === 'guide') pe('hold', br.h); return; } return gOut(e);
      case 'hold': return gOut(e);
      case 'out': return gDone(e);
      case 'wait': if (S.goT == null) { S.goT = e; S.wobT = e; return; } return gNext(e);
      case 'last': if (!G.land) { G.land = true; landed(e, clamp(e / len), S.q); return; } G.ph = 'stop'; S.stop = true; return;
    } }
  function gStep(el, quiet) {
    const endS = len - N.endMs(); S.q = !!quiet;
    while (S.el < el) {
      const t = Math.min(el, S.el + 250);
      for (let i = 0; i < 50; i++) { const e = gEv(t); if (e == null || e > t) break; gGo(Math.max(e, S.el)); }
      S.el = t; play(t);
      if (S.pst && t - S.pst.t >= DR.glideMs * S.ts) pfLand();
      if (st === 'run' && t >= endS) go('end');
    }
  }
  function thumbAt(t) { const G = S.G, TH = PT.thumb; if (!G.N || G.mode !== 'guide') return 0;
    const sk = G.skipT == null ? 1 : 1 - ss((t - G.skipT) / (PT.skipFade * S.ts)), I = BR2.I(gAt(t));
    if (G.ph === 'invite' && G.b < TH.upTo) return TH.a * I * sk * (0.5 + 0.5 * BR2.fIdle(t - G.rT) / PT.idleF) * ss((t - G.pt) / 300);
    if (G.ph === 'in' && G.br.b < TH.upTo) return G.th0 * sk * (1 - ss((t - G.br.t) / 300));
    return 0; }
  function gSheep(t) {                    // {main, next, act}: main the hopping (or leaving) sheep, next the one walking in during an out
    const G = S.G, br = G.br, I = BR2.I(gAt(t)), cl = br.kind === 'guide' ? PS.cloud.a * I * heldAt(t) : 0;
    const mk = (id, kind, x, lift, phase, cloud) => ({id, kind, x, lift, phase, cloud});
    let main = null, next = null;
    if (G.ph === 'intro') main = mk(G.sid, S.kind, BR2.walkIn(t / G.ie, 6), 0, 'in', 0);   // the first sheep trots in from the left edge as Puff rises
    else if (G.ph === 'invite' || G.ph === 'wait') main = mk(G.sid, S.kind, PS.xWait, 0, 'in', 0);
    else if (G.ph === 'in' || G.ph === 'hold') { const q = BR2.air(t - br.t, br.a, br.h, br.L); main = mk(G.sid, S.kind, q.x, q.lift, q.lift > 0.05 ? 'hop' : 'in', cl); }
    else if (G.ph === 'out') { const u = (t - G.pt) / br.o;
      if (G.lv) main = mk(G.lv.id, G.lv.kind, BR2.walkOff(u), 0, 'out', cl * (1 - ss(u)));
      next = mk(G.sid, S.kind, BR2.walkIn(u), 0, 'in', 0); }
    else { const u = clamp((t - G.pt) / G.LU), v = u / 0.8;   // the last sheep: one soft hop, lands, stops (and curls in the ending)
      main = mk(G.sid, S.kind, lerp(PS.xWait, FX + HW + 1, ss(u)), v >= 1 ? 0 : br.L * (v < 0.5 ? sss(2 * v) : 1 - sss(2 * v - 1)), G.ph === 'stop' ? 'stop' : v < 1 ? 'hop' : 'out', 0); }
    if (!main && next) { main = next; next = null; }
    return {main, next, act: next || main}; }
  function fAt(t) { const G = S.G, br = G.br, idle = BR2.fIdle(t - G.rT);
    if (G.ph === 'in') { const A = br.amp || 1; return idle + (A - idle) * sss((t - br.t) / br.a); }   // from the idle breath, no kink
    if (G.ph === 'hold') return (br.amp || 1) * BR2.fHold((t - br.t - br.a) / br.h);
    if (G.ph === 'out' && br.kind !== 'pre') return (br.amp || 1) * BR2.fOut((t - G.pt) / br.o);
    return idle; }
  function gView(t, curl) {               // view.guide
    const G = S.G, br = G.br, g = gAt(t), I = BR2.I(g), q = BR2.place(kAt(t)), ts = S.ts;
    const sk = G.skipT == null ? 1 : 1 - ss((t - G.skipT) / (PT.skipFade * ts));
    let ph = G.mode === 'guide' ? G.ph : G.mode === 'settle' ? 'settle' : 'drift', u = 0;
    if (G.ph === 'intro') u = clamp(t / G.ie); else if (G.ph === 'invite') u = G.pm > 0 ? clamp((t - G.pt) / G.pm) : 1;
    else if (G.ph === 'in') u = clamp((t - br.t) / br.a); else if (G.ph === 'hold') u = clamp((t - br.t - br.a) / br.h); else if (G.ph === 'out') u = clamp((t - G.pt) / br.o);
    if (G.mode === 'guide' && G.ph === 'out' && br.kind === 'pre') ph = 'invite';
    const fade = G.mode === 'settle' ? 1 - ss((G.j - 1 + clamp((t - br.t) / (br.a + br.h + br.o))) / PT.settle.n) : G.mode === 'drift' ? 0 : 1;
    const ring = I * sk * fade, glow = G.ph === 'hold' ? ring * u : G.ph === 'out' && br.kind !== 'pre' && br.kind !== 'drift' ? ring * (1 - ss((t - G.pt) / (PT.ring.drainMs * ts))) : 0;
    const skip = G.mode === 'guide' && G.skipT == null ? (G.ie ? ss(t / G.ie) : 1) : G.skipT != null ? sk : G.gEnd != null ? 1 - ss((t - G.gEnd) / (PT.skipFade * ts)) : 0;
    const bi = G.mode !== 'guide' ? G.N : G.ph === 'intro' || G.ph === 'invite' ? G.b : br.b;
    return {b: bi, N: G.N, ph, sub: G.ph, u, f: fAt(t), I, held: heldAt(t), g, x: q.x, y: q.y, s: q.s, thumb: thumbAt(t), ring, glow, a: 1, skip: Math.max(0, skip),
      words: !!(G.first && G.mode === 'guide' && G.skipT == null && bi < (PT.words || 0)), touched: !!(br.kind === 'guide' && br.touched), curl}; }
  N.guiding = () => !!(S && S.G && S.G.mode === 'guide' && S.G.skipT == null && st === 'run');
  N.press = (down, now) => { if (!N.guiding()) return false; if (now == null) now = Date.now();   // play.js: a touch on the lower half
    const el = Math.min(len, now - t0); step(el, el - S.el > 1000); if (!N.guiding()) return false;
    const G = S.G, t = S.el; down = !!down; if (down === G.hd) return true;
    G.hv = heldAt(t); G.hc = t; G.hd = down; G.down = down; if (!down) return true;
    if (G.ph === 'intro') G.fresh = true; else if (G.ph === 'invite') gIn(t, true); else if (G.ph === 'in' || G.ph === 'hold') G.br.touched = true;
    return true; };
  N.skip = now => { if (!N.guiding()) return false; if (now == null) now = Date.now(); const el = Math.min(len, now - t0); step(el, el - S.el > 1000);
    const G = S.G, t = S.el; if (G.mode !== 'guide') return false; G.skipT = t; G.hv = heldAt(t); G.hc = t; G.hd = false;
    if (G.ph === 'invite') { G.mode = 'settle'; G.j = 0; G.gEnd = t; gNext(t); }   // in the intro: the settle starts as the first sheep reaches the fence
    return true; };   // mid-breath: that breath finishes on its curve (it counts), then the settle
  function pfLand() { S.pst = null; B.jarAdd(1, false); B.save.set({puffNew: (B.save.get().puffNew || 0) + 1}); }
  const PV = {x: PT.sleepSpot.x, y: PT.sleepSpot.y, s: 1, state: 'drift', ph: 0, a: 1, ring: 0, held: false, motes: []};
  function pfView(el) {                  // guide off: the small Puff asleep at its spot all night (curl at the end)
    const E = sc(), ca = len - T.curlAt * E;
    if (el >= ca) { PV.state = 'curl'; PV.ph = clamp((el - ca) / (T.curlMs * E)); } else { const pr = PT.drift.in + PT.drift.out; PV.state = 'drift'; PV.ph = (el % pr) / pr; }
    return PV; }
  function veilAt(el) {                  // 5.1: the frame never brightens from Sleep; the veil thins only as the sky under it darkens
    if (!S.vOn || !S.sky || S.cf.night) return 0; const Ls = B.luma(S.sky.mid); if (S.vL0 == null) S.vL0 = S.run.vL = Ls;   // always night is dark already; vL is saved, so a reload keeps the veil
    const Ln = B.luma(PT.veilCol), a = 1 - (1 - PT.veil0) * (S.vL0 - Ln) / Math.max(1, Ls - Ln);
    return Math.max(PT.veilMin, Math.min(PT.veil0, a)) * ss(el / PT.veilIn); }
  N.tick = now => {
    if (!S || (st !== 'run' && st !== 'end')) return idle();
    if (now == null) now = Date.now();
    const el = Math.min(len, now - t0), qt = el - S.el > 1000; step(el, qt); if (S.G && S.G.miss && !qt && st !== 'black') { S.G.miss = false; S.q = false; peNow(S.el); }
    if (el >= len) {
      finish(); go('black'); const s = B.save.get(); B.save.set({nights: s.nights + 1, punIdx: s.punIdx + 1, slipIdx: s.slipIdx + 1, run: null});
      B.calMark && B.calMark(now);
      B.emit('black', {night: true}); B.lock && B.lock.black && B.lock.black(now);
      return idle();
    }
    const p = clamp(el / len), left = len - el, E = sc();
    if (!S.G || S.G.mode !== 'guide') keep(el, p);   // a reload mid-guide goes back to the moon screen
    const curl = clamp((el - (len - T.curlAt * E)) / (T.curlMs * E));
    const wk = (el - S.wobT) / T.wobMs, wob = wk >= 0 && wk < 1 ? T.wob * Math.sin(wk * Math.PI * 2 * T.wobSwings) * (1 - wk) : 0;
    let sheep, next = null, gh = null;
    if (S.G) { const q = gSheep(el), I = BR2.I(gAt(el)), sv = s => s && s.x > X0 && s.x < X1 ? {x: s.x, y: GY, lift: s.lift, cloud: s.cloud, frame: 0,
        walk: Math.floor(s.x / 4) & 1, phase: S.stop && s === q.main ? 'stop' : s.phase, curl: s === q.main ? curl : 0, wobble: s === q.main ? wob : 0, n: S.n, id: s.id, k: s.kind, act: s === q.act} : null;
      sheep = sv(q.main); next = sv(q.next); gh = gView(el, curl); void I; }
    else { const ps = pos(S.c, hopH(p));
      sheep = ps.x >= X1 || ps.x <= X0 ? null : {x: Math.round(ps.x), y: Math.round(ps.y),
        frame: ps.phase === 'hop' ? Math.min(3, Math.floor(ps.k * 4)) : 0, walk: Math.floor(ps.x / 4) & 1,
        phase: S.stop ? 'stop' : ps.phase, curl, wobble: wob, n: S.n}; }
    S.nums = S.nums.filter(q => el - q.t < q.life);
    const nums = S.nums.map(q => { const k = (el - q.t) / q.life, r = 1 - Math.pow(1 - k, 2), w = tw(q.text);
      return {x: Math.round(edge(q.x0 + q.dx * r, w)), y: Math.round(q.y0 - T.numRise * r), text: q.text, w,
        a: q.a0 * Math.min(1, (el - q.t) / T.numIn) * (1 - k), tap: q.tap}; });   // fades in (spec 3: never a flash)
    let ripples = [];
    if (S.rip) { const k = (el - S.rip.t) / T.ripMs; if (k >= 1) S.rip = null;
      else ripples = [{x: S.rip.x, y: S.rip.y, r: T.rip0 + (T.rip1 - T.rip0) * (1 - Math.pow(1 - k, 2)), a: T.ripA * (1 - k)}]; }
    const nf = T.stars - 1, ls = len - T.lastStarAt * E;   // 11 fade one by one from starA to starB; the last one in the ending
    const NT = !!S.cf.night;                 // always-night: no sunset, no sun, every star in, moon up from the start
    const SI = SK.starIn, sim = Math.min(SI.ms, len * 0.02), inA = pin => NT ? SI.a : SI.a * clamp((el - pin * len) / sim);
    const stars = S.stars.map((s, i) => ({x: s.x, y: s.y, k: i, a: inA(SI.p0 + (SI.p1 - SI.p0) * S.rank[i] / (T.stars - 1)) * (i < nf   // all 12 listed (k fixed)
      ? 1 - clamp((el - (T.starA + (T.starB - T.starA) * i / Math.max(1, nf - 1)) * len) / T.starMs)
      : 1 - clamp((el - ls) / (T.lastStarMs * E)))}));   // highest first fade in from starIn.p0 to p1, then fade out as in 2.4
    S.extra.forEach((s, j) => stars.push({x: s.x, y: s.y, k: T.stars + j, c: s.c,
      a: inA(s.pin) * (1 - clamp((el - (T.starA + (T.starB - T.starA) * s.out) * len) / T.starMs))}));
    if (el - S.skyT >= SK.recalcMs || !S.sky) { S.skyT = el;
      S.sky = B.skyAt(NT ? Math.max(p, SK.duskEnd) : p, (B.PAL && (B.PAL[S.field] || B.PAL.meadow)) || PALF);
      B.sound && B.sound.setDusk && B.sound.setDusk(NT ? 1 : p); }
    const SU = SK.sun, MO = SK.moon, mt = NT ? 1 : clamp(p / MO.upTo);
    const sun = !NT && p < SU.gone ? {x: SU.x, y: SU.y + Math.floor((SU.r + 1) * p / SU.gone)} : null;
    const moon = {x: Math.round(MO.x0 + (MO.x1 - MO.x0) * (1 - (1 - mt) * (1 - mt))), y: Math.round(MO.y0 + (MO.y1 - MO.y0) * mt),   // shallow arc
      a: NT ? MO.a1 : MO.a0 + (MO.a1 - MO.a0) * clamp(p / MO.aTo)};
    const A0 = T.split[0] + T.split[1] / 2;  // breath: in-breath up to the hop's top, out-breath from there (the landing tok is in it)
    const breath = !S.G && breathOn(p) && !S.last ? (S.c < A0 ? {ph: 'in', k: S.c / A0} : {ph: 'out', k: (S.c - A0) / (1 - A0)}) : null;
    const dream = []; if (S.dr) { const q = dpos(S.dr, el); if (q.a > 0) dream.push({x: Math.round(q.x), y: Math.round(q.y), a: q.a, gold: S.dr.gold, glide: q.glide}); }
    if (S.pst) { const J = N.JAR(), gk = clamp((el - S.pst.t) / (DR.glideMs * S.ts)), e = B.smooth(0, 1, gk), x0 = S.pst.x0, y0 = S.pst.y0;   // Puff's star: up from Puff, into the jar, dim
      dream.push({x: Math.round(x0 + (J.x - x0) * e), y: Math.round(y0 + (J.y - y0) * e - 14 * Math.sin(Math.PI * e)), a: 0.55 * Math.min(1, gk * 4) * (1 - 0.3 * gk), gold: false, glide: gk}); }
    const ST = S.kind === 'stubborn' && S.sitT != null && S.goT == null ? (el - S.sitT < SB.plopMs * S.ts ? 1 : 2) : 0;
    const cd = S.kind !== 'capless' ? 1 : S.capT == null ? 0 : Math.max(0.01, clamp((el - S.capT) / (CL.dropMs * S.ts)));
    const rg = Math.max(0, 1 - (el - S.ringT) / (GD.ringMs * S.ts));
    if (S.G) [sheep, next].forEach(s => { if (!s) return; const a = s.act; s.kind = s.k; delete s.k; delete s.act;
      Object.assign(s, {sit: a ? ST : 0, capDrop: s.kind !== 'capless' ? 1 : a ? cd : 1, ring: s.kind === 'gold' ? rg : 0}); });
    else if (sheep) Object.assign(sheep, {kind: S.kind, sit: ST, capDrop: cd, ring: rg});
    const fe = T.fadeAt * E, fade = left < fe ? Math.pow(1 - left / fe, 2) : 0;
    let line = {text: '', a: 0}; const lt = el - (len - T.lineAt * E);
    if (lt >= 0) { const P = B.TEXT && B.TEXT.puns && B.TEXT.puns.length ? B.TEXT.puns.concat(B.TEXT.duskPuns || []) : ['Goodnight, little shee...'],
      pun = P[B.save.get().punIdx % P.length];
      if (S.lineTxt == null) { const sv = B.save.get(), id = sv.jar >= JR.cap && PL.consts.find(c => sv.consts.indexOf(c) < 0), nm = B.TEXT && B.TEXT.consts;
        S.lineTxt = id && nm && nm[id] ? nm[id] : pun; }   // a full jar tonight: the new constellation's name instead of the pun
      line = {text: S.lineTxt.slice(0, 1 + Math.floor(lt / T.lineMs)), a: T.lineA}; }
    return {p, dim: B.dim(p), stage: st, sheep, nums, ripples, stars, line, fade, sky: S.sky, sun, moon, dream, jar: jarV(),
      dimmer: S.cf.dim ? T.comfort.dimmer : 1, night: NT, breath, puff: S.G ? null : pfView(el), guide: gh, next, veil: veilAt(el)};
  };
  function hit(x, y, el, p) {
    const d = S.dr, R = p >= PL.lateP ? PL.hitRLate : PL.hitR;
    if (d && d.cT == null) { const q = dpos(d, el);
      if (q.live && Math.hypot(x - q.x, y - q.y) <= R) { Object.assign(d, {cT: el, cx: q.x, cy: q.y, n: 1});
        S.caught.dream++; B.emit('catch', {kind: 'dream', n: 1}); return; } }
    if (S.G) return hitG(x, y, el, d);
    if (S.kind === 'gold' && !S.gHit && !d) { const q = pos(S.c, hopH(p));
      if (Math.abs(x - q.x) <= GD.hitW / 2 && y >= q.y - GD.hitH && y <= q.y + 4) { S.gHit = true; S.ringT = el;
        S.dr = {t: el, cT: el, cx: q.x, cy: q.y - 10, gold: true, n: GD.worth};
        S.caught.gold++; B.emit('catch', {kind: 'gold', n: GD.worth}); } return; }
    const q = pos(S.c, hopH(p)), on = Math.abs(x - q.x) <= GD.hitW / 2 && y >= q.y - GD.hitH && y <= q.y + 4;
    if (!on || d) return;
    if (S.kind === 'capless' && S.capT == null && q.phase === 'in') {   // a nightcap floats down onto its head, then wobbles
      S.capT = el; S.wobT = el + CL.dropMs * S.ts; B.save.set({caps: B.save.get().caps + 1});
      S.caught.cap++; B.emit('catch', {kind: 'cap', n: 0});
    } else if (S.kind === 'stubborn' && S.sitT != null && S.goT == null) {   // the nudge: a head shake, then it hops
      S.goT = el; S.caught.stubborn++; B.emit('catch', {kind: 'stubborn', n: 0});
    }
  }
  function hitG(x, y, el, d) {           // the breathing night: the golden sheep (hopping, leaving or walking in), then the active sheep
    const q = gSheep(el), on = s => s && Math.abs(x - s.x) <= GD.hitW / 2 && y >= GY - s.lift - GD.hitH && y <= GY - s.lift + 4;
    const gq = [q.main, q.next].find(s => s && s.kind === 'gold');
    if (gq && !S.gHit && !d) { if (on(gq)) { S.gHit = true; S.ringT = el; S.dr = {t: el, cT: el, cx: gq.x, cy: GY - gq.lift - 10, gold: true, n: GD.worth};
      S.caught.gold++; B.emit('catch', {kind: 'gold', n: GD.worth}); } return; }
    const s = q.act; if (!on(s) || d || s.kind !== S.kind) return;
    if (S.kind === 'capless' && S.capT == null && s.phase === 'in') { S.capT = el; S.wobT = el + CL.dropMs * S.ts; B.save.set({caps: B.save.get().caps + 1});
      S.caught.cap++; B.emit('catch', {kind: 'cap', n: 0}); }
    else if (S.kind === 'stubborn' && S.sitT != null && S.goT == null) { S.goT = el; S.wobT = el; S.caught.stubborn++; B.emit('catch', {kind: 'stubborn', n: 0}); }
  }
  N.tap = (x, y, now) => {
    if (!S || (st !== 'run' && st !== 'end') || N.guiding()) return;   // no field taps while Puff guides (touches go to press)
    if (now == null) now = Date.now(); const el = Math.min(len, now - t0); step(el, el - S.el > 1000);
    const p = clamp(el / len); let counted = false;
    S.rip = {x: Math.round(x), y: Math.round(y), t: el};
    if (st === 'run') {
      S.wobT = el;
      if (S.taps < T.tapCap && el - S.lastTap >= T.tapCool) { S.taps++; S.lastTap = el; counted = true; }
      if (p < PL.endP) hit(x, y, el, p);   // dream star first, then the golden sheep; the field tap below always counts
      const q = S.G ? (s => ({x: s ? s.x : FX, y: GY - (s ? s.lift : 0)}))(gSheep(el).act) : pos(S.c, hopH(p)); addNum(shown(p, false), Math.round(Math.max(4, Math.min(B.W - 4, q.x))), Math.round(q.y) - 16, true, el, p);
    }
    B.emit('tap', {x, y, counted});
  };
})(window.BB);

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
// Breathe with Puff (docs/sleep-play.md 3): sets of 4-7-8 cycles from puff.start, rests between, then hands-free drift; hold(down, now)
//   from play.js; a cycle counts when the hold covered needIn of in and needHold of hold; every per counted, a star glides to the jar
//   (max maxStars a night). Nothing is read at or after play.endP or in the last tailMs. view.puff (core.js); breathing hops lock to the cycle in sets.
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
    const n = dreamN(mins), endT = PL.endP * len - (DR.fallMsLate + DR.fadeMs) * ts, a = DR.p0 * len, sp = (endT - a) / n;
    S.dq = []; for (let i = 0; i < n; i++) S.dq.push(Math.max(a, Math.min(endT, a + sp * (i + 0.5 + (rnd() * 2 - 1) * DR.jit))));
    S.dEnd = endT;
    S.goldT = GD.on && rnd() < GD.chance ? (GD.p0 + (GD.p1 - GD.p0) * rnd()) * len : -1;
    S.run = {t0, ms: len, mins: o.mins || 0, seed, field: o.field, fence: o.fence}; S.runT = -1e9; S.pf = mkPf();
    go('run');
  };
  // resume after a reload (save.run, written at start and every RUN_MS): the same night from the same seed, caught up quietly
  const RUN_MS = 3000;
  function keep(el, p) { if (el - S.runT < RUN_MS) return; S.runT = el; B.save.set({run: Object.assign({}, S.run, {taps: S.taps, p})}); }
  const fixT0 = (r, now) => { const at = (r.p || 0) * r.ms; return now - r.t0 < at ? now - at : r.t0; };   // clock went back: no time passed
  { const r = B.save && B.save.get().run, now = Date.now();   // on load, before main.js reads save.run: undo a clock set back mid-night
    if (r && r.ms > 0 && fixT0(r, now) !== r.t0) B.save.set({run: Object.assign({}, r, {t0: fixT0(r, now)})}); }
  N.resume = (r, now) => { if (!r || !(r.ms > 0)) return st; if (now == null) now = Date.now();
    N.start({mins: r.mins, ms: r.ms, now: fixT0(r, now), seed: r.seed, field: r.field, fence: r.fence, resume: true}); S.taps = Math.min(T.tapCap, r.taps || 0);
    N.tick(now); return st; };

  const BR = T.breath, brIn = p => BR.in0 + (BR.in1 - BR.in0) * B.smooth(BR.p0, BR.p1, p), brOut = p => BR.out0 + (BR.out1 - BR.out0) * B.smooth(BR.p0, BR.p1, p);
  const breathOn = p => S.cf.breath && p >= BR.p0;
  const cyc = p => { const c = Math.min(T.cycMax, (T.cyc0 + T.cycK * Math.pow(p, T.cycE)) * (1 + T.tapK * S.taps)) * 1000;
    if (S.pf && S.pf.on && S.cf.breath) { const g = segAt(p * len); if (g && g.set >= 0 && p * len < S.pf.cut) return g.cm; }   // Puff: one sheep per 4-7-8 cycle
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
  function landed(t, p, quiet) {
    S.n++; S.wobT = t; B.emit('hop', {n: S.n, quiet: !!quiet});
    if (!quiet) B.sound && B.sound.hop && B.sound.hop(S.n);   // one sound per sheep as it clears the fence
    addNum(st === 'run' ? shown(p, true) : null, FX + HW, GY - 16, false, t, p);
  }
  function step(el, quiet) {              // move the world from S.el to el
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
      S.el = t; play(t); pfStep(t, dt);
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
  const live = () => S.kind === 'gold' || (S.kind === 'capless' && S.capT == null && S.c < T.split[0]) || (S.kind === 'stubborn' && S.goT == null);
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
  N.quit = () => { if (!S || (st !== 'run' && st !== 'end')) return false; S.dr = null; S.pf.star = null; B.save.set({run: null}); go('pick'); B.emit('quit', {}); return true; };
  function finish() {                     // night's end: a star still gliding lands, a full jar becomes a constellation
    if (S.dr && S.dr.cT != null) land(S.dr); S.dr = null; if (S.pf.star) pfLand(); B.jarRoll && B.jarRoll(); }
  // ---------- Breathe with Puff ----------
  function mkPf() { const ts = S.ts, plan = []; let g = PT.start * len;
    PT.sets.forEach((q, i) => { const k = q.tempo * ts, di = PT.inMs * k, dh = PT.keepMs * k, dout = PT.outMs * k, cm = di + dh + dout;
      plan.push({set: i, t0: g, t1: g + q.n * cm, cm, di, dh, dout, k, q}); g += q.n * cm;
      if (i < PT.sets.length - 1) { plan.push({set: -1, t0: g, t1: g + PT.restMs * ts}); g += PT.restMs * ts; } });
    return {on: S.cf.puff !== false, plan, end: g, cut: Math.min(PL.endP * len, len - PT.tailMs * ts), down: false, cid: -1, ci: 0, ch: 0, cnt: 0, stars: 0,
      star: null, key: '', mo: [{t: -1e9}, {t: -1e9}, {t: -1e9}], mi: 0}; }
  function segAt(el) { const pl = S.pf.plan; for (let i = 0; i < pl.length; i++) if (el >= pl[i].t0 && el < pl[i].t1) return pl[i]; return null; }
  const PA = {st: 'idle', ph: 0, g: null, c: 0, cid: -1, bi: 0, u: 0, dur: 1, live: false};
  function pfAt(el) {                    // Puff's state at el, into PA (no allocation)
    const F = S.pf, E = sc(), ca = len - T.curlAt * E, ts = S.ts; PA.g = null; PA.c = 0; PA.cid = -1; PA.bi = 0; PA.live = false; PA.u = 0; PA.dur = 1;
    if (el >= ca) { PA.st = 'curl'; PA.ph = clamp((el - ca) / (PT.curlMs * E)); return PA; }
    const g = F.on && el >= F.plan[0].t0 ? segAt(el) : null;
    if (g && g.set >= 0) { const c = Math.floor((el - g.t0) / g.cm), cs = g.t0 + c * g.cm;
      if (cs < F.cut) { const u = el - cs; PA.g = g; PA.c = c; PA.cid = g.set * 100 + c; PA.live = el < F.cut;
        if (u < g.di) { PA.st = 'in'; PA.u = u; PA.dur = g.di; } else if (u < g.di + g.dh) { PA.st = 'hold'; PA.u = u - g.di; PA.dur = g.dh; }
        else { PA.st = 'out'; PA.u = u - g.di - g.dh; PA.dur = g.dout; }
        PA.ph = PA.u / PA.dur; return PA; } }
    if (g && g.set < 0 && el < F.cut) { const pr = (PT.restIn + PT.restOut) * ts; PA.st = 'rest'; PA.bi = Math.floor((el - g.t0) / pr); PA.dur = pr; PA.ph = ((el - g.t0) % pr) / pr; return PA; }
    if (F.on && el >= Math.min(F.end, F.cut)) { const pr = (PT.driftIn + PT.driftOut) * ts; PA.st = 'drift'; PA.bi = Math.floor(el / pr); PA.dur = pr; PA.ph = (el % pr) / pr; return PA; }
    const pr = (PT.idleIn + PT.idleOut) * ts; PA.st = 'idle'; PA.ph = (el % pr) / pr; return PA; }
  function pfStep(t, dt) {               // coverage, counting, events; runs with the world step
    const F = S.pf, a = pfAt(t);
    if (a.cid !== F.cid) { F.cid = a.cid; F.ci = 0; F.ch = 0; }
    if (F.down && a.live) { if (a.st === 'in') F.ci += dt; else if (a.st === 'hold') F.ch += dt; }
    if (F.star && t - F.star.t >= DR.glideMs * S.ts) pfLand();
    const key = a.st + (a.cid >= 0 ? a.cid : a.bi); if (key === F.key) return; F.key = key;
    if (a.st === 'curl' || a.st === 'idle') return;
    const g = a.g;
    if (a.st === 'out' && a.live && F.ci >= PT.needIn * g.di && F.ch >= PT.needHold * g.dh) {   // a counted cycle: a mote, maybe a star
      F.cnt++; B.save.set({breaths: (B.save.get().breaths || 0) + 1}); const m = F.mo[F.mi++ % F.mo.length]; m.t = t;
      !S.q && B.emit('breath', {n: F.cnt});
      if (F.cnt % PT.per === 0 && F.stars < PT.maxStars && !F.star) { F.stars++; F.star = {t}; !S.q && B.emit('catch', {kind: 'puff', n: 1}); } }
    if (S.q) return;
    if (g && g.set === 0 && a.c === 0 && a.st === 'in') B.emit('special', {kind: 'puff'});
    B.emit('puff', {state: a.st, set: g ? g.set : -1, ms: a.st === 'rest' || a.st === 'drift' ? a.dur : a.dur, held: F.down && a.live});
  }
  function pfLand() { S.pf.star = null; B.jarAdd(1, false); B.save.set({puffNew: (B.save.get().puffNew || 0) + 1}); }
  const SX = () => PT.x + 3, SY = () => PT.y - 14;
  N.hold = (down, now, since) => { if (!S || (st !== 'run' && st !== 'end')) return; if (now == null) now = Date.now();   // since: when the press began
    const el = Math.min(len, now - t0); step(el, el - S.el > 1000); const F = S.pf; F.down = !!down;
    if (down && since != null) { const a = pfAt(S.el), k = Math.max(0, Math.min(a.u, S.el - (since - t0)));   // the press time before it became a hold
      if (a.live && a.cid === F.cid) { if (a.st === 'in') F.ci += k; else if (a.st === 'hold') F.ch += k; } } };
  N.puffLive = () => !!(S && st === 'run' && S.pf && S.pf.on && pfAt(S.el).live);
  const PV = {x: PT.x, y: PT.y, s: 1, state: 'idle', ph: 0, a: 1, ring: 0, held: false, cue: null, count: null, set: -1, motes: []}, MV = [{x: 0, y: 0, a: 0}, {x: 0, y: 0, a: 0}, {x: 0, y: 0, a: 0}];
  function pfView(el, p) {
    const F = S.pf, a = pfAt(el), g = a.g, q = g && g.q;
    PV.state = a.st; PV.ph = a.ph; PV.set = g ? g.set : -1; PV.held = F.down && a.live;
    PV.ring = q ? q.ring : a.st === 'drift' ? PT.driftRing * (1 - B.smooth(Math.min(F.end, F.cut) / len, PT.ringEnd, p)) : 0;
    PV.cue = q && q.cues.indexOf(a.st) >= 0 ? a.st : null;
    PV.count = q && q.count ? Math.min(Math.round(a.dur / (1000 * g.k)), Math.floor(a.u / (1000 * g.k)) + 1) : null;
    PV.motes.length = 0;
    for (let i = 0; i < F.mo.length; i++) { const k = (el - F.mo[i].t) / (PT.moteMs * S.ts); if (k < 0 || k >= 1) continue;
      const m = MV[i]; m.x = PT.x + 5 + 2 * Math.sin(k * 5); m.y = PT.y - 17 - PT.moteRise * k; m.a = 0.8 * (1 - k) * Math.min(1, k * 6); PV.motes.push(m); }
    return PV; }
  N.tick = now => {
    if (!S || (st !== 'run' && st !== 'end')) return idle();
    if (now == null) now = Date.now(); const el = Math.min(len, now - t0); step(el, el - S.el > 1000);
    if (el >= len) {
      finish(); go('black'); const s = B.save.get(); B.save.set({nights: s.nights + 1, punIdx: s.punIdx + 1, slipIdx: s.slipIdx + 1, run: null});
      B.calMark && B.calMark(now);
      B.emit('black', {night: true}); B.lock && B.lock.black && B.lock.black(now);
      return idle();
    }
    const p = clamp(el / len), left = len - el, E = sc();
    keep(el, p);
    const ps = pos(S.c, hopH(p)), curl = clamp((el - (len - T.curlAt * E)) / (T.curlMs * E));
    const wk = (el - S.wobT) / T.wobMs, wob = wk >= 0 && wk < 1 ? T.wob * Math.sin(wk * Math.PI * 2 * T.wobSwings) * (1 - wk) : 0;
    const sheep = ps.x >= X1 || ps.x <= X0 ? null : {x: Math.round(ps.x), y: Math.round(ps.y),
      frame: ps.phase === 'hop' ? Math.min(3, Math.floor(ps.k * 4)) : 0, walk: Math.floor(ps.x / 4) & 1,
      phase: S.stop ? 'stop' : ps.phase, curl, wobble: wob, n: S.n};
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
    const breath = breathOn(p) && !S.last ? (S.c < A0 ? {ph: 'in', k: S.c / A0} : {ph: 'out', k: (S.c - A0) / (1 - A0)}) : null;
    const dream = []; if (S.dr) { const q = dpos(S.dr, el); if (q.a > 0) dream.push({x: Math.round(q.x), y: Math.round(q.y), a: q.a, gold: S.dr.gold, glide: q.glide}); }
    if (S.pf.star) { const J = N.JAR(), gk = clamp((el - S.pf.star.t) / (DR.glideMs * S.ts)), e = B.smooth(0, 1, gk), x0 = SX(), y0 = SY();   // Puff's star: up, then into the jar
      dream.push({x: Math.round(x0 + (J.x - x0) * e), y: Math.round(y0 + (J.y - y0) * e - 14 * Math.sin(Math.PI * e)), a: 0.9 * Math.min(1, gk * 4) * (1 - 0.4 * gk), gold: false, glide: gk}); }
    const ST = S.kind === 'stubborn' && S.sitT != null && S.goT == null ? (el - S.sitT < SB.plopMs * S.ts ? 1 : 2) : 0;
    const cd = S.kind !== 'capless' ? 1 : S.capT == null ? 0 : Math.max(0.01, clamp((el - S.capT) / (CL.dropMs * S.ts)));
    if (sheep) Object.assign(sheep, {kind: S.kind, sit: ST, capDrop: cd, ring: Math.max(0, 1 - (el - S.ringT) / (GD.ringMs * S.ts))});
    const fe = T.fadeAt * E, fade = left < fe ? Math.pow(1 - left / fe, 2) : 0;
    let line = {text: '', a: 0}; const lt = el - (len - T.lineAt * E);
    if (lt >= 0) { const P = B.TEXT && B.TEXT.puns && B.TEXT.puns.length ? B.TEXT.puns.concat(B.TEXT.duskPuns || []) : ['Goodnight, little shee...'],
      pun = P[B.save.get().punIdx % P.length];
      if (S.lineTxt == null) { const sv = B.save.get(), id = sv.jar >= JR.cap && PL.consts.find(c => sv.consts.indexOf(c) < 0), nm = B.TEXT && B.TEXT.consts;
        S.lineTxt = id && nm && nm[id] ? nm[id] : pun; }   // a full jar tonight: the new constellation's name instead of the pun
      line = {text: S.lineTxt.slice(0, 1 + Math.floor(lt / T.lineMs)), a: T.lineA}; }
    return {p, dim: B.dim(p), stage: st, sheep, nums, ripples, stars, line, fade, sky: S.sky, sun, moon, dream, jar: jarV(),
      dimmer: S.cf.dim ? T.comfort.dimmer : 1, night: NT, breath, puff: pfView(el, p)};
  };
  function hit(x, y, el, p) {
    const d = S.dr, R = p >= PL.lateP ? PL.hitRLate : PL.hitR;
    if (d && d.cT == null) { const q = dpos(d, el);
      if (q.live && Math.hypot(x - q.x, y - q.y) <= R) { Object.assign(d, {cT: el, cx: q.x, cy: q.y, n: 1});
        S.caught.dream++; B.emit('catch', {kind: 'dream', n: 1}); return; } }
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
  N.tap = (x, y, now) => {
    if (!S || (st !== 'run' && st !== 'end')) return;
    if (now == null) now = Date.now(); const el = Math.min(len, now - t0); step(el, el - S.el > 1000);
    const p = clamp(el / len); let counted = false;
    S.rip = {x: Math.round(x), y: Math.round(y), t: el};
    if (st === 'run') {
      S.wobT = el;
      if (S.taps < T.tapCap && el - S.lastTap >= T.tapCool) { S.taps++; S.lastTap = el; counted = true; }
      if (p < PL.endP) hit(x, y, el, p);   // dream star first, then the golden sheep; the field tap below always counts
      const q = pos(S.c, hopH(p)); addNum(shown(p, false), Math.round(Math.max(4, Math.min(B.W - 4, q.x))), Math.round(q.y) - 16, true, el, p);
    }
    B.emit('tap', {x, y, counted});
  };
})(window.BB);

// Baa-ck to Bed: night.js, the night (spec 1.3-1.6, 2, 7). Theo (Programmer A).
// BB.night: start({mins, ms?, field, fence, now, seed?}), tick(now) -> view, tap(x, y, now), stage(), go(stage), len(), endMs(), state().
// Times come from the wall clock passed in; a big jump (hidden tab) is caught up in steps and its hop events carry quiet: true.
// view.sheep = {x, y (bottom centre, logical px), frame (0-3 in the hop, else 0), walk (0|1 leg step), phase 'in'|'hop'|'out'|'stop',
//               curl 0..1, wobble px, n} or null when off screen. nums[].tap false = faint per-hop number, true = brighter tap number.
// Signature slip: BB.TEXT.slips[save.slipIdx] = {kind, shown}; shown expands {n}, {n+K}, {n-K} (count +/- K) and {d} (first digit).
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

  N.start = o => {
    t0 = o.now != null ? o.now : Date.now(); len = o.ms || o.mins * 60000;
    rnd = rng(o.seed != null ? o.seed : t0 & 0x7fffffff);
    S = {el: 0, c: 0, n: 0, sh: 0, taps: 0, lastTap: -1e9, fixed: 0, last: false, lastT: 0, stop: false,
      nums: [], rip: null, wobT: -1e9, sig: false, sigShown: null, stars: mkStars(rng(7)), field: o.field, fence: o.fence};
    go('run');
  };

  const cyc = p => Math.min(T.cycMax, (T.cyc0 + T.cycK * Math.pow(p, T.cycE)) * (1 + T.tapK * S.taps)) * 1000;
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
    addNum(st === 'run' ? shown(p, true) : null, FX + HW, GY - 16, false, t, p);
  }
  function step(el, quiet) {              // move the world from S.el to el
    const endS = len - N.endMs();
    while (S.el < el) {
      const dt = Math.min(250, el - S.el), t = S.el + dt, p = clamp(t / len);
      if (!S.last) {
        let c = S.c + dt / (S.fixed || cyc(p));
        if (S.c < landC && c >= landC) landed(t, p, quiet);
        if (c >= 1) {                     // next sheep walks in; the last loop cycles stretch to meet the ending exactly
          c -= 1; const R = endS - t, k = R / cyc(p);
          if (R <= 0) { S.last = true; S.lastT = t; c = 0; }
          else if (k < 2.5) S.fixed = R / Math.max(1, Math.round(k));
        }
        S.c = c;
      } else if (!S.stop) {               // the last sheep walks in, hops, lands and stops
        const u = clamp((t - S.lastT) / ((T.endMs - T.curlAt) * sc()));
        const c = u < 0.8 ? landC * u / 0.8 : landC + 0.1 * (1 - Math.pow(1 - (u - 0.8) / 0.2, 2));
        if (S.c < landC && c >= landC) landed(t, p, quiet);
        S.c = c; if (u >= 1) S.stop = true;
      }
      S.el = t;
      if (st === 'run' && t >= endS) go('end');
    }
  }
  const idle = () => ({p: st === 'black' ? 1 : 0, dim: B.dim(st === 'black' ? 1 : 0), stage: st, sheep: null, nums: [], ripples: [],
    stars: [], line: {text: '', a: 0}, fade: st === 'black' ? 1 : 0});
  N.tick = now => {
    if (!S || (st !== 'run' && st !== 'end')) return idle();
    if (now == null) now = Date.now(); const el = Math.min(len, now - t0); step(el, el - S.el > 1000);
    if (el >= len) {
      go('black'); const s = B.save.get(); B.save.set({nights: s.nights + 1, punIdx: s.punIdx + 1, slipIdx: s.slipIdx + 1});
      B.emit('black', {night: true}); B.lock && B.lock.black && B.lock.black(now);
      return idle();
    }
    const p = clamp(el / len), left = len - el, E = sc();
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
    const stars = S.stars.map((s, i) => ({x: s.x, y: s.y, k: i, a: i < nf   // all 12 always listed (k fixed), faded by a only
      ? 1 - clamp((el - (T.starA + (T.starB - T.starA) * i / Math.max(1, nf - 1)) * len) / T.starMs)
      : 1 - clamp((el - ls) / (T.lastStarMs * E))}));
    const fe = T.fadeAt * E, fade = left < fe ? Math.pow(1 - left / fe, 2) : 0;
    let line = {text: '', a: 0}; const lt = el - (len - T.lineAt * E);
    if (lt >= 0) { const P = B.TEXT && B.TEXT.puns && B.TEXT.puns.length ? B.TEXT.puns : ['Goodnight, little shee...'],
      pun = P[B.save.get().punIdx % P.length]; line = {text: pun.slice(0, 1 + Math.floor(lt / T.lineMs)), a: T.lineA}; }
    return {p, dim: B.dim(p), stage: st, sheep, nums, ripples, stars, line, fade};
  };
  N.tap = (x, y, now) => {
    if (!S || (st !== 'run' && st !== 'end')) return;
    if (now == null) now = Date.now(); const el = Math.min(len, now - t0); step(el, el - S.el > 1000);
    const p = clamp(el / len); let counted = false;
    S.rip = {x: Math.round(x), y: Math.round(y), t: el};
    if (st === 'run') {
      S.wobT = el;
      if (S.taps < T.tapCap && el - S.lastTap >= T.tapCool) { S.taps++; S.lastTap = el; counted = true; }
      const q = pos(S.c, hopH(p)); addNum(shown(p, false), Math.round(Math.max(4, Math.min(B.W - 4, q.x))), Math.round(q.y) - 16, true, el, p);
    }
    B.emit('tap', {x, y, counted});
  };
})(window.BB);

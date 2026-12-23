// Breathing lab (docs/breath-v3.md A, B, C): one pure timeline per version (Theo). time (s since the Sleep tap) -> everything drawn.
//   LAB.tl.a(t, cfg)            Version A, the Moon Bubble
//   LAB.tl.b(t, cfg)            Version B, Over the Cloud
//   LAB.tl.c(t, cfg, presses)   Version C, Puff Breathes With You; presses [{d, u}] in lab seconds (u null while held); only d <= t is used
//   cfg {r: 'easy' | 'soft478' | '478' | 'own' (C), skip: lab time of the Skip tap or null, field}
// Every state has the common part: {v, t, phase, u, d, left, next, breath (1.. over the night), b (guided 1..12), kind, g (fade share 0..1),
//   h (hand-over 0..1), f (fullness 0..1), lv (sound level), key (changes once per phase), cue ('bell' | 'tok' | null at that phase's start),
//   word {text, a, x, y}, p (sky drift), veil, fade (to black), skipA, done (back to the cards)}; then the version's own parts.
// No state is kept between calls (C rebuilds its night from the presses each time), so seeking anywhere gives the same frame.
window.LAB = window.LAB || {};
(function (L) {
  const R = L.R, {clamp, ss, sss, mix} = R, TAU = Math.PI * 2;
  const W = {in: 'Breathe in', out: 'Breathe out', hold: 'Hold'};
  const fl = (dt, up, down) => dt < 0 ? 0 : dt < up ? ss(dt / up) : 1 - ss((dt - up) / down);   // a quick brighten, a slower fade
  const win = (t, a, b, e) => Math.min(ss((t - a) / e), ss((b - t) / e));                         // 0 -> 1 -> 0 over [a, b], e-second edges
  // sky and veil (shared 0): the sky drifts from the dusk toward the dark over the night; the veil reaches 0.70 in 1.2 s and then thins only
  // as fast as the scene under it darkens, so the frame never brightens (the composite luma stays put, then falls once the veil is at its floor)
  const VC = '#0b0d1e', V0 = 0.7, VMIN = 0.3;
  const lum = h => { const n = parseInt(h.slice(1), 16); return 0.2126 * (n >> 16) + 0.7152 * (n >> 8 & 255) + 0.0722 * (n & 255); };
  function sceneL(p, field) { const A = window.BB && BB.art; if (!A || !A.skyAt) return 60 * (1 - p);
    const s = A.skyAt(p, field || 'meadow'); return 0.25 * lum(s.zen) + 0.3 * lum(s.mid) + 0.2 * lum(s.hor) + 0.25 * lum(s.ground); }
  const P0 = 0.12, P1 = 0.9;
  function sky(S, t, total, field) {
    S.p = mix(P0, P1, ss(t / Math.max(60, total)));
    const L0 = sceneL(P0, field), Ls = sceneL(S.p, field), Ln = lum(VC);
    S.veil = clamp(1 - (1 - V0) * (L0 - Ln) / Math.max(1, Ls - Ln), VMIN, V0) * ss(t / 1.2); }
  function common(v, t, Rs, cfg, total) {
    const b = Rs.br, S = {v, t, phase: Rs.phase, u: Rs.u, d: Rs.d, left: Rs.left, next: Rs.next, breath: b ? b.n : 0, b: b ? b.b : 0, kind: b ? b.kind : 'intro',
      g: R.gOf(Rs, t), h: R.hOf(Rs, t), f: R.fOf(Rs.phase, Rs.u), key: Rs.phase + (b ? b.n : 0), cue: null, word: null, done: false};
    if (b && Rs.phase === b.hk) S.cue = 'bell'; else if (b && Rs.phase === 'out' && !b.top) S.cue = 'bell'; else if (Rs.phase === 'rest') S.cue = 'tok';
    S.lv = S.kind === 'guide' || S.kind === 'intro' ? 1 - 0.5 * S.g : 0.5 - 0.1 * S.h;
    sky(S, t, total, cfg.field);
    S.fade = Rs.phase === 'end' ? ss(Rs.u) : 0; S.done = Rs.phase === 'end' && Rs.u >= 1;
    S.skipA = S.kind === 'guide' || S.kind === 'intro' ? (1 - 0.7 * ss(clamp((S.b - 1 + (b ? clamp((t - b.t) / (b.tEnd - b.t)) : 0)) / 3))) * ss((t - 0.6) / 1) : 0;
    if (cfg.skip != null) S.skipA *= 1 - ss((t - cfg.skip) / 0.8);
    return S; }
  // the teaching words: breaths 1-2, one word per phase, faded in and out
  const RULE = {a: 'Breathe with the bubble', b: 'Breathe with the sheep', c: 'Breathe with Puff'};
  function words(S, Rs, x, y, jw) {
    const b = Rs.br;
    if (Rs.phase === 'intro') { S.word = {text: RULE[S.v], a: 0.75 * win(S.t, jw[0], jw[1], 0.4), x, y}; return; }
    if (!b || b.kind !== 'guide' || b.b > 2) return;
    const ph = Rs.phase === 'turn' ? 'out' : Rs.phase, w = W[ph]; if (!w) return;
    const t0 = ph === 'in' ? b.t : ph === 'hold' ? b.tTop : b.hk === 'turn' ? b.tTop : b.tOut, t1 = ph === 'in' ? b.tTop : ph === 'hold' ? b.tOut : b.tRest;
    S.word = {text: w, a: 0.75 * win(S.t, t0, t1, 0.45), x, y}; }
  // a dim sheep hops the fence during each out from breath 5 (A and C); x, y bottom centre, lift above the ground
  function hopOn(S, t0, d, n, a) {
    const u = clamp((S.t - t0) / d); if (S.t < t0 || u >= 1) return null;
    const x = 18 + 94 * ss(u), k = clamp((x - 51) / 28), lift = k > 0 && k < 1 ? 13 * Math.sin(Math.PI * k) : 0;
    return {x, y: 190, lift, a: a * Math.min(ss(u / 0.15), ss((1 - u) / 0.15)), frame: k <= 0 || k >= 1 ? 0 : k < 0.15 ? 1 : k > 0.85 ? 3 : 2, walk: Math.floor(x / 3.2) & 1, id: n}; }
  // the colour of the breath (A, and C's Puff glow): in lilac, the hold warm cream, out a deeper dusk blue; each phase ramps in from the
  // last one, and in its last 0.8 s the next phase's colour bleeds in (0 -> 30%)
  const CI = '#8a86b8', CH = '#e8d2b0', CO = '#6f80b4';
  const colKey = ph => ph === 'hold' ? CH : ph === 'out' || ph === 'turn' || ph === 'rest' ? CO : CI;
  function colour(Rs, t) { const mx = window.BB ? BB.mix : (a => a), b = Rs.br; if (!b) return CI;
    const ph = Rs.phase, prev = ph === 'in' ? 'rest' : ph === 'out' ? (b.top ? b.hk : 'in') : ph === 'rest' ? 'out' : 'in', nx = Rs.next || 'in';
    const el = Rs.u * Rs.d, ramp = Math.min(Rs.d || 0.01, ph === 'out' ? 1 : 0.8), base = mx(mx(colKey(prev), colKey(ph), 0.3), colKey(ph), ss(el / ramp));
    return mx(base, colKey(nx), 0.3 * (Rs.d > 0.8 ? ss((el - (Rs.d - 0.8)) / 0.8) : 0)); }
  const memo = {};
  const planOf = (k, f) => memo[k] || (memo[k] = f());

  // ---------- A: the Moon Bubble ----------
  L.tl = {};
  L.tl.a = function (t, cfg) {
    cfg = cfg || {}; const rk = R.P[cfg.r] ? cfg.r : 'easy', P = planOf('a' + rk + cfg.skip, () => R.plan(rk, {skip: cfg.skip}));
    const Rs = R.at(P.list, t), S = common('a', t, Rs, cfg, P.end + 3), b = Rs.br, h = sss(S.h);
    const intro = ss((t - 0.8) / 1.2);
    let r = 14 + 26 * S.f; if (Rs.phase === 'hold') r += 0.5 - 0.5 * Math.cos(TAU * Rs.u);
    S.bub = {x: mix(65, 100, h), y: mix(112, 42, h), r: mix(r, 6, h), a: intro * (1 - 0.55 * S.g) * (1 - ss((S.h - 0.55) / 0.45)), col: colour(Rs, t),
      warm: Rs.phase === 'hold' ? ss(Rs.u * Rs.d / 0.8) : Rs.phase === 'out' && b && b.hk === 'hold' ? 1 - ss(Rs.u * Rs.d / 1) : 0};
    const ra = 0.22 * (1 - S.g) * intro * (1 - S.h);
    const ph = Rs.phase, toOut = ph === 'in' || ph === 'intro' || (ph === 'rest' && Rs.next === 'in'), toIn = ph === 'out' || ph === 'turn';
    const lead = k => ra * (1 + 0.6 * k);   // the target the bubble is heading for glows a little brighter, so even a still frame says in or out
    S.rings = {r0: 14, r1: 40, a0: toIn ? lead(1) : ra * 0.8, a1: toOut ? lead(1) : ph === 'hold' ? lead(0.6) : ra * 0.8, x: S.bub.x, y: S.bub.y};
    const ra0 = S.rings.a0, ra1 = S.rings.a1;
    if (b && b.kind === 'guide') { const k = 1 - 0.7 * S.g;   // the target ring the bubble just reached brightens to 0.5
      S.rings.a1 = Math.max(ra1, 0.5 * k * fl(t - b.tTop, 0.12, 0.48)); S.rings.a0 = Math.max(ra0, 0.5 * k * fl(t - b.tRest, 0.12, 0.48)); }
    const pb = P.list[Rs.i - 1]; if (b && Rs.phase === 'in' && pb && pb.kind === 'guide' && t - pb.tRest < 2) S.rings.a0 = Math.max(S.rings.a0, 0.5 * (1 - 0.7 * S.g) * fl(t - pb.tRest, 0.12, 0.48));
    S.puff = {x: 65, y: 236, s: 1.2};
    S.veil = Math.min(0.9, S.veil + (0.055 * S.f + 0.035 * S.bub.warm) * S.bub.a * ss(t / 1.2));   // the scene dims a touch as the bubble fills, so the frame never brightens with it
    S.hop = b && b.kind === 'drift' ? hopOn(S, b.tOut, b.out, b.n, 0.35) : null;
    words(S, Rs, 65, 170, [1, 3]);
    return S; };

  // ---------- B: Over the Cloud ----------
  L.tl.b = function (t, cfg) {
    cfg = cfg || {}; const rk = R.P[cfg.r] ? cfg.r : 'easy', P = planOf('b' + rk + cfg.skip, () => R.plan(rk, {skip: cfg.skip}));
    const Rs = R.at(P.list, t), S = common('b', t, Rs, cfg, P.end + 3), b = Rs.br, H = mix(98, 14, ss(S.h)), top = 190 - H, ph = Rs.phase;
    const sa = 1 - 0.4 * S.g, sh = {x: 22, y: 190, a: sa, pose: 'walk', rot: 0, sit: 0, squash: 0, close: 0, id: b ? b.n : 1};
    if (ph === 'intro') { sh.a = ss((t - 2) / 1); sh.pose = 'stand'; }
    else if (ph === 'in') { const u = R.ease(Rs.u); sh.x = 22 + 43 * u; sh.y = 190 - H * Math.sin(Math.PI * u / 2); sh.rot = -0.5 * Math.cos(Math.PI * u / 2) * (H / 98) * (1 - ss((Rs.u - 0.7) / 0.3)); }
    else if (ph === 'turn' || ph === 'hold') { const e = Rs.u * Rs.d; sh.x = 65; sh.y = top; sh.pose = ph === 'hold' ? 'sit' : 'stand'; sh.sit = ph === 'hold' ? (e < 0.4 ? 1 : 2) : 0;
      sh.squash = ph === 'turn' ? Math.sin(Math.PI * Rs.u) : e < 0.4 ? Math.sin(Math.PI * e / 0.4) : 0;
      if (ph === 'hold') { const bob = ss(e / 0.6) * (1 - ss((Rs.u - 0.9) / 0.1)); sh.y += Math.sin(TAU * e / 3) * bob; sh.close = bob; } }
    else if (ph === 'out') { const v = R.ease(Rs.u); sh.x = 65 + 43 * v; sh.y = top + H * (1 - Math.cos(Math.PI * v / 2)); sh.pose = 'slide';
      sh.rot = 0.45 * Math.sin(Math.PI * v / 2) * (H / 98) * ss(Rs.u / 0.12) * (1 - ss((v - 0.8) / 0.2)); }
    else { const u = ph === 'end' ? 1 : Rs.u; sh.x = 108 + 9 * u; sh.a = sa * (1 - ss(u / 0.45)); sh.pose = 'walk'; sh.land = b ? t - b.tRest : 9; }
    S.sheep = sh;
    S.nextSheep = ph === 'rest' && Rs.next === 'in' ? {x: 22, y: 190, a: sa * ss((Rs.u - 0.5) / 0.5), pose: 'stand', rot: 0, sit: 0, squash: 0, close: 0, id: b.n + 1} : null;
    // the path: drawn once from left to right (0.5-2.5 s), gone by breath 4; it flattens with the arc in the hand-over
    const gb = b && b.kind === 'guide' ? clamp((b.b - 1 + clamp((t - b.t) / (b.tEnd - b.t))) / 3) : b ? 1 : 0;
    S.arc = {H, draw: ss((t - 0.5) / 2), a: 0.25 * (1 - ss(gb)), sx: sh.x, top: ph === 'in' || ph === 'intro' || (ph === 'rest' && Rs.next === 'in')};
    const e = Rs.u * (Rs.d || 0), dip = b && (ph === 'turn' || (ph === 'hold' && e < 0.4)) ? Math.sin(Math.PI * clamp(e / 0.4)) : 0;
    const bob = ph === 'hold' ? Math.sin(TAU * e / 3) * ss(e / 0.6) * (1 - ss((Rs.u - 0.9) / 0.1)) : 0;
    const cy = mix(100, 232, sss(S.h)), cw = ph === 'hold' ? 0.35 + 0.15 * ss(e / 0.8) : ph === 'out' && b && b.hk === 'hold' ? 0.5 - 0.15 * ss(e / 1) : 0.35;
    S.cloud = {x: 65, y: cy + dip + bob, w: 52, h: 14, a: 1.5 * cw * ss((t - 0.5) / 2) * (1 - ss((S.h - 0.55) / 0.45))};
    S.puff = {x: 65, y: S.cloud.y - 2 * (1 - sss(S.h)), s: mix(0.8, 1, sss(S.h)), a: ss(S.h / 0.35), lift: 1 - ss((S.h - 0.45) / 0.55)};
    // the count numbers fade back in during the last settle breath: the breath's number rises over the fence as the sheep lands
    S.num = b && S.h > 0.6 && ph === 'rest' ? {text: String(b.n), x: 65, y: 158 - 6 * ss(e / 2), a: ss((S.h - 0.6) / 0.4) * (1 - ss((e - 0.5) / Math.max(0.4, Rs.d - 0.5)))} : null;
    words(S, Rs, 65, 62, [1, 3]);   // above the cloud, clear of the sheep's path
    return S; };

  // ---------- C: Puff Breathes With You ----------
  const med = a => { if (!a.length) return null; const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length & 1 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const T1 = 1.6, T2 = 2.2;   // press: fill time constant; lift: empty time constant
  function fSeg(s, t) { const e = t - s.t0;
    if (s.exp) return s.ph === 'in' ? 1 - (1 - s.fA) * Math.exp(-e / T1) : s.fA * Math.exp(-e / T2);
    const u = (s.T1 || s.t1) > s.t0 ? clamp(e / ((s.T1 || s.t1) - s.t0)) : 1;   // T1: the planned end of a breath a press cut short
    return s.ph === 'in' ? s.fA + (1 - s.fA) * R.ease(u) : s.ph === 'turn' || s.ph === 'hold' ? 1 : s.ph === 'out' ? 1 - R.ease(u) : s.fA * Math.exp(-e / T2); }
  // builds C's night as segments [{ph, t0, t1 (null = open), fA, exp, n, b, kind, cue, br, g0, gt0, gb}] up to what t knows
  function segsC(t, cfg, presses) {
    const S = [], own = cfg.r === 'own' || !R.P[cfg.r], rk = own ? 'easy' : cfg.r, sk = cfg.skip;
    let G = {a: 0, t0: 3, b: 1};   // the fade share glides toward b / 12 over 6 s from each breath's start (no steps)
    const gAt = x => G.a + (G.b / 12 - G.a) * ss((x - G.t0) / 6), gNew = (x, b) => { G = {a: gAt(x), t0: x, b}; };
    const push = (ph, t0, t1, fA, o) => { const s = Object.assign({ph, t0, t1, fA, g0: G.a, gt0: G.t0, gb: G.b}, o); S.push(s); return s; };
    const end = s => fSeg(s, s.t1);
    function addPlan(br, fA) { if (br.kind === 'guide') gNew(br.t, br.b); const o = {n: br.n, b: br.b, kind: br.kind, br};
      push('in', br.t, br.tTop, fA, o); if (br.top > 0) push(br.hk, br.tTop, br.tOut, 1, Object.assign({cue: 'bell'}, o));
      push('out', br.tOut, br.tRest, 1, Object.assign({cue: br.top > 0 ? null : 'bell'}, o)); push('rest', br.tRest, br.tEnd, 0, Object.assign({cue: 'tok'}, o)); }
    const b1 = R.mk('guide', 1, 1, 0, 3, {in: 4, hold: 0, out: 6, rest: 1}, true); addPlan(b1, 0);
    let T = b1.tEnd, fT = 0, last = {in: 4, hold: 0, out: 6, rest: 1};
    if (!own) {   // a preset: Puff leads from breath 2 (Follow is skipped)
      const list = [b1]; let tt = T;
      for (let i = 1; i < 12; i++) { if (sk != null && tt > sk) break; const br = R.mk('guide', i + 1, i + 1, 0, tt, R.len(rk, i)); list.push(br); addPlan(br, 0); tt = br.tEnd; }
      const tl = []; R.tail(tl, tt, list[list.length - 1]); tl.forEach((br, i) => { br.n = list.length + i + 1; addPlan(br, 0); });
      return {S, end: tl[tl.length - 1].tEnd, own}; }
    const ps = (presses || []).filter(p => p.d <= t).map(p => ({d: Math.max(p.d, T), u: p.u != null && p.u <= t ? p.u : null})).filter(p => p.u == null || p.u > T).sort((x, y) => x.d - y.d);
    const ins = [], outs = []; let idx = 0, b = 2, wph = 'wait', lastU = null, skipped = false, firstP = null;
    while (b <= 4) {   // Follow: each press is an in, each lift an out; 8 s without a press -> Puff breathes one easy breath by itself
      while (idx < ps.length && ps[idx].u != null && ps[idx].u <= T) idx++;
      const p = ps[idx]; if (p && p.d < T) p.d = T; const to = T + (wph === 'out' ? 9 : 1), wo = {exp: 1, n: b - 1, b: b - 1, kind: 'follow', cue: wph === 'out' ? 'bell' : null, wait: wph === 'wait'};
      if (sk != null && sk < (p ? Math.min(p.d, to) : to)) { const s0 = Math.max(sk, T + 1); push(wph, T, s0, fT, wo); fT = end(S[S.length - 1]); T = s0; skipped = true; break; }
      if (p && p.d < to) {
        push(wph, T, p.d, fT, wo);
        if (lastU != null) outs.push(clamp(p.d - lastU, 2.5, 10));
        fT = end(S[S.length - 1]); gNew(p.d, b); if (!firstP) firstP = p;
        const si = push('in', p.d, p.u, fT, {exp: 1, n: b, b, kind: 'follow', cue: 'tok', press: true}); if (p.u == null) return {S, end: null, own, firstP};
        ins.push(clamp(p.u - p.d, 2, 7)); fT = end(si); T = p.u; lastU = p.u; wph = 'out'; idx++; b++; }
      else {
        if (t < to) { push(wph, T, null, fT, wo); return {S, end: null, own, firstP}; }
        push(wph, T, to, fT, wo); fT = end(S[S.length - 1]);
        const br = R.mk('guide', b, b, 0, to, R.len('easy', b - 1)); addPlan(br, fT); wph = 'wait'; lastU = null;
        if (p && p.d < br.tEnd) { while (S.length && S[S.length - 1].t0 >= p.d) S.pop(); const z = S[S.length - 1]; if (z.t1 > p.d) { z.T1 = z.t1; z.t1 = p.d; } T = p.d; fT = fSeg(z, p.d); }
        else { T = br.tEnd; fT = 0; b++; } } }
    let mi = med(ins) || 4, mo = med(outs) || 6;
    if (wph === 'out' && !skipped) {   // breath 4's out runs on after the lift, then Puff takes the lead
      const tl = T + clamp(mo, 2.5, 10); push('out', T, tl, fT, {exp: 1, n: b - 1, b: b - 1, kind: 'follow', cue: 'bell'}); fT = end(S[S.length - 1]);
      push('rest', tl, tl + 1, fT, {exp: 1, n: b - 1, b: b - 1, kind: 'follow', cue: 'tok'}); fT = end(S[S.length - 1]); T = tl + 1; }
    const plan = [], lead0 = T; let miss = 0, ev = 0, lastB = null;
    const lps = ps.filter(p => p.d >= lead0 - 1);
    for (; b <= 12 && !skipped; b++) {   // Lead: your median pace, x1.03 a breath (to x1.3), out >= 1.3 x in; if you keep breathing differently, Puff gives way halfway
      if (sk != null && T > sk) break;
      for (; ev + 1 < lps.length && lps[ev + 1].d < T; ev++) { const p = lps[ev], q = lps[ev + 1]; if (p.u == null) continue;
        const br = plan.find(x => p.d >= x.t && p.d < x.tEnd); if (!br) continue; const cyc = br.tEnd - br.t, pc = q.d - p.d, k0 = Math.min(1.3, Math.pow(1.03, br.b - 4));
        if (Math.abs(pc - cyc) / cyc > 0.25) miss++; else miss = 0;
        if (miss >= 2) { const pi = clamp(p.u - p.d, 2, 7) / k0, po = clamp(pc - (p.u - p.d), 2.5, 10) / k0; mi = (mi + pi) / 2; mo = (mo + po) / 2; miss = 0; } }
      const k = Math.min(1.3, Math.pow(1.03, b - 4)), l = {in: clamp(mi * k, 2, 7), hold: 0, out: 0, rest: 1}; l.out = Math.max(clamp(mo * k, 2.5, 10), 1.3 * l.in);
      const br = R.mk('guide', b, b, 0, T, l); plan.push(br); addPlan(br, fT); T = br.tEnd; fT = 0; last = l; lastB = br; }
    const tl = [], lb = lastB || {b: b - 1}; R.tail(tl, T, {in: last.in, hold: 0, out: last.out, rest: 1, b: lb.b}, {in: 5, out: 8});
    tl.forEach((br, i) => { br.n = b + i; addPlan(br, i ? 0 : fT); });
    return {S, end: tl[tl.length - 1].tEnd, own, firstP}; }
  L.tl.c = function (t, cfg, presses) {
    cfg = cfg || {}; const Z = segsC(t, cfg, presses), SG = Z.S;
    let i = SG.length - 1; while (i > 0 && SG[i].t0 > t) i--; const s = SG[i], open = s.t1 == null;
    const over = Z.end != null && t >= Z.end, d = open ? null : s.t1 - s.t0, u = over ? 1 : open ? clamp((t - s.t0) / (s.ph === 'in' ? 4 : 8)) : clamp((t - s.t0) / d);
    const ph = t < 3 ? 'intro' : over ? 'end' : s.ph;
    const nx = SG[i + 1] ? SG[i + 1].ph : open ? (s.ph === 'in' ? 'out' : 'in') : over ? null : 'end';
    const Rs = {br: s.br || null, phase: ph, u: ph === 'intro' ? clamp(t / 3) : ph === 'end' ? clamp((t - Z.end) / 3) : u, d: ph === 'intro' ? 3 : d, left: ph === 'intro' ? 3 - t : open ? null : over ? 0 : s.t1 - t, next: ph === 'intro' ? 'in' : nx};
    const total = Z.end != null ? Z.end + 3 : Math.max(200, t + 120);
    const S = common('c', t, Rs, cfg, total);
    S.breath = s.n; S.b = s.b; S.kind = t < 3 ? 'intro' : s.kind === 'follow' ? 'guide' : s.kind; S.key = ph + s.n + ':' + s.t0.toFixed(2); S.cue = ph === 'intro' ? null : s.cue || null;
    S.f = t < 3 || over ? 0 : fSeg(s, t); S.follow = s.kind === 'follow'; S.waiting = !!s.wait; S.own = Z.own;
    S.g = clamp(s.g0 + (s.gb / 12 - s.g0) * ss((t - s.gt0) / 6));
    const sb = s.br; S.h = sb && sb.kind === 'settle' ? clamp((sb.j + clamp((t - sb.t) / (sb.tEnd - sb.t))) / 3) : (sb && sb.kind === 'drift') || over ? 1 : 0;
    S.lv = S.kind === 'guide' || S.kind === 'intro' ? 1 - 0.5 * S.g : 0.5 - 0.1 * S.h;
    S.skipA = S.kind === 'guide' || S.kind === 'intro' ? (1 - 0.7 * ss(clamp((S.b - 1) / 3))) * ss((t - 0.6) / 1) * (cfg.skip != null ? 1 - ss((t - cfg.skip) / 0.8) : 1) : 0;
    const h = sss(S.h), intro = ss((t - 0.5) / 1.5);
    S.puff = {x: 65, y: mix(128, 232, h), s: mix(1.5 * (1 + 0.34 * S.f), 1, h), a: intro * (1 - 0.4 * S.g), lift: 1 - ss((S.h - 0.45) / 0.55)};
    S.veil = Math.min(0.9, S.veil + 0.08 * S.f * S.puff.a * S.puff.lift * ss(t / 1.2));   // as A: the scene dims a touch as Puff fills
    S.cloud = {x: 65, y: S.puff.y + 4 - 3 * h, w: 50 * mix(1, 0.6, h), h: 12, a: 0.5 * intro * (1 - ss((S.h - 0.3) / 0.6))};
    const pa = (0.7 - 0.4 * S.g) * intro * (1 - ss(S.h / 0.6));
    const held = (presses || []).some(p => p.d <= t && (p.u == null || p.u > t));
    // the thumb mark: mirrors Puff's in-breath while Puff breathes; pulses slowly (2.4 s) while it waits for your press
    const pulse = S.waiting && t >= 14 ? 0.5 - 0.5 * Math.cos(TAU * (t - s.t0) / 2.4) : 0;
    const mirror = !S.follow && (ph === 'in' || ph === 'turn' || ph === 'hold') ? S.f : !S.follow && ph === 'out' ? S.f * 0.6 : 0;
    S.pillow = {x: 65, y: 240, w: 60, h: 22, a: pa, held, warm: held && !S.follow && (ph === 'in' || ph === 'turn' || ph === 'hold') ? 1 : 0,
      thumb: (0.3 + 0.3 * Math.max(pulse, mirror)) * pa / 0.7 * (held ? 0.35 : 1)};
    S.fillLine = 0;   // testers never knew what a dotted ring round Puff meant: his size says it all
    S.col = sb ? colour({br: sb, phase: ph === 'end' ? 'rest' : ph, u: Rs.u, d: Rs.d || 1, next: Rs.next}, t) : S.follow && ph === 'in' ? CI : CO;
    S.hop = sb && sb.kind === 'drift' && t >= sb.tOut && t < sb.tRest ? hopOn(S, sb.tOut, sb.out, sb.n, 0.35) : null;
    // words (breaths 1-2): Just watch, Breathe in / out on the show, then the press cue until your first press, and the let-go cue on the first press
    if (ph === 'intro') S.word = {text: RULE.c, a: 0.75 * win(t, 1, 3, 0.35), x: 65, y: 72};
    else if (s.b === 1 && sb) words(S, {br: sb, phase: ph}, 65, 72, [2, 3]);
    else if (Z.own && (S.follow || s.kind === 'guide' && s.b <= 3)) { const fp = Z.firstP;
      if (!fp || t < fp.d) {   // from just before Puff's in to its top; then the out word
        if (s.b <= 3 && ph === 'in') S.word = {text: 'Press while you breathe in', a: 0.75 * ss((t - s.t0 + 1) / 0.6) * ss((s.t1 - t) / 0.45), x: 65, y: 72};
        else if (S.waiting) S.word = {text: 'Press while you breathe in', a: 0.75 * ss((t - s.t0) / 0.6), x: 65, y: 72};
        else if (sb) words(S, {br: Object.assign({}, sb, {b: 2}), phase: ph}, 65, 72, [2, 3]); }
      else { const fu = fp.u == null ? Infinity : fp.u, p2 = (presses || []).find(p => p.d > fp.d && p.d <= t), a1 = ss((t - Math.min(fp.d + 3.7, fu)) / 0.5) * (1 - ss((t - fu - 2) / 0.6)) * (p2 ? 1 - ss((t - p2.d) / 0.2) : 1);
        if (t < fp.d + 0.4) S.word = {text: 'Press while you breathe in', a: 0.75 * (1 - ss((t - fp.d) / 0.4)), x: 65, y: 72};
        else if (t < Math.min(fp.d + 4, fu)) S.word = {text: 'Breathe in', a: 0.75 * win(t, fp.d + 0.4, fp.d + 4, 0.35), x: 65, y: 72};
        else if (p2 && t > p2.d + 0.2) S.word = s.b === 3 && (ph === 'in' || ph === 'out') ? {text: W[ph], a: 0.75 * ss((t - Math.max(s.t0, p2.d + 0.2)) / 0.35), x: 65, y: 72} : null;
        else if (a1 > 0) S.word = {text: 'Let go to breathe out', a: 0.75 * a1, x: 65, y: 72}; } }
    else if (Z.own && sb && sb.b === 2) words(S, {br: sb, phase: ph}, 65, 72, [2, 3]);
    else if (!Z.own && sb && sb.b === 2) words(S, {br: sb, phase: ph}, 65, 72, [2, 3]);
    if (S.word && !(S.word.a > 0.004)) S.word = null;
    return S; };
  L.tl.lum = lum;
})(window.LAB);

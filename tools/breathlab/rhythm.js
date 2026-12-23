// Breathing lab (docs/breath-v3.md 1): the rhythm setting and the breath plan, shared by the three versions (Theo). Pure: no DOM, no clock.
//   LAB.R.P              presets {easy, soft478, 478}: [first breath, breath 12] seconds per part
//   LAB.R.len(rk, i)     breath i (0..11) of preset rk -> {in, hold, out, rest}
//   LAB.R.plan(rk, o)    the whole static night: 12 guided breaths from o.t0 (3 s), 3 settle breaths into the drift breath, o.drift (3)
//                        drift breaths, then the end -> {list: [breath], end}. o.first: breath 1 overrides; o.skip: lab time Skip was tapped
//                        (the breath under way finishes, then the settle starts); o.to: the drift breath {in, out}.
//   breath = {kind 'guide' | 'settle' | 'drift', n (1.. over the night), b (guided 1..12, else the last guided one), j (settle 0..2),
//             t, in, top, hk ('hold' | 'turn' | null), out, rest, tTop, tOut, tRest, tEnd}
//   LAB.R.at(list, t) -> {br, i, phase, u, d, left, next}   phase: intro | in | turn | hold | out | rest | end
window.LAB = window.LAB || {};
(function (L) {
  const clamp = (x, a, b) => Math.max(a == null ? 0 : a, Math.min(b == null ? 1 : b, x));
  const ss = u => (u = clamp(u), u * u * (3 - 2 * u)), sss = u => (u = clamp(u), u * u * u * (u * (u * 6 - 15) + 10));
  const ease = u => (u = clamp(u), 0.35 * u + 0.65 * ss(u));   // moves at once after a turn, still slows into the next one
  const mix = (a, b, k) => a + (b - a) * k;
  const P = {
    easy:    {in: [4, 5], hold: [0, 0], out: [6, 8], rest: [1, 1.5]},
    soft478: {in: [4, 4], hold: [2, 7], out: [6, 8], rest: [1, 1], growBy: 4},
    '478':   {in: [4, 4], hold: [7, 7], out: [8, 8], rest: [1, 1]}};
  const TURN = 0.4, DRIFT = {in: 4.5, hold: 0, out: 7, rest: 1};
  const len = (rk, i) => { const p = P[rk] || P.easy, k = ss(i / (p.growBy || 11)), o = {}; ['in', 'hold', 'out', 'rest'].forEach(q => { o[q] = mix(p[q][0], p[q][1], k); }); return o; };
  // one breath at t: a hold under 0.2 s becomes the 0.4 s turn (the shape settles, the bell rings), so in and out never blur
  function mk(kind, n, b, j, t, l, noTurn) {
    const h = l.hold >= 0.2 ? l.hold : noTurn ? 0 : TURN, hk = l.hold >= 0.2 ? 'hold' : noTurn ? null : 'turn';
    const br = {kind, n, b, j, t, in: l.in, top: h, hk, out: l.out, rest: l.rest, hold: l.hold};
    br.tTop = t + l.in; br.tOut = br.tTop + h; br.tRest = br.tOut + l.out; br.tEnd = br.tRest + l.rest; return br; }
  // the settle (3 breaths) eases the last breath into the drift breath; then the drift breaths (one sheep each)
  function tail(list, t, last, to, nd) {
    let n = list.length; const D = Object.assign({}, DRIFT, to || {});
    for (let j = 0; j < 3; j++) { const k = ss((j + 1) / 3), l = {in: mix(last.in, D.in, k), hold: mix(last.hold, D.hold, k), out: mix(last.out, D.out, k), rest: mix(last.rest, D.rest, k)};
      if (l.hold < 0.2) l.hold = 0; const br = mk('settle', ++n, last.b, j, t, l); list.push(br); t = br.tEnd; }
    for (let j = 0; j < (nd == null ? 3 : nd); j++) { const br = mk('drift', ++n, last.b, j, t, D); list.push(br); t = br.tEnd; }
    return t; }
  function plan(rk, o) {
    o = o || {}; const list = []; let t = o.t0 == null ? 3 : o.t0;
    for (let i = 0; i < 12; i++) { if (o.skip != null && i > 0 && t > o.skip) break;
      const l = i === 0 && o.first ? Object.assign(len(rk, 0), o.first) : len(rk, i), br = mk('guide', i + 1, i + 1, 0, t, l, i === 0 && o.first && o.first.noTurn);
      list.push(br); t = br.tEnd; }
    const end = tail(list, t, list[list.length - 1], o.to, o.drift);
    return {list, end}; }
  // where t falls in a list of breaths (sorted by t, back to back)
  function at(list, t, end) {
    const R = {br: null, i: -1, phase: 'intro', u: 0, d: 0, left: 0, next: 'in'};
    if (!list.length || t < list[0].t) { if (list.length) { R.d = list[0].t; R.u = clamp(t / R.d); R.left = list[0].t - t; } return R; }
    let i = 0; while (i < list.length - 1 && t >= list[i].tEnd) i++;
    const b = list[i]; R.br = b; R.i = i;
    if (t >= b.tEnd) { R.phase = 'end'; R.next = null; R.d = 3; R.u = clamp((t - b.tEnd) / 3); R.left = Math.max(0, b.tEnd + 3 - t); return R; }
    const seg = t < b.tTop ? ['in', b.t, b.in, b.top ? b.hk : 'out'] : t < b.tOut ? [b.hk, b.tTop, b.top, 'out'] : t < b.tRest ? ['out', b.tOut, b.out, 'rest']
      : ['rest', b.tRest, b.rest, i + 1 < list.length ? 'in' : 'end'];
    R.phase = seg[0]; R.d = seg[2]; R.u = seg[2] > 0 ? clamp((t - seg[1]) / seg[2]) : 1; R.left = Math.max(0, seg[1] + seg[2] - t); R.next = seg[3]; return R; }
  // Puff's (and the bubble's) fullness 0..1 on a planned breath: slows into the top and into the bottom (sss); out a little quicker at first
  const fOf = (ph, u) => ph === 'in' ? ease(u) : ph === 'turn' || ph === 'hold' ? 1 : ph === 'out' ? 1 - ease(u) : 0;
  // fade share over the night: 0 at breath 1's start, 1 at breath 12's end, continuous inside each breath; the settle keeps the last value
  function gOf(R, t) { const b = R.br; if (!b) return 0; if (b.kind !== 'guide') return clamp(b.b / 12);
    return clamp((b.b - 1 + clamp((t - b.t) / (b.tEnd - b.t))) / 12); }
  // the hand-over share 0..1 across the 3 settle breaths (1 in the drift breaths)
  function hOf(R, t) { const b = R.br; if (!b || b.kind === 'guide') return 0; if (b.kind === 'drift' || R.phase === 'end') return 1;
    return clamp((b.j + clamp((t - b.t) / (b.tEnd - b.t))) / 3); }
  L.R = {P, TURN, DRIFT, len, mk, tail, plan, at, fOf, gOf, hOf, clamp, ss, sss, ease, mix};
})(window.LAB);

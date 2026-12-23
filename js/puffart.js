// Baa-ck to Bed: Puff, the breathing sheep (docs/sleep-play.md 3.10). Same smooth cartoon look as js/art.js: soft dark outlines,
// wool as a union of circles outlined once, the dusk rim light on the sun (left) side while the sky has one.
// BB.art.puff(ctx, x, y, s, phase, state, t, o)
//   x, y   bottom centre in logical px (Puff lies on the grass there); s scale, 1 = 34 x 18
//   phase  0..1 progress in the state; state 'idle' | 'in' | 'hold' | 'out' | 'rest' | 'drift' | 'curl'; t ms clock (idle motion)
//   o      optional {a, ring 0..1, glow 0..1, held 0..1 (warm tint), dim, p (colour drift 0 sunset .. 1 deep; default starry), field,
//          f 0..1 fullness (Sleep v2: night.js's one curve; Puff is then drawn live and its parts follow f with small delays), thumb (ghost
//          thumbprint alpha on the back), I (intensity, scales the out wisp)}
//          glow left out: worked out from the state (fades in over the first second of hold, out early in out).
// Cost: the wool body and the head are drawn once per palette and size into BB.cache canvases (B.cache keys carry the palette's colours
// and the rim), then blitted with a scale for the breath. Per frame: two drawImage calls plus a few small paths (ear, cap, cheek, ring).
// Parts for Kai (BB.art.PUFF): swell(state, phase, t) -> -0.25..1 (1 = the full in-breath), the geometry numbers, glowOf(state, phase).
(function (B) {
  const A = B.art = B.art || {}, TAU = Math.PI * 2, LW = 0.55;
  const TP = () => (B.TUNE && B.TUNE.puff) || {};
  const sm = (a, b, x) => B.smooth ? B.smooth(a, b, x) : Math.max(0, Math.min(1, (x - a) / (b - a)));
  const mx = (a, b, t) => B.mix ? B.mix(a, b, t) : (t < 0.5 ? a : b);
  const rgba = (h, a) => { const n = parseInt(h.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; };
  let X = null, P = null;
  const fs = (fill, lw, col) => { if (fill) { X.fillStyle = fill; X.fill(); } if (lw !== 0) { X.strokeStyle = col || P.out; X.lineWidth = lw || LW; X.stroke(); } };
  const circ = (x, y, r, fill, lw, col) => { X.beginPath(); X.arc(x, y, r, 0, TAU); fs(fill, lw, col); };
  const ell = (x, y, rx, ry, rot, fill, lw, col) => { X.beginPath(); X.ellipse(x, y, rx, ry, rot || 0, 0, TAU); fs(fill, lw, col); };
  function cloud(pts, fill, lw) {             // as art.js: a union of circles, the doubled stroke under the fill
    X.beginPath(); for (let i = 0; i < pts.length; i++) { const q = pts[i]; X.moveTo(q[0] + q[2], q[1]); X.arc(q[0], q[1], q[2], 0, TAU); }
    if (lw !== 0) { X.strokeStyle = P.out; X.lineWidth = (lw || LW) * 2; X.stroke(); } X.fillStyle = fill; X.fill();
  }
  function withRim(rim, fn) {                 // the rim light baked into a cached part (shadow offsets in that canvas's device px)
    if (!rim) return fn(); const k = X.getTransform ? X.getTransform().a : 3, n = parseInt(rim.c.slice(1), 16); X.save();
    X.shadowColor = 'rgba(' + (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + (0.55 * rim.a).toFixed(3) + ')'; X.shadowBlur = 0.8 * k; X.shadowOffsetX = -0.45 * k; X.shadowOffsetY = -0.15 * k;
    try { fn(); } finally { X.restore(); }
  }

  // ---------- geometry (units at s = 1; origin = bottom centre, y up is negative) ----------
  const WOOL = [[-10, -7, 6.4], [-4, -10.6, 7], [3, -10.2, 6.6], [8.2, -6.6, 5.4], [-1, -5.4, 6.4], [-13.2, -4, 4], [5, -3.8, 4.6], [-7, -3.4, 4.4]];
  const BOX = {x: -18, y: -19, w: 33, h: 20}, HBOX = {x: -7, y: -7, w: 14, h: 13};   // the cached parts' boxes (with room for outline and rim)
  const PIV = {x: -2, y: 0};                  // the breath scales the body about this point (on the grass)
  const HEAD = {x: 13.2, y: -6.2};            // head centre at rest; rides the body's right shoulder as it swells
  const G = A.PUFF = {WOOL, BOX, HEAD, PIV, swellY: 0.12, swellX: 0.06};

  function body() {                           // the wool, tucked hooves, soft under-shade and a highlight (no head)
    X.save(); X.beginPath(); X.ellipse(-12, -0.9, 2, 1.1, 0, 0, TAU); X.ellipse(-3, -0.8, 2, 1.1, 0, 0, TAU); fs(mx(P.face, P.out, 0.25)); X.restore();   // hooves peeking out
    cloud(WOOL, P.wool);
    X.save(); X.beginPath(); for (let i = 0; i < WOOL.length; i++) { const q = WOOL[i]; X.moveTo(q[0] + q[2], q[1]); X.arc(q[0], q[1], q[2], 0, TAU); } X.clip();
    X.globalAlpha = 0.45; ell(-1, 0.4, 15, 3.4, 0, P.woolSh, 0);   // the belly in its own shade
    X.globalAlpha = 0.6; ell(-6, -13.4, 3.4, 2, -0.3, P.woolHi, 0); circ(1.6, -14.6, 1.4, P.woolHi, 0);
    X.globalAlpha = 0.35; for (let i = 0; i < 5; i++) { X.beginPath(); X.arc(-11 + i * 4.6, -6 - (i & 1) * 2.4, 1.6, Math.PI * 1.1, Math.PI * 1.9); X.strokeStyle = P.woolSh; X.lineWidth = 0.5; X.stroke(); }   // curls
    X.restore();
  }
  function head() {                           // the sleepy face, nose to the right, a muzzle and the closed eye (centre 0,0)
    ell(0, 0, 4.9, 4.2, 0.18, P.face); ell(3.1, 1.2, 2.2, 1.8, 0.2, mx(P.face, P.wool, 0.18), 0);
    X.beginPath(); X.arc(4.3, 1.1, 0.42, 0, TAU); X.fillStyle = mx(P.face, P.out, 0.5); X.fill();
    X.globalAlpha = 0.5; ell(-1.7, -2.3, 1.5, 0.8, -0.5, mx(P.face, '#ffffff', 0.2), 0); X.globalAlpha = 1;
  }
  const key = (rim, s) => P.wool + P.woolSh + P.woolHi + P.face + P.out + (rim ? rim.c + rim.a : '') + '|' + s;
  function part(name, bx, draw, rim, s) {     // a cached part at s x the scene density (a touch over, so the full breath stays crisp)
    const k = B.K || 3, d = k * s * 1.12;
    const c = B.cache ? B.cache('puff-' + name + key(rim, s), bx.w, bx.h, g => { const x0 = X; X = g; g.translate(-bx.x, -bx.y); withRim(rim, draw); X = x0; }, d) : null;
    return c;
  }

  // ---------- motion inputs (Kai can drive these; art only reads them) ----------
  const ease = u => 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, u)));
  G.swell = (state, ph, t) => {               // -0.25..1; 1 = full in-breath (1.12 tall, 1.06 wide)
    t = t || 0;
    if (state === 'in') return ease(ph);
    if (state === 'hold') return 1 + 0.17 * Math.sin(t / 5200 * TAU) * sm(0, 0.15, ph);   // +-2%, so it never looks frozen
    if (state === 'out') return 1 - ease(ph);
    if (state === 'curl') return -0.15 * ease(ph);
    const per = state === 'drift' ? 10000 : 7000; return 0.25 * Math.sin(t / per * TAU);   // idle, rest, drift: +-3%
  };
  G.glowOf = (state, ph) => {
    const gi = (TP().glowIn || 1000) / (TP().keepMs || 7000);
    return state === 'hold' ? sm(0, gi, ph) : state === 'out' ? 1 - sm(0, 0.25, ph) : 0;
  };
  G.ringOf = (state, ph) => {                 // the ring radius share 0..1 between ringR0 and ringR1, or -1 (no ring)
    return state === 'in' ? ease(ph) : state === 'hold' ? 1 : state === 'out' ? 1 - ease(ph) : -1;
  };

  // ---------- Sleep v2 motion (Kai): one fullness f drives a soft, living breath ----------
  // o.f (0..1, night.js 5.2) replaces the built-in swell. The body is drawn live (crisp at any s, no size steps): every wool puff swells
  // with its own share, the belly first and the back a beat later, so it reads as breathing, not scaling. The parts follow with small
  // time delays taken from a short history of f (wall time, so the same at 60, 30 or 20 fps): head 40 ms, ears 140 ms, cap bobble 240 ms,
  // closed eyes 320 ms.
  const D = {back: 90, head: 40, ear: 140, bob: 240, eye: 320};
  const HN = 48, HT = new Float64Array(HN), HF = new Float32Array(HN); let HI = 0, HC = 0;
  function hist(t, f) {                       // record f at t; a jump back in time (or a long gap) starts the history again
    const lt = HC ? HT[(HI + HN - 1) % HN] : -1e15;
    if (t < lt - 1 || t - lt > 1500) HC = 0; else if (t <= lt) { HF[(HI + HN - 1) % HN] = f; return; }
    HT[HI] = t; HF[HI] = f; HI = (HI + 1) % HN; if (HC < HN) HC++;
  }
  function fAt(t) {                           // f at an earlier time t, linear between samples; the oldest sample before that
    if (!HC) return 0; let j = (HI + HN - 1) % HN; if (t >= HT[j]) return HF[j];
    for (let n = 1; n < HC; n++) { const i = (j + HN - 1) % HN; if (HT[i] <= t) { const k = (t - HT[i]) / Math.max(1e-6, HT[j] - HT[i]); return HF[i] + (HF[j] - HF[i]) * k; } j = i; }
    return HF[j];
  }
  const ss = u => (u = u < 0 ? 0 : u > 1 ? 1 : u, u * u * (3 - 2 * u));
  const WL = WOOL.length, WX = new Float32Array(WL), WY = new Float32Array(WL), WR = new Float32Array(WL), WB = new Float32Array(WL);
  for (let i = 0; i < WL; i++) WB[i] = ss((WOOL[i][1] + 11) / 7);   // belly share: the low puffs lead the breath
  const WP = []; for (let i = 0; i < WL; i++) WP.push([0, 0, 1]);
  function woolAt(fB, fK, t, calm) {          // the wool puffs for this moment: lower ones swell outward first, the back rises after
    for (let i = 0; i < WL; i++) { const q = WOOL[i], b = WB[i], fi = fK + (fB - fK) * b;
      WX[i] = PIV.x + (q[0] - PIV.x) * (1 + G.swellX * fi + 0.025 * b * fi);
      WY[i] = q[1] * (1 + G.swellY * fi) + 0.25 * b * fi;
      WR[i] = q[2] * (1 + 0.045 * fi + 0.03 * b * fi) + 0.07 * calm * Math.sin(t / 2300 * TAU + i * 1.9);   // a faint fluff shimmer
      WP[i][0] = WX[i]; WP[i][1] = WY[i]; WP[i][2] = WR[i]; }
    return WP;
  }
  function bodyLive(fB, fK, t, calm) {
    X.save(); X.beginPath(); X.ellipse(-12, -0.9, 2, 1.1, 0, 0, TAU); X.ellipse(-3, -0.8, 2, 1.1, 0, 0, TAU); fs(mx(P.face, P.out, 0.25)); X.restore();   // hooves
    const W = woolAt(fB, fK, t, calm), ky = 1 + G.swellY * fK; cloud(W, P.wool);
    X.save(); X.beginPath(); for (let i = 0; i < WL; i++) { X.moveTo(WX[i] + WR[i], WY[i]); X.arc(WX[i], WY[i], WR[i], 0, TAU); } X.clip();
    X.globalAlpha *= 0.45; ell(-1, 0.4 + 0.2 * fB, 15 + 1.2 * fB, 3.4 + 0.5 * fB, 0, P.woolSh, 0); X.globalAlpha /= 0.45;   // the belly shade widens as it fills
    const a = X.globalAlpha; X.globalAlpha = a * 0.6; ell(-6, -13.4 * ky, 3.4, 2, -0.3, P.woolHi, 0); circ(1.6, -14.6 * ky, 1.4, P.woolHi, 0);
    X.globalAlpha = a * 0.35; for (let i = 0; i < 5; i++) { X.beginPath(); X.arc(-11 + i * 4.6, (-6 - (i & 1) * 2.4) * ky, 1.6, Math.PI * 1.1, Math.PI * 1.9); X.strokeStyle = P.woolSh; X.lineWidth = 0.5; X.stroke(); }
    X.globalAlpha = a; X.restore();
  }
  function thumbprint(x, y, a) {              // the ghost thumbprint (o.thumb): a soft oval with a few whorl lines, moonlit lilac
    const c = mx(P.woolSh, '#9d8fd0', 0.55), a0 = X.globalAlpha; X.globalAlpha = a0 * a * 0.7; ell(x, y, 2.8, 3.75, -0.12, mx(P.wool, '#d8cfee', 0.7), 0);
    X.globalAlpha = a0 * Math.min(1, a * 1.8); X.lineWidth = 0.32; X.strokeStyle = c;
    for (let i = 0; i < 4; i++) { const r = 0.7 + i * 0.62; X.beginPath(); X.ellipse(x, y + 0.3, r * 0.75, r, -0.12, Math.PI * (0.95 + i * 0.04), Math.PI * (2.25 - i * 0.05)); X.stroke(); }
    X.globalAlpha = a0;
  }
  function wisp(mx0, my0, u, I, s) {          // the out-breath (5.2): leaves the mouth at u 0.15, drifts 8 right and 3 up (world px), gone by 0.9
    if (u < 0.15 || u >= 0.9) return; const k = (u - 0.15) / 0.75, e = ss(k), a = 0.5 * I * Math.min(1, k / 0.12) * (1 - k);
    if (!(a > 0.003)) return; const x = mx0 + 8 * e / s, y = my0 - 3 * e / s, r = (1 + 1.1 * e) / Math.sqrt(s), a0 = X.globalAlpha;
    const c = mx(P.woolHi, '#e9e4f7', 0.6);
    X.globalAlpha = a0 * a * 0.6; X.beginPath(); X.moveTo(mx0 + 0.4, my0); X.quadraticCurveTo((mx0 + x) / 2, my0 + 0.8 - e, x - r, y); X.strokeStyle = c; X.lineWidth = 0.45; X.stroke();   // its soft trail
    X.globalAlpha = a0 * a; X.beginPath(); X.moveTo(x + r, y); X.arc(x, y, r, 0, TAU); X.moveTo(x + r * 1.7, y - r * 0.5); X.arc(x + r * 0.9, y - r * 0.5, r * 0.75, 0, TAU);
    X.moveTo(x + r * 0.5, y - r * 1.1); X.arc(x - r * 0.2, y - r * 1.1, r * 0.6, 0, TAU); X.fillStyle = c; X.fill();
    X.globalAlpha = a0;
  }

  const RIM0 = {c: '', a: 0};
  A.puff = function (ctx, x, y, s, phase, state, t, o) {
    o = o || {}; s = s || 1; phase = phase || 0; state = state || 'idle'; t = t || 0;
    const f = o.field || (B.save && B.save.get && (B.save.get().sel || {}).field) || 'meadow';
    const p = o.p != null ? o.p : (A.DRIFT ? A.DRIFT.starry : 0.55);
    P = A.palAt ? A.palAt(p, f) : P; if (!P) return;
    const sk = A.skyAt ? A.skyAt(p, f) : null;
    const rimA = sk && sk.rim && sk.rimA > 0.05 ? Math.round(Math.min(1, sk.rimA) * 20) / 20 : 0;
    const rim = rimA ? (RIM0.c = sk.rim, RIM0.a = rimA, RIM0) : null;
    const a0 = ctx.globalAlpha, A0 = (o.a == null ? 1 : o.a) * (o.dim == null ? 1 : o.dim); if (!(A0 > 0)) return;
    const T = TP(), held = typeof o.held === 'number' ? Math.max(0, Math.min(1, o.held)) : o.held ? 1 : 0, I = o.I == null ? 1 : o.I;
    const live = o.f != null, f0 = live ? o.f : Math.max(0, G.swell(state, phase, t));   // o.f: night.js owns the one curve
    if (live) hist(t, f0); const fB = f0, fK = live ? fAt(t - D.back) : f0, fH = live ? fAt(t - D.head) : f0, fE = live ? fAt(t - D.ear) : f0;
    const fC = live ? fAt(t - D.bob) : f0, fY = live ? fAt(t - D.eye) : f0;
    const sx = 1 + G.swellX * fH, sy = 1 + G.swellY * fH, curl = state === 'curl' ? ease(phase) : 0, sleepy = state === 'drift' || state === 'curl' || state === 'rest';
    X = ctx; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = ctx.lineJoin = 'round';

    // the ring on the grass (play.js draws the guide's ring; this one only when o.ring asks for it), warmer while held
    const rk = G.ringOf(state, phase), ringA = (T.ringA || 0.35) * (o.ring == null ? (live ? 0 : rk >= 0 ? 1 : 0) : o.ring);
    if (rk >= 0 && ringA > 0.01) {
      const r = ((T.ringR0 || 14) + ((T.ringR1 || 22) - (T.ringR0 || 14)) * rk), tint = held > 0 ? mx(P.star, '#e8c8b0', held) : P.star;
      ctx.globalAlpha = a0 * A0 * ringA * (0.3 + 0.2 * held); ell(-1, -0.6, r, r * 0.3, 0, tint, 0);
      ctx.globalAlpha = a0 * A0 * ringA; ell(-1, -0.6, r, r * 0.3, 0, null, 0.7, tint);
      ctx.globalAlpha = a0 * A0 * ringA * 0.5; ell(-1, -0.6, r + 2.2, (r + 2.2) * 0.3, 0, null, 0.4, tint);
    }
    // the hold glow: a soft round light behind Puff, cream at dusk, moonlit lilac at night, warm while held (never brighter than the moon)
    const gl = (o.glow == null ? (live ? 0 : G.glowOf(state, phase)) : o.glow) * (T.glowA || 0.25);
    if (gl > 0.01) {
      const gc0 = mx('#fff1c4', '#b9a8f0', sm(0.2, 0.6, p)), gc = held > 0.02 ? mx(gc0, '#e8c8b0', 0.6 * held) : gc0, gb = 1 + 0.04 * Math.sin(t / 5200 * TAU);
      const gs = B.cache ? B.cache('puff-glow' + gc, 32, 32, g => { const q = g.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, gc); q.addColorStop(0.5, rgba(gc, 0.45)); q.addColorStop(1, rgba(gc, 0)); g.fillStyle = q; g.fillRect(0, 0, 32, 32); }, 2) : null;
      ctx.globalAlpha = a0 * A0 * Math.min(1, gl * 2.4); const gw = 46 * gb, gh = 34 * gb;
      if (gs) ctx.drawImage(gs, -2 - gw / 2, -9 - gh / 2, gw, gh);
    }
    ctx.globalAlpha = a0 * A0;

    // the ear behind the head: lifts 1 px with the breath (a beat late), lies flat when sleepy or curling
    const hx = HEAD.x * sx - (PIV.x * (sx - 1)) - curl * 3, hy = HEAD.y * sy + curl * 2.2 + (sleepy ? 0.3 : 0);
    const lift = Math.max(0, fE) / s - curl * 0.8;
    ell(hx - 3.4, hy - 3 - lift, 2.6, 1.3, -0.5 - lift * 0.25 + (sleepy ? 0.25 : 0), mx(P.face, P.out, 0.2));

    // the wool body: live and crisp when night.js drives f; the cached blit (scaled) otherwise (icons, old callers)
    if (live && !curl) withRim(rim, () => bodyLive(fB, fK, t, 1));
    else { const bs = part('body', BOX, body, rim, s), bw = BOX.w * sx * (1 - curl * 0.06), bh = BOX.h * sy * (1 - curl * 0.08);
      if (bs) ctx.drawImage(bs, PIV.x + (BOX.x - PIV.x) * sx * (1 - curl * 0.06), PIV.y + (BOX.y - PIV.y) * sy * (1 - curl * 0.08), bw, bh); else body(); }
    if (o.thumb > 0.003) thumbprint(-1, -5 - 0.6 * fB, Math.min(1, o.thumb));   // (65, 198) at the guide spot; it rides the breath

    // the head on the right shoulder (live when driven, so it stays crisp as s changes)
    if (live) withRim(rim, () => { ctx.save(); ctx.translate(hx, hy); head(); ctx.restore(); });
    else { const hs = part('head', HBOX, head, rim, s); if (hs) ctx.drawImage(hs, hx + HBOX.x, hy + HBOX.y, HBOX.w, HBOX.h); else { ctx.save(); ctx.translate(hx, hy); head(); ctx.restore(); } }
    // closed eye: a calm smile that settles a beat after the breath; sleepy = flatter and lower
    const ey = Math.max(0, fY);
    ctx.beginPath(); if (sleepy) { ctx.moveTo(hx - 0.1, hy - 0.5); ctx.quadraticCurveTo(hx + 1.1, hy + 0.1 + 0.15 * ey, hx + 2.3, hy - 0.5); }
    else ctx.arc(hx + 1.1, hy - 1 - 0.25 * ey, 1.1 + 0.12 * ey, 0.3 + 0.06 * ey, Math.PI - 0.3 - 0.06 * ey);
    ctx.strokeStyle = '#fff4e0'; ctx.lineWidth = 0.5; ctx.stroke();
    // cheek: rounder while breathing out
    const ck = state === 'out' ? 1 + 0.35 * Math.sin(Math.PI * Math.min(1, phase * 1.4)) : 1;
    ctx.globalAlpha = a0 * A0 * 0.55; ell(hx + 0.2, hy + 1.6, 0.95 * ck, 0.7 * ck, 0, '#f48fb1', 0); ctx.globalAlpha = a0 * A0;

    // nightcap: on the head top, the cone flopping forward, the bobble resting on the grass; it rises 1.5 px with the breath, last of all
    const cx = hx - 0.5, cy = hy - 3.6, by = -1.6 - Math.max(0, fC) * 1.5 / s + curl * 0.4, bx = hx + 6.8 - curl * 1.5;
    ctx.beginPath(); ctx.moveTo(cx - 3, cy + 0.6); ctx.quadraticCurveTo(cx + 0.4, cy - 3.6, cx + 3.8, cy - 1.8);
    ctx.quadraticCurveTo(bx + 1.2, cy + 0.6, bx + 0.4, by - 1.2); ctx.quadraticCurveTo(bx - 1.6, cy + 1.6, cx + 3, cy + 1.2); ctx.closePath(); fs(P.cap);
    ctx.globalAlpha = a0 * A0 * 0.5; ctx.beginPath(); ctx.moveTo(cx + 3.6, cy - 0.4); ctx.quadraticCurveTo(bx - 0.4, cy + 1, bx - 0.2, by - 1.8); ctx.strokeStyle = P.capSh; ctx.lineWidth = 0.5; ctx.stroke(); ctx.globalAlpha = a0 * A0;
    ctx.save(); ctx.translate(cx, cy + 0.6); ctx.rotate(0.32); X.beginPath(); if (X.roundRect) X.roundRect(-3, -0.8, 6, 1.6, 0.8); else X.rect(-3, -0.8, 6, 1.6); fs(P.pom); ctx.restore();
    circ(bx + 0.4, by - 0.2, 1.3, P.pom);

    // the out-breath wisp
    if (state === 'out') { if (live) wisp(hx + 4.6, hy + 1.2, phase, I, s);
      else if (phase > 0.15) {                 // the old puff for callers without o.f
        const u = (phase - 0.15) / 0.85, mxp = hx + 5.4 + u * 6, myp = hy + 0.8 - u * 2.6, ka = (1 - u) * sm(0, 0.12, u);
        ctx.globalAlpha = a0 * A0 * ka * 0.85; const r = 0.7 + u * 0.6;
        X.beginPath(); X.moveTo(mxp + r, myp); X.arc(mxp, myp, r, 0, TAU); X.moveTo(mxp + r * 1.9, myp - r * 0.3); X.arc(mxp + r * 1.1, myp - r * 0.3, r * 0.8, 0, TAU);
        X.moveTo(mxp + r * 0.7, myp - r * 1.1); X.arc(mxp - r * 0.1, myp - r * 1.1, r * 0.7, 0, TAU);
        X.strokeStyle = P.out; X.lineWidth = 0.6; X.stroke(); X.fillStyle = P.woolHi; X.fill(); } }
    ctx.restore(); ctx.globalAlpha = a0;
  };
})(window.BB = window.BB || {});

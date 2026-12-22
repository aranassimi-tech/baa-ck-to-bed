// Baa-ck to Bed: Puff, the breathing sheep (docs/sleep-play.md 3.10). Same smooth cartoon look as js/art.js: soft dark outlines,
// wool as a union of circles outlined once, the dusk rim light on the sun (left) side while the sky has one.
// BB.art.puff(ctx, x, y, s, phase, state, t, o)
//   x, y   bottom centre in logical px (Puff lies on the grass there); s scale, 1 = 34 x 18
//   phase  0..1 progress in the state; state 'idle' | 'in' | 'hold' | 'out' | 'rest' | 'drift' | 'curl'; t ms clock (idle motion)
//   o      optional {a, ring 0..1, glow 0..1, held, dim, p (colour drift 0 sunset .. 1 deep; default starry), field}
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
    const T = TP(), sw = G.swell(state, phase, t), sy = 1 + G.swellY * sw, sx = 1 + G.swellX * sw;
    const curl = state === 'curl' ? ease(phase) : 0, sleepy = state === 'drift' || state === 'curl' || state === 'rest';
    X = ctx; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = ctx.lineJoin = 'round';

    // the ring on the grass: where the thumb rests; warmer while held
    const rk = G.ringOf(state, phase), ringA = (T.ringA || 0.35) * (o.ring == null ? (rk >= 0 ? 1 : 0) : o.ring);
    if (rk >= 0 && ringA > 0.01) {
      const r = ((T.ringR0 || 14) + ((T.ringR1 || 22) - (T.ringR0 || 14)) * rk), tint = o.held ? mx(P.star, P.goldN, 0.5) : P.star;
      ctx.globalAlpha = a0 * A0 * ringA * (o.held ? 0.5 : 0.3); ell(-1, -0.6, r, r * 0.3, 0, tint, 0);
      ctx.globalAlpha = a0 * A0 * ringA; ell(-1, -0.6, r, r * 0.3, 0, null, 0.7, tint);
      ctx.globalAlpha = a0 * A0 * ringA * 0.5; ell(-1, -0.6, r + 2.2, (r + 2.2) * 0.3, 0, null, 0.4, tint);
    }
    // the hold glow: a soft round light behind Puff, cream at dusk, moonlit lilac at night (never brighter than the moon)
    const gl = (o.glow == null ? G.glowOf(state, phase) : o.glow) * (T.glowA || 0.25);
    if (gl > 0.01) {
      const gc = mx('#fff1c4', '#b9a8f0', sm(0.2, 0.6, p)), gb = 1 + 0.04 * Math.sin(t / 5200 * TAU);
      const gs = B.cache ? B.cache('puff-glow' + gc, 32, 32, g => { const q = g.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, gc); q.addColorStop(0.5, rgba(gc, 0.45)); q.addColorStop(1, rgba(gc, 0)); g.fillStyle = q; g.fillRect(0, 0, 32, 32); }, 2) : null;
      ctx.globalAlpha = a0 * A0 * Math.min(1, gl * 2.4); const gw = 46 * gb, gh = 34 * gb;
      if (gs) ctx.drawImage(gs, -2 - gw / 2, -9 - gh / 2, gw, gh);
    }
    ctx.globalAlpha = a0 * A0;

    // the ear behind the head (lifts a touch on the in-breath, lies flat when sleepy or curling)
    const hx = HEAD.x * sx - (PIV.x * (sx - 1)) - curl * 3, hy = HEAD.y * sy + curl * 2.2 + (sleepy ? 0.3 : 0);
    const lift = Math.max(0, sw) * 1 - curl * 0.8;
    ell(hx - 3.4, hy - 3 - lift, 2.6, 1.3, -0.5 - lift * 0.25 + (sleepy ? 0.25 : 0), mx(P.face, P.out, 0.2));

    // the wool body, scaled for the breath about its grass point
    const bs = part('body', BOX, body, rim, s);
    const bw = BOX.w * sx * (1 - curl * 0.06), bh = BOX.h * sy * (1 - curl * 0.08);
    if (bs) ctx.drawImage(bs, PIV.x + (BOX.x - PIV.x) * sx * (1 - curl * 0.06), PIV.y + (BOX.y - PIV.y) * sy * (1 - curl * 0.08), bw, bh); else body();

    // the head on the right shoulder
    const hs = part('head', HBOX, head, rim, s);
    if (hs) ctx.drawImage(hs, hx + HBOX.x, hy + HBOX.y, HBOX.w, HBOX.h); else { ctx.save(); ctx.translate(hx, hy); head(); ctx.restore(); }
    // closed eye: a calm smile; sleepy = flatter and lower
    ctx.beginPath(); if (sleepy) { ctx.moveTo(hx - 0.1, hy - 0.5); ctx.quadraticCurveTo(hx + 1.1, hy + 0.1, hx + 2.3, hy - 0.5); } else ctx.arc(hx + 1.1, hy - 1, 1.1, 0.3, Math.PI - 0.3);
    ctx.strokeStyle = '#fff4e0'; ctx.lineWidth = 0.5; ctx.stroke();
    // cheek: rounder while breathing out
    const ck = state === 'out' ? 1 + 0.35 * Math.sin(Math.PI * Math.min(1, phase * 1.4)) : 1;
    ctx.globalAlpha = a0 * A0 * 0.55; ell(hx + 0.2, hy + 1.6, 0.95 * ck, 0.7 * ck, 0, '#f48fb1', 0); ctx.globalAlpha = a0 * A0;

    // nightcap: on the head top, the cone flopping forward, the bobble resting on the grass (it rises with the breath)
    const cx = hx - 0.5, cy = hy - 3.6, by = -1.6 - Math.max(0, sw) * 1.2 + curl * 0.4, bx = hx + 6.8 - curl * 1.5;
    ctx.beginPath(); ctx.moveTo(cx - 3, cy + 0.6); ctx.quadraticCurveTo(cx + 0.4, cy - 3.6, cx + 3.8, cy - 1.8);
    ctx.quadraticCurveTo(bx + 1.2, cy + 0.6, bx + 0.4, by - 1.2); ctx.quadraticCurveTo(bx - 1.6, cy + 1.6, cx + 3, cy + 1.2); ctx.closePath(); fs(P.cap);
    ctx.globalAlpha = a0 * A0 * 0.5; ctx.beginPath(); ctx.moveTo(cx + 3.6, cy - 0.4); ctx.quadraticCurveTo(bx - 0.4, cy + 1, bx - 0.2, by - 1.8); ctx.strokeStyle = P.capSh; ctx.lineWidth = 0.5; ctx.stroke(); ctx.globalAlpha = a0 * A0;
    ctx.save(); ctx.translate(cx, cy + 0.6); ctx.rotate(0.32); X.beginPath(); if (X.roundRect) X.roundRect(-3, -0.8, 6, 1.6, 0.8); else X.rect(-3, -0.8, 6, 1.6); fs(P.pom); ctx.restore();
    circ(bx + 0.4, by - 0.2, 1.3, P.pom);

    // the out-breath: a tiny wool puff leaves the mouth near phase 0.2, drifts 6 and fades by 1
    if (state === 'out' && phase > 0.15) {
      const u = (phase - 0.15) / 0.85, mxp = hx + 5.4 + u * 6, myp = hy + 0.8 - u * 2.6, ka = (1 - u) * sm(0, 0.12, u);
      ctx.globalAlpha = a0 * A0 * ka * 0.85; const r = 0.7 + u * 0.6;
      X.beginPath(); X.moveTo(mxp + r, myp); X.arc(mxp, myp, r, 0, TAU); X.moveTo(mxp + r * 1.9, myp - r * 0.3); X.arc(mxp + r * 1.1, myp - r * 0.3, r * 0.8, 0, TAU);
      X.moveTo(mxp + r * 0.7, myp - r * 1.1); X.arc(mxp - r * 0.1, myp - r * 1.1, r * 0.7, 0, TAU);
      X.strokeStyle = P.out; X.lineWidth = 0.6; X.stroke(); X.fillStyle = P.woolHi; X.fill();
    }
    ctx.restore(); ctx.globalAlpha = a0;
  };
})(window.BB = window.BB || {});

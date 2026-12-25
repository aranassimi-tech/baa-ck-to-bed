// Baa-ck to Bed: art.js, palettes and every scene sprite as smooth cartoon paths (Mira). The Director, 22 Dec 2026: "Smooth cartoon style".
// Logical units (130x267); the canvas renders at device resolution (setTransform), so fractional coordinates and 0.35-unit lines stay crisp.
// Style = js/icons.js: rounded shapes, soft brown outlines, warm fills, a small white shine, sleepy faces.
// Spec: docs/game-design.md 1-3, 7. Juicy (the Director, 22 Dec 2026): the night starts as a colourful sunset and drifts to deep dark.
// Three key palettes per field, same keys: A.SUNSET (drift 0), A.STARRY (0.55, a bright readable night like the farm's) and BB.PAL (1, the
// old deep-dark night, still darkOk so nightsim's palette walk holds). palAt(d, field) / skyAt(d, field) blend them; drift(v) = view.drift or p.
// JUICY KIT  candy(ctx, x, y, w, h, o) a candy button (thick outline, top shine, drop shadow) -> label colour; o {kind 'green' | 'gold' | 'pink'
//   | 'violet' | 'cream' | 'off', pressed, glow 0..1}   panel(ctx, x, y, w, h, o) cream panel like farmart's   glow(ctx, x, y, r, col, a)
//   moonBig(ctx, m, x, y, r, sel, now) a glowing pick moon (highlight, rim, outline; sel: a gold ring that breathes from now)
//   ink() label colour on panels   A.PICK.F frame colours (cream / gold at sunset, navy at always-night)
//
// BB.PAL[field]           {key: '#rrggbb'}  fields: meadow, hilltop, pond (hilltop and pond are stubbed, same keys)
// BB.art.G                geometry from BB.TUNE: ground (groundY), fenceX, fenceH, moon {x, y, r}, stars [[x, y] x12]
// BB.art.draw(ctx, view)  view per core.js / night.js. Field and fence come from view.field/fence, else the night state,
//   else the save. sheep: {x, y bottom centre, frame 0-3 hop (0 also stand), walk 0|1 leg step, curl 0..1, wobble px}
//     curl: 0 awake, 0-0.75 three folding frames, >= 0.75 the curled blob with its cap over its eyes
//     wobble: the nightcap tip swings this many px; the pom follows fully, the cone partly
//   stars[].a, nums[].a, ripples[].a and line.a are used as given. The scene (sky, field, fence, moon, stars, sheep)
//   is dimmed by view.dim, then view.fade blends everything to #000.
// BB.art.drawPick(ctx, sel, lastMins)  scene, field tiles, four moons, minute digits (pick.js adds the mute icon)
// BB.art.PICK             layout, same shape as BB.ui.PICK
// BB.art.icon(name, ctx, x, y [, a])   centred: moon10 moon20 moon30 moon45 (crescent, half, gibbous, full in a cap),
//                         halo, mute, sound
// BB.art.text(ctx, str, x, y, {a, col, k, align})   3x5 pixel font: A-Z a-z (descenders) 0-9 . , ? ! - ' :  centred unless align 'left'
// v1.1 (spec 8): draw() uses view.sky (bands + ground tint), sun, moon {x, y, a}, dream, jar, sheep.kind 'gold', sheep.ring (1 -> 0),
//   rim light (sky.rim, rimA). drawPick(ctx, sel, lastMins, {dusk: true}) shows the p = 0 sky. icon('jar'), jar(ctx, x, y, fill, gold, a),
//   drawSky(ctx, stars) (pick drill-down), CONST_LINES. Dusk colours live in TUNE.sky / TUNE.play.gold, never in BB.PAL.
// BB.art.textW(str, k)    width in px.  BB.art.sheep(ctx, x, y, frame, curl, wobble, pal, walk)  BB.art.fence(ctx, id, x, y, pal)
window.BB = window.BB || {};
(function (B) {
  const PAL = B.PAL = {
    meadow: {
      sky: '#0b0d1e', skyLo: '#0d1024', hill: '#10132b', ground: '#141834', groundLo: '#10132c', grass: '#1b1f3e',
      out: '#181a30', wool: '#3a3d50', woolHi: '#45474f', woolSh: '#2a2c44', face: '#22233a', eye: '#0d0e1f',
      cap: '#2e2048', capSh: '#221838', pom: '#4a4a50', fence: '#26283e', fenceHi: '#2f3148', fenceSh: '#191b30',
      star: '#3a3f50', dust: '#383c50', tile: '#191c34', tileOn: '#2e3250',
      jar: '#161a32', jarHi: '#343850', jarEdge: '#262a46', capSt: '#3a3252', numOut: '#08091a', outK: '#0a0b18', goldPom: '#4e4650', jarLid: '#2e2640', jarLidSh: '#221c34', jarFill: '#2a2e50', goldN: '#3c3642', goldNHi: '#463e4a',
      moon: '#5a5c6e', moonSh: '#47495e', moonDk: '#1c1f3a', halo: '#161a38', digit: '#5a5e70', text: '#4a4e70'
    },
    hilltop: {
      sky: '#0a0b1f', skyLo: '#0d0e26', hill: '#121433', ground: '#151737', groundLo: '#10112d', grass: '#1c1d41',
      out: '#18182f', wool: '#3a3c50', woolHi: '#45464f', woolSh: '#2a2b44', face: '#22223a', eye: '#0d0d1f',
      cap: '#2c2248', capSh: '#201a38', pom: '#4a4a50', fence: '#25263f', fenceHi: '#2e2f49', fenceSh: '#191a31',
      star: '#3b3d50', dust: '#383a50', tile: '#191a36', tileOn: '#2e3050',
      jar: '#161a32', jarHi: '#343850', jarEdge: '#262a46', capSt: '#3a3252', numOut: '#08091a', outK: '#0a0b18', goldPom: '#4e4650', jarLid: '#2e2640', jarLidSh: '#221c34', jarFill: '#2a2e50', goldN: '#3c3642', goldNHi: '#463e4a',
      moon: '#5c5c70', moonSh: '#48485f', moonDk: '#1d1d3c', halo: '#17173a', digit: '#5a5a70', text: '#4a4a70'
    },
    pond: {
      sky: '#0a0c1f', skyLo: '#0b0f26', hill: '#0f152c', ground: '#121834', groundLo: '#0d1430', grass: '#18213e',
      out: '#161a2f', wool: '#393e50', woolHi: '#43484f', woolSh: '#292d44', face: '#21243a', eye: '#0c0f1f',
      cap: '#2a2648', capSh: '#1e1c38', pom: '#484c50', fence: '#24293e', fenceHi: '#2d3248', fenceSh: '#181c30',
      star: '#393f50', dust: '#363e50', tile: '#181d34', tileOn: '#2c3450', water: '#0e1530', waterHi: '#1c2540',
      jar: '#161a32', jarHi: '#343850', jarEdge: '#262a46', capSt: '#3a3252', numOut: '#08091a', outK: '#0a0b18', goldPom: '#4e4650', jarLid: '#2e2640', jarLidSh: '#221c34', jarFill: '#2a2e50', goldN: '#3c3642', goldNHi: '#463e4a',
      moon: '#5a5e70', moonSh: '#464a5e', moonDk: '#1b203a', halo: '#151b38', digit: '#5a5f70', text: '#4a4f70'
    }
  };
  const A = B.art = {v11: true, v13: true, juicy: true}, T = B.TUNE;   // v11: art draws view.dream, view.jar, sky, sun (night.js skips its own)
  // ---------- juicy key palettes (same keys as BB.PAL; never in BB.PAL, which stays the deep-dark end) ----------
  const SUNSET = {meadow: {
      sky: '#7a4ad0', skyLo: '#ff8a8a', hill: '#8a4aa8', ground: '#5aa850', groundLo: '#4a9048', grass: '#86d860',
      out: '#6b4430', wool: '#fffaf2', woolHi: '#ffffff', woolSh: '#eadfcf', face: '#5a4048', eye: '#2a1c22',
      cap: '#b9a3e3', capSh: '#9a82cf', pom: '#fff4e0', fence: '#d9a46a', fenceHi: '#f3cf9a', fenceSh: '#a8743e',
      star: '#fff0b0', dust: '#ffd8a0', tile: '#6a42b0', tileOn: '#ffd45a',
      jar: '#cfe8f8', jarHi: '#ffffff', jarEdge: '#8fcbf2', capSt: '#ffd45a', numOut: '#6b4430', outK: '#6b4430', goldPom: '#fff1c4', jarLid: '#ffb38a', jarLidSh: '#e08a64', jarFill: '#5a8ad0', goldN: '#ffd873', goldNHi: '#fff1c4',
      moon: '#fff1c4', moonSh: '#e6cf8e', moonDk: '#4a3461', halo: '#ffd873', digit: '#fff4e0', text: '#fff4e0'},
    hilltop: {hill: '#7a3a98', ground: '#62a84e', grass: '#90dc66'},
    pond: {ground: '#58a458', water: '#e070a8', waterHi: '#ffb0a0'}};
  const STARRY = {meadow: {
      sky: '#1a2250', skyLo: '#2a3a80', hill: '#26306a', ground: '#2d5a48', groundLo: '#21463a', grass: '#3c7058',
      out: '#3a3466', wool: '#d8d2c4', woolHi: '#e8e2d4', woolSh: '#a8a2b0', face: '#2a2430', eye: '#120e14',
      cap: '#6a4fc0', capSh: '#4a3890', pom: '#d8d2c4', fence: '#8a6a4e', fenceHi: '#a8845e', fenceSh: '#5a4434',
      star: '#f4e8b8', dust: '#8a90c8', tile: '#2a3060', tileOn: '#e8c070',
      jar: '#3a4a8a', jarHi: '#a8b8e8', jarEdge: '#5a6aa8', capSt: '#e8c070', numOut: '#0a0b18', outK: '#0a0b18', goldPom: '#e8c070', jarLid: '#7a5a3e', jarLidSh: '#4e3a2a', jarFill: '#2a3470', goldN: '#e8b040', goldNHi: '#f0d080',
      moon: '#f4e8b8', moonSh: '#d8c088', moonDk: '#2a2a68', halo: '#5a5aa8', digit: '#ece0c4', text: '#ece0c4'},
    hilltop: {hill: '#22285e', ground: '#30604a'},
    pond: {water: '#24306a', waterHi: '#4a5aa0'}};
  const keyPal = (K, f) => Object.assign({}, PAL[f] || PAL.meadow, K.meadow, K[f] || {});
  A.SUNSET = {}; A.STARRY = {}; Object.keys(PAL).forEach(f => { A.SUNSET[f] = keyPal(SUNSET, f); A.STARRY[f] = keyPal(STARRY, f); });
  A.DRIFT = {starry: 0.55};                  // key drifts: sunset 0, starry 0.55, deep 1
  // sky bands per drift: zen / mid / hor and the rim light on the sun side of the sheep, cap and fence
  const SKY = A.SKY = [
    {d: 0.00, zen: '#7a4ad0', mid: '#ff6fa8', hor: '#ffb04a', rim: '#ffd45a', rimA: 0.8},
    {d: 0.20, zen: '#5a3ab8', mid: '#e0609a', hor: '#ff8a50', rim: '#ff9a5a', rimA: 0.55},
    {d: 0.40, zen: '#2e2c88', mid: '#5a3a98', hor: '#b04a88', rim: '#d86a80', rimA: 0.2},
    {d: 0.55, zen: '#1a2250', mid: '#22306e', hor: '#2c3c82', rim: null, rimA: 0},
    {d: 0.80, zen: '#0e1230', mid: '#121838', hor: '#161c42', rim: null, rimA: 0},
    {d: 1.00, zen: null, mid: null, hor: null, rim: null, rimA: 0}];
  const sm = (a, b, x) => B.smooth ? B.smooth(a, b, x) : Math.max(0, Math.min(1, (x - a) / (b - a)));
  const mx = (a, b, t) => B.mix ? B.mix(a, b, t) : (t < 0.5 ? a : b);
  const fid = f => ((B.CATALOG && B.CATALOG.fields.find(o => o.id === f)) || {}).pal || (PAL[f] ? f : 'meadow');
  const pcache = {};
  A.palAt = (d, field) => {                  // the field's palette at drift d (0 sunset .. 1 deep dark), cached per 1/40 step
    const f = fid(field || 'meadow'), q = Math.round(Math.max(0, Math.min(1, d || 0)) * 40) / 40, key = f + q; if (pcache[key]) return pcache[key];
    const S = A.SUNSET[f], N = A.STARRY[f], D = PAL[f], o = {}, k1 = A.DRIFT.starry;
    for (const k in D) o[k] = q <= k1 ? mx(S[k] || D[k], N[k] || D[k], sm(0, k1, q)) : mx(N[k] || D[k], D[k], sm(k1, 1, q));
    o.drift = q; return (pcache[key] = o);
  };
  const scache = {}, SKK = ['zen', 'mid', 'hor'], SKD = {zen: 'sky', mid: 'skyLo', hor: 'skyLo'};
  A.skyAt = (d, field) => {                  // {zen, mid, hor, ground, rim, rimA}; the deep end uses the field palette's own sky; cached per 1/200 step (read-only)
    const fk = fid(field || 'meadow'), D = PAL[fk], c = (k, key) => k[key] || D[SKD[key]];
    d = Math.round(Math.max(0, Math.min(1, d || 0)) * 200) / 200; const ck = fk + d; if (scache[ck]) return scache[ck]; let i = 0; while (i < SKY.length - 2 && d >= SKY[i + 1].d) i++;
    const a = SKY[i], z = SKY[i + 1], t = sm(a.d, z.d, d), o = {};
    SKK.forEach(k => { o[k] = mx(c(a, k), c(z, k), t); });
    o.rimA = a.rimA + (z.rimA - a.rimA) * t; o.rim = o.rimA > 0.02 ? (z.rim ? mx(a.rim, z.rim, t) : a.rim) : null;
    o.ground = A.palAt(d, field).ground; return (scache[ck] = o);
  };
  A.drift = v => { v = v || {}; const nt = !!(v.night || (v.night == null && B.comfort && B.comfort().night && v.stage !== 'title'));
    const d = v.drift != null ? v.drift : v.p || 0; return nt ? Math.max(d, A.DRIFT.starry) : d; };
  A.sceneKey = k => !/^(moon|digit|text)/.test(k);
  const G = A.G = {ground: T.groundY, fenceX: T.fenceX, fenceH: 7, moon: {x: 100, y: 42, r: 9},
    stars: [[12, 20], [40, 52], [70, 18], [22, 90], [60, 110], [115, 80], [84, 70], [8, 140], [124, 150], [52, 30], [30, 170], [104, 120]]};
  // v2.1: kept in step with U.PICK at the top of js/ui/pick.js (art keys win there), so both name the same layout
  A.PICK = {comfort: {x: 11, y: 11, s: 17}, mute: {x: 119, y: 11, s: 17}, cal: {x: 35, y: 11, gap: 10},
    tiles: {y: 34, w: 34, h: 26, gap: 5}, fences: {y: 66, w: 24, h: 23, gap: 4}, pad: 5,
    moons: T.mins.map((m, i) => ({m, x: 17 + i * 32, y: 122, r: 9})), hit: {w: 11, up: 11, dn: 21}, go: {x: 65, y: 168, w: 70, h: 22},
    barn: {x: 18, y: 214, s: 30, k: 2}, jar: {x: 112, y: 214, s: 30, k: 2}};
  const NIGHTUI = () => !!(B.comfort && B.comfort().night);   // always-night: navy panels (the farm's night set), else cream and gold
  Object.defineProperty(A.PICK, 'F', {enumerable: true, get: () => NIGHTUI() ? {c: '#2a3060', e: '#5a64a8', on: '#e8c070'} : {c: '#fff3d6', e: '#8a5a3c', on: '#ffc23a'}});
  A.ink = () => NIGHTUI() ? '#ece0c4' : '#5c3a28';

  // ---------- smooth cartoon helpers (paths in logical units; the canvas renders at device resolution) ----------
  let X = null, P = PAL.meadow;
  // ---------- motion clock (Kai, Animator) ----------
  // NOW: the time the current draw runs at (v.now / o.now, else Date.now()); CALM 1 = full juice .. 0 = still: 1 on title and pick,
  // in the night it follows the drift, calm = (1 - drift) eased, so the deep night is near still.
  const MO = A.MO = {band: 9000, bandAmp: 2, sunSink: 7000, sunMax: 3, sunGlow: 1400, blink: 3800, blinkMs: 140, flick: 5200, flickMs: 360, bob: 1600,
    jarTw: 420, jarTwN: 0.07, shineMs: 420, pickMs: 360, twinkle: 2600, logoMs: 900, hopIn: 1500};
  let NOW = 0, CALM = 1, T0 = 0;
  const clock = n => { NOW = n || Date.now(); if (!T0) T0 = NOW; return NOW; };
  const calmAt = d => { const k = 1 - Math.max(0, Math.min(1, d || 0)); return k * k * (3 - 2 * k); };
  const per = (n, ms) => ((n % ms) + ms) % ms;
  A.calm = d => calmAt(d);
  const TAU = Math.PI * 2, LW = 0.55;
  const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const begin = ctx => { X = ctx; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; };
  const fs = (fill, lw, col) => { if (fill) { X.fillStyle = fill; X.fill(); } if (lw !== 0) { X.strokeStyle = col || P.out; X.lineWidth = lw || LW; X.stroke(); } };
  const circ = (x, y, r, fill, lw, col) => { X.beginPath(); X.arc(x, y, Math.max(0.05, r), 0, TAU); fs(fill, lw, col); };
  const ell = (x, y, rx, ry, rot, fill, lw, col) => { X.beginPath(); X.ellipse(x, y, Math.max(0.05, rx), Math.max(0.05, ry), rot || 0, 0, TAU); fs(fill, lw, col); };
  const rrect = (x, y, w, h, r) => { X.beginPath(); if (X.roundRect) X.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); else X.rect(x, y, w, h); };
  const rr = (x, y, w, h, r, fill, lw, col) => { rrect(x, y, w, h, r); fs(fill, lw, col); };
  const poly = (pts, fill, lw, col) => { X.beginPath(); pts.forEach((p, i) => i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])); X.closePath(); fs(fill, lw, col); };
  const line = (pts, col, w) => { X.beginPath(); pts.forEach((p, i) => i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])); X.strokeStyle = col || P.out; X.lineWidth = w || LW; X.stroke(); };
  const arcS = (x, y, r, a0, a1, col, w) => { X.beginPath(); X.arc(x, y, r, a0, a1); X.strokeStyle = col || P.out; X.lineWidth = w || LW; X.stroke(); };
  const alpha = (k, fn) => { const a = X.globalAlpha; X.globalAlpha = a * k; fn(); X.globalAlpha = a; };
  const shine = (x, y, rx, ry, rot, k) => alpha(k == null ? 0.55 : k, () => ell(x, y, rx, ry || rx * 0.55, rot == null ? -0.5 : rot, '#ffffff', 0));
  function cloud(pts, fill, lw, col) {       // fluffy: a union of circles, outlined once (a doubled stroke under the fill)
    X.beginPath(); for (let i = 0; i < pts.length; i++) { const q = pts[i]; X.moveTo(q[0] + q[2], q[1]); X.arc(q[0], q[1], q[2], 0, TAU); }
    if (lw !== 0) { X.strokeStyle = col || P.out; X.lineWidth = (lw || LW) * 2; X.stroke(); } X.fillStyle = fill; X.fill();
  }
  const rgba = (h, a) => { if (h[0] !== '#') return h; const n = parseInt(h.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; };
  function star5(x, y, r, fill, lw, inner, col) { X.beginPath(); for (let i = 0; i < 10; i++) { const t = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * (inner || 0.5) : r; X.lineTo(x + q * Math.cos(t), y + q * Math.sin(t)); } X.closePath(); fs(fill, lw, col); }
  function sparkle(x, y, r, fill) { X.beginPath(); X.moveTo(x, y - r); X.quadraticCurveTo(x, y, x + r, y); X.quadraticCurveTo(x, y, x, y + r); X.quadraticCurveTo(x, y, x - r, y); X.quadraticCurveTo(x, y, x, y - r); X.fillStyle = fill; X.fill(); }
  // gradients are made once per canvas and key (their stops), then reused: no new gradient objects each frame
  const GC = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  function grad(ctx, key, make) { let m = GC && GC.get(ctx); if (!m) { m = new Map(); if (GC) GC.set(ctx, m); } let g = m.get(key); if (!g) { if (m.size > 240) m.clear(); g = make(ctx); m.set(key, g); } return g; }
  const mkGlow = (col, r) => c => { const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, col); g.addColorStop(0.45, rgba(col, 0.45)); g.addColorStop(1, rgba(col, 0)); return g; };
  function glowAt(x, y, r, col, a) {         // a soft radial glow (made at the origin, radius to 0.1, and moved into place)
    if (!(a > 0) || !(r > 0)) return; r = Math.max(0.1, Math.round(r * 10) / 10);
    const a0 = X.globalAlpha, T = X.getTransform();
    if (B.cache && !T.b && !T.c && T.a > 0) {   // Theo: a cached glow sprite (radius to 1/4), a 1:1 blit; a radial gradient fill per frame is costly
      const rq = Math.max(0.25, Math.round(r * 4) / 4), w = 2 * rq + 1, c = B.cache('ar:glow|' + col + '|' + rq, w, w, q => { q.translate(w / 2, w / 2); q.fillStyle = mkGlow(col, rq)(q); q.beginPath(); q.arc(0, 0, rq, 0, TAU); q.fill(); }, T.a);
      X.globalAlpha = a0 * Math.min(1, a); X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.drawImage(c, Math.round(T.e + (x - w / 2) * T.a), Math.round(T.f + (y - w / 2) * T.d)); X.restore(); X.globalAlpha = a0; return; }
    const g = grad(X, 'g' + col + r, mkGlow(col, r));
    X.globalAlpha = a0 * Math.min(1, a); X.save(); X.translate(x, y); X.fillStyle = g; X.beginPath(); X.arc(0, 0, r, 0, TAU); X.fill(); X.restore(); X.globalAlpha = a0;
  }
  const CRATERS = [[0.45, 0.42, 0.14], [0.6, -0.1, 0.1], [-0.35, 0.45, 0.12]];
  // the moon shape: f = lit share (0.25 crescent, 0.5 half, 0.75 gibbous, 1 full), lit side right; dark = unlit fill (null = sky shows)
  function moonShape(x, y, r, f, lit, dark, sh, lw, face) {
    if (dark) circ(x, y, r, dark, 0);
    X.beginPath(); if (f >= 1) X.arc(x, y, r, 0, TAU);
    else { X.arc(x, y, r, -Math.PI / 2, Math.PI / 2, false); X.ellipse(x, y, r * Math.abs(1 - 2 * f), r, 0, Math.PI / 2, -Math.PI / 2, f < 0.5); X.closePath(); }
    X.fillStyle = lit; X.fill();
    if (sh) { X.save(); X.clip(); X.fillStyle = sh; for (let i = 0; i < 3; i++) { const q = CRATERS[i]; if (f >= 0.6 || q[0] > 0.3) { X.beginPath(); X.arc(x + q[0] * r, y + q[1] * r, q[2] * r, 0, TAU); X.fill(); } } X.restore(); }
    if (lw !== 0) { if (dark || f >= 1) circ(x, y, r, null, lw); else { X.stroke(); } }
    if (face) {                               // a sleepy face on the lit part
      const e = (ex, ey) => arcS(ex, ey, r * 0.13, 0.25, Math.PI - 0.25, P.out, Math.max(0.3, r * 0.07));
      if (f >= 0.75) { e(x - r * 0.3, y - r * 0.05); e(x + r * 0.32, y - r * 0.05); alpha(0.6, () => { circ(x - r * 0.5, y + r * 0.25, r * 0.11, '#f48fb1', 0); circ(x + r * 0.52, y + r * 0.25, r * 0.11, '#f48fb1', 0); }); }
      else if (f >= 0.5) { e(x + r * 0.42, y - r * 0.08); alpha(0.6, () => circ(x + r * 0.56, y + r * 0.25, r * 0.11, '#f48fb1', 0)); }
      else e(x + r * 0.66, y - r * 0.1);
    }
    shine(x + r * (f >= 0.75 ? -0.35 : 0.58), y - r * 0.55, r * 0.15, r * 0.08, -0.6, 0.6);
  }
  let RIM = null;
  function rimmed(sk, fn) {                 // 8.1.7: the sunset light on the left (sun) edge: everything fn draws casts a rim-coloured copy 0.7 left
    if (!sk || !sk.rim || !(sk.rimA > 0.05)) return fn();
    const n = parseInt(sk.rim.slice(1), 16), k = B.K || (X.getTransform ? X.getTransform().a : 3) || 3; X.save();   // shadow offsets are in device px: BB.K per unit
    X.shadowColor = 'rgba(' + (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + (0.55 * Math.min(1, sk.rimA)).toFixed(3) + ')'; X.shadowBlur = 0.8 * k; X.shadowOffsetX = -0.45 * k; X.shadowOffsetY = -0.15 * k;
    const a = X.globalAlpha; RIM = sk; try { fn(); } finally { RIM = null; X.restore(); X.globalAlpha = a; }
  }

  // ---------- the sheep (faces right): fluffy cloud body, plum face, a floppy lilac nightcap ----------
  // frame 0 stand (walk 0|1 leg step), 1 take-off, 2 tuck, 3 landing; curl 0..0.75 three folding frames, >= 0.75 the curled blob
  const HEADDY = {0: 0, 1: -1, 2: 0, 3: 1};
  const BODYC = [[-4, 0.6, 3], [-1, -1.5, 3.4], [2.4, -1.1, 3.1], [3.7, 1.1, 2.6], [0, 1.6, 3.2], [-4.4, 1.9, 2.4]];
  const LEGX = [-3.8, -2.2, 2.2, 3.8];         // back pair, front pair (x from the body centre)
  const LEGA = {0: [0, 0, 0, 0], w: [0.35, -0.3, -0.35, 0.3], 1: [-0.7, -0.5, -0.4, -0.2], 2: [0, 0, 0, 0], 3: [0.25, 0.35, 0.55, 0.65]};
  function body(bx, by, s, rot) {
    X.save(); X.translate(bx, by); if (rot) X.rotate(rot); if (s !== 1) X.scale(s, s);
    cloud(BODYC, P.wool); if (!RIM) { alpha(0.55, () => circ(-2.4, -2.4, 1.4, P.woolHi, 0)); alpha(0.35, () => ell(0, 3.2, 4.4, 1.1, 0, P.woolSh, 0)); }
    X.restore();
  }
  function head(hx, hy, blink, rot) {
    X.save(); X.translate(hx, hy); if (rot) X.rotate(rot);
    ell(-1.6, -1.8, 1.1, 0.65, -0.7, P.face); ell(0, 0, 2.7, 2.4, 0.12, P.face);
    if (blink) arcS(0.9, -0.5, 0.7, 0.25, Math.PI - 0.25, P.eye === P.face ? P.out : '#fff4e0', 0.35);
    else { circ(0.9, -0.6, 0.62, '#fffaf0', 0); circ(1.05, -0.55, 0.36, P.eye, 0); circ(0.88, -0.78, 0.13, '#ffffff', 0); }
    alpha(0.55, () => circ(-0.2, 1, 0.6, '#f48fb1', 0));
    X.restore();
  }
  // nightcap: brim centre on the head top (cx, cy); wob = how far the tip swings; s scale; alpha by the caller
  function nightcap(cx, cy, wob, s, col, colSh, pom, star) {
    X.save(); X.translate(cx, cy); if (s && s !== 1) X.scale(s, s);
    const tx = -5.4 + wob * 0.9, ty = -2.4, mx_ = -1.2 + wob * 0.45;
    X.beginPath(); X.moveTo(-2.1, -0.4); X.quadraticCurveTo(-1.4, -3.6, mx_, -4.1); X.quadraticCurveTo(tx + 1.6, -4.3, tx, ty); X.quadraticCurveTo(tx + 2.2, -2.6, -0.2, -2.4);
    X.quadraticCurveTo(1.6, -2.2, 2.1, -0.4); X.closePath(); fs(col || P.cap);
    alpha(0.5, () => { X.beginPath(); X.moveTo(0.6, -0.8); X.quadraticCurveTo(0.2, -2.4, -0.6, -3.4); X.strokeStyle = colSh || P.capSh; X.lineWidth = 0.5; X.stroke(); });
    rr(-2.5, -0.9, 5, 1.5, 0.75, P.pom);
    if (RIB > 0.02) {                          // Kai: floating, a thin ribbon streams back from the tip and waves slowly
      const n = NOW || Date.now(), w1 = 0.7 * Math.sin(n / 1500 * TAU), w2 = 0.7 * Math.sin(n / 1500 * TAU - 1.3), a0 = X.globalAlpha; X.globalAlpha = a0 * RIB;
      X.beginPath(); X.moveTo(tx - 0.6, ty + 0.2); X.bezierCurveTo(tx - 2.2, ty - 0.4 + w1, tx - 3.4, ty + 1 + w2, tx - 4.8 * RIB, ty + 0.6 + w2 * 1.3);
      X.strokeStyle = P.out; X.lineWidth = 0.95; X.stroke(); X.strokeStyle = colSh || P.capSh; X.lineWidth = 0.5; X.stroke(); X.globalAlpha = a0; }
    if (star) star5(tx, ty, 1.5, P.moon, 0.4, 0.5); else circ(tx, ty, 1.1, pom || P.pom);
    X.restore();
  }
  let RIB = 0;                               // ribbon share 0..1 (the floating sheep's cap)
  // o (optional): {sit: 0 stand | 1 plop | 2 sitting, capDrop: 1 cap on | 0 no cap | 0..1 cap floating down onto the head}
  A.sheep = function (ctx, x, y, frame, curl, wob, pal, walk, o) {
    begin(ctx); if (pal) P = pal; curl = curl || 0; frame = frame | 0; wob = wob || 0; o = o || NOO;
    const fx = o.fx || sheepFx(NOW || Date.now(), curl, frame, walk, o), blink = fx.blink; wob += fx.wob; y -= fx.dy;   // blink, cap flick, standing bob
    const sit = curl > 0 ? 0 : o.sit | 0, cd = o.capDrop == null ? 1 : Math.max(0, Math.min(1, o.capDrop)), bx = x - 1;
    if (sit) {                   // 1: rear drops, legs tuck; 2: sat on the grass, rump down, chest up on straight front legs
      if (sit === 1) { legs(bx, y - 5, LEGA[0], 1.2); body(bx, y - 5, 1, 0); head(bx + 6.1, y - 6.2, blink); capOn(bx + 6, y - 8.5, wob, cd); }
      else { legs(bx + 3, y - 6, [0, 0, 0, 0], 3.2, true); body(bx, y - 4.6, 1, -0.28); head(bx + 6.2, y - 8.4, blink, -0.1); capOn(bx + 6, y - 10.7, wob, cd); }
      return;
    }
    if (curl >= 0.75) { curled(x, y, wob, o.capDrop == null || o.capDrop > 0); return; }
    const cf = curl > 0 ? Math.min(2, Math.floor(curl * 4)) : -1;   // folding frames 0, 1, 2
    const hk = cf < 0 && HK >= 0 ? HK : -1, hc = hk >= 0 ? Math.cos(Math.PI * hk) : 0, hs = hk >= 0 ? Math.sin(Math.PI * hk) : 0;   // Kai: a smooth hop pose from HK 0..1
    const by = y - 6 + (cf < 0 ? 0 : cf + 1), hdy = hk >= 0 ? -hc : cf < 0 ? HEADDY[frame] || 0 : cf + 1;
    const rot = hk >= 0 ? -0.13 * hc : cf < 0 ? (frame === 1 ? -0.12 : frame === 3 ? 0.1 : 0) : 0;
    if (hk >= 0) { const a = hk < 0.5 ? LEGA[1] : LEGA[2], b = hk < 0.5 ? LEGA[2] : LEGA[3], t = hk < 0.5 ? hk * 2 : hk * 2 - 1, e = t * t * (3 - 2 * t);
      for (let i = 0; i < 4; i++) LEGI[i] = a[i] + (b[i] - a[i]) * e; legs(bx, by, LEGI, 3.1 - 1.7 * hs); }
    else if (cf < 0 && (o.tuck > 0 || o.swing || o.graze > 0)) {   // Kai, Sleep v2: legs from continuous values (walk swing, float tuck)
      const tk = Math.max(0, Math.min(1, o.tuck || 0)), sw = o.swing || 0;
      for (let i = 0; i < 4; i++) LEGI[i] = LEGA.w[i] * sw * (1 - tk) + TUCK[i] * tk;
      legs(bx, by, LEGI, 3.1 - 1.7 * tk); }
    else if (cf < 0) legs(bx, by, frame === 0 && walk ? LEGA.w : LEGA[frame] || LEGA[0], frame === 2 ? 1.4 : 3.1);
    else if (cf === 0) legs(bx, by, LEGA[0], 1.3);
    const gz = cf < 0 && hk < 0 ? Math.max(0, Math.min(1, o.graze || 0)) : 0;   // grazing: the body leans in, the head dips to the grass
    body(bx, by, 1, rot + 0.05 * gz);
    const hx = bx + 6.2 - (cf >= 2 ? 1 : 0) + 0.7 * gz, hy = by - 1.2 + hdy + 3 * gz;
    head(hx, hy, cf < 0 ? blink || gz > 0.6 : true, rot + 0.42 * gz);
    capOn(hx - 0.1, hy - 2.2, wob, curl > 0 ? 1 : cd);
  };
  const TUCK = [-0.75, -0.55, 0.5, 0.7];      // floating: back legs fold forward, front legs back, under the wool
  const NOO = {}, LEGI = [0, 0, 0, 0], FXO = {blink: false, wob: 0, dy: 0}, CAPAT = {off: false, on: 0, x: 0, y: 0};
  function sheepFx(n, curl, frame, walk, o) { const awake = curl === 0; FXO.blink = awake && per(n, MO.blink) < MO.blinkMs * (CALM > 0.05 ? 1 : 0.6); FXO.wob = 0; FXO.dy = 0;
    if (CALM > 0.15) { const f = per(n + 1700, MO.flick); if (f < MO.flickMs) { const k = f / MO.flickMs; FXO.wob = 2 * Math.sin(k * Math.PI * 3) * (1 - k) * CALM; } }   // cap flick
    if (awake && (frame | 0) === 0 && !walk && !(o.sit | 0) && CALM > 0.3) FXO.dy = 0.5 + 0.5 * Math.sin(n / MO.bob * TAU);   // standing: a soft bob
    return FXO; }
  let HK = -1;                               // Kai: the hop's progress 0..1 while the night sheep is over the fence, else -1
  function legs(bx, by, ang, len, front) {
    for (let i = front ? 2 : 0; i < 4; i++) { const lx = bx + LEGX[i], ly = by + 2.6, a = ang[i] || 0;
      X.save(); X.translate(lx, ly); X.rotate(a); rr(-0.7, -0.4, 1.4, len + 0.4, 0.7, i === 0 || i === 2 ? mx(P.face, P.out, 0.25) : P.face); X.restore(); }
  }
  function capOn(cx, cy, wob, cd) {          // while cd < 1 the cap drifts down from 14 above with a small sway
    if (CAPAT.off) { CAPAT.x = cx; CAPAT.y = cy; CAPAT.on = 1; return; }   // Theo: the sprite leaves the cap out; it is drawn live on top
    if (!(cd > 0)) return;
    if (cd >= 1) { nightcap(cx, cy, wob, 1.25); return; }
    const dy = -14 * (1 - cd) * (1 - cd), dx = 2 * Math.sin(cd * TAU) * (1 - cd);
    alpha(Math.min(1, cd * 3), () => nightcap(cx + dx, cy + dy, wob - dx, 1.25));
  }
  function curled(x, y, wob, cap, capKind) {  // curled up asleep: a round cloud, head tucked low at the right, the cap slid over its eyes
    X.save(); X.translate(x - 0.5, y);
    cloud(CURLC, P.wool);
    if (!RIM) { alpha(0.55, () => circ(-2.4, -5.4, 1.4, P.woolHi, 0)); alpha(0.35, () => ell(0, -0.6, 5, 0.9, 0, P.woolSh, 0)); }
    ell(5, -2.2, 2.4, 2.1, 0, P.face); arcS(5.5, -2.4, 0.65, 0.25, Math.PI - 0.25, '#fff4e0', 0.32); alpha(0.55, () => circ(4.6, -1.1, 0.5, '#f48fb1', 0));
    if (cap) { const k = capKind || NOO; X.save(); X.translate(4.6, -4.2); X.rotate(0.35); nightcap(0, 0, wob / 2 + 1.2, 0.95, k.col, k.sh, k.pom, k.star); if (k.stripe) stripes(); X.restore(); }
    X.restore();
  }
  const CURLC = [[-4, -3, 3.2], [-0.6, -4.6, 3.4], [3, -3.6, 3], [0, -1.8, 3.3], [-4.6, -1.6, 2.4], [3.6, -1.6, 2.4]], STR1 = [[-1.7, -1.6], [0.9, -2.2]], STR2 = [[-2.6, -3.1], [-0.6, -3.6]];
  function stripes() { const a0 = X.globalAlpha; X.globalAlpha = a0 * 0.9; line(STR1, P.pom, 0.6); line(STR2, P.pom, 0.6); X.globalAlpha = a0; }

  // ---------- fences: about 13 wide and 7 tall so the lowest hop still clears; each has a tiny personality ----------
  A.fence = function (ctx, id, x, y, pal) {   // x centre, y ground line
    begin(ctx); if (pal) P = pal; const L = x - 6.5;
    if (id === 'stone') {                     // two rows of rounded stones; one sits proud on top
      [[0, -3.4, 4.4, 3.2, 'fence'], [4.4, -3.4, 4.6, 3.2, 'fenceHi'], [9, -3.4, 4, 3.2, 'fence'], [1.8, -6.4, 4.4, 3, 'fenceHi'], [6.2, -6.6, 4.6, 3.2, 'fence']].forEach(q => rr(L + q[0], y + q[1], q[2], q[3], 1.3, P[q[4]]));
      rr(L + 4.6, y - 8.6, 3, 2.2, 1.1, P.fenceHi); shine(L + 3, y - 5.6, 0.9, 0.4); return; }
    if (id === 'hedge') {                     // a scalloped green hedge with little flowers and a sprig on top
      cloud([[L + 2, y - 2.6, 2.6], [L + 5, y - 4.4, 2.8], [L + 8.4, y - 4, 2.7], [L + 11, y - 2.6, 2.4], [L + 6.5, y - 1.8, 2.6]], P.grass);
      line([[L + 6.8, y - 7], [L + 7.4, y - 8.8]], P.out, 0.45); [[L + 3, y - 3.8], [L + 7.6, y - 5], [L + 10.4, y - 2.8]].forEach(q => circ(q[0], q[1], 0.55, '#f48fb1', 0));
      shine(L + 4, y - 5.4, 1, 0.45); return; }
    if (id === 'log') {                       // two round log rails through posts whose sawn tops show end rings
      rr(L, y - 6, 13, 2, 1, P.fence); rr(L, y - 3, 13, 2, 1, P.fence);
      [L + 1.6, L + 11.4].forEach(px_ => { rr(px_ - 1.5, y - 7.4, 3, 7.4, 1.2, P.fenceSh); ell(px_, y - 7.4, 1.5, 0.75, 0, P.fenceHi, 0.4); arcS(px_, y - 7.4, 0.55, 0, TAU, P.fenceSh, 0.3); }); return; }
    if (id === 'moongate') {                  // a low wall with a round moon gate; the gap shows the sky behind
      X.beginPath(); X.moveTo(L, y); X.lineTo(L, y - 6); X.quadraticCurveTo(L, y - 7.4, L + 1.4, y - 7.4); X.lineTo(L + 11.6, y - 7.4); X.quadraticCurveTo(L + 13, y - 7.4, L + 13, y - 6); X.lineTo(L + 13, y);
      X.lineTo(L + 9.5, y); X.arc(L + 6.5, y - 2.6, 3, 0.52, Math.PI - 0.52, true); X.lineTo(L + 3.5, y); X.closePath(); fs(P.fenceHi);
      shine(L + 2, y - 6.2, 0.9, 0.4); return; }
    // picket: four rounded pickets on two rails; the last one leans out
    rr(L, y - 5.4, 13, 1.4, 0.7, P.fence); rr(L, y - 2.6, 13, 1.4, 0.7, P.fence);
    [[0.6, 0], [4, 0], [7.4, 0], [10.6, 0.16]].forEach(([dx, lean]) => { X.save(); X.translate(L + dx + 1, y); X.rotate(lean);
      X.beginPath(); X.moveTo(-1, 0); X.lineTo(-1, -6.2); X.quadraticCurveTo(0, -8, 1, -6.2); X.lineTo(1, 0); X.closePath(); fs(P.fenceHi); X.restore(); });
    circ(L + 5, y - 3.6, 0.3, P.fenceSh, 0);
  };

  // ---------- drift: the key palettes; gold sheep and gold stars come from the palette's gold keys ----------
  const TS = T.sky || {};
  const GOLDP = typeof WeakMap !== 'undefined' ? new WeakMap() : null;   // the golden sheep's palette, made once per palette
  // ---------- v2.3 night extras (spec 12.1): lanterns, lilac / mint wool, sleepy moon, aurora, shooting stars; all fade with dim(p) ----------
  //   view.extras (ids) else the save's owned list; view.dye else the worn dye. EX is reused each frame (no allocation).
  const EX = {on: {}, dye: null, p: 0, st: '', mt: [0, 0, 0], prev: 0}, EXIDS = ['lanterns', 'dyelilac', 'moonface', 'aurora', 'dyemint', 'meteors'];
  const DYEC = {dyelilac: '#c6a6ec', dyemint: '#9fe0c4'}, DYEP = {};
  function exSet(v) { const L = v.extras || (B.save && B.save.get().unlocked.extras) || [], o = EX.on; EXIDS.forEach(k => { o[k] = L.indexOf(k) >= 0; });
    const d = v.dye !== undefined ? v.dye : B.farm && B.farm.dye ? B.farm.dye() : null; EX.dye = d && DYEC[d] ? d : null;
    const p = v.p || 0; if (v.stage !== EX.st || p < EX.prev - 0.05) EX.mt.fill(0); EX.st = v.stage; EX.prev = EX.p = p; }
  const lumOf = h => { const n = parseInt(h.slice(1), 16); return 0.3 * (n >> 16) + 0.59 * (n >> 8 & 255) + 0.11 * (n & 255); };
  const toneOf = (c, ref) => { const n = parseInt(c.slice(1), 16), k = Math.min(1.15, lumOf(ref) / Math.max(1, lumOf(c))), q = v => Math.max(0, Math.min(255, Math.round(v * k)));
    return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => q(v).toString(16).padStart(2, '0')).join(''); };   // the dye's hue at the wool's brightness
  const dyePal = (q, d) => { const m = DYEP[d] || (DYEP[d] = new WeakMap()); let g = m.get(q); if (!g) { const c = DYEC[d];
    g = Object.assign({}, q, {wool: mx(q.wool, toneOf(c, q.wool), 0.35), woolHi: mx(q.woolHi, toneOf(c, q.woolHi), 0.35), woolSh: mx(q.woolSh, toneOf(c, q.woolSh), 0.35)}); m.set(q, g); } return g; };
  // lanterns: a sagging cord between the outer posts with three round paper lanterns; sprites (Theo's rimSpr), lit ones fade in over the unlit
  const LAN = {x: 0, y: 0}, LX = [0.8, 6.5, 12.2];                      // LAN = the fence anchor while a sprite draws; LX lantern x from the fence's left
  const cordY = u => -9.3 + 1.5 * 4 * u * (1 - u);                     // the cord's sag, u 0..1 from the left post to the right
  function lantern1(lx, ly, lit) {           // one lantern hanging from the cord at (lx, ly): cap, round ribbed paper body, bottom cap, tassel
    const warm = mx(P.moon, '#ffb46a', 0.55), body = lit ? warm : mx(P.fenceSh, '#a0705a', 0.3), cap = mx(P.out, '#a83c5e', 0.35);
    X.beginPath(); X.moveTo(lx, ly); X.lineTo(lx, ly + 0.9); X.strokeStyle = P.out; X.lineWidth = 0.3; X.stroke();
    ell(lx, ly + 3.1, 1.7, 1.95, 0, body, 0.32);
    X.save(); X.beginPath(); X.ellipse(lx, ly + 3.1, 1.55, 1.8, 0, 0, TAU); X.clip();
    if (lit) { X.globalAlpha *= 0.9; ell(lx - 0.15, ly + 3.3, 0.85, 1.25, 0, mx(P.moon, '#ffffff', 0.4), 0); X.globalAlpha /= 0.9; }
    X.strokeStyle = lit ? mx(warm, P.out, 0.35) : mx(body, P.out, 0.35); X.lineWidth = 0.18;
    X.beginPath(); X.ellipse(lx - 0.6, ly + 3.1, 0.75, 1.95, 0, 0, TAU); X.moveTo(lx + 1.35, ly + 3.1); X.ellipse(lx + 0.6, ly + 3.1, 0.75, 1.95, 0, 0, TAU); X.stroke(); X.restore();
    rr(lx - 1.05, ly + 0.8, 2.1, 0.72, 0.3, cap, 0.25); rr(lx - 0.8, ly + 4.85, 1.6, 0.6, 0.25, cap, 0.25);
    X.beginPath(); X.moveTo(lx, ly + 5.45); X.lineTo(lx, ly + 6.3); X.strokeStyle = cap; X.lineWidth = 0.35; X.stroke();
    if (lit) { X.globalAlpha *= 0.7; ell(lx - 0.75, ly + 2.3, 0.3, 0.55, 0.3, '#ffffff', 0); X.globalAlpha /= 0.7; }
  }
  function lanCord() { const L = LAN.x - 6.5, y = LAN.y; X.beginPath(); X.moveTo(L - 0.4, y + cordY(0)); X.quadraticCurveTo(L + 6.5, y + cordY(0.5) * 2 - cordY(0), L + 13.4, y + cordY(1));
    X.strokeStyle = P.out; X.lineWidth = 0.32; X.stroke(); circ(L - 0.4, y + cordY(0), 0.4, P.out, 0); circ(L + 13.4, y + cordY(1), 0.4, P.out, 0); }
  const lanY = i => LAN.y + cordY((LX[i] + 0.4) / 13.8);
  const LOFF = () => { lanCord(); for (let i = 0; i < 3; i++) lantern1(LAN.x - 6.5 + LX[i], lanY(i), false); };
  const LON = [0, 1, 2].map(i => () => lantern1(LAN.x - 6.5 + LX[i], lanY(i), true));
  function lanterns(x, y, sk) {              // they go out one by one from p 0.85 to 0.95 (the lit sprite fades over the unlit one)
    LAN.x = x; LAN.y = y; const L = x - 6.5, warm = mx(P.moon, '#ffb46a', 0.55);
    rimSpr(sk, 'lanOff', L - 1.4, y - 10.6, 16.4, 9.6, LOFF);
    for (let i = 0; i < 3; i++) { const a = 1 - sm(0.85 + i * 0.033, 0.85 + (i + 1) * 0.033, EX.p); if (!(a > 0.01)) continue; const lx = L + LX[i], ly = lanY(i), a0 = X.globalAlpha;
      glowAt(lx, ly + 3.1, 4.6, warm, 0.45 * a); X.globalAlpha = a0 * a; rimSpr(sk, 'lanOn' + i, lx - 2.3, ly - 0.6, 4.6, 7.4, LON[i]); X.globalAlpha = a0; } }
  // the sleepy moon: a proper nightcap on the top horn, the tip flopping over the lit edge; the eyes open once at the start and close by p 0.3
  const MCAP = {x: 0, y: 0, r: 9};
  const MCAPF = () => { X.save(); X.translate(MCAP.x + MCAP.r * 0.4, MCAP.y - MCAP.r * 0.8); X.rotate(0.62); X.scale(-1, 1); nightcap(0, 0, -0.8, MCAP.r / 9 * 1.2, P.cap, P.capSh, P.pom); X.restore(); };
  function moonFace(x, y, r) {
    const e = 1 - sm(0.12, 0.3, EX.p);
    if (e > 0.05) { const a0 = X.globalAlpha; X.globalAlpha = a0 * e; circ(x + r * 0.66, y - r * 0.1, r * 0.2, P.moon, 0); circ(x + r * 0.66, y - r * 0.08, r * 0.12, P.out, 0); circ(x + r * 0.62, y - r * 0.14, r * 0.04, '#ffffff', 0); X.globalAlpha = a0; }
    MCAP.x = x; MCAP.y = y; MCAP.r = r; const T = X.getTransform();
    if (!B.cache || T.b || T.c || !(T.a > 0)) return MCAPF();
    const ox = x - r * 0.75, oy = y - r * 2.1;                    // the cap's sprite box, carried with the moon (drawn relative to it, so one sprite serves every spot)
    const c = B.cache('mcap|' + pid(P) + '|' + r, r * 2.2, r * 1.8, g => { const X0 = X; X = g; g.translate(-ox, -oy); try { MCAPF(); } finally { X = X0; } }, T.a);
    X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.drawImage(c, Math.round(T.e + ox * T.a), Math.round(T.f + oy * T.d)); X.restore(); }
  function aurora(y0) {                      // a faint violet-teal ribbon over the hills, p 0.40-0.80; drifts 1 unit every 2 s
    const a = 0.3 * sm(0.4, 0.5, EX.p) * (1 - sm(0.7, 0.8, EX.p)); if (!(a > 0.01)) return false; const dx = (NOW / 2000) % 130;
    const band = (col, w, k, off) => { X.beginPath(); for (let i = 0; i <= 26; i++) { const xx = i * 5, yy = y0 + off + 4 * Math.sin((xx + dx) / 19) + 2 * Math.sin((xx - dx) / 9); i ? X.lineTo(xx, yy) : X.moveTo(xx, yy); }
      X.strokeStyle = col; X.lineWidth = w; X.lineCap = 'round'; alpha(a * k, () => X.stroke()); };
    band('#8a6ad8', 16, 0.18, 0); band('#8a6ad8', 10, 0.25, 0); band('#5ac8b8', 7, 0.3, 4); band('#5ac8b8', 3.5, 0.4, 4); band('#b8a0f0', 1.4, 0.45, -1); return true; }
  const MET = [0.6, 0.68, 0.76], MXY = [[30, 30, 70, 52], [100, 22, 58, 46], [20, 48, 64, 64]];
  function meteors() {                       // one at a time; each crosses in 3 s with a 6-unit tail; nothing to tap
    for (let i = 0; i < 3; i++) { if (EX.p < MET[i]) continue; if (!EX.mt[i]) { if (EX.p > MET[i] + 0.04) { EX.mt[i] = -1; continue; } EX.mt[i] = NOW; } if (EX.mt[i] < 0) continue; const k = (NOW - EX.mt[i]) / 3000; if (k >= 1 || k < 0) continue;
      const q = MXY[i], hx = q[0] + (q[2] - q[0]) * k, hy = q[1] + (q[3] - q[1]) * k, ln = Math.hypot(q[2] - q[0], q[3] - q[1]), ux = (q[2] - q[0]) / ln, uy = (q[3] - q[1]) / ln;
      const f = Math.min(1, k * 5, (1 - k) * 4); for (let j = 0; j < 3; j++) alpha(f * (0.6 - j * 0.18), () => line([[hx - ux * j * 2, hy - uy * j * 2], [hx - ux * (j + 1) * 2, hy - uy * (j + 1) * 2]], P.moon, 0.7 - j * 0.15));
      alpha(f, () => circ(hx, hy, 0.6, P.moon, 0)); return; } }
  const goldPal = q => { let g = GOLDP && GOLDP.get(q); if (!g) { g = Object.assign({}, q, {wool: q.goldN, woolHi: q.goldNHi, woolSh: mx(q.goldN, q.out, 0.3)}); if (GOLDP) GOLDP.set(q, g); } return g; };

  // ---------- scene: a soft gradient sky, sun or moon, round hills, the field ----------
  let SINK = false; const MOON0 = {x: G.moon.x, y: G.moon.y, a: 1}, SUNP = {x: 0, y: 0}, PMOON = {x: 0, y: 0, a: 1}, NOSKY = {zen: '', mid: '', hor: '', rimA: 0};
  const sunAt = () => { SUNP.x = TS.sun.x; SUNP.y = TS.sun.y; return SUNP; };   // the title and pick sun, one reused object
  function hillY(field, i) { return field === 'hilltop' ? 16 + 10 * Math.sin(i / 21 + 0.4) + 3 * Math.sin(i / 7) : 6 + 4 * Math.sin(i / 17 + 1) + 2 * Math.sin(i / 6); }
  function scene(field, withMoon, o) {
    o = o || {}; const g = G.ground, sk = o.sky || (NOSKY.zen = P.sky, NOSKY.mid = NOSKY.hor = P.skyLo, NOSKY);
    const sh = CALM > 0.1 ? MO.bandAmp * CALM * Math.sin(NOW / MO.band) / g : 0;   // Kai: the gradient breathes a little
    const so = Math.round(Math.max(0.05, Math.min(0.9, 0.45 + sh)) * 500) / 500;   // the breathing stop, to 1/500 so its gradients can be reused
    const pond = field === 'pond', wc = pond && B.mix ? B.mix(P.water, sk.mid, 0.35 * (1 - sm(TS.duskEnd || 0.55, 0.8, o.p || 0))) : P.water;   // the pond holds the sky's tint
    const fk = ['ar:front', field, g, P.hill, P.ground, P.groundLo, P.out, P.grass, P.water, P.waterHi, P.moon, pond ? wc : '', o.sun ? o.sun.x : ''].join('|'), fy = Math.max(0, g - 44);
    const back = () => {
    sky(X, 's' + sk.zen + sk.mid + sk.hor + so + '|' + g, 0, g + 1, [[0, sk.zen], [so * g / (g + 1), sk.mid], [g / (g + 1), sk.hor], [1, sk.hor]], c => { const q = c.createLinearGradient(0, 0, 0, g); q.addColorStop(0, sk.zen); q.addColorStop(so, sk.mid); q.addColorStop(1, sk.hor); return q; });
    if (sk.rimA > 0.05) alpha(Math.min(1, sk.rimA) * 0.55, () => sky(X, 'r' + sk.rim + '|' + g, g - 26, 26, [[0, 'rgba(0,0,0,0)'], [1, sk.rim]], c => { const q = c.createLinearGradient(0, 0, 0, 26); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, sk.rim); return q; }));
    };
    // Theo (frame rate): sky + rim + front are one opaque cached layer (a 1:1 blit); the sun and moon go over it, then the front again over
    // their boxes, so they still sit behind the hills
    const T = X.getTransform(), X0 = X, ff = () => front(field, g, pond, wc, o), al = B.cache && !T.b && !T.c && T.a > 0;
    const bc = al && B.cache(['ar:base', sk.zen, sk.mid, sk.hor, so, sk.rimA > 0.05 ? sk.rim + sk.rimA : '', fk].join('|'), B.W, B.H, q => { X = q; try { back(); lay(fk, ff, fy); } finally { X = X0; } }, 0, true);
    const bw = bc && Math.abs(T.a * B.W - bc.width) < 0.6 && Math.abs(T.d * B.H - bc.height) < 0.6, boxes = [];
    if (bw) { X.save(); X.setTransform(1, 0, 0, 1, Math.round(T.e), Math.round(T.f)); X.drawImage(bc, 0, 0); X.restore(); } else back();
    if (o.sun) { const sy = o.sun.y + (SINK ? Math.min(MO.sunMax, (NOW - T0) / MO.sunSink) : 0), r = ((TS.sun && TS.sun.r) || 8) + 13; sun(o.sun.x, sy); boxes.push(o.sun.x - r, sy - r, o.sun.x + r, sy + r); }   // behind the hills; on title and pick it sinks slowly
    if (withMoon) { const m = o.moon || MOON0;
      if (m.a > 0) { const hp = CALM > 0.2 ? 0.5 + 0.5 * Math.sin(NOW / MO.sunGlow * Math.PI) : 0;
        alpha(Math.min(1, m.a), () => { glowAt(m.x, m.y, G.moon.r + 7 + hp, P.halo, 0.6); moonShape(m.x, m.y, G.moon.r, 0.32, P.moon, null, P.moonSh, LW, true); if (o.ex && EX.on.moonface) moonFace(m.x, m.y, G.moon.r); }); const r = G.moon.r + 10; boxes.push(m.x - r, m.y - r, m.x + r, m.y + r); } }
    if (o.ex && EX.on.aurora && aurora(fy - 14)) boxes.push(0, fy - 30, B.W, fy + 4);   // v2.3: behind the hills
    if (!bw) lay(fk, ff, fy);
    else if (boxes.length) { const fc = B.cache(fk, B.W, B.H - fy, q => { X = q; q.translate(0, -fy); try { ff(); } finally { X = X0; } }), oy = Math.round(T.f + fy * T.d);
      X.save(); X.setTransform(1, 0, 0, 1, Math.round(T.e), 0);
      for (let i = 0; i < boxes.length; i += 4) { const y0 = Math.max(fy, boxes[i + 1]), y1 = Math.min(B.H, boxes[i + 3]), x0 = Math.max(0, boxes[i]), x1 = Math.min(B.W, boxes[i + 2]); if (y1 <= y0 || x1 <= x0) continue;
        const sx = Math.max(0, Math.floor(x0 * T.a)), sy = Math.max(0, Math.floor((y0 - fy) * T.d)), sw = Math.min(fc.width - sx, Math.ceil((x1 - x0) * T.a) + 2), sh = Math.min(fc.height - sy, Math.ceil((y1 - y0) * T.d) + 2);
        if (sw > 0 && sh > 0) X.drawImage(fc, sx, sy, sw, sh, sx, oy + sy, sw, sh); }
      X.restore(); }
  }
  // Theo: a full-width vertical gradient band (drawn into the cached base layer, so once per key)
  function sky(x, k, y0, h, stops, make) { x.save(); x.translate(0, y0); x.fillStyle = make(x); x.fillRect(0, 0, B.W, h); x.restore(); }
  function lay(k, draw, y0) { y0 = y0 || 0; const X0 = X, h = B.H - y0, c = B.cache && B.cache(k, B.W, h, q => { X = q; q.translate(0, -y0); try { draw(); } finally { X = X0; } });   // a cached layer, a 1:1 blit
    if (!c) return draw(); const t = X.getTransform();
    if (!t.b && !t.c && Math.abs(t.a * B.W - c.width) < 0.6 && Math.abs(t.d * h - c.height) < 0.6) { X.save(); X.setTransform(1, 0, 0, 1, Math.round(t.e), Math.round(t.f + y0 * t.d)); X.drawImage(c, 0, 0); X.restore(); }
    else X.drawImage(c, 0, y0, B.W, h); }
  function front(field, g, pond, wc, o) {
    X.beginPath(); X.moveTo(0, g + 1); for (let i = 0; i <= B.W; i += 1.5) X.lineTo(i, g - hillY(field, i)); X.lineTo(B.W, g + 1); X.closePath(); X.fillStyle = P.hill; X.fill();   // far hills
    if (field === 'hilltop') { const tx = 34, ty = g - hillY(field, tx); rr(tx - 0.6, ty - 5, 1.2, 5, 0.5, P.hill, 0); cloud([[tx, ty - 8, 3.6], [tx - 2.4, ty - 6.4, 2.4], [tx + 2.4, ty - 6.4, 2.4]], P.hill, 0); }
    const gg = grad(X, 'd' + P.ground + P.groundLo + P.out + '|' + g, c => { const q = c.createLinearGradient(0, g, 0, B.H); q.addColorStop(0, P.ground); q.addColorStop(0.35, P.groundLo); q.addColorStop(1, mx(P.groundLo, P.out, 0.2)); return q; });
    X.beginPath(); X.moveTo(0, g + 1.5); X.quadraticCurveTo(B.W / 2, g - 2.5, B.W, g + 1.5); X.lineTo(B.W, B.H); X.lineTo(0, B.H); X.closePath(); X.fillStyle = gg; X.fill();
    alpha(0.5, () => { X.beginPath(); X.moveTo(0, g + 1.5); X.quadraticCurveTo(B.W / 2, g - 2.5, B.W, g + 1.5); X.strokeStyle = P.grass; X.lineWidth = 0.7; X.stroke(); });
    if (pond) {
      ell(65, g + 51, 50, 13, 0, wc, 0.6); alpha(0.5, () => ell(65, g + 47, 42, 7, 0, P.waterHi, 0));
      for (let k = 0; k < 7; k++) { const rx = 18 + hash(k, 21) * 92, ry = g + 38 + (k & 1); line([[rx, ry], [rx + 0.4, ry - 4]], P.grass, 0.6); ell(rx + 0.4, ry - 4.6, 0.5, 1, 0, mx(P.grass, P.out, 0.4), 0); }   // reeds
      if (o.sun) for (let k = 0; k < 3; k++) alpha(0.7 - k * 0.2, () => rr(o.sun.x - 3 + (k & 1) * 2, g + 44 + k * 3, 5 - k, 0.8, 0.4, SUNC.rim, 0));   // sun streaks
      for (let k = 0; k < 4; k++) alpha(0.7, () => rr(96 + (k % 2), g + 45 + k * 3, 3.5 - (k & 1), 0.7, 0.35, P.moon, 0));   // moon glint
    }
    X.strokeStyle = P.grass; X.lineWidth = 0.55;
    for (let k = 0; k < 26; k++) {           // grass tufts: little curls
      const tx = hash(k, 3) * 124 + 2, ty = g + 4 + hash(k, 7) * 70;
      if (pond && ty > g + 34 && ty < g + 67 && tx > 14 && tx < 116) continue;
      X.beginPath(); X.moveTo(tx - 1.2, ty); X.quadraticCurveTo(tx - 1, ty - 1.4, tx - 1.6, ty - 2); X.moveTo(tx, ty); X.quadraticCurveTo(tx, ty - 1.8, tx + 0.4, ty - 2.4); X.moveTo(tx + 1.2, ty); X.quadraticCurveTo(tx + 1.2, ty - 1.2, tx + 1.8, ty - 1.7); X.stroke();
    }
  }
  const SUNC = {core: '#ffd873', rim: '#ffb38a', hi: '#fff1c4', glow: '#ffb04a'};
  function sun(x, y) {                       // a big warm glow and a round butter sun with a peach rim and a shine
    const r = (TS.sun && TS.sun.r) || 8, gr = CALM > 0.2 ? 1 + Math.sin(NOW / MO.sunGlow * Math.PI) : 0;   // Kai: the glow swells and settles
    glowAt(x, y, r + 10 + gr, SUNC.glow, 0.7); circ(x, y, r, SUNC.core, 0.8, SUNC.rim); shine(x - r * 0.35, y - r * 0.45, r * 0.25, r * 0.13, -0.6, 0.6);
  }
  function star(x, y, i, a) {               // still stars; every 4th a small sparkle, the rest soft dots
    if (!(a > 0)) return; alpha(Math.min(1, a), () => { if (i % 4 === 0) { glowAt(x, y, 2.4, P.star, 0.35); sparkle(x, y, 1.6, P.star); } else circ(x, y, 0.55, P.star, 0); });
  }

  // ---------- constellations (8.2.1): night.js places the stars (N.CONST, N.SLOTS); art adds soft dotted lines between them ----------
  // CONST_LINES[id] = [[i, j]] indexes into that constellation's stars in the order given
  const CONST_LINES = A.CONST_LINES = {
    sheep: [[0, 1], [1, 2], [2, 3], [1, 4], [2, 5]],            // back to head, two legs
    nightcap: [[0, 1], [1, 2], [0, 3], [2, 3], [3, 4]],         // brim, cone, tip to pom
    crook: [[0, 1], [1, 2], [2, 3], [3, 4]],
    moonCap: [[4, 0], [0, 1], [1, 2], [2, 3]],
    fence: [[0, 1], [2, 3], [4, 5], [1, 3], [3, 5]],            // three posts, one rail
    pillow: [[0, 1], [1, 2], [2, 3], [3, 0]],
    lamb: [[0, 1], [1, 2], [2, 3], [1, 4]],                     // back, head, one leg
    bell: [[0, 1], [0, 2], [1, 3], [2, 4], [3, 4]],             // dome and rim; the clapper hangs free
    hay: [[0, 1], [1, 2], [2, 3], [3, 0], [2, 4]],              // low wide stack, flat top, a pitchfork handle
    star: [[0, 2], [2, 4], [4, 1], [1, 3], [3, 0]],             // five-point star drawn as one stroke
    slipper: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]],
    candle: [[1, 2], [2, 3], [3, 4], [4, 1]]                    // the wax; the flame floats above
  };
  function constLines(pts, lines, a) {
    if (!(a > 0)) return; lines = lines || pts.slice(1).map((q, i) => [i, i + 1]);
    alpha(Math.min(1, a) * 0.5, () => { X.setLineDash([0.9, 1.3]); X.strokeStyle = P.star; X.lineWidth = 0.4; X.beginPath();
      lines.forEach(([i, j]) => { const p = pts[i], q = pts[j]; if (p && q) { X.moveTo(p.x, p.y); X.lineTo(q.x, q.y); } }); X.stroke(); X.setLineDash([]); });
  }
  function skyExtras(list) {                 // stars with c: lines per constellation, then the stars themselves
    const by = {}; list.forEach(s => { if (s.c && s.c !== 'plain') (by[s.c] = by[s.c] || []).push(s); });
    Object.keys(by).forEach(c => constLines(by[c], CONST_LINES[c], by[c][0].a));
    list.forEach(s => star(s.x, s.y, s.k == null ? 1 : s.k, s.a));
  }
  // pick drill-down: a quiet night of the chosen field, the 12 stars faint, the found constellations [{x, y, c}] with their lines
  A.drawSky = function (ctx, stars, a) {
    begin(ctx); ctx.globalAlpha = 1;
    const f = (B.save ? B.save.get().sel.field : 0) || 'meadow';
    const d = 0.62; P = A.palAt(d, f);        // the starry night: colourful, readable, the jar's constellations bright
    scene(f, true, {sky: A.skyAt(d, f), p: d}); G.stars.forEach((s, i) => star(s[0], s[1], i, 0.45));
    a = a == null ? 0.8 : a; skyExtras((stars || []).map((s, i) => Object.assign({}, s, {a: s.a == null ? a : s.a, k: s.k == null ? 12 + i : s.k})));
  };

  // ---------- dream star (8.2.1): a plump moon-pale star (golden ones butter); it shrinks as it glides into the jar ----------
  function dream(d) {
    if (!(d.a > 0)) return; const a = Math.min(1, d.a), g = Math.max(0, Math.min(1, d.glide || 0)), r = 2.1 * (1 - 0.65 * g);
    const c = d.gold ? P.goldN : P.moon;
    alpha(a, () => { if (g < 0.6) glowAt(d.x, d.y, r * 2.6, d.gold ? P.goldNHi : P.halo, 0.5 * (1 - g)); star5(d.x, d.y, r, c, 0.4, 0.52); if (g < 0.4) shine(d.x - r * 0.25, d.y - r * 0.3, r * 0.2, r * 0.12, -0.5, 0.6); });
  }

  // ---------- jar (8.2.1): a round glass jar with a peach lid, little stars filling it from the bottom, golden ones first ----------
  // x, yb: bottom-left and ground line; w >= 8, h >= 10; fill and gold: shares of jar.cap (gold <= fill)
  function jar(x, yb, w, h, fill, gold, p) {
    const y = yb - h, c1 = v => Math.max(0, Math.min(1, v || 0)), lidH = Math.max(2, h * 0.2), gy = y + lidH;
    alpha(0.85, () => rr(x, gy, w, yb - gy, Math.min(3, w * 0.3), P.jar, 0));
    const cols = Math.max(2, Math.floor((w - 1.6) / 2.4)), rows = Math.max(2, Math.floor((yb - gy - 1.4) / 2.4)), tot = cols * rows;
    const nf = Math.round(c1(fill) * tot), ng = Math.min(nf, Math.round(c1(gold) * tot)), sw = (w - 1.6) / cols;
    for (let k = 0; k < nf; k++) { const i = k % cols, r = Math.floor(k / cols), sx = x + 0.8 + sw * (i + 0.5) + (r & 1 ? 0.3 : -0.3), sy = yb - 1.6 - r * 2.3;
      const pr = MO.jarTw * 12 * (2 - CALM), ph = per((NOW || Date.now()) + hash(i * 31 + r, 5) * pr, pr) / pr, on = ph < 0.16 && hash(i * 31 + r, 9) < 0.5 + 0.4 * CALM;
      const tw = on ? Math.sin(ph / 0.16 * Math.PI) : 0;   // Kai: each star swells and brightens in a soft pulse now and then
      star5(sx, sy, 1.05 + 0.3 * tw, k < ng ? (tw > 0.5 ? P.goldNHi : P.goldN) : tw > 0.5 ? P.jarHi : P.star, 0.25, 0.5 + 0.35 * tw); }
    rr(x, gy, w, yb - gy, Math.min(3, w * 0.3), null, 0.55, P.outK || P.out);
    alpha(0.6, () => rr(x + 1, gy + 1.2, Math.max(0.6, w * 0.12), Math.max(1, (yb - gy) * 0.55), 0.4, P.jarHi, 0));
    rr(x - 0.6, y, w + 1.2, lidH, lidH / 2, P.jarLid, 0.55, P.outK || P.out); alpha(0.5, () => rr(x + 0.6, y + 0.4, w * 0.5, lidH * 0.3, 0.3, '#ffffff', 0));
  }

  // ---------- text: a rounded heavy font (smooth); k = size step (k 1 about 5 units tall), y = the top of the letters ----------
  const FONT = '"Fredoka", ui-rounded, "SF Pro Rounded", "Nunito", "Varela Round", "Arial Rounded MT Bold", system-ui, sans-serif';
  const fontOf = k => '800 ' + (6.6 * (k || 1)).toFixed(2) + 'px ' + FONT;
  let MC = null; const mctx = () => { if (!MC && typeof document !== 'undefined') MC = document.createElement('canvas').getContext('2d'); return MC; };
  A.textW = (s, k) => { const m = mctx(); s = String(s); if (!m) return s.length * 4 * (k || 1); m.font = fontOf(k); return m.measureText(s).width; };
  A.text = function (ctx, s, x, y, o) {
    o = o || {}; s = String(s); const k = o.k || 1; const a0 = o.a == null ? 1 : Math.min(1, o.a); ctx.save(); ctx.lineJoin = 'round';
    if (s === 'Zz' || s === 'zz') {           // the sleepy Zz: a big Z and a small z raised beside it (Kai: the small z floats up and back)
      const n = o.now || NOW || Date.now(), zu = CALM > 0.3 ? 0.6 * k * Math.sin(per(n, 1600) / 1600 * TAU) : 0, w = 10 * k, x0 = o.align === 'left' ? x : x - w / 2;
      ctx.globalAlpha = a0; ctx.font = '900 ' + (8 * k) + 'px ' + FONT; ctx.textBaseline = 'top'; ctx.textAlign = 'left';
      const zs = [['Z', x0, y - k * 0.8, 1], ['z', x0 + 6 * k, y - 1.6 * k - zu, 0.7]];
      zs.forEach(([c, zx, zy, sc]) => { ctx.font = '900 ' + (8 * k * sc) + 'px ' + FONT; if (o.out) { ctx.strokeStyle = o.out; ctx.lineWidth = 1.1 * k; ctx.strokeText(c, zx, zy); } ctx.fillStyle = o.col || P.digit; ctx.fillText(c, zx, zy); });
      ctx.restore(); return; }
    ctx.font = fontOf(k); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    const w = ctx.measureText(s).width, x0 = o.align === 'left' ? x : x - w / 2, yb = y + 5 * k;
    if (o.out && !o.inner) { ctx.globalAlpha = a0 * (o.outA == null ? 1 : o.outA); ctx.strokeStyle = o.out; ctx.lineWidth = 1.3 * k; ctx.strokeText(s, x0, yb); }
    ctx.globalAlpha = a0; ctx.fillStyle = o.col || P.digit; ctx.fillText(s, x0, yb); ctx.restore();
  };

  // ---------- stardust ripple: a ring of soft dust dots with a faint centre ----------
  function ripple(r, col) {
    if (!(r.a > 0)) return; const n = Math.max(6, Math.round(r.r * 1.4)), a = Math.min(1, r.a); col = col || P.dust;
    alpha(a, () => { for (let i = 0; i < n; i++) { const t = (i + hash(i, 11) * 0.6) / n * TAU, rr_ = r.r + (hash(i, 5) - 0.5) * 1.5; circ(r.x + Math.cos(t) * rr_, r.y + Math.sin(t) * rr_, 0.5, col, 0); }
      alpha(0.5, () => circ(r.x, r.y, 0.6, col, 0)); });
  }
  A.ICON_A = {on: 0.9, off: 0.35};            // toggle icons: alpha when on / off
  A.CREAM = '#fff4e0';                       // the cream of numbers and labels on the sunset

  // ---------- flock (9.5): sleeping curled sheep on the ground, one per night, caps plain / striped / gold / star ----------
  // 12 bottom spots, filled in this order; clear of the Zz button (30-100, 157-179) and the barn / jar corner frames (3-33 and 97-127, 199-229)
  const FLOCK = A.FLOCK = [[50, 212], [80, 212], [65, 226], [42, 240], [88, 240], [14, 250], [116, 250], [65, 252], [36, 264], [94, 264],
    [12, 266], [118, 266]];
  const CAPV = {plain: null, striped: 1, gold: 1, star: 1}, CAPK = {star: {star: true}, striped: {stripe: true}};
  const GOLDK = typeof WeakMap !== 'undefined' ? new WeakMap() : null;   // the gold cap colours, made once per palette
  const goldCap = q => { let k = GOLDK && GOLDK.get(q); if (!k) { k = {col: q.goldN, sh: q.goldNHi, pom: q.goldPom}; if (GOLDK) GOLDK.set(q, k); } return k; };
  A.flock = function (ctx, list, where, now) {   // Kai: each sleeper breathes (a soft rise, staggered) and now and then flicks its cap tip
    begin(ctx); list = list || []; const n = now || NOW || Date.now(), cm = where === 'night' ? CALM : 1;
    for (let i = 0; i < Math.min(12, list.length); i++) { const o = list[i], f = FLOCK[i], cap = CAPV[o.cap] ? o.cap : 'plain';
      const br = cm > 0.3 ? 0.5 + 0.5 * Math.sin((n + i * 530) / 2800 * TAU) : 0, fl = cm > 0.3 && per(n + i * 2311, 7000) < 300 ? -1.2 : 0;
      ctx.globalAlpha = 1;
      const K = cap === 'gold' ? goldCap(P) : cap === 'star' ? CAPK.star : cap === 'striped' ? CAPK.striped : NOO;
      curled(f[0], f[1] - br * 0.8, fl, true, K);
    } ctx.globalAlpha = 1;
  };

  // ---------- icons (the pixel-era names; drawn with the cozy icons when js/icons.js is loaded) ----------
  const PH = {moon10: 0.45, moon20: 0, moon30: -0.5, moon45: -1}, LIT = {moon10: 0.25, moon20: 0.5, moon30: 0.75, moon45: 1};
  const UI2I = n => B.ui2 && B.ui2.icons && B.ui2.icons[n];
  const MAP = {comfort: ['gear'], dim: ['lamp', {on: false}], night: ['alwaysNight'], breath: ['breathSheep'], vol0: ['volume', {n: 1}], vol1: ['volume', {n: 2}], vol2: ['volume', {n: 3}],
    mute: ['mute'], sound: ['speaker', {n: 2}], moon10: ['moon10'], moon20: ['moon20'], moon30: ['moon30'], moon45: ['moon45']};
  A.icon = function (name, ctx, x, y, a) {
    begin(ctx); const a0 = a == null ? 1 : a; ctx.save(); ctx.globalAlpha = name === 'cal' ? 1 : a0;
    const m = MAP[name], g = m && UI2I(m[0]);
    if (g) { ctx.translate(x, y); g(ctx, /^moon/.test(name) ? 17 : 14, m[1] || 'on'); }
    else if (LIT[name] != null) { moonShape(x, y, 7, LIT[name], P.moon, P.moonDk, P.moonSh, LW, true); if (name === 'moon45') nightcap(x - 0.5, y - 5.5, 0, 0.9); }
    else if (name === 'halo') glowAt(x, y, 13, P.halo, 0.9);
    else if (name === 'cal') {                // a = filled (true/false); 6th arg i 0..6 = phase, crescent to full
      const i = arguments[5] == null ? 6 : arguments[5];
      if (a) moonShape(x, y, 3.3, 0.25 + 0.75 * i / 6, P.moon, P.moonDk, null, 0.45, false);
      else alpha(0.85, () => { X.setLineDash([0.9, 1]); circ(x, y, 3, null, 0.5, P.moonSh); X.setLineDash([]); });
    }
    else if (name === 'jar') { const sv = B.save ? B.save.get() : {}, cap = (T.play && T.play.jar.cap) || 24; jar(x - 7, y + 7, 14, 14, (sv.jar || 0) / cap, Math.min(sv.jar || 0, sv.jarGold || 0) / cap, 0); }
    else { const I = A.ink(); circ(x, y, 5, null, 0.8, I); }   // unknown: a plain ring
    ctx.restore(); ctx.globalAlpha = 1;
  };

  // pick.js hook: the pick-size jar centred on x, y; fill and gold shares of jar.cap; a alpha
  A.jar = function (ctx, x, y, fill, gold, a) {
    begin(ctx); ctx.save(); ctx.globalAlpha = a == null ? 1 : Math.min(1, a); jar(x - 7, y + 7, 14, 14, fill, gold, 0); ctx.restore();
  };

  // ---------- full view ----------
  let LSTAGE = '', LDRAW = 0, TT0 = 0; const PFO = {a: 1, ring: 0, held: false, p: 0, field: ''}, SO = {sit: 0, capDrop: 1}, SH = {x: 0, y: 0, fr: 0, cu: 0, wob: 0, gp: null, wk: 0, sx: 1, sy: 1, rot: 0};
  const FV = {id: '', fill: 0, gold: 0, p: 0, J: null}, HOPH = [9, 6, 3], MPU = [0.65, 0.85, 1, 0.85];
  function fenceNow() { A.fence(X, FV.id, G.fenceX, G.ground, P); }
  function jarNow() { const J = FV.J; jar(J.x, J.y, J.w, J.h, FV.fill, FV.gold, FV.p); }
  const SMO = {x: 0, y: 0, t: 0, ph: ''}; let LAND = -1e9;
  // ---------- Kai, Sleep v2: the night sheep from night.js's values (docs/sleep-v2.md 5.4), smooth at any frame rate ----------
  // view.sheep {x, y (the ground line), lift (units above it), cloud (alpha 0..1), graze (optional 0..1)}. From those and wall time:
  //   tuck  legs fold as it leaves the ground (lift 2 -> 8), the cap tip trails back and a ribbon streams from it
  //   tilt  a slow drift sway while it floats (+-0.04 rad, 5.2 s), nose a touch up
  //   land  the moment lift reaches 0: one soft squash about the feet (0.65 s, no rebound)
  //   walk  the legs swing with the distance walked (one stride per 4.2 units), easing out as it slows to a stop
  //   graze standing still for 0.8 s: the head dips to the grass every 3 s (0.6 s down, 0.7 s nibble, 0.7 s up)
  const FSN = () => ({x: 0, y: 0, sx: 1, sy: 1, tk: 0, trail: 0, px: 0, pt: 0, v: 0, still: 0, lift: 0, land: -1e9}), FSM = {};   // per sheep id (view.sheep and view.next)
  let FS = FSN();
  const sss = u => (u = u < 0 ? 0 : u > 1 ? 1 : u, u * u * u * (u * (u * 6 - 15) + 10));
  function grazeAt(u) { const a = 600, b = 1300, c = 2000; return u < a ? sss(u / a) : u < b ? 1 - 0.12 * Math.sin((u - a) / (b - a) * Math.PI * 2) * Math.sin((u - a) / (b - a) * Math.PI) : u < c ? 1 - sss((u - b) / (c - b)) : 0; }
  function floatSheep(s, x, y) {
    const fk = s.id == null ? 'x' : s.id; FS = FSM[fk] || (FSM[fk] = FSN()); const ks = Object.keys(FSM); if (ks.length > 6) delete FSM[ks[0]];
    const L = Math.max(0, s.lift || 0), dt = NOW - FS.pt, ok = FS.pt && dt > 0 && dt < 400;
    if (ok) { const v = Math.abs(x - FS.px) / dt; FS.v += (v - FS.v) * (1 - Math.exp(-dt / 160)); } else FS.v = 0;   // walking speed, eased (units / ms)
    if (!ok || L > 0.05 || FS.v > 0.0015) FS.still = NOW;
    if (ok && FS.lift > 0.3 && L <= 0.05) FS.land = NOW;   // touch-down
    FS.px = x; FS.pt = NOW; FS.lift = L;
    const tk = sss((L - 2) / 6), sway = Math.sin(NOW / 5200 * TAU);
    FS.tk = tk; FS.trail = -1.8 * tk + 0.5 * tk * Math.sin(NOW / 1500 * TAU);
    SH.rot = tk * (-0.03 + 0.04 * sway);
    SO.tuck = tk; SO.swing = L > 0.05 ? 0 : Math.sin(x / 4.2 * Math.PI) * Math.min(1, FS.v / 0.006);
    const st = NOW - FS.still; SO.graze = s.graze != null ? s.graze : st > 800 ? grazeAt(per(st - 800, 3000)) : 0;
    const u = (NOW - FS.land) / 650; let q = 0; if (u >= 0 && u < 1) q = u < 0.18 ? sss(u / 0.18) : 1 - sss((u - 0.18) / 0.82);
    q *= 0.4 + 0.6 * CALM; FS.sy = 1 - 0.075 * q + 0.025 * tk; FS.sx = 1 + 0.055 * q - 0.012 * tk;   // a soft squash on landing; a hint of stretch aloft
    FS.x = x; FS.y = y - L; return FS;
  }
  // a small soft cloud (16 x 5) under the floating sheep: moonlit lilac at night, cream at dusk; its puffs breathe a little
  const CLP = [[-4.6, 0.6, 2.4], [-1.4, -0.6, 2.9], [2.2, -0.2, 2.6], [5, 0.8, 1.9], [0.4, 1.2, 2.3]], CLQ = [[0, 0, 1], [0, 0, 1], [0, 0, 1], [0, 0, 1], [0, 0, 1]];
  A.cloudlet = function (ctx, x, y, a, p) {
    if (!(a > 0.003)) return; begin(ctx); const n = NOW || Date.now(), c = mx('#fff1d8', '#d8cfee', Math.max(0, Math.min(1, ((p || 0) - 0.1) / 0.45)));
    for (let i = 0; i < 5; i++) { const q = CLP[i]; CLQ[i][0] = x + q[0]; CLQ[i][1] = y + q[1] + 0.25 * Math.sin(n / 1900 * TAU + i * 1.3); CLQ[i][2] = q[2] * (1 + 0.05 * Math.sin(n / 2300 * TAU + i * 2.1)); }
    const a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * Math.min(1, a) * 0.55; ctx.beginPath(); for (let i = 0; i < 5; i++) { const q = CLQ[i]; ctx.moveTo(q[0] + q[2] + 0.5, q[1]); ctx.arc(q[0], q[1], q[2] + 0.5, 0, TAU); }
    ctx.fillStyle = c; ctx.fill();   // a soft halo first, then the body
    ctx.globalAlpha = a0 * Math.min(1, a); ctx.beginPath(); for (let i = 0; i < 5; i++) { const q = CLQ[i]; ctx.moveTo(q[0] + q[2], q[1]); ctx.arc(q[0], q[1], q[2], 0, TAU); } ctx.fill();
    ctx.globalAlpha = a0 * Math.min(1, a) * 0.35; ell(x + 0.4, y + 2, 7, 1.1, 0, mx(c, '#6a5a9a', 0.35), 0); ctx.globalAlpha = a0;
  };
  function sheepNow() { const q = SH.sx !== 1 || SH.sy !== 1 || SH.rot; if (q) { X.save(); X.translate(SH.x, SH.y); if (SH.rot) X.rotate(SH.rot); X.scale(SH.sx, SH.sy); X.translate(-SH.x, -SH.y); }
    A.sheep(X, SH.x, SH.y, SH.fr, SH.cu, SH.wob, SH.gp, SH.wk, SO); if (q) X.restore(); HK = -1; }
  // Theo (frame rate): the night sheep as a cached sprite per pose (rim light baked in, so no canvas blur per frame); position, bob and
  //   squash go on the blit. The pose key quantizes the hop to 1/32, curl to 1/16; the cap is baked in unless it swings or drops (then drawn live).
  function rimSpr(sk, k, x0, y0, w, h, fn) {   // fn drawn once per key (palette, rim) into a sprite at its place, then a 1:1 blit
    const T = X.getTransform(); if (!B.cache || T.b || T.c || !(T.a > 0)) return rimmed(sk, fn);
    const rim = sk && sk.rim && sk.rimA > 0.05 ? sk.rim + (Math.round(sk.rimA * 20) / 20) : '';
    const c = B.cache('ar:' + k + '|' + pid(P) + '|' + rim, w, h, g => { const X0 = X; X = g; g.translate(-x0, -y0); try { rimmed(rim ? sk : null, fn); } finally { X = X0; } }, T.a);
    X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.drawImage(c, Math.round(T.e + x0 * T.a), Math.round(T.f + y0 * T.d)); X.restore(); }
  const PIDS = new WeakMap(); let PID = 0; const pid = o => { if (!o) return '-'; let i = PIDS.get(o); if (!i) PIDS.set(o, i = ++PID); return i; };
  const SB = {w: 36, h: 46, ox: 16, oy: 38}, FX2 = {blink: false, wob: 0, dy: 0};
  function sheepSpr(sk) {
    const T = X.getTransform(); if (!B.cache || T.b || T.c || !(T.a > 0)) return rimmed(sk, sheepNow);
    if (SO.tuck > 0.004 || Math.abs(SO.swing) > 0.004 || SO.graze > 0.004) return rimmed(sk, sheepNow);   // Kai: v2's moving poses are drawn live (a sprite per pose would churn the cache)
    SO.tuck = 0; SO.swing = 0; SO.graze = 0; const cu = SH.cu || 0, fr = SH.fr | 0, f = sheepFx(NOW || Date.now(), cu, fr, SH.wk, SO), qn = (v, k) => Math.round((v || 0) * k) / k;
    const wl = (SH.wob || 0) + f.wob, cl = cu >= 0.75 || (Math.abs(wl) < 0.0625 && !(SO.capDrop < 1)), wob = cl ? qn(wl, 8) : 0, hk = HK >= 0 && !(cu > 0) ? qn(HK, 32) : -1, cq = qn(cu, 16), dy = f.dy, bl = f.blink;
    const cd = SO.capDrop == null ? 1 : SO.capDrop, rim = sk && sk.rim && sk.rimA > 0.05 ? sk.rim + (Math.round(sk.rimA * 20) / 20) : '';
    const key = ['ar:sh', fr, cq, wob, SH.wk ? 1 : 0, SO.sit | 0, cl ? (cd > 0 ? 1 : 0) : '', hk, bl ? 1 : 0, pid(SH.gp), pid(P), rim, CALM > 0.15 ? 1 : 0].join('|');
    const c = B.cache(key, SB.w, SB.h, g => { const X0 = X, H0 = HK; X = g; HK = hk; FX2.blink = bl; FX2.wob = 0; FX2.dy = 0; SO.fx = FX2; CAPAT.off = !cl; CAPAT.on = 0;
      try { rimmed(rim ? sk : null, () => A.sheep(g, SB.ox, SB.oy, fr, cq, wob, SH.gp, SH.wk, SO)); } finally { X = X0; HK = H0; SO.fx = null; CAPAT.off = false; }
      g.canvas._cap = CAPAT.on ? [CAPAT.x - SB.ox, CAPAT.y - SB.oy] : null; }, T.a);
    const x0 = SH.x - SB.ox, y0 = SH.y - dy - SB.oy, sq = SH.sx !== 1 || SH.sy !== 1 || SH.rot;   // squash or tilt: blit on sub-pixels
    if (sq) { X.save(); X.translate(SH.x, SH.y); if (SH.rot) X.rotate(SH.rot); X.scale(SH.sx, SH.sy); X.translate(-SH.x, -SH.y); X.drawImage(c, x0, y0, SB.w, SB.h); }
    else { X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.drawImage(c, Math.round(T.e + x0 * T.a), Math.round(T.f + y0 * T.d)); X.restore(); X.save(); }
    if (c._cap) rimmed(rim ? sk : null, () => capOn(SH.x + c._cap[0], SH.y - dy + c._cap[1], wl, cu > 0 ? 1 : cd));   // the cap, live: its swing stays smooth
    X.restore(); HK = -1; }
  // Kai: the title logo's entrance for ui/title.js: el = ms since the title opened -> {dy, sx, sy, a} (one reused object).
  //   It drops in from 28 above, bounces twice (squashing 1.14 x 0.86 on each landing), then sits still. Apply as translate(0, dy) and scale(sx, sy) about the logo's base.
  const LOGO = {dy: 0, sx: 1, sy: 1, a: 1};
  A.logoIn = function (el) {
    const k = Math.max(0, Math.min(1, (el || 0) / MO.logoMs)); LOGO.a = Math.min(1, k * 4); LOGO.sx = 1; LOGO.sy = 1;
    let y; if (k < 0.5) y = 1 - (k / 0.5) * (k / 0.5); else if (k < 0.8) { const q = (k - 0.65) / 0.15; y = 0.25 * (1 - q * q); } else { const q = (k - 0.9) / 0.1; y = 0.06 * (1 - q * q); }
    LOGO.dy = -Math.round(28 * Math.max(0, y));
    const land = (k >= 0.46 && k < 0.54) || (k >= 0.78 && k < 0.83); if (land) { LOGO.sx = 1.14; LOGO.sy = 0.86; } else if ((k >= 0.54 && k < 0.6) || (k >= 0.83 && k < 0.87)) { LOGO.sx = 0.94; LOGO.sy = 1.06; }
    return LOGO;
  };
  const ns = () => (B.night && B.night.state && B.night.state()) || {}, sv = () => (B.save ? B.save.get().sel : {}) || {};
  A.draw = function (ctx, v) {
    begin(ctx); ctx.globalAlpha = 1;
    const field = v.field || ns().field || sv().field || 'meadow', fence = v.fence || ns().fence || sv().fence || 'picket';
    const p = A.drift(v), sk = A.skyAt(p, field); P = A.palAt(p, field);   // p here is the drift: sunset 0 -> starry 0.55 -> deep 1
    clock(v.now); const ti = v.stage === 'title'; CALM = ti ? 1 : calmAt(p); SINK = ti;
    if (ti && (LSTAGE !== 'title' || Math.abs(NOW - LDRAW) > 1500 || NOW < TT0)) TT0 = NOW; LSTAGE = v.stage; LDRAW = NOW;   // Kai: the title entrance clock
    const sunO = v.sun || (v.stage === 'title' && p < 0.15 && TS.sun ? sunAt() : null);   // the title sits in the sunset
    const ex = !ti && v.stage !== 'black'; if (ex) exSet(v);
    scene(field, true, {sky: sk, sun: sunO, moon: v.moon, p, ex});
    const st = v.stars || [], sa = v.stage === 'title' ? 0.35 + 0.65 * sm(0.1, 0.45, p) : 1;   // the first stars only peek through a sunset
    st.forEach((s, i) => { if (!s.c) star(s.x, s.y, s.k == null ? i : s.k, s.a * sa); });   // k keeps each star's sparkle
    skyExtras(st.filter(s => s.c));            // constellations and plain extra stars (after index 11)
    if (ex && EX.on.meteors) meteors();
    const J = T.play && T.play.jar;
    if (v.stage !== 'title') {                 // the title sheep sleeps alone
      FV.id = fence; rimSpr(sk, 'fe|' + fence, G.fenceX - 12, G.ground - 20, 24, 23, fenceNow);   // Theo: cached with the rim baked in
      if (ex && EX.on.lanterns) lanterns(G.fenceX, G.ground, sk);
      if (J && v.jar) { FV.fill = v.jar.fill; FV.gold = v.jar.gold; FV.p = p; FV.J = J; rimSpr(sk, 'jr|' + v.jar.fill + '|' + v.jar.gold + '|' + Math.round(p * 40), J.x - 5, J.y - J.h - 7, J.w + 10, J.h + 10, jarNow); }
    }
    for (let si = 0; si < 2; si++) { const s = si ? v.sheep : v.next;   // Sleep v2: the one walking in (view.next) behind, then the hopping or leaving one
    if (s && (si || s.lift != null) && !(s.a != null && s.a <= 0.003)) { const q = P, gp = s.kind === 'gold' ? goldPal(q) : ex && EX.dye ? dyePal(q, EX.dye) : q, a0 = ctx.globalAlpha;
      if (s.a != null && s.a < 1) ctx.globalAlpha = a0 * s.a;   // Build 24: the landed sheep fades as it trots off, the next fades in as it walks up
      SO.sit = s.sit; SO.capDrop = s.capDrop; let sx = s.x, sy = s.y, fr = s.frame, cu = s.curl, wk = s.walk;
      if (ti) { const u = NOW - TT0;             // the title sheep hops in from the left: three hops, a landing squat, then it curls up
        if (u < MO.hopIn) { const k = u / MO.hopIn, hop = Math.min(2, Math.floor(k * 3)), hk = k * 3 - hop, hh = HOPH[hop];
          sx = s.x - 54 * (1 - k); sy = s.y - hh * 4 * hk * (1 - hk); fr = hk < 0.15 ? 1 : hk > 0.85 ? 3 : 2; cu = 0; wk = 0; SO.capDrop = 1; }
        else if (u < MO.hopIn + 450) { const k = (u - MO.hopIn) / 450; fr = 0; cu = k < 0.2 ? 0 : Math.min(cu == null ? 1 : cu, (k - 0.2) / 0.8); } }
      HK = -1; SH.rot = 0; SO.tuck = 0; SO.swing = 0; SO.graze = 0; RIB = 0; let fl = null;
      if (!ti && s.lift != null) fl = floatSheep(s, sx, sy);   // Sleep v2: lift, cloud, landing, grazing and walking from the values
      if (fl) { sx = fl.x; sy = fl.y; fr = 0; wk = 0; }
      else if (!ti) { const dt = NOW - SMO.t;           // Kai: night.js rounds x, y to whole units; ease toward them so the sheep glides at device resolution
        if (SMO.t && dt > 0 && dt < 250 && Math.abs(s.x - SMO.x) < 8 && Math.abs(s.y - SMO.y) < 12) { const a = 1 - Math.exp(-dt / 40); SMO.x += (s.x - SMO.x) * a; SMO.y += (s.y - SMO.y) * a; }
        else if (dt !== 0 || !SMO.t) { SMO.x = s.x; SMO.y = s.y; }
        SMO.t = NOW; sx = SMO.x; sy = SMO.y;
        if (s.phase === 'hop' && !(cu > 0)) { const hw = T.hopW || 14; HK = Math.max(0, Math.min(1, (sx - (G.fenceX - hw)) / (2 * hw))); }
        if (SMO.ph === 'hop' && s.phase !== 'hop') LAND = NOW; SMO.ph = s.phase; }
      else if (NOW - TT0 < MO.hopIn) { const k = (NOW - TT0) / MO.hopIn, hk = k * 3 - Math.min(2, Math.floor(k * 3)); HK = hk; if (hk > 0.97) LAND = NOW; }
      // squash and stretch about the feet: a squat to take off, a stretch in the air, a soft squash on landing that springs back
      let q2 = 0; if (HK >= 0) q2 = HK < 0.12 ? -0.09 * (1 - HK / 0.12) : HK > 0.9 ? -0.11 * (HK - 0.9) / 0.1 : 0.07 * Math.sin(Math.PI * (HK - 0.12) / 0.78);
      else { const u = NOW - LAND; if (u >= 0 && u < 300) { const k = u / 300; q2 = -0.11 * Math.cos(k * Math.PI * 1.5) * (1 - k); } }
      q2 *= 0.35 + 0.65 * CALM; SH.sy = 1 + q2; SH.sx = 1 - q2 * 0.8; if (fl) { SH.sx = fl.sx; SH.sy = fl.sy; }
      SH.x = sx; SH.y = sy; SH.fr = fr; SH.cu = cu; SH.wob = (s.wobble || 0) + (fl ? fl.trail : 0); SH.gp = gp; SH.wk = wk;
      if (fl && s.cloud > 0.003) A.cloudlet(ctx, sx, s.y - Math.max((s.lift || 0) - 3, 1), s.cloud, p);   // 3 under the feet; landed, a mist at the hooves
      if (s.kind === 'gold') glowAt(sx, sy - 5, 12, P.goldNHi, 0.35);
      if (fl) RIB = fl.tk; sheepSpr(sk); RIB = 0; P = q;
      if (s.ring > 0 && s.ring < 1) { const k = 1 - s.ring;   // ring 1 -> 0: an amber dust ring opens out and fades
        ripple({x: s.x, y: s.y - 6, r: 4 + 10 * k, a: 0.8 * s.ring * Math.min(1, k * 6)}, P.goldNHi); } ctx.globalAlpha = a0; } }
    if (v.puff && A.puff) { const q = v.puff; PFO.a = q.a; PFO.ring = q.ring; PFO.held = q.held; PFO.p = Math.max(p, 0.55); PFO.field = field;   // Breathe with Puff, under the dim
      A.puff(ctx, q.x, q.y, q.s, q.ph, q.state, NOW, PFO); begin(ctx);
      for (let i = 0; i < q.motes.length; i++) { const m = q.motes[i], a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * m.a; circ(m.x, m.y, 0.9, P.wool, 0.4); ctx.globalAlpha = a0; } }
    (v.dream || []).forEach(dream);
    const dm = v.dimmer > 0 && v.dimmer < 1 ? v.dimmer : 1, dim = (v.dim == null ? 1 : v.dim) * dm;   // comfort dimmer x0.8 on top of dim(p)
    if (dim < 1) { ctx.globalAlpha = 1 - dim; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, B.W, B.H); ctx.globalAlpha = 1; }
    (v.ripples || []).forEach(r => ripple(r));
    const na = 1 + 1.2 * (1 - sm(0, 0.55, p));   // the numbers pop bright cream on the sunset, softening as the night deepens
    (v.nums || []).forEach(n => { if (!(n.a > 0)) return; const k = 2, na_ = Math.min(1, n.a * na), h = A.textW(n.text, k) / 2 + 1;   // keep the whole string on screen; numbers at 2x
      A.text(ctx, n.text, h * 2 >= B.W ? B.W / 2 : Math.max(h, Math.min(B.W - h, n.x)), n.y, {a: na_ * dm, col: P.digit, k,
        out: na_ > 0.2 ? P.numOut : null, outA: 0.9 * Math.min(1, (na_ - 0.2) / 0.3)}); });
    if (v.line && v.line.text && v.line.a > 0) {        // goodnight line, wrapped under the moon
      const rows = [''];
      String(v.line.text).split(' ').forEach(w => { const t = rows[rows.length - 1] ? rows[rows.length - 1] + ' ' + w : w;
        if (A.textW(t) > 118 && rows[rows.length - 1]) rows.push(w); else rows[rows.length - 1] = t; });
      const x0 = (B.W - A.textW(rows[0])) / 2;   // left-aligned at the full line's start so letters don't shift as they appear
      rows.forEach((r, i) => A.text(ctx, r, x0, 118 + i * 9, {a: v.line.a * dm, col: P.text, out: P.numOut, outA: 0.6, align: 'left'}));
    }
    if (v.fade > 0) { ctx.globalAlpha = Math.min(1, v.fade); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, B.W, B.H); ctx.globalAlpha = 1; }
  };

  // mini tile for a field or fence choice (pick screen, farm sheet): kind 'field' | 'fence', id, x, y top-left (PICK.tiles w x h),
  //   sel true = selected frame (butter), 'locked' = silhouette. The field's palette at the pick screen's drift (sunset, or starry when always-night).
  let pickD = 0; const LOCKC = typeof WeakMap !== 'undefined' ? new WeakMap() : null;   // a locked tile's dimmed palette and sky, made once
  const TILEC = [[-4, -3, 3.2], [-0.6, -4.6, 3.4], [3, -3.6, 3], [0, -1.8, 3.3]];   // the tile sheep's wool
  A.pickTile = function (ctx, kind, id, x, y, sel) {
    begin(ctx); const t = A.PICK.tiles, tp = P, fid_ = kind === 'field' ? id : 'meadow', d = pickD;
    let q = A.palAt(d, fid_), sk = A.skyAt(d, fid_);
    if (sel === 'locked') { const lk = LOCKC && LOCKC.get(q); if (lk && lk.sk === sk) { q = lk.q; sk = lk.s; } else { const q0 = q, sk0 = sk, sh = mx(sk.zen, '#1a1030', 0.5); q = Object.assign({}, q); for (const k in q) if (k !== 'sky' && k !== 'tile' && k !== 'tileOn') q[k] = sh;
      sk = Object.assign({}, sk, {mid: mx(sk.mid, sk.zen, 0.6), hor: mx(sk.hor, sk.zen, 0.6)}); if (LOCKC) LOCKC.set(q0, {sk: sk0, q, s: sk}); } }
    P = q; const gb = y + t.h - 7, R = 3.5;
    ctx.save(); rrect(x, y, t.w, t.h, R); ctx.clip();
    const gr = grad(ctx, 't' + sk.zen + sk.mid + sk.hor + y + '|' + gb, c => { const g = c.createLinearGradient(0, y, 0, gb); g.addColorStop(0, sk.zen); g.addColorStop(0.5, sk.mid); g.addColorStop(1, sk.hor); return g; }); ctx.fillStyle = gr; ctx.fillRect(x, y, t.w, t.h);
    if (kind === 'field') {
      if (d < 0.3 && sel !== 'locked') circ(x + 8, gb, 4, SUNC.core, 0.4, SUNC.rim);   // the setting sun on its horizon
      moonShape(x + t.w - 7, y + 6.5, 3, 0.32, q.moon, null, q.moonSh, 0.35, false);
      [[5, 4], [14, 8], [21, 3]].forEach(s => circ(x + s[0], y + s[1], 0.45, q.star, 0));
      X.beginPath(); X.moveTo(x, gb + 1);
      if (id === 'hilltop') { X.quadraticCurveTo(x + 14, gb - 16, x + t.w, gb + 1); } else X.quadraticCurveTo(x + t.w / 2, gb - 5, x + t.w, gb + 1);
      X.lineTo(x + t.w, y + t.h); X.lineTo(x, y + t.h); X.closePath(); fs(q.hill, 0);
      rr(x - 1, gb, t.w + 2, 8, 0, q.ground, 0);
      if (id === 'hilltop') { rr(x + 13.5, gb - 13, 1, 4, 0.4, mx(q.hill, q.out, 0.4), 0); cloud([[x + 14, gb - 14, 2.4], [x + 12.4, gb - 12.6, 1.6], [x + 15.6, gb - 12.6, 1.6]], mx(q.hill, q.grass, 0.3), 0); }
      if (id === 'pond') { ell(x + t.w / 2 + 3, gb + 3.5, 9, 2.4, 0, q.water, 0.4); alpha(0.6, () => rr(x + t.w / 2, gb + 2.6, 4, 0.6, 0.3, q.moon, 0)); [3, 7, 30].forEach(dd => line([[x + dd, gb + 1], [x + dd + 0.3, gb - 2.4]], q.grass, 0.5)); }
      if (sel !== 'locked') { const dy = B.farm && B.farm.dye ? B.farm.dye() : null, w = dy && DYEC[dy] ? dyePal(q, dy) : q;   // the worn dye (v2.3), its palette cached per dye
        X.save(); X.translate(x + 17, gb + 2.4); X.scale(0.42, 0.42); cloud(TILEC, w.wool, 0.8); ell(5, -2.4, 2.4, 2.1, 0, q.face, 0.8); X.restore(); }
    } else {
      rr(x - 1, gb, t.w + 2, 8, 0, q.ground, 0);
      A.fence(ctx, id, x + t.w / 2, gb + 1, q);   // the fence itself, full size, on a strip of grass
      circ(x + 3, y + 5, 0.45, q.star, 0); circ(x + t.w - 6, y + 4, 0.45, q.star, 0);
    }
    ctx.restore();
    const F = A.PICK.F; rr(x, y, t.w, t.h, R, null, sel === true ? 1.3 : 0.7, sel === true ? F.on : F.e);
    if (sel === true) shine(x + 4, y + 2.4, 2, 0.6, 0, 0.5);
    P = tp;
  };

  // ---------- juicy kit: candy buttons, panels, glows, the big pick moon ----------
  const CANDY = A.CANDY = {
    green: {fill: '#4fae6c', hi: '#8fd6a8', dk: '#2f7d4b', out: '#6b4430', ink: '#fffaf0'},
    gold: {fill: '#ffd873', hi: '#fff1c4', dk: '#e8b24a', out: '#6b4430', ink: '#5a3a2e'},
    pink: {fill: '#f48fb1', hi: '#ffc2d6', dk: '#d4577a', out: '#6b4430', ink: '#fffaf0'},
    violet: {fill: '#b9a3e3', hi: '#dccff5', dk: '#9a82cf', out: '#6b4430', ink: '#4a3461'},
    cream: {fill: '#fff4e0', hi: '#fffaf0', dk: '#f3dfbf', out: '#6b4430', ink: '#5a3a2e'},
    off: {fill: '#e6d6c0', hi: '#f2e8da', dk: '#cdbba4', out: '#a89482', ink: '#a89482'},
    navy: {fill: '#2a2547', hi: '#3a3466', dk: '#1e1a38', out: '#514a7a', ink: '#d8cfee'}};
  // candy button: x, y top-left, w x h; o {kind, pressed, glow 0..1 (a soft outer glow, e.g. Kai's breathing)} -> label colour
  // Kai: each button (keyed by its place) remembers when its {pressed} went from true to false; then a shine sweeps across it.
  const CST = new Map();
  const cst = (x, y) => { const k = Math.round(x) * 1024 + Math.round(y); let st = CST.get(k); if (!st) { st = {p: false, dn: -1e9, up: -1e9}; CST.set(k, st); } return st; };
  A.shine = function (x, y, now) { const st = cst(x, y); st.up = now || Date.now(); };   // optional: sweep the shine for a tap with no pressed frame
  A.candy = function (ctx, x, y, w, h, o) {
    begin(ctx); o = o || NOO; const C = CANDY[o.kind] || CANDY.green, d = o.pressed ? 1 : 0, R = h / 2;
    const n = o.now || Date.now(), st = cst(x, y); if (d && !st.p) st.dn = n; if (!d && st.p) st.up = n; st.p = !!d;
    const uu = n - st.up, glow = o.glow || 0;
    if (glow > 0) glowAt(x + w / 2, y + h / 2, w * 0.75, C.hi, 0.6 * Math.min(1, glow));
    if (!d) alpha(1, () => rr(x, y + 1.3, w, h, R, 'rgba(74,36,60,0.28)', 0));   // drop shadow, solid and soft
    const t = y + d;
    rr(x, t, w, h, R, C.fill, 0.85, C.out);
    ctx.save(); rrect(x, t, w, h, R); ctx.clip();
    alpha(1, () => rr(x, t + h * 0.62, w, h, R, C.dk, 0));
    if (!d) { alpha(0.35, () => rr(x + R * 0.6, t + 1, w - R * 1.2, h * 0.24, h * 0.12, '#ffffff', 0)); }   // the soft plastic top shine
    if (!d && uu < MO.shineMs) { const sx = x - 4 + (w + 8) * uu / MO.shineMs; alpha(0.5, () => poly([[sx, t], [sx + 2.5, t], [sx + 0.5, t + h], [sx - 2, t + h]], '#ffffff', 0)); }
    ctx.restore(); rr(x, t, w, h, R, null, 0.85, C.out);
    return C.ink;
  };
  A.panel = function (ctx, x, y, w, h, o) {   // a cream sticker panel: rounded, soft brown outline, a solid soft drop
    begin(ctx); o = o || {}; const C = CANDY[o.kind] || (NIGHTUI() ? CANDY.navy : CANDY.cream), R = Math.min(6, h / 2);
    rr(x, y + 1.3, w, h, R, 'rgba(74,36,60,0.28)', 0); rr(x, y, w, h, R, C.fill, 0.8, C.out);
    if (!NIGHTUI()) { ctx.save(); rrect(x, y, w, h, R); ctx.clip(); alpha(0.35, () => rr(x + 2, y + 0.8, w - 4, 2, 1, '#ffffff', 0)); ctx.restore(); }
  };
  A.glow = function (ctx, x, y, r, col, a) { begin(ctx); glowAt(x, y, r, col, a == null ? 1 : a); };   // a soft round glow
  // the big pick moon: m 10 | 20 | 30 | 45 (phase), r radius, sel = the chosen one (butter glow + ring); now breathes the glow (frame arg for Kai)
  // Kai: the picked moon's glow flares as it is picked, then pulses, and a little sparkle circles it, showing for half of each lap.
  const MST = {};
  A.moonBig = function (ctx, m, x, y, r, sel, now) {
    begin(ctx); r = r || 9; const f = LIT['moon' + m] == null ? 0.5 : LIT['moon' + m], n = now || NOW || Date.now();
    const st = MST[m] || (MST[m] = {s: false, at: -1e9}); if (sel && !st.s) st.at = n; st.s = !!sel; const u = n - st.at, pk = sel && u < MO.pickMs;
    const b = sel ? (pk ? 1 : 0.8 + 0.2 * Math.sin(n / 1600 * TAU)) : 0.55;
    glowAt(x, y, r + (sel ? 11 : 6), sel ? '#ffd873' : P.halo, b);
    moonShape(x, y, r, f, P.moon, P.moonDk, P.moonSh, 0.7, true);
    if (m === 45) nightcap(x - r * 0.05, y - r * 0.8, 0, r / 5.2);
    if (sel) arcS(x, y, r + 2.6, 0, TAU, '#ffd873', 0.9);
    if (sel) { const ph = per(n, MO.twinkle) / MO.twinkle, an = ph * TAU - Math.PI / 2;
      if (ph < 0.5) { const sx = x + Math.cos(an) * (r + 6), sy = y + Math.sin(an) * (r + 6), big = ph > 0.12 && ph < 0.38; sparkle(sx, sy, big ? 2.2 : 1.4, '#fff1c4'); } }
  };

  A.drawPick = function (ctx, sel, lastMins, o) {   // o.dusk: the sunset (drift 0); else the starry always-night (drift 0.55)
    begin(ctx); ctx.globalAlpha = 1; sel = sel || {}; o = o || NOO; clock(o.now); CALM = 1; SINK = true;
    const d = pickD = o.dusk ? 0 : A.DRIFT.starry, f0 = sel.field || 'meadow';
    P = A.palAt(d, f0); const sk = A.skyAt(d, f0), m = TS.moon || {x0: 112, y0: 128};
    PMOON.x = m.x0; PMOON.y = m.y0; PMOON.a = d < 0.2 ? 0.7 : 1;
    exSet({stage: 'pick', p: 0.6}); scene(sel.field, true, {sky: sk, sun: d < 0.2 && TS.sun ? sunAt() : null, moon: PMOON, p: d, ex: d >= 0.2});   // v2.3 extras: sleepy moon, aurora
    if (d >= 0.2) G.stars.forEach((s, i) => star(s[0], s[1], i, 0.9));
    const t = A.PICK.tiles, f = B.unlocks ? B.unlocks.list('fields') : ['meadow'], w = f.length * t.w + (f.length - 1) * t.gap;
    f.forEach((id, i) => A.pickTile(ctx, 'field', id, Math.round((B.W - w) / 2 + i * (t.w + t.gap)), t.y, sel.field === id));
    A.PICK.moons.forEach(q => {
      A.moonBig(ctx, q.m, q.x, q.y, q.r - 1, q.m === lastMins, NOW);
      A.text(ctx, q.m, q.x, q.y + q.r + 3, {col: P.digit, out: P.numOut, k: 1});
    });
    const cf = B.comfort ? B.comfort() : null;   // comfort dimmer: the art part of the pick screen x0.8 too
    if (cf && cf.dim) { ctx.globalAlpha = 0.2; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, B.W, B.H); ctx.globalAlpha = 1; }
  };
})(window.BB);

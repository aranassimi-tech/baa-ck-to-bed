// Baa-ck to Bed: art.js, palettes and every sprite, drawn pixel by pixel on the 130x267 canvas (Mira, Pixel Artist).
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
      out: '#3b2a20', wool: '#f7f0e2', woolHi: '#fdf6e8', woolSh: '#e8bcb0', face: '#4a3a36', eye: '#1e1614',
      cap: '#7a4fd8', capSh: '#5638a8', pom: '#fdf6e8', fence: '#d08848', fenceHi: '#f0b070', fenceSh: '#8a5430',
      star: '#fff0b0', dust: '#ffd8a0', tile: '#6a42b0', tileOn: '#ffd45a',
      jar: '#a8dcf4', jarHi: '#eef8fc', jarEdge: '#6aa8d0', capSt: '#ffd45a', numOut: '#3b2a20', outK: '#3b2a20', goldPom: '#ffe08a', jarLid: '#b5793f', jarLidSh: '#7a4f2a', jarFill: '#5a8ad0', goldN: '#ffc23a', goldNHi: '#ffe08a',
      moon: '#fff3c8', moonSh: '#f2c860', moonDk: '#6a4ab0', halo: '#ffd45a', digit: '#fff3d6', text: '#fff3d6'},
    hilltop: {hill: '#7a3a98', ground: '#62a84e', grass: '#90dc66'},
    pond: {ground: '#58a458', water: '#e070a8', waterHi: '#ffb0a0'}};
  const STARRY = {meadow: {
      sky: '#1a2250', skyLo: '#2a3a80', hill: '#26306a', ground: '#2d5a48', groundLo: '#21463a', grass: '#3c7058',
      out: '#161a3a', wool: '#d8d2c4', woolHi: '#e8e2d4', woolSh: '#a8a2b0', face: '#2a2430', eye: '#120e14',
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
  A.skyAt = (d, field) => {                  // {zen, mid, hor, ground, rim, rimA}; the deep end uses the field palette's own sky
    const D = PAL[fid(field || 'meadow')], c = (k, key) => k[key] || {zen: D.sky, mid: D.skyLo, hor: D.skyLo}[key];
    d = Math.max(0, Math.min(1, d || 0)); let i = 0; while (i < SKY.length - 2 && d >= SKY[i + 1].d) i++;
    const a = SKY[i], z = SKY[i + 1], t = sm(a.d, z.d, d), o = {};
    ['zen', 'mid', 'hor'].forEach(k => { o[k] = mx(c(a, k), c(z, k), t); });
    o.rimA = a.rimA + (z.rimA - a.rimA) * t; o.rim = o.rimA > 0.02 ? (z.rim ? mx(a.rim, z.rim, t) : a.rim) : null;
    o.ground = A.palAt(d, field).ground; return o;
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

  // ---------- pixel helpers ----------
  let X = null, P = PAL.meadow;
  // ---------- motion clock (Kai, Animator) ----------
  // NOW: the time the current draw runs at (v.now / o.now, else Date.now()); CALM 1 = full juice .. 0 = still: 1 on title and pick,
  // in the night it follows the drift, calm = (1 - drift) eased, so the deep night is near still. All motion is whole pixels.
  const MO = A.MO = {band: 9000, bandAmp: 2, sunSink: 7000, sunMax: 3, sunGlow: 1400, blink: 3800, blinkMs: 140, flick: 5200, flickMs: 360, bob: 1600,
    jarTw: 420, jarTwN: 0.07, shineMs: 420, pickMs: 360, twinkle: 2600, logoMs: 900, hopIn: 1500};
  let NOW = 0, CALM = 1, T0 = 0;
  const clock = n => { NOW = n || Date.now(); if (!T0) T0 = NOW; return NOW; };
  const calmAt = d => { const k = 1 - Math.max(0, Math.min(1, d || 0)); return k * k * (3 - 2 * k); };
  const per = (n, ms) => ((n % ms) + ms) % ms;
  A.calm = d => calmAt(d);
  let RIM = null; const RIMS = new Set();     // Kai: one reused set, cleared per use                            // while set, every painted pixel is recorded so a rim light can find left edges
  const px = (x, y, c, w, h) => { x = Math.round(x); y = Math.round(y); w = w || 1; h = h || 1; X.fillStyle = c; X.fillRect(x, y, w, h);
    if (RIM) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) RIM.add((x + i + 512) * 1024 + y + j); };
  function rimmed(sk, fn) {                 // 8.1.7: 1 px dusk light on the left (sun) edge of whatever fn draws
    if (!sk || !sk.rim || !(sk.rimA > 0)) return fn();
    RIMS.clear(); RIM = RIMS; fn(); const s = RIM; RIM = null; X.globalAlpha = Math.min(1, sk.rimA); X.fillStyle = sk.rim;
    s.forEach(k => { if (!s.has(k - 1024)) X.fillRect((k >> 10) - 512, k & 1023, 1, 1); }); X.globalAlpha = 1;
  }
  // rows of chars -> pixels; map: char -> palette key; '.' is empty
  function blit(rows, x, y, map) {
    for (let j = 0; j < rows.length; j++) { const r = rows[j]; for (let i = 0; i < r.length; i++) { const k = map[r[i]]; if (k) px(x + i, y + j, P[k]); } }
  }
  const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  // pixel disc / moon phase. t: terminator 1 = new, 0 = half, -1 = full (lit side right). dark null = unlit side empty
  function moon(cx, cy, r, t, lit, dark, sh) {
    if (t <= -1 && !sh && !RIM && lit) {     // Kai: a full plain disc (glows, halos, the sun) as one fillRect per row, same pixels
      X.fillStyle = lit; const rr = (r + 0.3) * (r + 0.3); cx = Math.round(cx); cy = Math.round(cy);
      for (let j = -r; j < r; j++) { const yn = j + 0.5; let i = -r; while (i < 0 && (i + 0.5) * (i + 0.5) + yn * yn > rr) i++;
        if (i < 0 || (i + 0.5) * (i + 0.5) + yn * yn <= rr) X.fillRect(cx + i, cy + j, -2 * i, 1); }
      return; }
    for (let j = -r; j < r; j++) for (let i = -r; i < r; i++) {
      const xn = (i + 0.5) / r, yn = (j + 0.5) / r, d = (xn * xn + yn * yn) * r * r / ((r + 0.3) * (r + 0.3)); if (d > 1) continue;
      const on = xn >= t * Math.sqrt(Math.max(0, 1 - yn * yn));
      let c = on ? lit : dark;
      if (on && sh && (d > 0.7 && xn > 0.35 || hash(i + 40, j + 40) < 0.08)) c = sh;   // limb shade and a few craters
      if (c) px(cx + i, cy + j, c);
    }
  }

  // ---------- sheep (faces right) ----------
  const SM = {o: 'out', W: 'woolHi', w: 'wool', s: 'woolSh', f: 'face', e: 'eye', l: 'face', c: 'cap', C: 'capSh', p: 'pom'};
  const BODY = [
    '..oo.oo.oo..',
    '.oWWoWWoWWo.',
    'oWWWWWWWWWWo',
    'owWwwwwwwwwo',
    'owwwwwwwwwwo',
    'oswwwwwwwwso',
    '.osssssssso.',
    '..ssssssss..'];
  const HEAD = [
    '.ff..',
    'ffff.',
    'fefff',
    'fffff',
    '.fff.'];
  const HEADB = ['.ff..', 'ffff.', 'fffff', 'fffff', '.fff.'];   // Kai: the blink (eye shut for MO.blinkMs)
  const LEGS = {            // two rows under the body; key 0 stand, 'w' walk step, 1 take-off, 2 tuck, 3 landing
    0: ['..l.l...l.l.', '..l.l...l.l.'],
    w: ['..l.l...l.l.', '.l...l.l...l'],
    1: ['.l.l......l.l', 'l.l.........l.l'],
    2: ['...ll...ll...'],
    3: ['..l.l....l.l.', '.l.l.......l.l']
  };
  const HEADDY = {0: 0, 1: -1, 2: 0, 3: 1};
  const CURL = [
    '...oo.oo.oo...',
    '.ooWWoWWoWWoo.',
    'oWWWWWWWWWWWWo',
    'owwwwwwwwwffwo',
    'oswwwwwwwfeffo',
    '.osssssssffso.',
    '..ssssssssss..'];
  // nightcap from the head's top-left: [dx, dy, char, weight]; weight = share of the wobble it follows
  const CAP = [[0, 0, 'p', 0], [1, 0, 'p', 0], [2, 0, 'p', 0], [3, 0, 'p', 0],
    [0, -1, 'c', .1], [1, -1, 'c', .1], [2, -1, 'c', .1], [3, -1, 'C', .1],
    [0, -2, 'c', .3], [1, -2, 'c', .3], [2, -2, 'C', .3],
    [-1, -3, 'c', .5], [0, -3, 'c', .5], [1, -3, 'C', .5],
    [-2, -4, 'c', .7], [-1, -4, 'C', .7], [-3, -4, 'C', .8], [-4, -3, 'C', .9],
    [-6, -3, 'p', 1], [-5, -3, 'p', 1], [-6, -2, 'p', 1], [-5, -2, 'p', 1]];
  const CAPC = [[9, -6, 'p'], [10, -6, 'p'], [11, -6, 'p'], [12, -6, 'p'], [9, -7, 'c'], [10, -7, 'c'], [11, -7, 'C'], [7, -8, 'c'], [8, -8, 'c'],
    [9, -8, 'C'], [6, -8, 'C'], [5, -7, 'C'], [4, -6, 'p'], [3, -6, 'p'], [4, -5, 'p'], [3, -5, 'p']];

  // o (optional): {sit: 0 stand | 1 plop | 2 sitting, capDrop: 1 cap on | 0 no cap | 0..1 cap floating down onto the head}
  A.sheep = function (ctx, x, y, frame, curl, wob, pal, walk, o) {
    X = ctx; if (pal) P = pal; x = Math.round(x) - 7; y = Math.round(y); curl = curl || 0; frame = frame | 0; wob = wob || 0; o = o || NOO;
    const n = NOW || Date.now(), awake = curl === 0, blink = awake && per(n, MO.blink) < MO.blinkMs * (CALM > 0.05 ? 1 : 0.6), H = blink ? HEADB : HEAD;
    if (CALM > 0.15) { const f = per(n + 1700, MO.flick); if (f < MO.flickMs) { const q = Math.floor(f / (MO.flickMs / 4)); wob += Math.round((q === 0 ? 2 : q === 1 ? -1.5 : q === 2 ? 1 : 0) * CALM); } }   // cap flick
    if (awake && frame === 0 && !walk && !(o.sit | 0) && CALM > 0.3 && per(n, MO.bob) < MO.bob / 2) y -= 1;   // standing: a soft 1 px bob
    const sit = curl > 0 ? 0 : o.sit | 0, cd = o.capDrop == null ? 1 : Math.max(0, Math.min(1, o.capDrop));
    if (sit) {                   // 1: rear drops, legs tuck; 2: sat on the grass, rump down, head up and looking ahead
      let by = y - 10 + 1;
      if (sit === 1) { blit(LEGS[2], x, by + 8, SM); blit(BODY, x, by, SM); }
      else {                     // rump (left half) 2 px down on the grass, chest up on straight front legs
        by = y - 10; blit(['..l.l.', '..l.l.'].map(r => '......' + r), x, by + 8, SM);
        blit(BODY.map(r => r.slice(0, 6)), x, by + 2, SM); blit(BODY.map(r => '......' + r.slice(6)), x, by, SM);
        px(x + 6, by + 8, P.woolSh); px(x + 6, by + 9, P.woolSh, 1, 1);
      }
      const hx = x + 10, hy = by + (sit === 2 ? -1 : 1);
      blit(H, hx, hy, SM); capAt(hx, hy, wob, cd);
      return;
    }
    if (curl >= 0.75) {          // curled blob, cap slid over the eyes, pom resting on its back
      blit(CURL, x, y - 7, SM);
      if (o.capDrop == null || o.capDrop > 0) CAPC.forEach(q => px(x + q[0] + (q[2] === 'p' && q[0] < 6 ? Math.round(wob / 2) : 0), y + q[1], P[SM[q[2]]]));
      return;
    }
    const cf = curl > 0 ? Math.min(2, Math.floor(curl * 4)) : -1;   // folding frames 0, 1, 2
    const legs = cf < 0 ? (frame === 0 && walk ? LEGS.w : LEGS[frame] || LEGS[0]) : cf === 0 ? LEGS[2] : [];
    const by = y - 10 + (cf < 0 ? 0 : cf + 1), hdy = cf < 0 ? HEADDY[frame] || 0 : cf + 1;
    for (let j = 0; j < legs.length; j++) { ROW1[0] = legs[j]; blit(ROW1, x, by + 8 + j, SM); }
    blit(BODY, x, by, SM);
    const hx = x + 10 - (cf >= 2 ? 1 : 0), hy = by + 1 + hdy;
    blit(cf < 0 ? H : HEAD, hx, hy, SM);
    capAt(hx, hy, wob, curl > 0 ? 1 : cd);
  };
  const NOO = {}, ROW1 = [''];
  function capAt(hx, hy, wob, cd) {          // the nightcap; while cd < 1 it drifts down from 14 px above with a small sway
    if (!(cd > 0)) return;
    if (cd >= 1) { for (let i = 0; i < CAP.length; i++) { const q = CAP[i]; px(hx + q[0] + Math.round(wob * q[3]), hy + q[1], P[SM[q[2]]]); } return; }
    const dy = -Math.round(14 * (1 - cd) * (1 - cd)), dx = Math.round(2 * Math.sin(cd * Math.PI * 2) * (1 - cd)), a = X.globalAlpha;
    X.globalAlpha = a * Math.min(1, cd * 3);
    CAP.forEach(q => px(hx + q[0] + dx + Math.round(-dx * q[3]), hy + q[1] + dy, P[SM[q[2]]]));
    X.globalAlpha = a;
  }

  // ---------- fences, 7 px tall so the lowest hop still clears; each has a tiny personality ----------
  const FM = {o: 'out', k: 'outK', F: 'fenceHi', f: 'fence', s: 'fenceSh'};   // k: the night outline (ux-rework 4)
  const FENCES = {
    picket: [            // the last picket leans out, the middle one has a knot
      '.o...o.....o.',
      'oFo.oFo...oFo',
      'offfffffffffo',
      'ofo.oso..ofo.',
      'ofo.ofo..ofo.',
      'offfffffffso.',
      'oso.oso.oso..'],
    stone: [             // 2 rows of offset blocks with dark mortar; one stone sits proud on top
      '....kkk......',
      'kkkkFfskkkkkk',
      'kFFfkFFFfkFFk',
      'kfssksffskfsk',
      'kkkkkkkkkkkkk',
      'kFfkFFFfkFFfk',
      'kkkkkkkkkkkkk'],
    hedge: [             // a dark scalloped top; a sprig sticks up
      '.......k.....',
      '.kkk.kkFkkkk.',
      'kFFfkFFfkFFfk',
      'kfFfffFfffFfk',
      'offfffFffffso',
      'osffsfffsffso',
      'ossssssssssso'],
    log: [               // two split-log rails through posts whose sawn tops show dark end rings
      '.kkk.....kkk.',
      'kFkFk...kFkFk',
      'kkkkFFFFFkkkk',
      'kfssssssssfsk',
      'kFfsk...kFfsk',
      'kffFFFFFFFfsk',
      'kssk.....kssk'],
    moongate: [          // a low wall with a round moon gate; the gap shows the sky behind
      '.ooooooooooo.',
      'oFFFFoooFFFso',
      'oFfFo...ofsso',
      'oFfo.....osso',
      'oFfo.....osso',
      'oFfFo...ofsso',
      'osssoooooosso']
  };
  A.fence = function (ctx, id, x, y, pal) {   // x centre, y ground line
    X = ctx; if (pal) P = pal; const f = FENCES[id] || FENCES.picket;
    blit(f, Math.round(x) - 6, Math.round(y) - f.length, FM);
  };

  // ---------- drift: the key palettes replace the old dusk tint; gold sheep and gold stars come from the palette's gold keys ----------
  const TS = T.sky || {};
  const goldPal = q => Object.assign({}, q, {wool: q.goldN, woolHi: q.goldNHi, woolSh: mx(q.goldN, q.out, 0.3)});
  const goldAt = (p, k) => k ? P.goldNHi : P.goldN;

  // ---------- scene ----------
  // o: {sky, sun, moon: {x, y, a}} (dusk); without o.sky the build-4 night (sky, skyLo, haze)
  const YS = [0, 0, 0, 0, 0, 0, 0, 0], CS = ['', '', '', '', '', '', ''];
  let SINK = false;
  function scene(field, withMoon, o) {
    o = o || {}; const g = G.ground, sk = o.sky;
    if (sk) {                                 // three flat bands with a 2-row checker at each edge, a glow band low on the horizon
      const b = TS.bands || [0, 60, 110, 150];
      // juicy: seven flat bands (zen, two steps, mid, two steps, hor), a 1-row checker at each edge
      const ys = YS, cs = CS;                  // Kai: reused arrays; the inner band edges drift up and down a pixel or two, each on its own phase
      ys[0] = 0; ys[1] = Math.round(b[1] * 0.6); ys[2] = b[1]; ys[3] = Math.round((b[1] + b[2]) / 2) - 8; ys[4] = b[2] - 12; ys[5] = b[2]; ys[6] = Math.round((b[2] + g) / 2); ys[7] = g;
      const amp = MO.bandAmp * CALM; if (amp >= 0.5) for (let i = 1; i < 7; i++) ys[i] += Math.round(amp * Math.sin(NOW / MO.band + i * 1.3));
      cs[0] = sk.zen; cs[1] = mx(sk.zen, sk.mid, 0.33); cs[2] = mx(sk.zen, sk.mid, 0.66); cs[3] = sk.mid; cs[4] = mx(sk.mid, sk.hor, 0.4); cs[5] = mx(sk.mid, sk.hor, 0.75); cs[6] = sk.hor;
      const ck = CALM > 0.4 ? Math.floor(NOW / 1500) & 1 : 0;   // the checker at each edge shimmers sideways
      for (let i = 0; i < 7; i++) { const c = cs[i]; px(0, ys[i], c, B.W, ys[i + 1] - ys[i]); if (i && c !== cs[i - 1]) for (let k = ck; k < B.W; k += 2) px(k + 1 - ck, ys[i], cs[i - 1]); }
      if (sk.rimA > 0.05) { X.globalAlpha = Math.min(1, sk.rimA) * 0.6; px(0, g - 14, sk.rim, B.W, 4); X.globalAlpha = Math.min(1, sk.rimA) * 0.3; px(0, g - 20, sk.rim, B.W, 6); X.globalAlpha = 1; }
    } else {
      px(0, 0, P.sky, B.W, B.H);
      px(0, 150, P.skyLo, B.W, g - 150);
      for (let j = 128; j < 150; j++) for (let i = (j & 1); i < B.W; i += 2) if (hash(i, j) < (j - 128) / 24) px(i, j, P.skyLo);   // dithered horizon haze
    }
    if (o.sun) sun(o.sun.x, o.sun.y + (SINK ? Math.min(MO.sunMax, Math.floor((NOW - T0) / MO.sunSink)) : 0));   // behind the hills; on title and pick it sinks 1 px at a time
    if (withMoon) { const m = o.moon || {x: G.moon.x, y: G.moon.y, a: 1};
      if (m.a > 0) { const mxx = Math.round(m.x), myy = Math.round(m.y), hp = CALM > 0.2 && per(NOW, MO.sunGlow * 2) < MO.sunGlow ? 1 : 0; X.globalAlpha = Math.min(1, m.a) * 0.22; moon(mxx, myy, G.moon.r + 4 + hp, -1, P.halo); X.globalAlpha = Math.min(1, m.a) * 0.3; moon(mxx, myy, G.moon.r + 2, -1, P.halo);
        X.globalAlpha = Math.min(1, m.a); moon(mxx, myy, G.moon.r, 0.35, P.moon, null, P.moonSh); hi(mxx, myy, G.moon.r, 0.35); X.globalAlpha = 1; } }
    for (let i = 0; i < B.W; i++) {           // far hills
      const h = field === 'hilltop' ? Math.round(16 + 10 * Math.sin(i / 21 + 0.4) + 3 * Math.sin(i / 7)) : Math.round(6 + 4 * Math.sin(i / 17 + 1) + 2 * Math.sin(i / 6));
      px(i, g - h, P.hill, 1, h);
    }
    if (field === 'hilltop') {                // one lone tree on the far crest
      const tx = 34, ty = g - Math.round(16 + 10 * Math.sin(tx / 21 + 0.4) + 3 * Math.sin(tx / 7));
      px(tx, ty - 4, P.hill, 1, 4); [[-1, -12, 3, 1], [-3, -11, 7, 1], [-4, -10, 9, 4], [-3, -6, 7, 1], [-1, -5, 3, 1]].forEach(q => px(tx + q[0], ty + q[1], P.hill, q[2], q[3]));   // round crown
    }
    px(0, g, P.ground, B.W, B.H - g);
    px(0, g + 30, P.groundLo, B.W, B.H - g - 30);
    for (let i = 0; i < B.W; i += 2) px(i + (i >> 1 & 1), g + 29, P.groundLo);
    const pond = field === 'pond';
    if (pond) {
      const wc = sk && B.mix ? B.mix(P.water, sk.mid, 0.35 * (1 - B.smooth(TS.duskEnd || 0.55, 0.8, o.p || 0))) : P.water;   // the pond holds the sky's tint
      px(16, g + 40, wc, 98, 22); px(20, g + 38, wc, 90, 26);
      for (let k = 0; k < 7; k++) { const rx = 18 + Math.floor(hash(k, 21) * 92); px(rx, g + 35 - (k & 1), P.grass, 1, 4); px(rx + 1, g + 36, P.grass, 1, 3); }   // reeds
      if (o.sun) for (let k = 0; k < (TS.sun.streaks || 3); k++) px(o.sun.x - 3 + (k & 1) * 2, g + 41 + k * 4, SUNC.rim, 5 - k, 1);   // sun streaks
      for (let k = 0; k < 6; k++) px(98 - (k & 1) + (k % 3), g + 43 + k * 3, P.waterHi, 3 - (k & 1), 1);   // moon glint
    }
    for (let k = 0; k < 26; k++) {           // grass tufts
      const tx = Math.floor(hash(k, 3) * 124) + 2, ty = g + 4 + Math.floor(hash(k, 7) * 70);
      if (pond && ty > g + 34 && ty < g + 67 && tx > 14 && tx < 116) continue;
      px(tx, ty, P.grass); px(tx + 2, ty, P.grass); px(tx + 1, ty - 1, P.grass);
    }
  }
  const SUNC = {core: '#ffd45a', rim: '#ff9a40', hi: '#ffeaa0', glow: '#ffb04a'};
  function sun(x, y) {                       // juicy: a big warm glow, an orange rim, a gold core with a shine
    const r = (TS.sun && TS.sun.r) || 8; x = Math.round(x); y = Math.round(y);
    const gp = CALM > 0.2 ? Math.floor(per(NOW, MO.sunGlow * 2) / (MO.sunGlow / 2)) : 0, gr = gp === 1 ? 1 : gp === 2 ? 2 : gp === 3 ? 1 : 0;   // Kai: the glow swells and settles
    X.globalAlpha = 0.25; moon(x, y, r + 6 + gr, -1, SUNC.glow); X.globalAlpha = 0.4; moon(x, y, r + 3 + (gr >> 1), -1, SUNC.glow); X.globalAlpha = 1;
    moon(x, y, r, -1, SUNC.rim); moon(x, y, r - 1, -1, SUNC.core); px(x - 3, y - 4, SUNC.hi, 3, 1); px(x - 4, y - 3, SUNC.hi, 1, 2);
  }
  function hi(cx, cy, r, t) {               // a moon's shine: a small off-white highlight on the lit side, upper left of its middle
    if (!B.mix) return; const c = mx(P.moon, '#fffbea', 0.7), x = cx + Math.round(r * (t > 0 ? 0.5 + t * 0.2 : 0)) - Math.round(r * 0.4), y = cy - Math.round(r * 0.5);
    px(x, y, c, 2, 1); px(x - 1, y + 1, c, 1, 2);
  }
  function star(x, y, i, a) {               // stars never twinkle; every 4th has a faint cross
    if (!(a > 0)) return; a = Math.min(1, a); X.globalAlpha = a; px(x, y, P.star);
    if (i % 4 === 0) { X.globalAlpha = a * 0.4; px(x - 1, y, P.star); px(x + 1, y, P.star); px(x, y - 1, P.star); px(x, y + 1, P.star); }
    X.globalAlpha = 1;
  }

  // ---------- constellations (8.2.1): night.js places the stars (N.CONST, N.SLOTS); art adds faint dotted lines between them ----------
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
  function constLines(pts, lines, a) {       // every other pixel along each line, very faint
    if (!(a > 0)) return; lines = lines || pts.slice(1).map((q, i) => [i, i + 1]); X.globalAlpha = Math.min(1, a) * 0.45;
    lines.forEach(([i, j]) => { const p = pts[i], q = pts[j]; if (!p || !q) return;
      const n = Math.max(Math.abs(q.x - p.x), Math.abs(q.y - p.y));
      for (let s = 2; s < n - 1; s += 2) px(p.x + (q.x - p.x) * s / n, p.y + (q.y - p.y) * s / n, P.star); });
    X.globalAlpha = 1;
  }
  function skyExtras(list) {                 // stars with c: lines per constellation, then the stars themselves
    const by = {}; list.forEach(s => { if (s.c && s.c !== 'plain') (by[s.c] = by[s.c] || []).push(s); });
    Object.keys(by).forEach(c => constLines(by[c], CONST_LINES[c], by[c][0].a));
    list.forEach(s => star(s.x, s.y, s.k == null ? 1 : s.k, s.a));
  }
  // pick drill-down: a quiet night of the chosen field, the 12 stars faint, the found constellations [{x, y, c}] with their lines
  A.drawSky = function (ctx, stars, a) {
    X = ctx; ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = false;
    const f = (B.save ? B.save.get().sel.field : 0) || 'meadow';
    const d = 0.62; P = A.palAt(d, f);        // the starry night: colourful, readable, the jar's constellations bright
    scene(f, true, {sky: A.skyAt(d, f), p: d}); G.stars.forEach((s, i) => star(s[0], s[1], i, 0.45));
    a = a == null ? 0.8 : a; skyExtras((stars || []).map((s, i) => Object.assign({}, s, {a: s.a == null ? a : s.a, k: s.k == null ? 12 + i : s.k})));
  };

  // ---------- dream star (8.2.1): a 3 px moon-pale cross (golden ones sun-gold); shrinks to 1 px as it glides into the jar ----------
  function dream(d) {
    if (!(d.a > 0)) return; const a = Math.min(1, d.a), x = Math.round(d.x), y = Math.round(d.y);
    const c = d.gold ? P.goldNHi : P.moon, e = d.gold ? P.goldN : P.moonSh;
    if (!(d.glide > 0.3)) { X.globalAlpha = a * 0.8;   // ux-rework 4: a dark 1 px outline around the 3x3 plus (never a lighter pixel)
      [[-1, -1], [1, -1], [-1, 1], [1, 1], [-2, 0], [2, 0], [0, -2], [0, 2]].forEach(q => px(x + q[0], y + q[1], P.outK)); }
    X.globalAlpha = a; px(x, y, c);
    if (!(d.glide > 0.6)) { X.globalAlpha = a * (d.glide > 0 ? 1 - d.glide / 0.6 : 1); px(x - 1, y, e); px(x + 1, y, e); px(x, y - 1, e); px(x, y + 1, e); }
    X.globalAlpha = 1;
  }

  // ---------- jar (8.2.1): glass jar with a cork, stars filling it from the bottom, golden ones first ----------
  // x, yb: bottom-left and ground line (bottom row at yb - 1); w >= 8, h >= 10; fill and gold: shares of jar.cap (gold <= fill)
  function jar(x, yb, w, h, fill, gold, p) {   // ux-rework 4: a dark outK glass outline with a full-width rim; the fill as 2x2 star dots
    x = Math.round(x); const y = Math.round(yb) - h, cw = Math.max(2, w - 6), cx = x + ((w - cw) >> 1), K = P.outK || P.out;
    px(cx, y, K, cw, 1); px(cx - 1, y + 1, K); px(cx + cw, y + 1, K);
    px(cx, y + 1, P.jarLid, cw, 1); px(cx + cw - 1, y + 1, P.jarLidSh);                  // square cork
    px(x, y + 2, K, w, 1); px(x, y + 3, K); px(x + w - 1, y + 3, K); px(x + 1, y + 3, P.jarEdge, w - 2, 1); px(x, y + 4, K, w, 1);   // rim
    const top = y + 5, bot = yb - 2, rows = bot - top + 1, iw = w - 2;
    for (let j = top; j <= bot; j++) { px(x, j, K); px(x + w - 1, j, K); px(x + 1, j, P.jar, iw, 1); }
    px(x + 1, yb - 1, K, w - 2, 1);
    const c1 = v => Math.max(0, Math.min(1, v || 0)), n = Math.round(c1(fill) * rows * iw), ng = Math.min(n, Math.round(c1(gold) * rows * iw));
    for (let k = 0; k < n; k++) {             // pixel k fills bottom-up, left to right; 2x2 dots on a 3 px grid, glass between
      const i = k % iw, r = Math.floor(k / iw), j = bot - r;
      if (i % 3 < 2 && r % 3 < 2) { const tw = hash(((i / 3) | 0) * 31 + ((r / 3) | 0), Math.floor((NOW || Date.now()) / (MO.jarTw * (2 - CALM)))) < MO.jarTwN * (0.25 + 0.75 * CALM);   // Kai: a dot twinkles
        px(x + 1 + i, j, tw ? (k < ng ? P.goldNHi : P.jarHi) : k < ng ? goldAt(p, (i + r) & 1) : P.star); } else px(x + 1 + i, j, P.jarFill);
    }
    for (let j = top; j < bot; j++) {          // 9.1: glass edges above the fill, shine on the moon side, a fainter one left
      if ((bot - j) * iw + iw - 1 >= n) px(x + w - 2, j, P.jarHi);
      if ((bot - j) * iw >= n) px(x + 1, j, P.jarEdge);
    }
  }

  // ---------- pixel font: 3 wide, rows 0-4, row 5 for descenders ----------
  const FONT = {
    A: [2, 5, 7, 5, 5], B: [6, 5, 6, 5, 6], C: [3, 4, 4, 4, 3], D: [6, 5, 5, 5, 6], E: [7, 4, 6, 4, 7], F: [7, 4, 6, 4, 4],
    G: [3, 4, 5, 5, 3], H: [5, 5, 7, 5, 5], I: [7, 2, 2, 2, 7], J: [1, 1, 1, 5, 2], K: [5, 5, 6, 5, 5], L: [4, 4, 4, 4, 7],
    M: [5, 7, 7, 5, 5], N: [6, 5, 5, 5, 5], O: [2, 5, 5, 5, 2], P: [6, 5, 6, 4, 4], Q: [2, 5, 5, 6, 3], R: [6, 5, 6, 5, 5],
    S: [3, 4, 2, 1, 6], T: [7, 2, 2, 2, 2], U: [5, 5, 5, 5, 7], V: [5, 5, 5, 5, 2], W: [5, 5, 7, 7, 5], X: [5, 5, 2, 5, 5],
    Y: [5, 5, 2, 2, 2], Z: [7, 1, 2, 4, 7],
    a: [0, 3, 5, 5, 3], b: [4, 6, 5, 5, 6], c: [0, 3, 4, 4, 3], d: [1, 3, 5, 5, 3], e: [0, 2, 7, 4, 3], f: [1, 2, 7, 2, 2],
    g: [0, 3, 5, 3, 1, 6], h: [4, 6, 5, 5, 5], i: [2, 0, 2, 2, 2], j: [1, 0, 1, 1, 1, 6], k: [4, 5, 6, 6, 5], l: [2, 2, 2, 2, 1],
    m: [0, 7, 7, 5, 5], n: [0, 6, 5, 5, 5], o: [0, 2, 5, 5, 2], p: [0, 6, 5, 5, 6, 4], q: [0, 3, 5, 5, 3, 1], r: [0, 5, 6, 4, 4],
    s: [0, 3, 6, 1, 6], t: [2, 7, 2, 2, 1], u: [0, 5, 5, 5, 3], v: [0, 5, 5, 5, 2], w: [0, 5, 5, 7, 5], x: [0, 5, 2, 2, 5],
    y: [0, 5, 5, 3, 1, 6], z: [0, 7, 1, 2, 7],
    0: [7, 5, 5, 5, 7], 1: [2, 6, 2, 2, 7], 2: [6, 1, 2, 4, 7], 3: [6, 1, 2, 1, 6], 4: [5, 5, 7, 1, 1], 5: [7, 4, 6, 1, 6],
    6: [3, 4, 6, 5, 2], 7: [7, 1, 2, 2, 2], 8: [2, 5, 2, 5, 2], 9: [2, 5, 3, 1, 6],
    '?': [6, 1, 2, 0, 2], '-': [0, 0, 7, 0, 0], '+': [0, 2, 7, 2, 0], '/': [1, 1, 2, 4, 4], '%': [5, 1, 2, 4, 5],
    '.': [0, 0, 0, 0, 4], ',': [0, 0, 0, 0, 4, 4], '!': [4, 4, 4, 0, 4], "'": [4, 4], ':': [0, 4, 0, 4, 0]   // 1 px wide (left column)
  };
  const W1 = {'.': 1, ',': 1, '!': 1, "'": 1, ':': 1}, W2 = {i: 1, l: 1};
  const gw = c => c === ' ' ? 2 : W1[c] ? 1 : W2[c] ? 2 : 3;
  A.textW = (s, k) => { let w = 0; for (const c of String(s)) w += gw(c) + 1; return Math.max(0, w - 1) * (k || 1); };
  // the sleepy 'Zz': a 5x5 Z with a real diagonal and a small 3x3 z raised beside it, so it never reads as '2'
  const ZZ = ['11111.....', '...1..1111', '..1.....1.', '.1.....1..', '11111.1111'];
  A.text = function (ctx, s, x, y, o) {
    o = o || {}; s = String(s); const k = o.k || 1;
    if (s === 'Zz' || s === 'zz') { const w = 10 * k, x0 = Math.round(o.align === 'left' ? x : x - w / 2), y0 = Math.round(y);
      ctx.globalAlpha = o.a == null ? 1 : Math.min(1, o.a); ctx.fillStyle = o.col || P.digit;
      const n = o.now || NOW || Date.now(), zb = CALM > 0.3 ? Math.floor(per(n, 1600) / 400) : 0, zu = zb === 1 || zb === 2 ? k : 0;   // Kai: the small z floats up 1 px and back
      for (let j = 0; j < ZZ.length; j++) { const r = ZZ[j]; for (let i = 0; i < r.length; i++) if (r[i] === '1') ctx.fillRect(x0 + i * k, y0 + j * k - (i > 5 ? k + zu : 0), k, k); }
      ctx.globalAlpha = 1; return; }
    let cx = Math.round(o.align === 'left' ? x : x - A.textW(s, k) / 2); y = Math.round(y);
    ctx.globalAlpha = o.a == null ? 1 : Math.min(1, o.a);
    if (o.out && !o.inner) {                  // 1 px dark outline: the glyphs shifted 1 px each way, under the letters
      const base = Object.assign({}, o, {inner: true, col: o.out, a: (o.a == null ? 1 : Math.min(1, o.a)) * (o.outA == null ? 1 : o.outA)});
      [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(d => A.text(ctx, s, x + d[0], y + d[1], base));
      ctx.globalAlpha = o.a == null ? 1 : Math.min(1, o.a);
    }
    ctx.fillStyle = o.col || P.digit;
    for (const c of s) {
      const g = FONT[c] || FONT[c.toUpperCase()] || (c === ' ' ? null : FONT['?']), sh = W2[c] ? 1 : 0;
      if (g) g.forEach((r, j) => { for (let i = 0; i < 3; i++) if (r >> (2 - i) & 1) ctx.fillRect(cx + (i - sh) * k, y + j * k, k, k); });
      cx += (gw(c) + 1) * k;
    }
    ctx.globalAlpha = 1;
  };

  // ---------- stardust ripple: a dotted ring of dust with a faint centre ----------
  function ripple(r, col) {
    if (!(r.a > 0)) return; const n = Math.max(6, Math.round(r.r * 1.4)), a = Math.min(1, r.a); col = col || P.dust;
    X.globalAlpha = a;
    for (let i = 0; i < n; i++) {
      const t = (i + hash(i, 11) * 0.6) / n * Math.PI * 2, rr = r.r + (hash(i, 5) - 0.5) * 1.5;
      px(r.x + Math.cos(t) * rr, r.y + Math.sin(t) * rr, col);
    }
    X.globalAlpha = a * 0.5; px(r.x, r.y, col); X.globalAlpha = 1;
  }

  function ring(cx, cy, r, c) {              // 1 px circle outline
    for (let j = -r; j < r; j++) for (let i = -r; i < r; i++) { const d = Math.hypot(i + 0.5, j + 0.5); if (d <= r + 0.3 && d > r - 0.9) px(cx + i, cy + j, c); }
  }
  A.ICON_A = {on: 0.9, off: 0.35};            // toggle icons: alpha when on / off
  A.CREAM = '#fff3d6';                       // the cream of numbers and labels on the sunset

  // ---------- flock (9.5): sleeping curled sheep on the ground, one per night, caps plain / striped / gold / star ----------
  // 12 bottom spots, filled in this order; clear of the Zz button (30-100, 157-179) and the barn / jar corner frames (3-33 and 97-127, 199-229)
  const FLOCK = A.FLOCK = [[50, 212], [80, 212], [65, 226], [42, 240], [88, 240], [14, 250], [116, 250], [65, 252], [36, 264], [94, 264],
    [12, 266], [118, 266]];
  const CAPV = {plain: null, striped: 1, gold: 1, star: 1};
  const FROWS = [[-7, 8, 5, 1], [-8, 8, 4, 0], [-9, 7, 4, 0], [-10, 6, 3, 0], [-11, 5, 2, 0]];
  A.flock = function (ctx, list, where, now) {   // Kai: each sleeper breathes (1 px rise, staggered) and now and then flicks its cap tip
    X = ctx; ctx.imageSmoothingEnabled = false; list = list || []; const n = now || NOW || Date.now(), cm = where === 'night' ? CALM : 1;
    for (let i = 0; i < Math.min(12, list.length); i++) { const o = list[i];
      const f = FLOCK[i], x = f[0] - 7, cap = CAPV[o.cap] ? o.cap : 'plain', y = f[1] - (cm > 0.3 && per(n + i * 530, 2800) < 1200 ? 1 : 0);
      const fl = cm > 0.3 && per(n + i * 2311, 7000) < 300 ? -1 : 0;   // the tip and pom swing 1 px left
      ctx.globalAlpha = 1; blit(CURL, x, y - 7, SM);
      // a tall floppy nightcap over the head (rows y-7..y-11, tip up-left) so each style reads by shape at phone size
      const C1 = P.cap, C2 = P.capSh, gold = cap === 'gold';
      for (let j = 0; j < FROWS.length; j++) { const q = FROWS[j], dy = q[0], x0 = q[1] + (j >= 3 ? fl : 0), w = q[2], k = q[3]; for (let i2 = 0; i2 < w; i2++) {
        let c = k ? P.pom : i2 === w - 1 ? C2 : C1;
        if (gold && !k) c = i2 === w - 1 ? P.goldN : P.goldNHi;
        if (cap === 'striped' && (dy === -9 || dy === -11)) c = P.pom;   // two light bands
        px(x + x0 + i2, y + dy, c); } }
      if (cap === 'gold') { px(x + 2 + fl, y - 12, P.goldPom, 3, 3); }                     // a big bright tip pom
      else if (cap === 'star') { const sx = x + 3 + fl; px(sx, y - 11, P.moon); px(sx - 1, y - 11, P.moonSh); px(sx + 1, y - 11, P.moonSh); px(sx, y - 12, P.moonSh); px(sx, y - 10, P.moonSh); }   // a tiny star for a pom
      else { px(x + 3 + fl, y - 11, P.pom, 2, 2); }
    } ctx.globalAlpha = 1;
  };

  // ---------- icons ----------
  const PH = {moon10: 0.45, moon20: 0, moon30: -0.5, moon45: -1};
  const MCAP = [[-6, -5, 'p'], [-5, -5, 'p'], [-4, -6, 'p'], [-3, -6, 'p'], [-2, -7, 'p'], [-1, -7, 'p'], [0, -7, 'p'],
    [-4, -7, 'c'], [-3, -7, 'c'], [-3, -8, 'c'], [-2, -8, 'c'], [-1, -8, 'C'], [-2, -9, 'c'], [-1, -9, 'C'], [0, -9, 'C'], [0, -10, 'c'],
    [1, -10, 'C'], [2, -10, 'C'], [3, -9, 'C'], [4, -9, 'C'], [5, -9, 'p'], [6, -9, 'p'], [5, -8, 'p'], [6, -8, 'p']];
  A.icon = function (name, ctx, x, y, a) {
    X = ctx; ctx.globalAlpha = a == null ? 1 : a; x = Math.round(x); y = Math.round(y);
    const I = A.ink(), a0 = ctx.globalAlpha;
    if (PH[name] != null) {
      moon(x, y, 8, -1, P.outK); moon(x, y, 7, PH[name], P.moon, P.moonDk, P.moonSh); hi(x, y, 7, PH[name]);
      if (name === 'moon45') MCAP.forEach(q => px(x + q[0], y + q[1], P[SM[q[2]]]));
    } else if (name === 'halo') { ctx.globalAlpha = a0 * 0.3; moon(x, y, 13, -1, P.halo); ctx.globalAlpha = a0 * 0.55; moon(x, y, 11, -1, P.halo); ctx.globalAlpha = a0; }
    else if (name === 'cal') {                // a = filled (true/false); 6th arg i 0..6 = phase, crescent to full
      const i = arguments[5] == null ? 6 : arguments[5], t = 0.7 - 1.7 * i / 6; ctx.globalAlpha = 1;
      if (a) { moon(x, y, 4, -1, P.outK); moon(x, y, 3, t, P.moon, P.moonDk, null); }
      else { ctx.globalAlpha = 0.5; moon(x, y, 3, -1, P.outK); ctx.globalAlpha = 0.8; ring(x, y, 3, P.moonSh); }
    } else if (name === 'comfort') {          // gear-moon: a dark gear disc with eight chunky teeth, a crescent inside
      for (let k = 0; k < 8; k++) { const t = k * Math.PI / 4; px(x + Math.round(Math.cos(t) * 6) - 1, y + Math.round(Math.sin(t) * 6) - 1, I, 2, 2); }
      moon(x, y, 6, -1, I); moon(x, y, 5, -1, '#7a4fd8'); moon(x, y, 4, 0.3, '#ffd45a', null, null);
    } else if (name === 'dim') {              // a moon half under a veil
      moon(x, y, 5, -1, '#7a4fd8'); moon(x, y, 5, 0, '#ffd45a'); ring(x, y, 5, I);
    } else if (name === 'night') {            // a crescent and two stars: always night, no sunset
      moon(x + 1, y, 7, 0.25, I); moon(x + 1, y, 6, 0.25, '#ffd45a'); px(x - 5, y - 4, '#ff6fa8', 2, 2); px(x - 4, y + 4, '#ff6fa8', 2, 2);
    } else if (name === 'breath') {           // lungs: windpipe, two lobes
      ['.....#.....', '...#.#.#...', '..##.#.##..', '.###...###.', '.###...###.', '####...####', '####...####', '.###...###.', '..##...##..']
        .forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === '#') px(x - 5 + i, y - 5 + j, i === 5 ? I : '#ff8a9a'); });
    } else if (/^vol[012]$/.test(name)) {      // speaker with 1, 2 or 3 bars
      const n = +name[3] + 1; px(x - 5, y - 1, I, 2, 3);
      for (let i = 0; i < 3; i++) px(x - 3 + i, y - 1 - i, I, 1, 3 + 2 * i);
      for (let i = 0; i < n; i++) px(x + 2 + i * 2, y - 1 - i, '#4fbf5a', 1, 3 + 2 * i);
    }
    else if (name === 'jar') {                // pick screen: the same jar, a size up, filled from the save
      const sv = B.save ? B.save.get() : {}, cap = (T.play && T.play.jar.cap) || 24;
      jar(x - 7, y + 7, 14, 14, (sv.jar || 0) / cap, Math.min(sv.jar || 0, sv.jarGold || 0) / cap, 0);
    }
    else if (name === 'mute' || name === 'sound') {
      px(x - 5, y - 1, I, 2, 3);
      for (let i = 0; i < 3; i++) px(x - 3 + i, y - 1 - i, I, 1, 3 + 2 * i);
      if (name === 'mute') for (let i = 0; i < 4; i++) { px(x + 2 + i, y - 2 + i, '#e8483a'); px(x + 5 - i, y - 2 + i, '#e8483a'); }
      else { px(x + 2, y, '#4fbf5a'); px(x + 4, y - 2, '#4fbf5a', 1, 5); }
    }
    ctx.globalAlpha = 1;
  };

  // pick.js hook: the pick-size jar centred on x, y; fill and gold shares of jar.cap; a alpha
  A.jar = function (ctx, x, y, fill, gold, a) {
    X = ctx; ctx.globalAlpha = a == null ? 1 : Math.min(1, a); jar(Math.round(x) - 7, Math.round(y) + 7, 14, 14, fill, gold, 0); ctx.globalAlpha = 1;
  };

  // ---------- full view ----------
  let LSTAGE = '', LDRAW = 0, TT0 = 0; const SO = {sit: 0, capDrop: 1}, SH = {x: 0, y: 0, fr: 0, cu: 0, wob: 0, gp: null, wk: 0};
  const FV = {id: '', fill: 0, gold: 0, p: 0, J: null};
  function fenceNow() { A.fence(X, FV.id, G.fenceX, G.ground, P); }
  function jarNow() { const J = FV.J; jar(J.x, J.y, J.w, J.h, FV.fill, FV.gold, FV.p); }
  function sheepNow() { A.sheep(X, SH.x, SH.y, SH.fr, SH.cu, SH.wob, SH.gp, SH.wk, SO); }
  // Kai: the title logo's entrance for ui/title.js: el = ms since the title opened -> {dy, sx, sy, a} (one reused object).
  //   It drops in from 28 px above, bounces twice (squashing 1.14 x 0.86 on each landing), then sits still. Apply as translate(0, dy) and scale(sx, sy) about the logo's base.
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
    X = ctx; ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = false;
    const field = v.field || ns().field || sv().field || 'meadow', fence = v.fence || ns().fence || sv().fence || 'picket';
    const p = A.drift(v), sk = A.skyAt(p, field); P = A.palAt(p, field);   // p here is the drift: sunset 0 -> starry 0.55 -> deep 1
    clock(v.now); const ti = v.stage === 'title'; CALM = ti ? 1 : calmAt(p); SINK = ti;
    if (ti && (LSTAGE !== 'title' || Math.abs(NOW - LDRAW) > 1500 || NOW < TT0)) TT0 = NOW; LSTAGE = v.stage; LDRAW = NOW;   // Kai: the title entrance clock
    const sunO = v.sun || (v.stage === 'title' && p < 0.15 && TS.sun ? {x: TS.sun.x, y: TS.sun.y} : null);   // the title sits in the sunset
    scene(field, true, {sky: sk, sun: sunO, moon: v.moon, p});
    const st = v.stars || [], sa = v.stage === 'title' ? 0.35 + 0.65 * sm(0.1, 0.45, p) : 1;   // the first stars only peek through a sunset
    st.forEach((s, i) => { if (!s.c) star(s.x, s.y, s.k == null ? i : s.k, s.a * sa); });   // k keeps each star's cross
    skyExtras(st.filter(s => s.c));            // constellations and plain extra stars (after index 11)
    const J = T.play && T.play.jar;
    if (v.stage !== 'title') {                 // the title sheep sleeps alone
      FV.id = fence; rimmed(sk, fenceNow);
      if (J && v.jar) { FV.fill = v.jar.fill; FV.gold = v.jar.gold; FV.p = p; FV.J = J; rimmed(sk, jarNow); }
    }
    const s = v.sheep;
    if (s) { const q = P, gp = s.kind === 'gold' ? goldPal(q) : q;
      SO.sit = s.sit; SO.capDrop = s.capDrop; let sx = s.x, sy = s.y, fr = s.frame, cu = s.curl, wk = s.walk;
      if (ti) { const u = NOW - TT0;             // the title sheep hops in from the left: three hops, a landing squat, then it curls up
        if (u < MO.hopIn) { const k = u / MO.hopIn, hop = Math.min(2, Math.floor(k * 3)), hk = k * 3 - hop, hh = HOPH[hop];
          sx = s.x - Math.round(54 * (1 - k)); sy = s.y - Math.round(hh * 4 * hk * (1 - hk)); fr = hk < 0.15 ? 1 : hk > 0.85 ? 3 : 2; cu = 0; wk = 0; SO.capDrop = 1; }
        else if (u < MO.hopIn + 450) { const k = (u - MO.hopIn) / 450; fr = 0; cu = k < 0.2 ? 0 : Math.min(cu == null ? 1 : cu, (k - 0.2) / 0.8); } }
      SH.x = sx; SH.y = sy; SH.fr = fr; SH.cu = cu; SH.wob = s.wobble; SH.gp = gp; SH.wk = wk;
      rimmed(sk, sheepNow); P = q;
      if (s.ring > 0 && s.ring < 1) { const k = 1 - s.ring;   // ring 1 -> 0: an amber dust ring opens out and fades
        ripple({x: s.x, y: s.y - 6, r: 4 + 10 * k, a: 0.8 * s.ring * Math.min(1, k * 6)}, P.goldNHi); } }
    (v.dream || []).forEach(dream);
    const dm = v.dimmer > 0 && v.dimmer < 1 ? v.dimmer : 1, dim = (v.dim == null ? 1 : v.dim) * dm;   // comfort dimmer x0.8 on top of dim(p)
    if (dim < 1) { ctx.globalAlpha = 1 - dim; px(0, 0, '#000', B.W, B.H); ctx.globalAlpha = 1; }
    (v.ripples || []).forEach(r => ripple(r));
    const na = 1 + 1.2 * (1 - sm(0, 0.55, p));   // juicy: the numbers pop bright cream on the sunset, softening as the night deepens
    (v.nums || []).forEach(n => { if (!(n.a > 0)) return; const k = 2, na_ = Math.min(1, n.a * na), h = Math.ceil(A.textW(n.text, k) / 2) + 1;   // keep the whole string on screen; numbers at 2x
      A.text(ctx, n.text, h * 2 >= B.W ? B.W / 2 : Math.max(h, Math.min(B.W - h, n.x)), n.y, {a: na_ * dm, col: P.digit, k,
        out: na_ > 0.2 ? P.numOut : null, outA: 0.9 * Math.min(1, (na_ - 0.2) / 0.3)}); });
    if (v.line && v.line.text && v.line.a > 0) {        // goodnight line, wrapped under the moon
      const rows = [''];
      String(v.line.text).split(' ').forEach(w => { const t = rows[rows.length - 1] ? rows[rows.length - 1] + ' ' + w : w;
        if (A.textW(t) > 122 && rows[rows.length - 1]) rows.push(w); else rows[rows.length - 1] = t; });
      const x0 = Math.round((B.W - A.textW(rows[0])) / 2);   // left-aligned at the full line's start so letters don't shift as they appear
      rows.forEach((r, i) => A.text(ctx, r, x0, 120 + i * 9, {a: v.line.a * dm, col: P.text, align: 'left'}));
    }
    if (v.fade > 0) { ctx.globalAlpha = Math.min(1, v.fade); px(0, 0, '#000', B.W, B.H); ctx.globalAlpha = 1; }
  };

  // mini tile for a field or fence choice (pick screen, farm sheet): kind 'field' | 'fence', id, x, y top-left (PICK.tiles w x h),
  //   sel true = selected frame (gold), 'locked' = silhouette. The field's palette at the pick screen's drift (sunset, or starry when always-night).
  let pickD = 0;
  A.pickTile = function (ctx, kind, id, x, y, sel) {
    X = ctx; const t = A.PICK.tiles, tp = P, fid_ = kind === 'field' ? id : 'meadow', d = pickD;
    let q = A.palAt(d, fid_), sk = A.skyAt(d, fid_);
    if (sel === 'locked') { const sh = mx(sk.zen, '#1a1030', 0.5); q = Object.assign({}, q); for (const k in q) if (k !== 'sky' && k !== 'tile' && k !== 'tileOn') q[k] = sh;
      sk = Object.assign({}, sk, {mid: mx(sk.mid, sk.zen, 0.6), hor: mx(sk.hor, sk.zen, 0.6)}); }
    P = q; x = Math.round(x); y = Math.round(y); const gb = y + t.h - 7;
    px(x, y, sk.zen, t.w, 7); px(x, y + 7, sk.mid, t.w, 6); px(x, y + 13, sk.hor, t.w, gb - y - 13); px(x, gb, q.ground, t.w, 7);
    if (kind === 'field') {
      if (id === 'hilltop') { for (let i = 0; i < t.w; i++) { const h = Math.round(9 - Math.abs(i - 14) * 0.55); if (h > 0) px(x + i, gb - h, q.hill, 1, h); }
        px(x + 14, gb - 12, q.hill, 1, 4); px(x + 12, gb - 15, q.hill, 5, 3); px(x + 13, gb - 16, q.hill, 3, 1); }   // tall hill and its tree
      else if (id === 'pond') { px(x + 3, gb + 1, q.out, t.w - 6, 5); px(x + 4, gb, q.out, t.w - 8, 7); px(x + 4, gb + 1, q.water, t.w - 8, 5);
        px(x + 5, gb, q.water, t.w - 10, 7); for (let i = 6; i < t.w - 6; i += 4) px(x + i, gb + 3, q.waterHi, 2, 1);
        px(x + t.w - 9, gb + 2, q.moon, 3, 1); px(x + t.w - 8, gb + 4, q.moon, 2, 1); [3, 7, 30].forEach(d => px(x + d, gb - 3, q.grass, 1, 4)); }   // pond with a rim, moon glint, reeds
      else { for (let i = 0; i < t.w; i++) { const h = Math.round(2 + 1.5 * Math.sin(i / 5 + 1)); px(x + i, gb - h, q.hill, 1, h); } }   // soft meadow swell
      if (d < 0.3 && sel !== 'locked') { moon(x + 7, gb - 1, 4, -1, SUNC.rim); moon(x + 7, gb - 1, 3, -1, SUNC.core); px(x, gb, q.ground, 13, 2); }   // the setting sun on its horizon
      moon(x + t.w - 7, y + 6, 3, 0.35, q.moon, null, q.moonSh);
      px(x + 5, y + 4, q.star); px(x + 14, y + 8, q.star); px(x + 21, y + 3, q.star);
      px(x + 15, gb - 4, q.out, 7, 1); px(x + 14, gb - 3, q.out, 9, 4); px(x + 15, gb - 3, q.wool, 7, 3); px(x + 15, gb - 3, q.woolHi, 5, 1);   // a tiny sheep with an outline
      px(x + 21, gb - 4, q.face, 2, 2); px(x + 21, gb - 5, q.cap, 2, 1); px(x + 19, gb - 5, q.pom); px(x + 15, gb + 1, q.face); px(x + 20, gb + 1, q.face);
    } else {
      A.fence(ctx, id, x + (t.w >> 1), gb, q);   // the fence itself, full size, on a strip of grass
      px(x + 3, y + 5, q.star); px(x + t.w - 6, y + 4, q.star);
    }
    const F = A.PICK.F, c = sel === true ? F.on : F.e;   // gold when chosen, 2 px so it reads at phone size
    px(x - 1, y - 1, c, t.w + 2, 1); px(x - 1, y + t.h, c, t.w + 2, 1); px(x - 1, y, c, 1, t.h); px(x + t.w, y, c, 1, t.h);
    if (sel === true) { px(x - 2, y - 1, c, 1, t.h + 2); px(x + t.w + 1, y - 1, c, 1, t.h + 2); px(x - 1, y - 2, c, t.w + 2, 1); px(x - 1, y + t.h + 1, c, t.w + 2, 1); }
    P = tp;
  };

  // ---------- juicy kit: candy buttons, panels, glows, the big pick moon (all whole pixels; Kai moves them) ----------
  const CANDY = A.CANDY = {
    green: {fill: '#4fbf5a', hi: '#8ae894', dk: '#2e7a36', out: '#1e4a24', ink: '#fff3d6'},
    gold: {fill: '#ffc23a', hi: '#ffe08a', dk: '#d9921c', out: '#7a4a10', ink: '#5c3a28'},
    pink: {fill: '#ff6fa8', hi: '#ffb0cc', dk: '#c8487a', out: '#6a1e3e', ink: '#fff3d6'},
    violet: {fill: '#7a4fd8', hi: '#a888f0', dk: '#5638a8', out: '#2a1a5a', ink: '#fff3d6'},
    cream: {fill: '#fff3d6', hi: '#fffbea', dk: '#ecd9b0', out: '#8a5a3c', ink: '#5c3a28'},
    off: {fill: '#bfb3a0', hi: '#d8ceb8', dk: '#8f8574', out: '#5c4a3a', ink: '#5c4a3a'},
    navy: {fill: '#343a72', hi: '#4a5298', dk: '#222852', out: '#0a0b18', ink: '#ece0c4'}};
  // candy button: x, y top-left, w x h whole px; o {kind, pressed, glow 0..1 (a soft outer glow, e.g. Kai's breathing)} -> label colour
  // Kai: each button (keyed by its place) remembers when its {pressed} went from true to false; then a shine sweeps across it.
  //   The squash and spring are pick.js's (it scales the context), so candy keeps its shape. o.now optional (else Date.now()).
  const CST = new Map();
  const cst = (x, y) => { const k = x * 1024 + y; let st = CST.get(k); if (!st) { st = {p: false, dn: -1e9, up: -1e9}; CST.set(k, st); } return st; };
  A.shine = function (x, y, now) { const st = cst(Math.round(x), Math.round(y)); st.up = now || Date.now(); };   // optional: sweep the shine for a tap with no pressed frame
  const MPU = [0.65, 0.85, 1, 0.85], HOPH = [9, 6, 3];
  A.candy = function (ctx, x, y, w, h, o) {
    X = ctx; o = o || NOO; const C = CANDY[o.kind] || CANDY.green, d = o.pressed ? 1 : 0, a0 = ctx.globalAlpha; x = Math.round(x); y = Math.round(y);
    const n = o.now || Date.now(), st = cst(x, y); if (d && !st.p) st.dn = n; if (!d && st.p) st.up = n; st.p = !!d;
    const uu = n - st.up, glow = o.glow || 0;
    if (glow > 0) { ctx.globalAlpha = a0 * 0.35 * Math.min(1, glow); px(x - 2, y - 1, C.hi, w + 4, h + 3); px(x - 1, y - 2, C.hi, w + 2, h + 5); ctx.globalAlpha = a0; }
    if (!d) { ctx.globalAlpha = a0 * 0.35; px(x + 1, y + h, '#1a1030', w - 2, 2); px(x + 2, y + h + 2, '#1a1030', w - 4, 1); ctx.globalAlpha = a0; }   // drop shadow
    const t = y + d, hh = h - d;
    px(x + 1, t, C.out, w - 2, hh); px(x, t + 1, C.out, w, hh - 2);                      // thick outline, rounded corners
    px(x + 2, t + 1, C.fill, w - 4, hh - 2); px(x + 1, t + 2, C.fill, w - 2, hh - 4);
    px(x + 2, t + hh - 3, C.dk, w - 4, 2); px(x + 1, t + hh - 3, C.dk, 1, 1); px(x + w - 2, t + hh - 3, C.dk, 1, 1);   // bottom shade
    if (!d) { px(x + 3, t + 2, C.hi, w - 6, 1); px(x + 2, t + 3, C.hi, 2, 1); px(x + w - 6, t + 2, '#fffbea', 2, 1); }   // top shine and a glint
    if (!d && uu < MO.shineMs) {               // the shine sweep: a slanted 2 px band crossing left to right, inside the outline
      const sx = Math.round(x - 4 + (w + 8) * uu / MO.shineMs); ctx.globalAlpha = a0 * 0.55;
      for (let j = 2; j < hh - 2; j++) { const bx = sx - (j >> 1); for (let i = 0; i < 2; i++) { const qx = bx + i; if (qx > x + 1 && qx < x + w - 2) px(qx, t + j, '#fffbea'); } }
      ctx.globalAlpha = a0; }
    return C.ink;
  };
  A.panel = function (ctx, x, y, w, h, o) {   // cream panel, like farmart's: 1 px rounded edge, a shade along the bottom
    X = ctx; o = o || {}; const C = CANDY[o.kind] || (NIGHTUI() ? CANDY.navy : CANDY.cream); x = Math.round(x); y = Math.round(y);
    px(x + 1, y, C.out, w - 2, h); px(x, y + 1, C.out, w, h - 2); px(x + 1, y + 1, C.fill, w - 2, h - 2); px(x + 1, y + h - 2, C.dk, w - 2, 1);
  };
  A.glow = function (ctx, x, y, r, col, a) {   // a soft round glow: three stacked discs, faintest outside
    X = ctx; const a0 = ctx.globalAlpha, k = a == null ? 1 : a; x = Math.round(x); y = Math.round(y);
    ctx.globalAlpha = a0 * 0.18 * k; moon(x, y, Math.max(1, r), -1, col); ctx.globalAlpha = a0 * 0.22 * k; moon(x, y, Math.max(1, Math.round(r * 0.75)), -1, col);
    ctx.globalAlpha = a0 * 0.3 * k; moon(x, y, Math.max(1, Math.round(r * 0.5)), -1, col);
    ctx.globalAlpha = a0;
  };
  // the big pick moon: m 10 | 20 | 30 | 45 (phase), r radius, sel = the chosen one (gold glow + ring); now breathes the glow (frame arg for Kai)
  // Kai: the picked moon's glow flares as it is picked, then pulses in 4 steps, and a little
  //   4-point twinkle circles it, flashing on for half of each lap. Remembered per moon, so the UI only passes sel.
  const MST = {};
  A.moonBig = function (ctx, m, x, y, r, sel, now) {
    X = ctx; x = Math.round(x); y = Math.round(y); r = r || 9; const t = PH['moon' + m] == null ? 0 : PH['moon' + m], n = now || NOW || Date.now();
    const st = MST[m] || (MST[m] = {s: false, at: -1e9}); if (sel && !st.s) st.at = n; st.s = !!sel; const u = n - st.at, pk = sel && u < MO.pickMs;
    const q = Math.floor(per(n, 1600) / 400), b = sel ? (pk ? 1 : MPU[q]) : 0.7;
    const rr = r;                              // the bounce is pick.js's
    A.glow(ctx, x, y, rr + (sel ? 9 + (q === 2 ? 1 : 0) : 5), sel ? '#ffd45a' : P.halo, b);
    moon(x, y, rr + 1, -1, P.outK); moon(x, y, rr, t, P.moon, P.moonDk, P.moonSh); hi(x, y, rr, t);
    if (m === 45) for (let i = 0; i < MCAP.length; i++) { const c = MCAP[i]; px(x + c[0], y + c[1] - (rr - 7), P[SM[c[2]]]); }
    if (sel) ring(x, y, rr + 3, '#ffc23a');
    if (sel) { const ph = per(n, MO.twinkle) / MO.twinkle, an = ph * Math.PI * 2 - Math.PI / 2;
      if (ph < 0.5) { const sx = x + Math.round(Math.cos(an) * (rr + 6)), sy = y + Math.round(Math.sin(an) * (rr + 6)), big = ph > 0.12 && ph < 0.38;
        px(sx, sy, '#fffbea'); px(sx - 1, sy, '#ffd45a'); px(sx + 1, sy, '#ffd45a'); px(sx, sy - 1, '#ffd45a'); px(sx, sy + 1, '#ffd45a');
        if (big) { px(sx - 2, sy, '#ffd45a'); px(sx + 2, sy, '#ffd45a'); px(sx, sy - 2, '#ffd45a'); px(sx, sy + 2, '#ffd45a'); } } }
  };

  A.drawPick = function (ctx, sel, lastMins, o) {   // o.dusk: the sunset (drift 0); else the starry always-night (drift 0.55)
    X = ctx; ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = false; sel = sel || {}; o = o || NOO; clock(o.now); CALM = 1; SINK = true;
    const d = pickD = o.dusk ? 0 : A.DRIFT.starry, f0 = sel.field || 'meadow';
    P = A.palAt(d, f0); const sk = A.skyAt(d, f0), m = TS.moon || {x0: 112, y0: 128};
    scene(sel.field, true, {sky: sk, sun: d < 0.2 && TS.sun ? {x: TS.sun.x, y: TS.sun.y} : null, moon: {x: m.x0, y: m.y0, a: d < 0.2 ? 0.7 : 1}, p: d});
    if (d >= 0.2) G.stars.forEach((s, i) => star(s[0], s[1], i, 0.9));
    const t = A.PICK.tiles, f = B.unlocks ? B.unlocks.list('fields') : ['meadow'], w = f.length * t.w + (f.length - 1) * t.gap;
    f.forEach((id, i) => A.pickTile(ctx, 'field', id, Math.round((B.W - w) / 2 + i * (t.w + t.gap)), t.y, sel.field === id));
    A.PICK.moons.forEach(q => {
      A.moonBig(ctx, q.m, q.x, q.y, q.r - 1, q.m === lastMins, NOW);
      A.text(ctx, q.m, q.x, q.y + q.r + 3, {col: P.digit, out: P.numOut, k: 1});
    });
    const cf = B.comfort ? B.comfort() : null;   // comfort dimmer: the art part of the pick screen x0.8 too
    if (cf && cf.dim) { ctx.globalAlpha = 0.2; px(0, 0, '#000', B.W, B.H); ctx.globalAlpha = 1; }
  };
})(window.BB);

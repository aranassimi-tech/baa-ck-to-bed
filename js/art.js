// Baa-ck to Bed: art.js, palettes and every sprite, drawn pixel by pixel on the 130x267 canvas (Mira, Pixel Artist).
// Spec: docs/game-design.md 1-3, 7. Darkness: every colour passes BB.darkOk (max channel <= 0x70, blue largest);
// scene colours stay <= 0x50 (BB.art.sceneKey(k)); only moon*, digit and text reach up to 0x70, and they are drawn faded.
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
// BB.art.textW(str, k)    width in px.  BB.art.sheep(ctx, x, y, frame, curl, wobble, pal, walk)  BB.art.fence(ctx, id, x, y, pal)
window.BB = window.BB || {};
(function (B) {
  const PAL = B.PAL = {
    meadow: {
      sky: '#0b0d1e', skyLo: '#0d1024', hill: '#10132b', ground: '#141834', groundLo: '#10132c', grass: '#1b1f3e',
      out: '#181a30', wool: '#3a3d50', woolHi: '#45474f', woolSh: '#2a2c44', face: '#22233a', eye: '#0d0e1f',
      cap: '#2e2048', capSh: '#221838', pom: '#4a4a50', fence: '#26283e', fenceHi: '#2f3148', fenceSh: '#191b30',
      star: '#3a3f50', dust: '#383c50', tile: '#191c34', tileOn: '#2e3250',
      moon: '#5a5c6e', moonSh: '#47495e', moonDk: '#1c1f3a', halo: '#161a38', digit: '#4a4e70', text: '#4a4e70'
    },
    hilltop: {
      sky: '#0a0b1f', skyLo: '#0d0e26', hill: '#121433', ground: '#151737', groundLo: '#10112d', grass: '#1c1d41',
      out: '#18182f', wool: '#3a3c50', woolHi: '#45464f', woolSh: '#2a2b44', face: '#22223a', eye: '#0d0d1f',
      cap: '#2c2248', capSh: '#201a38', pom: '#4a4a50', fence: '#25263f', fenceHi: '#2e2f49', fenceSh: '#191a31',
      star: '#3b3d50', dust: '#383a50', tile: '#191a36', tileOn: '#2e3050',
      moon: '#5c5c70', moonSh: '#48485f', moonDk: '#1d1d3c', halo: '#17173a', digit: '#4a4a70', text: '#4a4a70'
    },
    pond: {
      sky: '#0a0e1f', skyLo: '#0c1226', hill: '#0f152c', ground: '#121a34', groundLo: '#0d1430', grass: '#18213e',
      out: '#161a2f', wool: '#393e50', woolHi: '#43484f', woolSh: '#292d44', face: '#21243a', eye: '#0c0f1f',
      cap: '#2a2648', capSh: '#1e1c38', pom: '#484c50', fence: '#24293e', fenceHi: '#2d3248', fenceSh: '#181c30',
      star: '#393f50', dust: '#363e50', tile: '#181d34', tileOn: '#2c3450', water: '#0e1530', waterHi: '#1c2540',
      moon: '#5a5e70', moonSh: '#464a5e', moonDk: '#1b203a', halo: '#151b38', digit: '#4a4f70', text: '#4a4f70'
    }
  };
  const A = B.art = {}, T = B.TUNE;
  A.sceneKey = k => !/^(moon|digit|text)/.test(k);
  const G = A.G = {ground: T.groundY, fenceX: T.fenceX, fenceH: 7, moon: {x: 100, y: 42, r: 9},
    stars: [[12, 20], [40, 52], [70, 18], [22, 90], [60, 110], [115, 80], [84, 70], [8, 140], [124, 150], [52, 30], [30, 170], [104, 120]]};
  A.PICK = {moons: T.mins.map((m, i) => ({m, x: 20 + i * 30, y: 150, r: 7})), tiles: {y: 84, w: 36, h: 26, gap: 6}, mute: {x: 118, y: 14, r: 10}};

  // ---------- pixel helpers ----------
  let X = null, P = PAL.meadow;
  const px = (x, y, c, w, h) => { X.fillStyle = c; X.fillRect(Math.round(x), Math.round(y), w || 1, h || 1); };
  // rows of chars -> pixels; map: char -> palette key; '.' is empty
  function blit(rows, x, y, map) {
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const k = map[r[i]]; if (k) px(x + i, y + j, P[k]); } });
  }
  const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  // pixel disc / moon phase. t: terminator 1 = new, 0 = half, -1 = full (lit side right). dark null = unlit side empty
  function moon(cx, cy, r, t, lit, dark, sh) {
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

  A.sheep = function (ctx, x, y, frame, curl, wob, pal, walk) {
    X = ctx; if (pal) P = pal; x = Math.round(x) - 7; y = Math.round(y); curl = curl || 0; frame = frame | 0; wob = wob || 0;
    if (curl >= 0.75) {          // curled blob, cap slid over the eyes, pom resting on its back
      blit(CURL, x, y - 7, SM);
      CAPC.forEach(q => px(x + q[0] + (q[2] === 'p' && q[0] < 6 ? Math.round(wob / 2) : 0), y + q[1], P[SM[q[2]]]));
      return;
    }
    const cf = curl > 0 ? Math.min(2, Math.floor(curl * 4)) : -1;   // folding frames 0, 1, 2
    const legs = cf < 0 ? (frame === 0 && walk ? LEGS.w : LEGS[frame] || LEGS[0]) : cf === 0 ? LEGS[2] : [];
    const by = y - 10 + (cf < 0 ? 0 : cf + 1), hdy = cf < 0 ? HEADDY[frame] || 0 : cf + 1;
    legs.forEach((r, j) => blit([r], x, by + 8 + j, SM));
    blit(BODY, x, by, SM);
    const hx = x + 10 - (cf >= 2 ? 1 : 0), hy = by + 1 + hdy;
    blit(HEAD, hx, hy, SM);
    CAP.forEach(q => px(hx + q[0] + Math.round(wob * q[3]), hy + q[1], P[SM[q[2]]]));
  };

  // ---------- fences, 7 px tall so the lowest hop still clears; each has a tiny personality ----------
  const FM = {o: 'out', F: 'fenceHi', f: 'fence', s: 'fenceSh'};
  const FENCES = {
    picket: [            // the last picket leans out, the middle one has a knot
      '.o...o.....o.',
      'oFo.oFo...oFo',
      'offfffffffffo',
      'ofo.oso..ofo.',
      'ofo.ofo..ofo.',
      'offfffffffso.',
      'oso.oso.oso..'],
    stone: [             // one stone sits proud on top
      '....oo.......',
      '.ooFFoooooo..',
      'oFffsoFFfffo.',
      'osssooosssso.',
      'oFfoFFfoFFfo.',
      'offsoffsoffso',
      'ooooooooooooo'],
    hedge: [             // a sprig sticks up
      '.......o.....',
      '..oo..oFoo...',
      '.oFFooFfFFo..',
      'oFffFffffFfo.',
      'offfffFffffo.',
      'osffsfffsffo.',
      'osssssssssso.']
  };
  A.fence = function (ctx, id, x, y, pal) {   // x centre, y ground line
    X = ctx; if (pal) P = pal; const f = FENCES[id] || FENCES.picket;
    blit(f, Math.round(x) - 6, Math.round(y) - f.length, FM);
  };

  // ---------- scene ----------
  function scene(field, withMoon) {
    const g = G.ground;
    px(0, 0, P.sky, B.W, B.H);
    px(0, 150, P.skyLo, B.W, g - 150);
    for (let j = 128; j < 150; j++) for (let i = (j & 1); i < B.W; i += 2) if (hash(i, j) < (j - 128) / 24) px(i, j, P.skyLo);   // dithered horizon haze
    for (let i = 0; i < B.W; i++) {           // far hills
      const h = field === 'hilltop' ? Math.round(16 + 10 * Math.sin(i / 21 + 0.4) + 3 * Math.sin(i / 7)) : Math.round(6 + 4 * Math.sin(i / 17 + 1) + 2 * Math.sin(i / 6));
      px(i, g - h, P.hill, 1, h);
    }
    px(0, g, P.ground, B.W, B.H - g);
    px(0, g + 30, P.groundLo, B.W, B.H - g - 30);
    for (let i = 0; i < B.W; i += 2) px(i + (i >> 1 & 1), g + 29, P.groundLo);
    const pond = field === 'pond';
    if (pond) {
      px(16, g + 40, P.water, 98, 22); px(20, g + 38, P.water, 90, 26);
      for (let k = 0; k < 6; k++) px(98 - (k & 1) + (k % 3), g + 43 + k * 3, P.waterHi, 3 - (k & 1), 1);   // moon glint
    }
    for (let k = 0; k < 26; k++) {           // grass tufts
      const tx = Math.floor(hash(k, 3) * 124) + 2, ty = g + 4 + Math.floor(hash(k, 7) * 70);
      if (pond && ty > g + 34 && ty < g + 67 && tx > 14 && tx < 116) continue;
      px(tx, ty, P.grass); px(tx + 2, ty, P.grass); px(tx + 1, ty - 1, P.grass);
    }
    if (withMoon) { const m = G.moon; moon(m.x, m.y, m.r, 0.35, P.moon, null, P.moonSh); }
  }
  function star(x, y, i, a) {               // stars never twinkle; every 4th has a faint cross
    if (!(a > 0)) return; a = Math.min(1, a); X.globalAlpha = a; px(x, y, P.star);
    if (i % 4 === 0) { X.globalAlpha = a * 0.4; px(x - 1, y, P.star); px(x + 1, y, P.star); px(x, y - 1, P.star); px(x, y + 1, P.star); }
    X.globalAlpha = 1;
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
    '?': [6, 1, 2, 0, 2], '-': [0, 0, 7, 0, 0],
    '.': [0, 0, 0, 0, 4], ',': [0, 0, 0, 0, 4, 4], '!': [4, 4, 4, 0, 4], "'": [4, 4], ':': [0, 4, 0, 4, 0]   // 1 px wide (left column)
  };
  const W1 = {'.': 1, ',': 1, '!': 1, "'": 1, ':': 1}, W2 = {i: 1, l: 1};
  const gw = c => c === ' ' ? 2 : W1[c] ? 1 : W2[c] ? 2 : 3;
  A.textW = (s, k) => { let w = 0; for (const c of String(s)) w += gw(c) + 1; return Math.max(0, w - 1) * (k || 1); };
  A.text = function (ctx, s, x, y, o) {
    o = o || {}; s = String(s); const k = o.k || 1;
    let cx = Math.round(o.align === 'left' ? x : x - A.textW(s, k) / 2); y = Math.round(y);
    ctx.globalAlpha = o.a == null ? 1 : Math.min(1, o.a); ctx.fillStyle = o.col || P.digit;
    for (const c of s) {
      const g = FONT[c] || FONT[c.toUpperCase()] || (c === ' ' ? null : FONT['?']), sh = W2[c] ? 1 : 0;
      if (g) g.forEach((r, j) => { for (let i = 0; i < 3; i++) if (r >> (2 - i) & 1) ctx.fillRect(cx + (i - sh) * k, y + j * k, k, k); });
      cx += (gw(c) + 1) * k;
    }
    ctx.globalAlpha = 1;
  };

  // ---------- stardust ripple: a dotted ring of dust with a faint centre ----------
  function ripple(r) {
    if (!(r.a > 0)) return; const n = Math.max(6, Math.round(r.r * 1.4)), a = Math.min(1, r.a);
    X.globalAlpha = a;
    for (let i = 0; i < n; i++) {
      const t = (i + hash(i, 11) * 0.6) / n * Math.PI * 2, rr = r.r + (hash(i, 5) - 0.5) * 1.5;
      px(r.x + Math.cos(t) * rr, r.y + Math.sin(t) * rr, P.dust);
    }
    X.globalAlpha = a * 0.5; px(r.x, r.y, P.dust); X.globalAlpha = 1;
  }

  // ---------- icons ----------
  const PH = {moon10: 0.45, moon20: 0, moon30: -0.5, moon45: -1};
  const MCAP = [[-6, -5, 'p'], [-5, -5, 'p'], [-4, -6, 'p'], [-3, -6, 'p'], [-2, -7, 'p'], [-1, -7, 'p'], [0, -7, 'p'],
    [-4, -7, 'c'], [-3, -7, 'c'], [-3, -8, 'c'], [-2, -8, 'c'], [-1, -8, 'C'], [-2, -9, 'c'], [-1, -9, 'C'], [0, -9, 'C'], [0, -10, 'c'],
    [1, -10, 'C'], [2, -10, 'C'], [3, -9, 'C'], [4, -9, 'C'], [5, -9, 'p'], [6, -9, 'p'], [5, -8, 'p'], [6, -8, 'p']];
  A.icon = function (name, ctx, x, y, a) {
    X = ctx; ctx.globalAlpha = a == null ? 1 : a; x = Math.round(x); y = Math.round(y);
    if (PH[name] != null) {
      moon(x, y, 7, PH[name], P.moon, P.moonDk, P.moonSh);
      if (name === 'moon45') MCAP.forEach(q => px(x + q[0], y + q[1], P[SM[q[2]]]));
    } else if (name === 'halo') moon(x, y, 11, -1, P.halo);
    else if (name === 'mute' || name === 'sound') {
      px(x - 5, y - 1, P.digit, 2, 3);
      for (let i = 0; i < 3; i++) px(x - 3 + i, y - 1 - i, P.digit, 1, 3 + 2 * i);
      if (name === 'mute') for (let i = 0; i < 4; i++) { px(x + 2 + i, y - 2 + i, P.digit); px(x + 5 - i, y - 2 + i, P.digit); }
      else { px(x + 2, y, P.digit); px(x + 4, y - 2, P.digit, 1, 5); }
    }
    ctx.globalAlpha = 1;
  };

  // ---------- full view ----------
  const ns = () => (B.night && B.night.state && B.night.state()) || {}, sv = () => (B.save ? B.save.get().sel : {}) || {};
  A.draw = function (ctx, v) {
    X = ctx; ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = false;
    const field = v.field || ns().field || sv().field || 'meadow', fence = v.fence || ns().fence || sv().fence || 'picket';
    P = PAL[((B.CATALOG.fields.find(o => o.id === field) || {}).pal) || field] || PAL.meadow;
    scene(field, true);
    (v.stars || []).forEach((s, i) => star(s.x, s.y, s.k == null ? i : s.k, s.a));   // k keeps each star's cross
    if (v.stage !== 'title') A.fence(ctx, fence, G.fenceX, G.ground, P);   // the title sheep sleeps alone
    const s = v.sheep; if (s) A.sheep(ctx, s.x, s.y, s.frame, s.curl, s.wobble, P, s.walk);
    const dim = v.dim == null ? 1 : v.dim;
    if (dim < 1) { ctx.globalAlpha = 1 - dim; px(0, 0, '#000', B.W, B.H); ctx.globalAlpha = 1; }
    (v.ripples || []).forEach(ripple);
    (v.nums || []).forEach(n => { if (!(n.a > 0)) return; const h = Math.ceil(A.textW(n.text) / 2) + 1;   // keep the whole string on screen
      A.text(ctx, n.text, h * 2 >= B.W ? B.W / 2 : Math.max(h, Math.min(B.W - h, n.x)), n.y, {a: n.a, col: P.digit}); });
    if (v.line && v.line.text && v.line.a > 0) {        // goodnight line, wrapped under the moon
      const rows = [''];
      String(v.line.text).split(' ').forEach(w => { const t = rows[rows.length - 1] ? rows[rows.length - 1] + ' ' + w : w;
        if (A.textW(t) > 122 && rows[rows.length - 1]) rows.push(w); else rows[rows.length - 1] = t; });
      const x0 = Math.round((B.W - A.textW(rows[0])) / 2);   // left-aligned at the full line's start so letters don't shift as they appear
      rows.forEach((r, i) => A.text(ctx, r, x0, 120 + i * 9, {a: v.line.a, col: P.text, align: 'left'}));
    }
    if (v.fade > 0) { ctx.globalAlpha = Math.min(1, v.fade); px(0, 0, '#000', B.W, B.H); ctx.globalAlpha = 1; }
  };

  A.drawPick = function (ctx, sel, lastMins) {
    X = ctx; ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = false; sel = sel || {};
    const pal = id => PAL[((B.CATALOG.fields.find(o => o.id === id) || {}).pal) || id] || PAL.meadow;
    P = pal(sel.field || 'meadow');
    scene(sel.field, false);
    G.stars.forEach((s, i) => star(s[0], s[1], i, 0.8));
    const t = A.PICK.tiles, f = B.unlocks ? B.unlocks.list('fields') : ['meadow'], w = f.length * t.w + (f.length - 1) * t.gap;
    f.forEach((id, i) => {                 // a tiny framed night of each unlocked field: moon, stars, fence, sheep
      const tp = P, q = P = pal(id), ox = Math.round((B.W - w) / 2 + i * (t.w + t.gap)), oy = t.y, gb = oy + t.h - 8;
      px(ox, oy, q.sky, t.w, t.h); px(ox, gb, q.ground, t.w, 8);
      moon(ox + t.w - 7, oy + 6, 3, 0.35, q.moonSh);
      px(ox + 5, oy + 4, q.star); px(ox + 14, oy + 9, q.star); px(ox + 21, oy + 3, q.star);
      const fx = ox + 22; [-2, 0, 2].forEach(d => px(fx + d, gb - 4, q.fence, 1, 4)); px(fx - 3, gb - 3, q.fence, 7, 1);
      px(ox + 7, gb - 5, q.out, 7, 1); px(ox + 6, gb - 4, q.wool, 8, 3); px(ox + 7, gb - 5, q.woolHi, 5, 1);
      px(ox + 13, gb - 5, q.face, 2, 2); px(ox + 13, gb - 6, q.cap, 2, 1); px(ox + 11, gb - 6, q.pom);
      px(ox + 7, gb - 1, q.face); px(ox + 12, gb - 1, q.face);
      const c = sel.field === id ? q.tileOn : q.tile;
      px(ox - 1, oy - 1, c, t.w + 2, 1); px(ox - 1, oy + t.h, c, t.w + 2, 1); px(ox - 1, oy, c, 1, t.h); px(ox + t.w, oy, c, 1, t.h);
      P = tp;
    });
    A.PICK.moons.forEach(o => {
      if (o.m === lastMins) A.icon('halo', ctx, o.x, o.y);
      A.icon('moon' + o.m, ctx, o.x, o.y);
      A.text(ctx, o.m, o.x, o.y + 12, {a: 0.5, col: P.digit});
    });
  };
})(window.BB);

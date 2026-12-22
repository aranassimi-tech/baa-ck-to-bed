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
  const A = B.art = {v11: true, v13: true}, T = B.TUNE;   // v11: art draws view.dream, view.jar, sky, sun (night.js skips its own)
  A.sceneKey = k => !/^(moon|digit|text)/.test(k);
  const G = A.G = {ground: T.groundY, fenceX: T.fenceX, fenceH: 7, moon: {x: 100, y: 42, r: 9},
    stars: [[12, 20], [40, 52], [70, 18], [22, 90], [60, 110], [115, 80], [84, 70], [8, 140], [124, 150], [52, 30], [30, 170], [104, 120]]};
  // v2.1: kept in step with U.PICK at the top of js/ui/pick.js (art keys win there), so both name the same layout
  A.PICK = {comfort: {x: 11, y: 11, s: 17}, mute: {x: 119, y: 11, s: 17}, cal: {x: 35, y: 11, gap: 10},
    tiles: {y: 34, w: 34, h: 26, gap: 5}, fences: {y: 66, w: 24, h: 23, gap: 4}, pad: 5,
    moons: T.mins.map((m, i) => ({m, x: 17 + i * 32, y: 122, r: 9})), hit: {w: 11, up: 11, dn: 21}, go: {x: 65, y: 168, w: 70, h: 22},
    barn: {x: 18, y: 214, s: 30, k: 2}, jar: {x: 112, y: 214, s: 30, k: 2}, F: {c: '#1e2244', e: '#3a3f70', on: '#5e5880'}};

  // ---------- pixel helpers ----------
  let X = null, P = PAL.meadow;
  let RIM = null;                            // while set, every painted pixel is recorded so a rim light can find left edges
  const px = (x, y, c, w, h) => { x = Math.round(x); y = Math.round(y); w = w || 1; h = h || 1; X.fillStyle = c; X.fillRect(x, y, w, h);
    if (RIM) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) RIM.add((x + i + 512) * 1024 + y + j); };
  function rimmed(sk, fn) {                 // 8.1.7: 1 px dusk light on the left (sun) edge of whatever fn draws
    if (!sk || !sk.rim || !(sk.rimA > 0)) return fn();
    RIM = new Set(); fn(); const s = RIM; RIM = null; X.globalAlpha = Math.min(1, sk.rimA); X.fillStyle = sk.rim;
    s.forEach(k => { if (!s.has(k - 1024)) X.fillRect((k >> 10) - 512, k & 1023, 1, 1); }); X.globalAlpha = 1;
  }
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

  // o (optional): {sit: 0 stand | 1 plop | 2 sitting, capDrop: 1 cap on | 0 no cap | 0..1 cap floating down onto the head}
  A.sheep = function (ctx, x, y, frame, curl, wob, pal, walk, o) {
    X = ctx; if (pal) P = pal; x = Math.round(x) - 7; y = Math.round(y); curl = curl || 0; frame = frame | 0; wob = wob || 0; o = o || {};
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
      blit(HEAD, hx, hy, SM); capAt(hx, hy, wob, cd);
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
    legs.forEach((r, j) => blit([r], x, by + 8 + j, SM));
    blit(BODY, x, by, SM);
    const hx = x + 10 - (cf >= 2 ? 1 : 0), hy = by + 1 + hdy;
    blit(HEAD, hx, hy, SM);
    capAt(hx, hy, wob, curl > 0 ? 1 : cd);
  };
  function capAt(hx, hy, wob, cd) {          // the nightcap; while cd < 1 it drifts down from 14 px above with a small sway
    if (!(cd > 0)) return;
    if (cd >= 1) { CAP.forEach(q => px(hx + q[0] + Math.round(wob * q[3]), hy + q[1], P[SM[q[2]]])); return; }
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

  // ---------- dusk (spec 8.1): the field palette tinted by view.sky ----------
  const TS = T.sky || {}, GOLD = (T.play && T.play.gold) || {wool: '#5a4428', woolHi: '#664a2c', woolSh: '#46341f'};
  let tcKey = '', tcPal = null;
  function tinted(sk, p) {                  // ground tint replaces ground; hill, grass, groundLo, fence* mixed toward it; wool warmed
    if (!sk || !B.mix) return P;
    const key = P.sky + sk.ground + (p * 50 | 0); if (key === tcKey) return tcPal;
    const Q = Object.assign({}, P), M = TS.mix || {}, s = 1 - B.smooth(TS.duskEnd || 0.55, 0.8, p), g = sk.ground;
    Q.ground = g;
    [['hill', M.hill], ['grass', M.grass], ['groundLo', M.groundLo], ['fence', M.fence], ['fenceHi', M.fence], ['fenceSh', M.fence]]
      .forEach(([k, m]) => { Q[k] = B.mix(P[k], g, (m || 0) * s); });
    const wk = (TS.woolK || 0) * (1 - B.smooth(0, TS.woolTo || 0.35, p));
    if (wk > 0) ['wool', 'woolHi', 'woolSh'].forEach(k => { Q[k] = B.mix(P[k], g, wk); });
    tcKey = key; return (tcPal = Q);
  }
  const goldPal = q => Object.assign({}, q, {wool: GOLD.wool, woolHi: GOLD.woolHi, woolSh: GOLD.woolSh});
  // golden stars at the jar's bottom: sun gold in the dusk, a warm grey (night-legal) from duskEnd
  const goldAt = (p, k) => { const n = k ? P.goldNHi : P.goldN, d = k ? GOLD.woolHi : GOLD.wool;
    return p >= (TS.duskEnd || 0.55) || !B.mix ? n : B.mix(d, n, B.smooth(0.35, TS.duskEnd || 0.55, p)); };

  // ---------- scene ----------
  // o: {sky, sun, moon: {x, y, a}} (dusk); without o.sky the build-4 night (sky, skyLo, haze)
  function scene(field, withMoon, o) {
    o = o || {}; const g = G.ground, sk = o.sky;
    if (sk) {                                 // three flat bands with a 2-row checker at each edge
      const b = TS.bands || [0, 60, 110, 150];
      px(0, 0, sk.zen, B.W, b[1]); px(0, b[1], sk.mid, B.W, b[2] - b[1]); px(0, b[2], sk.hor, B.W, g - b[2]);
      [[b[1], sk.zen, sk.mid], [b[2], sk.mid, sk.hor]].forEach(([y, up, lo]) => { if (up === lo) return;
        for (let i = 0; i < B.W; i += 2) { px(i, y - 1, lo); px(i + 1, y, up); } });
    } else {
      px(0, 0, P.sky, B.W, B.H);
      px(0, 150, P.skyLo, B.W, g - 150);
      for (let j = 128; j < 150; j++) for (let i = (j & 1); i < B.W; i += 2) if (hash(i, j) < (j - 128) / 24) px(i, j, P.skyLo);   // dithered horizon haze
    }
    if (o.sun) sun(o.sun.x, o.sun.y);         // behind the hills, so it sets into them
    if (withMoon) { const m = o.moon || {x: G.moon.x, y: G.moon.y, a: 1};
      if (m.a > 0) { X.globalAlpha = Math.min(1, m.a); moon(Math.round(m.x), Math.round(m.y), G.moon.r, 0.35, P.moon, null, P.moonSh); X.globalAlpha = 1; } }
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
      if (o.sun) for (let k = 0; k < (TS.sun.streaks || 3); k++) px(o.sun.x - 3 + (k & 1) * 2, g + 41 + k * 4, TS.sun.rim, 5 - k, 1);   // sun streaks
      for (let k = 0; k < 6; k++) px(98 - (k & 1) + (k % 3), g + 43 + k * 3, P.waterHi, 3 - (k & 1), 1);   // moon glint
    }
    for (let k = 0; k < 26; k++) {           // grass tufts
      const tx = Math.floor(hash(k, 3) * 124) + 2, ty = g + 4 + Math.floor(hash(k, 7) * 70);
      if (pond && ty > g + 34 && ty < g + 67 && tx > 14 && tx < 116) continue;
      px(tx, ty, P.grass); px(tx + 2, ty, P.grass); px(tx + 1, ty - 1, P.grass);
    }
  }
  function sun(x, y) {                       // 8.1.4: flat core, 1 px rim, no rays, no glow
    const S = TS.sun; moon(Math.round(x), Math.round(y), S.r, -1, S.rim); moon(Math.round(x), Math.round(y), S.r - 1, -1, S.core);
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
    if (!(a > 0)) return; lines = lines || pts.slice(1).map((q, i) => [i, i + 1]); X.globalAlpha = Math.min(1, a) * 0.22;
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
    P = PAL[((B.CATALOG.fields.find(o => o.id === f) || {}).pal) || f] || PAL.meadow;
    scene(f, true); G.stars.forEach((s, i) => star(s[0], s[1], i, 0.3));
    a = a == null ? 0.8 : a; skyExtras((stars || []).map((s, i) => Object.assign({}, s, {a: s.a == null ? a : s.a, k: s.k == null ? 12 + i : s.k})));
  };

  // ---------- dream star (8.2.1): a 3 px moon-pale cross (golden ones sun-gold); shrinks to 1 px as it glides into the jar ----------
  function dream(d) {
    if (!(d.a > 0)) return; const a = Math.min(1, d.a), x = Math.round(d.x), y = Math.round(d.y);
    const c = d.gold ? GOLD.woolHi : P.moon, e = d.gold ? GOLD.wool : P.moonSh;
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
      if (i % 3 < 2 && r % 3 < 2) px(x + 1 + i, j, k < ng ? goldAt(p, (i + r) & 1) : P.star); else px(x + 1 + i, j, P.jarFill);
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
      ZZ.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === '1') ctx.fillRect(x0 + i * k, y0 + j * k - (i > 5 ? k : 0), k, k); });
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
  A.CREAM = '#664a46';                       // v1.3 dusk number colour (darkOk dusk), mixed to P.digit by duskEnd

  // ---------- flock (9.5): sleeping curled sheep on the ground, one per night, caps plain / striped / gold / star ----------
  // 12 bottom spots, filled in this order; clear of the Zz button (30-100, 157-179) and the barn / jar corner frames (3-33 and 97-127, 199-229)
  const FLOCK = A.FLOCK = [[50, 212], [80, 212], [65, 226], [42, 240], [88, 240], [14, 250], [116, 250], [65, 252], [36, 264], [94, 264],
    [12, 266], [118, 266]];
  const CAPV = {plain: null, striped: 1, gold: 1, star: 1};
  A.flock = function (ctx, list, where) {
    X = ctx; ctx.imageSmoothingEnabled = false; (list || []).slice(0, 12).forEach((o, i) => {
      const f = FLOCK[i], x = f[0] - 7, y = f[1], cap = CAPV[o.cap] ? o.cap : 'plain';
      ctx.globalAlpha = 0.85; blit(CURL, x, y - 7, SM);
      // a tall floppy nightcap over the head (rows y-7..y-11, tip up-left) so each style reads by shape at phone size
      const C1 = P.cap, C2 = P.capSh, gold = cap === 'gold';
      const rows = [[-7, 8, 5, 'brim'], [-8, 8, 4], [-9, 7, 4], [-10, 6, 3], [-11, 5, 2]];
      rows.forEach(([dy, x0, w, k], j) => { for (let i = 0; i < w; i++) {
        let c = k ? P.pom : i === w - 1 ? C2 : C1;
        if (gold && !k) c = i === w - 1 ? P.goldN : P.goldNHi;
        if (cap === 'striped' && (dy === -9 || dy === -11)) c = P.pom;   // two light bands
        px(x + x0 + i, y + dy, c); } });
      if (cap === 'gold') { px(x + 2, y - 12, P.goldPom, 3, 3); }                     // a big bright tip pom
      else if (cap === 'star') { px(x + 3, y - 11, P.moon); [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(d => px(x + 3 + d[0], y - 11 + d[1], P.moonSh)); }   // a tiny star for a pom
      else { px(x + 3, y - 11, P.pom, 2, 2); }
    }); ctx.globalAlpha = 1;
  };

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
    else if (name === 'cal') {                // a = filled (true/false); 6th arg i 0..6 = phase, crescent to full
      const i = arguments[5] == null ? 6 : arguments[5], t = 0.7 - 1.7 * i / 6; ctx.globalAlpha = 1;
      if (a) moon(x, y, 3, t, P.moon, P.moonDk, null);
      else { ctx.globalAlpha = 0.6; moon(x, y, 3, -1, P.moonDk); ctx.globalAlpha = 0.35; ring(x, y, 3, P.moonSh); }
    } else if (name === 'comfort') {          // gear-moon: a dark gear disc with eight chunky teeth, a crescent inside
      for (let k = 0; k < 8; k++) { const t = k * Math.PI / 4; px(x + Math.round(Math.cos(t) * 6) - 1, y + Math.round(Math.sin(t) * 6) - 1, P.digit, 2, 2); }
      moon(x, y, 6, -1, P.digit); moon(x, y, 5, -1, P.moonDk); moon(x, y, 4, 0.3, P.digit, null, null);
    } else if (name === 'dim') {              // a moon half under a veil
      moon(x, y, 5, -1, P.moonDk); moon(x, y, 5, 0, P.digit); ring(x, y, 5, P.digit);
    } else if (name === 'night') {            // a crescent and two stars: always night, no sunset
      moon(x + 1, y, 6, 0.25, P.digit); px(x - 5, y - 4, P.digit); px(x - 4, y + 4, P.digit);
    } else if (name === 'breath') {           // lungs: windpipe, two lobes
      ['.....#.....', '...#.#.#...', '..##.#.##..', '.###...###.', '.###...###.', '####...####', '####...####', '.###...###.', '..##...##..']
        .forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === '#') px(x - 5 + i, y - 5 + j, P.digit); });
    } else if (/^vol[012]$/.test(name)) {      // speaker with 1, 2 or 3 bars
      const n = +name[3] + 1; px(x - 5, y - 1, P.digit, 2, 3);
      for (let i = 0; i < 3; i++) px(x - 3 + i, y - 1 - i, P.digit, 1, 3 + 2 * i);
      for (let i = 0; i < n; i++) px(x + 2 + i * 2, y - 1 - i, P.digit, 1, 3 + 2 * i);
    }
    else if (name === 'jar') {                // pick screen: the same jar, a size up, filled from the save
      const sv = B.save ? B.save.get() : {}, cap = (T.play && T.play.jar.cap) || 24;
      jar(x - 5, y + 7, 11, 14, (sv.jar || 0) / cap, Math.min(sv.jar || 0, sv.jarGold || 0) / cap, 0);
    }
    else if (name === 'mute' || name === 'sound') {
      px(x - 5, y - 1, P.digit, 2, 3);
      for (let i = 0; i < 3; i++) px(x - 3 + i, y - 1 - i, P.digit, 1, 3 + 2 * i);
      if (name === 'mute') for (let i = 0; i < 4; i++) { px(x + 2 + i, y - 2 + i, P.digit); px(x + 5 - i, y - 2 + i, P.digit); }
      else { px(x + 2, y, P.digit); px(x + 4, y - 2, P.digit, 1, 5); }
    }
    ctx.globalAlpha = 1;
  };

  // pick.js hook: the pick-size jar centred on x, y; fill and gold shares of jar.cap; a alpha
  A.jar = function (ctx, x, y, fill, gold, a) {
    X = ctx; ctx.globalAlpha = a == null ? 1 : Math.min(1, a); jar(Math.round(x) - 7, Math.round(y) + 7, 14, 14, fill, gold, 0); ctx.globalAlpha = 1;
  };

  // ---------- full view ----------
  const ns = () => (B.night && B.night.state && B.night.state()) || {}, sv = () => (B.save ? B.save.get().sel : {}) || {};
  A.draw = function (ctx, v) {
    X = ctx; ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = false;
    const field = v.field || ns().field || sv().field || 'meadow', fence = v.fence || ns().fence || sv().fence || 'picket';
    P = PAL[((B.CATALOG.fields.find(o => o.id === field) || {}).pal) || field] || PAL.meadow;
    const sk = v.sky || null, nt = !!(v.night || (v.night == null && B.comfort && B.comfort().night && v.stage !== 'title')),
      p = nt ? Math.max(v.p || 0, TS.duskEnd || 0.55) : v.p || 0; P = tinted(sk, p);   // always-night: the night side of every dusk mix
    scene(field, true, {sky: sk, sun: sk && v.sun, moon: v.moon, p});
    const st = v.stars || [];
    st.forEach((s, i) => { if (!s.c) star(s.x, s.y, s.k == null ? i : s.k, s.a); });   // k keeps each star's cross
    skyExtras(st.filter(s => s.c));            // constellations and plain extra stars (after index 11)
    const J = T.play && T.play.jar;
    if (v.stage !== 'title') {                 // the title sheep sleeps alone
      rimmed(sk, () => A.fence(ctx, fence, G.fenceX, G.ground, P));
      if (J && v.jar) rimmed(sk, () => jar(J.x, J.y, J.w, J.h, v.jar.fill, v.jar.gold, p));
    }
    const s = v.sheep;
    if (s) { const q = P, gp = s.kind === 'gold' ? goldPal(q) : q;
      rimmed(sk, () => A.sheep(ctx, s.x, s.y, s.frame, s.curl, s.wobble, gp, s.walk, {sit: s.sit, capDrop: s.capDrop})); P = q;
      if (s.ring > 0 && s.ring < 1) { const k = 1 - s.ring;   // ring 1 -> 0: an amber dust ring opens out and fades
        ripple({x: s.x, y: s.y - 6, r: 4 + 10 * k, a: 0.55 * s.ring * Math.min(1, k * 6)}, GOLD.woolHi); } }
    (v.dream || []).forEach(dream);
    const dm = v.dimmer > 0 && v.dimmer < 1 ? v.dimmer : 1, dim = (v.dim == null ? 1 : v.dim) * dm;   // comfort dimmer x0.8 on top of dim(p)
    if (dim < 1) { ctx.globalAlpha = 1 - dim; px(0, 0, '#000', B.W, B.H); ctx.globalAlpha = 1; }
    (v.ripples || []).forEach(r => ripple(r));
    const ns_ = sk && B.mix ? B.smooth(0, TS.duskEnd || 0.55, p) : 1, nc = ns_ < 1 ? B.mix(A.CREAM, P.digit, ns_) : P.digit;   // v1.3: warm cream at dusk -> night grey-blue
    const na = 1 + 0.8 * (1 - ns_);            // the cream sits close to the horizon's luma, so it is drawn more opaque at dusk (never past the key colour)
    (v.nums || []).forEach(n => { if (!(n.a > 0)) return; const k = 2, na_ = Math.min(1, n.a * na), h = Math.ceil(A.textW(n.text, k) / 2) + 1;   // keep the whole string on screen; numbers at 2x
      A.text(ctx, n.text, h * 2 >= B.W ? B.W / 2 : Math.max(h, Math.min(B.W - h, n.x)), n.y, {a: na_ * dm, col: nc, k,
        out: ns_ < 1 && na_ > 0.25 ? P.numOut : null, outA: 0.5 * (1 - ns_) * na_ * Math.min(1, (na_ - 0.25) / 0.35)}); });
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
  //   sel true = selected frame, 'locked' = silhouette. Night palette of the field (fences on the meadow).
  A.pickTile = function (ctx, kind, id, x, y, sel) {
    X = ctx; const t = A.PICK.tiles, tp = P, fid = kind === 'field' ? id : 'meadow';
    let q = PAL[((B.CATALOG.fields.find(o => o.id === fid) || {}).pal) || fid] || PAL.meadow;
    if (sel === 'locked') { q = Object.assign({}, q); for (const k in q) if (k !== 'sky' && k !== 'tile') q[k] = '#141630'; }
    P = q; x = Math.round(x); y = Math.round(y); const gb = y + t.h - 7;
    px(x, y, q.sky, t.w, t.h); px(x, gb, q.ground, t.w, 7);
    if (kind === 'field') {
      if (id === 'hilltop') { for (let i = 0; i < t.w; i++) { const h = Math.round(9 - Math.abs(i - 14) * 0.55); if (h > 0) px(x + i, gb - h, q.hill, 1, h); }
        px(x + 14, gb - 12, q.hill, 1, 4); px(x + 12, gb - 15, q.hill, 5, 3); px(x + 13, gb - 16, q.hill, 3, 1); }   // tall hill and its tree
      else if (id === 'pond') { px(x + 3, gb + 1, q.out, t.w - 6, 5); px(x + 4, gb, q.out, t.w - 8, 7); px(x + 4, gb + 1, q.waterHi, t.w - 8, 5);
        px(x + 5, gb, q.waterHi, t.w - 10, 7); for (let i = 6; i < t.w - 6; i += 4) px(x + i, gb + 3, q.water, 2, 1);
        px(x + t.w - 9, gb + 2, q.moonSh, 3, 1); px(x + t.w - 8, gb + 4, q.moonSh, 2, 1); [3, 7, 30].forEach(d => px(x + d, gb - 3, q.grass, 1, 4)); }   // pond with a rim, moon glint, reeds
      else { for (let i = 0; i < t.w; i++) { const h = Math.round(2 + 1.5 * Math.sin(i / 5 + 1)); px(x + i, gb - h, q.hill, 1, h); } }   // soft meadow swell
      moon(x + t.w - 7, y + 6, 3, 0.35, q.moonSh);
      px(x + 5, y + 4, q.star); px(x + 14, y + 8, q.star); px(x + 21, y + 3, q.star);
      px(x + 5, gb - 4, q.out, 7, 1); px(x + 4, gb - 3, q.wool, 8, 3); px(x + 5, gb - 4, q.woolHi, 5, 1);   // a tiny sheep
      px(x + 11, gb - 4, q.face, 2, 2); px(x + 11, gb - 5, q.cap, 2, 1); px(x + 9, gb - 5, q.pom); px(x + 5, gb, q.face); px(x + 10, gb, q.face);
    } else {
      A.fence(ctx, id, x + (t.w >> 1), gb, q);   // the fence itself, full size, on a strip of night grass
      px(x + 3, y + 5, q.star); px(x + t.w - 6, y + 4, q.star);
    }
    const c = sel === true ? q.tileOn : PAL.meadow.tile;
    px(x - 1, y - 1, c, t.w + 2, 1); px(x - 1, y + t.h, c, t.w + 2, 1); px(x - 1, y, c, 1, t.h); px(x + t.w, y, c, 1, t.h);
    P = tp;
  };

  A.drawPick = function (ctx, sel, lastMins, o) {   // o.dusk: the p = 0 sky (sun on the horizon, faint low moon, no stars)
    X = ctx; ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = false; sel = sel || {}; o = o || {};
    const pal = id => PAL[((B.CATALOG.fields.find(o => o.id === id) || {}).pal) || id] || PAL.meadow;
    P = pal(sel.field || 'meadow');
    const dk = !!(o.dusk && B.skyAt && TS.sun);
    if (dk) { const sk = B.skyAt(0, P), m = TS.moon; P = tinted(sk, 0);
      scene(sel.field, true, {sky: sk, sun: {x: TS.sun.x, y: TS.sun.y}, moon: {x: m.x0, y: m.y0, a: m.a0}}); }
    else { scene(sel.field, false); G.stars.forEach((s, i) => star(s[0], s[1], i, 0.8)); }
    const t = A.PICK.tiles, f = B.unlocks ? B.unlocks.list('fields') : ['meadow'], w = f.length * t.w + (f.length - 1) * t.gap;
    f.forEach((id, i) => A.pickTile(ctx, 'field', id, Math.round((B.W - w) / 2 + i * (t.w + t.gap)), t.y, sel.field === id));
    A.PICK.moons.forEach(o => {
      if (o.m === lastMins) A.icon('halo', ctx, o.x, o.y);
      else if (dk) moon(o.x, o.y, 9, -1, P.halo);   // dusk: each moon sits in a small dark disc, so the sun reads as behind it
      A.icon('moon' + o.m, ctx, o.x, o.y);
      A.text(ctx, o.m, o.x, o.y + 12, {a: 0.5, col: P.digit});
    });
    const cf = B.comfort ? B.comfort() : null;   // comfort dimmer: the art part of the pick screen x0.8 too
    if (cf && cf.dim) { ctx.globalAlpha = 0.2; px(0, 0, '#000', B.W, B.H); ctx.globalAlpha = 1; }
  };
})(window.BB);

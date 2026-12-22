// Baa-ck to Bed: farmart.js, the Career Mode farm drawn pixel by pixel (Mira, Pixel Artist). Spec: docs/game-design.md 10.2, 10.5, 10.6.
// Loads after art.js (uses BB.art.text, BB.skyAt, BB.mix). Kai (Animator): draw() animates from o.now (see 'motion'); o.f / o.lambs / o.sheep pin frames.
//
// Look (10.2, [Q2] recommended): a soft overcast day (no white, max channel <= TUNE.farm.look.maxCh 0x90, luma <= look.luma 0x70),
//   from eve.dusk (19:00 local) the 8.1.2 p 0 dusk stop, from eve.purple (21:00) the p 0.35 purple stop; after midnight purple too,
//   day again from lockHour (05:00). Evening colours pass BB.darkOk(.., 0, true).
// BB.farmart.pal(now) -> {key: '#rrggbb'}   palette for the local hour of now (ms); .mode 'day' | 'dusk' | 'purple'
// BB.farmart.L            layout (logical px): barn, wheel, dog, mill, loom, lambs [[x, y] x10], flock [[x, y] x12], hud, tabs
// BB.farmart.draw(ctx, o) the whole farm: o = {now, own {lamb, dog, wheel, mill, loom}, flock [{cap}], gold, scarves, shut,
//   f {dog, wheel, mill, loom, lamb: [..], sheep: [..]} frame numbers, lambs [[x, y, flip]] / sheep [[x, y, flip]] position overrides}
// Sprites, all (ctx, x, y, ...) with x, y = bottom-left on the ground line unless noted, using the palette of the last pal()/draw():
//   barn(ctx, x, y, shut)            shut: doors closed, loft window a sleeping eye
//   dog(ctx, x, y, frame, scarf)     frame 0 | 1: breath out / in (back rises 1 px)
//   wheel(ctx, x, y, frame)          frame 0-3: the spokes turn 22.5 deg a step (4 frames = a quarter turn, the wheel looks the same)
//   mill(ctx, x, y, frame)           frame 0-3: the sails turn 22.5 deg a step
//   loom(ctx, x, y, frame)           x, y = top-left; frame 0-3: the shuttle's place along the threads; Kai bobs y for the drift
//   lamb(ctx, x, y, frame, flip, scarf)          x = centre; frame 0 | 1 leg step; flip true faces left
//   sheep(ctx, x, y, frame, cap, gold, flip)     grazing dream sheep, x = centre; frame 0 head down | 1 head up chewing;
//                                                cap 'plain' | 'striped' | 'gold' | 'star'; gold > 0 adds a fleece shimmer
//   tuft(ctx, x, y, t)               x, y = touch point; t 0..1: pops up, rises 3 px and fades (the "+n" is the UI's, use ink)
// BB.farmart.icon(name, ctx, x, y, a)   centred, ~12 px: wool, rate, moon (back), helpers, fields, flock, lamb, dog, wheel, mill, loom,
//   fleece, cap, scarf, rested (moon in a nightcap), pip / pipOff, lock, barn / barnShut (pick-screen door, night-legal colours)
window.BB = window.BB || {};
(function (B) {
  const F = B.farmart = {}, T = B.TUNE, FT = (T && T.farm) || {eve: {dusk: 19, purple: 21}, lockHour: 5, look: {maxCh: 0x90, luma: 0x70}};
  let X = null;
  const DAY = {
    skyHi: '#5e6880', sky: '#646c7e', skyLo: '#686e7c', cloud: '#6a6e7e', cloudSh: '#5c6272',
    hillFar: '#4c5a5c', hill: '#4a5c48', grass: '#4e6048', grassHi: '#566850', grassSh: '#425240', dirt: '#5a5246',
    out: '#2e3034', ink: '#2a2c38',
    wall: '#6a4440', wallSh: '#563836', roof: '#4a3c44', roofHi: '#564650', trim: '#746c66', door: '#3a2c2e', doorIn: '#2a2224',
    wood: '#6a5a48', woodSh: '#4e4234', stone: '#686460', stoneSh: '#545150', sail: '#6a6a64', sailSh: '#58584f',
    wool: '#6e6e70', woolSh: '#5a5a60', face: '#3e3a3a', eye: '#1e1c1e',
    dog: '#6a5644', dogHi: '#76624e', dogSh: '#544436', dogDk: '#2e2a28',
    gold: '#7a6a40', goldSh: '#66583a', cap: '#4a3e62', capSh: '#3a3050', pom: '#6a6a70', starPom: '#706e56', scarf: '#6a3a3c',
    thread: '#6a6674', pip: '#6a6e7e', pipOff: '#3e4448'
  };
  const hex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
  const toHex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const scale = (h, k) => toHex(hex(h).map(v => v * k));
  function fit(h, ok) { let k = 1, c = h; while (!ok(c) && k > 0.05) { k -= 0.03; c = scale(h, k); } return c; }   // darken until legal
  F.DAY = DAY;
  const MEAD = () => (B.PAL && B.PAL.meadow) || {sky: '#0b0d1e', skyLo: '#0d1024', ground: '#141834'};
  function evening(p, share) {             // the dusk stop p: sky bands from BB.skyAt, every other key mixed toward its ground tint
    const sk = B.skyAt(p, MEAD()), o = {}, ok = c => B.darkOk(c, 0, true);
    for (const k in DAY) o[k] = fit(B.mix(DAY[k], sk.ground, share), ok);
    Object.assign(o, {skyHi: sk.zen, sky: sk.mid, skyLo: sk.hor, cloud: fit(B.mix(sk.mid, DAY.cloud, 0.25), ok), cloudSh: fit(B.mix(sk.mid, sk.zen, 0.5), ok),
      hillFar: fit(B.mix(sk.ground, sk.hor, 0.3), ok)});
    return o;
  }
  let pk = '', pc = null;
  F.mode = now => { const d = new Date(now || Date.now()), h = d.getHours() + d.getMinutes() / 60, E = FT.eve;
    return h >= E.purple || h < FT.lockHour ? 'purple' : h >= E.dusk ? 'dusk' : 'day'; };
  F.pal = now => { const m = F.mode(now); if (m === pk) return pc; pk = m;
    pc = m === 'day' ? Object.assign({}, DAY) : m === 'dusk' ? evening(0, 0.55) : evening(0.35, 0.7); pc.mode = m; return pc; };
  let P = Object.assign({}, DAY);
  // readable text colour for the farm's count, rate and "+n": dark ink by day, cream at dusk (darkOk dusk), night digit grey-blue when purple
  F.INK = {day: '#2a2c38', dusk: '#664a46', purple: '#5a5e70'};
  F.ink = now => F.INK[F.mode(now)];

  // ---------- helpers ----------
  const px = (x, y, c, w, h) => { X.fillStyle = c; X.fillRect(Math.round(x), Math.round(y), w || 1, h || 1); };
  function blit(rows, x, y, map, flip) {
    rows.forEach((r, j) => { const n = r.length; for (let i = 0; i < n; i++) { const k = map[r[i]]; if (k) px(x + (flip ? n - 1 - i : i), y + j, P[k]); } });
  }
  function disc(cx, cy, r, c) { for (let j = -r; j < r; j++) for (let i = -r; i < r; i++) if ((i + 0.5) ** 2 + (j + 0.5) ** 2 <= (r + 0.3) ** 2) px(cx + i, cy + j, c); }
  function line(x0, y0, x1, y1, c) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let s = 0; s <= n; s++) px(x0 + (x1 - x0) * s / n, y0 + (y1 - y0) * s / n, c); }
  const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

  // ---------- layout ----------
  const L = F.L = {
    horizon: 118, ground: 152,
    barn: {x: 4, y: 152, w: 36, h: 34, door: {x: 16, y: 138, w: 12, h: 14}},
    wheel: {x: 42, y: 153}, dog: {x: 2, y: 162}, mill: {x: 100, y: 112}, loom: {x: 50, y: 40},
    lambs: [[62, 162], [82, 166], [102, 161], [120, 168], [70, 176], [92, 178], [112, 180], [50, 170], [36, 177], [124, 156]],
    flock: [[16, 192], [48, 192], [80, 192], [112, 192], [32, 204], [64, 204], [96, 204], [120, 205], [16, 216], [48, 216], [80, 216], [112, 216]],
    hud: {back: {x: 10, y: 12, r: 10}, wool: {x: 50, y: 10}, rate: {x: 58, y: 20}},   // count drawn right of the ball, rate under it
    tabs: [{id: 'helpers', x: 22, y: 248}, {id: 'fields', x: 65, y: 248}, {id: 'flock', x: 108, y: 248}]
  };

  // ---------- scene ----------
  function ground(now) {
    const W = B.W, H = B.H, h = L.horizon;
    px(0, 0, P.skyHi, W, 50); px(0, 50, P.sky, W, 40); px(0, 90, P.skyLo, W, h - 82);
    for (let i = 0; i < W; i += 2) { px(i, 49, P.sky); px(i + 1, 50, P.skyHi); px(i, 89, P.skyLo); px(i + 1, 90, P.sky); }   // 2-row checker
    [[18, 30, 20], [96, 22, 16], [74, 70, 14]].forEach(([cx, cy, w], k) => {   // flat overcast cloud banks
      px(cx - w / 2, cy, P.cloud, w, 3); px(cx - w / 2 + 3, cy - 2, P.cloud, w - 8, 2); px(cx - w / 2 + 2, cy + 3, P.cloudSh, w - 3, 1); });
    for (let i = 0; i < W; i++) { const t = Math.round(h - 4 - 3 * Math.sin(i / 19 + 0.5) - 2 * Math.sin(i / 7)); px(i, t, P.hillFar, 1, h + 6 - t); }
    for (let i = 70; i < W; i++) { const t = Math.round(L.mill.y - 1 + Math.pow((i - 104) / 24, 2) * 12); if (t < h + 8) { px(i, t, P.hill, 1, h + 8 - t); px(i, t, P.grassHi); } }   // the mill's hill
    px(0, h + 4, P.grass, W, H - h - 4);
    for (let i = 0; i < W; i += 2) px(i + ((i >> 1) & 1), h + 4, P.grassHi);
    px(16, L.ground, P.dirt, 12, 2); for (let j = 0; j < 10; j++) px(16 + j * 2, L.ground + 2 + j, P.dirt, 10 - j, 1);   // path from the door
    for (let k = 0; k < 40; k++) { const tx = Math.floor(hash(k, 9) * 126) + 2, ty = h + 8 + Math.floor(hash(k, 4) * (H - h - 12));
      const c = hash(k, 2) < 0.5 ? P.grassHi : P.grassSh; px(tx, ty, c); px(tx + 2, ty, c); px(tx + 1, ty - 1, c); }
  }

  // ---------- barn: gambrel roof, plank walls, X-braced doors, loft window ----------
  F.barn = function (ctx, x, y, shut) {
    X = ctx; x = Math.round(x); y = Math.round(y); const w = L.barn.w, top = y - L.barn.h;
    px(x + 1, y - 20, P.out, w - 2, 20); px(x + 2, y - 19, P.wall, w - 4, 19);
    for (let i = x + 5; i < x + w - 3; i += 4) px(i, y - 19, P.wallSh, 1, 19);
    const rows = [[0, 10], [1, 14], [2, 18], [3, 22], [4, 26], [5, 28], [6, 30], [7, 32], [8, 33], [9, 34], [10, 35], [11, 36], [12, 36], [13, 36]];
    rows.forEach(([j, rw]) => { const rx = x + ((w - rw) >> 1); px(rx, top + j, P.out, rw, 1); if (rw > 2 && j > 0) px(rx + 1, top + j, j < 5 ? P.roofHi : P.roof, rw - 2, 1); });
    px(x, top + 14, P.trim, w, 1);
    const lx = x + 15, ly = top + 4;                  // loft window
    px(lx - 1, ly - 1, P.trim, 8, 7); px(lx, ly, P.doorIn, 6, 5);
    if (shut) { px(lx, ly, P.wallSh, 6, 5); px(lx + 1, ly + 2, P.out, 4, 1); px(lx, ly + 1, P.out); px(lx + 5, ly + 1, P.out); }   // sleeping eye
    else { px(lx + 2, ly, P.trim, 1, 5); px(lx, ly + 2, P.trim, 6, 1); }
    const d = L.barn.door, dx = x + d.x - L.barn.x, dy = y - d.h;
    px(dx - 1, dy - 1, P.trim, d.w + 2, d.h + 1);
    if (shut) { px(dx, dy, P.door, d.w, d.h); line(dx, dy, dx + d.w / 2 - 1, dy + d.h - 1, P.trim); line(dx + d.w / 2 - 1, dy, dx, dy + d.h - 1, P.trim);
      line(dx + d.w / 2, dy, dx + d.w - 1, dy + d.h - 1, P.trim); line(dx + d.w - 1, dy, dx + d.w / 2, dy + d.h - 1, P.trim); px(dx + d.w / 2 - 1, dy, P.out, 1, d.h); }
    else { px(dx, dy, P.doorIn, d.w, d.h); px(dx - 3, dy, P.door, 3, d.h); px(dx + d.w, dy, P.door, 3, d.h);   // doors swung open
      line(dx - 3, dy, dx - 1, dy + d.h - 1, P.trim); line(dx + d.w, dy + d.h - 1, dx + d.w + 2, dy, P.trim);
      px(dx + 2, dy + d.h - 4, P.wood, 4, 4); px(dx + 2, dy + d.h - 4, P.woodSh, 4, 1); }   // a hay bale inside
  };

  // ---------- dog: napping, curled, nose on paws ----------
  const DOGM = {o: 'out', d: 'dog', h: 'dogHi', s: 'dogSh', k: 'dogDk', e: 'eye'};
  const DOG = [   // sphinx pose facing left: ear up, eye, nose, paws stretched out under the chin, back, tail flicked up
    ['...oo.............', '..okko............', '.okddo............', 'oeddddo...........', 'kdddddo.oooooo....', '.oddddoohhhhhhoo.o', '.oddddddddddddsoko', 'kkkoddssssssssso..', 'ooooooooooooooo...'],
    ['...oo.............', '..okko............', '.okddo............', 'oeddddo...........', 'kdddddoooooooo....', '.oddddohhhhhhhoo.o', '.oddddddddddddsoko', 'kkkoddssssssssso..', 'ooooooooooooooo...']];
  F.dog = function (ctx, x, y, frame, scarf) {
    X = ctx; const r = DOG[frame & 1]; blit(r, Math.round(x), Math.round(y) - r.length, DOGM);
    if (scarf) px(Math.round(x) + 5, Math.round(y) - 6, P.scarf, 2, 2);
  };

  // ---------- spinning wheel: rim, turning spokes, legs, a bobbin of wool ----------
  F.wheel = function (ctx, x, y, frame) {
    X = ctx; x = Math.round(x); y = Math.round(y); const cx = x + 6, cy = y - 10, r = 5, a0 = (frame & 3) * Math.PI / 8;
    line(x + 1, y - 1, cx, cy, P.woodSh); line(x + 11, y - 1, cx, cy, P.woodSh); px(x, y - 1, P.woodSh, 13, 1);   // legs, base
    for (let k = 0; k < 3; k++) { const a = a0 + k * Math.PI / 3; line(cx - Math.round(Math.cos(a) * 4), cy - Math.round(Math.sin(a) * 4), cx + Math.round(Math.cos(a) * 4), cy + Math.round(Math.sin(a) * 4), P.wood); }
    for (let t = 0; t < 32; t++) { const a = t / 32 * Math.PI * 2; px(cx + Math.round(Math.cos(a) * r), cy + Math.round(Math.sin(a) * r), P.out); }
    px(cx, cy, P.trim); px(x + 12, y - 8, P.woodSh, 1, 7); px(x + 11, y - 9, P.wool, 3, 3); px(x + 11, y - 7, P.woolSh, 3, 1);   // bobbin post + wool
  };

  // ---------- windmill: stone tower, cap, four sails ----------
  F.mill = function (ctx, x, y, frame) {
    X = ctx; x = Math.round(x); y = Math.round(y); const H = 20;
    for (let j = 0; j < H; j++) { const w = 6 + Math.round(j * 4 / H); px(x - (w >> 1) - 1, y - H + j, P.out, w + 2, 1); px(x - (w >> 1), y - H + j, j % 5 === 0 ? P.stoneSh : P.stone, w, 1); }
    px(x - 1, y - 5, P.doorIn, 3, 5); px(x - 4, y - H - 2, P.out, 9, 2); px(x - 3, y - H - 3, P.roof, 7, 2);
    const cx = x, cy = y - H - 1, a0 = (frame & 3) * Math.PI / 8;
    for (let k = 0; k < 4; k++) { const a = a0 + k * Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a);
      line(cx, cy, cx + Math.round(ca * 11), cy + Math.round(sa * 11), P.woodSh);
      for (let s = 4; s <= 11; s++) { const bx = cx + ca * s, by = cy + sa * s; px(bx - sa * 1.5, by + ca * 1.5, s & 1 ? P.sail : P.sailSh); px(bx - sa * 2.5, by + ca * 2.5, P.sail); } }
    px(cx, cy, P.out);
  };

  // ---------- cloud loom: a puffy cloud with a little loom frame and threads, the shuttle crossing ----------
  F.loom = function (ctx, x, y, frame) {
    X = ctx; x = Math.round(x); y = Math.round(y);
    disc(x + 7, y + 8, 5, P.cloud); disc(x + 14, y + 6, 6, P.cloud); disc(x + 21, y + 8, 5, P.cloud); px(x + 3, y + 9, P.cloud, 22, 4);
    px(x + 4, y + 12, P.cloudSh, 20, 1);
    px(x + 8, y - 1, P.woodSh, 1, 10); px(x + 20, y - 1, P.woodSh, 1, 10); px(x + 7, y - 2, P.wood, 15, 1); px(x + 8, y + 3, P.wood, 13, 1);   // frame, beams
    for (let i = 10; i < 20; i += 2) px(x + i, y - 1, P.thread, 1, 4);
    const sx = x + 9 + ((frame & 3) * 3); px(sx, y + 1, P.wood, 3, 1); px(sx + 1, y + 1, P.trim);   // shuttle
    px(x + 11, y + 4, P.wool, 7, 2);                 // woven cloth
  };

  // ---------- lamb: a small sheep, no cap ----------
  const SM = {o: 'out', w: 'wool', s: 'woolSh', f: 'face', e: 'eye', l: 'face', g: 'gold', G: 'goldSh'};
  const LAMB = [['..o.o.o....', '.owwwwwo.ff', 'owwwwwwwofe', 'owwwwwwwff.', '.ossssso...', '..l.l.l.l..'],
                ['..o.o.o....', '.owwwwwo.ff', 'owwwwwwwofe', 'owwwwwwwff.', '.ossssso...', '.l.l...l.l.']];
  F.lamb = function (ctx, x, y, frame, flip, scarf) {
    X = ctx; const r = LAMB[frame & 1], x0 = Math.round(x) - 5; blit(r, x0, Math.round(y) - r.length, SM, flip);
    if (scarf) px(flip ? x0 + 2 : x0 + 7, Math.round(y) - 3, P.scarf, 2, 1);
  };

  // ---------- grazing dream sheep with its nightcap ----------
  const GRAZE = [['..oo.oo.oo....', '.owwowwowwo...', 'owwwwwwwwwwo..', 'owwwwwwwwwwoo.', 'oswwwwwwwwsffo', '.osssssssoffef', '..l.l..l.lfff.', '..l.l..l.l....'],
                 ['..oo.oo.oo.ff.', '.owwowwowwoffe', 'owwwwwwwwwwfff', 'owwwwwwwwwwo..', 'oswwwwwwwwso..', '.osssssssso...', '..l.l..l.l....', '..l.l..l.l....']];
  F.sheep = function (ctx, x, y, frame, cap, gold, flip) {
    X = ctx; const r = GRAZE[frame & 1], x0 = Math.round(x) - 7, y0 = Math.round(y) - r.length, f = frame & 1;
    blit(r, x0, y0, SM, flip);
    if (gold > 0) [[2, 1], [5, 2], [8, 1], [3, 3], [9, 3]].forEach(q => px(flip ? x0 + 13 - q[0] : x0 + q[0], y0 + q[1], P.gold));   // fleece shimmer
    const hx = f ? 11 : 11, hy = f ? -1 : 3;          // cap on the head, tip trailing back
    const cp = [[0, 0, 'b'], [1, 0, 'b'], [2, 0, 'b'], [0, -1, 'c'], [1, -1, 'c'], [2, -1, 'C'], [-1, -2, 'c'], [0, -2, 'c'], [1, -2, 'C'], [-2, -2, 'C'], [-3, -1, 't']];
    const C = cap === 'gold' ? {c: P.gold, C: P.goldSh} : {c: P.cap, C: P.capSh};
    cp.forEach(([dx, dy, k]) => { let c = k === 'b' ? P.pom : C[k] || P.pom;
      if (cap === 'striped' && k !== 'b' && dx === 0) c = P.pom;
      if (k === 't') { if (cap === 'star') { c = P.starPom; } else if (cap === 'gold') c = P.starPom; }
      const xx = hx + dx; px(flip ? x0 + 13 - xx : x0 + xx, y0 + hy + dy, c); });
    if (cap === 'star') { const sx = hx - 3, sy = hy - 1; [[0, -1], [-1, 0], [1, 0], [0, 1]].forEach(d => px(flip ? x0 + 13 - (sx + d[0]) : x0 + sx + d[0], y0 + sy + d[1], P.starPom)); }
    if (cap === 'gold') { const sx = hx - 3, sy = hy - 1; px(flip ? x0 + 13 - sx - 1 : x0 + sx - 1, y0 + sy - 1, P.starPom, 2, 2); }
  };

  // ---------- wool tuft: a soft puff at the touch point ----------
  F.tuft = function (ctx, x, y, t) {
    X = ctx; t = Math.max(0, Math.min(1, t || 0));
    t = t < 0.15 ? (t < 0.07 ? 0.07 : 0.15) : Math.min(1, 0.15 + Math.max(1, Math.ceil((t - 0.15) / 0.85 * 4)) * 0.85 / 4 - 0.85 / 8);   // Kai: 2 pop frames, then 4 soft fade steps
    const a = t < 0.15 ? t / 0.15 : 1 - (t - 0.15) / 0.85, k = t < 0.15 ? 0.6 + 0.4 * t / 0.15 : 1;
    if (!(a > 0)) return; x = Math.round(x); y = Math.round(y - 3 * t); ctx.globalAlpha = a * 0.9;
    const r = Math.round(2 * k); disc(x - 1, y, r, P.wool); disc(x + 2, y - 1, Math.max(1, r - 1), P.wool); px(x - 2, y + r - 1, P.woolSh, 5, 1);
    ctx.globalAlpha = 1;
  };

  // ---------- motion (Kai, Animator): slow, whole-pixel, 2-4 frames, all derived from now; no allocations ----------
  // Each is used by draw() only when o.f / o.lambs / o.sheep leave that sprite out, so the UI can still pin frames.
  const M = F.MO = {dog: 4000, wheel: 700, mill: 900, loom: 500, bob: 4000, step: 500, lambCyc: 14000, lambWalk: 3500, lambDx: 6, sheepWin: 4000, sheepUp: 0.3, nudgeWin: 16000};
  const pos = (now, ms) => ((now % ms) + ms) % ms;
  F.aDog = now => pos(now, M.dog) < M.dog / 2 ? 0 : 1;                           // 2 s out, 2 s in
  F.aWheel = now => Math.floor(pos(now, M.wheel * 4) / M.wheel);                  // 4 frames, 2.8 s
  F.aMill = now => Math.floor(pos(now, M.mill * 4) / M.mill);                     // 4 frames, 3.6 s
  F.aLoom = now => { const k = Math.floor(pos(now, M.loom * 6) / M.loom); return k < 4 ? k : 6 - k; };   // shuttle 0 1 2 3 2 1, 3 s
  F.aBob = now => pos(now, M.bob) < M.bob / 2 ? 0 : 1;                            // loom drifts 1 px down and back, 4 s
  // lamb i: walk right lambDx px, rest, walk back, rest (14 s loop, each lamb offset); legs step every 500 ms only while walking
  const lambT = (now, i) => pos(now + Math.floor(hash(i, 31) * M.lambCyc), M.lambCyc), HALF = () => M.lambCyc / 2;
  F.aLambDx = (now, i) => { const t = lambT(now, i), h = HALF(), w = M.lambWalk, k = t < h ? Math.min(1, t / w) : 1 - Math.min(1, (t - h) / w);
    return Math.round(k * M.lambDx) - (M.lambDx >> 1); };
  F.aLambWalk = (now, i) => { const t = lambT(now, i), h = HALF(); return t < M.lambWalk ? 1 : t >= h && t < h + M.lambWalk ? -1 : 0; };
  F.aLamb = (now, i) => F.aLambWalk(now, i) ? Math.floor(pos(now, M.step * 2) / M.step) : 0;
  F.aLambFlip = (now, i) => lambT(now, i) >= HALF();                              // faces the way it walks, keeps it while resting
  // grazing sheep i: now and then lifts its head to chew for one 4 s window; rarer 1 px shuffle along the grass
  F.aSheep = (now, i) => hash(i, Math.floor((now + i * 1370) / M.sheepWin)) < M.sheepUp ? 1 : 0;
  F.aSheepDx = (now, i) => hash(i + 50, Math.floor((now + i * 2930) / M.nudgeWin)) < 0.35 ? (i & 1 ? -1 : 1) : 0;

  // ---------- whole farm ----------
  F.draw = function (ctx, o) {
    o = o || {}; X = ctx; ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = false; P = F.pal(o.now || Date.now());
    const own = o.own || {}, f = o.f || {}, sc = o.scarves || 0, now = o.now || Date.now(), fr = (v, d) => v != null ? v : d;
    ground(o.now);
    if (own.loom > 0) F.loom(ctx, L.loom.x, L.loom.y + (f.loom != null ? 0 : F.aBob(now)), fr(f.loom, F.aLoom(now)));
    if (own.mill > 0) F.mill(ctx, L.mill.x, L.mill.y, fr(f.mill, F.aMill(now)));
    F.barn(ctx, L.barn.x, L.barn.y, !!o.shut);
    if (own.wheel > 0) F.wheel(ctx, L.wheel.x, L.wheel.y, fr(f.wheel, F.aWheel(now)));
    if (own.dog > 0) F.dog(ctx, L.dog.x, L.dog.y, fr(f.dog, F.aDog(now)), sc > 0);
    const items = [];                                  // lambs and dream sheep, drawn back to front
    for (let i = 0; i < Math.min(10, own.lamb || 0); i++) { const q = o.lambs && o.lambs[i], b = L.lambs[i];
      const lx = q ? q[0] : b[0] + F.aLambDx(now, i), ly = q ? q[1] : b[1], lf = q && q[2] != null ? q[2] : q ? i & 1 : F.aLambFlip(now, i);
      items.push([ly, () => F.lamb(ctx, lx, ly, fr(f.lamb && f.lamb[i], F.aLamb(now, i)), lf, sc > 1 + i)]); }
    (o.flock || []).slice(0, 12).forEach((s, i) => { const q = (o.sheep && o.sheep[i]), b = L.flock[i], sx = q ? q[0] : b[0] + F.aSheepDx(now, i), sy = q ? q[1] : b[1];
      items.push([sy, () => F.sheep(ctx, sx, sy, fr(f.sheep && f.sheep[i], F.aSheep(now, i)), s.cap, i < (o.gold || 0) ? 1 : 0, q && q[2] != null ? q[2] : i % 3 === 1)]); });
    items.sort((a, b) => a[0] - b[0]).forEach(q => q[1]());
  };

  // ---------- icons ----------
  const NIGHT = {roof: '#2e2440', wall: '#2a2640', trim: '#3a3c50', door: '#1c1a30', out: '#141428', z: '#4a4e70'};   // pick-screen door: night-legal
  F.icon = function (name, ctx, x, y, a) {
    X = ctx; ctx.globalAlpha = a == null ? 1 : a; x = Math.round(x); y = Math.round(y);
    const ring = (r, c) => { for (let t = 0; t < 40; t++) { const q = t / 40 * Math.PI * 2; px(x + Math.round(Math.cos(q) * r), y + Math.round(Math.sin(q) * r), c); } };
    if (name === 'wool' || name === 'rate') {          // a ball of yarn with a loose end; rate = a small one with a tick mark
      const r = name === 'wool' ? 4 : 2; disc(x, y, r + 1, P.out); disc(x, y, r, P.wool); line(x - r + 1, y - 1, x + r - 2, y + r - 2, P.woolSh); line(x - r + 2, y - r + 1, x + r - 1, y + 1, P.woolSh);
      if (name === 'wool') line(x + 3, y + 3, x + 6, y + 4, P.woolSh);
    } else if (name === 'moon') { disc(x, y, 5, P.ink); disc(x + 2, y - 1, 4, P.skyHi); }
    else if (name === 'helpers' || name === 'lamb') F.lamb(ctx, x, y + 3, 0, false);
    else if (name === 'dog') F.dog(ctx, x - 9, y + 4, 0);
    else if (name === 'wheel') F.wheel(ctx, x - 6, y + 6, 0);
    else if (name === 'mill') {                         // mini mill for the sheet rows: tower and an X of sails
      px(x - 2, y - 1, P.out, 5, 7); px(x - 1, y, P.stone, 3, 6); px(x, y + 3, P.doorIn, 1, 3);
      line(x - 5, y - 6, x + 5, y + 4, P.sail); line(x + 5, y - 6, x - 5, y + 4, P.sail); px(x, y - 1, P.out);
    } else if (name === 'loom') {                       // mini cloud loom
      disc(x - 3, y + 2, 3, P.cloud); disc(x + 2, y + 1, 4, P.cloud); px(x - 6, y + 3, P.cloudSh, 12, 1);
      px(x - 3, y - 5, P.woodSh, 1, 6); px(x + 3, y - 5, P.woodSh, 1, 6); px(x - 4, y - 6, P.wood, 9, 1);
      for (let i = -1; i < 3; i += 2) px(x + i, y - 5, P.thread, 1, 3);
    }
    else if (name === 'fields') {                      // a tile of hill and fence
      px(x - 6, y - 5, P.out, 13, 11); px(x - 5, y - 4, P.skyLo, 11, 5); px(x - 5, y + 1, P.grass, 11, 4); px(x - 5, y, P.hill, 6, 1);
      [-3, 0, 3].forEach(d => px(x + d, y - 1, P.wood, 1, 4)); px(x - 4, y, P.wood, 9, 1);
    } else if (name === 'flock') F.sheep(ctx, x, y + 4, 1, 'plain', 0, false);
    else if (name === 'fleece') { disc(x, y, 4, P.gold); [[-2, -1], [1, -2], [2, 1], [-1, 2]].forEach(q => px(x + q[0], y + q[1], P.goldSh)); }
    else if (name === 'cap') { px(x - 4, y + 2, P.pom, 8, 2); px(x - 3, y, P.cap, 6, 2); px(x - 2, y - 2, P.cap, 4, 2); px(x - 1, y - 3, P.capSh, 2, 1); px(x + 2, y - 4, P.capSh, 2, 1); px(x + 4, y - 4, P.pom, 2, 2); }
    else if (name === 'scarf') { px(x - 4, y - 2, P.scarf, 8, 3); px(x + 1, y + 1, P.scarf, 2, 4); px(x - 4, y - 2, P.out, 8, 1); }
    else if (name === 'rested') {                      // the moon with a nightcap
      for (let j = -5; j < 5; j++) for (let i = -5; i < 5; i++) {   // a crescent (lit left), its upper horn wearing a floppy cap
        const a1 = (i + 0.5) ** 2 + (j + 0.5) ** 2 <= 22, a2 = (i - 1.5) ** 2 + (j + 0.5) ** 2 <= 16; if (a1 && !a2) px(x + i, y + 1 + j, P.pom); }
      px(x - 4, y - 4, P.pom, 4, 1); px(x - 3, y - 5, P.cap, 3, 1); px(x - 1, y - 6, P.cap, 3, 1); px(x + 2, y - 6, P.capSh, 1, 2); px(x + 2, y - 4, P.pom, 2, 2);
      px(x + 3, y + 1, P.ink); px(x + 4, y + 1, P.ink); px(x + 4, y + 2, P.ink); px(x + 3, y + 3, P.ink); px(x + 4, y + 3, P.ink);   // a tiny z
    } else if (name === 'pip' || name === 'pipOff') px(x - 1, y - 1, name === 'pip' ? P.pip : P.pipOff, 2, 2);
    else if (name === 'lock') { px(x - 3, y - 1, P.ink, 7, 5); ring(2, P.ink); px(x - 3, y - 1, P.ink, 7, 1); px(x, y + 1, P.pip); }
    else if (name === 'barn' || name === 'barnShut') {   // pick-screen door: a small barn, open doors or shut with a Zz
      const N = NIGHT, sh = name === 'barnShut';
      for (let j = 0; j < 5; j++) px(x - 2 - j, y - 7 + j, N.out, 5 + 2 * j, 1);
      for (let j = 1; j < 5; j++) px(x - 1 - j, y - 7 + j, N.roof, 3 + 2 * j, 1);
      px(x - 6, y - 2, N.out, 13, 8); px(x - 5, y - 2, N.wall, 11, 7); px(x - 6, y - 3, N.trim, 13, 1);
      px(x - 2, y + 1, sh ? N.door : N.out, 5, 4);
      if (sh) { line(x - 2, y + 1, x + 2, y + 4, N.trim); line(x + 2, y + 1, x - 2, y + 4, N.trim);
        if (B.art && B.art.text) B.art.text(ctx, 'z', x + 8, y - 10, {a: (a == null ? 1 : a) * 0.8, col: N.z}); }
    }
    ctx.globalAlpha = 1;
  };
})(window.BB);

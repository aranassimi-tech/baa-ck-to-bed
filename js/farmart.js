// Baa-ck to Bed: farmart.js, the Sleepy Sheep Farm drawn pixel by pixel (Mira, Pixel Artist). v2.1: bright and colourful.
// Spec: docs/game-design.md 11 (Gus), docs/ux-rework.md 1-2 (Uma). Loads after art.js (uses BB.art.text, BB.mix). Only Sleep Mode is dark.
// No pure white anywhere (the lightest colours are #f4f1e6 cloud, #f7f0e2 wool); nothing flashes, bursts are local to the tap.
//
// PALETTES   F.DAY / F.NIGHT (Uma's keys; scene + UI), F.SEASON[id].day / .night (scene overrides per season)
//   pal(now) -> palette for the real local clock (BB.farm.dayPhase) and calendar season (BB.farm.season): scene keys tinted by part
//     (dawn pink, day, dusk orange, night moonlit blue), each part fading in over its first 2 minutes; UI keys (cream, ink, green, ...)
//     are the day set from dawn to dusk and the night set at night: the UI is never tinted.   .part .season .k
//   ink(now) -> text colour on panels   mode(now) -> 'day' | 'night' (UI set)
// LAYOUT     F.L: hud {back, wool, chip, season, rate}, field {y0, y1, spots [[x, y] x14]}, goal, panel, tabs [4], and scene spots
//   (barn, dog, shearer, wheel, mill, wbarn, loom, starloom). Logical px on the 130x267 canvas.
// SCENE      draw(ctx, o): o = {now, own {helper id: level}, flock [{cap, hat}], gold, scarves, field [sheep, see below] (default: lambs and
//   the flock at L.field.spots), golden {x, y, frame} | null, star {x, y, t} | null, smalls [{kind: 'butterfly' | 'firefly', x, y, t, frame}],
//   f {dog, wheel, mill, loom, starloom, shearer, wbarn} frames (default: Kai's clock motion)}.   Only the scene; the UI draws over it.
//   field sheep: {x, y, frame 0 graze | 1 head up, cap, hat, gold, flip, sq [sx, sy] squash, ring 0..1 tapped ring, nap, lamb, walk, scarf}
// SPRITES (x = centre, y = ground line unless noted; frame args for Kai)
//   sheep(ctx, x, y, o)          the field sheep (o as above); legacy sheep(ctx, x, y, frame, cap, gold, flip) still works
//   lamb(ctx, x, y, frame, flip, scarf, sq)   golden(ctx, x, y, frame 0-3 trot)   barn(ctx, x, y, shut) (left edge x)
//   helper(ctx, id, x, y, frame) scene sprite: lamb dog shearer wheel mill barn (the wool barn) loom starloom (x left, y ground; looms: top)
//   dog(ctx, x, y, frame, scarf)  wheel(.., frame 0-3)  mill(.., frame 0-3)  loom(.., frame 0-3)  starloom(.., frame 0-3)  shearer(.., frame 0-1)  wbarn(.., frame)
//   butterfly(ctx, x, y, frame 0-1, hue 0-2)  firefly(ctx, x, y, t 0..1 glow)  star(ctx, x, y, t 0..1) shooting star, x, y = head
//   tuft(ctx, x, y, t 0..1)      burst(ctx, x, y, t 0..1, kind 'tuft' | 'star' | 'gold' | 'rosette')   stamp(ctx, text, x, y, t)  a red 'x2' plate
// NUMBERS    num(ctx, str, x, y, o) pixel digits with a 1 px outline: o {k, col, out (null = none), a, align 'left' | 'right'} (default pop / popOut)
//   glyphs: 0-9 . + - / % x s k M B T Q a i MAX
// UI HELPERS panel(ctx, x, y, w, h, o {fill, edge, shade})   button(ctx, x, y, w, h, state 'buy' | 'off' | 'max' | 'claim' | 'chip' | 'chipOn', pressed)
//   -> label colour   bar(ctx, x, y, w, h, share, o {fill, track, edge})   tabIcon(ctx, id, x, y, w, h, active, badge)   pip(ctx, x, y, on)
// ICONS      icon(name, ctx, x, y, a) centred, about 12-16 px: lamb dog shearer wheel mill wbarn loom starloom | helpers wool rate moon
//   flock sack basket badge rosette ribbon quest shears gate tick lock x2 fleece cap scarf rested spring summer autumn winter
//   crown sunhat acorn bobble (keepsakes) golden star firefly butterfly pip pipOff | barn barnShut barnBig barnBigShut (pick screen, night-legal)
window.BB = window.BB || {};
(function (B) {
  const F = B.farmart = {v21: true};   // v21: the UI switches from its stand-ins to this art
  let X = null;
  // ---------- palettes (Uma 2, 2.1) ----------
  const DAY = F.DAY = {
    sky: '#6ec3f2', skyLo: '#a8ddf5', sun: '#ffd45a', sunSh: '#f2b23c', cloud: '#f4f1e6', cloudSh: '#cfe3ee', moon: '#e8d9a8', starC: '#e8e0b8',
    hillFar: '#7cc46a', hill: '#5db050', grass: '#7ed957', grassHi: '#a6e86f', grassSh: '#4e9e3f', dirt: '#c89a5a', flower: '#f08ab0', flower2: '#ffd45a',
    wall: '#d8463a', wallSh: '#a8322c', roof: '#7a3b4e', roofHi: '#8e4a5e', trim: '#f6e7c8', door: '#5a2a24', doorIn: '#3a1c18', loft: '#3a1c18',
    wool: '#f7f0e2', woolSh: '#d9cdb8', face: '#4a3a36', eye: '#1e1614', out: '#3b2a20', cap: '#6a4fb0', capSh: '#4e3888', pom: '#f4f1e6',
    wood: '#b5793f', woodSh: '#7a4f2a', stone: '#c9c1b4', stoneSh: '#9a9286', dog: '#c98a4b', dogHi: '#e0a464', dogSh: '#9a6434', dogDk: '#5a3a22',
    sail: '#f4f1e6', sailSh: '#cfc4b0', thread: '#f08ab0', threadB: '#3f8fd8', skin: '#f0b890', shirt: '#3f8fd8', hat: '#e8c060',
    gold: '#ffc23a', goldSh: '#d9921c', goldHi: '#ffe08a', scarf: '#e8483a', fly: '#f4e870', flyGlow: '#c8d860', bfly: '#f08ab0', bfly2: '#ffd45a', bfly3: '#7ad0f0',
    leaf: '#e07a2a', leafSh: '#a8322c',
    // UI
    cream: '#fff3d6', creamSh: '#ecd9b0', card: '#fff8e8', edge: '#8a5a3c', edgeDk: '#5c3a28', ink: '#3b2a20', inkSoft: '#7a5a44',
    green: '#4fbf5a', greenDk: '#2e7a36', greenHi: '#7ad884', off: '#bfb3a0', offDk: '#8f8574', track: '#e6d3ae', red: '#e8483a', redDk: '#a8322c',
    blue: '#3f8fd8', blueDk: '#2a62a0', pink: '#f08ab0', rate: '#2e7a36', pop: '#fff3d6', popOut: '#3b2a20', ring: '#fff3d6', btnInk: '#fff3d6', offInk: '#5c4a3a'
  };
  const NIGHT = F.NIGHT = Object.assign({}, DAY, {
    sky: '#1a2250', skyLo: '#26306a', sun: '#e8d9a8', sunSh: '#c8b888', cloud: '#3a4478', cloudSh: '#2a3262', moon: '#e8d9a8', starC: '#e8e0b8',
    hillFar: '#24464a', hill: '#1f3e40', grass: '#2d5a48', grassHi: '#3c7058', grassSh: '#21463a', dirt: '#4a4a48', flower: '#8a5a80', flower2: '#a89a60',
    wall: '#8a3a40', wallSh: '#6a2a32', roof: '#3e2a48', roofHi: '#4a3456', trim: '#c8b894', door: '#3a1e22', doorIn: '#24141a', loft: '#e8c070',
    wool: '#d8d2c4', woolSh: '#a8a2a0', face: '#2a2430', eye: '#120e14', out: '#161a3a', cap: '#5a44a0', capSh: '#3e2e78', pom: '#d8d2c4',
    wood: '#7a5a3e', woodSh: '#4e3a2a', stone: '#8a8a98', stoneSh: '#6a6a7a', dog: '#8a6448', dogHi: '#9a7458', dogSh: '#6a4a34', dogDk: '#3a2a20',
    sail: '#b8b4b0', sailSh: '#8a8690', thread: '#b878a8', threadB: '#5a7ac8', skin: '#b08878', shirt: '#3a5a98', hat: '#a89060',
    gold: '#e8b040', goldSh: '#b08028', goldHi: '#f0d080', scarf: '#b83a3a', fly: '#f0e878', flyGlow: '#8aa060', leaf: '#8a4a30', leafSh: '#6a3a2a',
    cream: '#2a3060', creamSh: '#222852', card: '#343a72', edge: '#5a64a8', edgeDk: '#161a3a', ink: '#ece0c4', inkSoft: '#a8a4c0',
    green: '#3e9a50', greenDk: '#2a6a38', greenHi: '#5ab86a', off: '#3a3f62', offDk: '#2a2e50', track: '#1a1e40', red: '#d8463a', redDk: '#9a2e2a',
    blue: '#5a8ad8', blueDk: '#3a5a9a', rate: '#8ad898', pop: '#ece0c4', popOut: '#161a3a', ring: '#ece0c4', btnInk: '#ece0c4', offInk: '#a8a4c0'
  });
  // seasons repaint the scene (11.1): spring blossom, summer gold and deep green, autumn russet and golden grass, winter snow
  F.SEASON = {
    spring: {day: {}, night: {}},
    summer: {day: {grass: '#6cc84a', grassHi: '#9ade5e', grassSh: '#3e8a34', hill: '#4ea044', hillFar: '#6ab85a', flower: '#ffd45a', flower2: '#f6e7c8'},
      night: {grass: '#2a5640', grassHi: '#386a50'}},
    autumn: {day: {grass: '#c9c25a', grassHi: '#dccf6e', grassSh: '#9a8a3a', hill: '#c98a3e', hillFar: '#d8a050', flower: '#e07a2a', flower2: '#a8322c', sky: '#7ab8e0', skyLo: '#c8dcea'},
      night: {grass: '#3e4e38', grassHi: '#4c5c40', grassSh: '#2e3a2a', hill: '#3a3a32', hillFar: '#3a4440', flower: '#7a4a30', flower2: '#6a3a2a'}},
    winter: {day: {grass: '#e6ecec', grassHi: '#f2f0ea', grassSh: '#b8cad6', hill: '#d6e2e8', hillFar: '#c2d4e2', sky: '#9ccbea', skyLo: '#cfe6f2', flower: '#b8cad6', flower2: '#9ab4c8', dirt: '#c2d0d8'},
      night: {grass: '#5a6a88', grassHi: '#6a7a98', grassSh: '#465674', hill: '#4a5a7a', hillFar: '#3e4c6c', flower: '#7a8aa8', flower2: '#6a7a98', dirt: '#4e5a78'}}
  };
  const SCENE = ['sky', 'skyLo', 'sun', 'sunSh', 'cloud', 'cloudSh', 'hillFar', 'hill', 'grass', 'grassHi', 'grassSh', 'dirt', 'flower', 'flower2',
    'wall', 'wallSh', 'roof', 'roofHi', 'trim', 'door', 'doorIn', 'loft', 'wool', 'woolSh', 'face', 'eye', 'out', 'cap', 'capSh', 'pom', 'wood', 'woodSh',
    'stone', 'stoneSh', 'dog', 'dogHi', 'dogSh', 'dogDk', 'sail', 'sailSh', 'thread', 'threadB', 'skin', 'shirt', 'hat', 'gold', 'goldSh', 'goldHi', 'scarf', 'leaf', 'leafSh'];
  const TINT = {   // dawn and dusk: the day scene mixed toward a warm light; their skies are their own
    dawn: {to: '#f4a0b8', k: 0.18, sky: '#f4b0c0', skyLo: '#fcd8c8'},
    dusk: {to: '#ff8a40', k: 0.25, sky: '#7a5aa0', skyLo: '#f0a070'}
  };
  const mix = (a, b, t) => B.mix ? B.mix(a, b, t) : a;
  const phase = now => { try { if (B.farm && B.farm.dayPhase) return B.farm.dayPhase(now); } catch (e) {}
    const h = new Date(now).getHours(); return {part: h >= 21 || h < 5 ? 'night' : h < 6 ? 'dawn' : h < 20 ? 'day' : 'dusk', t: 0.5}; };
  const seasonOf = now => { try { if (B.farm && B.farm.season) return B.farm.season(now).id || 'spring'; } catch (e) {} return 'spring'; };
  const LEN = {dawn: 1, day: 14, dusk: 1, night: 8};   // hours, for the 2-minute fade-in at each turn
  function scenePal(part, season) {
    const S = F.SEASON[season] || F.SEASON.spring, base = part === 'night' ? Object.assign({}, NIGHT, S.night) : Object.assign({}, DAY, S.day);
    const T = TINT[part]; if (!T) return base;
    const o = Object.assign({}, base); SCENE.forEach(k => { o[k] = mix(base[k], T.to, T.k); });
    o.sky = T.sky; o.skyLo = T.skyLo; return o;
  }
  const PREV = {dawn: 'night', day: 'dawn', dusk: 'day', night: 'dusk'};
  let pk = '', pc = null;
  F.pal = now => {
    now = now == null ? Date.now() : now; const ph = phase(now), se = seasonOf(now), into = ph.t * LEN[ph.part] * 60;   // minutes into the part
    const k = Math.min(1, into / 2), kq = Math.round(k * 20) / 20, key = ph.part + se + kq; if (key === pk) return pc;
    const cur = scenePal(ph.part, se), o = Object.assign({}, cur);
    if (kq < 1) { const pv = scenePal(PREV[ph.part], se); SCENE.forEach(c => { o[c] = mix(pv[c], cur[c], kq); }); }
    const ui = ph.part === 'night' ? NIGHT : DAY; for (const c in ui) if (SCENE.indexOf(c) < 0) o[c] = ui[c];
    o.part = ph.part; o.season = se; o.k = kq; pk = key; return (pc = o);
  };
  F.mode = now => phase(now == null ? Date.now() : now).part === 'night' ? 'night' : 'day';
  F.ink = now => (F.mode(now) === 'night' ? NIGHT : DAY).ink;
  let P = Object.assign({}, DAY, {part: 'day', season: 'spring'});
  F.use = now => { P = F.pal(now); return P; };   // set the palette for the drawing helpers (draw() does this itself)

  // ---------- pixel helpers ----------
  let CAP = false, CN = 0; const CB = [];    // capture mode: px() records pixels so squash() can redraw them scaled (Kai: one reused buffer)
  const px = (x, y, c, w, h) => { if (!c) return; x = Math.round(x); y = Math.round(y); w = w || 1; h = h || 1;
    if (CAP) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { CB[CN++] = x + i; CB[CN++] = y + j; CB[CN++] = c; } return; }
    X.fillStyle = c; X.fillRect(x, y, w, h); };
  function blit(rows, x, y, map, flip) {
    for (let j = 0; j < rows.length; j++) { const r = rows[j], n = r.length; for (let i = 0; i < n; i++) { const k = map[r[i]]; if (k) px(x + (flip ? n - 1 - i : i), y + j, P[k] || k); } }
  }
  function disc(cx, cy, r, c) { for (let j = -r; j < r; j++) for (let i = -r; i < r; i++) if ((i + 0.5) ** 2 + (j + 0.5) ** 2 <= (r + 0.3) ** 2) px(cx + i, cy + j, c); }
  function line(x0, y0, x1, y1, c) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let s = 0; s <= n; s++) px(x0 + (x1 - x0) * s / n, y0 + (y1 - y0) * s / n, c); }
  const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  // draw fn() scaled about (cx, by) by sx, sy: whole pixels, nearest, no smoothing (the tap squash)
  function squash(fn, cx, by, sx, sy) {
    if (!(sx !== 1 || sy !== 1)) return fn();
    if (CAP) return fn();                    // nested squash: the outer one scales
    CAP = true; CN = 0; fn(); CAP = false; const w = Math.ceil(sx), h = Math.ceil(sy), a = CB;
    for (let i = 0; i < CN; i += 3) { X.fillStyle = a[i + 2]; X.fillRect(Math.round(cx + (a[i] - cx) * sx), Math.round(by + (a[i + 1] - by) * sy), w, h); }
  }

  // ---------- layout (Uma 1.1) ----------
  const L = F.L = {
    hud: {back: {x: 1, y: 1, w: 17, h: 17}, wool: {x: 20, y: 1, w: 88, h: 17}, chip: {x: 110, y: 1, w: 19, h: 17}, season: {x: 20, y: 20, w: 16, h: 11},
      rate: {x: 38, y: 20, w: 54, h: 11}},
    field: {y0: 30, y1: 130, spots: [[48, 92], [70, 90], [96, 94], [118, 92], [40, 106], [62, 108], [86, 106], [108, 110], [24, 120], [50, 124],
      [74, 122], [98, 126], [120, 124], [36, 96]]},
    goal: {x: 4, y: 132, w: 122, h: 13}, panel: {x: 2, y: 147, w: 126, h: 97},
    tabs: [{id: 'helpers', x: 0, y: 244, w: 32, h: 23}, {id: 'upgrades', x: 32, y: 244, w: 33, h: 23}, {id: 'goals', x: 65, y: 244, w: 33, h: 23},
      {id: 'unlocks', x: 98, y: 244, w: 32, h: 23}],
    horizon: 70, ground: 88,
    barn: {x: 1, y: 88, w: 30, h: 28}, dog: {x: 2, y: 97}, shearer: {x: 6, y: 114}, wheel: {x: 31, y: 89}, mill: {x: 110, y: 62},
    wbarn: {x: 80, y: 74}, loom: {x: 2, y: 36}, starloom: {x: 34, y: 35}, sun: {x: 72, y: 42}
  };

  // ---------- scene: sky, sun or moon, clouds or stars, hills, the meadow and its season touches ----------
  const CLOUDS = [[58, 56, 16], [92, 46, 10]];
  function scene(now) {
    const W = B.W, H = B.H, h = L.horizon, night = P.part === 'night';
    px(0, 0, P.sky, W, 46); px(0, 46, P.skyLo, W, h - 40);
    for (let i = 0; i < W; i += 2) { px(i, 45, P.skyLo); px(i + 1, 46, P.sky); }
    if (night) { for (let k = 0; k < 26; k++) { const sx = Math.floor(hash(k, 77) * W), sy = 30 + Math.floor(hash(k, 78) * 36), tw = Math.floor(now / M.twinkle + k * 0.37) % 3;   // Kai: slow twinkle
        if (tw || k % 5) px(sx, sy, P.starC); if (k % 5 === 0 && tw !== 1) { px(sx - 1, sy, P.cloud); px(sx + 1, sy, P.cloud); if (tw === 2) { px(sx, sy - 1, P.cloud); px(sx, sy + 1, P.cloud); } } }
      disc(L.sun.x - 8, L.sun.y - 6, 6, P.moon); disc(L.sun.x - 5, L.sun.y - 8, 5, P.sky);   // crescent moon
      shoot(now); }
    else { const sy = P.part === 'dusk' ? L.sun.y + 14 : P.part === 'dawn' ? L.sun.y + 10 : L.sun.y; disc(L.sun.x, sy, 7, P.sunSh); disc(L.sun.x, sy, 6, P.sun); }
    for (let c = 0; c < CLOUDS.length; c++) {   // flat cartoon clouds; Kai: they drift 1 px at a time across the sky and wrap
      const w = CLOUDS[c][2], cy = CLOUDS[c][1], cx = Math.round(((CLOUDS[c][0] + now / M.cloud * (c ? 0.7 : 1)) % (W + 30)) - 15);
      px(cx - w / 2, cy, P.cloud, w, 4); px(cx - w / 2 + 3, cy - 3, P.cloud, w - 9, 3); px(cx - w / 2 + 6, cy - 5, P.cloud, w - 14, 2); px(cx - w / 2 + 1, cy + 4, P.cloudSh, w - 2, 1); }
    for (let i = 0; i < W; i++) { const t = Math.round(h - 4 - 4 * Math.sin(i / 19 + 0.5) - 2 * Math.sin(i / 7)); px(i, t, P.hillFar, 1, h + 8 - t); }
    for (let i = 70; i < W; i++) { const t = Math.round(L.mill.y - 1 + Math.pow((i - L.mill.x) / 26, 2) * 16); if (t < h + 10) { px(i, t, P.hill, 1, h + 10 - t); px(i, t, P.grassHi); } }
    px(0, h + 6, P.grass, W, H - h - 6);
    for (let i = 0; i < W; i += 2) px(i + ((i >> 1) & 1), h + 6, P.grassHi);
    px(13, L.ground, P.dirt, 10, 2); for (let j = 0; j < 8; j++) px(12 + j * 2, L.ground + 2 + j, P.dirt, 10 - j, 1);   // path from the barn door
    for (let k = 0; k < 46; k++) { const tx = Math.floor(hash(k, 9) * 126) + 2, ty = h + 10 + Math.floor(hash(k, 4) * 60);
      const c = hash(k, 2) < 0.5 ? P.grassHi : P.grassSh; px(tx, ty, c); px(tx + 2, ty, c); px(tx + 1, ty - 1, c); }
    for (let k = 0; k < 12; k++) { const tx = Math.floor(hash(k, 19) * 124) + 3, ty = h + 12 + Math.floor(hash(k, 14) * 56);   // season touches
      const c = hash(k, 5) < 0.6 ? P.flower : P.flower2;
      if (P.season === 'winter') { px(tx, ty, P.grassHi, 4, 1); px(tx + 1, ty - 1, P.grassHi, 2, 1); }   // snow drifts
      else if (P.season === 'autumn') { px(tx, ty, c); px(tx + 1, ty + 1, c); }                        // fallen leaves
      else { px(tx, ty, c); px(tx - 1, ty, c); px(tx + 1, ty, c); px(tx, ty - 1, c); px(tx, ty + 1, P.grassSh); } }   // blossoms / sunflowers
    if (P.season === 'summer') { const y = 56; for (let i = 0; i < W; i++) px(i, y + Math.round(2 * Math.sin(i / 10)), P.woodSh);   // the fair's bunting
      for (let i = 4; i < W; i += 8) { const c = [P.red, P.gold, P.blue][(i >> 3) % 3], yy = y + Math.round(2 * Math.sin(i / 10)) + 1; px(i - 1, yy, c, 3, 1); px(i, yy + 1, c); } }
    if (P.season === 'winter') { const sx = 124, sy = 104; disc(sx, sy - 4, 4, P.out); disc(sx, sy - 4, 3, P.cloud); disc(sx, sy - 10, 3, P.out); disc(sx, sy - 10, 2, P.cloud);
      px(sx - 1, sy - 11, P.out); px(sx + 1, sy - 11, P.out); px(sx - 3, sy - 9, P.red, 2, 1); }   // snowman
  }

  // ---------- barn (the farm's own, red, cream trim; loft lit at night) ----------
  F.barn = function (ctx, x, y, shut) {
    X = ctx; x = Math.round(x); y = Math.round(y); const w = L.barn.w, top = y - L.barn.h;
    px(x + 1, y - 17, P.out, w - 2, 17); px(x + 2, y - 16, P.wall, w - 4, 16);
    for (let i = x + 5; i < x + w - 3; i += 4) px(i, y - 16, P.wallSh, 1, 16);
    const rows = [[0, 8], [1, 12], [2, 16], [3, 20], [4, 24], [5, 26], [6, 28], [7, 29], [8, 30], [9, 30], [10, 30]];
    rows.forEach(([j, rw]) => { const rx = x + ((w - rw) >> 1); px(rx, top + j, P.out, rw, 1); if (rw > 2 && j > 0) px(rx + 1, top + j, j < 4 ? P.roofHi : P.roof, rw - 2, 1); });
    px(x, top + 11, P.trim, w, 1);
    const lx = x + 12, ly = top + 3; px(lx - 1, ly - 1, P.trim, 8, 6); px(lx, ly, P.loft, 6, 4); px(lx + 2, ly, P.trim, 1, 4); px(lx, ly + 2, P.trim, 6, 1);
    const dx = x + 10, dw = 10, dh = 12, dy = y - dh; px(dx - 1, dy - 1, P.trim, dw + 2, dh + 1);
    if (shut) { px(dx, dy, P.door, dw, dh); line(dx, dy, dx + dw - 1, dy + dh - 1, P.trim); line(dx + dw - 1, dy, dx, dy + dh - 1, P.trim); }
    else { px(dx, dy, P.doorIn, dw, dh); px(dx - 3, dy, P.door, 3, dh); px(dx + dw, dy, P.door, 3, dh); line(dx - 3, dy, dx - 1, dy + dh - 1, P.trim); line(dx + dw, dy + dh - 1, dx + dw + 2, dy, P.trim);
      px(dx + 2, dy + dh - 4, P.hat, 5, 4); px(dx + 2, dy + dh - 4, P.goldSh, 5, 1); }   // a hay bale inside
  };

  // ---------- sheep (Uma 1.3): fluffy body, dark face, purple nightcap; squash, ring, nap, lamb, golden ----------
  const SM = {o: 'out', W: 'wool', w: 'wool', s: 'woolSh', l: 'face', f: 'face', e: 'eye'};
  const BODY = ['..ooo.ooo.ooo.', '.oWWWoWWWoWWWo', 'oWWWWWWWWWWWWo', 'owwwwwwwwwwwwo', 'owwwwwwwwwwwwo', 'owwwwwwwwwwwwo', 'oswwwwwwwwwwso', '.osssssssssso.'];
  const LEGS = [['..ollo....ollo', '..ollo....ollo'], ['..olo....olo..', '.ol.lo..ol.lo.']];
  const HEAD = ['oooo.', 'offfo', 'ofefo', 'offfo', 'offo.', '.oo..'], HEADZ = ['oooo.', 'offfo', 'offfo', 'offfo', 'offo.', '.oo..'];   // HEADZ: eyes shut
  let HX = 0, HY = 0, HF = false, H0 = 0, HW = 0;   // hat origin for P0; HW: Kai's cap wobble (the tip swings 1 px)
  const P0 = (dx, dy, c) => { const w = dx < 0 ? HW : 0; px(HF ? H0 + 17 - (HX + dx + w) : H0 + HX + dx + w, HY + dy, c); };
  const CAPQ = [[0, -2, 0], [1, -2, 0], [2, -2, 1], [-1, -3, 0], [0, -3, 0], [1, -3, 1], [-2, -4, 0], [-1, -4, 1], [-3, -4, 1]];
  function hat(hx, hy, cap, flip, x0) {       // the nightcap (or a keepsake) on the head's top-left hx, hy (sprite coords from x0)
    HX = hx; HY = hy; HF = flip; H0 = x0;
    if (cap === 'crown') { for (let i = 0; i < 4; i++) P0(i, -1, P.goldSh); P0(0, -2, P.flower); P0(3, -2, P.flower); P0(1, -2, P.gold); P0(2, -2, P.gold); P0(1, -3, P.gold); return; }
    if (cap === 'sunhat') { for (let i = -2; i < 6; i++) P0(i, -1, P.hat); for (let i = 0; i < 4; i++) P0(i, -2, P.hat); P0(1, -3, P.hat); P0(2, -3, P.hat); P0(0, -2, P.red); return; }
    if (cap === 'acorn') { for (let i = 0; i < 4; i++) { P0(i, -1, P.woodSh); P0(i, -2, P.wood); } P0(1, -3, P.wood); P0(2, -3, P.wood); P0(2, -4, P.woodSh); return; }
    if (cap === 'bobble') { for (let i = 0; i < 4; i++) { P0(i, -1, P.pom); P0(i, -2, P.red); } P0(1, -3, P.red); P0(2, -3, P.red); P0(1, -4, P.pom); P0(2, -4, P.pom); return; }
    const c = cap === 'gold' ? P.gold : P.cap, s = cap === 'gold' ? P.goldSh : P.capSh;
    for (let i = 0; i < 4; i++) P0(i, -1, P.pom);                        // brim
    for (let k = 0; k < CAPQ.length; k++) { const q = CAPQ[k]; P0(q[0], q[1], cap === 'striped' && (q[0] === 0 || q[0] === -2) ? P.pom : q[2] ? s : c); }
    if (cap === 'star') { P0(-5, -4, P.goldHi); P0(-6, -4, P.gold); P0(-4, -4, P.gold); P0(-5, -5, P.gold); P0(-5, -3, P.gold); }
    else { P0(-5, -4, P.pom); P0(-4, -4, P.pom); P0(-5, -3, P.pom); P0(-4, -3, P.pom); }   // pom on the tip
  }
  // o: {frame, cap, hat, gold, golden, flip, sq [sx, sy], ring 0..1, tier 0-3, hit ms since tapped, poof ms since a crit, nap, lamb, walk, scarf, now}
  //   Kai: hit drives the squash (F.sq) and the cap wobble; poof turns the sheep into a wool cloud that reforms (M.poof ms); nap Zz breathe from now
  const GMAP = {o: 'out', W: 'goldHi', w: 'gold', s: 'goldSh', l: 'face', f: 'face', e: 'eye'}, SHIM = [[3, 1], [7, 2], [10, 1], [5, 4], [9, 5]], ZO = {col: '', a: 0.9};
  const LEG = {o: null, x0: 0, y0: 0, map: null, f: 0};
  function sheepBody() { const o = LEG.o, x0 = LEG.x0, y0 = LEG.y0, map = LEG.map, f = LEG.f;
    blit(LEGS[o.walk ? f : 0], x0 + (o.flip ? 3 : 1), y0 + 8, map, o.flip);
    blit(BODY, x0 + (o.flip ? 4 : 0), y0, map, o.flip);
    if (o.gold > 0 && !o.golden) for (let k = 0; k < SHIM.length; k++) { const q = SHIM[k]; px(o.flip ? x0 + 17 - q[0] : x0 + q[0], y0 + q[1], P.goldHi); }   // fleece shimmer
    const down = o.nap ? 3 : f ? 0 : 3, hy = y0 + down - 1, hx = 13;
    blit(o.nap ? HEADZ : HEAD, o.flip ? x0 : x0 + hx, hy, map, o.flip);
    if (o.hat || o.cap) hat(hx, hy, o.hat || o.cap, o.flip, x0);
  }
  const LEGACY = {frame: 0, cap: null, gold: 0, flip: false};
  F.sheep = function (ctx, x, y, o, cap, gold, flip) {
    if (typeof o !== 'object' || o === null) { LEGACY.frame = o; LEGACY.cap = cap === 'none' ? null : cap; LEGACY.gold = gold; LEGACY.flip = flip; o = LEGACY; }
    X = ctx; if (o.lamb) return F.lamb(ctx, x, y, o.walk ? o.frame : 0, o.flip, o.scarf, o.sq);
    const x0 = Math.round(x) - 9, by = Math.round(y), y0 = by - 10;
    if (o.ring > 0) F.ring(ctx, x, by - 4, 1 - o.ring, o.tier | 0);
    let sx = 1, sy = 1; HW = 0;
    if (o.poof != null && o.poof >= 0 && o.poof < M.poof) {      // crit: squash flat, puff into a cloud, then pop back up
      const u = o.poof / M.poof;
      if (u > 0.14 && u < 0.7) { cloud(ctx, x, by - 5, u < 0.24 ? 5 : u < 0.6 ? 6 : 4, o.golden); return; }
      if (u <= 0.14) { sx = 1.25; sy = 0.75; } else { sx = u < 0.8 ? 0.88 : u < 0.9 ? 1.06 : 1; sy = u < 0.8 ? 1.14 : u < 0.9 ? 0.96 : 1; }
    } else if (o.hit != null && o.hit >= 0 && o.hit < M.hit) { F.sq(o.hit); sx = SQV[0]; sy = SQV[1];
      HW = o.hit < M.hit / 4 ? -1 : o.hit < M.hit / 2 ? 1 : o.hit < M.hit * 3 / 4 ? -1 : 0;   // cap tip swings back and forth
    } else if (o.sq) { sx = o.sq[0]; sy = o.sq[1]; }
    LEG.o = o; LEG.x0 = x0; LEG.y0 = y0; LEG.map = o.golden ? GMAP : SM; LEG.f = (o.frame | 0) & 1;
    squash(sheepBody, x, by, sx, sy); HW = 0;
    if (o.nap && B.art && B.art.text) { const n = o.now || DNOW || Date.now(), zb = Math.floor(n / M.zz) % 4; ZO.col = P.pom; ZO.a = zb === 3 ? 0.6 : 0.9;   // Zz floats up 2 px and back
      B.art.text(ctx, 'z', o.flip ? x0 - 2 : x0 + 19, y0 - 3 - (zb === 1 ? 1 : zb === 2 ? 2 : zb === 3 ? 1 : 0), ZO); }
  };
  function cloud(ctx, x, y, r, gold) {        // the crit wool cloud: three puffs with an outline
    X = ctx; const c = gold ? P.gold : P.wool, o = P.out;
    disc(x - r + 1, y + 1, r - 1, o); disc(x + r - 1, y + 1, r - 1, o); disc(x, y - 1, r + 1, o);
    disc(x - r + 1, y + 1, r - 2, c); disc(x + r - 1, y + 1, r - 2, c); disc(x, y - 1, r, c); px(x - r, y + r - 2, gold ? P.goldSh : P.woolSh, 2 * r, 1);
  }
  const LAMB = [['..o.o.o.....', '.owwwwwo.oo.', 'owwwwwwwoffo', 'owwwwwwwofeo', '.ossssso.oo.', '..l.l.l.l...'],
                ['..o.o.o.....', '.owwwwwo.oo.', 'owwwwwwwoffo', 'owwwwwwwofeo', '.ossssso.oo.', '.l.l...l.l..']];
  const LB = {r: null, x0: 0, by: 0, flip: false, scarf: false};
  function lambBody() { blit(LB.r, LB.x0, LB.by - LB.r.length, SM, LB.flip); if (LB.scarf) px(LB.flip ? LB.x0 + 3 : LB.x0 + 7, LB.by - 3, P.scarf, 2, 1); }
  F.lamb = function (ctx, x, y, frame, flip, scarf, sq) {
    X = ctx; LB.r = LAMB[frame & 1]; LB.x0 = Math.round(x) - 6; LB.by = Math.round(y); LB.flip = flip; LB.scarf = scarf;
    if (sq && (sq[0] !== 1 || sq[1] !== 1)) squash(lambBody, x, LB.by, sq[0], sq[1]); else lambBody();
  };
  const GOLD = {frame: 0, walk: 1, golden: true, cap: 'gold', flip: false};
  F.golden = function (ctx, x, y, frame, kind) {   // the day's big event: a gold sheep trotting, sparkles trailing; frame 0-3, or now (ms)
    const now = frame > 3 ? frame : 0;
    if (kind === 'star') { F.star(ctx, x, y, 0.3); if (now) { X = ctx; const tw = Math.floor(now / M.twinkleFast) & 3;   // Kai: the head twinkles, sparks drop off the tail
        if (tw & 1) { px(x - 2, y - 2, P.goldHi); px(x + 2, y + 2, P.goldHi); px(x + 2, y - 2, P.gold); px(x - 2, y + 2, P.gold); }
        for (let j = 0; j < 3; j++) { const a = ((now / 30 + j * 13) % 40) | 0; if (a < 30) px(x - 4 - j * 3 - (a >> 3), y - 2 - (j >> 1) + (a >> 2), a < 15 ? P.goldHi : P.starC); } } return; }
    X = ctx; const f = now ? Math.floor(now / M.trot) & 3 : frame & 3; GOLD.frame = (f >> 1) & 1 ? 1 : 0;
    F.sheep(ctx, x, y - (f & 1 ? 2 : 0), GOLD);       // a bouncy trot: up 2 px on every other step
    X = ctx; const t = now || f * 160;
    for (let j = 0; j < 5; j++) { const a = ((t / 24 + j * 9) % 45) | 0, sx = Math.round(x - 11 - a * 0.5), sy = Math.round(y - 4 - ((j * 5) % 9) + (a >> 4));   // trail streams back and sinks
      if (a < 12) { px(sx, sy, P.goldHi); px(sx - 1, sy, P.gold); px(sx + 1, sy, P.gold); px(sx, sy - 1, P.gold); px(sx, sy + 1, P.gold); }
      else if (a < 30) px(sx, sy, P.goldHi); else if (a < 40) px(sx, sy, P.gold); }
  };

  // ---------- helpers on the farm (11.3: 8 tiers) ----------
  const DOGM = {o: 'out', d: 'dog', h: 'dogHi', s: 'dogSh', k: 'dogDk', e: 'eye'};
  const DOG = [['...oo.............', '..okko............', '.okddo............', 'oeddddo...........', 'kdddddo.oooooo....', '.oddddoohhhhhhoo.o', '.oddddddddddddsoko', 'kkkoddssssssssso..', 'ooooooooooooooo...'],
               ['...oo.............', '..okko............', '.okddo............', 'oeddddo...........', 'kdddddoooooooo....', '.oddddohhhhhhhoo.o', '.oddddddddddddsoko', 'kkkoddssssssssso..', 'ooooooooooooooo...']];
  F.dog = function (ctx, x, y, frame, scarf) {
    X = ctx; const r = DOG[frame & 1]; blit(r, Math.round(x), Math.round(y) - r.length, DOGM);
    if (scarf) px(Math.round(x) + 5, Math.round(y) - 6, P.scarf, 2, 2);
  };
  F.shearer = function (ctx, x, y, frame) {  // a farmer in a straw hat with big shears (frame 0 open, 1 shut)
    X = ctx; x = Math.round(x); y = Math.round(y);
    px(x - 1, y - 14, P.out, 8, 1); px(x, y - 13, P.hat, 6, 2); px(x - 2, y - 11, P.hat, 10, 1);
    px(x, y - 10, P.out, 6, 4); px(x + 1, y - 10, P.skin, 4, 3); px(x + 3, y - 9, P.eye);
    px(x - 1, y - 6, P.out, 8, 6); px(x, y - 6, P.shirt, 6, 3); px(x, y - 3, P.blueDk, 6, 2); px(x + 1, y - 1, P.out, 1, 1); px(x + 4, y - 1, P.out, 1, 1);
    const sx = x + 7, sy = y - 6; px(sx, sy, P.stoneSh, 2, 2);
    if (frame & 1) { px(sx + 2, sy, P.stone, 4, 1); px(sx + 2, sy + 1, P.stone, 4, 1); } else { line(sx + 2, sy, sx + 5, sy - 2, P.stone); line(sx + 2, sy + 1, sx + 5, sy + 3, P.stone); }
  };
  F.wheel = function (ctx, x, y, frame) {
    X = ctx; x = Math.round(x); y = Math.round(y); const cx = x + 6, cy = y - 10, r = 5, a0 = (frame & 3) * Math.PI / 8;
    line(x + 1, y - 1, cx, cy, P.woodSh); line(x + 11, y - 1, cx, cy, P.woodSh); px(x, y - 1, P.woodSh, 13, 1);
    for (let k = 0; k < 3; k++) { const a = a0 + k * Math.PI / 3; line(cx - Math.round(Math.cos(a) * 4), cy - Math.round(Math.sin(a) * 4), cx + Math.round(Math.cos(a) * 4), cy + Math.round(Math.sin(a) * 4), P.wood); }
    for (let t = 0; t < 32; t++) { const a = t / 32 * Math.PI * 2; px(cx + Math.round(Math.cos(a) * r), cy + Math.round(Math.sin(a) * r), P.woodSh); }
    px(cx, cy, P.gold); px(x + 12, y - 8, P.woodSh, 1, 7); px(x + 11, y - 9, P.wool, 3, 3); px(x + 11, y - 7, P.woolSh, 3, 1);
  };
  F.mill = function (ctx, x, y, frame) {
    X = ctx; x = Math.round(x); y = Math.round(y); const H = 22;
    for (let j = 0; j < H; j++) { const w = 6 + Math.round(j * 5 / H); px(x - (w >> 1) - 1, y - H + j, P.out, w + 2, 1); px(x - (w >> 1), y - H + j, j % 5 === 0 ? P.stoneSh : P.stone, w, 1); }
    px(x - 1, y - 5, P.doorIn, 3, 5); px(x - 1, y - 14, P.loft, 2, 2); px(x - 4, y - H - 2, P.out, 9, 2); px(x - 3, y - H - 3, P.roof, 7, 2);
    const cx = x, cy = y - H - 1, a0 = (frame & 3) * Math.PI / 8;
    for (let k = 0; k < 4; k++) { const a = a0 + k * Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a);
      line(cx, cy, cx + Math.round(ca * 12), cy + Math.round(sa * 12), P.woodSh);
      for (let s = 4; s <= 12; s++) { const bx = cx + ca * s, by = cy + sa * s; px(bx - sa * 1.5, by + ca * 1.5, s & 1 ? P.sail : P.sailSh); px(bx - sa * 2.5, by + ca * 2.5, P.sail); } }
    px(cx, cy, P.red);
  };
  F.wbarn = function (ctx, x, y, frame) {     // wool barn: a round silo of stacked wool with a blue domed roof
    X = ctx; x = Math.round(x); y = Math.round(y);
    px(x, y - 16, P.out, 12, 16); px(x + 1, y - 15, P.stone, 10, 15); for (let j = y - 13; j < y; j += 4) px(x + 1, j, P.stoneSh, 10, 1);
    for (let j = 0; j < 5; j++) px(x + j, y - 17 - j, P.out, 12 - 2 * j, 1); for (let j = 1; j < 5; j++) px(x + j + 1, y - 17 - j, P.blue, 10 - 2 * j, 1);
    px(x + 6, y - 23, P.gold, 1, 2);
    disc(x + 6, y - 7, 3, P.out); disc(x + 6, y - 7, 2, P.wool); px(x + 5, y - 8, P.woolSh, 3, 1);
    if (frame & 1) px(x + 4, y - 11, P.woolSh, 1, 1);
  };
  F.loom = function (ctx, x, y, frame) {
    X = ctx; x = Math.round(x); y = Math.round(y);
    disc(x + 7, y + 8, 5, P.cloud); disc(x + 14, y + 6, 6, P.cloud); disc(x + 21, y + 8, 5, P.cloud); px(x + 3, y + 9, P.cloud, 22, 4);
    px(x + 4, y + 12, P.cloudSh, 20, 1);
    px(x + 7, y - 2, P.out, 15, 6); px(x + 8, y - 1, P.wood, 13, 4); px(x + 9, y, P.trim, 11, 2);
    for (let i = 10; i < 20; i += 2) px(x + i, y, (i >> 1) & 1 ? P.thread : P.threadB, 1, 2);
    const sx = x + 9 + ((frame & 3) * 3); px(sx, y + 2, P.woodSh, 3, 1);
  };
  F.starloom = function (ctx, x, y, frame) {  // star loom: a gold frame weaving starlight; its star twinkles through frames 0-3
    X = ctx; x = Math.round(x); y = Math.round(y);
    px(x, y, P.out, 16, 12); px(x + 1, y + 1, P.goldSh, 14, 10); px(x + 2, y + 2, NIGHT.sky, 12, 8);
    for (let i = 4; i < 13; i += 3) px(x + i, y + 2, P.goldHi, 1, 8);
    const s = frame & 3, cx = x + 8, cy = y + 6; px(cx, cy, P.goldHi); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(d => px(cx + d[0] * (1 + (s & 1)), cy + d[1] * (1 + (s & 1)), P.gold));
    px(x + 3, y + 12, P.goldSh, 1, 3); px(x + 12, y + 12, P.goldSh, 1, 3);
  };
  F.helper = function (ctx, id, x, y, frame) {
    const f = frame || 0;
    if (id === 'lamb') return F.lamb(ctx, x, y, f, false); if (id === 'dog') return F.dog(ctx, x, y, f); if (id === 'shearer') return F.shearer(ctx, x, y, f);
    if (id === 'wheel') return F.wheel(ctx, x, y, f); if (id === 'mill') return F.mill(ctx, x, y, f); if (id === 'barn' || id === 'wbarn') return F.wbarn(ctx, x, y, f);
    if (id === 'loom') return F.loom(ctx, x, y, f); if (id === 'starloom') return F.starloom(ctx, x, y, f);
  };

  // ---------- events and smalls (11.7, 11.17) ----------
  F.butterfly = function (ctx, x, y, frame, hue) {
    X = ctx; x = Math.round(x); y = Math.round(y); const c = [P.bfly, P.bfly2, P.bfly3][(hue | 0) % 3], up = frame & 1;
    px(x, y - 1, P.out, 1, 3);
    if (up) { px(x - 3, y - 3, c, 3, 2); px(x + 1, y - 3, c, 3, 2); px(x - 2, y - 1, c, 2, 1); px(x + 1, y - 1, c, 2, 1); }
    else { px(x - 3, y - 1, c, 3, 2); px(x + 1, y - 1, c, 3, 2); px(x - 2, y + 1, c, 2, 1); px(x + 1, y + 1, c, 2, 1); }
  };
  F.firefly = function (ctx, x, y, t) {      // t 0..1 glow; a soft halo plus a bright body, never a flash
    X = ctx; x = Math.round(x); y = Math.round(y); const g = Math.max(0, Math.min(1, t == null ? 1 : t)), a = X.globalAlpha;
    X.globalAlpha = a * 0.35 * g; px(x - 1, y - 1, P.flyGlow, 3, 3); X.globalAlpha = a * (0.5 + 0.5 * g); px(x, y, P.fly); X.globalAlpha = a;
  };
  F.star = function (ctx, x, y, t) {         // the night's big event: a slow shooting star, head at x, y, tail up-left
    X = ctx; x = Math.round(x); y = Math.round(y); const a = X.globalAlpha, k = t == null ? 1 : 1 - Math.max(0, (t - 0.7) / 0.3);
    for (let i = 1; i < 14; i++) { X.globalAlpha = a * k * (1 - i / 14); px(x - i, y - Math.round(i / 2), i < 4 ? P.goldHi : P.starC); }
    X.globalAlpha = a * k; px(x, y, P.goldHi); px(x - 1, y, P.gold); px(x + 1, y, P.gold); px(x, y - 1, P.gold); px(x, y + 1, P.gold); X.globalAlpha = a;
  };

  // Kai: smalls move from now around the spot the UI gives (within 1-2 px, so the hit box stays true); hue from the spot
  F.small = function (ctx, kind, x, y, now, i) {   // ui/farm.js hook: butterfly flaps and bobs, firefly glows in 4 soft steps and drifts
    now = now || Date.now(); const h = i != null ? i : Math.floor(Math.abs(x * 7 + y * 3));
    if (kind === 'firefly') { const g = Math.floor(pos(now + h * 311, M.glow) / (M.glow / 6)), gl = g < 4 ? g / 3 : (6 - g) / 3;   // 0 .33 .67 1 .67 .33
      const d = Math.floor(pos(now + h * 977, M.drift * 4) / M.drift); return F.firefly(ctx, x + (d === 1 ? 1 : d === 3 ? -1 : 0), y + (d === 2 ? 1 : d === 0 ? -1 : 0), 0.15 + 0.85 * gl); }
    const fl = Math.floor(pos(now + h * 53, M.flap * 2) / M.flap), b = Math.floor(pos(now + h * 173, M.flutter * 4) / M.flutter);
    return F.butterfly(ctx, x, y - (b === 1 || b === 2 ? 1 : 0) + (b === 3 ? 1 : 0), fl, h % 3);
  };
  // decorative shooting star in the night sky (not tappable: thin, quick, no gold head), one every M.shootEvery ms
  function shoot(now) {
    const c = Math.floor(now / M.shootEvery), u = (now - c * M.shootEvery) / M.shootMs; if (u >= 1 || hash(c, 61) < 0.35) return;
    const x0 = 20 + Math.floor(hash(c, 62) * 100), y0 = 30 + Math.floor(hash(c, 63) * 12), hx = Math.round(x0 - u * 30), hy = Math.round(y0 + u * 12), a0 = X.globalAlpha;
    for (let i = 0; i < 6; i++) { X.globalAlpha = a0 * (1 - u) * (1 - i / 6); px(hx + i * 2, hy - Math.round(i * 0.8), P.starC, 2, 1); }
    X.globalAlpha = a0;
  }

  // ---------- tufts, bursts, stamps ----------
  // Kai: the tuft pops in (small, overshoot, settle), its side puff rolls a quarter turn, then it shrinks and fades in steps while rising
  const ROLL = [2, -1, 1, -2, -1, -2, -2, 1];
  F.tuft = function (ctx, x, y, t) {
    X = ctx; t = Math.max(0, Math.min(1, t || 0)); if (t >= 1) return;
    const r = t < 0.06 ? 1 : t < 0.14 ? 3 : t < 0.7 ? 2 : 1, a = t < 0.7 ? 1 : t < 0.85 ? 0.65 : 0.3, q = Math.min(3, Math.floor(t * 4)) * 2;
    x = Math.round(x); y = Math.round(y - 4 * t); const a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * a;
    const bx = x + ROLL[q], by = y + ROLL[q + 1], r2 = Math.max(1, r - 1);
    disc(x, y, r + 1, P.out); disc(bx, by, r2 + 1, P.out); disc(x, y, r, P.wool); disc(bx, by, r2, P.wool); if (r > 1) px(x - r + 1, y + r - 1, P.woolSh, 2 * r - 1, 1);
    ctx.globalAlpha = a0;
  };
  // a tuft flying from (x0, y0) into (x1, y1) (the counter) along an arc; k 0..1; it shrinks as it lands
  F.fly = function (ctx, x0, y0, x1, y1, k, lift) {
    X = ctx; k = Math.max(0, Math.min(1, k || 0)); const e = k * k * (3 - 2 * k), h = lift == null ? 16 : lift;
    const x = Math.round(x0 + (x1 - x0) * e), y = Math.round(y0 + (y1 - y0) * e - h * Math.sin(Math.PI * e)), r = k < 0.75 ? 2 : 1;
    if (k > 0.15 && k < 0.85) { const pe = Math.max(0, e - 0.08), tx = Math.round(x0 + (x1 - x0) * pe), ty = Math.round(y0 + (y1 - y0) * pe - h * Math.sin(Math.PI * pe));
      const a0 = X.globalAlpha; X.globalAlpha = a0 * 0.5; px(tx, ty, P.wool, 2, 2); X.globalAlpha = a0; }   // a soft trail puff
    disc(x, y, r + 1, P.out); disc(x, y, r, P.wool);
  };
  // a stream of n tufts from (x0, y0) to (x1, y1), each leaving gap ms after the last; u = ms since the start, each flight d ms
  F.stream = function (ctx, x0, y0, x1, y1, u, n, gap, d) {
    n = n || 10; gap = gap || 60; d = d || 700;
    for (let i = 0; i < n; i++) { const k = (u - i * gap) / d; if (k < 0 || k >= 1) continue;
      const sx = x0 + ((i * 7) % 5 - 2) * 3, sy = y0 + ((i * 3) % 3 - 1) * 2; F.fly(ctx, sx, sy, x1, y1, k, 10 + (i % 3) * 6); }
  };
  // squash and stretch of the tapped sheep (Uma 1.2: 1.15 x 0.82, then 0.95 x 1.05, then 1), plus one soft settle; u ms since the tap
  const SQV = [1, 1], SQT = [50, 1.15, 0.82, 110, 0.93, 1.07, 170, 1.03, 0.97, 220, 1, 1];
  F.sq = function (u) { SQV[0] = 1; SQV[1] = 1; if (!(u >= 0)) return SQV;
    for (let i = 0; i < SQT.length; i += 3) if (u < SQT[i]) { SQV[0] = SQT[i + 1]; SQV[1] = SQT[i + 2]; break; } return SQV; };
  // the tapped ring: grows and fades over t 0..1; the combo tier adds a second ring and its colour (0 cream, 1 green, 2 gold, 3 red)
  const RN = 44, RC = new Float32Array(RN), RS = new Float32Array(RN);
  for (let i = 0; i < RN; i++) { RC[i] = Math.cos(i / RN * Math.PI * 2); RS[i] = Math.sin(i / RN * Math.PI * 2); }
  function oval(x, y, rx, ry, c) { for (let i = 0; i < RN; i++) px(x + Math.round(RC[i] * rx), y + Math.round(RS[i] * ry), c); }
  F.ring = function (ctx, x, y, t, tier) {
    X = ctx; t = Math.max(0, Math.min(1, t || 0)); if (t >= 1) return; tier = tier | 0;
    const c = tier >= 3 ? P.red : tier === 2 ? P.gold : tier === 1 ? P.green : P.ring, e = 1 - (1 - t) * (1 - t), a0 = X.globalAlpha, g = Math.round(3 + tier);
    X.globalAlpha = a0 * (t < 0.5 ? 1 : 1 - (t - 0.5) * 2);
    oval(x, y, Math.round(11 + g * e), Math.round(6 + g * 0.5 * e), c);
    if (tier >= 2 && t > 0.2) { const e2 = (t - 0.2) / 0.8; oval(x, y, Math.round(9 + g * e2), Math.round(5 + g * 0.5 * e2), tier >= 3 ? P.gold : P.ring); }
    X.globalAlpha = a0;
  };
  // combo pulse on a box (the combo meter): a 1 px edge that throbs with the tier; quicker at higher tiers; now in ms
  F.comboPulse = function (ctx, x, y, w, h, tier, now) {
    tier = tier | 0; if (tier < 1) return; X = ctx; const per = tier >= 3 ? 240 : tier === 2 ? 360 : 520, ph = Math.floor(pos(now || 0, per * 3) / per);
    const c = tier >= 3 ? P.red : tier === 2 ? P.gold : P.green, a0 = X.globalAlpha, d = ph === 1 ? 1 : 0;
    X.globalAlpha = a0 * (ph === 2 ? 0.35 : 0.8); px(x - d, y - 1 - d, c, w + 2 * d, 1); px(x - d, y + h + d, c, w + 2 * d, 1); px(x - 1 - d, y - d, c, 1, h + 2 * d); px(x + w + d, y - d, c, 1, h + 2 * d);
    X.globalAlpha = a0;
  };
  // ---------- bursts (Kai): t 0..1 over the UI's 1 s; whole-pixel pieces, local to the point, never a screen flash ----------
  //   crit: the wool cloud puffs out, breaks into 8 tufts, gold sparks fly past them, a gold ring
  //   bag rush frenzy gold star (golden catches): gold sparks and twinkling crosses     milestone upgrade: gold ring and 8 spinning star sparks
  //   level ach quest season prize rosette: confetti (blue, red, gold) up and falling, flipping     sack basket: it bursts open, tufts and gold fly out
  const NP = 12, PA = new Float32Array(NP), PV = new Float32Array(NP);   // piece angle and speed, fixed at load
  for (let i = 0; i < NP; i++) { PA[i] = -Math.PI / 2 + (hash(i, 7) - 0.5) * 2.4; PV[i] = 0.7 + 0.5 * hash(i, 8); }
  function spark(x, y, c, big) { px(x, y, big ? P.goldHi : c); px(x - 1, y, c); px(x + 1, y, c); px(x, y - 1, c); px(x, y + 1, c); if (big) { px(x - 2, y, c); px(x + 2, y, c); px(x, y - 2, c); px(x, y + 2, c); } }
  function puff(x, y, r, c) { disc(x, y, r + 1, P.out); disc(x, y, r, c); }
  const GOLDK = {bag: 1, rush: 1, frenzy: 1, gold: 1, star: 1, golden: 1}, CONF = {level: 1, ach: 1, quest: 1, season: 1, prize: 1, rosette: 1};
  F.burst = function (ctx, x, y, t, kind) {
    X = ctx; t = Math.max(0, Math.min(1, t || 0)); if (t >= 1) return; x = Math.round(x); y = Math.round(y);
    const a0 = ctx.globalAlpha, e = 1 - (1 - t) * (1 - t), fade = t < 0.6 ? 1 : 1 - (t - 0.6) / 0.4;
    if (kind === 'crit' || kind === 'tuft') {
      if (kind === 'crit' && t < 0.22) { ctx.globalAlpha = a0; cloud(ctx, x, y, t < 0.08 ? 5 : 7, false); }
      ctx.globalAlpha = a0 * fade; const r = 4 + 16 * e, n = 8;
      for (let i = 0; i < n; i++) { const q = i / n * Math.PI * 2, bx = Math.round(x + Math.cos(q) * r), by = Math.round(y + Math.sin(q) * r * 0.8 + 6 * t * t);
        if (t >= 0.12 || kind === 'tuft') puff(bx, by, t < 0.5 ? 2 : 1, P.wool); }
      if (kind === 'crit') { const r2 = 6 + 26 * e; for (let i = 0; i < 8; i++) { const q = (i + 0.5) / 8 * Math.PI * 2;
          spark(Math.round(x + Math.cos(q) * r2), Math.round(y + Math.sin(q) * r2 * 0.8), P.gold, t < 0.3 && (i & 1)); }
        if (t < 0.5) { ctx.globalAlpha = a0 * (1 - t * 2); F.ring(ctx, x, y, t * 2, 2); } }
    } else if (kind === 'sack' || kind === 'basket') {
      const d = Math.round(10 * e), s = kind === 'basket' ? 2 : 1;          // the two halves fly apart and drop
      ctx.globalAlpha = a0 * (t < 0.45 ? 1 : Math.max(0, 1 - (t - 0.45) / 0.3));
      if (t < 0.75) { const dy = Math.round(14 * t * t);
        const bk = kind === 'basket';
        for (let j = -6; j < 6; j++) for (let i = -6; i < 6; i++) { const rr = (i + 0.5) ** 2 + (j + 0.5) ** 2; if (bk ? j < -1 || j > 4 : rr > 36) continue;   // basket: a woven tub; sack: a round bag
          const L0 = i < 0, edge = bk ? j === -1 || j === 4 || i === -6 || i === 5 : rr > 25, c = bk ? ((i & 1) ? P.woodSh : P.wood) : P.wood;
          px(x + (i + (L0 ? -d : d)) * s, y + (2 + j - (j < -2 ? Math.round(3 * e) : 0)) * s + dy, edge ? P.out : c, s, s); }
        px(x - 3, y - 4 - Math.round(20 * e), P.red, 7, 1); px(x - 3, y - 3 - Math.round(20 * e), P.redDk, 7, 1); }   // the tie or handle flies up
      ctx.globalAlpha = a0 * fade;
      for (let i = 0; i < NP; i++) { const v = PV[i] * 34, bx = Math.round(x + Math.cos(PA[i]) * v * e), by = Math.round(y + Math.sin(PA[i]) * v * e + 30 * t * t);
        if (i % 3 === 0) spark(bx, by, P.gold, false); else puff(bx, by, t < 0.5 ? 2 : 1, P.wool); }
    } else if (CONF[kind]) {
      ctx.globalAlpha = a0 * fade; const cols = 3;
      for (let i = 0; i < NP; i++) { const v = PV[i] * 40, bx = Math.round(x + Math.cos(PA[i]) * v * e * 1.3 + Math.sin(t * 9 + i) * 2), by = Math.round(y + Math.sin(PA[i]) * v * e + 44 * t * t);
        const c = i % cols === 0 ? P.blue : i % cols === 1 ? P.red : P.gold, flip = Math.floor(t * 12 + i) & 1;
        if (flip) px(bx, by, c, 2, 1); else px(bx, by, c, 1, 2); }
      if (t < 0.4) { ctx.globalAlpha = a0 * (1 - t / 0.4); F.ring(ctx, x, y, t / 0.4, 1); }
    } else if (GOLDK[kind]) {
      ctx.globalAlpha = a0 * fade; const r = 4 + 20 * e;
      for (let i = 0; i < 10; i++) { const q = i / 10 * Math.PI * 2 + 0.3, rr = r * (i & 1 ? 0.7 : 1);
        spark(Math.round(x + Math.cos(q) * rr), Math.round(y + Math.sin(q) * rr * 0.8 + 8 * t * t), i & 1 ? P.gold : P.goldSh, (Math.floor(t * 10) + i) % 3 === 0); }
    } else {                                    // milestone, upgrade and the rest: a gold ring, star sparks spinning out
      ctx.globalAlpha = a0 * fade; const r = 6 + 20 * e, sp = t * 1.2;
      if (t < 0.6) { ctx.globalAlpha = a0 * (1 - t / 0.6); F.ring(ctx, x, y, t / 0.6, 2); ctx.globalAlpha = a0 * fade; }
      for (let i = 0; i < 8; i++) { const q = i / 8 * Math.PI * 2 + sp; spark(Math.round(x + Math.cos(q) * r), Math.round(y + Math.sin(q) * r * 0.8), i & 1 ? P.gold : P.goldHi, t < 0.35); }
    }
    ctx.globalAlpha = a0;
  };
  const A = () => B.art || {};
  F.stamp = function (ctx, text, x, y, t) {  // a red 'x2' plate that pops in (alpha by t) and stays
    X = ctx; const k = t == null ? 1 : Math.min(1, t * 4), s = String(text || 'x2'), w = (A().textW ? A().textW(s, 2) : s.length * 8) + 8;
    const a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * k;
    F.panel(ctx, Math.round(x - w / 2), Math.round(y - 7), w, 15, {fill: P.red, edge: P.redDk, shade: P.redDk}); F.num(ctx, s, x, y - 5, {k: 2, col: P.cream, out: P.redDk});
    ctx.globalAlpha = a0;
  };

  // ---------- numbers: pixel glyphs with a 1 px outline ----------
  F.num = function (ctx, s, x, y, o) {
    o = o || {}; s = String(s); const k = o.k || 1, col = o.col || P.pop, out = o.out === undefined ? P.popOut : o.out, a = o.a == null ? 1 : o.a;
    const w = A().textW ? A().textW(s, k) : s.length * 4 * k, x0 = Math.round(o.align === 'left' ? x : o.align === 'right' ? x - w : x - w / 2);
    if (!A().text) return w;
    NO.k = k; NO.a = a; NO.align = 'left';
    if (out) { NO.col = out; for (let i = 0; i < 10; i += 2) A().text(ctx, s, x0 + NOFF[i], y + NOFF[i + 1], NO); }
    NO.col = col; A().text(ctx, s, x0, y, NO); return w;
  };
  const NO = {k: 1, col: '', a: 1, align: 'left'}, NOFF = [-1, 0, 1, 0, 0, -1, 0, 1, 1, 1];
  // Kai: a number pop. t 0..1 (the UI's 0.8 s): it pops in one size up for the first frames, rises `rise` px with ease-out, drifts dx,
  //   and fades in 3 steps over the last third. o {k, col, out, dx, rise}; crits pass k 3 and the gold colour.
  const PO = {k: 2, col: '', out: '', a: 1};
  F.pop = function (ctx, s, x, y, t, o) {
    t = Math.max(0, Math.min(1, t || 0)); if (t >= 1) return; o = o || PO;
    const k = o.k || 2, e = 1 - (1 - t) * (1 - t), rise = o.rise == null ? 14 : o.rise;
    PO.k = t < 0.08 ? k + 1 : k; PO.col = o.col || P.pop; PO.out = o.out === undefined ? P.popOut : o.out;
    PO.a = t < 0.66 ? 1 : t < 0.78 ? 0.7 : t < 0.9 ? 0.45 : 0.2;
    F.num(ctx, s, Math.round(x + (o.dx || 0) * e), Math.round(y - rise * e - (t < 0.08 ? 2 : 0)), PO);
  };

  // ---------- UI drawing helpers (Uma 1.5): cream panels, green buy buttons, bars, tab icons ----------
  F.panel = function (ctx, x, y, w, h, o) {   // 1 px rounded corners, a darker edge, a 1 px shade along the bottom (shade null = none)
    X = ctx; o = o || {}; x = Math.round(x); y = Math.round(y); const f = o.fill || P.cream, e = o.edge || P.edge, s = o.shade === undefined ? P.creamSh : o.shade;
    px(x + 1, y, e, w - 2, 1); px(x + 1, y + h - 1, e, w - 2, 1); px(x, y + 1, e, 1, h - 2); px(x + w - 1, y + 1, e, 1, h - 2);
    px(x + 1, y + 1, f, w - 2, h - 2); if (s) px(x + 1, y + h - 2, s, w - 2, 1);
  };
  F.button = function (ctx, x, y, w, h, state, pressed) {
    const S = {buy: [P.green, P.greenDk, P.greenHi], off: [P.off, P.offDk, P.off], max: [P.gold, P.goldSh, P.goldHi], claim: [P.gold, P.goldSh, P.goldHi],
      chip: [P.creamSh, P.edge, P.cream], chipOn: [P.edge, P.edgeDk, P.inkSoft]}[state] || [P.green, P.greenDk, P.greenHi];
    const d = pressed ? 1 : 0; F.panel(ctx, x, y + d, w, h - d, {fill: S[0], edge: S[1], shade: pressed ? null : S[1]});
    if (!pressed) px(x + 2, y + 1, S[2], w - 4, 1);
    return state === 'off' || state === 'chip' ? P.offInk : state === 'max' || state === 'claim' ? P.ink : P.btnInk;   // label colour
  };
  F.bar = function (ctx, x, y, w, h, share, o) {
    X = ctx; o = o || {}; x = Math.round(x); y = Math.round(y); const n = Math.round(Math.max(0, Math.min(1, share || 0)) * (w - 2));
    px(x, y, o.edge || P.edge, w, h); px(x + 1, y + 1, o.track || P.track, w - 2, h - 2);
    if (n > 0) { px(x + 1, y + 1, o.fill || P.green, n, h - 2); if (h > 3) px(x + 1, y + 1, o.hi || P.greenHi, n, 1); }
  };
  F.pip = function (ctx, x, y, on) { X = ctx; px(x, y, on ? P.gold : P.track, 2, 2); };
  F.tabIcon = function (ctx, id, x, y, w, h, active, badge) {
    X = ctx; F.panel(ctx, x, y, w, h, {fill: active ? P.cream : P.edge, edge: P.edgeDk, shade: active ? P.creamSh : P.edgeDk});
    const ic = {helpers: 'lamb', upgrades: 'shears', goals: 'rosette', unlocks: 'gate'}[id] || id;
    F.icon(ic, ctx, x + w / 2, y + h / 2 + (active ? 0 : 1), active ? 1 : 0.85);
    if (badge > 0) { const bx = x + w - 6, by = y + 4; disc(bx, by, 4, P.redDk); disc(bx, by, 3, P.red); F.num(ctx, badge > 9 ? '9' : String(badge), bx, by - 2, {col: P.cream, out: null}); }
  };

  // ---------- motion (Kai, Animator): slow, whole-pixel, 2-4 frames, all derived from now ----------
  // v2.1 (Kai): livelier, still smooth. Helpers work at a brisk pace; lambs trot and hop (higher in spring); sheep look up more often.
  const M = F.MO = {dog: 1800, wheel: 160, mill: 260, loom: 200, bob: 2000, step: 180, lambCyc: 9000, lambWalk: 2600, lambDx: 10, sheepWin: 2400, sheepUp: 0.35,
    nudgeWin: 9000, shear: 140, star: 300, hit: 220, poof: 650, zz: 500, trot: 130, twinkle: 900, twinkleFast: 150, flap: 110, flutter: 260, glow: 1800,
    drift: 700, shootEvery: 9000, shootMs: 650, cloud: 900};
  const pos = (now, ms) => ((now % ms) + ms) % ms;
  F.aDog = now => pos(now, M.dog) < M.dog / 2 ? 0 : 1;
  F.aWheel = now => Math.floor(pos(now, M.wheel * 4) / M.wheel);
  F.aMill = now => Math.floor(pos(now, M.mill * 4) / M.mill);
  F.aLoom = now => { const k = Math.floor(pos(now, M.loom * 6) / M.loom); return k < 4 ? k : 6 - k; };
  F.aBob = now => pos(now, M.bob) < M.bob / 2 ? 0 : 1;
  F.aShear = now => { const k = Math.floor(pos(now, M.shear * 8) / M.shear); return k < 4 ? k & 1 : 0; };   // snip-snip, rest
  F.aStar = now => Math.floor(pos(now, M.star * 4) / M.star);
  const lambT = (now, i) => pos(now + Math.floor(hash(i, 31) * M.lambCyc), M.lambCyc), HALF = () => M.lambCyc / 2;
  F.aLambDx = (now, i) => { const t = lambT(now, i), h = HALF(), w = M.lambWalk, k = t < h ? Math.min(1, t / w) : 1 - Math.min(1, (t - h) / w);
    return Math.round(k * M.lambDx) - (M.lambDx >> 1); };
  F.aLambWalk = (now, i) => { const t = lambT(now, i), h = HALF(); return t < M.lambWalk ? 1 : t >= h && t < h + M.lambWalk ? -1 : 0; };
  F.aLamb = (now, i) => F.aLambWalk(now, i) ? Math.floor(pos(now, M.step * 2) / M.step) : 0;
  F.aLambFlip = (now, i) => lambT(now, i) >= HALF();
  F.aSheep = (now, i) => hash(i, Math.floor((now + i * 1370) / M.sheepWin)) < M.sheepUp ? 1 : 0;
  F.aHop = (now, i, spring) => F.aLambWalk(now, i) && F.aLamb(now, i) ? (spring ? 2 : 1) : 0;   // a hop on every other step while walking
  F.aSheepDx = (now, i) => hash(i + 50, Math.floor((now + i * 2930) / M.nudgeWin)) < 0.35 ? (i & 1 ? -1 : 1) : 0;

  // ---------- the whole scene ----------
  F.draw = function (ctx, o) {
    o = o || {}; X = ctx; ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = false; const now = o.now || Date.now(); P = F.pal(now);
    if ((o.part && o.part !== P.part) || (o.season && o.season !== P.season)) {   // the UI's part / season win over the clock
      const q = Object.assign({}, scenePal(o.part || P.part, o.season || P.season)), ui = (o.part || P.part) === 'night' ? NIGHT : DAY;
      for (const c in ui) if (SCENE.indexOf(c) < 0) q[c] = ui[c]; q.part = o.part || P.part; q.season = o.season || P.season; P = q; }
    const own = o.own || {}, f = o.f || {}, sc = o.scarves || 0, fr = (v, d) => v != null ? v : d, night = P.part === 'night';
    scene(now);
    if (own.starloom > 0) F.starloom(ctx, L.starloom.x, L.starloom.y + (f.starloom != null ? 0 : F.aBob(now + 2000)), fr(f.starloom, F.aStar(now)));
    if (own.loom > 0) F.loom(ctx, L.loom.x, L.loom.y + (f.loom != null ? 0 : F.aBob(now)), fr(f.loom, F.aLoom(now)));
    if (own.mill > 0) F.mill(ctx, L.mill.x, L.mill.y, fr(f.mill, F.aMill(now)));
    if (own.barn > 0) F.wbarn(ctx, L.wbarn.x, L.wbarn.y, fr(f.wbarn, F.aBob(now)));
    F.barn(ctx, L.barn.x, L.barn.y, !!o.shut);
    if (own.wheel > 0) F.wheel(ctx, L.wheel.x, L.wheel.y, fr(f.wheel, F.aWheel(now)));
    if (own.dog > 0) F.dog(ctx, L.dog.x, L.dog.y, fr(f.dog, F.aDog(now)), sc > 0);
    if (own.shearer > 0) F.shearer(ctx, L.shearer.x, L.shearer.y, fr(f.shearer, F.aShear(now)));
    let field = Array.isArray(o.field) ? o.field : null, n = 0;   // o.flock [] = the UI draws the tappable flock itself; lambs still come from own.lamb
    if (!field) { field = POOL; const fl = o.flock || [], nl = Math.min(4, own.lamb || 0), spring = P.season === 'spring'; n = Math.min(L.field.spots.length, (o.flock ? fl.length : 8) + nl);
      for (let i = 0; i < n; i++) { const s = L.field.spots[i], d = fl[i - nl], q = POOL[i], lb = i < nl;   // reused objects: nothing new per frame
        q.lamb = lb; q.y = s[1] - (lb ? F.aHop(now, i, spring) : 0); q.x = s[0] + (lb ? F.aLambDx(now, i) : F.aSheepDx(now, i)); q.walk = lb ? 1 : 0; q.now = now;
        q.frame = lb ? F.aLamb(now, i) : F.aSheep(now, i); q.flip = lb ? F.aLambFlip(now, i) : i % 3 === 1; q.scarf = lb && sc > 1 + i;
        q.cap = !lb && d ? d.cap : null; q.hat = !lb && d ? d.hat : null; q.gold = !lb && i - nl < (o.gold || 0) ? 1 : 0; q.nap = !lb && night && hash(i, 3) < 0.3; } }
    else n = Math.min(field.length, ORD.length);
    for (let i = 0; i < n; i++) ORD[i] = i;
    for (let i = 1; i < n; i++) { const v = ORD[i], vy = field[v].y; let j = i - 1; while (j >= 0 && field[ORD[j]].y > vy) { ORD[j + 1] = ORD[j]; j--; } ORD[j + 1] = v; }   // back to front
    DNOW = now; for (let i = 0; i < n; i++) { const s = field[ORD[i]]; F.sheep(ctx, s.x, s.y, s); }
    if (o.golden) F.golden(ctx, o.golden.x, o.golden.y, o.golden.frame != null ? o.golden.frame : now);
    if (o.star) F.star(ctx, o.star.x, o.star.y, o.star.t);
    const sm = o.smalls; if (sm) for (let i = 0; i < sm.length; i++) { const s = sm[i];
      if (s.kind === 'firefly') { if (s.t == null) F.small(ctx, 'firefly', s.x, s.y, now, i); else F.firefly(ctx, s.x, s.y, s.t); }
      else if (s.frame == null) F.small(ctx, 'butterfly', s.x, s.y, now, i); else F.butterfly(ctx, s.x, s.y, s.frame, i); }
  };
  let DNOW = 0; const POOL = [], ORD = new Int16Array(32);
  for (let i = 0; i < 14; i++) POOL.push({x: 0, y: 0, lamb: false, frame: 0, walk: 0, flip: false, scarf: false, cap: null, hat: null, gold: 0, nap: false, now: 0});

  // ---------- icons ----------
  const NIGHTI = {roof: '#2e2440', wall: '#2a2640', trim: '#3a3c50', door: '#1c1a30', out: '#0a0b18', z: '#4a4e70', sun: '#4a3a40'};   // pick-screen door: night-legal
  F.icon = function (name, ctx, x, y, a) {
    X = ctx; const a0 = a == null ? 1 : a; ctx.globalAlpha = a0; x = Math.round(x); y = Math.round(y);
    const ring = (r, c) => { for (let t = 0; t < 40; t++) { const q = t / 40 * Math.PI * 2; px(x + Math.round(Math.cos(q) * r), y + Math.round(Math.sin(q) * r), c); } };
    const n = name;
    if (n === 'wool' || n === 'rate') { const r = n === 'wool' ? 5 : 3; disc(x, y, r + 1, P.goldSh); disc(x, y, r, P.gold);   // the gold wool ball
      line(x - r + 1, y - 1, x + r - 2, y + r - 2, P.goldSh); line(x - r + 2, y - r + 1, x + r - 1, y + 1, P.goldSh); px(x - 2, y - r + 1, P.goldHi, 2, 1); }
    else if (n === 'moon') { disc(x, y, 6, P.blue); disc(x + 3, y - 2, 5, P.cream); }
    else if (n === 'lamb' || n === 'helpers') F.lamb(ctx, x, y + 5, 0, false, false, [1.3, 1.3]);
    else if (n === 'flock') F.sheep(ctx, x, y + 5, {frame: 1, cap: 'plain'});
    else if (n === 'dog') F.dog(ctx, x - 9, y + 5, 0);
    else if (n === 'shearer') F.shearer(ctx, x - 4, y + 7, 0);
    else if (n === 'wheel') F.wheel(ctx, x - 6, y + 7, 0);
    else if (n === 'mill') squash(() => F.mill(ctx, x, y + 21, 1), x, y + 8, 0.6, 0.6);
    else if (n === 'wbarn' || n === 'barnH') squash(() => F.wbarn(ctx, x - 6, y + 12, 0), x, y + 12, 0.7, 0.7);
    else if (n === 'loom') { disc(x - 3, y + 3, 3, P.cloudSh); disc(x + 2, y + 2, 4, P.cloudSh); disc(x - 3, y + 3, 2, P.cloud); disc(x + 2, y + 2, 3, P.cloud); px(x - 5, y - 5, P.out, 11, 5); px(x - 4, y - 4, P.wood, 9, 3);
      for (let i = -3; i < 4; i += 2) px(x + i, y - 4, i & 2 ? P.thread : P.threadB, 1, 3); }
    else if (n === 'starloom') F.starloom(ctx, x - 8, y - 7, 1);
    else if (n === 'sack') { disc(x, y + 2, 6, P.out); disc(x, y + 2, 5, P.wood); px(x - 2, y - 5, P.out, 5, 3); px(x - 1, y - 4, P.wood, 3, 1); px(x - 3, y - 3, P.red, 7, 1);
      disc(x, y + 3, 2, P.gold); px(x - 3, y + 6, P.woodSh, 7, 1); }
    else if (n === 'basket') { px(x - 6, y - 1, P.out, 13, 7); px(x - 5, y, P.wood, 11, 5); for (let i = -4; i < 6; i += 2) px(x + i, y, P.woodSh, 1, 5);
      for (let t = 0; t < 20; t++) { const q = Math.PI + t / 19 * Math.PI; px(x + Math.round(Math.cos(q) * 5), y - 1 + Math.round(Math.sin(q) * 5), P.woodSh); }
      disc(x - 2, y - 2, 2, P.wool); disc(x + 2, y - 2, 2, P.gold); }
    else if (n === 'rosette' || n === 'ribbon' || n === 'badge') {   // blue farm-fair rosette (ribbon: with tails; badge: a gold medal on a ribbon)
      const c = n === 'badge' ? P.gold : P.blue, d = n === 'badge' ? P.goldSh : P.blueDk;
      if (n !== 'badge') { px(x - 3, y + 3, P.red, 2, 5); px(x + 2, y + 3, P.red, 2, 5); px(x - 3, y + 7, P.redDk); px(x + 3, y + 7, P.redDk); }
      else { line(x - 3, y - 7, x - 1, y - 3, P.red); line(x + 3, y - 7, x + 1, y - 3, P.blue); }
      for (let k = 0; k < 8; k++) { const q = k * Math.PI / 4; disc(x + Math.round(Math.cos(q) * 3), y + Math.round(Math.sin(q) * 3), 2, d); }
      disc(x, y, 4, c); disc(x, y, 2, P.trim); px(x, y, c); }
    else if (n === 'quest') { px(x - 5, y - 6, P.out, 11, 13); px(x - 4, y - 5, P.trim, 9, 11); [-3, 0, 3].forEach((d, i) => { px(x - 3, y + d - 1, i ? P.offDk : P.green, 2, 2); px(x, y + d - 1, P.edge, 3, 1); });
      px(x - 2, y - 7, P.edge, 5, 2); }
    else if (n === 'shears') { px(x - 1, y - 1, P.goldSh, 3, 3); line(x, y, x - 4, y - 6, P.gold); line(x, y, x + 4, y - 6, P.gold); line(x + 1, y, x - 3, y - 6, P.goldHi);
      disc(x - 3, y + 4, 2, P.red); disc(x + 3, y + 4, 2, P.red); px(x - 3, y + 4, P.trim); px(x + 3, y + 4, P.trim); }
    else if (n === 'gate') { [-5, 5].forEach(d => px(x + d - 1, y - 6, P.woodSh, 2, 13)); [-3, 1, 5].forEach(d => px(x - 4, y + d - 2, P.wood, 9, 1)); line(x - 4, y + 3, x + 4, y - 5, P.wood); }
    else if (n === 'tick') { line(x - 4, y, x - 1, y + 3, P.greenDk); line(x - 1, y + 3, x + 4, y - 3, P.greenDk); line(x - 4, y - 1, x - 1, y + 2, P.green); line(x - 1, y + 2, x + 4, y - 4, P.green); }
    else if (n === 'lock') { px(x - 4, y - 1, P.inkSoft, 9, 7); px(x - 3, y, P.offDk, 7, 5); ring(3, P.inkSoft); px(x - 4, y - 1, P.inkSoft, 9, 1); px(x, y + 2, P.trim, 1, 2); }
    else if (n === 'x2') F.stamp(ctx, 'x2', x, y, 1);
    else if (n === 'fleece') { disc(x, y, 5, P.goldSh); disc(x, y, 4, P.gold); [[-2, -1], [1, -2], [2, 1], [-1, 2]].forEach(q => px(x + q[0], y + q[1], P.goldHi)); }
    else if (n === 'cap') { px(x - 4, y + 2, P.pom, 8, 2); px(x - 3, y, P.cap, 6, 2); px(x - 2, y - 2, P.cap, 4, 2); px(x - 1, y - 3, P.capSh, 2, 1); px(x + 2, y - 4, P.capSh, 2, 1); px(x + 4, y - 4, P.pom, 2, 2);
      px(x - 4, y + 4, P.capSh, 8, 1); }
    else if (n === 'scarf') { px(x - 4, y - 2, P.scarf, 8, 3); px(x + 1, y + 1, P.scarf, 2, 4); px(x - 4, y - 2, P.redDk, 8, 1); }
    else if (n === 'rested') { for (let j = -5; j < 5; j++) for (let i = -5; i < 5; i++) { const a1 = (i + 0.5) ** 2 + (j + 0.5) ** 2 <= 22, a2 = (i - 1.5) ** 2 + (j + 0.5) ** 2 <= 16; if (a1 && !a2) px(x + i, y + 1 + j, P.goldSh); }
      px(x - 4, y - 4, P.pom, 4, 1); px(x - 3, y - 5, P.cap, 3, 1); px(x - 1, y - 6, P.cap, 3, 1); px(x + 2, y - 6, P.capSh, 1, 2); px(x + 2, y - 4, P.pom, 2, 2); }
    else if (n === 'spring') { for (let k = 0; k < 5; k++) { const q = k * Math.PI * 2 / 5 - Math.PI / 2; disc(x + Math.round(Math.cos(q) * 3), y + Math.round(Math.sin(q) * 3), 2, P.pink); } px(x - 1, y - 1, P.gold, 2, 2); }
    else if (n === 'summer') { for (let k = 0; k < 8; k++) { const q = k * Math.PI / 4; px(x + Math.round(Math.cos(q) * 6), y + Math.round(Math.sin(q) * 6), P.goldSh); } disc(x, y, 4, P.gold); }
    else if (n === 'autumn') { for (let j = -4; j <= 4; j++) { const w = 4 - Math.abs(j) + (j < 2 ? 1 : 0); px(x - w, y + j, P.leaf, 2 * w + 1, 1); } line(x, y - 4, x, y + 6, P.leafSh); }
    else if (n === 'winter') { for (let k = 0; k < 3; k++) { const q = k * Math.PI / 3; line(x - Math.round(Math.cos(q) * 5), y - Math.round(Math.sin(q) * 5), x + Math.round(Math.cos(q) * 5), y + Math.round(Math.sin(q) * 5), P.blue); } px(x, y, P.trim); }
    else if (n === 'crown' || n === 'sunhat' || n === 'acorn' || n === 'bobble') squash(() => hat(1, y + 3, n, false, x - 3), x, y + 3, 2, 2);
    else if (n === 'golden') F.golden(ctx, x, y + 5, 0);
    else if (n === 'star') squash(() => F.star(ctx, x + 3, y + 2, 0.5), x, y, 1.4, 1.4);
    else if (n === 'firefly') { F.firefly(ctx, x, y, 1); F.firefly(ctx, x - 3, y + 3, 0.6); }
    else if (n === 'butterfly') F.butterfly(ctx, x, y + 1, 0, 0);
    else if (n === 'pip' || n === 'pipOff') F.pip(ctx, x - 1, y - 1, n === 'pip');
    else if (n === 'barn' || n === 'barnShut' || n === 'barnBig' || n === 'barnBigShut') {   // pick-screen door: open doors, or shut with a z; Big = 2x with a dim sun on the roof
      const N = NIGHTI, sh = /Shut$/.test(n), s = /Big/.test(n) ? 2 : 1;
      const R = (dx, dy, c, w, h) => px(x + dx * s, y + dy * s, c, (w || 1) * s, (h || 1) * s);
      if (s === 2) disc(x + 7, y - 15, 4, N.sun);
      for (let j = 0; j < 5; j++) R(-2 - j, -7 + j, N.out, 5 + 2 * j, 1);
      for (let j = 1; j < 5; j++) R(-1 - j, -7 + j, N.roof, 3 + 2 * j, 1);
      R(-6, -2, N.out, 13, 8); R(-5, -2, N.wall, 11, 7); R(-6, -3, N.trim, 13, 1);
      R(-2, 1, sh ? N.door : N.out, 5, 4);
      if (sh) { line(x - 2 * s, y + s, x + 2 * s, y + 4 * s, N.trim); line(x + 2 * s, y + s, x - 2 * s, y + 4 * s, N.trim);
        if (B.art && B.art.text) B.art.text(ctx, 'z', x + 8 * s, y - 10 * s, {a: a0 * 0.8, col: N.z, k: s}); }
    }
    ctx.globalAlpha = 1;
  };
})(window.BB);

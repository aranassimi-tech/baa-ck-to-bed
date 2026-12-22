// Baa-ck to Bed: farmart.js, the Sleepy Sheep Farm as smooth cartoon art (Mira's team, Pixel Artist). v3: the cartoon style (the Director,
// 22 Dec 2026): canvas paths (arc, ellipse, bezier, roundRect, gradients) in logical units on the 130x267 canvas, which main.js renders at
// device resolution through setTransform (BB.K device px per unit). Same look as js/icons.js: rounded shapes, soft dark-brown outlines
// (never black), warm saturated fills, a small highlight, cute faces. Spec: docs/game-design.md 11 (Gus), docs/cozy-ui.md (Uma).
// No pure white anywhere (the lightest colours are #fffaf2 wool and #fffcf4 shine); nothing flashes, bursts are local to the tap.
//
// PALETTES   F.DAY / F.NIGHT (scene + UI keys), F.SEASON[id].day / .night (scene overrides per season)
//   pal(now) -> palette for the real local clock (BB.farm.dayPhase) and calendar season (BB.farm.season): scene keys tinted by part
//     (dawn pink, day, dusk orange, night moonlit blue), each part fading in over its first 2 minutes; UI keys are the day set from dawn
//     to dusk and the night set at night.   .part .season .k      ink(now) -> text colour on panels   mode(now) -> 'day' | 'night'
// LAYOUT     F.L: hud, field {y0, y1, spots [[x, y] x14]}, goal, panel, tabs [4], and scene spots (barn, dog, shearer, wheel, mill, wbarn,
//   loom, starloom, sun). Logical units. v3 moves loom, star loom and the sun below the cozy HUD (it covers y 0-44).
// SCENE      draw(ctx, o): o = {now, own {helper id: level}, flock [{cap, hat}], gold, scarves, field [sheep, see below], golden {x, y, frame}
//   | null, star {x, y, t} | null, smalls [{kind, x, y, t, frame}], f {dog, wheel, mill, loom, starloom, shearer, wbarn} frames, part, season, shut}
//   field sheep: {x, y, frame 0 graze | 1 head up, cap, hat, gold, flip, sq [sx, sy], ring 0..1, tier, hit, poof, nap, lamb, walk, scarf, now}
// SPRITES (x = centre, y = ground line unless noted; frame args for Kai)
//   sheep(ctx, x, y, o)  (legacy sheep(ctx, x, y, frame, cap, gold, flip) still works)   lamb(ctx, x, y, frame, flip, scarf, sq)
//   golden(ctx, x, y, frame 0-3 | now, kind)   barn(ctx, x, y, shut) (left edge x)   helper(ctx, id, x, y, frame)
//   dog(ctx, x, y, frame, scarf)  wheel(.., 0-3)  mill(.., 0-3)  loom(.., 0-3)  starloom(.., 0-3)  shearer(.., 0-1)  wbarn(.., frame)
//   butterfly(ctx, x, y, frame 0-1, hue 0-2)  firefly(ctx, x, y, t 0..1)  star(ctx, x, y, t 0..1)   small(ctx, kind, x, y, now, i)
//   tuft(ctx, x, y, t)  fly(ctx, x0, y0, x1, y1, k, lift)  stream(ctx, x0, y0, x1, y1, u, n, gap, d)  sq(u)  ring(ctx, x, y, t, tier)
//   comboPulse(ctx, x, y, w, h, tier, now)  burst(ctx, x, y, t, kind)  stamp(ctx, text, x, y, t)  num(ctx, s, x, y, o)  pop(ctx, s, x, y, t, o)
// UI HELPERS panel, button, bar, pip, tabIcon (smooth stand-ins; the farm UI itself is ui2.js)   icon(name, ctx, x, y, a): ui2 icons where they
//   exist, else drawn here; barn barnShut barnBig barnBigShut are drawn here.
window.BB = window.BB || {};
(function (B) {
  const F = B.farmart = {v21: true, v3: true};   // v21: the UI switches from its stand-ins to this art; v3: cartoon paths
  let X = null;
  const TAU = Math.PI * 2, SHINE = '#fffcf4', NSKY = '#2b2f6e';
  // ---------- palettes ----------
  const DAY = F.DAY = {
    sky: '#7cc8f4', skyLo: '#d4f0fb', sun: '#ffd873', sunSh: '#f5a94a', cloud: '#fffaf2', cloudSh: '#dfeaf4', moon: '#fff1c4', moonSh: '#e6cf8e', starC: '#fff1c4',
    hillFar: '#a6dc84', hill: '#7cc860', grass: '#8fd86a', grassHi: '#b2e888', grassSh: '#5fae4e', dirt: '#e8bf84', dirtSh: '#c8955a', flower: '#f48fb1', flower2: '#ffd873',
    wall: '#e8574a', wallSh: '#c0433a', roof: '#a83c5e', roofHi: '#c4567a', trim: '#fff4e0', door: '#b84a44', doorIn: '#5a3040', loft: '#5a3040',
    wool: '#fffaf2', woolSh: '#eadfcf', face: '#5a4048', eye: '#3a2630', out: '#6b4430', soft: '#8f7a6a', cap: '#b9a3e3', capSh: '#9a82cf', pom: '#fff4e0',
    wood: '#d9a46a', woodSh: '#a8743e', stone: '#e4dccf', stoneSh: '#b8ad9e', dog: '#e0995a', dogHi: '#fbe6c8', dogSh: '#b8733e', dogDk: '#8a5232',
    sail: '#fff4e0', sailSh: '#e3d3b8', thread: '#f48fb1', threadB: '#6fa8e8', skin: '#f6caa4', shirt: '#6fa8e8', shirtSh: '#4a7cc0', hat: '#ffd873', hatSh: '#e8b24a',
    gold: '#ffcf4a', goldSh: '#e8a83a', goldHi: '#fff0a8', scarf: '#e8574a', scarfSh: '#b83a30', fly: '#fff0a0', flyGlow: '#e8f08a', bfly: '#f48fb1', bfly2: '#ffd873', bfly3: '#8fcbf2',
    leaf: '#f59a4a', leafSh: '#c8702a', blush: '#f48fb1', dome: '#6fa8e8', domeSh: '#4a7cc0', steel: '#dfe5ee',
    // UI
    cream: '#fff3d6', creamSh: '#ecd9b0', card: '#fff8e8', edge: '#8a5a3c', edgeDk: '#5c3a28', ink: '#3b2a20', inkSoft: '#7a5a44',
    green: '#4fbf5a', greenDk: '#2e7a36', greenHi: '#7ad884', off: '#bfb3a0', offDk: '#8f8574', track: '#e6d3ae', red: '#e8483a', redDk: '#a8322c',
    blue: '#3f8fd8', blueDk: '#2a62a0', pink: '#f08ab0', rate: '#2e7a36', pop: '#fff3d6', popOut: '#3b2a20', ring: '#fff3d6', btnInk: '#fff3d6', offInk: '#5c4a3a'
  };
  const NIGHT = F.NIGHT = Object.assign({}, DAY, {
    sky: '#2b2f6e', skyLo: '#5b4a8f', sun: '#fff1c4', sunSh: '#e6cf8e', cloud: '#7472b0', cloudSh: '#5c5a98', moon: '#fff1c4', moonSh: '#e6cf8e', starC: '#fff1c4',
    hillFar: '#3e5c80', hill: '#3f6e72', grass: '#4a7e6a', grassHi: '#5c9480', grassSh: '#386656', dirt: '#7a6a7a', dirtSh: '#5a4e62', flower: '#c88ac0', flower2: '#e8d48a',
    wall: '#b84a5c', wallSh: '#943a4e', roof: '#6a3a72', roofHi: '#7e4a86', trim: '#d8cfee', door: '#7a3a52', doorIn: '#3a2440', loft: '#ffd873',
    wool: '#ece8f6', woolSh: '#c2bcdc', face: '#3e3050', eye: '#241a30', out: '#3e3668', soft: '#6a6496', cap: '#a48ee0', capSh: '#7e6cc0', pom: '#ece8f6',
    wood: '#a8805a', woodSh: '#7a5a44', stone: '#a4a2c4', stoneSh: '#7c7aa2', dog: '#b07850', dogHi: '#e0cfc6', dogSh: '#8a5a3e', dogDk: '#5e3e34',
    sail: '#dcd8f0', sailSh: '#aeaad0', thread: '#d88ac0', threadB: '#7a92d8', skin: '#e0b098', shirt: '#6a86d0', shirtSh: '#4a62a8', hat: '#e0c070', hatSh: '#b8964a',
    gold: '#f4c650', goldSh: '#c8943a', goldHi: '#fff0b0', scarf: '#d0505a', scarfSh: '#983844', fly: '#fff4a0', flyGlow: '#d8f08a', leaf: '#c07a4a', leafSh: '#8a5232',
    blush: '#d88ab0', dome: '#5a6ac0', domeSh: '#424e98', steel: '#c4c8e0',
    cream: '#2a3060', creamSh: '#222852', card: '#343a72', edge: '#5a64a8', edgeDk: '#161a3a', ink: '#ece0c4', inkSoft: '#a8a4c0',
    green: '#3e9a50', greenDk: '#2a6a38', greenHi: '#5ab86a', off: '#3a3f62', offDk: '#2a2e50', track: '#1a1e40', red: '#d8463a', redDk: '#9a2e2a',
    blue: '#5a8ad8', blueDk: '#3a5a9a', rate: '#8ad898', pop: '#ece0c4', popOut: '#161a3a', ring: '#ece0c4', btnInk: '#ece0c4', offInk: '#a8a4c0'
  });
  // seasons repaint the scene (11.1): spring blossom, summer gold and deep green, autumn russet and golden grass, winter snow
  F.SEASON = {
    spring: {day: {}, night: {}},
    summer: {day: {grass: '#7fd05a', grassHi: '#a8e276', grassSh: '#4f9e44', hill: '#62b850', hillFar: '#8ed070', flower: '#ffd873', flower2: '#f59a4a'},
      night: {grass: '#467a5c', grassHi: '#56906c'}},
    autumn: {day: {grass: '#d8c860', grassHi: '#e8da80', grassSh: '#b09a40', hill: '#e0a04a', hillFar: '#ecc070', flower: '#f59a4a', flower2: '#e8574a', sky: '#8cc4ec', skyLo: '#f8e2c4'},
      night: {grass: '#6a6a4e', grassHi: '#7c7a5a', grassSh: '#55553e', hill: '#6a5a4c', hillFar: '#4a4a62', flower: '#b0704a', flower2: '#9a5050'}},
    winter: {day: {grass: '#eef3f6', grassHi: '#f8fafc', grassSh: '#c4d6e4', hill: '#e2ecf2', hillFar: '#d0e0ec', sky: '#9cd0f0', skyLo: '#e4f2fa', flower: '#c4d6e4', flower2: '#a8c4dc', dirt: '#d4dfe8', dirtSh: '#b0c2d2'},
      night: {grass: '#8a96c4', grassHi: '#a6b0da', grassSh: '#6e78a8', hill: '#7a86b8', hillFar: '#5e6898', flower: '#a6b0da', flower2: '#8a96c4', dirt: '#7a84b0', dirtSh: '#646ea0'}}
  };
  const SCENE = ['sky', 'skyLo', 'sun', 'sunSh', 'cloud', 'cloudSh', 'moon', 'moonSh', 'starC', 'hillFar', 'hill', 'grass', 'grassHi', 'grassSh', 'dirt', 'dirtSh', 'flower', 'flower2',
    'wall', 'wallSh', 'roof', 'roofHi', 'trim', 'door', 'doorIn', 'loft', 'wool', 'woolSh', 'face', 'eye', 'out', 'soft', 'cap', 'capSh', 'pom', 'wood', 'woodSh',
    'stone', 'stoneSh', 'dog', 'dogHi', 'dogSh', 'dogDk', 'sail', 'sailSh', 'thread', 'threadB', 'skin', 'shirt', 'shirtSh', 'hat', 'hatSh', 'gold', 'goldSh', 'goldHi',
    'scarf', 'scarfSh', 'fly', 'flyGlow', 'leaf', 'leafSh', 'blush', 'dome', 'domeSh', 'steel'];
  const KEEP = {moon: 1, starC: 1, loft: 1, fly: 1, flyGlow: 1};   // these never take the dawn / dusk tint
  const TINT = {   // dawn and dusk: the day scene mixed toward a warm light; their skies are their own
    dawn: {to: '#f4a0b8', k: 0.14, sky: '#f6b2c8', skyLo: '#ffe0c4'},
    dusk: {to: '#ff8a40', k: 0.2, sky: '#8a6ac0', skyLo: '#ffb27a'}
  };
  const mix = (a, b, t) => B.mix ? B.mix(a, b, t) : a;
  const rgba = (h, a) => { const n = parseInt(String(h).slice(1, 7), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; };
  const phase = now => { try { if (B.farm && B.farm.dayPhase) return B.farm.dayPhase(now); } catch (e) {}
    const h = new Date(now).getHours(); return {part: h >= 21 || h < 5 ? 'night' : h < 6 ? 'dawn' : h < 20 ? 'day' : 'dusk', t: 0.5}; };
  const seasonOf = now => { try { if (B.farm && B.farm.season) return B.farm.season(now).id || 'spring'; } catch (e) {} return 'spring'; };
  const LEN = {dawn: 1, day: 14, dusk: 1, night: 8};   // hours, for the 2-minute fade-in at each turn
  function scenePal(part, season) {
    const S = F.SEASON[season] || F.SEASON.spring, base = part === 'night' ? Object.assign({}, NIGHT, S.night) : Object.assign({}, DAY, S.day);
    const T = TINT[part]; if (!T) return base;
    const o = Object.assign({}, base); SCENE.forEach(k => { if (!KEEP[k]) o[k] = mix(base[k], T.to, T.k); });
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

  // ---------- path helpers (logical units; LW = the outline, about 2 CSS px on a phone) ----------
  const LW = 0.7;
  const use = ctx => { X = ctx; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; };
  const fs = (fill, lw, col) => { if (fill) { X.fillStyle = fill; X.fill(); } if (lw !== 0) { X.strokeStyle = col || P.out; X.lineWidth = lw || LW; X.stroke(); } };
  const circ = (x, y, r, fill, lw, col) => { X.beginPath(); X.arc(x, y, Math.max(0.01, r), 0, TAU); fs(fill, lw, col); };
  const ell = (x, y, rx, ry, rot, fill, lw, col) => { X.beginPath(); X.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot || 0, 0, TAU); fs(fill, lw, col); };
  const rr = (x, y, w, h, r, fill, lw, col) => { X.beginPath(); if (X.roundRect) X.roundRect(x, y, w, h, r); else X.rect(x, y, w, h); fs(fill, lw, col); };
  const poly = (pts, fill, lw, col) => { X.beginPath(); for (let i = 0; i < pts.length; i++) i ? X.lineTo(pts[i][0], pts[i][1]) : X.moveTo(pts[i][0], pts[i][1]); X.closePath(); fs(fill, lw, col); };
  const ln = (pts, col, lw) => { X.beginPath(); for (let i = 0; i < pts.length; i++) i ? X.lineTo(pts[i][0], pts[i][1]) : X.moveTo(pts[i][0], pts[i][1]); X.strokeStyle = col || P.out; X.lineWidth = lw || LW; X.stroke(); };
  const seg = (x0, y0, x1, y1, col, lw) => { X.beginPath(); X.moveTo(x0, y0); X.lineTo(x1, y1); X.strokeStyle = col || P.out; X.lineWidth = lw || LW; X.stroke(); };
  const rod = (x0, y0, x1, y1, col, w) => { seg(x0, y0, x1, y1, P.out, w + LW * 1.4); seg(x0, y0, x1, y1, col, w); };   // an outlined thick line
  const puffs = pts => { X.beginPath(); for (let i = 0; i < pts.length; i++) { const p = pts[i]; X.moveTo(p[0] + p[2], p[1]); X.arc(p[0], p[1], p[2], 0, TAU); } };
  function fluff(pts, fill, lw, col) {         // a fluffy outline: union of circles, stroked once (double width) then filled (no inner lines)
    puffs(pts); if (lw !== 0) { X.strokeStyle = col || P.out; X.lineWidth = (lw || LW) * 2; X.stroke(); } X.fillStyle = fill; X.fill(); }
  function under(pts, sh, cx, cy, rx, ry) { X.save(); puffs(pts); X.clip(); ell(cx, cy, rx, ry, 0, sh, 0); X.restore(); }   // belly shade inside a fluff
  const ga = (a, fn) => { const a0 = X.globalAlpha; X.globalAlpha = a0 * a; fn(); X.globalAlpha = a0; };
  const shine = (x, y, rx, ry, rot, a) => ga((a || 0.65) * (P.part === 'night' ? 0.4 : 1), () => ell(x, y, rx, ry || rx * 0.6, rot == null ? -0.5 : rot, SHINE, 0));
  const blush = (x, y, r) => ga(0.6, () => circ(x, y, r || 0.8, P.blush, 0));
  const eyeDot = (x, y, r) => { circ(x, y, r, P.eye, 0); circ(x - r * 0.3, y - r * 0.38, r * 0.4, SHINE, 0); };
  const shutEye = (x, y, r) => { X.beginPath(); X.arc(x, y - r * 0.4, r, 0.35, Math.PI - 0.35); X.strokeStyle = P.eye; X.lineWidth = 0.45; X.stroke(); };
  function star5(x, y, r, inner, rot) { X.beginPath(); for (let i = 0; i < 10; i++) { const t = -Math.PI / 2 + (rot || 0) + i * Math.PI / 5, q = i % 2 ? r * (inner || 0.5) : r; X.lineTo(x + q * Math.cos(t), y + q * Math.sin(t)); } X.closePath(); }
  function twinkle(x, y, r) { X.beginPath(); X.moveTo(x, y - r); X.quadraticCurveTo(x, y, x + r, y); X.quadraticCurveTo(x, y, x, y + r); X.quadraticCurveTo(x, y, x - r, y); X.quadraticCurveTo(x, y, x, y - r); X.closePath(); }
  const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

  // ---------- layout (Uma 1.1; v3: loom, star loom and sun sit below the cozy HUD, which covers y 0-44) ----------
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
    wbarn: {x: 80, y: 74}, loom: {x: 27, y: 48}, starloom: {x: 58, y: 46}, sun: {x: 13, y: 54}
  };

  // ---------- scene: sky, sun or moon, clouds or stars, hills, the meadow and its season touches ----------
  const CLOUDS = [[58, 60, 16], [92, 51, 11]];
  function sunFace(x, y, r) { shutEye(x - r * 0.36, y - r * 0.05, r * 0.17); shutEye(x + r * 0.36, y - r * 0.05, r * 0.17); blush(x - r * 0.56, y + r * 0.28, r * 0.15); blush(x + r * 0.56, y + r * 0.28, r * 0.15);
    X.beginPath(); X.arc(x, y + r * 0.18, r * 0.16, 0.3, Math.PI - 0.3); X.strokeStyle = P.out; X.lineWidth = 0.45; X.stroke(); }
  function sun(x, y, warm, now) {
    const g = X.createRadialGradient(x, y, 4, x, y, warm ? 16 : 13); g.addColorStop(0, rgba(P.sun, 0.55)); g.addColorStop(1, rgba(P.sun, 0));
    X.fillStyle = g; X.beginPath(); X.arc(x, y, warm ? 16 : 13, 0, TAU); X.fill();
    const rs = now ? now / 24000 * TAU : 0, rp = now ? 0.5 * Math.sin(now / 1200 * TAU) : 0;   // Kai: the rays turn slowly and breathe
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.2 + rs, r0 = 8.4, r1 = (i & 1 ? 9.8 : 10.8) + (i & 1 ? -rp : rp); rod(x + Math.cos(a) * r0, y + Math.sin(a) * r0, x + Math.cos(a) * r1, y + Math.sin(a) * r1, P.sun, 1.1); }
    circ(x, y, 6.8, P.sun); X.save(); X.beginPath(); X.arc(x, y, 6.8, 0, TAU); X.clip(); circ(x + 2, y + 3.5, 6.5, rgba(P.sunSh, 0.45), 0); X.restore();
    sunFace(x, y, 6.8); shine(x - 3, y - 3.8, 1.6, 0.9, -0.6);
  }
  function moon(x, y, r) {
    const g = X.createRadialGradient(x, y, r * 0.6, x, y, r * 2.2); g.addColorStop(0, rgba(P.moon, 0.35)); g.addColorStop(1, rgba(P.moon, 0));
    X.fillStyle = g; X.beginPath(); X.arc(x, y, r * 2.2, 0, TAU); X.fill();
    circ(x, y, r, P.moon, LW, P.soft); X.fillStyle = P.moonSh; [[0.42, 0.4, 0.15], [0.55, -0.15, 0.1], [-0.4, 0.5, 0.11]].forEach(q => { X.beginPath(); X.arc(x + q[0] * r, y + q[1] * r, q[2] * r, 0, TAU); X.fill(); });
    sunFace(x, y, r);
    const s = r / 12, cx = x - r * 0.2, cy = y - r * 0.72;   // a little lilac nightcap, its tip drooping right
    poly([[cx - 8 * s, cy + 2 * s], [cx - 4 * s, cy - 7 * s], [cx + 4 * s, cy - 10 * s], [cx + 13 * s, cy - 4 * s], [cx + 9 * s, cy - 2 * s], [cx + 6 * s, cy - 5 * s], [cx + 8 * s, cy + 2 * s]], P.cap, 0.55);
    rr(cx - 9 * s, cy, 18 * s, 4.5 * s, 2.2 * s, P.pom, 0.55); circ(cx + 13.5 * s, cy - 2.5 * s, 3 * s, P.pom, 0.55);
  }
  function cloudAt(cx, cy, w) { const k = w / 16; X.save(); X.translate(cx, cy); spr('fa:cl:' + w, -11.5 * k, -7.5 * k, 23 * k, 16 * k, () => cloudAt0(0, 0, w)); X.restore(); }
  function cloudAt0(cx, cy, w) {
    const k = w / 16, pts = [[cx - 5 * k, cy + 0.5, 3.2 * k], [cx - 1 * k, cy - 2 * k, 4 * k], [cx + 4 * k, cy - 0.8 * k, 3.4 * k], [cx + 7 * k, cy + 1, 2.4 * k], [cx - 8 * k, cy + 1.5, 2.2 * k], [cx + 1 * k, cy + 1.5, 3 * k]];
    fluff(pts, P.cloud, 0.55, mix(P.out, P.skyLo, 0.45)); under(pts, P.cloudSh, cx, cy + 4.2 * k, 11 * k, 2.4 * k); shine(cx - 2 * k, cy - 3.4 * k, 1.8 * k, 0.8 * k, -0.3, 0.5);
  }
  function flower(x, y, c, r) { r = r || 0.75; for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - Math.PI / 2; circ(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.8, c, 0.3); } circ(x, y, r * 0.55, c === P.flower2 ? P.leafSh : P.flower2, 0); }
  function scene(now) {
    const W = B.W, H = B.H, h = L.horizon, night = P.part === 'night', soft = mix(P.out, P.hill, 0.35);
    const key = P.part + P.season + P.k, X0 = X;   // Theo: the sky and the static front (hills, meadow, tufts, flowers) are cached per palette
    lay('fa:sky:' + key, W, h + 9, () => { const sg = X.createLinearGradient(0, 0, 0, h + 8); sg.addColorStop(0, P.sky); sg.addColorStop(0.55, mix(P.sky, P.skyLo, 0.55)); sg.addColorStop(1, P.skyLo);
      X.fillStyle = sg; X.fillRect(-1, -1, W + 2, h + 10); }, 0, true);
    const sb = 0.8 * Math.sin(now / 2300 * TAU);   // Kai: the sun or moon bobs gently
    if (night) { for (let k = 0; k < 30; k++) { const sx = hash(k, 77) * W, sy = 30 + hash(k, 78) * 38, tw = 0.5 + 0.5 * Math.sin(now / (M.twinkle * 1.6) * TAU + k * 2.3);   // a smooth twinkle
        if (k % 5 === 0) { X.globalAlpha = 0.55 + 0.45 * tw; twinkle(sx, sy, 1.3 + 0.5 * tw); fs(P.starC, 0); X.globalAlpha = 1; }
        else { X.globalAlpha = 0.45 + 0.45 * tw; circ(sx, sy, 0.38, P.starC, 0); X.globalAlpha = 1; } }
      moon(L.sun.x, L.sun.y - 1 + sb, 6.2); shoot(now); }
    else { const sy = P.part === 'dusk' ? L.sun.y + 12 : P.part === 'dawn' ? L.sun.y + 8 : L.sun.y; sun(L.sun.x, sy + sb, P.part !== 'day', now); }
    for (let c = 0; c < CLOUDS.length; c++) {   // Kai: they drift slowly across the sky and wrap
      const w = CLOUDS[c][2], cy = CLOUDS[c][1] + 0.6 * Math.sin(now / 3100 * TAU + c * 2), cx = ((CLOUDS[c][0] + now / M.cloud * (c ? 0.7 : 1)) % (W + 34)) - 17; cloudAt(cx, cy, w); }
    lay('fa:front:' + key, W, H, () => front(W, H, h, soft), 50);   // from the bunting and hill tops down
  }
  // Theo: spr draws a cached sprite in the current transform (x0, y0, w, h local box), at the density the transform needs (0.5 steps)
  function spr(k, x0, y0, w, h, draw) { const t = X.getTransform(), al = !t.b && !t.c && t.d > 0 && Math.abs(Math.abs(t.a) - t.d) < 1e-3, fl = al && t.a < 0, X0 = X;   // unrotated, even scale: a 1:1 blit (mirrored too)
    const d = al ? Math.round(t.d * 16) / 16 : Math.max(1, Math.ceil(Math.hypot(t.a, t.b) * 2) / 2);
    const c = B.cache && B.cache(k + '|' + P.part + P.season + P.k + (al ? fl ? '|af' : '|a' : ''), w, h, g => { use(g); if (fl) { g.translate(x0 + w, -y0); g.scale(-1, 1); } else g.translate(-x0, -y0); try { draw(); } finally { use(X0); } }, d);
    if (!c) return draw(); if (al) { X.save(); X.setTransform(1, 0, 0, 1, Math.round(fl ? t.e + (x0 + w) * t.a : t.e + x0 * t.a), Math.round(t.f + y0 * t.d)); X.drawImage(c, 0, 0); X.restore(); } else X.drawImage(c, x0, y0, w, h); }
  function lay(k, w, h, draw, y0, op) { y0 = y0 || 0; const hh = h - y0, X0 = X, c = B.cache && B.cache(k, w, hh, g => { use(g); g.translate(0, -y0); try { draw(); } finally { use(X0); } }, 0, op);
    if (!c) return draw(); const t = X.getTransform();   // a 1:1 device blit (no resampling) when the layer sits on whole pixels
    if (!t.b && !t.c && Math.abs(t.a * w - c.width) < 0.6 && Math.abs(t.d * hh - c.height) < 0.6) { X.save(); X.setTransform(1, 0, 0, 1, Math.round(t.e), Math.round(t.f + y0 * t.d)); X.drawImage(c, 0, 0); X.restore(); }
    else X.drawImage(c, 0, y0, w, hh); }
  function front(W, H, h, soft) {
    if (P.season === 'summer') {                // the fair's bunting
      const y = 58, yy = i => y + 2 * Math.sin(i / 10);
      X.beginPath(); for (let i = -2; i <= W + 2; i += 2) i > -2 ? X.lineTo(i, yy(i)) : X.moveTo(i, yy(i)); X.strokeStyle = P.woodSh; X.lineWidth = 0.4; X.stroke();
      for (let i = 4; i < W; i += 8) { const c = [P.red, P.gold, P.blue][(i >> 3) % 3]; poly([[i - 2.2, yy(i - 2.2)], [i + 2.2, yy(i + 2.2)], [i, yy(i) + 3.6]], c, 0.45); } }
    // far hills, then the mill's hill
    X.beginPath(); X.moveTo(-2, h + 12); for (let i = -2; i <= W + 2; i += 2) X.lineTo(i, h - 4 - 4 * Math.sin(i / 19 + 0.5) - 2 * Math.sin(i / 7)); X.lineTo(W + 2, h + 12); X.closePath();
    fs(P.hillFar, 0.6, mix(P.out, P.hillFar, 0.5));
    X.beginPath(); X.moveTo(64, h + 12); for (let i = 64; i <= W + 2; i += 2) X.lineTo(i, Math.min(h + 12, L.mill.y - 1 + Math.pow((i - L.mill.x) / 26, 2) * 16)); X.lineTo(W + 2, h + 12); X.closePath();
    fs(P.hill, 0.6, soft); ga(0.5, () => { X.beginPath(); X.ellipse(L.mill.x - 6, L.mill.y + 3, 10, 2.2, -0.15, 0, TAU); X.fillStyle = P.grassHi; X.fill(); });
    // the meadow: a soft wavy top edge, light at the back
    const gg = X.createLinearGradient(0, h + 4, 0, h + 50); gg.addColorStop(0, P.grassHi); gg.addColorStop(1, P.grass);
    X.beginPath(); X.moveTo(-2, H + 2); X.lineTo(-2, h + 7); for (let i = 0; i <= W + 4; i += 4) X.quadraticCurveTo(i - 2, h + 5 + (i % 8 ? 0.6 : -0.6), i, h + 6); X.lineTo(W + 2, H + 2); X.closePath();
    X.fillStyle = gg; X.fill(); X.strokeStyle = soft; X.lineWidth = 0.6; X.stroke();
    // the path from the barn door
    X.beginPath(); X.moveTo(12.2, L.ground); X.lineTo(23.2, L.ground); X.bezierCurveTo(26, 92, 30, 95, 34, 98.5); X.quadraticCurveTo(30.5, 99.4, 28, 98.6); X.bezierCurveTo(21, 96, 15, 92.5, 12.2, L.ground); X.closePath();
    fs(P.dirt, 0.5, P.dirtSh); [[18, 90, 0.6], [24, 93.4, 0.5], [28.6, 96.6, 0.45]].forEach(q => circ(q[0], q[1], q[2], P.dirtSh, 0));
    for (let k = 0; k < 46; k++) { const tx = hash(k, 9) * 126 + 2, ty = h + 10 + hash(k, 4) * 60, c = hash(k, 2) < 0.5 ? P.grassHi : P.grassSh;   // grass tufts
      X.beginPath(); X.moveTo(tx - 1.1, ty - 1.3); X.quadraticCurveTo(tx - 0.5, ty - 0.2, tx, ty); X.quadraticCurveTo(tx + 0.1, ty - 1.2, tx + 0.2, ty - 1.9); X.moveTo(tx, ty); X.quadraticCurveTo(tx + 0.6, ty - 0.3, tx + 1.3, ty - 1.2);
      X.strokeStyle = c; X.lineWidth = 0.45; X.stroke(); }
    for (let k = 0; k < 12; k++) { const tx = hash(k, 19) * 124 + 3, ty = h + 12 + hash(k, 14) * 56, c = hash(k, 5) < 0.6 ? P.flower : P.flower2;   // season touches
      if (P.season === 'winter') { X.beginPath(); X.ellipse(tx + 1.5, ty, 2.6, 1.1, 0, Math.PI, 0); fs(P.grassHi, 0.4, P.grassSh); }   // snow drifts
      else if (P.season === 'autumn') { ell(tx, ty, 1.3, 0.7, hash(k, 6) * 3, c, 0.35); seg(tx - 1, ty + 0.3, tx + 1.2, ty - 0.4, P.leafSh, 0.25); }   // fallen leaves
      else { seg(tx, ty, tx, ty + 1.6, P.grassSh, 0.35); flower(tx, ty, c); } }   // blossoms / sunflowers
    if (P.season === 'autumn') { pumpkin(121, 101, 2.6); pumpkin(126.5, 103, 1.8); }
    if (P.season === 'winter') snowman(124, 104);
  }
  function pumpkin(x, y, r) { ell(x - r * 0.45, y - r * 0.8, r * 0.7, r * 0.8, 0, P.leaf, 0.5); ell(x + r * 0.45, y - r * 0.8, r * 0.7, r * 0.8, 0, P.leaf, 0.5); ell(x, y - r * 0.8, r * 0.6, r * 0.85, 0, P.leaf, 0.5);
    rod(x, y - r * 1.6, x + 0.4, y - r * 2.1, P.grassSh, 0.5); shine(x - r * 0.5, y - r * 1.1, r * 0.22, r * 0.14, -0.5); }
  function snowman(x, y) {
    const s = P.grassHi; circ(x, y - 3.6, 3.8, s, 0.6, P.soft); circ(x, y - 9, 2.7, s, 0.6, P.soft);
    eyeDot(x - 0.9, y - 9.4, 0.38); eyeDot(x + 0.9, y - 9.4, 0.38); poly([[x - 0.1, y - 8.6], [x - 2.4, y - 8.2], [x - 0.1, y - 8]], P.leaf, 0.3);
    rr(x - 2.8, y - 7.1, 5.6, 1.3, 0.6, P.scarf, 0.4); rr(x + 0.8, y - 6.4, 1.3, 2.6, 0.5, P.scarf, 0.4); blush(x - 1.6, y - 8.5, 0.5); blush(x + 1.6, y - 8.5, 0.5);
    circ(x, y - 4.4, 0.35, P.out, 0); circ(x, y - 2.8, 0.35, P.out, 0);
  }

  // ---------- barn (the farm's own, red, cream trim; loft lit at night; snow on the roof in winter) ----------
  F.barn = function (ctx, x, y, shut) {
    use(ctx); const w = L.barn.w, top = y - L.barn.h, night = P.part === 'night';
    const roofP = [[x - 0.2, top + 11.6], [x + 3.4, top + 4.4], [x + 15, top - 0.2], [x + 26.6, top + 4.4], [x + 30.2, top + 11.6]];
    ga(0.25, () => ell(x + 15, y + 0.3, 16, 1.6, 0, P.out, 0));   // a soft ground shadow
    rr(x + 1.5, y - 17.5, w - 3, 17.5, [0, 0, 1.2, 1.2], P.wall);
    X.save(); rr(x + 1.5, y - 17.5, w - 3, 17.5, 0, null, 0); X.clip(); for (let i = x + 5.5; i < x + w - 3; i += 4) seg(i, y - 17, i, y, P.wallSh, 0.45);
    rr(x + 1.5, y - 2.4, w - 3, 2.4, 0, P.wallSh, 0); X.restore();
    poly(roofP, P.roof, 0.8); X.save(); poly(roofP, null, 0); X.clip(); poly([[x - 1, top + 6], [x + 15, top - 1], [x + 31, top + 6], [x + 31, top + 3], [x + 15, top - 3], [x - 1, top + 3]], P.roofHi, 0); X.restore();
    for (let i = 0; i < 3; i++) seg(x + 7 + i * 8, top + 3 + Math.abs(i - 1) * 1.6, x + 7 + i * 8, top + 10.4, mix(P.roof, P.out, 0.25), 0.4);
    rr(x - 0.6, top + 10.7, w + 1.2, 1.9, 0.95, P.trim, 0.6);
    if (P.season === 'winter') { const sn = P.grassHi; X.beginPath(); roofP.forEach((p, i) => i ? X.lineTo(p[0], p[1] - 0.2) : X.moveTo(p[0] + 0.8, p[1] - 1.5));
      X.strokeStyle = P.soft; X.lineWidth = 3.2; X.stroke(); X.strokeStyle = sn; X.lineWidth = 2; X.stroke(); [[x + 6, top + 4], [x + 21, top + 2.6]].forEach(q => circ(q[0], q[1], 0.9, sn, 0)); }
    const lx = x + 11.5, ly = top + 3.1;
    if (night) { const g = X.createRadialGradient(lx + 3.5, ly + 2.5, 1, lx + 3.5, ly + 2.5, 8); g.addColorStop(0, rgba(P.loft, 0.45)); g.addColorStop(1, rgba(P.loft, 0)); X.fillStyle = g; X.fillRect(lx - 5, ly - 5, 17, 15); }
    rr(lx, ly, 7, 5.4, 1.2, P.loft, 0.6); rr(lx - 0.6, ly - 0.6, 8.2, 6.6, 1.6, null, 0.9, P.trim); seg(lx + 3.5, ly, lx + 3.5, ly + 5.4, P.trim, 0.7); seg(lx, ly + 2.7, lx + 7, ly + 2.7, P.trim, 0.7);
    const dx = x + 10, dw = 10, dh = 12.5, dy = y - dh;
    rr(dx - 1, dy - 1, dw + 2, dh + 1, [1.6, 1.6, 0, 0], P.trim, 0.6);
    if (shut) { rr(dx, dy, dw, dh, [1, 1, 0, 0], P.door, 0.5); seg(dx + 0.6, dy + 0.6, dx + dw - 0.6, y - 0.4, P.trim, 0.8); seg(dx + dw - 0.6, dy + 0.6, dx + 0.6, y - 0.4, P.trim, 0.8); seg(dx + dw / 2, dy, dx + dw / 2, y, P.trim, 0.5); }
    else { rr(dx, dy, dw, dh, [1, 1, 0, 0], P.doorIn, 0.5);
      rr(dx + 2, y - 4.2, 6, 4.2, 0.9, P.hat, 0.5); seg(dx + 2.4, y - 2.8, dx + 7.6, y - 2.8, P.hatSh, 0.35); seg(dx + 2.4, y - 1.4, dx + 7.6, y - 1.4, P.hatSh, 0.35);   // a hay bale inside
      [[dx - 3.6, dx - 0.2], [dx + dw + 0.2, dx + dw + 3.6]].forEach(([a, b]) => { poly([[a, dy + 0.6], [b, dy], [b, y], [a, y]], P.door, 0.5); seg(a + 0.4, dy + 1, b - 0.4, y - 0.5, P.trim, 0.55); seg(b - 0.4, dy + 0.6, a + 0.4, y - 0.5, P.trim, 0.55); }); }
    shine(x + 6, top + 6.2, 2.4, 0.8, -0.45, 0.45);
  };

  // ---------- sheep (Uma 1.3): fluffy body, plum face, nightcap; squash, ring, nap, lamb, golden ----------
  // local coords: origin = ground under the middle, facing right (+x); flip mirrors it
  const SB = [[-5.5, -7, 3.4], [-2, -9.2, 3.4], [2, -9.2, 3.4], [5, -7, 3.2], [2.5, -5, 3.3], [-2.5, -5, 3.3], [-6, -5.3, 2.6]];
  const SBN = SB.map(p => [p[0], p[1] + 1.6, p[2]]);   // napping: the body settles onto the grass
  const HEADS = [{x: 8.6, y: -5.8, r: 0.38, ex: 9.9, ey: -6.2, hx: 8.1, hy: -8.4},   // 0 graze: head down
                 {x: 8.1, y: -8.7, r: -0.12, ex: 9.3, ey: -9.1, hx: 7.8, hy: -11.3},  // 1 head up
                 {x: 8.4, y: -4.4, r: 0.12, ex: 9.6, ey: -4.6, hx: 7.9, hy: -7.1}];   // 2 napping
  let HW = 0;   // Kai's cap wobble: the tip swings
  function hat(hx, hy, cap) {                 // a nightcap or a keepsake, on the head's top at hx, hy (local coords)
    X.save(); X.translate(hx, hy); X.rotate(-0.12);
    if (cap === 'crown') {                    // spring's flower crown
      X.beginPath(); X.ellipse(0, 0.2, 3.1, 1, 0, Math.PI * 0.95, Math.PI * 2.05); X.strokeStyle = P.grassSh; X.lineWidth = 0.6; X.stroke();
      [[-2.6, 0.2, P.flower], [-0.9, -0.6, P.flower2], [0.9, -0.6, P.flower], [2.6, 0.2, P.flower2]].forEach(q => { for (let i = 0; i < 5; i++) { const a = i * TAU / 5; circ(q[0] + Math.cos(a) * 0.62, q[1] + Math.sin(a) * 0.62, 0.55, q[2], 0.3); } circ(q[0], q[1], 0.4, q[2] === P.flower ? P.flower2 : P.flower, 0); });
    } else if (cap === 'sunhat') {            // summer's straw hat
      ell(0, 0, 4.6, 1.2, 0, P.hat, 0.55); X.beginPath(); X.ellipse(0, -0.3, 2.6, 2.4, 0, Math.PI, 0); X.closePath(); fs(P.hat, 0.55);
      X.beginPath(); X.ellipse(0, -0.4, 2.6, 0.7, 0, 0, Math.PI); X.strokeStyle = P.scarf; X.lineWidth = 0.75; X.stroke(); circ(-1.9, -0.6, 0.6, P.flower, 0.3); shine(-0.9, -2, 0.8, 0.4);
    } else if (cap === 'acorn') {             // autumn's acorn cap
      X.beginPath(); X.ellipse(0, 0, 3, 2.5, 0, Math.PI, 0); X.closePath(); fs(P.wood, 0.55);
      X.save(); X.beginPath(); X.ellipse(0, 0, 3, 2.5, 0, Math.PI, 0); X.clip(); for (let i = -4; i < 4; i += 1.4) { seg(i, 0, i + 2.5, -2.6, P.woodSh, 0.3); seg(i + 2.5, 0, i, -2.6, P.woodSh, 0.3); } X.restore();
      rr(-3.2, -0.4, 6.4, 1.1, 0.55, P.woodSh, 0.45); rod(0.2, -2.4, 0.8, -3.6, P.woodSh, 0.55);
    } else if (cap === 'bobble') {            // winter's bobble hat
      X.beginPath(); X.ellipse(0, -0.2, 2.9, 2.9, 0, Math.PI, 0); X.closePath(); fs(P.scarf, 0.55);
      seg(-1, -0.4, -0.9, -2.6, P.scarfSh, 0.35); seg(1, -0.4, 0.9, -2.6, P.scarfSh, 0.35); rr(-3.2, -0.6, 6.4, 1.4, 0.7, P.pom, 0.5); circ(0, -3.4, 1.15, P.pom, 0.5); shine(-1.2, -1.9, 0.6, 0.35);
    } else {                                  // the nightcap: plain lilac, striped, gold, or with a star on the tip
      const c = cap === 'gold' ? P.gold : P.cap, s = cap === 'gold' ? P.goldSh : P.capSh, tx = -5 + HW * 0.9, ty = -3.6 + Math.abs(HW) * 0.3;
      const cone = () => { X.beginPath(); X.moveTo(-2.7, -0.4); X.bezierCurveTo(-2.4, -2.8, -0.2, -4.4, 1.2, -3.6); X.bezierCurveTo(-0.6, -4.6, tx + 1.6, ty - 1.5, tx, ty); X.bezierCurveTo(tx + 1.4, ty + 0.6, 2.6, -2.2, 2.7, -0.4); X.closePath(); };
      cone(); fs(c, 0.55);
      X.save(); cone(); X.clip(); if (cap === 'striped') [[-1.6, 1], [0.6, 0.9], [-3.6, 0.8]].forEach(q => seg(q[0] - 1, -0.2, q[0] + 1.6, -4.6, P.pom, q[1]));
      else ell(1.8, -1, 1.4, 2.4, 0.3, s, 0); X.restore();
      cone(); fs(null, 0.55);
      rr(-3, -0.9, 6, 1.6, 0.8, P.pom, 0.5);
      if (cap === 'star') { star5(tx, ty, 1.5, 0.48); fs(P.gold, 0.45); } else circ(tx, ty, 1.05, P.pom, 0.5);
      shine(-1.3, -2.1, 0.7, 0.35, -0.9);
    }
    X.restore();
  }
  const LEGX = [-5, -2, 3, 6];
  function legs(walk, f, nap, col, step, sq) {
    if (nap) return; const sw = walk ? (step != null ? (sq != null ? sq : 0.75 * Math.sin(step * Math.PI)) : f ? 0.6 : -0.6) : 0;   // Kai: o.step swings the legs smoothly
    for (let i = 0; i < 4; i++) { const lx = LEGX[i], d = i & 1 ? sw : -sw; X.beginPath(); X.moveTo(lx, -3.5); X.lineTo(lx + d, -0.6 - (walk && step != null ? Math.max(0, d) * 0.5 : 0));
      X.strokeStyle = P.out; X.lineWidth = 2.3; X.stroke(); X.strokeStyle = col; X.lineWidth = 1.3; X.stroke(); }
  }
  const HI = {x: 0, y: 0, r: 0, ex: 0, ey: 0, hx: 0, hy: 0};   // Kai: the head pose between down (0) and up (1)
  function headAt(fr, nap) { if (nap) return HEADS[2]; const a = HEADS[0], b = HEADS[1], k = smooth(fr);
    HI.x = a.x + (b.x - a.x) * k; HI.y = a.y + (b.y - a.y) * k; HI.r = a.r + (b.r - a.r) * k; HI.ex = a.ex + (b.ex - a.ex) * k; HI.ey = a.ey + (b.ey - a.ey) * k;
    HI.hx = a.hx + (b.hx - a.hx) * k; HI.hy = a.hy + (b.hy - a.hy) * k; return HI; }
  let SEED = 0;   // per-sheep phase for blink and ear flick (from its spot)
  // o: {frame, cap, hat, gold, golden, flip, sq [sx, sy], ring 0..1, tier 0-3, hit ms since tapped, poof ms since a crit, nap, lamb, walk, scarf, now}
  //   Kai: hit drives the squash (F.sq) and the cap wobble; poof turns the sheep into a wool cloud that reforms (M.poof ms); nap Zz breathe from now
  // Theo (frame rate): the whole sheep is a cached sprite per pose (frame to 1/8, leg swing, blink, ear and cap tip to 1/8); the shadow, squash, flip and Zz stay live
  const SBQ = {};
  function sheepBody(o) {
    const nap = !!o.nap, fr = Math.round(Math.max(0, Math.min(1, +o.frame || 0)) * 8) / 8, n = o.now || DNOW || Date.now(), q8 = v => Math.round(v * 8) / 8;
    const bl = pos(n + SEED * 977, M.blink) < M.blinkMs, ep = pos(n + SEED * 1531, M.ear), ear = q8(ep < M.earMs ? 0.7 * Math.sin(ep / M.earMs * TAU) : 0);
    const st = o.walk && o.step != null ? q8(0.75 * Math.sin(o.step * Math.PI)) : null, hw = q8(HW), hat = o.hat || o.cap || '';
    const key = ['fa:sh', nap ? 1 : 0, fr, bl ? 1 : 0, ear, o.walk ? 1 : 0, st, hw, hat, o.golden ? 2 : o.gold > 0 ? 1 : 0].join('|');
    spr(key, -14, -28, 28, 30, () => { const h0 = HW; HW = hw; try { sheepBody0(o, fr, bl, ear, st); } finally { HW = h0; } });
  }
  function sheepBody0(o, fr, bl, ear, st) {
    const nap = !!o.nap, f = fr > 0.5 ? 1 : 0, gd = !!o.golden, w = gd ? P.gold : o.gold > 0 ? mix(P.wool, P.goldHi, 0.35) : P.wool, ws = gd ? P.goldSh : P.woolSh, H = headAt(fr, nap);
    legs(o.walk, f, nap, P.face, o.step, st);
    spr('fa:sb:' + (nap ? 1 : 0) + (gd ? 2 : o.gold > 0 ? 1 : 0), -11, -15, 22, 17, () => {   // the body never changes per frame: a sprite
      const pts = nap ? SBN : SB; fluff(pts, w); under(pts, ws, 0, nap ? 0.4 : -1.2, 10, 2.6);
      shine(-3.4, nap ? -8.6 : -10.2, 1.9, 1, -0.4, gd ? 0.8 : 0.7);
      if (o.gold > 0 && !gd) [[-4.5, -6.2, 1.1], [2.6, -9.6, 0.9], [4, -5.4, 0.7]].forEach(q => { twinkle(q[0], q[1], q[2]); fs(P.goldHi, 0.25, P.goldSh); }); });   // fleece shimmer
    ell(H.x - 2.4, H.y - 2.2, 1.7, 0.85, -0.7 + H.r + ear, P.face, 0.55);   // ear (Kai: flicks now and then)
    ell(H.x, H.y, 3, 2.6, H.r, P.face, LW);                            // head
    circ(H.x - 1.3, H.y - 2.4, 1.4, w, 0.5); shine(H.x + 1.2, H.y - 1.4, 0.7, 0.35, -0.6, 0.35);   // a forelock of wool
    if (nap || bl) shutEye(H.ex, H.ey + (bl ? 0.3 : 0), bl ? 0.62 : 0.8); else eyeDot(H.ex, H.ey, 0.62);   // Kai: a blink every few seconds
    blush(H.x + 0.4, H.y + 1.2, 0.75);
    if (!f && !nap) { seg(H.x + 2.2, H.y + 2.4, H.x + 2.6, H.y + 3.6, P.grassSh, 0.4); seg(H.x + 3, H.y + 2.4, H.x + 3.6, H.y + 3.4, P.grassSh, 0.4); }   // a nibble of grass
    if (o.hat || o.cap) hat(H.hx, H.hy, o.hat || o.cap);
  }
  function zz(x, y, k, a) { ga(a, () => { const Z = (zx, zy, s) => { const p = [[zx, zy], [zx + 2 * s, zy], [zx, zy + 2 * s], [zx + 2 * s, zy + 2 * s]]; ln(p, P.out, 1.5 * s); ln(p, P.pom, 0.7 * s); };
    Z(x, y, k); Z(x + 2.4 * k, y - 2.2 * k, k * 0.7); }); }
  const LEGACY = {frame: 0, cap: null, gold: 0, flip: false};
  F.sheep = function (ctx, x, y, o, cap, gold, flip) {
    if (typeof o !== 'object' || o === null) { LEGACY.frame = o; LEGACY.cap = cap === 'none' ? null : cap; LEGACY.gold = gold; LEGACY.flip = flip; o = LEGACY; }
    use(ctx); if (o.lamb) return F.lamb(ctx, x, y, o.walk ? o.frame : 0, o.flip, o.scarf, o.sq);
    const by = y;
    if (o.ring > 0) F.ring(ctx, x, by - 4, 1 - o.ring, o.tier | 0);
    let sx = 1, sy = 1; HW = 0;
    SEED = Math.round(x * 3 + by * 7) % 97;
    if (o.poof != null && o.poof >= 0 && o.poof < M.poof) {      // crit: squash flat, puff into a cloud that swells and shrinks, then spring back up
      const u = o.poof / M.poof;
      if (u > 0.14 && u < 0.7) { const c = (u - 0.14) / 0.56; cloud(ctx, x, by - 5, 4.6 + 1.8 * Math.sin(c * Math.PI) - 0.4 * c, o.golden); return; }
      if (u <= 0.14) { const k = smooth(u / 0.14); sx = 1 + 0.25 * k; sy = 1 - 0.25 * k; }
      else { const k = (u - 0.7) / 0.3, sp = Math.cos(k * Math.PI * 1.5) * (1 - k); sx = 1 - 0.12 * sp; sy = 1 + 0.14 * sp; }
    } else if (o.hit != null && o.hit >= 0 && o.hit < M.hit) { F.sq(o.hit); sx = SQV[0]; sy = SQV[1];
      HW = Math.sin(o.hit / M.hit * Math.PI * 3) * (1 - o.hit / M.hit);   // cap tip swings back and forth, settling
    } else if (o.sq) { sx = o.sq[0]; sy = o.sq[1]; }
    if (!o.walk) { const b = Math.sin((o.now || DNOW || Date.now()) / M.breathe * TAU + SEED); sy *= 1 + (o.nap ? 0.035 : 0.022) * b; sx *= 1 - 0.012 * b;   // Kai: breathing wobble
      if (!HW && !o.nap) { const fl = pos((o.now || DNOW || Date.now()) + SEED * 613, 6100); if (fl < 520) HW = 0.8 * Math.sin(fl / 520 * TAU) * (1 - fl / 520); } }   // and a cap flick
    ga(0.22, () => ell(x, by + 0.2, 8, 1.3, 0, P.out, 0));   // ground shadow
    X.save(); X.translate(x, by); X.scale(sx * (o.flip ? -1 : 1), sy); sheepBody(o); X.restore(); HW = 0;
    if (o.nap) { const n = o.now || DNOW || Date.now(), u = (n % (M.zz * 4)) / (M.zz * 4), up = Math.sin(u * Math.PI) * 2;   // Zz floats up 2 and back
      zz(o.flip ? x - 12 : x + 9.5, by - 14 - up, 1.1, 0.7 + 0.25 * Math.cos(u * TAU)); }
  };
  function cloud(ctx, x, y, r, gold) {        // the crit wool cloud: puffs with an outline
    use(ctx); const c = gold ? P.gold : P.wool, pts = [[x - r + 1, y + 1, r - 0.6], [x + r - 1, y + 1, r - 0.6], [x, y - 1, r + 0.6], [x - r * 0.3, y + 1.6, r * 0.8]];
    fluff(pts, c); under(pts, gold ? P.goldSh : P.woolSh, x, y + r + 0.4, r * 2.2, r * 0.6); shine(x - r * 0.4, y - r * 0.8, r * 0.35, r * 0.2);
  }
  const LB = [[-2.6, -4.6, 2.4], [0.4, -5.2, 2.5], [2.4, -3.8, 2.1], [-0.2, -3.1, 2.3], [-3.3, -3, 1.8]];
  const LLX = [-3.2, -1, 1.4, 3.2];
  function lambBody(frame, scarf) {
    const sw = 0.75 * Math.sin((frame || 0) * Math.PI);   // Kai: frame 0..2 is one smooth stride
    for (let i = 0; i < 4; i++) { const lx = LLX[i], d = i & 1 ? sw : -sw; X.beginPath(); X.moveTo(lx, -2.5); X.lineTo(lx + d, -0.5); X.strokeStyle = P.out; X.lineWidth = 1.9; X.stroke(); X.strokeStyle = P.face; X.lineWidth = 1; X.stroke(); }
    fluff(LB, P.wool, 0.6); under(LB, P.woolSh, 0, -0.6, 7, 1.8); shine(-1.8, -6.4, 1.3, 0.7, -0.4);
    const hx = 5, hy = -5.8; ell(hx - 1.8, hy - 1.7, 1.3, 0.7, -0.6, P.face, 0.5); circ(hx, hy, 2.3, P.face, 0.6); circ(hx - 1, hy - 1.9, 1.05, P.wool, 0.45);
    eyeDot(hx + 0.9, hy - 0.2, 0.62); blush(hx + 0.2, hy + 1.1, 0.6);
    if (scarf) { rr(hx - 3.2, hy + 1.2, 3.4, 1.3, 0.65, P.scarf, 0.45); rr(hx - 3, hy + 1.8, 1.2, 2.4, 0.5, P.scarf, 0.4); }
  }
  F.lamb = function (ctx, x, y, frame, flip, scarf, sq) {
    use(ctx); const sx = sq ? sq[0] : 1, sy = sq ? sq[1] : 1;
    ga(0.2, () => ell(x, y + 0.2, 5.4, 1, 0, P.out, 0));
    X.save(); X.translate(x, y); X.scale(sx * (flip ? -1 : 1), sy); lambBody(+frame || 0, scarf); X.restore();
  };
  const GOLD = {frame: 0, walk: 1, golden: true, cap: 'gold', flip: false, step: 0, sq: null, now: 0}, GSQ = [1, 1];
  F.golden = function (ctx, x, y, frame, kind) {   // the day's big event: a gold sheep trotting, sparkles trailing; frame 0-3, or now (ms)
    use(ctx); const now = frame > 3 ? frame : 0;
    if (kind === 'star') { F.star(ctx, x, y, 0.3); if (now) { const tw = (now / M.twinkleFast) % 4;   // Kai: the head twinkles, sparks drop off the tail
        ga(0.5 + 0.5 * Math.sin(tw * Math.PI / 2), () => { twinkle(x, y, 3.6); fs(P.goldHi, 0); });
        for (let j = 0; j < 3; j++) { const a = (now / 30 + j * 13) % 40; if (a < 30) ga(1 - a / 30, () => { twinkle(x - 4 - j * 3 - a / 8, y - 2 - (j >> 1) + a / 4, 1); fs(a < 15 ? P.goldHi : P.starC, 0); }); } } return; }
    const ph = now ? now / M.trot : (frame || 0), f = Math.floor(ph) & 3, hb = Math.abs(Math.sin(ph * Math.PI / 2));   // Kai: one bounce per two trot steps
    GOLD.frame = 0.5 + 0.5 * Math.sin(ph * Math.PI / 4); GOLD.step = ph / 2; GOLD.now = now || DNOW;
    const land = 1 - hb, sq = land > 0.8 ? (land - 0.8) / 0.2 : 0; GSQ[0] = 1 + 0.1 * sq - 0.04 * hb; GSQ[1] = 1 - 0.1 * sq + 0.05 * hb; GOLD.sq = GSQ;   // stretch up, squash on landing
    const t = now || f * 160;
    for (let j = 0; j < 5; j++) { const a = (t / 24 + j * 9) % 45, sx = x - 11 - a * 0.5, sy = y - 4 - ((j * 5) % 9) + a / 16;   // trail streams back and sinks
      if (a < 40) ga(a < 12 ? 1 : 1 - (a - 12) / 28, () => { twinkle(sx, sy, a < 12 ? 1.8 : 1.1); fs(a < 12 ? P.goldHi : P.gold, 0.3, P.goldSh); }); }
    F.sheep(ctx, x, y - 2.6 * hb, GOLD);       // a bouncy trot
  };

  // ---------- helpers on the farm (11.3: 8 tiers) ----------
  F.dog = function (ctx, x, y, frame, scarf) {     // a sheepdog lying by the barn, head left, tail wagging (frame 0 up, 1 down)
    use(ctx); X.save(); X.translate(x, y);
    ga(0.22, () => ell(9.5, 0.2, 9, 1.2, 0, P.out, 0));
    const ta = -0.7 - 0.35 * Math.cos((frame || 0) * Math.PI), n = DNOW || Date.now(), br = 0.16 * Math.sin(n / M.breathe * TAU), ef = pos(n, M.ear);
    const ear = ef < M.earMs ? 0.55 * Math.sin(ef / M.earMs * Math.PI) : 0; X.save(); X.translate(16.2, -3.6); X.rotate(ta);
    X.beginPath(); X.moveTo(0, 0); X.quadraticCurveTo(2.4, -0.6, 3.6, 0.6); X.strokeStyle = P.out; X.lineWidth = 2.4; X.stroke(); X.strokeStyle = P.dog; X.lineWidth = 1.3; X.stroke();
    circ(3.7, 0.6, 0.65, P.dogHi, 0); X.restore();
    ell(10.2, -3.2 - br * 0.5, 6.8, 3.2 + br, 0, P.dog); X.save(); X.beginPath(); X.ellipse(10.2, -3.2 - br * 0.5, 6.8, 3.2 + br, 0, 0, TAU); X.clip(); ell(12, -6.2, 4.4, 2.4, 0, P.dogDk, 0); ell(10, -0.4, 7, 1.6, 0, P.dogSh, 0); X.restore();
    ell(5.4, -0.9, 2.2, 1.1, 0, P.dogHi, 0.55); ell(14.2, -0.8, 1.9, 1, 0, P.dogHi, 0.55);   // paws
    ell(4.4, -3.4, 2.2, 2.4, 0, P.dogHi, 0.5);       // chest
    circ(4, -6, 3.4, P.dog); X.save(); X.beginPath(); X.arc(4, -6, 3.4, 0, TAU); X.clip(); ell(5.8, -7.8, 2, 2.6, 0, P.dogDk, 0); X.restore();
    ell(1.4, -4.9, 2, 1.45, 0, P.dogHi, 0.55); circ(-0.4, -5.3, 0.62, P.eye, 0); X.beginPath(); X.arc(1.3, -4.6, 0.7, 0.2, Math.PI - 0.6); X.strokeStyle = P.out; X.lineWidth = 0.35; X.stroke();
    ell(5.9, -6.6, 1.3, 2.3, 0.45 + ear, P.dogDk, 0.55);    // the floppy ear (Kai: it flicks now and then)
    eyeDot(2.9, -6.6, 0.55); blush(3.2, -5, 0.6); shine(3, -8.3, 0.9, 0.45, -0.4, 0.5);
    if (scarf) { rr(4.2, -3.6, 4.2, 1.4, 0.7, P.scarf, 0.45); rr(6.6, -3, 1.3, 2.6, 0.5, P.scarf, 0.4); }
    X.restore();
  };
  F.shearer = function (ctx, x, y, frame) {  // a farmer in a straw hat with big shears (frame 0 open, 1 shut)
    use(ctx); X.save(); X.translate(x, y);
    ga(0.22, () => ell(3.5, 0.2, 5, 1, 0, P.out, 0));
    rr(0.9, -2.2, 2, 2.2, 0.7, P.woodSh, 0.5); rr(4.1, -2.2, 2, 2.2, 0.7, P.woodSh, 0.5);   // boots
    rr(-0.2, -7.4, 7.4, 5.8, 2, P.shirt, 0.6); rr(1, -5.2, 5, 3.4, 0.9, P.shirtSh, 0.4); seg(1.6, -7, 1.6, -5.2, P.shirtSh, 0.5); seg(5.4, -7, 5.4, -5.2, P.shirtSh, 0.5);   // shirt and overalls
    circ(3.5, -9.7, 2.7, P.skin, 0.6); eyeDot(4.6, -9.9, 0.42); eyeDot(2.6, -9.9, 0.42); blush(5.1, -8.8, 0.55); blush(1.9, -8.8, 0.55);
    X.beginPath(); X.arc(3.6, -9.1, 0.55, 0.3, Math.PI - 0.3); X.strokeStyle = P.out; X.lineWidth = 0.35; X.stroke();
    ell(3.5, -11.6, 4.8, 1.05, 0, P.hat, 0.55); X.beginPath(); X.ellipse(3.5, -11.9, 2.5, 2, 0, Math.PI, 0); X.closePath(); fs(P.hat, 0.55);
    X.beginPath(); X.ellipse(3.5, -12, 2.5, 0.6, 0, 0, Math.PI); X.strokeStyle = P.scarf; X.lineWidth = 0.7; X.stroke(); shine(2.5, -13, 0.8, 0.4);
    const sx = 7.4, sy = -5;                         // the arm and the shears
    rod(5.6, -5.8, sx, sy, P.skin, 1.1); circ(sx - 0.2, sy + 0.9, 0.9, P.scarf, 0.4); circ(sx + 0.7, sy - 0.6, 0.9, P.scarf, 0.4);
    const op = 0.58 * (1 - Math.max(0, Math.min(1, frame || 0)));   // Kai: the blades swing shut and open smoothly
    for (let d = -1; d <= 1; d += 2) { X.save(); X.translate(sx + 0.5, sy); X.rotate(d * op); X.beginPath(); X.moveTo(0, -0.4 * d); X.lineTo(4.3, 0); X.lineTo(0, 0.4 * d); X.closePath(); fs(P.steel, 0.4); X.restore(); }
    X.restore();
  };
  F.wheel = function (ctx, x, y, frame) {    // a spinning wheel; frame 0-3 turns the spokes
    use(ctx); const cx = x + 6, cy = y - 10, r = 5, a0 = (frame || 0) * Math.PI / 8;
    ga(0.22, () => ell(x + 6.5, y + 0.2, 7, 1, 0, P.out, 0));
    rod(x + 1.2, y - 0.8, cx, cy, P.woodSh, 0.8); rod(x + 10.8, y - 0.8, cx, cy, P.woodSh, 0.8); rr(x, y - 1.6, 13.4, 1.6, 0.8, P.wood, 0.5);
    rod(x + 12.4, y - 8.2, x + 12.4, y - 1.2, P.woodSh, 0.7);
    X.beginPath(); X.arc(cx, cy, r, 0, TAU); X.strokeStyle = P.out; X.lineWidth = 2.2; X.stroke(); X.strokeStyle = P.wood; X.lineWidth = 1.1; X.stroke();
    for (let k = 0; k < 3; k++) { const a = a0 + k * Math.PI / 3, c = Math.cos(a) * (r - 0.4), s = Math.sin(a) * (r - 0.4); seg(cx - c, cy - s, cx + c, cy + s, P.woodSh, 0.55); }
    circ(cx, cy, 1.1, P.gold, 0.45);
    X.beginPath(); X.moveTo(cx, cy); X.quadraticCurveTo(cx + 4, cy - 3, x + 12.3, y - 9.4); X.strokeStyle = P.thread; X.lineWidth = 0.35; X.stroke();
    const pts = [[x + 12.4, y - 9.6, 1.8], [x + 13.6, y - 9, 1.4], [x + 11.4, y - 8.9, 1.3]]; fluff(pts, P.wool, 0.5); shine(x + 12, y - 10.6, 0.7, 0.4);
  };
  F.mill = function (ctx, x, y, frame) {     // the windmill on its hill; frame 0-3 turns the sails
    use(ctx); const H = 22, night = P.part === 'night';
    const body = [[x - 3.2, y - H], [x + 3.2, y - H], [x + 5.8, y], [x - 5.8, y]];
    poly(body, P.stone, 0.7); X.save(); poly(body, null, 0); X.clip(); poly([[x + 1.2, y - H], [x + 4, y - H], [x + 7, y], [x + 2.6, y]], rgba(P.stoneSh, 0.5), 0);
    for (let j = 4; j < H; j += 4.5) seg(x - 6, y - H + j, x + 6, y - H + j, P.stoneSh, 0.35); X.restore();
    X.beginPath(); X.moveTo(x - 1.6, y); X.lineTo(x - 1.6, y - 3.4); X.arc(x, y - 3.4, 1.6, Math.PI, 0); X.lineTo(x + 1.6, y); X.closePath(); fs(P.doorIn, 0.5);
    circ(x, y - 13.5, 1.3, night ? P.loft : P.doorIn, 0.5);
    X.beginPath(); X.ellipse(x, y - H + 0.3, 4.6, 3.4, 0, Math.PI, 0); X.closePath(); fs(P.roof, 0.65); shine(x - 1.6, y - H - 1.6, 1, 0.5);
    if (P.season === 'winter') { X.beginPath(); X.ellipse(x, y - H - 1.2, 3.8, 2.2, 0, Math.PI, 0); X.closePath(); fs(P.grassHi, 0.5, P.soft); }
    const cx = x, cy = y - H - 1, a0 = (frame || 0) * Math.PI / 8;
    for (let k = 0; k < 4; k++) { X.save(); X.translate(cx, cy); X.rotate(a0 + k * Math.PI / 2);
      rr(3.2, 0.25, 9, 3, 0.8, P.sail, 0.5); seg(3.4, 1.75, 12, 1.75, P.sailSh, 0.3); for (let s = 5.4; s < 12; s += 2.2) seg(s, 0.3, s, 3.2, P.sailSh, 0.3);
      rod(0, 0, 12.4, 0, P.wood, 0.7); X.restore(); }
    circ(cx, cy, 1.3, P.scarf, 0.5);
  };
  F.wbarn = function (ctx, x, y, frame) {     // wool barn: a round silo of stacked wool with a blue domed roof
    use(ctx); ga(0.22, () => ell(x + 6, y + 0.2, 7.5, 1.1, 0, P.out, 0));
    rr(x + 0.5, y - 16, 11, 16, [0.6, 0.6, 1.4, 1.4], P.stone, 0.7);
    X.save(); rr(x + 0.5, y - 16, 11, 16, 0, null, 0); X.clip(); rr(x + 7.6, y - 16, 4, 16, 0, rgba(P.stoneSh, 0.45), 0);
    for (let j = y - 12.5; j < y; j += 4) { X.beginPath(); X.ellipse(x + 6, j, 6, 0.7, 0, 0, Math.PI); X.strokeStyle = P.stoneSh; X.lineWidth = 0.4; X.stroke(); } X.restore();
    X.beginPath(); X.ellipse(x + 6, y - 15.8, 6.4, 5.4, 0, Math.PI, 0); X.closePath(); fs(P.dome, 0.7);
    X.save(); X.beginPath(); X.ellipse(x + 6, y - 15.8, 6.4, 5.4, 0, Math.PI, 0); X.clip(); ell(x + 9.5, y - 15, 3.4, 5, 0, P.domeSh, 0); X.restore(); shine(x + 3.4, y - 19, 1.5, 0.8, -0.6);
    if (P.season === 'winter') { X.beginPath(); X.ellipse(x + 6, y - 17.6, 4.6, 3.3, 0, Math.PI, 0); X.closePath(); fs(P.grassHi, 0.5, P.soft); }
    rod(x + 6, y - 21, x + 6, y - 22.6, P.goldSh, 0.4); circ(x + 6, y - 23.2, 0.9, P.gold, 0.45);
    const wb = Math.max(0, Math.min(1, frame || 0)) * 0.5; circ(x + 6, y - 7, 3.1, P.doorIn, 0.6); circ(x + 6, y - 6.8 - wb, 2.2, P.wool, 0.45);
    X.beginPath(); X.arc(x + 6, y - 6.8 - wb, 1.2, 0.5, 4); X.strokeStyle = P.woolSh; X.lineWidth = 0.35; X.stroke();
    rr(x + 2.6, y - 2.8, 6.8, 2.8, [0.8, 0.8, 0, 0], P.wood, 0.5);
  };
  F.loom = function (ctx, x, y, frame) {      // the cloud loom: a sleepy cloud carrying a little loom; the shuttle slides with frame 0-3
    use(ctx); const pts = [[x + 7, y + 8, 4.6], [x + 13.5, y + 6, 5.6], [x + 20, y + 8, 4.6], [x + 10, y + 10.2, 4.2], [x + 17.4, y + 10.2, 4.2], [x + 3.6, y + 10, 2.8], [x + 23.6, y + 10, 2.8]];
    fluff(pts, P.cloud, 0.6); under(pts, P.cloudSh, x + 13.6, y + 14.4, 13, 2.6); shine(x + 9, y + 4.6, 1.8, 0.8, -0.3, 0.5);
    shutEye(x + 11.4, y + 9.8, 0.75); shutEye(x + 16, y + 9.8, 0.75); blush(x + 10, y + 11.2, 0.7); blush(x + 17.4, y + 11.2, 0.7);
    rr(x + 7, y - 2.6, 13.6, 6.4, 1.4, P.wood, 0.6); rr(x + 8.4, y - 1.3, 10.8, 3.8, 0.8, P.trim, 0.4);
    for (let i = 0; i < 6; i++) seg(x + 9.6 + i * 1.7, y - 1.2, x + 9.6 + i * 1.7, y + 2.4, i & 1 ? P.thread : P.threadB, 0.55);
    const sx = x + 8.8 + Math.max(0, Math.min(3, frame || 0)) * 2.8; rr(sx, y + 2.1, 3.2, 1.2, 0.6, P.woodSh, 0.35); circ(sx + 3.2, y + 2.7, 0.45, P.gold, 0);
    shine(x + 9, y - 2, 1.4, 0.4, 0, 0.5);
  };
  F.starloom = function (ctx, x, y, frame) {  // star loom: a gold frame weaving starlight; its star twinkles through frames 0-3
    use(ctx); const s = frame || 0, tw = 0.5 - 0.5 * Math.cos(s * Math.PI), cx = x + 8, cy = y + 6;
    rod(x + 3.4, y + 11, x + 2.4, y + 15, P.goldSh, 0.7); rod(x + 12.6, y + 11, x + 13.6, y + 15, P.goldSh, 0.7);
    rr(x, y, 16, 12, 2.4, P.gold, 0.7); rr(x + 2, y + 2, 12, 8, 1.4, NSKY, 0.45);
    for (let i = 0; i < 4; i++) ga(0.6, () => seg(x + 3.8 + i * 2.8, y + 2.2, x + 3.8 + i * 2.8, y + 9.8, P.goldHi, 0.3));
    [[x + 4, y + 4, 0.35], [x + 12, y + 8, 0.3], [x + 11.4, y + 3.6, 0.28]].forEach(q => circ(q[0], q[1], q[2], P.starC, 0));
    ga(0.35 + 0.15 * tw, () => circ(cx, cy, 3.4 + 0.4 * tw, P.goldHi, 0));
    star5(cx, cy, 2.1 + tw * 0.5, 0.5, s * 0.08); fs(P.gold, 0.45); shine(cx - 0.5, cy - 0.8, 0.5, 0.3);
    shine(x + 3.5, y + 0.9, 2, 0.45, 0, 0.6);
  };
  F.helper = function (ctx, id, x, y, frame) {
    const f = frame || 0;
    if (id === 'lamb') return F.lamb(ctx, x, y, f, false); if (id === 'dog') return F.dog(ctx, x, y, f); if (id === 'shearer') return F.shearer(ctx, x, y, f);
    if (id === 'wheel') return F.wheel(ctx, x, y, f); if (id === 'mill') return F.mill(ctx, x, y, f); if (id === 'barn' || id === 'wbarn') return F.wbarn(ctx, x, y, f);
    if (id === 'loom') return F.loom(ctx, x, y, f); if (id === 'starloom') return F.starloom(ctx, x, y, f);
  };

  // ---------- events and smalls (11.7, 11.17) ----------
  F.butterfly = function (ctx, x, y, frame, hue) {   // frame 0 wings open flat, 1 wings up
    use(ctx); const h3 = (hue | 0) % 3, c = h3 === 0 ? P.bfly : h3 === 1 ? P.bfly2 : P.bfly3, up = Math.max(0, Math.min(1, +frame || 0)), k = 1 - 0.45 * up;   // Kai: frame 0..1, wings open .. up
    for (let d = -1; d <= 1; d += 2) { ell(x + d * 1.9 * k, y - 1.1, 1.9 * k, 1.7 + 0.5 * up, d * (0.55 - 0.3 * up), c, 0.4); ell(x + d * 1.4 * k, y + 0.9, 1.25 * k, 1, d * -0.4, c, 0.4);
      circ(x + d * 2 * k, y - 1.3, 0.45, SHINE, 0); }
    rod(x, y - 1.5, x, y + 1.6, P.face, 0.5);
    X.beginPath(); X.moveTo(x - 0.2, y - 1.6); X.quadraticCurveTo(x - 0.6, y - 3, x - 1.3, y - 3.2); X.moveTo(x + 0.2, y - 1.6); X.quadraticCurveTo(x + 0.6, y - 3, x + 1.3, y - 3.2);
    X.strokeStyle = P.out; X.lineWidth = 0.3; X.stroke();
  };
  F.firefly = function (ctx, x, y, t) {      // t 0..1 glow; a soft halo plus a bright body, never a flash
    use(ctx); const g = Math.max(0, Math.min(1, t == null ? 1 : t));
    const hr = 2.6 + 1.6 * g;   // Kai: the halo swells with the glow
    ga(0.6 * g, () => { const gr = X.createRadialGradient(x, y, 0, x, y, hr); gr.addColorStop(0, P.flyGlow); gr.addColorStop(1, rgba(P.flyGlow, 0)); X.fillStyle = gr; X.beginPath(); X.arc(x, y, hr, 0, TAU); X.fill(); });
    ga(0.45, () => { ell(x - 0.7, y - 0.8, 0.7, 0.4, -0.6, SHINE, 0); ell(x + 0.7, y - 0.8, 0.7, 0.4, 0.6, SHINE, 0); });
    ga(0.5 + 0.5 * g, () => circ(x, y, 0.75, P.fly, 0.3, P.goldSh));
  };
  F.star = function (ctx, x, y, t) {         // the night's big event: a slow shooting star, head at x, y, tail up-left
    use(ctx); const k = t == null ? 1 : 1 - Math.max(0, (t - 0.7) / 0.3); if (k <= 0) return;
    ga(k, () => { const g = X.createLinearGradient(x, y, x - 15, y - 7.5); g.addColorStop(0, rgba(P.goldHi, 0.9)); g.addColorStop(1, rgba(P.starC, 0));
      X.beginPath(); X.moveTo(x - 1, y - 1.6); X.lineTo(x - 15, y - 7.5); X.lineTo(x + 0.6, y + 1.2); X.closePath(); X.fillStyle = g; X.fill();
      star5(x, y, 2.4, 0.5, 0.2); fs(P.gold, 0.5); shine(x - 0.5, y - 0.9, 0.6, 0.35); });
  };
  // Kai: smalls move from now around the spot the UI gives (within 1-2 units, so the hit box stays true); hue from the spot
  F.small = function (ctx, kind, x, y, now, i) {   // ui/farm.js hook: butterfly flaps and bobs, firefly glows in soft steps and drifts
    now = now || Date.now(); const h = i != null ? i : Math.floor(Math.abs(x * 7 + y * 3));
    if (kind === 'firefly') { const g = wave(now + h * 311, M.glow), gl = g * g * (3 - 2 * g), a = (now + h * 977) / M.drift * TAU;   // a soft pulse; a slow lazy loop
      return F.firefly(ctx, x + 1.3 * Math.sin(a), y + 0.9 * Math.sin(a * 2 + 0.5), 0.15 + 0.85 * gl); }
    const fl = wave(now + h * 53, M.flap * 2), a = (now + h * 173) / 1500 * TAU;   // flaps, and flutters on a curved figure-eight
    return F.butterfly(ctx, x + 2.2 * Math.sin(a), y + 1.3 * Math.sin(a * 2) - 0.6 * fl, fl, h % 3);
  };
  // decorative shooting star in the night sky (not tappable: thin, quick, no gold head), one every M.shootEvery ms
  function shoot(now) {
    const c = Math.floor(now / M.shootEvery), u = (now - c * M.shootEvery) / M.shootMs; if (u >= 1 || hash(c, 61) < 0.35) return;
    const x0 = 20 + hash(c, 62) * 100, y0 = 46 + hash(c, 63) * 8, hx = x0 - u * 30, hy = y0 + u * 12;
    const g = X.createLinearGradient(hx, hy, hx + 11, hy - 4.4); g.addColorStop(0, rgba(P.starC, 1 - u)); g.addColorStop(1, rgba(P.starC, 0));
    seg(hx, hy, hx + 11, hy - 4.4, g, 0.55); ga(1 - u, () => circ(hx, hy, 0.5, P.starC, 0));
  }

  // ---------- tufts, flying wool, squash, rings ----------
  // Kai: the tuft pops in (small, overshoot, settle), its side puff rolls a quarter turn, then it shrinks and fades while rising
  const TP = [[0, 0, 1], [0, 0, 1]];
  F.tuft = function (ctx, x, y, t) {
    use(ctx); t = Math.max(0, Math.min(1, t || 0)); if (t >= 1) return;
    const r = t < 0.06 ? 1 + t / 0.06 : t < 0.14 ? 2.6 - (t - 0.06) / 0.08 * 0.6 : t < 0.7 ? 2 : 2 - (t - 0.7) / 0.3 * 1, a = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3 * 0.75, q = t * Math.PI / 2;
    let pop = 1; if (t > 0.82) { const k = (t - 0.82) / 0.18; pop = 1 + 0.5 * k; }   // Kai: it floats up, sways, and pops (swells as it fades) at the end
    y -= 6 * (1 - (1 - t) * (1 - t)); x += 0.9 * Math.sin(t * TAU); const bx = x + Math.cos(q + 0.3) * 2, by = y - Math.sin(q + 0.3) * 1.4 + 0.6, r2 = Math.max(0.8, r * 0.65);
    TP[0][0] = x; TP[0][1] = y; TP[0][2] = r * pop; TP[1][0] = bx; TP[1][1] = by; TP[1][2] = r2 * pop;
    ga(t > 0.82 ? a * (1 - (t - 0.82) / 0.18) : a, () => { fluff(TP, P.wool, 0.55); shine(x - r * 0.35, y - r * 0.45, r * 0.32, r * 0.2); });
  };
  // a tuft flying from (x0, y0) into (x1, y1) (the counter) along an arc; k 0..1; it shrinks as it lands
  F.fly = function (ctx, x0, y0, x1, y1, k, lift) {
    use(ctx); k = Math.max(0, Math.min(1, k || 0)); const e = k * k * (3 - 2 * k), h = lift == null ? 16 : lift;
    const x = x0 + (x1 - x0) * e, y = y0 + (y1 - y0) * e - h * Math.sin(Math.PI * e), r = 2 - 0.9 * Math.max(0, (k - 0.6) / 0.4);
    if (k > 0.15 && k < 0.85) { const pe = Math.max(0, e - 0.08), tx = x0 + (x1 - x0) * pe, ty = y0 + (y1 - y0) * pe - h * Math.sin(Math.PI * pe);
      ga(0.4, () => circ(tx, ty, r * 0.6, P.wool, 0)); }   // a soft trail puff
    circ(x, y, r, P.wool, 0.55); shine(x - r * 0.3, y - r * 0.4, r * 0.3, r * 0.18);
  };
  // a stream of n tufts from (x0, y0) to (x1, y1), each leaving gap ms after the last; u = ms since the start, each flight d ms
  F.stream = function (ctx, x0, y0, x1, y1, u, n, gap, d) {
    n = n || 10; gap = gap || 60; d = d || 700;
    for (let i = 0; i < n; i++) { const k = (u - i * gap) / d; if (k < 0 || k >= 1) continue;
      const sx = x0 + ((i * 7) % 5 - 2) * 3, sy = y0 + ((i * 3) % 3 - 1) * 2; F.fly(ctx, sx, sy, x1, y1, k, 10 + (i % 3) * 6); }
  };
  // the tapped ring: grows and fades over t 0..1; the combo tier adds a second ring and its colour (0 cream, 1 green, 2 gold, 3 red)
  function oval(x, y, rx, ry, c, lw) { X.beginPath(); X.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, TAU); X.strokeStyle = P.out; X.lineWidth = lw + 0.7; ga(0.35, () => X.stroke()); X.strokeStyle = c; X.lineWidth = lw; X.stroke(); }
  F.ring = function (ctx, x, y, t, tier) {
    use(ctx); t = Math.max(0, Math.min(1, t || 0)); if (t >= 1) return; tier = tier | 0;
    const c = tier >= 3 ? P.red : tier === 2 ? P.gold : tier === 1 ? P.green : P.ring, e = 1 - (1 - t) * (1 - t), g = 3 + tier;
    ga(t < 0.5 ? 1 : 1 - (t - 0.5) * 2, () => { oval(x, y, 11 + g * e, 6 + g * 0.5 * e, c, 1);
      if (tier >= 2 && t > 0.2) { const e2 = (t - 0.2) / 0.8; oval(x, y, 9 + g * e2, 5 + g * 0.5 * e2, tier >= 3 ? P.gold : P.ring, 0.7); } });
  };
  // combo pulse on a box (the combo meter): an edge that throbs with the tier; quicker at higher tiers; now in ms
  F.comboPulse = function (ctx, x, y, w, h, tier, now) {
    tier = tier | 0; if (tier < 1) return; use(ctx); const per = tier >= 3 ? 240 : tier === 2 ? 360 : 520, ph = pos(now || 0, per * 3) / (per * 3);
    const c = tier >= 3 ? P.red : tier === 2 ? P.gold : P.green, d = 0.5 + 0.5 * Math.sin(ph * TAU);
    ga(0.4 + 0.45 * d, () => rr(x - 1 - d, y - 1 - d, w + 2 + 2 * d, h + 2 + 2 * d, (h + 2) / 2 + d, null, 0.9, c));
  };
  // ---------- bursts (Kai): t 0..1 over the UI's 1 s; local to the point, never a screen flash ----------
  //   crit: the wool cloud puffs out, breaks into 8 tufts, gold sparks fly past them, a gold ring
  //   bag rush frenzy gold star (golden catches): gold sparks and twinkles     milestone upgrade: gold ring and 8 spinning stars
  //   level ach quest season prize rosette: confetti (blue, red, gold) up and falling, flipping     sack basket: it bursts open, tufts and gold fly out
  const NP = 12, PA = new Float32Array(NP), PV = new Float32Array(NP);   // piece angle and speed, fixed at load
  for (let i = 0; i < NP; i++) { PA[i] = -Math.PI / 2 + (hash(i, 7) - 0.5) * 2.4; PV[i] = 0.7 + 0.5 * hash(i, 8); }
  function spark(x, y, c, big) { twinkle(x, y, big ? 2.6 : 1.7); fs(big ? P.goldHi : c, 0.35, P.goldSh); }
  function puff(x, y, r, c) { circ(x, y, Math.max(0.3, r), c, 0.55); shine(x - r * 0.3, y - r * 0.4, r * 0.3, r * 0.18); }
  const GOLDK = {bag: 1, rush: 1, frenzy: 1, gold: 1, star: 1, golden: 1}, CONF = {level: 1, ach: 1, quest: 1, season: 1, prize: 1, rosette: 1};
  F.burst = function (ctx, x, y, t, kind) {
    use(ctx); t = Math.max(0, Math.min(1, t || 0)); if (t >= 1) return;
    const a0 = ctx.globalAlpha, e = 1 - (1 - t) * (1 - t), fade = t < 0.6 ? 1 : 1 - (t - 0.6) / 0.4;
    if (kind === 'crit' || kind === 'tuft') {
      if (kind === 'crit' && t < 0.22) { ctx.globalAlpha = a0; cloud(ctx, x, y, t < 0.08 ? 5 : 7, false); }
      ctx.globalAlpha = a0 * fade; const r = 4 + 16 * e, n = 8;
      for (let i = 0; i < n; i++) { const q = i / n * TAU, bx = x + Math.cos(q) * r, by = y + Math.sin(q) * r * 0.8 + 6 * t * t;
        if (t >= 0.12 || kind === 'tuft') puff(bx, by, t < 0.5 ? 2.2 : 1.6 - t, P.wool); }
      if (kind === 'crit') { const r2 = 6 + 26 * e; for (let i = 0; i < 8; i++) { const q = (i + 0.5) / 8 * TAU; spark(x + Math.cos(q) * r2, y + Math.sin(q) * r2 * 0.8, P.gold, t < 0.3 && (i & 1)); }
        if (t < 0.5) { ctx.globalAlpha = a0 * (1 - t * 2); F.ring(ctx, x, y, t * 2, 2); } }
    } else if (kind === 'sack' || kind === 'basket') {
      const d = 10 * e, bk = kind === 'basket', s = bk ? 2 : 1;          // the two halves fly apart and drop
      ctx.globalAlpha = a0 * (t < 0.45 ? 1 : Math.max(0, 1 - (t - 0.45) / 0.3));
      if (t < 0.75) { const dy = 14 * t * t;
        [-1, 1].forEach(side => { X.save(); X.translate(x + side * d * s, y + dy); X.rotate(side * e * 0.5); X.beginPath(); X.rect(side < 0 ? -20 : 0, -20, 20, 40); X.clip(); X.scale(s, s);
          if (bk) { rr(-6, -1, 12, 6, [0.6, 0.6, 2, 2], P.wood); X.save(); rr(-6, -1, 12, 6, 0, null, 0); X.clip(); for (let i = -5; i < 6; i += 2) seg(i, -1, i, 5, P.woodSh, 0.4); seg(-6, 2, 6, 2, P.woodSh, 0.4); X.restore(); }
          else { circ(0, 2, 5.6, P.wood); ell(0, 4.6, 4.4, 1.6, 0, P.woodSh, 0); circ(0, 3, 1.8, P.gold, 0.4); }
          X.restore(); });
        rr(x - 3.5, y - 4.5 - 20 * e, 7, 1.6, 0.8, P.red, 0.45); }   // the tie or handle flies up
      ctx.globalAlpha = a0 * fade;
      for (let i = 0; i < NP; i++) { const v = PV[i] * 34, bx = x + Math.cos(PA[i]) * v * e, by = y + Math.sin(PA[i]) * v * e + 30 * t * t;
        if (i % 3 === 0) spark(bx, by, P.gold, false); else puff(bx, by, t < 0.5 ? 2 : 1.3, P.wool); }
    } else if (CONF[kind]) {
      ctx.globalAlpha = a0 * fade;
      for (let i = 0; i < NP; i++) { const v = PV[i] * 40, bx = x + Math.cos(PA[i]) * v * e * 1.3 + Math.sin(t * 9 + i) * 2, by = y + Math.sin(PA[i]) * v * e + 44 * t * t;
        const c = i % 3 === 0 ? P.blue : i % 3 === 1 ? P.red : P.gold, sp = Math.cos(t * 14 + i * 1.7);
        X.save(); X.translate(bx, by); X.rotate(t * 6 + i); X.scale(1, Math.max(0.15, Math.abs(sp))); rr(-1.1, -0.7, 2.2, 1.4, 0.5, c, 0.3); X.restore(); }
      if (t < 0.4) { ctx.globalAlpha = a0 * (1 - t / 0.4); F.ring(ctx, x, y, t / 0.4, 1); }
    } else if (GOLDK[kind]) {
      ctx.globalAlpha = a0 * fade; const r = 4 + 20 * e;
      for (let i = 0; i < 10; i++) { const q = i / 10 * TAU + 0.3, r1 = r * (i & 1 ? 0.7 : 1);
        spark(x + Math.cos(q) * r1, y + Math.sin(q) * r1 * 0.8 + 8 * t * t, i & 1 ? P.gold : P.goldSh, (Math.floor(t * 10) + i) % 3 === 0); }
    } else {                                    // milestone, upgrade and the rest: a gold ring, star sparks spinning out
      ctx.globalAlpha = a0 * fade; const r = 6 + 20 * e, sp = t * 1.2;
      if (t < 0.6) { ctx.globalAlpha = a0 * (1 - t / 0.6); F.ring(ctx, x, y, t / 0.6, 2); ctx.globalAlpha = a0 * fade; }
      for (let i = 0; i < 8; i++) { const q = i / 8 * TAU + sp; star5(x + Math.cos(q) * r, y + Math.sin(q) * r * 0.8, t < 0.35 ? 2.2 : 1.6, 0.5, sp * 3); fs(i & 1 ? P.gold : P.goldHi, 0.4, P.goldSh); }
    }
    ctx.globalAlpha = a0;
  };
  // ---------- numbers: rounded bold text with a soft outline ----------
  const FONT = () => (B.ui2 && B.ui2.font) || 'ui-rounded, "Nunito", "Arial Rounded MT Bold", system-ui, sans-serif';
  F.textW = (ctx, s, k) => { ctx.font = '900 ' + 5.4 * (k || 1) + 'px ' + FONT(); return ctx.measureText(String(s)).width; };
  F.num = function (ctx, s, x, y, o) {         // y = the top of the digits (as the pixel digits were); k = size step (1 = 5.4 units)
    o = o || {}; s = String(s); use(ctx); const k = o.k || 1, col = o.col || P.pop, out = o.out === undefined ? P.popOut : o.out, a = o.a == null ? 1 : o.a, sz = 5.4 * k;
    X.font = '900 ' + sz + 'px ' + FONT(); X.textBaseline = 'middle'; X.textAlign = o.align === 'left' ? 'left' : o.align === 'right' ? 'right' : 'center';
    const w = X.measureText(s).width, ty = y + sz * 0.5;
    ga(a, () => { if (out) { X.strokeStyle = out; X.lineWidth = sz * 0.3; X.strokeText(s, x, ty); } X.fillStyle = col; X.fillText(s, x, ty); });
    X.textAlign = 'left'; return w;
  };
  // Kai: a number pop. t 0..1 (the UI's 0.8 s): it pops in a size up for the first frames, rises `rise` with ease-out, drifts dx,
  //   and fades over the last third. o {k, col, out, dx, rise}; crits pass k 3 and the gold colour.
  const PO = {k: 2, col: '', out: '', a: 1};
  F.pop = function (ctx, s, x, y, t, o) {
    t = Math.max(0, Math.min(1, t || 0)); if (t >= 1) return; o = o || PO;
    const k = o.k || 2, e = 1 - (1 - t) * (1 - t), rise = o.rise == null ? 14 : o.rise, sc = t < 0.08 ? 0.7 + 0.6 * t / 0.08 : t < 0.16 ? 1.3 - 0.3 * (t - 0.08) / 0.08 : 1;
    PO.k = k * sc; PO.col = o.col || P.pop; PO.out = o.out === undefined ? P.popOut : o.out; PO.a = t < 0.66 ? 1 : 1 - (t - 0.66) / 0.34 * 0.85;
    F.num(ctx, s, x + (o.dx || 0) * e, y - rise * e, PO);
  };
  F.stamp = function (ctx, text, x, y, t) {  // a berry 'x2' sticker that pops in and stays
    use(ctx); const k = t == null ? 1 : Math.min(1, t * 4), s = String(text || 'x2'), w = F.textW(ctx, s, 1.6) + 7;
    ga(k, () => { rr(x - w / 2, y - 5.5, w, 11, 5.5, P.scarf, 0.7); shine(x - w / 4, y - 3.6, w / 5, 0.9, 0, 0.5); F.num(ctx, s, x, y - 4.3, {k: 1.6, col: P.cream, out: P.scarfSh}); });
  };

  // ---------- UI drawing helpers: smooth stickers (the farm UI is ui2.js; these stay for old callers) ----------
  F.panel = function (ctx, x, y, w, h, o) {
    use(ctx); o = o || {}; const f = o.fill || P.cream, e = o.edge || P.edge, s = o.shade === undefined ? P.creamSh : o.shade, r = Math.min(4, h / 2);
    if (s) rr(x, y + 0.8, w, h, r, s, 0); rr(x, y, w, h, r, f, 0.6, e);
  };
  F.button = function (ctx, x, y, w, h, state, pressed) {
    const S = {buy: [P.green, P.greenDk], off: [P.off, P.offDk], max: [P.gold, P.goldSh], claim: [P.gold, P.goldSh], chip: [P.creamSh, P.edge], chipOn: [P.edge, P.edgeDk]}[state] || [P.green, P.greenDk];
    const d = pressed ? 0.8 : 0; F.panel(ctx, x, y + d, w, h - d, {fill: S[0], edge: S[1], shade: pressed ? null : S[1]}); if (!pressed) shine(x + w / 2, y + 1.6, w / 2 - 2, 0.6, 0, 0.35);
    return state === 'off' || state === 'chip' ? P.offInk : state === 'max' || state === 'claim' ? P.ink : P.btnInk;   // label colour
  };
  F.bar = function (ctx, x, y, w, h, share, o) {
    use(ctx); o = o || {}; const k = Math.max(0, Math.min(1, share || 0)); rr(x, y, w, h, h / 2, o.track || P.track, 0.5, o.edge || P.edge);
    if (k > 0) { rr(x + 0.5, y + 0.5, Math.max(h - 1, (w - 1) * k), h - 1, (h - 1) / 2, o.fill || P.green, 0); if (h > 3) shine(x + 0.5 + (w - 1) * k / 2, y + h * 0.32, Math.max(0.2, (w - 1) * k / 2 - 0.8), h * 0.12, 0, 0.45); }
  };
  F.pip = function (ctx, x, y, on) { use(ctx); circ(x + 1, y + 1, 1.1, on ? P.gold : P.track, 0.35, on ? P.goldSh : P.edge); };
  F.tabIcon = function (ctx, id, x, y, w, h, active, badge) {
    use(ctx); F.panel(ctx, x, y, w, h, {fill: active ? P.cream : P.edge, edge: P.edgeDk, shade: active ? P.creamSh : P.edgeDk});
    const ic = {helpers: 'lamb', upgrades: 'shears', goals: 'rosette', unlocks: 'gate'}[id] || id;
    F.icon(ic, ctx, x + w / 2, y + h / 2 + (active ? 0 : 0.6), active ? 1 : 0.85);
    if (badge > 0) { const bx = x + w - 6, by = y + 4; circ(bx, by, 3.4, P.red, 0.5, P.redDk); F.num(ctx, badge > 9 ? '9' : String(badge), bx, by - 2.2, {k: 0.8, col: P.cream, out: null}); }
  };

  // ---------- motion (Kai, Animator), v3 cartoon: every value is continuous and eased, all derived from now ----------
  // Frame arguments may now be fractional: wheel and mill take 0..16 (a full turn; 0-3 still means the old quarter turn), loom 0..3 (the
  // shuttle's place), shearer 0..1 (blades open .. shut), dog 0..2 (one wag), sheep frame 0..1 (head down .. up), lamb frame 0..2 (one stride).
  const M = F.MO = {dog: 1800, wheel: 160, mill: 260, loom: 520, bob: 2600, step: 260, lambCyc: 9000, lambWalk: 2600, lambDx: 10, sheepWin: 2400, sheepUp: 0.35,
    nudgeWin: 9000, shear: 140, star: 300, hit: 320, poof: 650, zz: 500, trot: 130, twinkle: 900, twinkleFast: 150, flap: 95, glow: 1800,
    drift: 2600, shootEvery: 9000, shootMs: 650, cloud: 900, blink: 3900, blinkMs: 150, ear: 4700, earMs: 380, breathe: 1700, ease: 320};
  const pos = (now, ms) => ((now % ms) + ms) % ms;
  const smooth = k => (k = k < 0 ? 0 : k > 1 ? 1 : k, k * k * (3 - 2 * k));
  const wave = (now, ms) => 0.5 - 0.5 * Math.cos(pos(now, ms) / ms * TAU);   // 0..1..0, eased at both ends
  F.aDog = now => pos(now, M.dog) / M.dog * 2;
  F.aWheel = now => pos(now, M.wheel * 16) / M.wheel;
  F.aMill = now => pos(now, M.mill * 16) / M.mill;
  F.aLoom = now => 3 * wave(now, M.loom * 6);
  F.aBob = now => wave(now, M.bob);
  F.aShear = now => { const c = pos(now, M.shear * 8) / (M.shear * 8); return c < 0.5 ? 0.5 - 0.5 * Math.cos(c * 2 * TAU * 2) : 0; };   // snip-snip, rest
  F.aStar = now => pos(now, M.star * 4) / M.star;
  const lambT = (now, i) => pos(now + Math.floor(hash(i, 31) * M.lambCyc), M.lambCyc), HALF = () => M.lambCyc / 2;
  F.aLambDx = (now, i) => { const t = lambT(now, i), h = HALF(), w = M.lambWalk, k = t < h ? smooth(t / w) : 1 - smooth((t - h) / w);
    return k * M.lambDx - M.lambDx / 2; };
  F.aLambWalk = (now, i) => { const t = lambT(now, i), h = HALF(); return t < M.lambWalk ? 1 : t >= h && t < h + M.lambWalk ? -1 : 0; };
  F.aLamb = (now, i) => F.aLambWalk(now, i) ? pos(now, M.step * 2) / M.step : 0;
  F.aLambFlip = (now, i) => lambT(now, i) >= HALF();
  F.aSheep = (now, i) => { const t = now + i * 1370, w = Math.floor(t / M.sheepWin), u = t - w * M.sheepWin;   // head lifts and lowers smoothly in its window
    if (hash(i, w) >= M.sheepUp) return 0; return Math.min(smooth(u / M.ease), smooth((M.sheepWin - u) / M.ease)); };
  F.aHop = (now, i, spring) => F.aLambWalk(now, i) ? Math.abs(Math.sin(F.aLamb(now, i) * Math.PI)) * (spring ? 2 : 1.1) : 0;   // a hop arc on every stride
  const nud = (i, w) => hash(i + 50, w) < 0.35 ? (i & 1 ? -1 : 1) : 0;
  F.aSheepDx = (now, i) => { const t = now + i * 2930, w = Math.floor(t / M.nudgeWin), u = (t - w * M.nudgeWin) / 700;   // eases to its new spot
    const a = nud(i, w - 1), b = nud(i, w); return a + (b - a) * smooth(u); };
  // squash and stretch of the tapped sheep: 1.15 x 0.84 at once, then a damped spring back to 1; u ms since the tap
  const SQV = [1, 1];
  F.sq = function (u) { SQV[0] = 1; SQV[1] = 1; if (!(u >= 0) || u >= M.hit) return SQV;
    const k = u / M.hit, s = Math.cos(k * Math.PI * 2.5) * (1 - k) * (1 - k); SQV[0] = 1 + 0.15 * s; SQV[1] = 1 - 0.16 * s; return SQV; };

  // ---------- the whole scene ----------
  F.draw = function (ctx, o) {
    o = o || {}; use(ctx); ctx.globalAlpha = 1; const now = o.now || Date.now(); P = F.pal(now);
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
    ctx.globalAlpha = 1;
  };
  let DNOW = 0; const POOL = [], ORD = new Int16Array(32);
  for (let i = 0; i < 14; i++) POOL.push({x: 0, y: 0, lamb: false, frame: 0, walk: 0, flip: false, scarf: false, cap: null, hat: null, gold: 0, nap: false, now: 0});

  // ---------- icons: the ui2 cozy icons where one exists, the barn door drawn here ----------
  const IMAP = {wool: 'wool', rate: 'rate', moon: 'moon', lamb: 'lamb', helpers: 'helpers', flock: 'flock', dog: 'dog', shearer: 'shearer', wheel: 'wheel', mill: 'mill',
    wbarn: 'wbarn', barnH: 'woolBarn', loom: 'loom', starloom: 'starloom', sack: 'sack', basket: 'basket', rosette: 'rosette', ribbon: 'ribbon', badge: 'badge',
    quest: 'questTap', shears: 'shears', gate: 'gate', tick: 'tick', lock: 'lock', x2: 'x2', fleece: 'fleece', cap: 'cap', scarf: 'scarf', rested: 'rested',
    spring: 'spring', summer: 'summer', autumn: 'autumn', winter: 'winter', crown: 'crown', sunhat: 'sunhat', acorn: 'acorn', bobble: 'bobble', golden: 'golden',
    star: 'star2', firefly: 'firefly', butterfly: 'butterfly'};
  F.icon = function (name, ctx, x, y, a) {
    use(ctx); const a0 = a == null ? 1 : a, n = name, R = B.ui2 && B.ui2.icons; ctx.globalAlpha = a0;
    if (n === 'pip' || n === 'pipOff') { F.pip(ctx, x - 1, y - 1, n === 'pip'); ctx.globalAlpha = 1; return; }
    if (/^barn/.test(n)) {                    // pick-screen barn door: open doors, or shut with a z; Big = 2x with a soft sun on the roof
      const sh = /Shut$/.test(n), s = /Big/.test(n) ? 0.9 : 0.45; X.save(); X.translate(x, y); X.scale(s, s); X.translate(-16, 6);
      if (s > 0.5) { sun(24, -32, true); use(ctx); } F.barn(ctx, 1, 0, sh); X.restore();
      if (sh) zz(x + 6 * s / 0.45, y - 10 * s / 0.45, s / 0.45, 0.8);
      ctx.globalAlpha = 1; return; }
    const k = IMAP[n] || n, g = R && R[k];
    if (typeof g === 'function') { X.save(); X.translate(x, y); try { g(ctx, 14, 'on'); } catch (e) {} X.restore(); use(ctx); }
    else if (n === 'flock' || n === 'golden') F.sheep(ctx, x, y + 5, n === 'golden' ? {frame: 1, golden: true, cap: 'gold'} : {frame: 1, cap: 'plain'});
    else if (n === 'lamb' || n === 'helpers') F.lamb(ctx, x, y + 4, 0, false, false, [1.3, 1.3]);
    else if (/^(dog|shearer|wheel|mill|wbarn|loom|starloom)$/.test(n)) { X.save(); X.translate(x, y); X.scale(0.6, 0.6); F.helper(ctx, n, -8, 8, 0); X.restore(); }
    else if (n === 'star') F.star(ctx, x + 3, y + 2, 0.5);
    else if (n === 'firefly') F.firefly(ctx, x, y, 1);
    else if (n === 'butterfly') F.butterfly(ctx, x, y + 1, 0, 0);
    else if (n === 'wool' || n === 'rate' || n === 'fleece') { circ(x, y, n === 'rate' ? 3.4 : 5.2, P.gold, 0.6); shine(x - 1.5, y - 2, 1.2, 0.6); }
    else if (n === 'crown' || n === 'sunhat' || n === 'acorn' || n === 'bobble' || n === 'cap') { X.save(); X.translate(x, y + 2); X.scale(1.7, 1.7); hat(0, 0, n === 'cap' ? 'plain' : n); X.restore(); }
    else circ(x, y, 4, P.cream, 0.6);
    ctx.globalAlpha = 1;
  };
})(window.BB);

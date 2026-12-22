// Baa-ck to Bed: ui/farm.js, the v2.1 farm main screen (spec 11, Uma's docs/ux-rework.md 1). Programmer B. Stage 'farm', opened only from pick.
// Zones (logical px, never overlap): HUD 0-30 (back moon, wool pill, flock chip; season chip, rate, combo), field 30-130 (the flock is the
// tap target), goal strip 132-145, panel 147-243 (open on arrival, Helpers), tab bar 244-267 (helpers, upgrades, goals, prizes). Tapping the
// active tab collapses the panel: the goal strip drops to 228 and the field fills the screen. Drawn all on canvas (the team's choice).
// U.FK is the shared kit for ui/farmtabs.js: pal(now), txt, tw, word, box, btn, bar, ico, badge, f (safe BB.farm calls), modal, pop, burst.
// Art hooks, used once BB.farmart.v21 is set (the bright rewrite), else plain bright fallbacks: pal(now) (UI keys cream, ink, gold, green...
//   as in Uma 2 / 2.1), draw(ctx, o) the scene (o.flock = []: the UI draws the tappable flock), sheep(ctx, x, y, frame, cap, gold, flip),
//   icon(name, ctx, x, y, a), tuft(ctx, x, y, t), burst(ctx, x, y, t, kind), golden(ctx, x, y, now), small(ctx, kind, x, y, now).
// Pointer: main.js routes pointerdown -> tap(p, now, id), pointermove -> move, pointerup -> up. Field and HUD act on down (multi-touch);
// the panel acts on up when the finger did not drag (a drag scrolls it).
(function (B) {
  const U = B.ui, FA = () => B.farmart || {}, F21 = B.TUNE.farm21 || {}, fs = () => B.save.get().farm, v21 = () => !!FA().v21;
  // ---- palettes (Uma 2 day / 2.1 night): UI keys only; the scene fallback has its own ----
  const DAYU = {cream: '#fff3d6', creamSh: '#ecd9b0', card: '#fff3d6', edge: '#8a5a3c', edgeDk: '#5c3a28', ink: '#3b2a20', inkSoft: '#7a5a44', gold: '#ffc23a',
    goldSh: '#d9921c', green: '#4fbf5a', greenDk: '#2e7a36', btnInk: '#fff3d6', rate: '#2e7a36', off: '#bfb3a0', offDk: '#8f8574', track: '#e6d3ae', red: '#e8483a',
    blue: '#3f8fd8', pop: '#fff3d6', popOut: '#3b2a20', veil: '#3b2a20', wool: '#f7f0e2', woolSh: '#d9cdb8'};
  const NIGHTU = Object.assign({}, DAYU, {cream: '#2a3060', creamSh: '#222852', card: '#343a72', edge: '#5a64a8', edgeDk: '#161a3a', ink: '#ece0c4', inkSoft: '#a8a4c0',
    gold: '#e8b040', goldSh: '#b88420', green: '#3e9a50', greenDk: '#24603a', btnInk: '#ece0c4', rate: '#8ad898', off: '#3a3f62', offDk: '#5a5f82', track: '#1a1e40',
    red: '#d8463a', pop: '#ece0c4', popOut: '#161a3a', veil: '#0c0e24', wool: '#d8d2c4', woolSh: '#a8a2a0'});
  const part = now => { try { return B.farm.dayPhase(now).part; } catch (e) { return 'day'; } };
  const pal = now => { const base = part(now) === 'night' ? NIGHTU : DAYU, g = FA().pal;
    if (v21() && typeof g === 'function') { try { const p = g(now); if (p && p.cream && p.ink) return Object.assign({}, base, p); } catch (e) {} } return base; };
  // ---- 3x5 pixel font: digits, k M B T Qa Qi, + / s % x, MAX, L : . - ----
  const GL = {0: [7, 5, 5, 5, 7], 1: [2, 6, 2, 2, 7], 2: [7, 1, 7, 4, 7], 3: [7, 1, 3, 1, 7], 4: [5, 5, 7, 1, 1], 5: [7, 4, 7, 1, 7], 6: [7, 4, 7, 5, 7], 7: [7, 1, 1, 2, 2],
    8: [7, 5, 7, 5, 7], 9: [7, 5, 7, 1, 7], k: [4, 5, 6, 5, 5], M: [5, 7, 7, 5, 5], B: [6, 5, 6, 5, 6], T: [7, 2, 2, 2, 2], Q: [2, 5, 5, 6, 3], a: [0, 3, 5, 5, 3],
    i: [2, 0, 2, 2, 2], '+': [0, 2, 7, 2, 0], '/': [1, 1, 2, 4, 4], s: [0, 3, 6, 1, 6], '%': [5, 1, 2, 4, 5], x: [0, 5, 2, 5, 0], X: [5, 5, 2, 5, 5], A: [2, 5, 7, 5, 5],
    L: [4, 4, 4, 4, 7], z: [0, 7, 1, 2, 7], ':': [0, 2, 0, 2, 0], '.': [0, 0, 0, 0, 2], '-': [0, 0, 7, 0, 0], ' ': [0, 0, 0, 0, 0]};
  const tw = (s, k) => v21() && B.art && B.art.textW ? B.art.textW(String(s), k || 1) : Math.max(0, String(s).length * 4 - 1) * (k || 1);
  function glyphs(x, s, px, py, k) { for (const c of String(s)) { const g = GL[c]; if (g) g.forEach((r, j) => { for (let i = 0; i < 3; i++) if (r >> (2 - i) & 1) x.fillRect(px + i * k, py + j * k, k, k); }); px += 4 * k; } }
  // txt(ctx, s, x, y, {k, col, out, al: 'c' | 'l' | 'r', a}): y = top; returns the width
  function txt(x, s, X, Y, o) { o = o || {}; const nm = FA().num;
    if (v21() && typeof nm === 'function') { try { const w = nm(x, String(s), X, Y, {k: o.k || 1, col: o.col, out: o.out || null, a: o.a == null ? 1 : o.a, align: o.al === 'l' ? 'left' : o.al === 'r' ? 'right' : undefined}); x.globalAlpha = 1; return w; } catch (e) {} }
    const k = o.k || 1, w = tw(s, k), px = Math.round(o.al === 'l' ? X : o.al === 'r' ? X - w : X - w / 2), py = Math.round(Y);
    x.globalAlpha = o.a == null ? 1 : o.a;
    if (o.out) { x.fillStyle = o.out; [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(d => glyphs(x, s, px + d[0], py + d[1], k)); }
    x.fillStyle = o.col || '#3b2a20'; glyphs(x, s, px, py, k); x.globalAlpha = 1; return w; }
  // word: a name from BB.TEXT.farm in the art font (letters); used on detail cards and toasts only
  function word(x, s, X, Y, o) { o = o || {}; if (!s || !(B.art && B.art.text)) return; try { B.art.text(x, s, X, Y, {a: o.a == null ? 1 : o.a, col: o.col, align: o.al === 'l' ? 'left' : undefined}); } catch (e) {} x.globalAlpha = 1; }
  const T = (grp, id) => { const t = B.TEXT && B.TEXT.farm && B.TEXT.farm[grp]; return (t && t[id]) || ''; };
  function rr(x, X, Y, W, H, r) { x.beginPath(); if (x.roundRect) x.roundRect(X, Y, W, H, r); else x.rect(X, Y, W, H); }
  function box(x, X, Y, W, H, fill, edge, r) { x.globalAlpha = 1; const pn = FA().panel;
    if (v21() && typeof pn === 'function') { try { pn(x, X, Y, W, H, {fill, edge: edge || fill}); return; } catch (e) {} } rr(x, X + 0.5, Y + 0.5, W - 1, H - 1, r == null ? 3 : r); x.fillStyle = fill; x.fill(); if (edge) { x.strokeStyle = edge; x.lineWidth = 1; x.stroke(); } }
  function bar(x, X, Y, W, H, k, fill, track) { x.globalAlpha = 1; const br = FA().bar;
    if (H >= 3 && v21() && typeof br === 'function') { try { br(x, X, Y, W, H, k, {fill, track}); return; } catch (e) {} } x.fillStyle = track; x.fillRect(X, Y, W, H); const w = Math.round(W * Math.max(0, Math.min(1, k || 0))); if (w) { x.fillStyle = fill; x.fillRect(X, Y, w, H); } }
  // btn(ctx, X, Y, W, H, 'on' | 'off' | 'gold' | 'flat', P, press) -> the text colour for its label
  function btn(x, X, Y, W, H, st, P, press) { const bt = FA().button;
    if (v21() && typeof bt === 'function') { try { return bt(x, X, Y, W, H, {on: 'buy', off: 'off', gold: 'claim', flat: 'chip', chipOn: 'chipOn', max: 'max'}[st] || st, !!press) || P.ink; } catch (e) {} } const c = st === 'on' ? [P.green, P.greenDk, P.btnInk] : st === 'gold' ? [P.gold, P.goldSh, '#3b2a20'] : st === 'flat' ? [P.cream, P.edge, P.ink] : [P.off, P.offDk, P.ink];
    const d = press ? 1 : 0; box(x, X, Y + d, W, H - d, c[0], c[1], 3); if (!press) { x.globalAlpha = 0.45; x.fillStyle = c[1]; x.fillRect(X + 2, Y + H - 3, W - 4, 1); x.globalAlpha = 1; }
    return c[2]; }
  function badge(x, cx, cy, n, P) { if (!(n > 0)) return; const s = n > 9 ? '9' : String(n), w = Math.max(7, tw(s, 1) + 4);
    box(x, cx - w / 2, cy - 4, w, 8, P.red, P.edgeDk, 4); txt(x, s, cx, cy - 2, {col: '#fff3d6'}); }
  // ---- icons: the bright art once it lands, else small coloured shapes ----
  const IC = {}, has = n => { if (!v21()) return false; const g = FA().icon; if (typeof g !== 'function') return false; if (IC[n] != null) return IC[n];
    try { const c = document.createElement('canvas'); c.width = c.height = 32; const q = c.getContext('2d'); g(n, q, 16, 16, 1);
      const d = q.getImageData(0, 0, 32, 32).data; let s = 0; for (let i = 3; i < d.length; i += 4) s += d[i]; return (IC[n] = s > 0); } catch (e) { return (IC[n] = false); } };
  const ICOL = {dog: '#c98a4b', shearer: '#3f8fd8', wheel: '#b5793f', mill: '#c9c1b4', barn: '#d8463a', loom: '#f08ab0', starloom: '#6a4fb0', shears: '#ffc23a', rosette: '#3f8fd8',
    gate: '#b5793f', combo: '#e8483a', crit: '#ffc23a', crits: '#ffc23a', golden: '#ffc23a', gold: '#ffc23a', star: '#ffe08a', flies: '#d8f070', firefly: '#d8f070', butterfly: '#f08ab0',
    sack: '#c98a4b', basket: '#b5793f', earn: '#ffc23a', rate: '#4fbf5a', upgrades: '#ffc23a', milestone: '#e8483a', spring: '#f08ab0', summer: '#ffd45a', autumn: '#e0782a',
    winter: '#cfe3ee', fleece: '#ffc23a', cap: '#6a4fb0', scarf: '#d8463a', festival: '#e8483a'};
  function sheepIco(x, cx, cy, s, w, sh, fc) { x.fillStyle = sh; x.fillRect(cx - 5 * s, cy - 3 * s, 10 * s, 4 * s); x.fillStyle = w; x.fillRect(cx - 4 * s, cy - 5 * s, 8 * s, 6 * s);
    x.fillStyle = fc; x.fillRect(cx + 3 * s, cy - 4 * s, 3 * s, 3 * s); x.fillRect(cx - 3 * s, cy + s, s, 2 * s); x.fillRect(cx + 2 * s, cy + s, s, 2 * s); }
  function ico(x, n, cx, cy, a, P) {
    cx = Math.round(cx); cy = Math.round(cy); n = String(n || '');
    const an = n === 'barn' ? 'wbarn' : n === 'tap' || n === 'taps' ? 'lamb' : n === 'crit' || n === 'crits' ? 'star' : n === 'combo' ? 'ribbon' : n === 'milestone' ? 'badge' : n === 'festival' ? 'rosette' : n;
    if (has(an)) { try { FA().icon(an, x, cx, cy, a == null ? 1 : a); } catch (e) {} x.globalAlpha = 1; return; }
    P = P || DAYU; x.globalAlpha = a == null ? 1 : a;
    if (n === 'wool') { x.fillStyle = P.gold; x.beginPath(); x.arc(cx, cy, 4, 0, 7); x.fill(); x.strokeStyle = P.goldSh; x.lineWidth = 1; x.beginPath(); x.arc(cx - 1, cy, 2.5, -1, 1.6); x.stroke(); }
    else if (n === 'moon') { x.fillStyle = P.blue; x.beginPath(); x.arc(cx, cy, 5, 0, 7); x.fill(); x.fillStyle = P.cream; x.beginPath(); x.arc(cx + 3, cy - 2, 4.5, 0, 7); x.fill(); }
    else if (/^(lamb|flock|tap|taps|own)$/.test(n)) { sheepIco(x, cx, cy + 1, 1, '#f7f0e2', '#c9bda8', '#4a3a36'); if (n === 'flock') { x.fillStyle = '#6a4fb0'; x.fillRect(cx + 2, cy - 6, 5, 2); } }
    else if (n === 'tick') { x.strokeStyle = P.green; x.lineWidth = 2; x.beginPath(); x.moveTo(cx - 4, cy); x.lineTo(cx - 1, cy + 3); x.lineTo(cx + 4, cy - 3); x.stroke(); }
    else if (n === 'lock') { x.fillStyle = P.offDk; x.fillRect(cx - 3, cy - 1, 7, 5); x.strokeStyle = P.offDk; x.lineWidth = 1; x.beginPath(); x.arc(cx + 0.5, cy - 1, 2.5, Math.PI, 0); x.stroke(); }
    else { const c = ICOL[n] || P.inkSoft; x.fillStyle = '#5c3a28'; x.beginPath(); x.arc(cx, cy, 5.5, 0, 7); x.fill(); x.fillStyle = c; x.beginPath(); x.arc(cx, cy, 4.5, 0, 7); x.fill();
      if (/loom|wheel|mill|barn/.test(n)) { x.strokeStyle = '#5c3a28'; x.lineWidth = 1; x.beginPath(); x.moveTo(cx - 3, cy); x.lineTo(cx + 3, cy); x.moveTo(cx, cy - 3); x.lineTo(cx, cy + 3); x.stroke(); } }
    x.globalAlpha = 1;
  }
  const f = (n, d, ...a) => { const g = B.farm && B.farm[n]; if (typeof g !== 'function') return d; try { const r = g.apply(B.farm, a); return r == null ? d : r; } catch (e) { return d; } };
  const fmt = n => { if (!isFinite(n)) return '-'; return String(f('fmt', String(Math.floor(n || 0)), n)); };
  const f2 = (g, d, ...a) => { if (typeof g !== 'function') return d; try { return g(...a); } catch (e) { return d; } };
  const fmtR = n => !(n > 0) ? '0' : n < 10 ? (Math.round(n * 10) / 10).toFixed(1).replace(/\.0$/, '') : fmt(n);   // wool/s: one decimal below 10
  const nFlock = () => typeof B.flock === 'function' ? B.flock() : [];
  // ---- layout ----
  const AL = (v21() && FA().L) || {}, AH = AL.hud || {};
  const HUD = {back: AH.back || {x: 1, y: 1, w: 17, h: 17}, wool: AH.wool || {x: 20, y: 1, w: 89, h: 17}, flock: AH.chip || {x: 111, y: 1, w: 18, h: 17},
    season: AH.season || {x: 20, y: 19, w: 16, h: 11}, rate: AH.rate || {x: 38, y: 19, w: 54, h: 11}, combo: {x: 94, y: (AH.rate || {y: 19}).y, w: 35, h: 11}};
  const TABS = ['helpers', 'upgrades', 'goals', 'prizes'], TICO = {helpers: 'lamb', upgrades: 'shears', goals: 'rosette', prizes: 'gate'};
  const G0 = AL.goal || {x: 2, y: 132, w: 126, h: 13}, PN = AL.panel || {x: 2, y: 147, w: 126, h: 96}, TB0 = AL.tabs || TABS.map((id, i) => ({id, x: Math.round(i * 32.5), y: 244, w: 33, h: 23}));
  const Z = op => ({field: {y0: 30, y1: op ? 130 : 226}, goal: Object.assign({}, G0, {y: op ? G0.y : 228}), panel: PN, tabs: TABS.map((id, i) => Object.assign({}, TB0[i], {id}))});
  const SPOT = (AL.field && AL.field.spots) || null;
  const inR = (p, r, pad) => { pad = pad || 0; return p.x >= r.x - pad && p.x < r.x + r.w + pad && p.y >= r.y - pad && p.y < r.y + r.h + pad; };
  const hit = (p, r) => { const py = Math.max(0, (15 - r.h) / 2), px = Math.max(0, (15 - r.w) / 2); return p.x >= r.x - px && p.x < r.x + r.w + px && p.y >= r.y - py && p.y < r.y + r.h + py; };   // every hit box >= 15 logical (45 px)
  // ---- state ----
  let t0 = 0, open = true, tab = 'helpers', scr = {}, maxS = {}, drag = null, pops = [], tufts = [], flies = [], sq = {}, ring = null, bursts = [], toasts = [];
  let shown = 0, bump = 0, poof = {}, streams = [], roll = null, modal = null, queue = [], taps = 0, goalT = 0, lastPart = '', press = null, PA = null, P0 = DAYU;
  const seen = id => { const s = fs(); if (!s) return; if ((s.tours || []).indexOf(id) < 0) { s.tours = (s.tours || []).concat(id); B.save.set({farm: s}); } };
  function pop(x, y, s, o) { o = o || {}; const now = Date.now();
    if (o.n != null) { const q = pops.find(p => p.v != null && !p.crit === !o.crit && now - p.t0 < 250 && Math.abs(p.x - x) < 20 && Math.abs(p.y - y) < 20);   // taps within 250 ms: one rising number
      if (q) { q.v += o.n; q.s = '+' + fmt(q.v); q.t0 = now; q.t = Math.max(q.t, now - 120); return; } }
    const near = pops.filter(p => now - p.t < 300 && Math.abs(p.x - x) < 20).length;   // the rest step up and aside
    pops.push({x: x + (near ? (near % 2 ? 7 : -7) : 0), y: y - 5 * Math.min(2, near), s, t: now, t0: now, v: o.n, crit: !!o.crit, k: o.k || 2, col: o.col, dx: Math.random() * 6 - 3});
    const M = (F21.pops && F21.pops.max) || 8; while (pops.length > M) pops.shift(); }
  function burst(kind, o) { bursts.push(Object.assign({kind, t: Date.now(), x: 65, y: 80}, o || {})); if (bursts.length > 3) bursts.shift(); }
  function toast(s) { if (s) toasts = [{s, t: Date.now()}]; }
  function flyFrom(x, y, n) { const now = Date.now(); if (n > 1 && v21() && typeof FA().stream === 'function') { streams.push({x, y, t: now, n, gap: 60, d: 700}); return; } for (let i = 0; i < (n || 1); i++) flies.push({x: x + (n > 1 ? Math.random() * 16 - 8 : 0), y, t: now + i * 50, d: n > 1 ? 1000 : 400}); }
  function setTab(id, force) { if (!force && id === tab && open) { open = false; return; } tab = id; open = true; seen('tab:' + id); }
  const FK = U.FK = {fmtR, pal, txt, tw, word, T, box, bar, btn, badge, ico, has, f, fmt, rr, inR, hit, sheepIco, mode: 1, seen, pop, burst, toast, flyFrom,
    modal: m => { modal = m ? Object.assign({t: Date.now()}, m) : null; }, press: (id, now) => { press = {id, t: now}; }, pressed: (id, now) => !!press && press.id === id && now - press.t < 140,
    tours: () => (fs() && fs().tours) || [], tab: () => tab, go: id => setTab(id, true), scrollTo: (id, y) => { scr[id] = Math.max(0, y); }};
  U.farmTabs = U.farmTabs || {};
  // the flock: BB.farm.flockAt(now) [{x, y, r, cap, nap}] or fallback spots
  const SPOTS = [[24, 62], [52, 58], [82, 64], [108, 60], [38, 82], [66, 86], [96, 84], [20, 104], [52, 108], [84, 106], [112, 104], [66, 124]];
  function flock(now) { const l = f('flockAt', [], now);
    if (l && l.length && SPOT) { const A = FA(), nt = part(now) === 'night';   // the logic's flock (count, caps, lambs, naps) on the art's field spots (y 90-126)
      return l.slice(0, SPOT.length).map((o, i) => Object.assign({}, o, {x: SPOT[i][0] + (o.lamb ? f2(A.aLambDx, 0, now, i) : f2(A.aSheepDx, 0, now, i)), y: open ? SPOT[i][1] : Math.round(92 + (SPOT[i][1] - 90) * 3.4), i,
        frame: o.lamb ? f2(A.aLamb, 0, now, i) : f2(A.aSheep, 0, now, i), flip: o.lamb ? !!f2(A.aLambFlip, false, now, i) : i % 3 === 1, walk: o.lamb ? 1 : 0, nap: nt && !!o.nap})); }
    if (l && l.length) return l;
    const s = fs() || {}, caps = nFlock(), n = Math.max(6, Math.min(12, 6 + ((s.own && s.own.lamb) || 0) + caps.length));
    return SPOTS.slice(0, n).map((q, i) => ({x: q[0] + Math.round(3 * Math.sin(now / 9000 + i)), y: q[1], r: 10, cap: (caps[i] || {}).cap || null, nap: part(now) === 'night' && i % 3 === 1})); }
  // ---- scene (the only layer tinted at night) ----
  const SC = {day: {sky: '#6ec3f2', skyLo: '#a8ddf5', hillFar: '#7cc46a', hill: '#5db050', grass: '#7ed957', grassSh: '#4e9e3f', wall: '#d8463a', roof: '#7a3b4e', door: '#5a2a24', sun: '#ffd45a', cloud: '#f4f1e6'},
    dawn: {sky: '#f2a8b8', skyLo: '#f8d0b0'}, dusk: {sky: '#f08a50', skyLo: '#f8c070', sun: '#ff9a40'},
    night: {sky: '#1a2250', skyLo: '#26306a', hillFar: '#24464a', hill: '#1f3e40', grass: '#2d5a48', grassSh: '#21463a', wall: '#8a3a40', roof: '#3e2a48', door: '#e8c070', sun: '#e8d9a8', cloud: '#3a4478'}};
  const SEAS = {spring: {grass: '#8ee070'}, summer: {grass: '#6cc848'}, autumn: {grass: '#c8b048', hill: '#b89040'}, winter: {grass: '#dce8ee', hill: '#c4d4dc', hillFar: '#d0dce4'}};
  function scene(x, now, z, fl) {
    const pt = part(now), se = (f('season', {id: 'spring'}, now) || {}).id, fd = FA().draw;
    if (v21() && typeof fd === 'function') { try { const s = fs(), g = f('golden', null, now), gd = B.save.get().gold || 0;
      const tier = (f('combo', {tier: 0}, now) || {}).tier || 0;   // Kai: hit drives the squash and cap wobble, poof the crit cloud, tier the ring colour
      const field = fl.map((o, i) => Object.assign({}, o, {hit: sq[i] != null ? now - sq[i] : null, poof: poof[i] != null ? now - poof[i] : null, tier,
        ring: ring && ring.i === i ? Math.max(0, 1 - (now - ring.t) / 320) : 0, gold: i < gd ? 1 : 0, now}));
      const q = g ? evPos(g, z) : null;
      fd(x, {now, own: s.own, flock: [], gold: gd, scarves: f('scarves', 0), shut: false, part: pt, season: se, field,
        golden: q && g.kind !== 'star' ? {x: q.x, y: q.y + 6, frame: Math.floor(now / 150) % 4} : null, star: q && g.kind === 'star' ? {x: q.x, y: q.y, t: g.k} : null,
        smalls: []});
      const sm = FA().small; if (typeof sm === 'function') f('smalls', [], now).forEach((o, i) => sm(x, o.kind, o.x, o.y, now, i));   // Kai's flap / glow; still tappable smalls
      x.globalAlpha = 1; return true; } catch (e) {} }
    const S = Object.assign({}, SC.day, pt === 'night' ? {} : SEAS[se] || {}, SC[pt] || {});
    x.globalAlpha = 1; x.fillStyle = S.sky; x.fillRect(0, 0, B.W, 50); x.fillStyle = S.skyLo; x.fillRect(0, 50, B.W, 32);
    x.fillStyle = S.sun; x.beginPath(); x.arc(108, pt === 'dusk' ? 70 : 44, 7, 0, 7); x.fill();
    if (pt === 'night') { x.fillStyle = '#e8d9a8'; [[14, 36], [40, 44], [70, 34], [92, 50], [120, 66], [30, 60]].forEach(s => x.fillRect(s[0], s[1], 1, 1)); }
    x.fillStyle = S.cloud; [[24, 40], [70 + 10 * Math.sin(now / 20000), 46]].forEach(c => { x.beginPath(); x.ellipse(c[0], c[1], 9, 3, 0, 0, 7); x.fill(); });
    x.fillStyle = S.hillFar; x.beginPath(); x.ellipse(30, 82, 50, 12, 0, Math.PI, 0); x.fill(); x.fillStyle = S.hill; x.beginPath(); x.ellipse(100, 84, 54, 14, 0, Math.PI, 0); x.fill();
    x.fillStyle = S.grass; x.fillRect(0, 80, B.W, B.H - 80); x.fillStyle = S.grassSh; for (let i = 0; i < 14; i++) x.fillRect((i * 37) % 128, 90 + (i * 23) % 130, 2, 1);
    x.fillStyle = S.roof; x.beginPath(); x.moveTo(1, 70); x.lineTo(13, 60); x.lineTo(25, 70); x.fill(); x.fillStyle = S.wall; x.fillRect(3, 70, 20, 14); x.fillStyle = S.door; x.fillRect(10, 75, 6, 9);
    return false;
  }
  function sheep(x, s, i, now, P) {
    const u = sq[i] != null ? now - sq[i] : 1e9, sx = u < 60 ? 1.15 : u < 120 ? 0.95 : 1, sy = u < 60 ? 0.82 : u < 120 ? 1.05 : 1, fr = Math.floor(now / 1400 + i * 0.7) % 2;
    x.save(); x.translate(Math.round(s.x), Math.round(s.y)); x.scale(sx, sy);
    let ok = false; const fn = FA().sheep; if (v21() && typeof fn === 'function') { try { fn(x, 0, 0, s.nap ? 0 : fr, s.cap || 'none', 0, i % 3 === 1); ok = true; } catch (e) {} }
    if (!ok) { const n = part(now) === 'night'; sheepIco(x, 0, -4, 1.3, n ? '#d8d2c4' : '#f7f0e2', n ? '#a8a2a0' : '#c9bda8', n ? '#2a2430' : '#4a3a36');
      if (s.cap) { x.fillStyle = s.cap === 'gold' ? '#ffc23a' : '#6a4fb0'; x.fillRect(3, -13, 5, 2); x.fillRect(7, -12, 2, 2); } }
    x.restore();
    if (s.nap) txt(x, 'z', s.x + 6, s.y - 18 - Math.round(2 * Math.sin(now / 900 + i)), {col: P.pop, out: P.popOut, a: 0.8});
  }
  // ---- event lane: golden sheep (day) / shooting star (night); butterflies / fireflies ----
  function evPos(g, z) { const k = g.k == null ? 0 : g.k; return g.kind === 'star' ? {x: 130 - k * 140, y: 38 + k * 18} : {x: -10 + k * 150, y: z.field.y0 + 22 + 3 * Math.sin(k * 24)}; }
  function drawEvents(x, now, z, P, art) {
    const g = f('golden', null, now);
    if (g) { const q = evPos(g, z), pl = 0.5 + 0.5 * Math.sin(now / 200);
      x.globalAlpha = 0.35 + 0.25 * pl; x.strokeStyle = P.gold; x.lineWidth = 1; x.beginPath(); x.arc(q.x, q.y, 10 + 2 * pl, 0, 7); x.stroke(); x.globalAlpha = 1;
      let ok = art;
      if (!ok && g.kind === 'star') { x.fillStyle = '#ffe08a'; x.fillRect(q.x - 1, q.y - 1, 3, 3); x.globalAlpha = 0.5; x.fillRect(q.x + 2, q.y - 2, 10, 1); x.globalAlpha = 1; }
      else if (!ok) sheepIco(x, q.x, q.y + 3, 1.2, '#ffc23a', '#d9921c', '#5a3a20'); }
    if (art) return;
    f('smalls', [], now).forEach(s => {
      if (s.kind === 'firefly') { x.fillStyle = '#d8f070'; x.globalAlpha = 0.6 + 0.4 * Math.sin(now / 300 + s.y); x.fillRect(s.x - 1, s.y - 1, 2, 2); x.globalAlpha = 0.25; x.fillRect(s.x - 3, s.y - 3, 6, 6); x.globalAlpha = 1; }
      else { const w = Math.sin(now / 120 + s.x) > 0 ? 3 : 2; x.fillStyle = '#f08ab0'; x.fillRect(s.x - w, s.y - 2, w, 3); x.fillRect(s.x + 1, s.y - 2, w, 3); x.fillStyle = '#3b2a20'; x.fillRect(s.x, s.y - 2, 1, 4); } });
  }
  function tapEvents(p, now, z) {
    const g = f('golden', null, now);
    if (g) { const q = evPos(g, z); if (Math.hypot(p.x - q.x, p.y - q.y) < 13) { const r = f('catchGolden', null, now);
      if (r) { burst(r.kind, {x: q.x, y: q.y}); const G = F21.gold || {};
        if (r.n) { pop(q.x, q.y - 8, '+' + fmt(r.n), {k: 2, col: P0.gold}); flyFrom(q.x, q.y, 6); } else pop(q.x, q.y - 8, 'x' + (r.kind === 'rush' ? G.rushMul : G.frenzyMul), {k: 2, col: P0.gold});
        const tx = (B.TEXT && B.TEXT.farm && B.TEXT.farm[g.kind === 'star' ? 'night' : 'day']) || []; toast(tx[g.kind === 'star' ? 1 : 0]); }
      return true; } }
    const sm = f('smalls', [], now), i = sm.findIndex(s => Math.hypot(p.x - s.x, p.y - s.y) < 9);
    if (i >= 0) { const s = sm[i], n = f('catchSmall', 0, i, now); if (n) { pop(s.x, s.y - 6, '+' + fmt(n), {k: 1}); flyFrom(s.x, s.y, 1); } return true; }
    return false;
  }
  // ---- HUD, goal strip, tab bar (never tinted) ----
  function hud(x, now, P) {
    const H = HUD, b = H.back; box(x, b.x, b.y, b.w, b.h, P.cream, P.edge, 4); ico(x, 'moon', b.x + 8.5, b.y + 8.5, 1, P);
    const w = H.wool, s = 1 + 0.08 * Math.max(0, 1 - (now - bump) / 120), cx = w.x + w.w / 2, cy = w.y + w.h / 2;
    x.save(); x.translate(cx, cy); x.scale(s, s); x.translate(-cx, -cy);
    box(x, w.x, w.y, w.w, w.h, P.cream, P.edge, 5); ico(x, 'wool', w.x + 9, w.y + 8.5, 1, P); txt(x, fmt(shown), w.x + 17, w.y + 4, {k: 2, col: P.ink, al: 'l'}); x.restore();
    const fc = H.flock; box(x, fc.x, fc.y, fc.w, fc.h, P.cream, P.edge, 4); ico(x, 'flock', fc.x + 9, fc.y + 6, 1, P);
    txt(x, Math.round(nFlock().length * (F21.flockK || 0.1) * 100) + '%', fc.x + 9, fc.y + 11, {col: P.rate});
    const se = H.season, sn = f('season', {id: 'spring'}, now); box(x, se.x, se.y, se.w, se.h, P.cream, P.edge, 3); ico(x, sn.id, se.x + 8, se.y + 5.5, 1, P);
    const r = H.rate; box(x, r.x, r.y, r.w, r.h, P.cream, P.edge, 3); txt(x, '+' + fmtR(f('rate', 0)) + '/s', r.x + r.w / 2, r.y + 3, {col: P.rate});
    const c = f('combo', {n: 0, mul: 1, tier: 0}), cb = H.combo, cc = [P.off, P.green, P.gold, P.red][Math.min(3, c.tier || 0)];
    box(x, cb.x, cb.y, cb.w, cb.h, P.cream, P.edge, 3); bar(x, cb.x + 3, cb.y + 7, cb.w - 6, 2, (c.n || 0) / ((F21.combo && F21.combo.max) || 50), cc, P.track);
    const cp = FA().comboPulse; if (v21() && typeof cp === 'function') { try { cp(x, cb.x, cb.y, cb.w, cb.h, c.tier || 0, now); x.globalAlpha = 1; } catch (e) {} }
    txt(x, 'x' + (Math.round((c.mul || 1) * 10) / 10), cb.x + cb.w / 2, cb.y + 1, {col: P.ink});
    const bo = f('boosts', {rush: 0, frenzy: 0}, now), G = F21.gold || {};
    if (bo.rush > 0 || bo.frenzy > 0) { const k = bo.rush > 0 ? bo.rush / ((G.rushS || 30) * 1000) : bo.frenzy / ((G.frenzyS || 10) * 1000);
      box(x, 2, 32, 17, 15, P.cream, P.edge, 4); ico(x, bo.rush > 0 ? 'rate' : 'tap', 10.5, 39.5, 1, P);
      x.strokeStyle = P.gold; x.lineWidth = 1.5; x.beginPath(); x.arc(10.5, 39.5, 7, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * Math.min(1, k)); x.stroke(); }
  }
  function goalInfo() { const q = f('quests', []), i = q.findIndex(o => o && o.done); if (i >= 0) return {claim: true, q: q[i], i}; const g = f('goal', null); return g ? {g} : null; }
  function goalStrip(x, now, z, P) {
    const r = z.goal, gi = goalInfo(); if (!gi) return;
    if (gi.claim) { const pl = 0.5 + 0.5 * Math.sin(now / 400); box(x, r.x, r.y, r.w, r.h, P.gold, P.goldSh, 4); ico(x, 'rosette', r.x + 8, r.y + 6.5, 1, P);
      x.globalAlpha = 0.25 * pl; x.fillStyle = '#fff3d6'; x.fillRect(r.x + 16, r.y + 3, r.w - 34, r.h - 6); x.globalAlpha = 1;
      txt(x, fmt(gi.q.goal) + '/' + fmt(gi.q.goal), r.x + r.w / 2, r.y + 4, {col: '#3b2a20'}); ico(x, 'wool', r.x + r.w - 9, r.y + 6.5, 1, P); return; }
    const g = gi.g; box(x, r.x, r.y, r.w, r.h, P.cream, P.edge, 4); ico(x, 'gate', r.x + 8, r.y + 6.5, 1, P);
    bar(x, r.x + 16, r.y + 5, r.w - 52, 4, g.share, P.green, P.track); txt(x, Math.floor(100 * Math.min(1, g.share || 0)) + '%', r.x + r.w - 19, r.y + 4, {col: P.ink});
  }
  function badges() { const o = {}; TABS.forEach(id => { const t = U.farmTabs[id]; o[id] = t && t.badge ? (t.badge() || 0) : f('canAny', false, id === 'goals' ? 'badges' : id) ? 1 : 0; }); return o; }
  function tabBar(x, now, z, P, bd) {
    x.globalAlpha = 1; x.fillStyle = P.edgeDk; x.fillRect(0, 244, B.W, B.H - 244);
    const ti = FA().tabIcon; if (v21() && typeof ti === 'function') { try { z.tabs.forEach(t => ti(x, t.id === 'prizes' ? 'unlocks' : t.id, t.x, t.y, t.w, t.h, open && tab === t.id, bd[t.id])); x.globalAlpha = 1; return; } catch (e) {} }
    z.tabs.forEach(t => { const on = open && tab === t.id; box(x, t.x + 1, t.y + 1, t.w - 2, t.h - 2, on ? P.cream : P.edge, P.edgeDk, 4);
      ico(x, TICO[t.id], t.x + t.w / 2, t.y + t.h / 2, on ? 1 : 0.85, P); badge(x, t.x + t.w - 6, t.y + 6, bd[t.id], P); });
  }
  // ---- panel (open on arrival); a tab module draws a fixed head and a scrolled body ----
  function panel(x, now, z, P) {
    const r = z.panel, t = U.farmTabs[tab]; box(x, r.x, r.y, r.w, r.h, P.creamSh, P.edge, 5); if (!t) { PA = null; return; }
    const hh = t.head ? t.head(x, now, r, P) || 0 : 0, a = {x: r.x + 2, y: r.y + hh + 2, w: r.w - 4, h: r.h - hh - 4};
    x.save(); x.beginPath(); x.rect(a.x, a.y, a.w, a.h); x.clip();
    const s = scr[tab] || 0, ch = t.draw(x, now, {x: a.x, y: a.y - s, w: a.w, h: a.h, top: a.y}, P) || 0; x.restore();
    maxS[tab] = Math.max(0, ch - a.h); if (s > maxS[tab]) scr[tab] = maxS[tab]; PA = a;
  }
  // ---- pops, tufts, flying tufts, bursts, toasts ----
  function fx(x, now, P) {
    const PM = (F21.pops && F21.pops.ms) || 800; tufts = tufts.filter(t => now - t.t < 700);
    tufts.forEach(t => { const k = (now - t.t) / 700, tx = t.x + t.vx * k * 14, ty = t.y + t.vy * k * 14 + 10 * k * k, fn = FA().tuft;
      if (v21() && typeof fn === 'function') { try { fn(x, tx, ty, k); x.globalAlpha = 1; return; } catch (e) {} }
      x.globalAlpha = 1 - k; x.fillStyle = P.wool; x.beginPath(); x.arc(tx, ty, 2.4 - k, 0, 7); x.fill(); x.globalAlpha = 1; });
    pops = pops.filter(p => now - p.t < PM);
    const FP = FA().pop;
    pops.forEach(p => { const k = (now - p.t) / PM, e = 1 - (1 - k) * (1 - k), a = k > 0.62 ? 1 - (k - 0.62) / 0.38 : 1;
      if (v21() && typeof FP === 'function') { try { FP(x, p.s, p.x, p.y - 4, k, {k: p.k, col: p.col, dx: p.dx, rise: 14}); x.globalAlpha = 1; return; } catch (e) {} }
      txt(x, p.s, p.x + p.dx * e, p.y - 10 * e - 4, {k: p.k, col: p.col || P.pop, out: P.popOut, a}); });
    flies = flies.filter(q => now - q.t < q.d);
    const FF = FA().fly, FS = FA().stream, TX = HUD.wool.x + 9, TY = HUD.wool.y + 8;
    streams = streams.filter(q => now - q.t < q.gap * q.n + q.d);
    streams.forEach(q => { const u = now - q.t; if (v21() && typeof FS === 'function') { try { FS(x, q.x, q.y, TX, TY, u, q.n, q.gap, q.d); x.globalAlpha = 1; } catch (e) {} }
      if (u > q.d * 0.9 && !q.hit) { q.hit = 1; bump = now; } if (u > q.gap * q.n + q.d * 0.9) bump = now; });
    flies.forEach(q => { if (now < q.t) return; const k = (now - q.t) / q.d, e = k * k * (3 - 2 * k), tx = TX, ty = TY;
      if (v21() && typeof FF === 'function') { try { FF(x, q.x, q.y, tx, ty, k); x.globalAlpha = 1; if (k > 0.9 && !q.hit) { q.hit = 1; bump = now; } return; } catch (e) {} }
      x.globalAlpha = 1; x.fillStyle = P.wool; x.beginPath(); x.arc(q.x + (tx - q.x) * e, q.y + (ty - q.y) * e - 16 * Math.sin(Math.PI * e), 2, 0, 7); x.fill();
      if (k > 0.9 && !q.hit) { q.hit = 1; bump = now; } });
    bursts = bursts.filter(b => now - b.t < 1000);
    const BK = {crit: 'crit', sack: 'tuft', basket: 'tuft', bag: 'gold', rush: 'gold', frenzy: 'gold', golden: 'gold', star: 'star', season: 'star'};
    bursts.forEach(b => { const k = (now - b.t) / 1000, fn = FA().burst; if (v21() && typeof fn === 'function') { try { fn(x, b.x, b.y, k, BK[b.kind] || 'rosette'); x.globalAlpha = 1; } catch (e) {} }
      else { x.globalAlpha = 1 - k; x.strokeStyle = P.gold; x.lineWidth = 2; for (let i = 0; i < 10; i++) { const t = i * Math.PI / 5, r0 = 4 + 12 * k, r1 = r0 + 5;
        x.beginPath(); x.moveTo(b.x + r0 * Math.cos(t), b.y + r0 * Math.sin(t)); x.lineTo(b.x + r1 * Math.cos(t), b.y + r1 * Math.sin(t)); x.stroke(); } x.globalAlpha = 1; }
      if (b.stamp) { const s = Math.min(1, k * 4) * 1.6; x.save(); x.translate(b.x, b.y); x.scale(s, s); ico(x, b.stamp, 0, 0, 1 - k * 0.5, P); x.restore(); }
      const st = FA().stamp; if (b.s === 'x2' && v21() && typeof st === 'function') { try { st(x, 'x2', b.x, b.y + 12, k); x.globalAlpha = 1; } catch (e) {} }
      else if (b.s) txt(x, b.s, b.x, b.y + 11, {k: 2, col: P.gold, out: P.popOut, a: 1 - k}); });
    toasts = toasts.filter(o => now - o.t < 2400);
    toasts.forEach(o => { const k = (now - o.t) / 2400, a = Math.min(1, k * 6, (1 - k) * 4), w = Math.min(124, (B.art && B.art.textW ? B.art.textW(o.s) : o.s.length * 4) + 10);
      x.globalAlpha = a; rr(x, 65 - w / 2, 32, w, 11, 5); x.fillStyle = P.cream; x.fill(); x.strokeStyle = P.edge; x.lineWidth = 1; x.stroke(); x.globalAlpha = 1; word(x, o.s, 65, 35, {col: P.ink, a}); });
  }
  // ---- tours: a sheep in the flock, then the first buy button (once a lamb is affordable), then the goal strip; one per new tab badge ----
  function pulse(x, cx, cy, r, now, P) { const k = 0.5 + 0.5 * Math.sin(now / 380); x.globalAlpha = 0.4 + 0.5 * k; x.strokeStyle = P.gold; x.lineWidth = 2; x.beginPath(); x.arc(cx, cy, r + 2 * k, 0, 7); x.stroke(); x.globalAlpha = 1; }
  function tours(x, now, z, P, fl, bd) {
    if (modal) return; const tr = FK.tours();
    if (tr.indexOf('t:flock') < 0) { const s = fl[Math.min(5, fl.length - 1)]; if (s) pulse(x, s.x, s.y - 5, 11, now, P); return; }
    if (tr.indexOf('t:buy') < 0) { const t = U.farmTabs.helpers, b = t && t.tourAt && open && tab === 'helpers' ? t.tourAt() : null; if (b) { pulse(x, b.x, b.y, 9, now, P); return; } }
    else if (tr.indexOf('t:goal') < 0 && goalInfo()) { const g = z.goal; x.globalAlpha = 0.4 + 0.4 * Math.sin(now / 380); x.strokeStyle = P.gold; x.lineWidth = 2; rr(x, g.x - 1, g.y - 1, g.w + 2, g.h + 2, 5); x.stroke(); x.globalAlpha = 1;
      if (!goalT) goalT = now; if (now - goalT > 8000) seen('t:goal'); return; }
    z.tabs.forEach(t => { if (bd[t.id] > 0 && !(open && tab === t.id) && tr.indexOf('tab:' + t.id) < 0) pulse(x, t.x + t.w / 2, t.y + t.h / 2, 11, now, P); });
  }
  // ---- cards: morning sack, basket, rate breakdown, dream flock (tabs open their own through FK.modal) ----
  const hm = s => { s = Math.max(0, Math.floor(s / 60)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const veil = (x, P, k) => { x.globalAlpha = 0.45 * k; x.fillStyle = P.veil; x.fillRect(0, 0, B.W, B.H); x.globalAlpha = 1; };
  const CARD = {x: 14, y: 70, w: 102, h: 120}, CBTN = {x: 35, y: 164, w: 60, h: 18};
  function sackCard(o) { return {kind: 'sack', draw(x, now, P) { const k = Math.min(1, (now - this.t) / 300), c = CARD, u = Math.min(1, (now - this.t) / 800), b = Math.abs(Math.sin(now / 300)) * 2;
      veil(x, P, k); x.save(); x.translate(65, 130); x.scale(0.85 + 0.15 * k, 0.85 + 0.15 * k); x.translate(-65, -130);
      box(x, c.x, c.y, c.w, c.h, P.card, P.edge, 7); box(x, c.x, c.y, c.w, 20, P.gold, P.goldSh, 7); ico(x, 'moon', c.x + 12, c.y + 10, 1, P); txt(x, hm(o.away || 0), c.x + 22, c.y + 8, {col: '#3b2a20', al: 'l'});
      if (o.rested) { box(x, c.x + c.w - 26, c.y + 4, 22, 12, P.green, P.greenDk, 4); txt(x, 'x' + ((F21.offline && F21.offline.rested) || 2), c.x + c.w - 15, c.y + 8, {col: P.btnInk}); }
      if (has('sack')) ico(x, 'sack', 65, 104 - b, 1, P); else { x.save(); x.translate(65, 104 - b); x.scale(2.6, 2.6); ico(x, 'wool', 0, 0, 1, P); x.restore(); }
      txt(x, fmt(o.gain * u * (2 - u)), 65, 128, {k: 3, col: P.ink}); const tc = btn(x, CBTN.x, CBTN.y, CBTN.w, CBTN.h, 'on', P); ico(x, 'wool', 58, 173, 1, P); txt(x, '+', 71, 171, {col: tc});
      x.restore(); },
    tap(p, now) { f('collect', 0); roll = {t: now, w0: shown, ms: F21.rollMs || 1500}; flyFrom(65, 104, 12); burst('sack', {x: 65, y: 104}); return 'close'; }}; }
  function basketCard(o) { return {kind: 'basket', draw(x, now, P) { const k = Math.min(1, (now - this.t) / 300), c = CARD, st = o.step || 0, b = Math.abs(Math.sin(now / 300)) * 2;
      veil(x, P, k); box(x, c.x, c.y, c.w, c.h, P.card, P.edge, 7);
      for (let i = 0; i < 7; i++) { x.fillStyle = i < st ? P.gold : i === st ? P.green : P.track; x.beginPath(); x.arc(c.x + 18 + i * 11, c.y + 12, 3.5, 0, 7); x.fill(); }
      x.save(); x.translate(65, 100 - b); x.scale(2.2, 2.2); ico(x, 'basket', 0, 0, 1, P); x.restore();
      if (o.kind === 'gold') ico(x, 'golden', 65, 132, 1, P); else txt(x, '+' + fmt(o.n || 0), 65, 126, {k: 2, col: P.ink});
      if (o.rested) ico(x, 'moon', c.x + c.w - 12, c.y + 28, 1, P); btn(x, CBTN.x, CBTN.y, CBTN.w, CBTN.h, 'gold', P); ico(x, 'basket', 65, 173, 1, P); },
    tap(p, now) { const r = f('openBasket', null, now); if (r && r.n) { flyFrom(65, 106, 8); roll = {t: now, w0: shown, ms: 900}; } burst('basket', {x: 65, y: 106}); return 'close'; }}; }
  function rateCard() { return {kind: 'rate', draw(x, now, P) { const c = {x: 10, y: 34, w: 110, h: 150}, hs = f('helpers', []).filter(h => h.lvl > 0), tot = Math.max(1e-9, hs.reduce((a, h) => a + (h.rate || 0), 0)), s = fs() || {};
      veil(x, P, 1); box(x, c.x, c.y, c.w, c.h, P.card, P.edge, 7); let y = c.y + 8;
      hs.slice(0, 8).forEach(h => { ico(x, h.id, c.x + 10, y + 4, 1, P); bar(x, c.x + 20, y + 2, 40, 4, (h.rate || 0) / tot, P.green, P.track); txt(x, fmtR(h.rate) + '/s', c.x + c.w - 4, y + 2, {col: P.ink, al: 'r'}); y += 13; });
      ico(x, 'flock', c.x + 10, c.y + c.h - 12, 1, P); txt(x, '+' + Math.round(nFlock().length * (F21.flockK || 0.1) * 100) + '%', c.x + 20, c.y + c.h - 14, {col: P.rate, al: 'l'});
      ico(x, 'rosette', c.x + 60, c.y + c.h - 12, 1, P); txt(x, '+' + Math.round(((s.ros || 0) * ((F21.year && F21.year.rosK) || 0.1) + (s.ach || []).length * (F21.achK || 0.01)) * 100) + '%', c.x + 70, c.y + c.h - 14, {col: P.rate, al: 'l'}); },
    tap: () => 'close'}; }
  function flockCard() { return {kind: 'flock', draw(x, now, P) { const c = {x: 10, y: 50, w: 110, h: 104}, fl = nFlock(), sv = B.save.get();
      veil(x, P, 1); box(x, c.x, c.y, c.w, c.h, P.card, P.edge, 7);
      for (let i = 0; i < 12; i++) { const X = c.x + 12 + (i % 6) * 17, Y = c.y + 18 + Math.floor(i / 6) * 20;
        if (fl[i]) { sheepIco(x, X, Y, 1, '#f7f0e2', '#c9bda8', '#4a3a36'); x.fillStyle = fl[i].cap === 'gold' ? '#ffc23a' : fl[i].cap === 'star' ? '#3f8fd8' : fl[i].cap === 'striped' ? '#e8483a' : '#6a4fb0'; x.fillRect(X + 2, Y - 7, 5, 2); }
        else { x.globalAlpha = 0.35; sheepIco(x, X, Y, 1, P.off, P.offDk, P.offDk); x.globalAlpha = 1; } }
      ico(x, 'fleece', c.x + 12, c.y + 64, 1, P); for (let i = 0; i < 20; i++) { x.fillStyle = i < (sv.gold || 0) ? P.gold : P.track; x.fillRect(c.x + 22 + (i % 10) * 8, c.y + 60 + Math.floor(i / 10) * 6, 5, 4); }
      ico(x, 'scarf', c.x + 12, c.y + 88, 1, P); txt(x, 'x' + f('scarves', Math.floor((sv.caps || 0) / 10)), c.x + 22, c.y + 86, {col: P.ink, al: 'l'}); }, tap: () => 'close'}; }
  // ---- the screen ----
  U.farm = {
    enter(now) { t0 = now; open = true; tab = 'helpers'; scr = {}; pops = []; tufts = []; flies = []; bursts = []; toasts = []; streams = []; poof = {}; modal = null; queue = []; drag = null; goalT = 0;
      shown = fs() ? fs().wool : 0; roll = null; lastPart = part(now);
      const r = f('open', {gain: 0}, now) || {}, pend = (fs() && fs().pend) || 0;
      const thr = Math.max(1, f('rate', 0) * 30);   // real time away only: a quick leave-and-return is collected silently
      if (pend >= thr && (r.away || 0) >= 60) queue.push(sackCard({gain: pend, rested: !!r.rested, away: r.away || 0})); else f('collect', 0);
      const bk = f('basket', null, now); if (bk && bk.due) queue.push(basketCard(bk));
      const h = U.farmTabs.helpers; if (h && h.scrollTo) scr.helpers = h.scrollTo(); },
    state: () => ({open, tab, modal: modal ? modal.kind : null, queue: queue.length, scroll: scr[tab] || 0, max: maxS[tab] || 0, pops: pops.length}),
    zones: () => Z(open), hud: HUD, panelArea: () => PA, flockNow: () => flock(Date.now()),
    draw(x, now) {
      if (B.night.stage() !== 'farm') return;   // the farm never draws outside its own stage
      if (!modal && queue.length) FK.modal(queue.shift());
      f('tick', 0, now);
      const z = Z(open), P = pal(now), w = fs() ? fs().wool : 0; P0 = P;
      if (roll) { const k = Math.min(1, (now - roll.t) / roll.ms); shown = roll.w0 + (w - roll.w0) * (1 - Math.pow(1 - k, 3)); if (k >= 1) roll = null; }
      else shown = Math.abs(w - shown) < 1 ? w : shown + (w - shown) * 0.25;   // rolls toward the real count, never jumps
      const pt = part(now); if (pt !== lastPart) { lastPart = pt; const tx = B.TEXT && B.TEXT.farm && B.TEXT.farm[pt === 'night' ? 'night' : 'day']; if (tx && tx.length) toast(tx[Math.floor(Math.random() * tx.length)]); }
      const fl = flock(now), art = scene(x, now, z, fl); x.save(); x.beginPath(); x.rect(0, z.field.y0, B.W, z.field.y1 - z.field.y0); x.clip();
      if (!art) fl.map((s, i) => [s, i]).sort((a, b) => a[0].y - b[0].y).forEach(q => sheep(x, q[0], q[1], now, P));
      if (!art && ring && now - ring.t < 200) { x.globalAlpha = 1 - (now - ring.t) / 200; x.strokeStyle = P.pop; x.lineWidth = 1; x.beginPath(); x.arc(ring.x, ring.y - 5, 12, 0, 7); x.stroke(); x.globalAlpha = 1; }
      drawEvents(x, now, z, P, art); x.restore();
      hud(x, now, P); goalStrip(x, now, z, P);
      if (open) panel(x, now, z, P); else PA = null;
      const bd = badges(); tabBar(x, now, z, P, bd);
      fx(x, now, P); tours(x, now, z, P, fl, bd);
      if (modal) modal.draw(x, now, P);
      U.fadeIn(x, t0, now);
    },
    tap(p, now, id) {
      if (modal) { if (modal.tap(p, now) === 'close') modal = null; return; }
      const z = Z(open), H = HUD;
      if (hit(p, H.back)) { B.sound && B.sound.farm && B.sound.farm(false); B.night.go('pick'); return; }
      if (hit(p, H.rate)) { FK.modal(rateCard()); return; }
      if (hit(p, H.flock)) { FK.modal(flockCard()); return; }
      if (hit(p, H.season)) { setTab('prizes', true); return; }
      const t = z.tabs.find(r => inR(p, r)); if (t) { setTab(t.id); return; }
      if (inR(p, z.goal, 1)) { seen('t:goal'); const gi = goalInfo(); setTab(gi && gi.claim ? 'goals' : 'prizes', true); return; }
      if (open && inR(p, z.panel)) { drag = {id, y0: p.y, s0: scr[tab] || 0, moved: false, p}; return; }
      if (p.y < z.field.y0 || p.y >= z.field.y1) return;
      if (tapEvents(p, now, z)) return;
      const fl = flock(now); let r = f('tap', 0, now, p.x, p.y); if (typeof r === 'number') r = {n: r, crit: false, combo: 0, sheep: -1};
      if (!r || !(r.n > 0)) return; seen('t:flock'); taps++;
      let si = SPOT ? -1 : r.sheep; if (si == null || si < 0 || si >= fl.length) { si = -1; let d = 16; fl.forEach((s, i) => { const q = Math.hypot(s.x - p.x, s.y - 5 - p.y); if (q < d) { d = q; si = i; } }); }
      const s = si >= 0 ? fl[si] : null, cx = s ? s.x : p.x, cy = s ? s.y - 6 : p.y, c = f('combo', {tier: 0}), nT = s ? 3 + Math.min(2, c.tier || 0) : 1;
      if (s) { sq[si] = now; ring = {x: s.x, y: s.y, t: now, i: si}; }
      for (let i = 0; i < (r.crit ? 10 : nT); i++) { const a = Math.random() * Math.PI * 2; tufts.push({x: cx, y: cy, vx: Math.cos(a), vy: Math.sin(a) - 0.6, t: now}); }
      pop(cx, cy - 6, '+' + fmt(r.n), r.crit ? {k: 3, col: P0.gold, n: r.n, crit: true} : {k: 2, n: r.n});
      if (r.crit) { burst('crit', {x: cx, y: cy}); if (si >= 0) poof[si] = now; }
      if (taps % 5 === 0) flyFrom(cx, cy, 1);
    },
    move(p, now, id) { if (!drag || drag.id !== id) return; const d = p.y - drag.y0; if (Math.abs(d) > 3) drag.moved = true;
      if (drag.moved) scr[tab] = Math.max(0, Math.min(maxS[tab] || 0, drag.s0 - d)); },
    up(p, now, id) { if (!drag || drag.id !== id) return; const d = drag; drag = null; if (d.moved) return;
      const t = U.farmTabs[tab], a = PA; if (!t || !a) return;
      if (d.p.y < a.y) { if (t.headTap) t.headTap(d.p, now); return; }
      if (t.tap) t.tap({x: d.p.x, y: d.p.y + (scr[tab] || 0)}, now, a);
    }
  };
  // big moments: a centred burst with a stamp (never a full-screen flash)
  const onF = () => B.night.stage() === 'farm';
  B.on('milestone', e => onF() && burst('milestone', {stamp: e && e.id, s: 'x2'}));
  B.on('level', e => onF() && burst('level', {stamp: 'rosette', s: 'L' + ((e && e.lvl) || '')}));
  B.on('ach', e => { if (!onF()) return; burst('ach', {stamp: 'rosette', y: 70}); toast(T('badges', e && e.id)); });
  B.on('prize', e => onF() && burst('prize', {stamp: 'gate'}));
  B.on('season', e => { if (!onF()) return; burst('season', {stamp: e && e.id}); toast(T('seasons', e && e.id)); });
  B.on('buy', () => { if (onF()) seen('t:buy'); });
  // pick-screen barn door (drawn by pick.js): closed doors and a Zz while shut (v2.1: never shut), a tap then only wobbles it
  U.barn = (x, b, shut, now, w) => {
    const dx = w ? Math.round(1.5 * Math.sin((now - w) / 60) * Math.max(0, 1 - (now - w) / 600)) : 0, n = shut ? 'barnShut' : 'barn', g = FA().icon;
    if (typeof g === 'function') { try { g(n, x, b.x + dx, b.y, 0.9); x.globalAlpha = 1; return; } catch (e) {} }
    const X = b.x + dx, Y = b.y; x.globalAlpha = 0.85; x.fillStyle = '#2a2e4e';
    x.beginPath(); x.moveTo(X - 7, Y - 1); x.lineTo(X, Y - 7); x.lineTo(X + 7, Y - 1); x.fill(); x.fillRect(X - 6, Y - 1, 12, 8);
    x.fillStyle = '#0b0d1e'; if (shut) { x.fillRect(X - 3, Y + 1, 6, 6); x.fillStyle = '#2a2e4e'; x.fillRect(X - 3, Y + 1, 6, 1); x.fillRect(X, Y + 1, 1, 6); } else x.fillRect(X - 2, Y + 2, 4, 5);
    x.globalAlpha = 1;
  };
})(window.BB);

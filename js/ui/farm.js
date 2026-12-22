// Baa-ck to Bed: ui/farm.js, the v2.1 farm main screen (spec 11, Uma's docs/cozy-ui.md 5). Programmer B. Stage 'farm', opened only from pick.
// The pixel scene (sky, field, flock, barn, helpers, golden sheep, burst confetti) stays on #c; every UI part draws on the hi-res layer BB.ui2
// in the same logical px (1 = 3 phone px): stickers, numbers, bars, badges, pops, tufts, flying wool, stamps, toasts, cards and tour rings.
// Zones (logical px): HUD row 1 0-23 (back moon, wool pill with wool/s, level star + XP ring), row 2 25-42 (three quest rings, season chip,
// combo meter only while tapping), field 43-130, goal bar 131-148, panel 151-243 (open on arrival, Helpers), tab bar 245-267 (helpers,
// upgrades, prizes, badges). Tapping the active tab collapses the panel: the goal bar drops to 225 and the field fills the screen.
// U.FK is the shared sticker kit for ui/farmtabs.js. Icons are BB.ui2.icons (Mira, js/icons.js), names as in docs/cozy-ui.md 6.
// Pointer: main.js routes pointerdown -> tap(p, now, id), pointermove -> move, pointerup -> up. Field and HUD act on down (multi-touch);
// the panel acts on up when the finger did not drag (a drag scrolls it). U.farm.at(key) gives a drawn target's centre (tests).
(function (B) {
  const U = B.ui, FA = () => B.farmart || {}, F21 = B.TUNE.farm21 || {}, fs = () => B.save.get().farm, v21 = () => !!FA().v21, u2 = () => B.ui2;
  // ---- cozy palette (Uma 1) and its night variant ----
  const DAY = {cream: '#fff4e0', creamSh: '#f3dfbf', card: '#fffaf0', butter: '#ffd873', butterSh: '#e8b24a', peach: '#ffb38a', rose: '#f48fb1', berry: '#d4577a',
    berrySh: '#a83c5e', lilac: '#b9a3e3', plum: '#4a3461', night: '#3b2f66', mint: '#8fd6a8', leaf: '#4fae6c', leafSh: '#2f7d4b', sky: '#8fcbf2', ink: '#5a3a2e',
    inkSoft: '#9a7662', line: '#6b4430', off: '#e6d6c0', offInk: '#a89482', red: '#e8574a', moon: '#fff1c4', sh: 'rgba(74,36,60,.28)', track: 'rgba(90,58,46,.14)',
    hi: 'rgba(255,255,255,.35)', btnInk: '#fffaf0', wood: '#5a3a2e', veil: '#3b2a20', wool: '#fffaf0', pop: '#fff4e0', popOut: '#6b4430', rate: '#2f7d4b'};
  const NIGHT = Object.assign({}, DAY, {cream: '#2a2547', creamSh: '#221e3c', card: '#332d55', line: '#514a7a', ink: '#d8cfee', inkSoft: '#9a92c0', off: '#3a345e',
    offInk: '#7a74a0', butter: '#d9b85a', butterSh: '#a8893e', leaf: '#3e8a58', leafSh: '#2a5e3e', berry: '#b04a6a', berrySh: '#7e3450', rose: '#b86a88', red: '#c84a40',
    btnInk: '#d8cfee', hi: null, sh: 'rgba(10,8,30,.45)', track: 'rgba(216,207,238,.12)', wood: '#1c1934', veil: '#0c0e24', wool: '#d8d2c4', pop: '#d8cfee', popOut: '#2a2547', rate: '#8ad898'});
  const part = now => { try { return B.farm.dayPhase(now).part; } catch (e) { return 'day'; } };
  const pal = now => part(now) === 'night' ? NIGHT : DAY;
  let P0 = DAY;
  // ---- sticker kit (ui2): outline 0.8 (2.5 phone px), solid drop shadow 1.3 down, top highlight on big stickers ----
  const cl = k => Math.max(0, Math.min(1, k || 0));
  function stk(X, Y, W, H, r, fill, o) { o = o || {}; const u = u2(), P = P0, sh = o.sh == null ? 1.3 : o.sh;
    if (sh) u.round(X, Y + sh, W, H, r, P.sh);
    u.round(X, Y, W, H, r, fill, o.line === null ? null : [o.line || P.line, o.lw || 0.8]);
    if (o.hi && P.hi && H > 8) u.round(X + 1.7, Y + 1, W - 3.4, Math.min(2, H / 4), 1, P.hi); }
  function disc(cx, cy, r, fill, o) { o = o || {}; const u = u2(), P = P0, sh = o.sh == null ? 1.3 : o.sh;
    if (sh) u.circle(cx, cy + sh, r, P.sh); u.circle(cx, cy, r, fill, o.line === null ? null : [o.line || P.line, o.lw || 0.8]); }
  function bar(X, Y, W, H, k, fill) { const u = u2(), P = P0; k = cl(k); u.round(X, Y, W, H, H / 2, P.track);
    if (k > 0) u.round(X, Y, Math.max(H, W * k), H, H / 2, fill); u.round(X, Y, W, H, H / 2, null, [P.line, 0.6]); }
  function ring(cx, cy, r, k, col, w) { const c = u2().ctx; c.save(); c.lineCap = 'round'; c.lineWidth = w || 1.3; c.strokeStyle = P0.track; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.stroke();
    if (k > 0) { c.strokeStyle = col; c.beginPath(); c.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * cl(k)); c.stroke(); } c.restore(); }
  const t = (s, X, Y, sz, col, al, o) => u2().text(s, X, Y, Object.assign({size: sz, color: col || P0.ink, align: al || 'center'}, o || {}));
  const ic = (n, X, Y, sz, st) => u2().icon(n, X, Y, sz, st);
  const hasIc = n => typeof (u2() && u2().icons[n]) === 'function';
  const alpha = (a, fn) => { const c = u2().ctx, a0 = c.globalAlpha; c.globalAlpha = a0 * a; try { fn(); } finally { c.globalAlpha = a0; } };
  const scl = (cx, cy, s, fn) => { const c = u2().ctx; if (s === 1) return fn(); c.save(); c.translate(cx, cy); c.scale(s, s); c.translate(-cx, -cy); try { fn(); } finally { c.restore(); } };
  // pill(X, Y, W, H, 'buy' | 'off' | 'claim' | 'chip' | 'chipOn' | 'berry' | 'rose', press scale) -> the label colour
  const BS = {buy: ['leaf', 'leafSh', 'btnInk'], off: ['off', 'offInk', 'offInk'], claim: ['butter', 'butterSh', 'ink'], chip: ['creamSh', 'line', 'ink'],
    chipOn: ['ink', 'line', 'cream'], berry: ['berry', 'berrySh', 'btnInk'], rose: ['rose', 'line', 'ink']};
  function pill(X, Y, W, H, st, sc) { const b = BS[st] || BS.chip, P = P0, pr = sc != null && sc < 1;
    stk(X, Y + (pr ? 0.7 : 0), W, H, H / 2, P[b[0]], {line: P[b[1]], sh: pr ? 0.3 : st === 'chip' || st === 'chipOn' ? 0.7 : 1, hi: st === 'buy' || st === 'claim' || st === 'berry'}); return P[b[2]]; }
  // press bounce (Uma 1 Motion): 0.94 on press, 1.04, then 1, over 160 ms
  const PR = {}, doPress = (id, now) => { PR[id] = now; B.sound && B.sound.tick && B.sound.tick(); };
  const pScale = (id, now) => { const q = now - (PR[id] == null ? -1e9 : PR[id]); if (q < 0 || q > 160) return 1;
    return q < 50 ? 1 - 0.06 * q / 50 : q < 110 ? 0.94 + 0.1 * (q - 50) / 60 : 1.04 - 0.04 * (q - 110) / 50; };
  // juice(id, cx, cy, now, fn, w, h): fn drawn squashed about cx, cy (as the pick screen), then a butter ring pops out over 400 ms
  function juice(id, cx, cy, now, fn, w, h) { scl(cx, cy, pScale(id, now), fn); const q = (now - (PR[id] == null ? -1e9 : PR[id])) / 400; if (q >= 1 || q < 0) return;
    const e = 1 - (1 - q) * (1 - q), gw = (w || 18) / 2 + 1 + 4 * e, gh = (h || w || 18) / 2 + 1 + 4 * e;
    alpha((1 - q) * 0.9, () => u2().round(cx - gw, cy - gh, 2 * gw, 2 * gh, Math.min(gw, gh), null, [P0.butter, 0.9])); }
  // red count badge: pops in 0 -> 1.2 -> 1
  const BT = {};
  function badge(key, cx, cy, n, now) { if (!(n > 0)) { delete BT[key]; return; } if (!BT[key]) BT[key] = now; const q = now - BT[key], s = q < 120 ? 1.2 * q / 120 : q < 200 ? 1.2 - 0.2 * (q - 120) / 80 : 1;
    if (s <= 0) return; scl(cx, cy, s, () => { disc(cx, cy, 3.4, P0.red, {sh: 0.6, line: DAY.cream, lw: 0.6}); t(n > 9 ? '9+' : n, cx, cy, n > 9 ? 3.4 : 4.4, '#fffaf0'); }); }
  const starNum = (n, X, Y, sz) => t(n, X, Y, sz, DAY.ink, 'center', {weight: 900, out: DAY.cream});   // dark brown on the butter star, cream outline, day and night
  const T = (grp, id) => { const x = B.TEXT && B.TEXT.farm && B.TEXT.farm[grp]; return (x && x[id]) || ''; };
  const f = (n, d, ...a) => { const g = B.farm && B.farm[n]; if (typeof g !== 'function') return d; try { const r = g.apply(B.farm, a); return r == null ? d : r; } catch (e) { return d; } };
  const fmt = n => { if (!isFinite(n)) return '-'; return String(f('fmt', String(Math.floor(n || 0)), n)); };
  const f2 = (g, d, ...a) => { if (typeof g !== 'function') return d; try { return g(...a); } catch (e) { return d; } };
  const fmtR = n => !(n > 0) ? '0' : n < 10 ? (Math.round(n * 10) / 10).toFixed(1).replace(/\.0$/, '') : fmt(n);   // wool/s: one decimal below 10
  const nFlock = () => typeof B.flock === 'function' ? B.flock() : [];
  // icon names (docs/cozy-ui.md 6)
  const HID = {lamb: 'lamb', dog: 'dog', shearer: 'shearer', wheel: 'wheel', mill: 'mill', barn: 'woolBarn', loom: 'cloudLoom', starloom: 'starLoom', tap: 'tapUp'};
  const SID = id => 'season' + String(id || 'spring').charAt(0).toUpperCase() + String(id || 'spring').slice(1);
  const KID = {spring: 'flowerCrown', summer: 'sunHat', autumn: 'acornCap', winter: 'bobbleHat'};
  const QID = id => { const k = String(id || '').split(':')[0]; return {own: 'questBuy', milestone: 'questBuy', upgrades: 'questBuy', taps: 'questTap', combo: 'questTap', crits: 'questTap',
    gold: 'questCatch', flies: 'questCatch', earn: 'questEarn', rate: 'questEarn', sack: 'woolSack', basket: 'basket'}[k] || 'questTap'; };
  const FID = {golden: 'goldSheep', upgrades: 'shears', basket: 'basket', festival: 'rosette'};
  // ---- layout (logical px) ----
  const HUD = {back: {x: 2, y: 3, w: 19, h: 19, cx: 11.3, cy: 12.7, r: 8.7}, wool: {x: 23.3, y: 4, w: 82.7, h: 18.7}, level: {x: 109, y: 3.5, w: 19.5, h: 19.5, cx: 118.7, cy: 13.3, r: 8.8},
    quest: [0, 1, 2].map(i => ({cx: 11.3 + i * 19.3, cy: 33.3, r: 8, x: 2.8 + i * 19.3, y: 24.8, w: 17, h: 17})), season: {cx: 69.3, cy: 33.3, r: 8, x: 60.8, y: 24.8, w: 17, h: 17},
    combo: {x: 86.5, y: 27.3, w: 39, h: 12.7}, yarn: {x: 33.3, y: 13.3}};
  const TABS = ['helpers', 'upgrades', 'prizes', 'badges'], TICO = {helpers: 'tabHelpers', upgrades: 'tabUpgrades', prizes: 'tabPrizes', badges: 'tabBadges'};
  const G0 = {x: 4, y: 130.7, w: 122, h: 17.3}, PN = {x: 2.7, y: 151.3, w: 124.7, h: 91.3}, TB = {y: 244.7};
  const Z = op => ({field: {y0: 43, y1: op ? 130 : 223}, goal: Object.assign({}, G0, {y: op ? G0.y : 225.3}), panel: PN,
    tabs: TABS.map((id, i) => ({id, x: i * 32.5, y: TB.y, w: 32.5, h: B.H - TB.y}))});
  const AL = (v21() && FA().L) || {}, SPOT = (AL.field && AL.field.spots) || null;
  const inR = (p, r, pad) => { pad = pad || 0; return p.x >= r.x - pad && p.x < r.x + r.w + pad && p.y >= r.y - pad && p.y < r.y + r.h + pad; };
  const hit = (p, r) => { const py = Math.max(0, (17 - r.h) / 2), px = Math.max(0, (17 - r.w) / 2); return p.x >= r.x - px && p.x < r.x + r.w + px && p.y >= r.y - py && p.y < r.y + r.h + py; };   // >= 51 phone px
  // ---- state ----
  let t0 = 0, open = true, tab = 'helpers', scr = {}, maxS = {}, drag = null, pops = [], tufts = [], flies = [], sq = {}, ring0 = null, bursts = [], toasts = [];
  let shown = 0, bump = 0, poof = {}, roll = null, modal = null, queue = [], taps = 0, goalT = 0, lastPart = '', PA = null, lastTap = 0, runT = 0, AT = {};
  const seen = id => { const s = fs(); if (!s) return; if ((s.tours || []).indexOf(id) < 0) { s.tours = (s.tours || []).concat(id); B.save.set({farm: s}); } };
  function pop(x, y, s, o) { o = o || {}; const now = Date.now();
    if (o.n != null) { const q = pops.find(p => p.v != null && !p.crit === !o.crit && now - p.t0 < 250 && Math.abs(p.x - x) < 20 && Math.abs(p.y - y) < 20);   // taps within 250 ms: one rising number
      if (q) { q.v += o.n; q.s = '+' + fmt(q.v); q.t0 = now; q.t = Math.max(q.t, now - 120); return; } }
    const near = pops.filter(p => now - p.t < 300 && Math.abs(p.x - x) < 20).length;   // the rest step up and aside
    pops.push({x: x + (near ? (near % 2 ? 7 : -7) : 0), y: y - 5 * Math.min(2, near), s, t: now, t0: now, v: o.n, crit: !!o.crit, k: o.k || 2, col: o.col, dx: Math.random() * 6 - 3});
    const M = (F21.pops && F21.pops.max) || 8; while (pops.length > M) pops.shift(); }
  function burst(kind, o) { bursts.push(Object.assign({kind, t: Date.now(), x: 65, y: 80}, o || {})); if (bursts.length > 3) bursts.shift(); }
  function toast(s) { if (s) toasts = [{s, t: Date.now()}]; }
  function flyFrom(x, y, n) { const now = Date.now(); n = n || 1; for (let i = 0; i < n; i++) flies.push({x: x + (n > 1 ? Math.random() * 16 - 8 : 0), y: y + (n > 1 ? Math.random() * 6 - 3 : 0), t: now + i * (n > 1 ? 60 : 0), d: n > 1 ? 750 : 450}); }
  function setTab(id, force) { if (!force && id === tab && open) { open = false; return; } tab = id; open = true; seen('tab:' + id); }
  const FK = U.FK = {pal, stk, disc, bar, ring, t, ic, hasIc, alpha, scl, pill, pScale, juice, starNum, badge, T, f, fmt, fmtR, inR, hit, HID, SID, KID, QID, FID, mode: 1, seen, pop, burst, toast, flyFrom,
    P: () => P0, modal: m => { modal = m ? Object.assign({t: Date.now()}, m) : null; }, press: doPress,
    at: (k, x, y) => { AT[k] = {x, y}; }, tours: () => (fs() && fs().tours) || [], tab: () => tab, go: id => setTab(id, true), scrollTo: (id, y) => { scr[id] = Math.max(0, y); },
    card: (now, t1, X, Y, W, H, x) => cardFrame(now, t1, X, Y, W, H, x), veil: (x, k) => veil(x, k)};
  U.farmTabs = U.farmTabs || {};
  // the flock: BB.farm.flockAt(now) on the art's field spots, or fallback spots
  const SPOTS = [[24, 62], [52, 58], [82, 64], [108, 60], [38, 82], [66, 86], [96, 84], [20, 104], [52, 108], [84, 106], [112, 104], [66, 124]];
  function flock(now) { const l = f('flockAt', [], now);
    if (l && l.length && SPOT) { const A = FA(), nt = part(now) === 'night';
      return l.slice(0, SPOT.length).map((o, i) => Object.assign({}, o, {x: SPOT[i][0] + (o.lamb ? f2(A.aLambDx, 0, now, i) : f2(A.aSheepDx, 0, now, i)), y: open ? SPOT[i][1] : Math.round(92 + (SPOT[i][1] - 90) * 3.4), i,
        frame: o.lamb ? f2(A.aLamb, 0, now, i) : f2(A.aSheep, 0, now, i), flip: o.lamb ? !!f2(A.aLambFlip, false, now, i) : i % 3 === 1, walk: o.lamb ? 1 : 0, nap: nt && !!o.nap})); }
    if (l && l.length) return l;
    const s = fs() || {}, caps = nFlock(), n = Math.max(6, Math.min(12, 6 + ((s.own && s.own.lamb) || 0) + caps.length));
    return SPOTS.slice(0, n).map((q, i) => ({x: q[0] + Math.round(3 * Math.sin(now / 9000 + i)), y: q[1] + (open ? 0 : 40), r: 10, cap: (caps[i] || {}).cap || null, nap: part(now) === 'night' && i % 3 === 1})); }
  // ---- the pixel scene (Mira's art, else a plain bright fallback) ----
  const SC = {day: {sky: '#6ec3f2', skyLo: '#a8ddf5', hillFar: '#7cc46a', hill: '#5db050', grass: '#7ed957', grassSh: '#4e9e3f', wall: '#d8463a', roof: '#7a3b4e', door: '#5a2a24', sun: '#ffd45a', cloud: '#f4f1e6'},
    dawn: {sky: '#f2a8b8', skyLo: '#f8d0b0'}, dusk: {sky: '#f08a50', skyLo: '#f8c070', sun: '#ff9a40'},
    night: {sky: '#1a2250', skyLo: '#26306a', hillFar: '#24464a', hill: '#1f3e40', grass: '#2d5a48', grassSh: '#21463a', wall: '#8a3a40', roof: '#3e2a48', door: '#e8c070', sun: '#e8d9a8', cloud: '#3a4478'}};
  const SEAS = {spring: {grass: '#8ee070'}, summer: {grass: '#6cc848'}, autumn: {grass: '#c8b048', hill: '#b89040'}, winter: {grass: '#dce8ee', hill: '#c4d4dc', hillFar: '#d0dce4'}};
  function sheepPx(x, cx, cy, s, w, sh, fc) { x.fillStyle = sh; x.fillRect(cx - 5 * s, cy - 3 * s, 10 * s, 4 * s); x.fillStyle = w; x.fillRect(cx - 4 * s, cy - 5 * s, 8 * s, 6 * s);
    x.fillStyle = fc; x.fillRect(cx + 3 * s, cy - 4 * s, 3 * s, 3 * s); x.fillRect(cx - 3 * s, cy + s, s, 2 * s); x.fillRect(cx + 2 * s, cy + s, s, 2 * s); }
  function scene(x, now, z, fl) {
    const pt = part(now), se = (f('season', {id: 'spring'}, now) || {}).id, fd = FA().draw;
    if (v21() && typeof fd === 'function') { try { const s = fs(), g = f('golden', null, now), gd = B.save.get().gold || 0;
      const tier = (f('combo', {tier: 0}, now) || {}).tier || 0;   // Kai: hit drives the squash and cap wobble, poof the crit cloud, tier the ring colour
      const field = fl.map((o, i) => Object.assign({}, o, {hit: sq[i] != null ? now - sq[i] : null, poof: poof[i] != null ? now - poof[i] : null, tier,
        ring: ring0 && ring0.i === i ? Math.max(0, 1 - (now - ring0.t) / 320) : 0, gold: i < gd ? 1 : 0, now}));
      const q = g ? evPos(g, z) : null;
      fd(x, {now, own: s.own, flock: [], gold: gd, scarves: f('scarves', 0), shut: false, part: pt, season: se, field,
        golden: q && g.kind !== 'star' ? {x: q.x, y: q.y + 6, frame: Math.floor(now / 150) % 4} : null, star: q && g.kind === 'star' ? {x: q.x, y: q.y, t: g.k} : null, smalls: []});
      const sm = FA().small; if (typeof sm === 'function') f('smalls', [], now).forEach((o, i) => sm(x, o.kind, o.x, o.y, now, i));
      x.globalAlpha = 1; return true; } catch (e) {} }
    const S = Object.assign({}, SC.day, pt === 'night' ? {} : SEAS[se] || {}, SC[pt] || {});
    x.globalAlpha = 1; x.fillStyle = S.sky; x.fillRect(0, 0, B.W, 50); x.fillStyle = S.skyLo; x.fillRect(0, 50, B.W, 32);
    x.fillStyle = S.sun; x.beginPath(); x.arc(108, pt === 'dusk' ? 70 : 52, 6, 0, 7); x.fill();
    if (pt === 'night') { x.fillStyle = '#e8d9a8'; [[14, 46], [40, 50], [70, 47], [92, 56], [120, 66], [30, 60]].forEach(s => x.fillRect(s[0], s[1], 1, 1)); }
    x.fillStyle = S.cloud; [[24, 48], [70 + 10 * Math.sin(now / 20000), 54]].forEach(c => { x.beginPath(); x.ellipse(c[0], c[1], 9, 3, 0, 0, 7); x.fill(); });
    x.fillStyle = S.hillFar; x.beginPath(); x.ellipse(30, 82, 50, 12, 0, Math.PI, 0); x.fill(); x.fillStyle = S.hill; x.beginPath(); x.ellipse(100, 84, 54, 14, 0, Math.PI, 0); x.fill();
    x.fillStyle = S.grass; x.fillRect(0, 80, B.W, B.H - 80); x.fillStyle = S.grassSh; for (let i = 0; i < 14; i++) x.fillRect((i * 37) % 128, 90 + (i * 23) % 130, 2, 1);
    x.fillStyle = S.roof; x.beginPath(); x.moveTo(1, 70); x.lineTo(13, 60); x.lineTo(25, 70); x.fill(); x.fillStyle = S.wall; x.fillRect(3, 70, 20, 14); x.fillStyle = S.door; x.fillRect(10, 75, 6, 9);
    return false;
  }
  function sheep(x, s, i, now) {
    const q = sq[i] != null ? now - sq[i] : 1e9, sx = q < 60 ? 1.15 : q < 120 ? 0.95 : 1, sy = q < 60 ? 0.82 : q < 120 ? 1.05 : 1, n = part(now) === 'night';
    x.save(); x.translate(Math.round(s.x), Math.round(s.y)); x.scale(sx, sy); sheepPx(x, 0, -4, 1.3, n ? '#d8d2c4' : '#f7f0e2', n ? '#a8a2a0' : '#c9bda8', n ? '#2a2430' : '#4a3a36');
    if (s.cap) { x.fillStyle = s.cap === 'gold' ? '#ffc23a' : '#6a4fb0'; x.fillRect(3, -13, 5, 2); x.fillRect(7, -12, 2, 2); } x.restore();
    if (s.nap) t('z', s.x + 6, s.y - 16 - 2 * Math.sin(now / 900 + i), 4.5, P0.pop, 'center', {out: P0.popOut, a: 0.8}); }
  // ---- event lane: golden sheep (day) / shooting star (night); butterflies / fireflies ----
  function evPos(g, z) { const k = g.k == null ? 0 : g.k; return g.kind === 'star' ? {x: 130 - k * 140, y: 50 + k * 18} : {x: -10 + k * 150, y: z.field.y0 + 22 + 3 * Math.sin(k * 24)}; }
  function drawEvents(x, now, z, art) {
    const g = f('golden', null, now);
    if (g) { const q = evPos(g, z);
      if (!art && g.kind === 'star') { x.fillStyle = '#ffe08a'; x.fillRect(q.x - 1, q.y - 1, 3, 3); x.globalAlpha = 0.5; x.fillRect(q.x + 2, q.y - 2, 10, 1); x.globalAlpha = 1; }
      else if (!art) sheepPx(x, q.x, q.y + 3, 1.2, '#ffc23a', '#d9921c', '#5a3a20'); }
    if (art) return;
    f('smalls', [], now).forEach(s => {
      if (s.kind === 'firefly') { x.fillStyle = '#d8f070'; x.globalAlpha = 0.6 + 0.4 * Math.sin(now / 300 + s.y); x.fillRect(s.x - 1, s.y - 1, 2, 2); x.globalAlpha = 1; }
      else { const w = Math.sin(now / 120 + s.x) > 0 ? 3 : 2; x.fillStyle = '#f08ab0'; x.fillRect(s.x - w, s.y - 2, w, 3); x.fillRect(s.x + 1, s.y - 2, w, 3); x.fillStyle = '#3b2a20'; x.fillRect(s.x, s.y - 2, 1, 4); } });
  }
  // the golden sheep's dashed butter ring, emptying as its run ends (ui2)
  function goldRing(now, z) { const g = f('golden', null, now); if (!g) return; const q = evPos(g, z), c = u2().ctx, k = 1 - cl(g.k);
    c.save(); c.lineCap = 'round'; c.setLineDash([1.4, 1.6]); c.lineWidth = 1; c.strokeStyle = P0.butterSh; c.beginPath(); c.arc(q.x, q.y + (g.kind === 'star' ? 0 : 3), 8, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); c.stroke(); c.restore(); }
  function tapEvents(p, now, z) {
    const g = f('golden', null, now);
    if (g) { const q = evPos(g, z); if (Math.hypot(p.x - q.x, p.y - q.y) < 13) { const r = f('catchGolden', null, now);
      if (r) { burst(r.kind, {x: q.x, y: q.y}); const G = F21.gold || {};
        if (r.n) { pop(q.x, q.y - 8, '+' + fmt(r.n), {k: 3, col: P0.butter}); flyFrom(q.x, q.y, 6); } else pop(q.x, q.y - 8, 'x' + (r.kind === 'rush' ? G.rushMul : G.frenzyMul), {k: 3, col: P0.butter});
        const tx = (B.TEXT && B.TEXT.farm && B.TEXT.farm[g.kind === 'star' ? 'night' : 'day']) || []; toast(tx[g.kind === 'star' ? 1 : 0]); }
      return true; } }
    const sm = f('smalls', [], now), i = sm.findIndex(s => Math.hypot(p.x - s.x, p.y - s.y) < 9);
    if (i >= 0) { const s = sm[i], n = f('catchSmall', 0, i, now); if (n) { pop(s.x, s.y - 6, '+' + fmt(n), {k: 1.5}); flyFrom(s.x, s.y, 1); } return true; }
    return false;
  }
  // ---- HUD (ui2) ----
  function hud(now) {
    const P = P0, H = HUD, b = H.back; juice('back', b.cx, b.cy, now, () => { disc(b.cx, b.cy, b.r, P.night, {line: P.line}); ic('moonBack', b.cx, b.cy, 11); }, 2 * b.r);
    const w = H.wool, s = 1 + 0.08 * Math.max(0, 1 - (now - bump) / 120), cy = w.y + w.h / 2;
    juice('wool', w.x + w.w / 2, cy, now, () => { stk(w.x, w.y, w.w, w.h, w.h / 2, P.cream, {hi: true}); scl(H.yarn.x, H.yarn.y, s, () => ic('yarn', H.yarn.x, H.yarn.y, 11.3));
      t(fmt(shown), w.x + 19.4, cy - 2.2, 9.5, P.ink, 'left', {weight: 900}); t('+' + fmtR(f('rate', 0)) + '/s', w.x + 19.4, cy + 5, 5, P.rate, 'left'); }, w.w, w.h);
    const L = H.level, lv = f('level', 1), xp = f('xp', {xp: 0, at: 0, next: null}), xk = xp.next ? (xp.xp - xp.at) / Math.max(1, xp.next - xp.at) : 1;
    juice('level', L.cx, L.cy, now, () => { disc(L.cx, L.cy, L.r, P.cream); ring(L.cx, L.cy, L.r - 1.3, xk, P.leaf, 1.2); ic('levelStar', L.cx, L.cy, 12); starNum(lv, L.cx, L.cy + 0.5, 5); }, 2 * L.r);
    const qs = f('quests', []);
    H.quest.forEach((r, i) => { const q = qs[i]; if (!q) return; const dn = !!q.done, by = dn ? -Math.abs(Math.sin(now / 260 + i)) * 1.2 : 0;
      juice('q' + i, r.cx, r.cy, now, () => { disc(r.cx, r.cy + by, r.r, dn ? P.butter : P.cream, {sh: 1}); ring(r.cx, r.cy + by, r.r - 1.2, dn ? 1 : (q.n || 0) / Math.max(1, q.goal || 1), dn ? P.butterSh : P.leaf, 1.2);
        ic(QID(q.id), r.cx, r.cy + by, 9.5, dn ? 'on' : 'off'); }, 2 * r.r); AT['quest:' + i] = {x: r.cx, y: r.cy}; });
    const se = H.season, sn = f('season', {id: 'spring'}, now), fe = f('festival', null, now);
    juice('season', se.cx, se.cy, now, () => { disc(se.cx, se.cy, se.r, P.cream, {sh: 1}); ic(SID(sn.id), se.cx, se.cy, 10); }, 2 * se.r); badge('season', se.cx + 6, se.cy - 6, fe && fe.done && !fe.claimed ? 1 : 0, now);
    // combo meter: slides in with the first tap of a run, slides out 1.5 s after the last
    const c = f('combo', {n: 0, mul: 1, tier: 0}, now), q = now - lastTap;
    if (lastTap && q < 1750 && (c.n || 0) > 0) { const kin = cl((now - runT) / 160), kout = q > 1500 ? 1 - (q - 1500) / 250 : 1, k = Math.min(kin, kout), e = 1 - (1 - k) * (1 - k), cb = H.combo, dx = (1 - e) * 44;
      alpha(k, () => { stk(cb.x + dx, cb.y, cb.w, cb.h, cb.h / 2, P.cream, {sh: 1}); bar(cb.x + dx + 4, cb.y + cb.h / 2 - 2, 17, 4, (c.n || 0) / ((F21.combo && F21.combo.max) || 50), P.berry);
        t('x' + (Math.round((c.mul || 1) * 10) / 10).toFixed(1), cb.x + dx + 23, cb.y + cb.h / 2, 5.8, P.berry, 'left', {weight: 900}); }); }
    const bo = f('boosts', {rush: 0, frenzy: 0}, now), G = F21.gold || {};
    if (bo.rush > 0 || bo.frenzy > 0) { const k = bo.rush > 0 ? bo.rush / ((G.rushS || 30) * 1000) : bo.frenzy / ((G.frenzyS || 10) * 1000);
      disc(11, 52, 7, P.cream, {sh: 1}); ring(11, 52, 6, k, P.butterSh, 1.2); ic(bo.rush > 0 ? 'rate' : 'questTap', 11, 52, 8); }
  }
  // ---- goal bar: the next Sleep Mode prize (gift, bar, price); wiggles once affordable ----
  function goalBar(now, z) {
    const r = z.goal, g = f('goal', null), P = P0; if (!g) return;
    const can = (g.share || 0) >= 1, wg = can ? Math.sin(now / 90) * 0.12 * (Math.sin(now / 700) > 0.3 ? 1 : 0) : 0, cy = r.y + r.h / 2;
    stk(r.x, r.y, r.w, r.h, r.h / 2, P.cream, {hi: true}); const c = u2().ctx;
    juice('goal', r.x + 9.3, cy, now, () => { disc(r.x + 9.3, cy, 6.3, P.rose, {sh: 0}); c.save(); c.translate(r.x + 9.3, cy); c.rotate(wg); ic('gift', 0, 0, 9); c.restore(); }, 13);
    bar(r.x + 18.7, cy - 2.7, 65, 5.3, g.share, P.leaf); if (can) alpha(0.35 + 0.3 * Math.sin(now / 300), () => u2().round(r.x + 20, cy - 2, 62, 1.6, 0.8, '#fffaf0'));
    ic('yarn', r.x + 92.7, cy, 6.7); t(fmt(g.cost), r.x + 97.5, cy, 6, P.ink, 'left', {weight: 900}); AT.goal = {x: r.x + 9.3, y: cy};
  }
  function badges() { const o = {}; TABS.forEach(id => { const tb = U.farmTabs[id]; o[id] = tb && tb.badge ? (tb.badge() || 0) : f('canAny', false, id) ? 1 : 0; }); return o; }
  function tabBar(now, z, bd) {
    const u = u2(), P = P0; u.round(-2, TB.y, B.W + 4, B.H - TB.y + 2, 0, P.wood); u.round(0, TB.y, B.W, 0.8, 0, P.line);
    z.tabs.forEach(r => { const on = open && tab === r.id, cx = r.x + r.w / 2, cy = r.y + 11;
      juice('tab:' + r.id, cx, cy, now, () => { if (on) stk(cx - 14.7, r.y - 2.5, 29.4, 19.5, 6.7, P.cream, {sh: 0, line: null});
        alpha(on ? 1 : 0.8, () => ic(TICO[r.id], cx, cy - (on ? 1 : 0), on ? 12 : 10.5, on ? 'on' : 'off')); }, 26, 18);
      badge('tab:' + r.id, cx + 9.5, r.y + 4.5, on ? 0 : bd[r.id], now); AT['tab:' + r.id] = {x: cx, y: cy}; });
  }
  // ---- panel (open on arrival); a tab module draws a fixed head and a scrolled body, all on ui2 ----
  function panel(now, z) {
    const r = z.panel, tb = U.farmTabs[tab], P = P0, c = u2().ctx; stk(r.x, r.y, r.w, r.h, 7.3, P.cream); if (!tb) { PA = null; return; }
    const hh = tb.head ? tb.head(now, r, P) || 0 : 0, a = {x: r.x + 2.6, y: r.y + hh + 2.6, w: r.w - 5.2, h: r.h - hh - 4.6};
    c.save(); c.beginPath(); c.rect(a.x - 1, a.y, a.w + 2, a.h); c.clip();
    const s = scr[tab] || 0; let ch = 0; try { ch = tb.draw(now, {x: a.x, y: a.y - s, w: a.w, h: a.h, top: a.y}, P) || 0; } finally { c.restore(); }
    maxS[tab] = Math.max(0, ch - a.h); if (s > maxS[tab]) scr[tab] = maxS[tab]; PA = a;
    if (maxS[tab] > 0) { const k = a.h / ch, sy = a.y + (a.h - a.h * k) * (s / maxS[tab]); u2().round(r.x + r.w - 1.9, sy, 1.2, a.h * k, 0.6, P.track); }
  }
  // ---- pops, tufts, flying wool, bursts and stamps, toasts (ui2; the bursts' confetti stays in the pixel scene) ----
  function puff(cx, cy, r, a) { alpha(a, () => { const u = u2(); u.circle(cx - r * 0.5, cy + r * 0.15, r * 0.7, P0.wool); u.circle(cx + r * 0.5, cy + r * 0.15, r * 0.7, P0.wool);
    u.circle(cx, cy - r * 0.25, r * 0.8, P0.wool, [P0.line, 0.45]); }); }
  function fx(x, now) {
    const P = P0, PM = (F21.pops && F21.pops.ms) || 800;
    bursts = bursts.filter(b => now - b.t < 1000);
    const BK = {crit: 'crit', sack: 'tuft', basket: 'tuft', bag: 'gold', rush: 'gold', frenzy: 'gold', golden: 'gold', star: 'star', season: 'star'};
    bursts.forEach(b => { const k = (now - b.t) / 1000, fn = FA().burst; if (v21() && typeof fn === 'function') { try { fn(x, b.x, b.y, k, BK[b.kind] || 'rosette'); x.globalAlpha = 1; } catch (e) {} }
      else { x.globalAlpha = 1 - k; x.strokeStyle = '#ffc23a'; x.lineWidth = 2; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r0 = 4 + 12 * k, r1 = r0 + 5;
        x.beginPath(); x.moveTo(b.x + r0 * Math.cos(a), b.y + r0 * Math.sin(a)); x.lineTo(b.x + r1 * Math.cos(a), b.y + r1 * Math.sin(a)); x.stroke(); } x.globalAlpha = 1; }
      const a = k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1, s = k < 0.15 ? 1.25 * k / 0.15 : k < 0.25 ? 1.25 - 0.25 * (k - 0.15) / 0.1 : 1;
      if (s > 0 && b.stamp) alpha(a, () => scl(b.x, b.y, s, () => { disc(b.x, b.y, 10, P.cream, {sh: 1.3}); ic(b.stamp, b.x, b.y, 14); }));
      if (s > 0 && b.s) alpha(a, () => scl(b.x, b.y + 13, s, () => { const w = u2().textW(b.s, {size: 6, weight: 900}) + 6; pill(b.x - w / 2, b.y + 9, w, 8.5, b.s === 'x2' ? 'berry' : 'claim'); t(b.s, b.x, b.y + 13.2, 6, b.s === 'x2' ? P.btnInk : P.ink, 'center', {weight: 900}); })); });
    tufts = tufts.filter(q => now - q.t < 650);
    tufts.forEach(q => { const k = (now - q.t) / 650, tx = q.x + q.vx * k * 13, ty = q.y + q.vy * k * 13 + 9 * k * k; puff(tx, ty, 1.7 * (1 - 0.4 * k), 1 - k * k); });
    pops = pops.filter(p => now - p.t < PM);
    pops.forEach(p => { const k = (now - p.t) / PM, e = 1 - (1 - k) * (1 - k), a = k > 0.62 ? 1 - (k - 0.62) / 0.38 : 1, s = k < 0.12 ? 0.6 + 0.6 * k / 0.12 : k < 0.2 ? 1.2 - 0.2 * (k - 0.12) / 0.08 : 1;
      const sz = p.k >= 3 ? 9.3 : p.k >= 2 ? 6.7 : 5.3, X = p.x + p.dx * e, Y = p.y - 14 * e - 4;
      scl(X, Y, s, () => t(p.s, X, Y, sz, p.col || P.pop, 'center', {out: P.popOut, a, weight: 900})); });
    flies = flies.filter(q => now - q.t < q.d);
    const TX = HUD.yarn.x, TY = HUD.yarn.y;
    flies.forEach(q => { if (now < q.t) return; const k = (now - q.t) / q.d, e = k * k * (3 - 2 * k);
      puff(q.x + (TX - q.x) * e, q.y + (TY - q.y) * e - 16 * Math.sin(Math.PI * e), 2 - 0.6 * e, 1); if (k > 0.9 && !q.hit) { q.hit = 1; bump = now; } });
    toasts = toasts.filter(o => now - o.t < 2400);
    toasts.forEach(o => { const k = (now - o.t) / 2400, a = Math.min(1, k * 6, (1 - k) * 4), w = Math.min(124, u2().textW(o.s, {size: 5.3}) + 10);
      alpha(a, () => { stk(65 - w / 2, 45, w, 10, 5, P.cream, {sh: 1}); t(o.s, 65, 50, 5.3, P.ink); }); });
  }
  // ---- tours: a sheep in the flock, then the first buy pill, then a quest ring, then the gift once affordable; one per new tab badge ----
  function pulse(cx, cy, r, now) { const k = 0.5 + 0.5 * Math.sin(now / 380); alpha(0.45 + 0.5 * k, () => u2().circle(cx, cy, r + 1.5 * k, null, [P0.butter, 1.3])); }
  function tours(now, z, fl, bd) {
    if (modal) return; const tr = FK.tours();
    if (tr.indexOf('t:flock') < 0) { const s = fl[Math.min(5, fl.length - 1)]; if (s) pulse(s.x, s.y - 5, 11, now); return; }
    if (tr.indexOf('t:buy') < 0) { const tb = U.farmTabs.helpers, b = tb && tb.tourAt && open && tab === 'helpers' ? tb.tourAt() : null; if (b) { pulse(b.x, b.y, 10, now); return; } }
    else if (tr.indexOf('t:quest') < 0 && f('quests', []).length) { const q = HUD.quest[0]; pulse(q.cx, q.cy, 9.5, now); if (!goalT) goalT = now; if (now - goalT > 8000) { seen('t:quest'); goalT = 0; } return; }
    else if (tr.indexOf('t:goal') < 0) { const g = f('goal', null); if (g && g.share >= 1) { pulse(z.goal.x + 9.3, z.goal.y + z.goal.h / 2, 8, now); return; } }
    z.tabs.forEach(r => { if (bd[r.id] > 0 && !(open && tab === r.id) && tr.indexOf('tab:' + r.id) < 0) pulse(r.x + r.w / 2, r.y + 11, 10, now); });
  }
  // ---- cards over the farm: morning sack, basket, income, level, season, quest, dream flock (tabs open their own through FK.modal) ----
  const hm = s => { s = Math.max(0, Math.floor(s / 60)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  function veil(x, k) { x.globalAlpha = 0.45 * k; x.fillStyle = P0.veil; x.fillRect(0, 0, B.W, B.H); x.globalAlpha = 1; u2().shade(P0.veil, 0.45 * k); }
  function cardFrame(now, t1, X, Y, W, H, x) { const k = cl((now - t1) / 220), s = 0.85 + 0.15 * (1 - (1 - k) * (1 - k)) + (k > 0.6 && k < 1 ? 0.03 * Math.sin((k - 0.6) / 0.4 * Math.PI) : 0);
    veil(x, k); const c = u2().ctx; c.save(); c.translate(X + W / 2, Y + H / 2); c.scale(s, s); c.translate(-X - W / 2, -Y - H / 2); stk(X, Y, W, H, 7.3, P0.cream, {hi: true, sh: 1.6}); return () => c.restore(); }
  const CARD = {x: 14, y: 62, w: 102, h: 124}, CBTN = {x: 28, y: 160, w: 74, h: 20};
  function cta(st, icon, label, now, id) { const s = pScale(id || 'cta', now), cx = CBTN.x + CBTN.w / 2, cy = CBTN.y + CBTN.h / 2; AT.cta = {x: cx, y: cy};
    juice(id || 'cta', cx, cy, now, () => { const tc = pill(CBTN.x, CBTN.y, CBTN.w, CBTN.h, st, s); if (icon) ic(icon, label ? cx - 6 : cx, cy, 10); if (label) t(label, cx + 6, cy, 8, tc, 'center', {weight: 900}); }); }
  function sackCard(o) { return {kind: 'sack', draw(x, now) { const P = P0, c = CARD, q = cl((now - this.t - 200) / 800), b = Math.abs(Math.sin(now / 300)) * 2, end = cardFrame(now, this.t, c.x, c.y, c.w, c.h, x);
      disc(c.x + 14, c.y + 13, 7.5, P.night, {sh: 0.8}); ic('moonBack', c.x + 14, c.y + 13, 9); t(hm(o.away || 0), c.x + 25, c.y + 13, 6.5, P.ink, 'left', {weight: 900});
      if (o.rested) { pill(c.x + c.w - 26, c.y + 7.5, 21, 11, 'buy'); ic('moonBack', c.x + c.w - 20, c.y + 13, 7); t('x' + ((F21.offline && F21.offline.rested) || 2), c.x + c.w - 10.5, c.y + 13, 5.5, P.btnInk, 'center', {weight: 900}); }
      ic('woolSack', 65, 100 - b, 34); t(fmt(o.gain * q * (2 - q)), 65, 132, 11.3, P.ink, 'center', {weight: 900}); cta('buy', 'yarn', '+', now); end(); },
    tap(p, now) { doPress('cta', now); f('collect', 0); roll = {t: now, w0: shown, ms: F21.rollMs || 1500}; flyFrom(65, 100, 12); burst('sack', {x: 65, y: 100}); return 'close'; }}; }
  function basketCard(o) { return {kind: 'basket', draw(x, now) { const P = P0, c = CARD, st = o.step || 0, b = Math.abs(Math.sin(now / 300)) * 2, end = cardFrame(now, this.t, c.x, c.y, c.w, c.h, x);
      for (let i = 0; i < 7; i++) { const cx = c.x + 18 + i * 11, ly = i === st ? -1.5 : 0; disc(cx, c.y + 14 + ly, 4.3, i < st ? P.moon : i === st ? P.butter : P.creamSh, {sh: 0.6, lw: 0.6}); if (i < st) ic('tick', cx, c.y + 14, 5); }
      ic('basket', 65, 96 - b, 32);
      if (o.kind === 'gold') ic('goldSheep', 65, 128, 14); else t('+' + fmt(o.n || 0), 65, 128, 9, P.ink, 'center', {weight: 900});
      if (o.rested) { disc(c.x + c.w - 12, c.y + 32, 6, P.night, {sh: 0.6}); ic('moonBack', c.x + c.w - 12, c.y + 32, 7); } cta('claim', 'basket', '', now); end(); },
    tap(p, now) { doPress('cta', now); const r = f('openBasket', null, now); if (r && r.n) { flyFrom(65, 100, 8); roll = {t: now, w0: shown, ms: 900}; } burst('basket', {x: 65, y: 100}); return 'close'; }}; }
  function incomeCard() { const c = {x: 10, y: 34, w: 110, h: 154}; return {kind: 'rate', draw(x, now) { const P = P0, hs = f('helpers', []).filter(h => h.lvl > 0), tot = Math.max(1e-9, hs.reduce((a, h) => a + (h.rate || 0), 0)), s = fs() || {}, end = cardFrame(now, this.t, c.x, c.y, c.w, c.h, x);
      ic('yarn', c.x + 12, c.y + 11, 10); t('+' + fmtR(f('rate', 0)) + '/s', c.x + 21, c.y + 11, 7.5, P.rate, 'left', {weight: 900}); let y = c.y + 25;
      hs.slice(0, 8).forEach(h => { disc(c.x + 10, y, 5.3, P.creamSh, {sh: 0}); ic(HID[h.id] || h.id, c.x + 10, y, 7.5); bar(c.x + 19, y - 1.7, 42, 3.4, (h.rate || 0) / tot, P.leaf); t(fmtR(h.rate) + '/s', c.x + c.w - 5, y, 5, P.ink, 'right'); y += 12.5; });
      const fy = c.y + c.h - 26, ry = c.y + c.h - 11; AT.flock = {x: c.x + 30, y: fy};
      stk(c.x + 4, fy - 6, c.w - 8, 12, 6, P.card, {sh: 0.6}); ic('heart', c.x + 12, fy, 8); t('+' + Math.round(nFlock().length * (F21.flockK || 0.1) * 100) + '%', c.x + 20, fy, 5.8, P.rate, 'left', {weight: 900});
      for (let i = 0; i < Math.min(6, nFlock().length); i++) ic('sleepSheep', c.x + 52 + i * 9, fy, 7);
      ic('rosette', c.x + 12, ry, 8); t('+' + Math.round(((s.ros || 0) * ((F21.year && F21.year.rosK) || 0.1) + (s.ach || []).length * (F21.achK || 0.01)) * 100) + '%', c.x + 20, ry, 5.8, P.rate, 'left', {weight: 900}); end(); },
    tap(p) { if (p.y >= c.y + c.h - 32 && p.y < c.y + c.h - 20) { FK.modal(flockCard()); return; } return 'close'; }}; }
  function flockCard() { return {kind: 'flock', draw(x, now) { const P = P0, c = {x: 10, y: 50, w: 110, h: 104}, fl = nFlock(), sv = B.save.get(), end = cardFrame(now, this.t, c.x, c.y, c.w, c.h, x);
      for (let i = 0; i < 12; i++) { const X = c.x + 12 + (i % 6) * 17.2, Y = c.y + 16 + Math.floor(i / 6) * 19;
        disc(X, Y, 7, fl[i] ? P.card : P.creamSh, {sh: 0.6, lw: 0.6}); if (fl[i]) ic('sleepSheep', X, Y, 10, fl[i].cap); else alpha(0.3, () => ic('sleepSheep', X, Y, 10, 'off')); }
      ic('goldSheep', c.x + 12, c.y + 62, 9); for (let i = 0; i < 20; i++) u2().round(c.x + 22 + (i % 10) * 8, c.y + 58 + Math.floor(i / 10) * 5.5, 6, 4, 2, i < (sv.gold || 0) ? P.butter : P.track);
      ic('ribbon', c.x + 12, c.y + 86, 9); t('x' + f('scarves', Math.floor((sv.caps || 0) / 10)), c.x + 22, c.y + 86, 6.5, P.ink, 'left', {weight: 900}); end(); }, tap: () => 'close'}; }
  function levelCard() { const c = {x: 14, y: 50, w: 102, h: 100}; return {kind: 'level', draw(x, now) { const P = P0, lv = f('level', 1), xp = f('xp', {xp: 0, at: 0, next: null}), end = cardFrame(now, this.t, c.x, c.y, c.w, c.h, x);
      disc(65, c.y + 22, 14, P.butter, {sh: 1}); ic('levelStar', 65, c.y + 22, 20); starNum(lv, 65, c.y + 23, 9);
      bar(c.x + 10, c.y + 44, c.w - 20, 5.3, xp.next ? (xp.xp - xp.at) / Math.max(1, xp.next - xp.at) : 1, P.leaf);
      t(xp.next ? fmt(xp.xp - xp.at) + '/' + fmt(xp.next - xp.at) : 'Max', 65, c.y + 55, 5, P.inkSoft);
      const nx = lv + 1, H = (F21.helpers || []).filter(h => h.lvl === nx).map(h => HID[h.id] || h.id), Fe = Object.keys(F21.feat || {}).filter(k => F21.feat[k] === nx).map(k => FID[k] || k), L = H.concat(Fe);
      if (xp.next && L.length) { disc(c.x + 14, c.y + 78, 7, P.butter, {sh: 0.6}); starNum(nx, c.x + 14, c.y + 78.5, 6);
        L.slice(0, 4).forEach((n, i) => { disc(c.x + 34 + i * 18, c.y + 78, 7.5, P.card, {sh: 0.6, lw: 0.6}); ic(n, c.x + 34 + i * 18, c.y + 78, 10); }); }
      end(); }, tap: () => 'close'}; }
  function questCard(i) { const c = {x: 24, y: 56, w: 82, h: 70}; return {kind: 'quest', draw(x, now) { const P = P0, q = f('quests', [])[i] || {}, end = cardFrame(now, this.t, c.x, c.y, c.w, c.h, x);
      disc(65, c.y + 19, 12, P.card, {sh: 0.8}); ring(65, c.y + 19, 10.5, (q.n || 0) / Math.max(1, q.goal || 1), P.leaf, 1.6); ic(QID(q.id), 65, c.y + 19, 14);
      t(fmt(Math.min(q.n || 0, q.goal || 0)) + '/' + fmt(q.goal || 0), 65, c.y + 40, 7, P.ink, 'center', {weight: 900});
      pill(c.x + 18, c.y + 51, c.w - 36, 12, 'claim'); ic('yarn', c.x + 27, c.y + 57, 7); t(fmt(q.reward || 0), c.x + 33, c.y + 57, 6, P.ink, 'left', {weight: 900}); end(); }, tap: () => 'close'}; }
  const SEASONS = (F21.year && F21.year.seasons) || ['spring', 'summer', 'autumn', 'winter'];
  function seasonCard() { const c = {x: 10, y: 44, w: 110, h: 140}; return {kind: 'season', draw(x, now) { const P = P0, s = f('season', {id: 'spring', day: 1, daysLeft: 6}, now), sv = fs() || {}, end = cardFrame(now, this.t, c.x, c.y, c.w, c.h, x);
      const cx = 65, cy = c.y + 34; u2().circle(cx, cy, 18, null, [P.track, 1.6]);
      SEASONS.forEach((id, i) => { const a = -Math.PI / 2 + i * Math.PI / 2, X = cx + 18 * Math.cos(a), Y = cy + 18 * Math.sin(a), on = id === s.id;
        disc(X, Y, on ? 8 : 6.3, on ? P.butter : P.creamSh, {sh: 0.8}); alpha(on ? 1 : 0.55, () => ic(SID(id), X, Y, on ? 11 : 8.5)); });
      const D = (F21.year && F21.year.days) || 7; for (let i = 0; i < D; i++) u2().circle(cx - (D - 1) * 3.4 + i * 6.8, cy + 29.5, 1.6, i < s.day ? P.leaf : P.track, [P.line, 0.4]);
      const fe = f('festival', null, now), fy = c.y + 76;
      if (fe) { const dn = fe.done && !fe.claimed; stk(c.x + 6, fy - 9, c.w - 12, 18, 9, dn ? P.butter : P.card, {sh: 0.8});
        disc(c.x + 16, fy, 6.5, P.cream, {sh: 0}); ring(c.x + 16, fy, 5.6, fe.claimed ? 1 : (fe.n || 0) / Math.max(1, fe.goal || 1), P.leaf, 1); ic('rosette', c.x + 16, fy, 8);
        if (fe.claimed) ic('tick', c.x + c.w - 16, fy, 9); else { bar(c.x + 26, fy - 2, 46, 4, (fe.n || 0) / Math.max(1, fe.goal || 1), dn ? P.butterSh : P.leaf); t(fmt(Math.min(fe.n || 0, fe.goal || 0)) + '/' + fmt(fe.goal || 0), c.x + c.w - 10, fy, 5, P.ink, 'right'); }
        AT.fest = {x: 65, y: fy}; }
      const ry = c.y + 100, n = sv.ros || 0; ic('rosette', c.x + 12, ry, 9); for (let i = 0; i < Math.min(8, n); i++) ic('ribbon', c.x + 24 + i * 9, ry, 8); t('x' + n, c.x + c.w - 6, ry, 6, P.ink, 'right', {weight: 900});
      const ks = f('keepsakes', [], now); ks.slice(-6).forEach((k, i) => { const X = c.x + 14 + i * 16.5, Y = c.y + 122; disc(X, Y, 6.5, k.worn ? P.butter : P.card, {sh: 0.6, lw: 0.6}); ic(KID[k.season] || k.kind, X, Y, 9); });
      end(); },
    tap(p, now) { const fe = f('festival', null, now), fy = c.y + 76; if (fe && fe.done && !fe.claimed && p.y >= fy - 10 && p.y < fy + 10) { if (f('claimFestival', 0, now)) { burst('festival', {x: 65, y: fy, stamp: 'rosette'}); pop(65, fy - 10, '+', {k: 3, col: P0.butter}); } return; } return 'close'; }}; }
  FK.seasonCard = seasonCard; FK.levelCard = levelCard;
  // ---- the screen ----
  U.farm = {
    enter(now) { t0 = now; open = true; tab = 'helpers'; scr = {}; pops = []; tufts = []; flies = []; bursts = []; toasts = []; poof = {}; modal = null; queue = []; drag = null; goalT = 0; lastTap = 0; runT = 0;
      shown = fs() ? fs().wool : 0; roll = null; lastPart = part(now);
      const s = fs(); if (s && s.bSeen == null) { s.bSeen = (s.ach || []).length; B.save.set({farm: s}); }   // older saves: no flood of old badges
      const r = f('open', {gain: 0}, now) || {}, pend = (fs() && fs().pend) || 0;
      const thr = Math.max(1, f('rate', 0) * 30);   // real time away only: a quick leave-and-return is collected silently
      if (pend >= thr && (r.away || 0) >= 60) queue.push(sackCard({gain: pend, rested: !!r.rested, away: r.away || 0})); else f('collect', 0);
      const bk = f('basket', null, now); if (bk && bk.due) queue.push(basketCard(bk));
      const h = U.farmTabs.helpers; if (h && h.scrollTo) scr.helpers = h.scrollTo(); },
    state: () => ({open, tab, modal: modal ? modal.kind : null, queue: queue.length, scroll: scr[tab] || 0, max: maxS[tab] || 0, pops: pops.length, combo: !!lastTap && Date.now() - lastTap < 1750}),
    zones: () => Z(open), hud: HUD, panelArea: () => PA, flockNow: () => flock(Date.now()), at: k => AT[k] || null,
    draw(x, now) {
      if (B.night.stage() !== 'farm') return;   // the farm never draws outside its own stage
      if (!modal && queue.length) FK.modal(queue.shift());
      f('tick', 0, now);
      const z = Z(open), P = pal(now), w = fs() ? fs().wool : 0; P0 = P; AT = {};
      if (roll) { const k = Math.min(1, (now - roll.t) / roll.ms); shown = roll.w0 + (w - roll.w0) * (1 - Math.pow(1 - k, 3)); if (k >= 1) roll = null; }
      else shown = Math.abs(w - shown) < 1 ? w : shown + (w - shown) * 0.25;   // rolls toward the real count, never jumps
      const pt = part(now); if (pt !== lastPart) { lastPart = pt; const tx = B.TEXT && B.TEXT.farm && B.TEXT.farm[pt === 'night' ? 'night' : 'day']; if (tx && tx.length) toast(tx[Math.floor(Math.random() * tx.length)]); }
      if (modal && modal.full) { modal.draw(x, now); U.fadeIn(x, t0, now); return; }   // the prize preview owns the whole screen
      const fl = flock(now), art = scene(x, now, z, fl); x.save(); x.beginPath(); x.rect(0, z.field.y0, B.W, z.field.y1 - z.field.y0); x.clip();
      if (!art) fl.map((s, i) => [s, i]).sort((a, b) => a[0].y - b[0].y).forEach(q => sheep(x, q[0], q[1], now));
      drawEvents(x, now, z, art); x.restore();
      if (!art && ring0 && now - ring0.t < 150) alpha(1 - (now - ring0.t) / 150, () => { const c = u2().ctx; c.strokeStyle = P.wool; c.lineWidth = 1; c.beginPath(); c.ellipse(ring0.x, ring0.y - 4, 11, 8, 0, 0, 7); c.stroke(); });
      goldRing(now, z); hud(now); goalBar(now, z);
      if (open) panel(now, z); else PA = null;
      if (open && tab === 'badges') { const s = fs(); if (s && s.bSeen !== (s.ach || []).length) { s.bSeen = (s.ach || []).length; B.save.set({farm: s}); } }
      const bd = badges(); tabBar(now, z, bd);
      fx(x, now); tours(now, z, fl, bd);
      if (modal) modal.draw(x, now);
      U.fadeIn(x, t0, now); u2().shade('#000', 1 - Math.min(1, (now - t0) / (U.FADE || 700)));
    },
    tap(p, now, id) {
      if (modal) { if (modal.tap(p, now) === 'close') modal = null; return; }
      const z = Z(open), H = HUD;
      if (hit(p, H.back)) { doPress('back', now); B.sound && B.sound.farm && B.sound.farm(false); B.night.go('pick'); return; }
      if (hit(p, H.wool)) { doPress('wool', now); FK.modal(incomeCard()); return; }
      if (hit(p, H.level)) { doPress('level', now); FK.modal(levelCard()); return; }
      const qi = H.quest.findIndex(r => inR(p, r)); if (qi >= 0) { const q = f('quests', [])[qi]; if (!q) return; seen('t:quest'); doPress('q' + qi, now);
        if (q.done) { const n = f('claimQuest', 0, qi, now); if (n) { const r = H.quest[qi]; flyFrom(r.cx, r.cy, 6); pop(r.cx + 4, r.cy + 14, '+' + fmt(n), {k: 2}); burst('quest', {x: r.cx + 4, y: r.cy + 22}); } }
        else FK.modal(questCard(qi)); return; }
      if (inR(p, H.season)) { doPress('season', now); FK.modal(seasonCard()); return; }
      const tb = z.tabs.find(r => inR(p, r)); if (tb) { doPress('tab:' + tb.id, now); setTab(tb.id); return; }
      if (inR(p, z.goal, 1)) { doPress('goal', now); seen('t:goal'); setTab('prizes', true); const pr = U.farmTabs.prizes; if (pr && pr.scrollTo) scr.prizes = pr.scrollTo(); return; }
      if (open && inR(p, z.panel)) { drag = {id, y0: p.y, s0: scr[tab] || 0, moved: false, p}; return; }
      if (p.y < z.field.y0 || p.y >= z.field.y1) return;
      if (tapEvents(p, now, z)) return;
      const fl = flock(now); let r = f('tap', 0, now, p.x, p.y); if (typeof r === 'number') r = {n: r, crit: false, combo: 0, sheep: -1};
      if (!r || !(r.n > 0)) return; seen('t:flock'); taps++; if (!lastTap || now - lastTap >= 1750) runT = now; lastTap = now;
      let si = SPOT ? -1 : r.sheep; if (si == null || si < 0 || si >= fl.length) { si = -1; let d = 16; fl.forEach((s, i) => { const q = Math.hypot(s.x - p.x, s.y - 5 - p.y); if (q < d) { d = q; si = i; } }); }
      const s = si >= 0 ? fl[si] : null, cx = s ? s.x : p.x, cy = s ? s.y - 6 : p.y, c = f('combo', {tier: 0}), nT = s ? 3 + Math.min(2, c.tier || 0) : 1;
      if (s) { sq[si] = now; ring0 = {x: s.x, y: s.y, t: now, i: si}; }
      for (let i = 0; i < (r.crit ? 10 : nT); i++) { const a = Math.random() * Math.PI * 2; tufts.push({x: cx, y: cy, vx: Math.cos(a), vy: Math.sin(a) - 0.6, t: now}); }
      pop(cx, cy - 6, '+' + fmt(r.n), r.crit ? {k: 3, col: P0.butter, n: r.n, crit: true} : {k: 2, n: r.n});
      if (r.crit) { burst('crit', {x: cx, y: cy}); if (si >= 0) poof[si] = now; }
      if (taps % 5 === 0) flyFrom(cx, cy, 1);
    },
    move(p, now, id) { if (!drag || drag.id !== id) return; const d = p.y - drag.y0; if (Math.abs(d) > 3) drag.moved = true;
      if (drag.moved) scr[tab] = Math.max(0, Math.min(maxS[tab] || 0, drag.s0 - d)); },
    up(p, now, id) { if (!drag || drag.id !== id) return; const d = drag; drag = null; if (d.moved) return;
      const tb = U.farmTabs[tab], a = PA; if (!tb || !a) return;
      if (d.p.y < a.y) { if (tb.headTap) tb.headTap(d.p, now); return; }
      if (tb.tap) tb.tap({x: d.p.x, y: d.p.y + (scr[tab] || 0)}, now, a);
    }
  };
  // big moments: a centred burst with a stamp (never a full-screen flash)
  const onF = () => B.night.stage() === 'farm';
  B.on('milestone', e => onF() && burst('milestone', {stamp: HID[e && e.id] || (e && e.id), s: 'x2'}));
  B.on('level', e => onF() && burst('level', {stamp: 'levelStar', s: String((e && e.lvl) || '')}));
  B.on('ach', e => { if (!onF()) return; burst('ach', {stamp: 'rosette', y: 70}); toast(T('badges', e && e.id)); });
  B.on('prize', () => onF() && burst('prize', {stamp: 'gift'}));
  B.on('season', e => { if (!onF()) return; burst('season', {stamp: SID(e && e.id)}); toast(T('seasons', e && e.id)); });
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

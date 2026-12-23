// Baa-ck to Bed: ui/farm.js, the Game screen (spec 11; Uma's docs/cozy-ui.md 5 and docs/menu-declutter.md 4). Programmer B. Stage 'farm', opened from the menu.
// The pixel scene (sky, field, flock, barn, helpers, golden sheep, burst confetti) stays on #c; every UI part draws on the hi-res layer BB.ui2
// in the same logical px (1 = 3 phone px): stickers, numbers, bars, badges, pops, tufts, flying wool, stamps, toasts, cards and tour rings.
// Zones (logical px, menu-declutter 4.3): HUD 0-21 (back to the menu, wool pill, level star with XP ring and a new-badge dot), goal ribbon
// 24-41 (claim > prize > nearest quest; tap = the Goals sheet; toasts slide over it), field 43-148 (combo pill top-right while tapping),
// panel 150-245 (open on arrival, Helpers), tab bar 246-267 (helpers, upgrades, prizes). Tapping the active tab collapses the panel.
// Badges live in the level sheet (tap the star); season, festival and the three quests in the Goals sheet.
// U.FK is the shared sticker kit for ui/farmtabs.js. Icons are BB.ui2.icons (Mira, js/icons.js), names as in docs/cozy-ui.md 6.
// Pointer: main.js routes pointerdown -> tap(p, now, id), pointermove -> move, pointerup -> up. Field and HUD act on down (multi-touch);
// the panel acts on up when the finger did not drag (a drag scrolls it). U.farm.at(key) gives a drawn target's centre (tests).
(function (B) {
  const U = B.ui, FA = () => B.farmart || {}, F21 = B.TUNE.farm21 || {}, fs = () => B.save.get().farm, v21 = () => !!FA().v21, u2 = () => B.ui2;
  // ---- cozy palette (Uma 1) and its night variant ----
  const DAY = {cream: '#fff4e0', creamSh: '#f3dfbf', card: '#fffaf0', butter: '#ffd873', butterSh: '#e8b24a', peach: '#ffb38a', rose: '#f48fb1', berry: '#d4577a',
    berrySh: '#a83c5e', lilac: '#b9a3e3', plum: '#4a3461', night: '#3b2f66', mint: '#8fd6a8', leaf: '#4fae6c', leafSh: '#2f7d4b', sky: '#8fcbf2', ink: '#5a3a2e',
    inkSoft: '#9a7662', line: '#6b4430', off: '#e6d6c0', offInk: '#a89482', red: '#e8574a', moon: '#fff1c4', sh: 'rgba(74,36,60,.28)', track: 'rgba(90,58,46,.14)',
    hi: 'rgba(255,255,255,.35)', btnInk: '#fffaf0', wood: '#5a3a2e', veil: '#3b2a20', wool: '#fffaf0', pop: '#fff4e0', popOut: '#6b4430', rate: '#2f7d4b', x2: '#d4577a'};
  const NIGHT = Object.assign({}, DAY, {cream: '#2a2547', creamSh: '#221e3c', card: '#332d55', line: '#514a7a', ink: '#d8cfee', inkSoft: '#9a92c0', off: '#3a345e',
    offInk: '#7a74a0', butter: '#d9b85a', butterSh: '#a8893e', leaf: '#3e8a58', leafSh: '#2a5e3e', berry: '#b04a6a', berrySh: '#7e3450', rose: '#b86a88', red: '#c84a40',
    btnInk: '#d8cfee', hi: null, sh: 'rgba(10,8,30,.45)', track: 'rgba(216,207,238,.12)', wood: '#1c1934', veil: '#0c0e24', wool: '#d8d2c4', pop: '#d8cfee', popOut: '#2a2547', rate: '#8ad898', x2: '#f6a0c0'});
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
  const PDRAFT = {lanterns: 'Fence Lanterns', dyelilac: 'Lilac Wool', moonface: 'Sleepy Moon', aurora: 'Aurora Sky', dyemint: 'Mint Wool', meteors: 'Shooting Stars'};   // v2.3 drafts until Wren's names land
  const T = (grp, id) => { const x = B.TEXT && B.TEXT.farm && B.TEXT.farm[grp]; return (x && x[id]) || (grp === 'prizes' && PDRAFT[id] ? TX('prize.' + id, PDRAFT[id]) : ''); };
  const f = (n, d, ...a) => { const g = B.farm && B.farm[n]; if (typeof g !== 'function') return d; try { const r = g.apply(B.farm, a); return r == null ? d : r; } catch (e) { return d; } };
  const fmt = n => { if (!isFinite(n)) return '-'; return String(f('fmt', String(Math.floor(n || 0)), n)); };
  const f2 = (g, d, ...a) => { if (typeof g !== 'function') return d; try { return g(...a); } catch (e) { return d; } };
  const fmtR = n => !(n > 0) ? '0' : n < 10 ? (Math.round(n * 10) / 10).toFixed(1).replace(/\.0$/, '') : fmt(n);   // wool/s: one decimal below 10
  const nFlock = () => typeof B.flock === 'function' ? B.flock() : [];
  // icon names (docs/cozy-ui.md 6)
  const HID = {lamb: 'lamb', dog: 'dog', shearer: 'shearer', wheel: 'wheel', mill: 'mill', barn: 'woolBarn', loom: 'cloudLoom', starloom: 'starLoom', tap: 'tapUp'};
  const SID = id => 'season' + String(id || 'spring').charAt(0).toUpperCase() + String(id || 'spring').slice(1);
  const KID = {spring: 'flowerCrown', summer: 'sunHat', autumn: 'acornCap', winter: 'bobbleHat'};
  const QID = id => { const k = String(id || '').split(':')[0], h = HID[String(id || '').split(':')[1]]; if (h && (k === 'own' || k === 'milestone')) return h; return {own: 'questBuy', milestone: 'questBuy', upgrades: 'questBuy', taps: 'questTap', combo: 'questTap', crits: 'questTap',
    gold: 'questCatch', flies: (B.farm.dayPhase(Date.now()).part === 'night' ? 'firefly' : 'butterfly'), earn: 'questEarn', rate: 'questEarn', sack: 'woolSack', basket: 'basket'}[k] || 'questTap'; };
  const FID = {golden: 'goldSheep', upgrades: 'shears', basket: 'basket', festival: 'rosette'};
  // ---- layout (logical px) ----
  const HUD = {back: {x: 2, y: 3, w: 18, h: 18, cx: 11, cy: 12, r: 9}, wool: {x: 24, y: 3.5, w: 82, h: 17}, level: {x: 110, y: 3, w: 18, h: 18, cx: 119, cy: 12, r: 9},
    ribbon: {x: 8, y: 24, w: 114, h: 17}, combo: {x: 86, y: 41.5, w: 36, h: 11}, yarn: {x: 34, y: 12}};
  const TABS = ['helpers', 'upgrades', 'prizes'], TICO = {helpers: 'tabHelpers', upgrades: 'tabUpgrades', prizes: 'tabPrizes'};
  const PN = {x: 2.7, y: 150, w: 124.7, h: 95}, TB = {y: 246}, TW = B.W / TABS.length;
  const Z = op => ({field: {y0: 43, y1: op ? 148 : 245}, goal: HUD.ribbon, panel: PN,
    tabs: TABS.map((id, i) => ({id, x: i * TW, y: TB.y, w: TW, h: B.H - TB.y}))});
  const AL = (v21() && FA().L) || {}, SPOT = (AL.field && AL.field.spots) || null;
  const inR = (p, r, pad) => { pad = pad || 0; return p.x >= r.x - pad && p.x < r.x + r.w + pad && p.y >= r.y - pad && p.y < r.y + r.h + pad; };
  const hit = (p, r) => { const py = Math.max(0, (17 - r.h) / 2), px = Math.max(0, (17 - r.w) / 2); return p.x >= r.x - px && p.x < r.x + r.w + px && p.y >= r.y - py && p.y < r.y + r.h + py; };   // >= 51 phone px
  // ---- state ----
  let t0 = 0, open = true, tab = 'helpers', scr = {}, maxS = {}, drag = null, pops = [], tufts = [], flies = [], sq = {}, ring0 = null, bursts = [], toasts = [];
  let walkers = [], shown = 0, bump = 0, poof = {}, roll = null, modal = null, queue = [], taps = 0, goalT = 0, lastPart = '', PA = null, lastTap = 0, runT = 0, AT = {}, mdrag = null, RB = null;
  const seen = id => { const s = fs(); if (!s) return; if ((s.tours || []).indexOf(id) < 0) { s.tours = (s.tours || []).concat(id); B.save.set({farm: s}); } };
  function pop(x, y, s, o) { o = o || {}; const now = Date.now();
    if (o.n != null) { const q = pops.find(p => p.v != null && !p.crit === !o.crit && now - p.t0 < 250 && Math.abs(p.x - x) < 20 && Math.abs(p.y - y) < 20);   // taps within 250 ms: one rising number
      if (q) { q.v += o.n; q.s = '+' + fmt(q.v); q.t0 = now; q.t = Math.max(q.t, now - 120); return; } }
    const near = pops.filter(p => now - p.t < 300 && Math.abs(p.x - x) < 20).length;   // the rest step up and aside
    pops.push({x: x + (near ? (near % 2 ? 7 : -7) : 0), y: y - 5 * Math.min(2, near), s, t: now, t0: now, v: o.n, crit: !!o.crit, k: o.k || 2, col: o.col, dx: Math.random() * 6 - 3});
    const M = (F21.pops && F21.pops.max) || 8; while (pops.length > M) pops.shift(); }
  function burst(kind, o) { bursts.push(Object.assign({kind, t: Date.now(), x: 65, y: 80}, o || {})); if (bursts.length > 3) bursts.shift(); }
  function toast(s, sub, icon, key, n) { if (!s) return; const L = toasts[toasts.length - 1];   // fix 4: one every 8 s; queued badges merge into "3 new badges"
    if (key && L && !L.t && L.key === key) { L.n += n || 1; const tt = TX2('toast.badges', '{n} new badges\nEach adds a little wool', {n: L.n}); L.s = tt[0]; L.sub = tt[1]; L.icon = icon || L.icon; return; }
    toasts.push({s: String(s), sub: sub || '', icon: icon || null, t: 0, key: key || null, n: n || 1}); }
  let toastT = -1e9; const TGAP = 8000, TM = 2500;
  function tPhase(now) { const o = toasts[0]; if (!o || !o.t) return {ta: 0, ra: 1}; const k = now - o.t;   // the ribbon fades out, then the toast in; at the end the reverse
    return k < 150 ? {ta: 0, ra: 1 - k / 150} : k < 300 ? {ta: (k - 150) / 150, ra: 0} : k < TM - 300 ? {ta: 1, ra: 0} : k < TM - 150 ? {ta: (TM - 150 - k) / 150, ra: 0} : {ta: 0, ra: Math.min(1, (k - TM + 150) / 150)}; }   // queued, one at a time
  function flyFrom(x, y, n) { const now = Date.now(); n = n || 1; for (let i = 0; i < n; i++) flies.push({x: x + (n > 1 ? Math.random() * 16 - 8 : 0), y: y + (n > 1 ? Math.random() * 6 - 3 : 0), t: now + i * (n > 1 ? 60 : 0), d: n > 1 ? 750 : 450}); }
  function setTab(id, force) { if (!force && id === tab && open) { open = false; return; } tab = id; open = true; seen('tab:' + id); }
  const FK = U.FK = {pal, stk, disc, bar, ring, t, ic, hasIc, alpha, scl, pill, pScale, juice, starNum, badge, T, TX, TX2, fit, wrap, f, fmt, fmtR, inR, hit, HID, SID, KID, QID, FID, mode: 1, seen, pop, burst, toast, flyFrom,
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
        toast(TX('toast.gold.' + r.kind, {bag: 'Lucky bag!', rush: 'Wool rush!', frenzy: 'Tap frenzy!'}[r.kind] || ''), '', g.kind === 'star' ? 'shootingStar' : 'goldSheep'); }
      return true; } }
    const sm = f('smalls', [], now), i = sm.findIndex(s => Math.hypot(p.x - s.x, p.y - s.y) < 9);
    if (i >= 0) { const s = sm[i], n = f('catchSmall', 0, i, now); if (n) { pop(s.x, s.y - 6, '+' + fmt(n), {k: 1.5}); flyFrom(s.x, s.y, 1); } return true; }
    return false;
  }
  // ---- words (docs/text-plan.md): BB.TEXT.ui by key (nested, as Wren wrote it), then BB.TEXT.farm, then Uma's draft; {n} {name} ... filled in ----
  const look = k => { const u = B.TEXT && B.TEXT.ui; if (!u) return null; if (u[k] != null) return u[k]; let o = u; for (const p of String(k).split('.')) { if (o == null || typeof o !== 'object') return null; o = o[p]; } return o; };
  const fill = (s, v) => v ? String(s).replace(/\{([\w]+)(?::[^}]*)?\}/g, (m, k) => v[k] != null ? v[k] : m) : String(s);
  function TX(keys, fb, v) { const L = Array.isArray(keys) ? keys : [keys]; for (const k of L) { const s = look(k); if (typeof s === 'string' && s) return fill(s, v); } return fill(fb == null ? '' : fb, v); }
  // two-line slots (toasts): {title, sub} objects, or one string with \n
  function TX2(key, fb, v) { const o = look(key); if (o && typeof o === 'object' && (o.title || o.sub)) return [fill(o.title || '', v), fill(o.sub || '', v)];
    const s = TX(key, fb, v).split('\n'); return [s[0] || '', s[1] || '']; }
  const HN = id => T('helpers', id) || id; FK.HN = HN;
  // fit: shrink up to 15% to fit mw, then trim with an ellipsis (nothing is clipped); wrap: lines that fit mw (max n)
  function fit(s, X, Y, sz, mw, col, al, o) { o = o || {}; s = String(s); const u = u2(), wt = o.weight || 800; let z = sz, w = u.textW(s, {size: z, weight: wt});
    if (w > mw) { z = Math.max(sz * 0.85, sz * mw / w); w = u.textW(s, {size: z, weight: wt}); }
    if (w > mw) { while (s.length > 1 && u.textW(s + '…', {size: z, weight: wt}) > mw) s = s.slice(0, -1); s = s.replace(/\s+$/, '') + '…'; }
    return t(s, X, Y, z, col, al, Object.assign({weight: wt}, o)); }
  function wrap(s, mw, sz, wt, n) { const u = u2(), out = []; String(s).split('\n').forEach(par => { let ln = '';
      par.split(' ').forEach(wd => { const tr = ln ? ln + ' ' + wd : wd; if (!ln || u.textW(tr, {size: sz, weight: wt || 700}) <= mw) ln = tr; else { out.push(ln); ln = wd; } }); out.push(ln); });
    return out.slice(0, n || 2); }
  // scene words: cream with a brown outline over the sky and field
  const sceneT = (s, X, Y, sz, mw, o) => fit(s, X, Y, sz, mw || 120, P0 === NIGHT ? NIGHT.ink : DAY.cream, 'center', Object.assign({out: P0 === NIGHT ? NIGHT.cream : DAY.line, weight: 900}, o || {}));
  const QDEF = {own: 'Flock', milestone: 'Grow', taps: 'Taps', combo: 'Combo', crits: 'Fluff', gold: 'Gold', flies: 'Flies', upgrades: 'Ups', earn: 'Wool', rate: 'Speed', sack: 'Sack', basket: 'Basket'};
  const QGOAL = {own: 'Own {n} {helpers}', milestone: 'Get {helper} to level {n}', taps: 'Tap {n} times', combo: 'Reach a {n} tap combo', crits: 'Get {n} super fluffs', gold: 'Catch {n} golden sheep',
    flies: 'Catch {n} flying bugs', upgrades: 'Buy {n} upgrades', earn: 'Earn {n} wool', rate: 'Reach {n} wool/s', sack: 'Open the morning sack', basket: 'Open the daily basket'};
  const qk = id => String(id || '').split(':'), qTag = id => { const k = qk(id)[0]; return TX('farm.quest.' + k + '.tag', QDEF[k] || k); };
  const PL = n => /[^aeiou]y$/.test(n) ? n.slice(0, -1) + 'ies' : /(s|sh|ch|x)$/.test(n) ? n + 'es' : n + 's';   // Wee Lamb -> Wee Lambs, Wool Collie -> Wool Collies
  const qGoal = q => { const k = qk(q.id), id = k[0], hp = typeof q.h === 'string' ? q.h : k[1] || 'lamb', hn = HN(hp);
    if (id === 'festival') return TX('farm.quest.festival.' + q.kind, FWORD[q.kind] || '', {n: fmt(q.goal || 0)});
    const n = id === 'combo' && q.h ? q.h : id === 'milestone' ? (F21.milestones || [])[(q.goal || 1) - 1] || q.goal : q.goal || 0;
    if (n === 1 && SING[id]) return TX('farm.quest.' + id + '.goal1', SING[id], {helper: hn});
    return TX('farm.quest.' + id + '.goal', QGOAL[id] || '', {n: fmt(n), helper: hn, helpers: n === 1 ? hn : PL(hn)}); };
  const FWORD = {lambs: 'Own {n} Wee Lambs', fair: 'Reach a x3 combo {n} times', harvest: 'Earn {n} wool', snow: 'Catch {n} flying bugs'};
  const SING = {own: 'Hire a {helper}', crits: 'Get a super fluff', gold: 'Catch a golden sheep', flies: 'Catch a flying bug', upgrades: 'Buy an upgrade'};
  const daysT = s => { const n = s.daysLeft != null ? s.daysLeft : Math.max(0, 7 - (s.day || 1)); return n > 0 ? TX('farm.season.left', '{n} days left', {n}) : TX('farm.season.last', 'Last day'); };
  const SDEF = {spring: 'Spring', summer: 'Summer', autumn: 'Autumn', winter: 'Winter'};
  const FNAME = k => k === 'golden' ? TX('farm.feat.golden', 'Golden sheep') : k === 'basket' ? TX('basket.title', 'Daily basket') : k === 'festival' ? TX('farm.feat.festival', 'Festivals') : k === 'upgrades' ? TX('tab.upgrades', 'Upgrades') : HN(k);
  // ---- HUD (ui2) ----
  function hud(now) {
    const P = P0, H = HUD, b = H.back; juice('back', b.cx, b.cy, now, () => { disc(b.cx, b.cy, b.r, P.cream); ic('chevL', b.cx - 0.5, b.cy, 9); }, 2 * b.r);   // back to the menu
    const w = H.wool, s = 1 + 0.08 * Math.max(0, 1 - (now - bump) / 120), cy = w.y + w.h / 2;
    juice('wool', w.x + w.w / 2, cy, now, () => { stk(w.x, w.y, w.w, w.h, w.h / 2, P.cream, {hi: true}); scl(H.yarn.x, H.yarn.y, s, () => ic('yarn', H.yarn.x, H.yarn.y, 11.3));
      fit(fmt(shown), w.x + 19.4, cy - 2.2, 9.5, w.w - 24, P.ink, 'left', {weight: 900}); fit(TX('farm.rate', '+{n}/s', {n: fmtR(f('rate', 0))}), w.x + 19.4, cy + 5, 5, w.w - 24, P.rate, 'left'); }, w.w, w.h);
    const L = H.level, lv = f('level', 1), xp = f('xp', {xp: 0, at: 0, next: null}), xk = xp.next ? (xp.xp - xp.at) / Math.max(1, xp.next - xp.at) : 1;
    juice('level', L.cx, L.cy, now, () => { disc(L.cx, L.cy, L.r, P.cream); ring(L.cx, L.cy, L.r - 1.3, xk, P.leaf, 1.2); ic('levelStar', L.cx, L.cy, 12); starNum(lv, L.cx, L.cy + 0.5, 5); }, 2 * L.r);
    if (newBadges() > 0) disc(L.cx + 6.6, L.cy - 6.6, 2.3, P.red, {sh: 0.4, line: DAY.cream, lw: 0.5});   // 4.1 #3: a new badge (no count)
    AT.back = {x: b.cx, y: b.cy}; AT.level = {x: L.cx, y: L.cy}; AT.wool = {x: w.x + w.w / 2, y: cy};
    // combo meter: slides in with the first tap of a run, slides out 1.5 s after the last
    const c = f('combo', {n: 0, mul: 1, tier: 0}, now), q = now - lastTap;
    if (lastTap && q < 1750 && (c.n || 0) > 0) { const kin = cl((now - runT) / 160), kout = q > 1500 ? 1 - (q - 1500) / 250 : 1, k = Math.min(kin, kout), e = 1 - (1 - k) * (1 - k), cb = H.combo, dx = (1 - e) * 44;
      alpha(k, () => { stk(cb.x + dx, cb.y, cb.w, cb.h, cb.h / 2, P.cream, {sh: 1}); bar(cb.x + dx + 3.5, cb.y + cb.h / 2 - 1.8, 15, 3.6, (c.n || 0) / ((F21.combo && F21.combo.max) || 50), P.berry);
        fit(TX('farm.combo', 'x{n}', {n: (Math.round((c.mul || 1) * 10) / 10).toFixed(1)}), cb.x + dx + 20.5, cb.y + cb.h / 2, 5.3, 14, P.x2, 'left', {weight: 900}); }); }
    const bo = f('boosts', {rush: 0, frenzy: 0}, now), G = F21.gold || {};
    if (bo.rush > 0 || bo.frenzy > 0) { const k = bo.rush > 0 ? bo.rush / ((G.rushS || 30) * 1000) : bo.frenzy / ((G.frenzyS || 10) * 1000);
      disc(11, 54, 7, P.cream, {sh: 1}); ring(11, 54, 6, k, P.butterSh, 1.2); ic(bo.rush > 0 ? 'rate' : 'questTap', 11, 54, 8); }
  }
  const etaS = s => { s = Math.ceil(s); if (s < 3600) return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); const m = Math.round(s / 60); return Math.floor(m / 60) + 'h ' + (m % 60) + 'm'; };
  function clockIc(x, y, sz, P) { if (hasIc('clock')) return ic('clock', x, y, sz); const u = u2(), r = sz * 0.42; u.circle(x, y, r, P.cream, [P.ink, 0.5]);
    u.round(x - 0.25, y - r * 0.7, 0.5, r * 0.75, 0.25, P.ink, null); u.round(x - 0.25, y - 0.25, r * 0.55, 0.5, 0.25, P.ink, null); }
  function etaTag(e, X, Y, P) {              // right-aligned at X: [icon] text; returns its width; e.show 'clock' | 'moons' | null (bar only)
    const sh = e.show !== undefined ? e.show : e.s <= 7200 ? 'clock' : 'moons'; if (!sh) return 0; const play = sh === 'clock', s = play ? etaS(e.s) : String(e.nights), w = u2().textW(s, {size: 4.3, weight: 900});
    t(s, X, Y, 4.3, P.inkSoft, 'right', {weight: 900}); const ix = X - w - 3; if (play) clockIc(ix, Y, 5, P); else ic('moon', ix, Y, 5.4); return w + 7; }
  function rerollIc(x, y, sz, col) { if (hasIc('reroll')) return ic('reroll', x, y, sz); const c = u2().ctx, r = sz * 0.34;
    c.save(); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = sz * 0.11; c.lineCap = 'round';
    [0, Math.PI].forEach(o => { c.beginPath(); c.arc(x, y, r, o + 0.35, o + 2.6); c.stroke(); const ax = x + r * Math.cos(o + 2.6), ay = y + r * Math.sin(o + 2.6), d = sz * 0.16;
      c.beginPath(); c.moveTo(ax + d * Math.cos(o + 2.6 - 0.9), ay + d * Math.sin(o + 2.6 - 0.9)); c.lineTo(ax - d * Math.cos(o + 2.6 + 0.9) * 0.2, ay + d * 1.1 * Math.sin(o + 1.0)); c.lineTo(ax - d * Math.cos(o + 2.6), ay - d * Math.sin(o + 2.6)); c.closePath(); c.fill(); });
    c.restore(); }
  // ---- goal ribbon (menu-declutter 4.2): one goal at a time. 1 a finished quest (Claim), 2 a prize you can buy (Get it), 3 the nearest quest ----
  const newBadges = () => { const b = U.farmTabs.badges; return b && b.badge ? b.badge() || 0 : 0; };
  const qRatio = (q, now) => q.id === 'combo' && q.h ? (q.done ? 1 : Math.min(q.h, f('combo', {n: 0}, now).n) / q.h) : (q.n || 0) / Math.max(1, q.goal || 1);
  const qProg = (q, now) => q.id === 'combo' && q.h ? (q.done ? q.h : Math.min(q.h, f('combo', {n: 0}, now).n)) + '/' + q.h : fmt(Math.min(q.n || 0, q.goal || 0)) + '/' + fmt(q.goal || 0);
  const qName = q => qGoal(q);   // mechanics fix 6: the label names the thing ("Own 5 Wee Lambs")
  const qIcon = q => q.id === 'festival' ? 'rosette' : QID(q.h ? q.id + ':' + q.h : q.id);
  const qAll = now => f('questsAll', null, now) || f('quests', []);   // the three quests and the season's festival as a fourth (fix 5)
  function ribbonPick(now) {
    const qs = qAll(now).filter(q => !q.claimed), di = qs.findIndex(q => q.done); if (di >= 0) return {kind: 'claim', i: di, q: qs[di]};
    const pz = f('prizes', []).find(o => o.can); if (pz) return {kind: 'get', p: pz};
    let bi = -1, bk = -1; qs.forEach((q, i) => { const k = qRatio(q, now); if (k > bk) { bk = k; bi = i; } }); if (bi >= 0) return {kind: 'quest', i: bi, q: qs[bi]};
    const g = f('goal', null); return g ? {kind: 'prize', g} : null; }
  function ribbon(now, z) {
    const r = z.goal, P = P0, o = RB = ribbonPick(now), ra = tPhase(now).ra; if (!o) return; if (ra <= 0) { RB.btn = null; return; } const c0 = u2().ctx, a0 = c0.globalAlpha; c0.globalAlpha = a0 * ra; const cy = r.y + r.h / 2, ix = r.x + 8.5, tx = r.x + 17, bw = 34, bx = r.x + r.w - bw - 3, by = cy - 5.5;
    juice('ribbon', r.x + r.w / 2, cy, now, () => stk(r.x, r.y, r.w, r.h, r.h / 2, P.cream, {hi: true}), r.w, r.h);
    const icon = o.kind === 'claim' || o.kind === 'quest' ? qIcon(o.q) : 'gift', dn = o.kind === 'claim' || o.kind === 'get';
    disc(ix, cy, 6.5, o.kind === 'get' || o.kind === 'prize' ? P.rose : dn ? P.butter : P.creamSh, {sh: 0}); ic(icon, ix, cy, 9.5);
    const nm = o.p ? T('prizes', o.p.id) || o.p.id : o.g ? T('prizes', o.g.id) || o.g.id : '';
    const tl = o.kind === 'get' ? TX('goal.ready', '{name} is ready', {name: nm}) : o.kind === 'prize' ? TX('farm.goal', 'Next prize: {name}', {name: nm}) : qName(o.q);
    fit(tl, tx, cy - 2.6, 5, (o.kind === 'quest' || o.kind === 'prize' ? bx + bw : bx) - tx - 3, P.ink, 'left', {weight: 800});
    const k = o.kind === 'get' ? 1 : o.kind === 'prize' ? o.g.share : o.kind === 'claim' ? 1 : qRatio(o.q, now); bar(tx, cy + 2.4, 50, 4, k, o.kind === 'get' || o.kind === 'prize' ? P.leaf : P.leaf);
    if (dn) { const id = 'rb', s = pScale(id, now), lb = o.kind === 'claim' ? TX('goal.claim', 'Claim') : TX('goal.get', 'Get it');
      juice(id, bx + bw / 2, cy, now, () => { const tc = pill(bx, by, bw, 11, o.kind === 'claim' ? 'claim' : 'buy', s); fit(lb, bx + bw / 2, cy + (s < 1 ? 0.7 : 0), 5.3, bw - 5, tc, 'center', {weight: 900, out: o.kind === 'get' ? P.leafSh : null}); }, bw, 11);
      AT.ribbonBtn = {x: bx + bw / 2, y: cy}; }
    else if (o.kind === 'quest') fit(qProg(o.q, now), r.x + r.w - 5, cy + 3.4, 4.6, bw - 10, P.inkSoft, 'right', {weight: 900});
    else { ic('yarn', bx + 9, cy + 3.6, 5.5); fit(fmt(o.g.cost), bx + 13, cy + 3.6, 4.6, bw - 13, P.ink, 'left', {weight: 900}); }
    RB.btn = dn && ra >= 1 ? {x: bx, y: by, w: bw, h: 11} : null; AT.ribbon = {x: r.x + 40, y: cy}; AT.goal = AT.ribbon; c0.globalAlpha = a0;
  }
  function ribbonTap(p, now) {
    const o = RB; doPress('ribbon', now);
    if (o && o.btn && hit(p, o.btn)) { doPress('rb', now);
      if (o.kind === 'claim' && o.q.id === 'festival') { if (f('claimFestival', 0, now)) { burst('festival', {x: 65, y: 60, stamp: 'rosette'}); pop(o.btn.x + 17, 55, '+10%', {k: 2, col: P0.butter}); } return; }
      if (o.kind === 'claim') { const n = f('claimQuest', 0, o.i, now); if (n) { const cx = o.btn.x + o.btn.w / 2, cy = o.btn.y + 5; flyFrom(cx, cy, 6); pop(cx, cy + 14, '+' + fmt(n), {k: 2}); burst('quest', {x: cx, y: cy + 20}); } seen('t:quest'); return; }
      if (o.kind === 'get') { seen('t:goal'); setTab('prizes', true); const pr = U.farmTabs.prizes; if (pr && pr.scrollTo) scr.prizes = pr.scrollTo(o.p.id); return; } }
    seen('t:quest'); FK.modal(goalsSheet()); }
  function badges() { const o = {}; TABS.forEach(id => { const tb = U.farmTabs[id]; o[id] = tb && tb.badge ? (tb.badge() || 0) : f('canAny', false, id) ? 1 : 0; }); return o; }
  function tabBar(now, z, bd) {
    const u = u2(), P = P0; u.round(-2, TB.y, B.W + 4, B.H - TB.y + 2, 0, P.wood); u.round(0, TB.y, B.W, 0.8, 0, P.line);
    z.tabs.forEach(r => { const on = open && tab === r.id, cx = r.x + r.w / 2, cy = r.y + 8;
      juice('tab:' + r.id, cx, cy + 3, now, () => { if (on) stk(cx - 19, r.y - 2, 38, 21.5, 6.7, P.cream, {sh: 0, line: null});
        alpha(on ? 1 : 0.85, () => ic(TICO[r.id], cx, cy - (on ? 0.5 : 0), on ? 10.5 : 9.5, on ? 'on' : 'off'));
        fit(TX('tab.' + r.id, r.id[0].toUpperCase() + r.id.slice(1)), cx, r.y + 16.8, 4.7, 36, on ? P.ink : DAY.cream, 'center', {weight: 800, a: on ? 1 : 0.9}); }, 36, 20);
      badge('tab:' + r.id, cx + 11, r.y + 3.5, on ? 0 : bd[r.id], now); AT['tab:' + r.id] = {x: cx, y: cy + 3}; });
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
    walkers = walkers.filter(w => now - w.t < 2400);
    walkers.forEach(w => { if (now < w.t) return; const k = (now - w.t) / 2400, e = k * k * (3 - 2 * k), x0 = 16, y0 = 74, x1 = 48 + w.i * 14, y1 = 104 - w.i * 6;
      alpha(Math.min(1, k * 6, (1 - k) * 5), () => ic('sleepSheep', x0 + (x1 - x0) * e, y0 + (y1 - y0) * e - Math.abs(Math.sin(k * 18)) * 1.6, 12)); });
    pops = pops.filter(p => now - p.t < PM);
    pops.forEach(p => { const k = (now - p.t) / PM, e = 1 - (1 - k) * (1 - k), a = k > 0.62 ? 1 - (k - 0.62) / 0.38 : 1, s = k < 0.12 ? 0.6 + 0.6 * k / 0.12 : k < 0.2 ? 1.2 - 0.2 * (k - 0.12) / 0.08 : 1;
      const sz = p.k >= 3 ? 9.3 : p.k >= 2 ? 6.7 : 5.3, X = Math.max(20, Math.min(110, p.x + p.dx * e)), Y = p.y - 14 * e - 4;
      scl(X, Y, s, () => t(p.s, X, Y, sz, p.col || P.pop, 'center', {out: P.popOut, a, weight: 900})); });
    flies = flies.filter(q => now - q.t < q.d);
    const TX0 = HUD.yarn.x, TY0 = HUD.yarn.y;
    flies.forEach(q => { if (now < q.t) return; const k = (now - q.t) / q.d, e = k * k * (3 - 2 * k);
      puff(q.x + (TX0 - q.x) * e, q.y + (TY0 - q.y) * e - 16 * Math.sin(Math.PI * e), 2 - 0.6 * e, 1); if (k > 0.9 && !q.hit) { q.hit = 1; bump = now; } });
    // toasts: one cream pill under the HUD at a time (icon, title, sub line), 2.5 s each, queued
    while (toasts.length && toasts[0].t && now - toasts[0].t >= TM) toasts.shift(); if (toasts.length > 4) toasts.splice(1, toasts.length - 4);
    const o = toasts[0]; if (o && !o.t && now - toastT >= TGAP) { o.t = now; toastT = now; }
    if (o && o.t) { const ph = tPhase(now), a = ph.ta, dy = -4 * (1 - a), u = u2();
      const R = HUD.ribbon, iw = o.icon ? 13 : 0, X = R.x, Y = R.y + dy, w = R.w, h = R.h;   // 4.1 #7: slides over the goal ribbon, same box
      alpha(a, () => { stk(X, Y, w, h, h / 2, P.cream, {sh: 1.3, hi: true}); if (o.icon) { disc(X + 8.5, Y + h / 2, 6.5, P.butter, {sh: 0}); ic(o.icon, X + 8.5, Y + h / 2, 9); }
        const tx = X + 5 + iw, mw = w - 10 - iw; fit(o.s, tx + mw / 2, o.sub ? Y + 5.6 : Y + h / 2, 5.3, mw, P.ink); if (o.sub) fit(o.sub, tx + mw / 2, Y + 11.8, 4.3, mw, P.inkSoft, 'center', {weight: 700}); }); }
  }
  // ---- tours: a speech bubble with a tail at the target (sheep, first buy pill, a quest ring, the gift), then one per feature as the level opens it ----
  function pulse(cx, cy, r, now) { const k = 0.5 + 0.5 * Math.sin(now / 380); alpha(0.45 + 0.5 * k, () => u2().circle(cx, cy, r + 1.5 * k, null, [P0.butter, 1.3])); }
  let bub0 = null, bub1 = null;   // the tour bubble's rows this frame / last frame: the toast steps below it
  function bubble(s, tx, ty, below, now) { const u = u2(), P = DAY, L = wrap(s, 112, 5.3, 800, 2), w = Math.min(122, Math.max(...L.map((l, i) => u.textW(l, {size: i ? 4.7 : 5.3, weight: i ? 700 : 800}))) + 9), h = L.length > 1 ? 15.5 : 10;
    const bob = Math.sin(now / 500) * 0.6, X = Math.max(4, Math.min(126 - w, tx - w / 2)), Y = (below ? ty + 4 : ty - 4 - h) + bob, _b = (bub0 = [Y - 3, Y + h + 3]), c = u.ctx, ax = Math.max(X + 5, Math.min(X + w - 5, tx));
    u.round(X, Y + 1.2, w, h, 5, P.sh); c.beginPath(); if (below) { c.moveTo(ax - 2.6, Y + 0.5); c.lineTo(ax, Y - 2.8); c.lineTo(ax + 2.6, Y + 0.5); } else { c.moveTo(ax - 2.6, Y + h - 0.5); c.lineTo(ax, Y + h + 2.8); c.lineTo(ax + 2.6, Y + h - 0.5); }
    c.closePath(); c.fillStyle = P.cream; c.fill(); c.strokeStyle = P.line; c.lineWidth = 0.8; c.lineJoin = 'round'; c.stroke();
    u.round(X, Y, w, h, 5, P.cream, [P.line, 0.8]); c.beginPath(); if (below) { c.moveTo(ax - 2.2, Y + 0.9); c.lineTo(ax + 2.2, Y + 0.9); } else { c.moveTo(ax - 2.2, Y + h - 0.9); c.lineTo(ax + 2.2, Y + h - 0.9); } c.strokeStyle = P.cream; c.lineWidth = 1.2; c.stroke();
    L.forEach((l, i) => fit(l, X + w / 2, Y + (L.length > 1 ? 4.9 + i * 5.9 : h / 2), i ? 4.7 : 5.3, w - 6, i ? P.inkSoft : P.ink, 'center', {weight: i ? 700 : 800})); }
  const TOUR = {tap: 'Tap the sheep for wool!\nEvery tap counts', buy: 'Buy a little lamb\nIt makes wool for you', quest: 'Finish quests for wool', goal: 'Save up for a new fence',
    upgrades: 'Upgrades double your\nhelpers. Treat them!', gold: 'A gold sheep trots by!\nTap it for a treat', combo: 'Tap quickly to build\na cosy combo', festival: 'Festival time!\nWin it for a rosette', badges: 'Each badge adds a\nlittle extra wool'};
  const tourT = k => TX('tour.farm.' + k, TOUR[k] || '');
  let featQ = [], featT = 0;
  function tours(now, z, fl, bd) {
    if (modal) return; const tr = FK.tours();
    { const g = f('golden', null, now); if (g && g.first) { const q = evPos(g, z); pulse(q.x, q.y + (g.kind === 'star' ? 0 : 3), 10, now); } }   // 12.3 the first big event
    if (tr.indexOf('t:flock') < 0) { const s = fl[Math.min(5, fl.length - 1)]; if (s) { pulse(s.x, s.y - 5, 11, now); bubble(tourT('tap'), s.x, s.y + 3, true, now); } return; }   // until 10 taps (4.1 #8)
    if (tr.indexOf('t:buy') < 0) { const tb = U.farmTabs.helpers, b = tb && tb.tourAt && open && tab === 'helpers' ? tb.tourAt() : null; if (b) { pulse(b.x, b.y, 10, now); bubble(tourT('buy'), b.x, b.y + 7.5, true, now); return; } }
    else if (toasts.length && (tr.indexOf('t:quest') < 0 || tr.indexOf('t:goal') < 0)) return;   // the ribbon is under a toast: its tours wait
    else if (tr.indexOf('t:quest') < 0 && RB && RB.q) { const R = HUD.ribbon; pulse(R.x + 8.5, R.y + R.h / 2, 8, now); bubble(tourT('quest'), R.x + 8.5, R.y + R.h + 1, true, now); if (!goalT) goalT = now; if (now - goalT > 8000) { seen('t:quest'); goalT = 0; } return; }
    else if (tr.indexOf('t:goal') < 0) { if (RB && RB.kind === 'get' && RB.btn) { const b = RB.btn; pulse(b.x + b.w / 2, b.y + b.h / 2, 9, now); bubble(tourT('goal'), b.x + b.w / 2, b.y + b.h + 2, true, now); return; } }
    while (featQ.length && tr.indexOf('tf:' + featQ[0]) >= 0) featQ.shift();
    if (featQ.length) { const k = featQ[0]; if (!featT) featT = now; const tg = k === 'upgrades' ? z.tabs.find(r => r.id === k) : null;
      if (tg) { pulse(tg.x + tg.w / 2, tg.y + 11, 10, now); bubble(tourT(k), tg.x + tg.w / 2, tg.y - 2, false, now); }
      else if (k === 'badges') { const L = HUD.level; pulse(L.cx, L.cy, 10, now); bubble(tourT(k), L.cx, HUD.ribbon.y + HUD.ribbon.h + 1, true, now); }   // under the ribbon, never over it   // badges live behind the level star
      else if (k === 'festival') { const R = HUD.ribbon; pulse(R.x + 8.5, R.y + R.h / 2, 8, now); bubble(tourT(k), R.x + 8.5, R.y + R.h + 1, true, now); }
      else bubble(tourT(k), 65, 70, true, now);
      if (now - featT > 6000) { seen('tf:' + k); featQ.shift(); featT = 0; } return; }
    z.tabs.forEach(r => { if (bd[r.id] > 0 && !(open && tab === r.id) && tr.indexOf('tab:' + r.id) < 0) pulse(r.x + r.w / 2, r.y + 8, 10, now); });
  }
  // ---- cards over the farm: morning sack, basket, income, level, season, quest, dream flock (tabs open their own through FK.modal) ----
  const hm = s => { const m = Math.max(0, Math.floor(s / 60)); return m < 60 ? m + 'm' : Math.floor(m / 60) + 'h ' + (m % 60) + 'm'; };   // fix 6: 'Away 9h 0m', not a clock time
  function veil(x, k) { x.globalAlpha = 0.45 * k; x.fillStyle = P0.veil; x.fillRect(0, 0, B.W, B.H); x.globalAlpha = 1; u2().shade(P0.veil, 0.45 * k); }
  function cardFrame(now, t1, X, Y, W, H, x) { const k = cl((now - t1) / 220), s = 0.85 + 0.15 * (1 - (1 - k) * (1 - k)) + (k > 0.6 && k < 1 ? 0.03 * Math.sin((k - 0.6) / 0.4 * Math.PI) : 0);
    veil(x, k); const c = u2().ctx; c.save(); c.translate(X + W / 2, Y + H / 2); c.scale(s, s); c.translate(-X - W / 2, -Y - H / 2); stk(X, Y, W, H, 7.3, P0.cream, {hi: true, sh: 1.6}); return () => c.restore(); }
  const title = (s, cx, y, mw) => fit(s, cx, y, 7.3, mw, P0.ink, 'center', {weight: 900}), line2 = (s, cx, y, mw, sz) => fit(s, cx, y, sz || 5, mw, P0.inkSoft, 'center', {weight: 700});
  const CARD = {x: 12, y: 58, w: 106, h: 128}, CBTN = {x: 28, y: 160, w: 74, h: 20};
  function cta(st, icon, label, now, id) { const s = pScale(id || 'cta', now), cx = CBTN.x + CBTN.w / 2, cy = CBTN.y + CBTN.h / 2; AT.cta = {x: cx, y: cy};
    juice(id || 'cta', cx, cy, now, () => { const tc = pill(CBTN.x, CBTN.y, CBTN.w, CBTN.h, st, s); if (icon) ic(icon, label ? cx - 6 : cx, cy, 10); if (label) t(label, cx + 6, cy, 8, tc, 'center', {weight: 900}); }); }
  // the one morning card (mechanics fix 1): the sack (x2 when rested), the week's moons with the day's bonus, the new dream sheep, the rule
  function morningCard(m) { return {kind: 'morning', draw(x, now) { const P = P0, d = m.dream > 0, hh = 143 + (d ? 22 : 0), c = {x: 10, y: Math.round((B.H - hh) / 2 - 18), w: 110, h: hh}, q = cl((now - this.t - 200) / 800), b = Math.abs(Math.sin(now / 300)) * 1.5, end = cardFrame(now, this.t, c.x, c.y, c.w, c.h, x);
      this.c = c; let y = c.y; title(TX('morning.title', 'Good morning!'), 65, y + 10, c.w - 10); line2(TX('sack.away', 'Away {h}', {h: hm(m.away || 0)}), 65, y + 18.5, c.w - 10);
      if (m.rested) { const s = TX('sack.rested', 'Well rested x2'), w = Math.min(c.w - 12, u2().textW(s, {size: 5, weight: 900}) + 12); pill(65 - w / 2, y + 23, w, 9, 'buy'); ic('moonBack', 65 - w / 2 + 5, y + 27.5, 5.5); fit(s, 65 + 2, y + 27.5, 5, w - 12, P.btnInk, 'center', {weight: 900, out: P.leafSh}); }
      ic('woolSack', 65, y + 47 - b, 24); fit('+' + fmt(((m.sack || 0) + (m.welcome || 0)) * q * (2 - q)), 65, y + 66, 10, c.w - 10, P.ink, 'center', {weight: 900});
      y += 74; u2().round(c.x + 8, y, c.w - 16, 0.6, 0.3, P.track);
      const bo = m.bonus, mn = Math.max(0, Math.min(7, m.moons || 0)); fit(TX('morning.bonus', 'Daily bonus'), c.x + 8, y + 7, 5, 60, P.ink, 'left', {weight: 900});
      for (let i = 0; i < 7; i++) { const cx = c.x + 12 + i * 10.4, on = i < mn, td = i === mn - 1 && m.rested; disc(cx, y + 17 - (td ? 1.2 : 0), 4.2, on ? P.butter : P.creamSh, {sh: 0.5, lw: 0.6, line: td ? P.butterSh : undefined});
        alpha(on ? 1 : 0.35, () => ic('moon', cx, y + 17 - (td ? 1.2 : 0), 5.5)); }
      if (bo) { if (bo.kind === 'gold') ic('goldSheep', c.x + c.w - 12, y + 17, 10); else fit('+' + fmt(bo.n || 0), c.x + c.w - 6, y + 17, 5.3, 26, P.rate, 'right', {weight: 900}); }
      y += 26; if (d) { stk(c.x + 6, y, c.w - 12, 18, 8, P.card, {sh: 0.6}); disc(c.x + 15, y + 9, 6.3, P.night, {sh: 0}); ic('sleepSheep', c.x + 15, y + 9, 9.5);
        fit(TX('morning.dream', 'New dream sheep'), c.x + 24, y + 9, 5.3, 58, P.ink, 'left', {weight: 800}); fit('+' + Math.round((m.dreamPct || 0) * 100) + '%', c.x + c.w - 10, y + 9, 6, 22, P.rate, 'right', {weight: 900}); y += 22; }
      wrap(TX('morning.rule', 'A finished night gives a dream sheep\nand a double sack'), c.w - 12, 4.3, 700, 2).forEach((l, j) => fit(l, 65, y + 4 + j * 5.2, 4.3, c.w - 10, P.inkSoft, 'center', {weight: 700}));
      const bw = 70, bx = 65 - bw / 2, by = c.y + c.h - 22, s = pScale('cta', now); AT.cta = {x: 65, y: by + 9};
      juice('cta', 65, by + 9, now, () => { const tc = pill(bx, by, bw, 18, 'buy', s); ic('yarn', bx + 13, by + 9, 9); fit(TX('morning.collect', 'Collect'), 65 + 5, by + 9 + (s < 1 ? 0.7 : 0), 7, bw - 26, tc, 'center', {weight: 900, out: P.leafSh}); }, bw, 18);
      end(); },
    tap(p, now) { doPress('cta', now); const r = f('claimMorning', null, now) || {}; roll = {t: now, w0: shown, ms: F21.rollMs || 1500}; flyFrom(65, 100, 12); burst('sack', {x: 65, y: 100});
      for (let i = 0; i < Math.min(3, r.dream || 0); i++) walkers.push({t: now + 250 + i * 500, i});   // the new dream sheep walk out of the barn into the flock
      return 'close'; }}; }
  // income card (fix 2, 5): helpers' share, then every bonus from income(): dream sheep, season hats, badges, lucky dream sheep (taps)
  const IROW = {flock: ['sleepSheep', 'Dream sheep', 'farm.income.sheep'], hats: ['flowerCrown', 'Season hats', 'farm.income.hats'], badges: ['rosette', 'Badges', 'farm.income.badges'], lucky: ['goldSheep', 'Lucky dream sheep', 'farm.income.lucky']};
  function incomeCard() { const c = {x: 8, y: 26, w: 114, h: 206}, RH = 13; return {kind: 'rate', draw(x, now) { const P = P0, hs = f('helpers', []).filter(h => h.lvl > 0), tot = Math.max(1e-9, hs.reduce((a, h) => a + (h.rate || 0), 0)), inc = f('income', null, now), end = cardFrame(now, this.t, c.x, c.y, c.w, c.h, x);
      title(TX('farm.income.title', 'Wool income'), 65, c.y + 9, c.w - 10); ic('yarn', 48, c.y + 19, 8); fit(TX('farm.rate', '+{n}/s', {n: fmtR(f('rate', 0))}), 54, c.y + 19, 6.5, 50, P.rate, 'left', {weight: 900}); let y = c.y + 31;
      hs.slice(0, 8).forEach(h => { disc(c.x + 9, y, 5, P.creamSh, {sh: 0}); ic(HID[h.id] || h.id, c.x + 9, y, 7.5); fit(HN(h.id), c.x + 16, y - 2.4, 4.7, 52, P.ink, 'left');
        bar(c.x + 16, y + 1.4, 52, 2.6, (h.rate || 0) / tot, P.leaf); fit(fmtR(h.rate) + '/s', c.x + c.w - 5, y, 5, 36, P.ink, 'right', {weight: 900}); y += 12; });
      const rows = (inc && inc.rows) || [], y0 = c.y + c.h - 6 - rows.length * RH;
      rows.forEach((o, i) => { const ry = y0 + i * RH + RH / 2, d = IROW[o.id] || ['rosette', o.id, '']; stk(c.x + 4, ry - 5.8, c.w - 8, 11.6, 5.8, P.card, {sh: 0.5});
        ic(d[0], c.x + 11, ry, 7.5); fit(TX(d[2], d[1]) + (o.n ? ' x' + o.n : ''), c.x + 17, ry, 4.8, 58, P.ink, 'left');
        fit('+' + Math.round((o.pct || 0) * 100) + '%' + (o.taps ? ' ' + TX('farm.income.taps', 'taps') : ''), c.x + c.w - 7, ry, 5.3, 34, P.rate, 'right', {weight: 900}); if (o.id === 'flock') AT.flock = {x: c.x + 30, y: ry}; });
      this.y0 = y0; this.rows = rows; end(); },
    tap(p) { const i = Math.floor((p.y - (this.y0 || 0)) / RH), o = (this.rows || [])[i]; if (o && (o.id === 'flock' || o.id === 'lucky')) { FK.modal(flockCard()); return; } return 'close'; }}; }
  function flockCard() { return {kind: 'flock', draw(x, now) { const P = P0, c = {x: 10, y: 44, w: 110, h: 90}, fl = nFlock(), sv = B.save.get(), end = cardFrame(now, this.t, c.x, c.y, c.w, c.h, x);
      title(TX('farm.income.flock', 'Dream flock'), 65, c.y + 9, c.w - 10);
      for (let i = 0; i < 12; i++) { const X = c.x + 12 + (i % 6) * 17.2, Y = c.y + 24 + Math.floor(i / 6) * 19;
        disc(X, Y, 7, fl[i] ? P.card : P.creamSh, {sh: 0.6, lw: 0.6}); if (fl[i]) ic('sleepSheep', X, Y, 10, fl[i].cap); else alpha(0.3, () => ic('sleepSheep', X, Y, 10, 'off')); }
      ic('goldSheep', c.x + 12, c.y + 70, 9); for (let i = 0; i < 20; i++) u2().round(c.x + 22 + (i % 10) * 8, c.y + 66 + Math.floor(i / 10) * 5.5, 6, 4, 2, i < (sv.gold || 0) ? P.butter : P.track);
      end(); }, tap: () => 'close'}; }   // no scarves (the Director's pick, Q4)
  // level sheet (4.1 #3, #14): the farm level, what the next level opens, then every badge (scrolls)
  function levelCard() { const c = {x: 4, y: 26, w: 122, h: 216}, GT = 84; return {kind: 'level', scroll: true, s: 0, draw(x, now) {
      const P = P0, lv = f('level', 1), xp = f('xp', {xp: 0, at: 0, next: null}), end = cardFrame(now, this.t, c.x, c.y, c.w, c.h, x), sf = fs();
      if (sf && sf.bSeen !== (sf.ach || []).length) { sf.bSeen = (sf.ach || []).length; B.save.set({farm: sf}); }   // opening it sees the new badges
      let tl = TX('farm.level', 'Farm level {n}', {n: lv}); if (!/[a-z]/i.test(tl)) tl = fill('Farm level {n}', {n: lv}); title(tl, 65, c.y + 9, c.w - 10);
      disc(c.x + 17, c.y + 29, 10.5, P.butter, {sh: 1}); ic('levelStar', c.x + 17, c.y + 29, 15); starNum(lv, c.x + 17, c.y + 29.6, 6.5);
      bar(c.x + 32, c.y + 25.5, c.w - 40, 4.6, xp.next ? (xp.xp - xp.at) / Math.max(1, xp.next - xp.at) : 1, P.leaf);
      t(xp.next ? fmt(xp.xp - xp.at) + '/' + fmt(xp.next - xp.at) : 'Max', c.x + c.w - 8, c.y + 35, 4.7, P.inkSoft, 'right', {weight: 800});
      const nl = f('nextLevel', null), L = nl ? (nl.helpers || []).map(id => [HID[id] || id, HN(id)]).concat((nl.feat || []).map(k => [FID[k] || k, FNAME(k)])) : [];   // fix 6: what the next level opens
      if (nl && L.length) { fit(TX('farm.levelNext', 'Next level opens'), c.x + 8, c.y + 44, 4.7, 60, P.inkSoft, 'left', {weight: 700});
        L.slice(0, 3).forEach((o, i) => { const X = c.x + 13 + i * 38; disc(X, c.y + 53, 5.3, P.card, {sh: 0.5, lw: 0.6}); ic(o[0], X, c.y + 53, 7.5); fit(o[1], X + 7, c.y + 53, 4.3, 29, P.ink, 'left', {weight: 800}); }); }
      const tb = U.farmTabs.badges, ct = tb && tb.count ? tb.count() : {n: 0, m: 0}; u2().round(c.x + 6, c.y + 60, c.w - 12, 0.6, 0.3, P.track);
      fit(TX('tab.badges', 'Badges'), c.x + 8, c.y + 69, 6, 60, P.ink, 'left', {weight: 900}); ic('rosette', c.x + c.w - 36, c.y + 69, 7);
      fit(TX('farm.badge.count', '{n} of {m}', {n: ct.n, m: ct.m}), c.x + c.w - 8, c.y + 69, 5, 28, P.inkSoft, 'right', {weight: 800});
      const a = {x: c.x + 3, y: c.y + GT, w: c.w - 6, h: c.h - GT - 4}; this.a = a; const u = u2().ctx; u.save(); u.beginPath(); u.rect(a.x - 2, a.y - 2, a.w + 4, a.h + 2); u.clip();
      let ch = 0; try { ch = tb && tb.grid ? tb.grid(now, {x: a.x, y: a.y + 1 - this.s, w: a.w, h: a.h, top: a.y}, P) : 0; } finally { u.restore(); }
      this.max = Math.max(0, ch + 1 - a.h); if (this.s > this.max) this.s = this.max;
      if (this.max > 0) { const k = a.h / (ch + 1), sy = a.y + (a.h - a.h * k) * (this.s / this.max); u2().round(c.x + c.w - 2.6, sy, 1.2, a.h * k, 0.6, P.track); }
      end(); },
    tap(p, now) { const a = this.a, tb = U.farmTabs.badges; if (!inR(p, c)) return 'close';
      if (a && p.y >= a.y && tb && tb.gridTap && tb.gridTap({x: p.x, y: p.y + this.s}, {x: a.x, y: a.y + 1, w: a.w}, this)) return; }}; }
  // Goals sheet (4.2, fix 5): the season, the three quests, the festival as a fourth (its reward: the season hat, +10% for good), the next prize; sized to fit
  function goalsSheet() { const c = {x: 4, y: 43, w: 122, h: 0}, QH = 23; let L = {};
    const lay = now => { const qs = qAll(now), y0 = c.y + 17, sh = 18, qy = y0 + sh + 4, g = f('goal', null), fe = qs.find(q => q.id === 'festival');
      const py = qy + qs.length * QH + (fe ? 7 : 0) + 1; c.h = Math.min(201, py - c.y + (g ? 26 : 4)); L = {qs, y0, sh, qy, py, g}; };
    return {kind: 'goals', draw(x, now) { lay(now); const P = P0, s = f('season', {id: 'spring', day: 1, daysLeft: 6}, now), end = cardFrame(now, this.t, c.x, c.y, c.w, c.h, x);
      title(TX('goals.title', 'Goals'), 65, c.y + 9, c.w - 10);
      stk(c.x + 4, L.y0, c.w - 8, L.sh, 7, P.card, {sh: 0.8}); disc(c.x + 13, L.y0 + 9, 6.3, P.butter, {sh: 0}); ic(SID(s.id), c.x + 13, L.y0 + 9, 9);   // the season (tap: its card)
      fit(T('seasons', s.id) || SDEF[s.id] || s.id, c.x + 22, L.y0 + 9, 5.7, 55, P.ink, 'left', {weight: 900}); fit(daysT(s), c.x + c.w - 9, L.y0 + 9, 4.7, 36, P.inkSoft, 'right', {weight: 700}); AT.season = {x: 40, y: L.y0 + 9};
      L.qs.forEach((q, i) => { const fq = q.id === 'festival', y = L.qy + i * QH, rh = QH - 3 + (fq ? 7 : 0), cy = y + (fq ? 8.5 : rh / 2), dn = !!q.done && !q.claimed;
        stk(c.x + 4, y, c.w - 8, rh, 7, dn ? P.butter : P.card, {sh: 0.8, line: fq ? P.butterSh : undefined});
        disc(c.x + 14, cy, 7.3, P.cream, {sh: 0}); ring(c.x + 14, cy, 6.4, q.claimed ? 1 : qRatio(q, now), dn ? P.butterSh : P.leaf, 1.1); ic(qIcon(q), c.x + 14, cy, 9.5);
        fit(qName(q), c.x + 25, cy - 2.4, 5.2, 58, P.ink, 'left', {weight: 800});
        if (q.claimed) ic('tick', c.x + c.w - 15, cy, 8);
        else if (dn) { pill(c.x + c.w - 42, cy - 5.5, 34, 11, 'buy'); fit(TX('goal.claim', 'Claim'), c.x + c.w - 25, cy, 5.3, 30, P.btnInk, 'center', {weight: 900, out: P.leafSh}); }
        else { bar(c.x + 25, cy + 2.6, 56, 2.8, qRatio(q, now), P.leaf); fit(qProg(q, now), c.x + c.w - 9, cy, 5, 28, P.ink, 'right', {weight: 900}); }
        if (fq) { const hn = T('keepsakes', q.season) || q.hat || ''; ic(KID[q.season] || 'rosette', c.x + 27, y + 19.5, 6); fit(TX('farm.quest.hat', '{hat}: +10% wool for good', {hat: hn}), c.x + 31.5, y + 19.5, 4.4, c.w - 40, P.rate, 'left', {weight: 800}); AT.fest = {x: 65, y: cy}; }
        AT['quest:' + i] = {x: c.x + 40, y: cy}; });
      const g = L.g; if (g) { const cy = L.py + 11, nm = T('prizes', g.id) || g.id, can = (g.share || 0) >= 1; stk(c.x + 4, L.py, c.w - 8, 22, 7, P.card, {sh: 0.8});
        disc(c.x + 14, cy, 7.5, P.rose, {sh: 0}); ic('gift', c.x + 14, cy, 10);
        const eta = can ? null : f('goalEta', null, now), ew = eta ? etaTag(eta, c.x + c.w - 9, cy - 4, P) : 0;
        fit(can ? TX('goal.ready', '{name} is ready', {name: nm}) : TX('farm.goal', 'Next prize: {name}', {name: nm}), c.x + 25, cy - 4, 5.3, c.w - 36 - ew, can ? P.x2 : P.ink, 'left', {weight: 800});
        bar(c.x + 25, cy + 2.4, 56, 3.4, g.share, P.leaf); ic('yarn', c.x + c.w - 30, cy + 4, 5.5); fit(fmt(g.cost), c.x + c.w - 26, cy + 4, 4.6, 20, P.ink, 'left', {weight: 900}); AT.prize = {x: 65, y: cy}; }
      end(); },
    tap(p, now) { lay(now); if (!inR(p, c)) return 'close';
      if (p.y >= L.y0 && p.y < L.y0 + L.sh) { FK.modal(seasonCard()); return; }
      const i = Math.floor((p.y - L.qy) / QH), q = p.y >= L.qy ? L.qs[Math.min(i, L.qs.length - 1)] : null;
      if (q && p.y < L.py) { doPress('q' + i, now); const fq = q.id === 'festival', cy = L.qy + L.qs.indexOf(q) * QH + 10;
        if (fq) { if (q.done && !q.claimed && f('claimFestival', 0, now)) { burst('festival', {x: 65, y: cy, stamp: 'rosette'}); pop(65, cy - 8, '+10%', {k: 2, col: P0.butter}); return; } FK.modal(seasonCard()); return; }
        const qi = L.qs.indexOf(q); if (q.done) { const n = f('claimQuest', 0, qi, now); if (n) { flyFrom(c.x + c.w - 25, cy, 6); burst('quest', {x: c.x + c.w - 25, y: cy}); } return; }
        FK.modal(questCard(qi)); return; }
      if (L.g && p.y >= L.py && p.y < L.py + 22) { setTab('prizes', true); const pr = U.farmTabs.prizes; if (pr && pr.scrollTo) scr.prizes = pr.scrollTo(L.g.id); return 'close'; }
      return 'close'; }}; }
  function questCard(i) { const c = {x: 14, y: 50, w: 102, h: 96}; return {kind: 'quest', draw(x, now) { const P = P0, q = f('quests', [])[i] || {}, k = qk(q.id)[0], end = cardFrame(now, this.t, c.x, c.y, c.w, c.h, x);
      title(T('quests', k) || qTag(q.id), 65, c.y + 9, c.w - 32); line2(qGoal(q), 65, c.y + 17.5, c.w - 10);
      if (!q.done) { const ok = f('canReroll', false, i, now), w = f('rerollWait', 0, i, now), rx = c.x + c.w - 10, ry = c.y + 9;   // 12.2.2 reroll: free once, then every 10 min
        juice('reroll', rx, ry, now, () => alpha(ok ? 1 : 0.45, () => { disc(rx, ry, 6, P.cream, {sh: 0.6}); rerollIc(rx, ry, 8.5, P.ink); }), 13);
        if (!ok && w > 0) t(String(Math.ceil(w / 60000)), rx + 5, ry + 5.2, 4.3, P.ink, 'center', {weight: 900, out: P.cream}); }   // minutes left
      disc(65, c.y + 38, 12, P.card, {sh: 0.8}); ring(65, c.y + 38, 10.5, (q.n || 0) / Math.max(1, q.goal || 1), P.leaf, 1.6); ic(QID(q.h ? q.id + ":" + q.h : q.id), 65, c.y + 38, 14);
      fit(k === 'combo' && q.h ? (q.done ? q.h : Math.min(q.h, f('combo', {n: 0}, now).n)) + '/' + q.h : fmt(Math.min(q.n || 0, q.goal || 0)) + '/' + fmt(q.goal || 0), 65, c.y + 59, 7, c.w - 10, P.ink, 'center', {weight: 900});
      const rs = TX('farm.quest.reward', '+{n} wool', {n: fmt(q.reward || 0)}), rw = Math.min(c.w - 16, u2().textW(rs, {size: 5.3, weight: 900}) + 16);
      pill(65 - rw / 2, c.y + 72, rw, 13, q.done ? 'buy' : 'claim'); ic('yarn', 65 - rw / 2 + 7, c.y + 78.5, 7); fit(rs, 65 + 4, c.y + 78.5, 5.3, rw - 16, q.done ? P.btnInk : P.ink, 'center', {weight: 900}); end(); },
    tap(p, now) { const q = f('quests', [])[i];
      if (q && !q.done && Math.hypot(p.x - (c.x + c.w - 10), p.y - (c.y + 9)) < 8) { if (f('canReroll', false, i, now)) { doPress('reroll', now); f('rerollQuest', false, i, now); burst('quest', {x: c.x + c.w - 10, y: c.y + 9}); } return; }
      if (q && q.done && p.y >= c.y + 68 && p.y < c.y + 90) { const n = f('claimQuest', 0, i, now); if (n) { flyFrom(65, c.y + 78, 6); burst('quest', {x: 65, y: c.y + 60}); } } return 'close'; }}; }
  const SEASONS = (F21.year && F21.year.seasons) || ['spring', 'summer', 'autumn', 'winter'];
  function seasonCard() { const c = {x: 10, y: 34, w: 110, h: 168}, FY = 98; return {kind: 'season', draw(x, now) { const P = P0, s = f('season', {id: 'spring', day: 1, daysLeft: 6}, now), sv = fs() || {}, end = cardFrame(now, this.t, c.x, c.y, c.w, c.h, x);
      title(T('seasons', s.id) || SDEF[s.id] || s.id, 65, c.y + 9, c.w - 10); line2(daysT(s), 65, c.y + 17.5, c.w - 10);
      const cx = 65, cy = c.y + 50; u2().circle(cx, cy, 18, null, [P.track, 1.6]);
      SEASONS.forEach((id, i) => { const a = -Math.PI / 2 + i * Math.PI / 2, X = cx + 18 * Math.cos(a), Y = cy + 18 * Math.sin(a), on = id === s.id;
        disc(X, Y, on ? 8 : 6.3, on ? P.butter : P.creamSh, {sh: 0.8}); alpha(on ? 1 : 0.55, () => ic(SID(id), X, Y, on ? 11 : 8.5)); });
      const D = (F21.year && F21.year.days) || 7; for (let i = 0; i < D; i++) u2().circle(cx - (D - 1) * 3.4 + i * 6.8, cy + 29.5, 1.6, i < s.day ? P.leaf : P.track, [P.line, 0.4]);
      const fe = f('festival', null, now), fy = c.y + FY;
      if (fe) { const dn = fe.done && !fe.claimed; stk(c.x + 5, fy - 10, c.w - 10, 20, 9, dn ? P.butter : P.card, {sh: 0.8});
        disc(c.x + 15, fy, 6.5, P.cream, {sh: 0}); ring(c.x + 15, fy, 5.6, fe.claimed ? 1 : (fe.n || 0) / Math.max(1, fe.goal || 1), P.leaf, 1); ic('rosette', c.x + 15, fy, 8);
        fit(qGoal({id: 'festival', kind: fe.kind, goal: fe.goal}), c.x + 25, fy - 3.4, 5, c.w - 50, P.ink, 'left');
        if (fe.claimed) ic('tick', c.x + c.w - 14, fy, 9); else { bar(c.x + 25, fy + 2.2, 50, 3.4, (fe.n || 0) / Math.max(1, fe.goal || 1), dn ? P.butterSh : P.leaf); fit(fmt(Math.min(fe.n || 0, fe.goal || 0)) + '/' + fmt(fe.goal || 0), c.x + c.w - 8, fy, 4.7, 22, P.ink, 'right', {weight: 900}); }
        AT.fest = {x: 65, y: fy}; }
      const ry = c.y + 124, n = sv.ros || 0; ic('flowerCrown', c.x + 12, ry, 9); fit(TX('farm.income.hats', 'Season hats') + ' x' + n, c.x + 20, ry, 5.3, 60, P.ink, 'left', {weight: 800});   // a hat is the +10% rosette (fix 5)
      t('+' + Math.round(n * ((F21.year && F21.year.rosK) || 0.1) * 100) + '%', c.x + c.w - 6, ry, 6, P.rate, 'right', {weight: 900});
      const ks = f('keepsakes', [], now); ks.slice(-6).forEach((k, i) => { const X = c.x + 14 + i * 16.5, Y = c.y + 148; disc(X, Y, 6.5, k.worn ? P.butter : P.card, {sh: 0.6, lw: 0.6}); ic(KID[k.season] || k.kind, X, Y, 9); });
      end(); },
    tap(p, now) { const fe = f('festival', null, now), fy = c.y + FY; if (fe && fe.done && !fe.claimed && p.y >= fy - 11 && p.y < fy + 11) { if (f('claimFestival', 0, now)) { burst('festival', {x: 65, y: fy, stamp: 'rosette'}); pop(65, fy - 10, '+', {k: 3, col: P0.butter}); } return; } return 'close'; }}; }
  FK.seasonCard = seasonCard; FK.levelCard = levelCard;
  // ---- the screen ----
  U.farm = {
    cap: now => B.idleCap ? B.idleCap(now) : 0,   // Theo: 30 fps when untouched (BB.idleCap)
    enter(now) { t0 = now; open = true; tab = 'helpers'; scr = {}; pops = []; tufts = []; flies = []; bursts = []; toasts = []; poof = {}; modal = null; queue = []; drag = null; mdrag = null; goalT = 0; lastTap = 0; runT = 0; RB = null; toastT = -1e9; walkers = [];
      shown = fs() ? fs().wool : 0; roll = null; lastPart = part(now);
      const s = fs(); if (s && s.bSeen == null) { s.bSeen = (s.ach || []).length; B.save.set({farm: s}); }   // older saves: no flood of old badges
      const m = f('morning', null, now), thr = Math.max(1, f('rate', 0) * 30);   // real time away only: a quick leave-and-return is collected silently
      if (m && ((m.sack >= thr && m.away >= 60) || m.bonus || m.welcome > 0 || m.dream > 0)) queue.push(morningCard(m)); else f('claimMorning', null, now);
      const h = U.farmTabs.helpers; if (h && h.scrollTo) scr.helpers = h.scrollTo(); },
    state: () => ({open, tab, modal: modal ? modal.kind : null, queue: queue.length, scroll: scr[tab] || 0, max: maxS[tab] || 0, pops: pops.length, combo: !!lastTap && Date.now() - lastTap < 1750}),
    zones: () => Z(open), hud: HUD, panelArea: () => PA, flockNow: () => flock(Date.now()), at: k => AT[k] || null,
    draw(x, now) {
      if (B.night.stage() !== 'farm') return;   // the farm never draws outside its own stage
      if (!modal && queue.length) FK.modal(queue.shift());
      if (!(modal && modal.kind === 'morning')) f('tick', 0, now);   // the time away stays unpaid until the morning card is collected
      const z = Z(open), P = pal(now), w = fs() ? fs().wool : 0; P0 = P; AT = {};
      if (roll) { const k = Math.min(1, (now - roll.t) / roll.ms); shown = roll.w0 + (w - roll.w0) * (1 - Math.pow(1 - k, 3)); if (k >= 1) roll = null; }
      else shown = Math.abs(w - shown) < 1 ? w : shown + (w - shown) * 0.25;   // rolls toward the real count, never jumps
      lastPart = part(now);   // fix 4: no toast at the day / night switch (the sky shows it)
      if (modal && modal.full) { modal.draw(x, now); U.fadeIn(x, t0, now); return; }   // the prize preview owns the whole screen
      const fl = flock(now), art = scene(x, now, z, fl); x.save(); x.beginPath(); x.rect(0, z.field.y0, B.W, z.field.y1 - z.field.y0); x.clip();
      if (!art) fl.map((s, i) => [s, i]).sort((a, b) => a[0].y - b[0].y).forEach(q => sheep(x, q[0], q[1], now));
      drawEvents(x, now, z, art); x.restore();
      if (!art && ring0 && now - ring0.t < 150) alpha(1 - (now - ring0.t) / 150, () => { const c = u2().ctx; c.strokeStyle = P.wool; c.lineWidth = 1; c.beginPath(); c.ellipse(ring0.x, ring0.y - 4, 11, 8, 0, 0, 7); c.stroke(); });
      goldRing(now, z); hud(now); ribbon(now, z);
      if (open) panel(now, z); else PA = null;
      const bd = badges(); tabBar(now, z, bd);
      bub1 = bub0; bub0 = null; fx(x, now); tours(now, z, fl, bd);
      if (modal) modal.draw(x, now);
      U.fadeIn(x, t0, now); u2().shade('#000', 1 - Math.min(1, (now - t0) / (U.FADE || 700)));
    },
    tap(p, now, id) {
      if (modal) { if (modal.scroll) { mdrag = {id, y0: p.y, s0: modal.s || 0, moved: false, p, m: modal}; return; }   // a scrolling sheet acts on up
        if (modal.tap(p, now) === 'close') modal = null; return; }
      const z = Z(open), H = HUD;
      if (hit(p, H.back)) { doPress('back', now); B.sound && B.sound.farm && B.sound.farm(false); B.night.go(U.menu ? 'menu' : 'pick'); return; }   // back to the main menu
      if (hit(p, H.wool)) { doPress('wool', now); FK.modal(incomeCard()); return; }
      if (hit(p, H.level)) { doPress('level', now); seen('tf:badges'); FK.modal(levelCard()); return; }
      const tb = z.tabs.find(r => inR(p, r)); if (tb) { doPress('tab:' + tb.id, now); setTab(tb.id); return; }
      if (inR(p, z.goal, 1)) { ribbonTap(p, now); return; }
      if (open && inR(p, z.panel)) { drag = {id, y0: p.y, s0: scr[tab] || 0, moved: false, p}; return; }
      if (p.y < z.field.y0 || p.y >= z.field.y1) return;
      if (tapEvents(p, now, z)) return;
      const fl = flock(now); let r = f('tap', 0, now, p.x, p.y); if (typeof r === 'number') r = {n: r, crit: false, combo: 0, sheep: -1};
      if (!r || !(r.n > 0)) return; taps++; if (taps >= 10) seen('t:flock'); if (!lastTap || now - lastTap >= 1750) runT = now; lastTap = now;
      let si = SPOT ? -1 : r.sheep; if (si == null || si < 0 || si >= fl.length) { si = -1; let d = 16; fl.forEach((s, i) => { const q = Math.hypot(s.x - p.x, s.y - 5 - p.y); if (q < d) { d = q; si = i; } }); }
      const s = si >= 0 ? fl[si] : null, cx = s ? s.x : p.x, cy = s ? s.y - 6 : p.y, c = f('combo', {tier: 0}), nT = s ? 3 + Math.min(2, c.tier || 0) : 1;
      if (s) { sq[si] = now; ring0 = {x: s.x, y: s.y, t: now, i: si}; }
      for (let i = 0; i < (r.crit ? 10 : nT); i++) { const a = Math.random() * Math.PI * 2; tufts.push({x: cx, y: cy, vx: Math.cos(a), vy: Math.sin(a) - 0.6, t: now}); }
      pop(cx, cy - 6, '+' + fmt(r.n), r.crit ? {k: 3, col: P0.butter, n: r.n, crit: true} : {k: 2, n: r.n});
      if (r.crit) { burst('crit', {x: cx, y: cy}); if (si >= 0) poof[si] = now; pop(cx, cy - 22, TX('farm.crit', 'Super fluff!'), {k: 1.5, col: P0.butter}); }
      if (taps % 5 === 0) flyFrom(cx, cy, 1);
    },
    move(p, now, id) { if (mdrag && mdrag.id === id) { const d = p.y - mdrag.y0; if (Math.abs(d) > 3) mdrag.moved = true; if (mdrag.moved) mdrag.m.s = Math.max(0, Math.min(mdrag.m.max || 0, mdrag.s0 - d)); return; }
      if (!drag || drag.id !== id) return; const d = p.y - drag.y0; if (Math.abs(d) > 3) drag.moved = true;
      if (drag.moved) scr[tab] = Math.max(0, Math.min(maxS[tab] || 0, drag.s0 - d)); },
    up(p, now, id) { if (mdrag && mdrag.id === id) { const d = mdrag; mdrag = null; if (!d.moved && modal === d.m && modal.tap(d.p, now) === 'close') modal = null; return; }
      if (!drag || drag.id !== id) return; const d = drag; drag = null; if (d.moved) return;
      const tb = U.farmTabs[tab], a = PA; if (!tb || !a) return;
      if (d.p.y < a.y) { if (tb.headTap) tb.headTap(d.p, now); return; }
      if (tb.tap) tb.tap({x: d.p.x, y: d.p.y + (scr[tab] || 0)}, now, a);
    }
  };
  // big moments: a centred burst with a stamp (never a full-screen flash)
  const onF = () => B.night.stage() === 'farm';
  B.on('milestone', e => { if (!onF()) return; burst('milestone', {stamp: HID[e && e.id] || (e && e.id), s: 'x2'}); toast(TX('toast.milestone', '{helper}: x2 wool!', {helper: HN(e && e.id)}), '', HID[e && e.id]); });
  B.on('level', e => { if (!onF()) return; const fe = (e && e.feat) || []; burst('level', {stamp: 'levelStar', s: String((e && e.lvl) || '')});
    const tt = TX2('toast.level', 'Farm level {n}!\n{feature} unlocked', {n: (e && e.lvl) || '', feature: fe.length ? fe.map(FNAME).join(', ') : ''}); toast(tt[0], fe.length ? tt[1] : '', 'levelStar');
    const TK = {golden: 'gold', upgrades: 'upgrades', festival: 'festival'}; fe.forEach(k => { if (TK[k] && featQ.indexOf(TK[k]) < 0) featQ.push(TK[k]); });
    if ((e && e.lvl) === ((F21.feat && F21.feat.combo) || 2) && featQ.indexOf('combo') < 0) featQ.push('combo'); });
  B.on('ach', e => { if (!onF()) return; burst('ach', {stamp: 'rosette', y: 70}); const n = (e && e.n) || 1;
    const tt = n > 1 ? TX2('toast.badges', '{n} new badges\nEach adds a little wool', {n}) : TX2('toast.badge', '{name}\nBadge earned!', {name: T('badges', e && e.id)}); toast(tt[0], tt[1], 'rosette', 'badges', n);
    if (featQ.indexOf('badges') < 0) featQ.push('badges'); });
  B.on('prize', e => { if (!onF()) return; burst('prize', {stamp: 'gift'}); const tt = TX2('toast.prize', '{name}\nNow in your bed tonight', {name: T('prizes', e && e.id) || (e && e.id)}); toast(tt[0], tt[1], 'gift'); });
  B.on('season', e => { if (!onF()) return; burst('season', {stamp: SID(e && e.id)}); const tt = TX2('toast.season', '{season} is here!\nNew festival', {season: T('seasons', e && e.id) || SDEF[e && e.id] || ''}); toast(tt[0], f('feature', false, 'festival') ? tt[1] : '', SID(e && e.id)); });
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

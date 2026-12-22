// Baa-ck to Bed: ui/farm.js, the Sleepy Sheep Farm screen (spec 10.2, 10.6). Programmer B. Stage 'farm' (BB.night.go), opened only from pick.
// Icons only. HUD: back moon, wool ball + count (fmt) and wool/s. Meadow: barn, helpers, grazing dream sheep; tap the grass for a tuft and "+n".
// Tabs: helpers, fields and fences, flock -> drill-down sheets; tap outside closes. Morning card shows farm.pend (BB.farm.open), tap collects.
// Tours (save.farm.tours): 'intro' three dim pulses on the first visit (grass, helpers tab, fields tab); 'unlock' one pulse on the fields tab
//   at the first affordable unlock, until that sheet opens.
// Art hooks, each used when present (else dim fallback shapes): BB.farmart.draw(ctx, {now, look, own, flock, gold, scarves})  the meadow,
//   barn and helper sprites; look 'day' | 'dusk' | 'purple' (19:00 / 21:00 local, TUNE.farm.eve); BB.farmart.tuft(ctx, x, y, a);
//   BB.farmart.icon(name, ctx, x, y, a): wool rate moon helpers fields flock lamb dog wheel mill loom fleece cap scarf rested barn barnShut;
//   BB.farmart.L {hud, tabs} layout, pal(now).ink for text on the meadow; BB.farmart.tile(ctx, kind, id, x, y, w, h) a sleep-scene tile (optional).
(function (B) {
  const U = B.ui, FT = B.TUNE.farm, F = () => B.farm, fs = () => B.save.get().farm, FA = () => B.farmart || {};
  const FL = (B.farmart && B.farmart.L) || {}, H0 = FL.hud || {}, HUD = {back: Object.assign({r: 11}, H0.back || {x: 12, y: 14}), wool: H0.wool || {x: 34, y: 11}, rate: H0.rate || null};
  const TABS = (FL.tabs || [{id: 'helpers', x: 30, y: 248}, {id: 'fields', x: 65, y: 248}, {id: 'flock', x: 100, y: 248}]).map(o => ({k: o.id, x: o.x, y: o.y, r: 14}));
  const GRASS = {y0: 112, y1: 230}, SH = {x: 6, y: 32, w: 118, h: 196};
  let t0 = 0, tufts = [], sheet = '', shT = 0, card = null, fly = null, pv = null, tour = 0;
  U.FARM = {hud: HUD, tabs: TABS, grass: GRASS, sheet: SH};
  // ---- small helpers ----
  const IC = {}, has = n => { const f = FA().icon; if (typeof f !== 'function') return false; if (IC[n] != null) return IC[n];
    try { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); f(n, g, 16, 16, 1);
      const d = g.getImageData(0, 0, 32, 32).data; let s = 0; for (let i = 3; i < d.length; i += 4) s += d[i]; return (IC[n] = s > 0); } catch (e) { return (IC[n] = false); } };
  const GL = {k: [4, 5, 6, 5, 5], M: [5, 7, 7, 5, 5], B: [6, 5, 6, 5, 6], '+': [0, 2, 7, 2, 0]};
  const txt = (x, s, cx, y, k, col, a) => { s = String(s); k = k || 1; let px = Math.round(cx - (s.length * 4 * k - k) / 2);
    x.globalAlpha = a == null ? 1 : a; x.fillStyle = col;
    for (const c of s) { if (GL[c]) GL[c].forEach((r, j) => { for (let i = 0; i < 3; i++) if (r >> (2 - i) & 1) x.fillRect(px + i * k, y + j * k, k, k); });
      else { x.save(); x.translate(px, y); x.scale(k, k); U.digits(x, c, 0, 0); x.restore(); } px += 4 * k; }
    x.globalAlpha = 1; };
  const look = now => { const h = new Date(now).getHours(), E = FT.eve; return h >= E.purple || h < FT.lockHour ? 'purple' : h >= E.dusk ? 'dusk' : 'day'; };
  const scarves = () => typeof F().scarves === 'function' ? F().scarves() : Math.floor((B.save.get().caps || 0) / FT.scarfCaps);
  const ink = now => { const A = FA(); try { if (typeof A.ink === 'function') return A.ink(now) || DAY.ink; if (typeof A.pal === 'function') return A.pal(now).ink || DAY.ink; } catch (e) {} return DAY.ink; };   // text over the meadow
  const flock = () => typeof B.flock === 'function' ? B.flock() : [];
  const ring = (x, cx, cy, r, k) => { x.globalAlpha = 0.35 * k; x.strokeStyle = '#2e3260'; x.lineWidth = 1; x.beginPath(); x.arc(cx, cy, r + 3 * k, 0, 7); x.stroke(); x.globalAlpha = 1; };
  const breath = (now, ms) => 0.5 - 0.5 * Math.cos((now % ms) / ms * 2 * Math.PI);
  // ---- fallback palette and sprites (max channel <= 0x90, luma <= 0x70, nothing bright) ----
  const DAY = {zen: '#545c6e', mid: '#5a6272', hor: '#606674', ground: '#3c4c44', hill: '#44544a', barn: '#4a3a44', roof: '#3a2e3e', wool: '#6a6c74', woolSh: '#56586a', dark: '#2a2e3e', ink: '#6a6e86', ui: '#262a40'};
  function palOf(lk) {
    if (lk === 'day' || !B.skyAt) return DAY;
    const s = B.skyAt(lk === 'dusk' ? 0 : 0.35, (B.PAL && B.PAL.meadow) || {sky: '#0b0d1e', skyLo: '#0d1024', ground: '#141834'}), m = B.mix;
    return Object.assign({}, DAY, {zen: s.zen, mid: s.mid, hor: s.hor, ground: s.ground, hill: m(s.ground, s.hor, 0.3), barn: m(DAY.barn, s.ground, 0.5),
      roof: m(DAY.roof, s.ground, 0.5), wool: m(DAY.wool, s.mid, 0.4), woolSh: m(DAY.woolSh, s.mid, 0.4)}); }
  function blob(x, cx, cy, P, s) { x.fillStyle = P.woolSh; x.fillRect(cx - 4 * s, cy - 3 * s, 8 * s, 3 * s); x.fillStyle = P.wool; x.fillRect(cx - 3 * s, cy - 4 * s, 6 * s, 3 * s);
    x.fillStyle = P.dark; x.fillRect(cx + 3 * s, cy - 4 * s, 2 * s, 2 * s); x.fillRect(cx - 3 * s, cy, s, s); x.fillRect(cx + 2 * s, cy, s, s); }
  function ownScene(x, now, lk) {
    const P = palOf(lk), o = fs().own;
    x.globalAlpha = 1; x.fillStyle = P.zen; x.fillRect(0, 0, B.W, 60); x.fillStyle = P.mid; x.fillRect(0, 60, B.W, 30); x.fillStyle = P.hor; x.fillRect(0, 90, B.W, 22);
    x.fillStyle = P.hill; x.beginPath(); x.ellipse(96, 118, 60, 16, 0, Math.PI, 0); x.fill(); x.fillStyle = P.ground; x.fillRect(0, 112, B.W, B.H - 112);
    x.fillStyle = P.roof; x.beginPath(); x.moveTo(2, 118); x.lineTo(20, 104); x.lineTo(38, 118); x.fill(); x.fillStyle = P.barn; x.fillRect(5, 118, 30, 22);
    x.fillStyle = P.dark; x.fillRect(16, 126, 8, 14);
    if (o.loom) { const lx = 70 + 10 * Math.sin(now / 9000); x.fillStyle = P.wool; x.globalAlpha = 0.6; x.fillRect(lx - 9, 40, 18, 5); x.fillRect(lx - 6, 37, 12, 3);
      x.fillStyle = P.dark; for (let i = 0; i < Math.min(o.loom, 10); i++) x.fillRect(lx - 8 + i * 2, 46, 1, 2 + i % 2); x.globalAlpha = 1; }
    if (o.mill) { x.fillStyle = P.barn; x.fillRect(100, 92, 4, 14); const a = now / 6000; x.strokeStyle = P.woolSh; x.lineWidth = 1;
      for (let i = 0; i < 4; i++) { const t = a + i * Math.PI / 2; x.beginPath(); x.moveTo(102, 92); x.lineTo(102 + 8 * Math.cos(t), 92 + 8 * Math.sin(t)); x.stroke(); } }
    if (o.wheel) { const a = now / 5000; x.strokeStyle = P.woolSh; x.lineWidth = 1; x.beginPath(); x.arc(44, 132, 5, 0, 7); x.stroke();
      for (let i = 0; i < 3; i++) { const t = a + i * Math.PI / 3; x.beginPath(); x.moveTo(44 - 5 * Math.cos(t), 132 - 5 * Math.sin(t)); x.lineTo(44 + 5 * Math.cos(t), 132 + 5 * Math.sin(t)); x.stroke(); } }
    if (o.dog) { const b = Math.round(breath(now, 4000)); x.fillStyle = P.roof; x.fillRect(38, 143 - b, 9, 3 + b); x.fillRect(46, 142, 3, 3); }
    for (let i = 0; i < (o.lamb || 0); i++) { const bx = 52 + (i % 5) * 14, by = 154 + Math.floor(i / 5) * 16; blob(x, Math.round(bx + 4 * Math.sin(now / 7000 + i * 1.7)), by, P, 1); }
    flock().forEach((s, i) => { const gx = 12 + (i % 6) * 21, gy = 204 + Math.floor(i / 6) * 13; blob(x, gx, gy, P, 1);
      x.fillStyle = s.cap === 'gold' ? '#5a4428' : s.cap === 'star' ? '#3a3e68' : '#2e2048'; x.fillRect(gx + 2, gy - 6, 3, 2); });
  }
  const INK = {wool: DAY.ink, woolSh: DAY.ink, dark: DAY.ui};
  function ico(x, n, cx, cy, a) {
    if (has(n)) { FA().icon(n, x, cx, cy, a); x.globalAlpha = 1; return; }
    x.globalAlpha = a == null ? 1 : a; x.fillStyle = DAY.ink; x.strokeStyle = DAY.ink; x.lineWidth = 1;
    if (n === 'wool') { x.beginPath(); x.arc(cx, cy, 4, 0, 7); x.fill(); x.strokeStyle = DAY.ui; x.beginPath(); x.arc(cx - 1, cy, 2.5, -1, 1.5); x.stroke(); }
    else if (n === 'back') { x.beginPath(); x.arc(cx, cy, 6, 0, 7); x.fill(); x.fillStyle = '#0d0f22'; x.beginPath(); x.arc(cx + 3, cy - 2, 5, 0, 7); x.fill(); }
    else if (n === 'helpers' || n === 'lamb') blob(x, cx, cy + 3, INK, 1);
    else if (n === 'fields') { x.strokeRect(cx - 7.5, cy - 5.5, 15, 11); for (let i = -4; i <= 4; i += 4) x.fillRect(cx + i, cy - 1, 1, 6); x.fillRect(cx - 6, cy + 1, 12, 1); }
    else if (n === 'flock' || n === 'cap') { if (n === 'flock') blob(x, cx, cy + 4, INK, 1); x.fillStyle = '#3e2c58'; x.fillRect(cx + 1, cy - 4, 5, 3); x.fillRect(cx + 5, cy - 2, 2, 2); }
    else if (n === 'fleece') { x.fillStyle = '#6a5034'; x.beginPath(); x.arc(cx, cy, 5, 0, 7); x.fill(); }
    else if (n === 'dog') { x.fillRect(cx - 5, cy, 10, 4); x.fillRect(cx + 4, cy - 2, 3, 3); }
    else if (n === 'wheel') { x.beginPath(); x.arc(cx, cy, 5, 0, 7); x.stroke(); x.fillRect(cx - 5, cy, 11, 1); x.fillRect(cx, cy - 5, 1, 11); }
    else if (n === 'mill') { x.fillRect(cx - 1, cy - 2, 3, 9); x.fillRect(cx - 6, cy - 3, 13, 1); x.fillRect(cx, cy - 8, 1, 12); }
    else if (n === 'loom') { x.fillRect(cx - 6, cy - 1, 12, 4); x.fillRect(cx - 4, cy - 3, 8, 2); }
    else if (n === 'scarf') { x.fillStyle = '#4a3050'; x.fillRect(cx - 4, cy - 1, 8, 2); x.fillRect(cx + 2, cy + 1, 2, 3); }
    x.globalAlpha = 1;
  }
  const pips = (x, px, py, n, max, a) => { for (let i = 0; i < max; i++) { x.globalAlpha = a * (i < n ? 0.9 : 0.25); x.fillStyle = DAY.ink; x.fillRect(px + (i % 10) * 5, py + Math.floor(i / 10) * 5, 3, 3); } x.globalAlpha = 1; };
  const price = (x, n, px, py, a) => { const s = F().fmt(n); ico(x, 'wool', px + 3, py + 2, a * 0.8); txt(x, s, px + 9 + (s.length * 4 - 1) / 2, py, 1, DAY.ink, a); };
  // ---- sheets ----
  const rows = () => FT.helpers.map((h, i) => ({id: h.id, x: SH.x + 4, y: SH.y + 10 + i * 36, w: SH.w - 8, h: 32}));
  const tiles = () => FT.order.map((o, i) => ({kind: o[0], id: o[1], x: 16 + (i % 2) * 56, y: SH.y + 10 + Math.floor(i / 2) * 62, w: 42, h: 30}));
  U.FARM.rows = rows; U.FARM.tiles = tiles;
  function tile(x, o, own) {
    const fn = FA().tile, a0 = x.globalAlpha; let done = false;
    if (typeof fn === 'function') { try { fn(x, o.kind, o.id, o.x, o.y, o.w, o.h); done = true; } catch (e) {} }
    x.globalAlpha = a0;
    if (!done) { const P = (B.PAL && B.PAL[o.kind === 'fields' ? o.id : 'meadow']) || {sky: '#0b0d1e', ground: '#141834'};
      x.fillStyle = P.sky; x.fillRect(o.x, o.y, o.w, o.h); x.fillStyle = P.ground; x.fillRect(o.x, o.y + o.h - 9, o.w, 9);
      if (o.kind === 'fences' && B.art && B.art.fence) { x.save(); try { x.beginPath(); x.rect(o.x, o.y, o.w, o.h); x.clip(); B.art.fence(x, o.id, o.x + o.w / 2, o.y + o.h - 6, B.PAL.meadow); } catch (e) {} x.restore(); } }
    if (!own) { x.globalAlpha = 0.82 * a0; x.fillStyle = '#0a0b18'; x.fillRect(o.x, o.y, o.w, o.h); }   // silhouette
    x.globalAlpha = a0; x.strokeStyle = own ? '#2e3250' : '#191c34'; x.lineWidth = 1; x.strokeRect(o.x - 0.5, o.y - 0.5, o.w + 1, o.h + 1); x.globalAlpha = 1;
  }
  function drawSheet(x, now) {
    const k = Math.min(1, (now - shT) / 500), f = fs();
    x.globalAlpha = 0.94 * k; x.fillStyle = '#0d0f22'; x.strokeStyle = '#22264a'; x.lineWidth = 1; x.beginPath();
    x.roundRect ? x.roundRect(SH.x, SH.y, SH.w, SH.h, 8) : x.rect(SH.x, SH.y, SH.w, SH.h); x.fill(); x.stroke(); x.globalAlpha = 1;
    if (sheet === 'helpers') rows().forEach(r => { const n = f.own[r.id] || 0, p = F().price(r.id), ok = p <= f.wool, a = k * (ok || n >= FT.helperMax ? 1 : 0.4);
      ico(x, r.id, r.x + 12, r.y + 15, a); pips(x, r.x + 30, r.y + 7, n, FT.helperMax, a); if (isFinite(p)) price(x, p, r.x + 30, r.y + 18, a); });
    else if (sheet === 'fields') tiles().forEach(o => { const own = B.unlocks.has(o.kind, o.id), c = ((B.CATALOG[o.kind] || []).find(q => q.id === o.id) || {}).cost,
      a = k * (own || F().canUnlock(o.kind, o.id) ? 1 : 0.45); x.globalAlpha = a; tile(x, o, own);
      if (!own && c != null) price(x, c, o.x, o.y + o.h + 5, a); });
    else if (sheet === 'flock') { const sv = B.save.get(), L = [['flock', flock().length, FT.flockMax], ['fleece', sv.gold || 0, FT.goldMax], ['cap', (sv.caps || 0) % FT.scarfCaps, FT.scarfCaps]];
      L.forEach((r, i) => { const y = SH.y + 24 + i * 52; ico(x, r[0], SH.x + 18, y, k); pips(x, SH.x + 34, y - 4, Math.min(r[1], r[2]), r[2], k); });
      for (let i = 0; i < Math.min(10, scarves()); i++) ico(x, 'scarf', SH.x + 38 + i * 8, SH.y + 24 + 2 * 52 + 14, k * 0.9); }
  }
  // ---- preview of a new field or fence in the night scene (1.5 s) ----
  function drawPv(x, now) {
    const u = now - pv.t, M = FT.ms.preview || 1500; if (u > M) { pv = null; return; }
    const a = Math.min(1, u / 500, (M - u) / 500), sv = B.save.get(), field = pv.kind === 'fields' ? pv.id : sv.sel.field, fence = pv.kind === 'fences' ? pv.id : sv.sel.fence;
    x.save(); x.globalAlpha = 1;
    try { if (B.art && B.art.draw) B.art.draw(x, {p: 0.6, dim: 1, stage: 'preview', field, fence, sheep: {x: 40, y: B.TUNE.groundY, frame: 0, curl: 0, wobble: 0}, nums: [], ripples: [],
      stars: (U.STARS || []).map((s, i) => ({x: s[0], y: s[1], a: 0.8, k: i})), line: {text: '', a: 0}, fade: 0, dimmer: 1}); else U.bg(x, 1); } catch (e) { U.bg(x, 1); }
    x.restore(); x.globalAlpha = 1 - a; x.fillStyle = '#0d0f22'; x.fillRect(0, 0, B.W, B.H); x.globalAlpha = 1;
  }
  // ---- tufts, morning card ----
  function drawTufts(x, now) {
    const M = FT.ms.num || 1500; tufts = tufts.filter(t => now - t.t < M);
    tufts.forEach(t => { const k = (now - t.t) / M, a = 1 - k;
      if (typeof FA().tuft === 'function') { try { FA().tuft(x, t.x, t.y, k); } catch (e) {} x.globalAlpha = 1; }
      else { x.globalAlpha = 0.7 * a; x.fillStyle = DAY.wool; x.beginPath(); x.arc(t.x, t.y, 2 + k * 2, 0, 7); x.fill(); }
      txt(x, '+' + F().fmt(t.n), t.x, Math.round(t.y - 10 - 14 * k), 1, ink(now), 0.8 * a); });
  }
  function drawCard(x, now) {
    const c = card, k = Math.min(1, (now - c.t) / 600);
    x.globalAlpha = 0.5 * k; x.fillStyle = '#000'; x.fillRect(0, 0, B.W, B.H);
    x.globalAlpha = 0.95 * k; x.fillStyle = '#0d0f22'; x.strokeStyle = '#22264a'; x.lineWidth = 1; x.beginPath(); x.roundRect ? x.roundRect(25, 92, 80, 64, 10) : x.rect(25, 92, 80, 64); x.fill(); x.stroke();
    x.save(); x.translate(65, 114); x.scale(2, 2); ico(x, 'wool', 0, 0, k); x.restore();
    txt(x, F().fmt(c.gain), 65, 132, 2, DAY.ink, k);
    if (c.rested) { if (has('rested')) ico(x, 'rested', 92, 106, 0.9 * k); else if (B.art && B.art.icon) B.art.icon('moon45', x, 92, 106, 0.8 * k); else { x.globalAlpha = 0.8 * k; x.fillStyle = '#4a4e70'; x.beginPath(); x.arc(92, 106, 4, 0, 7); x.fill(); } }
    x.globalAlpha = 1;
  }
  function shownWool(now) { const w = fs().wool; if (!fly) return w; const k = Math.min(1, (now - fly.t) / (FT.ms.collect || 1000)); if (k >= 1) { fly = null; return w; } return fly.w0 + (w - fly.w0) * k; }
  function drawFly(x, now) { if (!fly) return; const k = Math.min(1, (now - fly.t) / (FT.ms.collect || 1000)), e = k * k * (3 - 2 * k);
    for (let i = 0; i < 6; i++) { const sx = 65 + (i - 2.5) * 6, sy = 118 + (i % 2) * 6, tx = HUD.wool.x, ty = HUD.wool.y;
      x.globalAlpha = 0.7 * (1 - k * 0.6); x.fillStyle = DAY.wool; x.beginPath(); x.arc(sx + (tx - sx) * e, sy + (ty - sy) * e - 12 * Math.sin(Math.PI * e), 2, 0, 7); x.fill(); } x.globalAlpha = 1; }
  // ---- tours ----
  function drawTour(x, now) {
    if (tour) { const u = now - tour, i = Math.floor(u / 4000); if (u < 0) return; if (i > 2) { tour = 0; return; }
      const k = Math.sin(Math.PI * (u % 4000) / 4000), q = [{x: 65, y: 180, r: 12}, TABS[0], TABS[1]][i]; ring(x, q.x, q.y, q.r, k); return; }
    if ((fs().tours || []).indexOf('unlock') < 0 && sheet !== 'fields' && FT.order.some(o => F().canUnlock(o[0], o[1]))) ring(x, TABS[1].x, TABS[1].y, TABS[1].r, breath(now - t0, 2400));
  }
  const seen = id => { const f = fs(); if ((f.tours || []).indexOf(id) < 0) { f.tours = (f.tours || []).concat(id); B.save.set({farm: f}); } };
  U.farm = {
    enter(now) { t0 = now; tufts = []; sheet = ''; pv = null; fly = null;
      const r = F().open(now) || {}, pend = fs().pend || 0;
      card = pend >= 1 ? {gain: pend, rested: !!r.rested, t: now} : null; if (!card) F().collect();
      tour = 0; if ((fs().tours || []).indexOf('intro') < 0) { seen('intro'); tour = card ? -1 : now + 600; } },
    sheet: () => sheet, card: () => !!card, pv: () => !!pv,
    draw(x, now) {
      if (B.night.stage() !== 'farm') return;   // the farm never draws outside its own stage (10.6)
      if (!card) F().tick(now);
      const lk = look(now), fd = FA().draw; let ok = false;
      if (typeof fd === 'function') { try { fd(x, {now, look: lk, own: fs().own, flock: flock(), gold: B.save.get().gold || 0, scarves: scarves(), shut: false}); ok = true; } catch (e) {} }
      x.globalAlpha = 1; if (!ok) ownScene(x, now, lk);
      drawTufts(x, now);
      if (!ok) { x.globalAlpha = 0.85; x.fillStyle = '#0d0f22'; x.fillRect(0, 230, B.W, B.H - 230); x.fillRect(0, 0, B.W, 28); x.globalAlpha = 1; }   // fallback strips
      TABS.forEach(t => { if (sheet === t.k) { x.globalAlpha = 0.6; x.fillStyle = '#1c2040'; x.beginPath(); x.arc(t.x, t.y, t.r - 2, 0, 7); x.fill(); x.globalAlpha = 1; }
        ico(x, t.k, t.x, t.y, sheet === t.k ? 1 : 0.75); });
      ico(x, has('moon') ? 'moon' : 'back', HUD.back.x, HUD.back.y, 0.85); ico(x, 'wool', HUD.wool.x, HUD.wool.y, 1);
      const w = F().fmt(shownWool(now)), r = F().fmt(F().rate()), c = ok ? ink(now) : DAY.ink, R = HUD.rate || {x: HUD.wool.x + 8, y: HUD.wool.y + 8};
      txt(x, w, HUD.wool.x + 8 + (w.length * 8 - 2) / 2, HUD.wool.y - 5, 2, c, 0.9);
      if (HUD.rate && has('rate')) ico(x, 'rate', R.x - 4, R.y + 2, 0.8);
      txt(x, r, R.x + (r.length * 4 - 1) / 2, R.y, 1, c, 0.65);
      if (sheet) drawSheet(x, now);
      drawFly(x, now);
      if (!card && !pv && !sheet) drawTour(x, now);
      if (card) drawCard(x, now);
      if (pv) drawPv(x, now);
      U.fadeIn(x, t0, now);
    },
    tap(p, now) {
      if (pv) return;
      if (card) { fly = {t: now, w0: fs().wool}; F().collect(); card = null; if (tour < 0) tour = now + 1100; return; }
      const b = HUD.back; if (Math.hypot(p.x - b.x, p.y - b.y) < b.r) { B.sound && B.sound.farm && B.sound.farm(false); B.night.go('pick'); return; }
      const t = TABS.find(o => Math.hypot(p.x - o.x, p.y - o.y) < o.r);
      if (t) { sheet = sheet === t.k ? '' : t.k; shT = now; if (sheet === 'fields') seen('unlock'); return; }
      if (sheet) {
        if (p.x < SH.x || p.x > SH.x + SH.w || p.y < SH.y || p.y > SH.y + SH.h) { sheet = ''; return; }
        if (sheet === 'helpers') { const r = rows().find(r => p.y >= r.y && p.y < r.y + r.h); if (r) F().buy(r.id); }
        else if (sheet === 'fields') { const o = tiles().find(o => p.x >= o.x - 3 && p.x <= o.x + o.w + 3 && p.y >= o.y - 3 && p.y <= o.y + o.h + 14);
          if (o && F().unlock(o.kind, o.id)) pv = {kind: o.kind, id: o.id, t: now}; }
        return;
      }
      if (p.y >= GRASS.y0 && p.y < GRASS.y1) { const n = F().tap(now); if (n > 0) tufts.push({x: p.x, y: p.y, n, t: now}); }
    }
  };
  // pick-screen barn door (10.2): closed doors and a Zz while shut, a tap then only wobbles it; drawn by pick.js
  U.barn = (x, b, shut, now, w) => {
    const dx = w ? Math.round(1.5 * Math.sin((now - w) / 60) * Math.max(0, 1 - (now - w) / 600)) : 0, n = shut ? 'barnShut' : 'barn';
    if (has(n)) { ico(x, n, b.x + dx, b.y, 0.9); return; }
    const X = b.x + dx, Y = b.y; x.globalAlpha = 0.85; x.fillStyle = '#2a2e4e';
    x.beginPath(); x.moveTo(X - 7, Y - 1); x.lineTo(X, Y - 7); x.lineTo(X + 7, Y - 1); x.fill(); x.fillRect(X - 6, Y - 1, 12, 8);
    x.fillStyle = '#0b0d1e'; if (shut) { x.fillRect(X - 3, Y + 1, 6, 6); x.fillStyle = '#2a2e4e'; x.fillRect(X - 3, Y + 1, 6, 1); x.fillRect(X, Y + 1, 1, 6); }
    else x.fillRect(X - 2, Y + 2, 4, 5);
    if (shut) { x.fillStyle = '#3a3e68'; x.fillRect(X + 7, Y - 9, 3, 1); x.fillRect(X + 9, Y - 8, 1, 1); x.fillRect(X + 8, Y - 7, 1, 1); x.fillRect(X + 7, Y - 6, 3, 1); }
    x.globalAlpha = 1;
  };
})(window.BB);

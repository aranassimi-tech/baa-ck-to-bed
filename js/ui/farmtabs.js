// Baa-ck to Bed: ui/farmtabs.js, the farm panel tabs (spec 11.3-11.6, Uma's docs/cozy-ui.md 5.1). Programmer B. Loads after ui/farm.js and
// draws on the hi-res layer with its sticker kit U.FK. Each tab: {head(now, r, P) -> head height, headTap(p, now), draw(now, a, P) -> content
//   height (a.y is already scrolled), tap(p, now, a) with p in content coordinates, badge() -> red count, (helpers) tourAt(), scrollTo()}.
// Helpers: x1 / x10 / Max pills, one card per tier (icon disc with a level badge, wool/s, milestone bar to x2, green buy pill with the cost);
//   locked tiers are a ghosted icon, a padlock and the level star badge; a tier never owned stays ghosted until half its price is saved.
// Upgrades: the next one or two as cards (target icon with a berry x2 stamp, wool/s now and after, buy pill); a sleepy sheep when none.
// Prizes: the season strip (opens the season card) and the 6 Sleep Mode prizes as framed night pictures; buying plays the 1.5 s preview.
// Badges: farm level star with the XP bar (opens the level card), then the badge stickers; tapping one opens its card.
(function (B) {
  const U = B.ui, K = U.FK, F21 = B.TUNE.farm21 || {}, fs = () => B.save.get().farm || {}, f = K.f, fmt = K.fmt, TB = U.farmTabs = U.farmTabs || {};
  const wool = () => fs().wool || 0, HID = K.HID, scrolled = () => U.farm.state().scroll || 0;
  // ---------- Helpers ----------
  const MODES = [1, 10, 'max'], CH = 24, hop = {}, lastBtn = {};
  const chips = r => MODES.map((m, i) => ({m, x: r.x + r.w - 66.5 + i * 21.3, y: r.y + 4, w: 19.3, h: 11.3}));
  function cost(h) { const m = K.mode; if (m === 'max') { const n = f('maxBuy', 0, h.id); return {n, c: n > 0 ? f('price', h.price, h.id, 'max') : (h.price != null ? h.price : f('price', Infinity, h.id, 1))}; }
    return {n: m, c: f('price', Infinity, h.id, m)}; }
  const hs = () => f('helpers', []);
  function buyPill(id, X, Y, W, H, can, c, now) { const s = K.pScale(id, now), cx = X + W / 2, cy = Y + H / 2;
    K.juice(id, cx, cy, now, () => { const tc = K.pill(X, Y, W, H, can ? 'buy' : 'off', s); K.ic('yarn', X + 7.5, cy + (s < 1 ? 0.7 : 0), 6.7, can ? 'on' : 'off');
      K.t(isFinite(c) ? fmt(c) : '-', X + 14, cy + (s < 1 ? 0.7 : 0), 6, tc, 'left', {weight: 900}); }, W, H); K.at(id, cx, cy); }
  TB.helpers = {
    head(now, r, P) { K.disc(r.x + 10, r.y + 9.7, 6.3, P.creamSh, {sh: 0, lw: 0.6}); K.ic('tabHelpers', r.x + 10, r.y + 9.7, 8.5);
      chips(r).forEach(c => { const on = K.mode === c.m, id = 'mode:' + c.m; K.juice(id, c.x + c.w / 2, c.y + c.h / 2, now, () => { const tc = K.pill(c.x, c.y, c.w, c.h, on ? 'chipOn' : 'chip', K.pScale(id, now));
        K.t(c.m === 'max' ? 'Max' : 'x' + c.m, c.x + c.w / 2, c.y + c.h / 2, 5, tc, 'center', {weight: 900}); }, c.w, c.h); K.at('mode:' + c.m, c.x + c.w / 2, c.y + c.h / 2); }); return 17; },
    headTap(p, now) { const r = U.farm.zones().panel, c = chips(r).find(c => p.x >= c.x - 1 && p.x < c.x + c.w + 1 && p.y >= c.y - 3 && p.y < c.y + c.h + 3); if (c) { K.mode = c.m; K.press('mode:' + c.m, now); } },
    draw(now, a, P) { const L = hs(), w = wool(), tr = K.tours();
      L.forEach((h, i) => { const y = a.y + i * CH, X = a.x, W = a.w, ch = CH - 2.7, cy = y + ch / 2;
        if (y > a.top + a.h + 2 || y + CH < a.top - 2) return;
        const rv = h.lvl > 0 || w >= 0.5 * (h.price || 0) || tr.indexOf('rv:' + h.id) >= 0;
        if (h.open && rv && h.lvl === 0 && tr.indexOf('rv:' + h.id) < 0) { K.seen('rv:' + h.id); K.pop(X + 11.4, y + 4, '+', {k: 2, col: P.butter}); }
        const lock = !h.open || !rv; K.stk(X, y, W, ch, 6, lock ? P.creamSh : P.card, {sh: 1});
        K.disc(X + 11.4, cy, 8, lock ? P.off : P.creamSh, {sh: 0, lw: 0.6});
        if (lock) { K.alpha(0.35, () => K.ic(HID[h.id] || h.id, X + 11.4, cy, 11.5, 'off'));
          if (!h.open) { K.ic('lock', X + 11.4, cy + 0.5, 7.5); K.disc(X + 19, y + 4.3, 4.2, P.butter, {sh: 0.4, lw: 0.6}); K.t(h.openAt, X + 19, y + 4.5, 4.4, P.ink, 'center', {weight: 900}); }
          else { const c = cost(h); K.bar(X + 25, cy - 1.8, 43, 3.7, w / (c.c || 1), P.butter); }
          K.stk(X + W - 39.3, y + 3.3, 37.3, 14.7, 7.3, P.off, {sh: 0.6, line: P.offInk}); K.ic('lock', X + W - 20.6, cy, 7, 'off'); lastBtn[h.id] = null; return; }
        const hy = hop[h.id] && now - hop[h.id] < 240 ? -3 * Math.sin(Math.PI * (now - hop[h.id]) / 240) : 0;
        K.ic(HID[h.id] || h.id, X + 11.4, cy + hy, 11.5);
        if (h.lvl > 0) K.disc(X + 18.7, y + 17, 4.2, P.butter, {sh: 0.4, lw: 0.6}), K.t(h.lvl > 999 ? fmt(h.lvl) : h.lvl, X + 18.7, y + 17.2, h.lvl > 99 ? 3.3 : 4.4, P.ink, 'center', {weight: 900});
        K.t('+' + K.fmtR(h.rate || 0) + '/s', X + 25, y + 5.3, 5.3, P.rate, 'left', {weight: 900});
        const pr = h.prev || 0, nx = h.next || 0, ms = nx > pr ? (h.lvl - pr) / (nx - pr) : 1;
        K.bar(X + 25, y + 9.4, 40, 3.7, ms, P.butter); if (nx) { K.t(h.lvl + '/' + nx, X + 25, y + 16.3, 4, P.inkSoft, 'left'); K.t('x2', X + 67, y + 11.3, 4.7, P.berry, 'left', {weight: 900}); }
        const c = cost(h), can = c.n > 0 && c.c <= w, bx = X + W - 39.3, by = y + 3.3;
        buyPill('buy:' + h.id, bx, by, 37.3, 14.7, can, c.c, now); lastBtn[h.id] = {x: bx + 18.6, y: by + 7.3};
      });
      return L.length * CH; },
    tap(p, now, a) { const L = hs(), i = Math.floor((p.y - a.y) / CH), h = L[i]; if (!h || !h.open) return;
      if (p.x < a.x + a.w - 42.5) return;   // the buy pill (37x15, hit the card's full 24 height)
      const n = f('buy', 0, h.id, K.mode); K.press('buy:' + h.id, now);
      if (n > 0) { hop[h.id] = now; K.pop(a.x + 18.7, a.y + i * CH - scrolled() + 12, '+' + n, {k: 1.5}); K.seen('t:buy'); } },
    badge() { return hs().filter(h => h.open && (f('maxBuy', null, h.id) != null ? f('maxBuy', 0, h.id) > 0 : f('price', Infinity, h.id, 1) <= wool())).length; },
    tourAt() { const b = lastBtn.lamb, h = hs()[0]; if (!b || !h || f('price', Infinity, 'lamb', 1) > wool()) return null; return b; },
    scrollTo() { const L = hs(), w = wool(); let best = -1, c = Infinity; L.forEach((h, i) => { const p = f('price', Infinity, h.id, 1); if (h.open && p <= w && p < c) { c = p; best = i; } });
      return best > 2 ? (best - 1) * CH : 0; }
  };
  // ---------- Upgrades ----------
  const CU = 30, ups = () => f('upgrades', []);
  const upMul = u => u.helper === 'tap' ? '+' + Math.round(((F21.tap && F21.tap.upPct) || 0.02) * 100) + '%' : 'x' + (F21.upgMul || 2);
  TB.upgrades = {
    draw(now, a, P) { const cx = a.x + a.w / 2;
      if (!f('feature', true, 'upgrades')) { K.disc(cx, a.y + 22, 12, P.creamSh, {sh: 0.6}); K.ic('lock', cx, a.y + 22, 13);
        K.disc(cx + 11, a.y + 12, 5.3, P.butter, {sh: 0.5, lw: 0.6}); K.t((F21.feat && F21.feat.upgrades) || 3, cx + 11, a.y + 12.3, 5.5, P.ink, 'center', {weight: 900}); return 44; }
      const L = ups();
      if (!L.length) { K.ic('sleepyEmpty', cx, a.y + 24, 28); for (let i = 0; i < 3; i++) K.alpha(0.3 + 0.7 * (Math.floor(now / 400) % 3 === i ? 1 : 0), () => B.ui2.circle(cx - 4 + i * 4, a.y + 44, 1.2, P.inkSoft)); return 52; }
      const H = hs();
      L.forEach((u, i) => { const y = a.y + i * CU, X = a.x, W = a.w, ch = CU - 2.7, cy = y + ch / 2, can = u.can || (u.cost || 0) <= wool(), ic = HID[u.helper] || u.helper;
        K.stk(X, y, W, ch, 7, P.card, {sh: 1}); K.disc(X + 14, cy, 10, P.creamSh, {sh: 0, lw: 0.6}); K.ic(ic, X + 14, cy, 14);
        const m = upMul(u), mw = Math.max(12, B.ui2.textW(m, {size: 4.3, weight: 900}) + 4.5); K.pill(X + 19, y + 1.6, mw, 7.5, 'berry'); K.t(m, X + 19 + mw / 2, y + 5.4, 4.3, P.btnInk, 'center', {weight: 900});
        if (u.helper === 'tap') { K.ic('questTap', X + 34, cy, 8); K.t('+' + fmt(f('tapValue', 0)), X + 40, cy, 5.5, P.rate, 'left', {weight: 900}); }
        else { const h = H.find(o => o.id === u.helper) || {}, r = h.rate || 0, k = F21.upgMul || 2;
          K.t('+' + K.fmtR(r) + '/s', X + 31, cy - 3.6, 4.6, P.inkSoft, 'left'); K.t('+' + K.fmtR(r * k) + '/s', X + 31, cy + 3.4, 5.6, P.rate, 'left', {weight: 900}); }
        buyPill('up:' + i, X + W - 42, cy - 7.7, 40, 15.4, can, u.cost, now); });
      return L.length * CU; },
    tap(p, now, a) { const L = ups(), i = Math.floor((p.y - a.y) / CU), u = L[i]; if (!u) return;
      if (p.x >= a.x + a.w - 45) { K.press('up:' + i, now); if (f('buyUpgrade', false, u.id)) K.burst('upgrade', {x: 65, y: 86, stamp: HID[u.helper] || u.helper, s: 'x2'}); return; }
      if (p.x < a.x + 30) K.toast(K.T('upgrades', u.id)); },
    badge() { return f('feature', true, 'upgrades') ? ups().filter(u => u.can || (u.cost || 0) <= wool()).length : 0; }
  };
  // ---------- Prizes and seasons ----------
  const SEASONS = (F21.year && F21.year.seasons) || ['spring', 'summer', 'autumn', 'winter'], PT = {w: 57.3, h: 44, gx: 4.7, gy: 3.3}, SH = 26.7;
  const prizes = () => f('prizes', []);
  function pic(o, X, Y, W, H, ghost, P) {   // the art draws straight into the hi-res layer, clipped and scaled (as pick.js picture())
    const A = B.art, tl = (A && A.PICK && A.PICK.tiles) || {w: 34, h: 26}, x = B.ui2.ctx, k = W / (tl.w - 2);
    x.save(); B.ui2.round(X, Y, W, H, 4); x.clip(); x.fillStyle = '#2a2e5a'; x.fillRect(X, Y, W, H);
    try { if (A && typeof A.pickTile === 'function') { x.translate(X - k, Y + H - tl.h * k); x.scale(k, k); A.pickTile(x, o.kind.slice(0, -1), o.id, 0, 0, ghost ? 'locked' : false); } } catch (e) {}
    x.restore(); x.globalAlpha = 1; B.ui2.round(X, Y, W, H, 4, null, [P.line, 0.6]); }
  function preview(o) { return {kind: 'preview', full: true, draw(x, now) { const P = K.P(), u = now - this.t, M = 1500, k = Math.min(1, u / 400, (M - u) / 400), sv = B.save.get();
      if (u > M) { K.modal(null); K.burst('prize', {stamp: 'gift'}); for (let i = 0; i < 8; i++) K.pop(20 + Math.random() * 90, 60 + Math.random() * 60, '+', {k: 2, col: P.butter}); return; }
      x.save(); try { if (B.art && B.art.draw) B.art.draw(x, {p: 0.6, dim: 1, stage: 'preview', field: o.kind === 'fields' ? o.id : sv.sel.field, fence: o.kind === 'fences' ? o.id : sv.sel.fence,
        sheep: {x: 40, y: B.TUNE.groundY, frame: 0, curl: 0, wobble: 0}, nums: [], ripples: [], stars: (U.STARS || []).map((s, i) => ({x: s[0], y: s[1], a: 0.8, k: i})), line: {text: '', a: 0}, fade: 0, dimmer: 1}); } catch (e) {} x.restore();
      x.globalAlpha = 1 - k; x.fillStyle = P.veil; x.fillRect(0, 0, B.W, B.H); x.globalAlpha = 1;
      const nm = K.T('prizes', o.id); if (nm) { const w = B.ui2.textW(nm, {size: 7}) + 14; K.alpha(k, () => { K.stk(65 - w / 2, 32, w, 14, 7, '#2a2547', {sh: 1, line: '#514a7a'}); K.t(nm, 65, 39, 7, '#d8cfee'); }); } },
    tap: () => {}}; }
  TB.prizes = {
    draw(now, a, P) { const s = f('season', {id: 'spring', day: 1, daysLeft: 6}, now), X = a.x, W = a.w, sv = fs(); let y = a.y;
      K.stk(X, y, W, SH - 3.4, 7, P.card, {sh: 1});
      SEASONS.forEach((id, i) => { const cx = X + 10 + i * 13.3, cy = y + 8.7, on = id === s.id; K.disc(cx, cy, on ? 5.6 : 4.6, on ? P.butter : P.creamSh, {sh: 0.5, lw: 0.6}); K.alpha(on ? 1 : 0.55, () => K.ic(K.SID(id), cx, cy, on ? 8 : 6.5)); });
      const D = (F21.year && F21.year.days) || 7; for (let i = 0; i < D; i++) B.ui2.circle(X + 6 + i * 7.3, y + 18.3, 1.4, i < s.day ? P.leaf : P.track);
      K.ic('rosette', X + 64, y + 11.6, 8); K.t('x' + (sv.ros || 0), X + 70, y + 11.6, 5.3, P.ink, 'left', {weight: 900});
      f('keepsakes', [], now).slice(-3).forEach((k, i) => { const cx = X + 90 + i * 10.5; K.disc(cx, y + 11.6, 4.4, k.worn ? P.butter : P.creamSh, {sh: 0.4, lw: 0.6}); K.ic(K.KID[k.season] || k.kind, cx, y + 11.6, 6.5); });
      y += SH; const L = prizes(), nx = L.findIndex(o => !o.owned), w = wool();
      L.forEach((o, i) => { const TX = X + (i % 2) * (PT.w + PT.gx), TY = y + Math.floor(i / 2) * (PT.h + PT.gy), next = i === nx, later = !o.owned && !next;
        K.stk(TX, TY, PT.w, PT.h, 6, P.card, {sh: 1, line: next ? P.butterSh : undefined, lw: next ? 1.1 : undefined});
        pic(o, TX + 3, TY + 3, PT.w - 6, 26.7, later, P);
        if (o.owned) { K.disc(TX + PT.w - 7, TY + 7, 4.6, P.leaf, {sh: 0.5, lw: 0.6}); K.ic('tick', TX + PT.w - 7, TY + 7, 6.5); }
        else { if (later) { K.disc(TX + PT.w / 2, TY + 16.3, 6.5, P.creamSh, {sh: 0.5, lw: 0.6}); K.ic('lock', TX + PT.w / 2, TY + 16.3, 8); }
          if (next) K.bar(TX + 4, TY + 31.6, PT.w - 8, 3, w / (o.cost || 1), P.leaf);
          K.ic('yarn', TX + 10, TY + 39, 5.6); K.t(fmt(o.cost), TX + 15, TY + 39, 5.3, o.can ? P.rate : P.ink, 'left', {weight: 900}); }
        K.at('prize:' + i, TX + PT.w / 2, TY + PT.h / 2); });
      return SH + Math.ceil(L.length / 2) * (PT.h + PT.gy); },
    tap(p, now, a) { if (p.y < a.y + SH) { K.modal(K.seasonCard()); return; }
      const L = prizes(), c = Math.floor((p.x - a.x) / (PT.w + PT.gx)), r = Math.floor((p.y - a.y - SH) / (PT.h + PT.gy)), o = L[r * 2 + c];
      if (!o || c > 1 || c < 0 || o.owned) return; if (f('buyPrize', false, o.kind, o.id)) K.modal(preview(o)); else K.toast(K.T('prizes', o.id)); },
    badge() { return prizes().filter(o => o.can).length; },
    scrollTo() { const i = prizes().findIndex(o => !o.owned); return i > 1 ? SH + Math.floor(i / 2) * (PT.h + PT.gy) - 6 : 0; }
  };
  // ---------- Badges: the level star, then every badge ----------
  const BW = 23.3, BR = 24, BTOP = 25;
  const achIco = a => a.kind === 'total' ? 'yarn' : a.kind === 'own' ? HID[a.helper] || a.helper : a.kind === 'golds' ? 'goldSheep' : a.kind === 'seasons' ? 'seasonSpring' : a.kind === 'taps' ? 'questTap' : a.kind === 'flies' ? 'firefly' : 'rosette';
  const achV = a => { const s = fs(); return a.kind === 'total' ? s.total || 0 : a.kind === 'own' ? (s.own || {})[a.helper] || 0 : a.kind === 'golds' ? s.golds || 0 :
    a.kind === 'seasons' ? (f('season', {i: 0}) || {}).i || 0 : a.kind === 'taps' ? s.taps || 0 : s.flies || 0; };
  function badgeCard(b) { const c = {x: 24, y: 54, w: 82, h: 84}; return {kind: 'badge', draw(x, now) { const P = K.P(), on = f('ach', []).indexOf(b.id) >= 0, end = K.card(now, this.t, c.x, c.y, c.w, c.h, x);
      K.disc(65, c.y + 22, 15, on ? P.butter : P.creamSh, {sh: 1}); if (on) K.ic(achIco(b), 65, c.y + 22, 22); else K.alpha(0.35, () => K.ic(achIco(b), 65, c.y + 22, 22, 'off'));
      const nm = K.T('badges', b.id); if (nm) K.t(nm, 65, c.y + 46, 5.6, P.ink, 'center', {weight: 900});
      if (on) { K.disc(65, c.y + 66, 6, P.leaf, {sh: 0.5}); K.ic('tick', 65, c.y + 66, 8); }
      else { K.bar(c.x + 12, c.y + 58, c.w - 24, 4, achV(b) / Math.max(1, b.t), P.leaf); K.t(fmt(Math.min(achV(b), b.t)) + '/' + fmt(b.t), 65, c.y + 70, 5.3, P.inkSoft); }
      end(); }, tap: () => 'close'}; }
  TB.badges = {
    draw(now, a, P) { const X = a.x, W = a.w, y = a.y, lv = f('level', 1), xp = f('xp', {xp: 0, at: 0, next: null}), L = f('achList', []), got = f('ach', []);
      K.stk(X, y, W, 22, 7, P.card, {sh: 1}); K.disc(X + 11.5, y + 11, 8, P.butter, {sh: 0.6}); K.ic('levelStar', X + 11.5, y + 11, 11); K.starNum(lv, X + 11.5, y + 11.5, 5);
      K.bar(X + 24, y + 6.5, W - 30, 4.6, xp.next ? (xp.xp - xp.at) / Math.max(1, xp.next - xp.at) : 1, P.leaf);
      K.t(xp.next ? fmt(xp.xp - xp.at) + '/' + fmt(xp.next - xp.at) : 'Max', X + W - 6, y + 16.3, 4.3, P.inkSoft, 'right');
      K.ic('rosette', X + 27, y + 16.3, 5.5); K.t(got.length + '/' + L.length, X + 31, y + 16.3, 4.3, P.ink, 'left', {weight: 900});
      const x0 = X + (W - 5 * BW) / 2;
      L.forEach((b, i) => { const cx = x0 + BW / 2 + (i % 5) * BW, cy = y + BTOP + 10.3 + Math.floor(i / 5) * BR, on = got.indexOf(b.id) >= 0;
        if (cy > a.top + a.h + 12 || cy < a.top - 12) return;
        K.disc(cx, cy, 9.3, on ? P.card : P.creamSh, {sh: on ? 1 : 0.5, line: on ? P.butterSh : undefined, lw: on ? 1 : undefined});
        if (on) K.ic(achIco(b), cx, cy, 12.5); else { const v = Math.min(achV(b), b.t), s = fmt(v) + '/' + fmt(b.t), fit = B.ui2.textW(s, {size: 4, weight: 900}) <= 15;
          K.ring(cx, cy, 8.2, v / Math.max(1, b.t), P.leaf, 1); K.alpha(0.28, () => K.ic(achIco(b), cx, fit ? cy - 1.5 : cy, 11, 'off')); if (fit) K.t(s, cx, cy + 5, 4, P.inkSoft, 'center', {weight: 900}); } });
      return BTOP + Math.ceil(L.length / 5) * BR + 2; },
    tap(p, now, a) { if (p.y < a.y + BTOP) { K.modal(K.levelCard()); return; }
      const L = f('achList', []), x0 = a.x + (a.w - 5 * BW) / 2, c = Math.floor((p.x - x0) / BW), r = Math.floor((p.y - a.y - BTOP) / BR), b = L[r * 5 + c];
      if (b && c >= 0 && c < 5) K.modal(badgeCard(b)); },
    badge() { const s = fs(); return Math.max(0, (s.ach || []).length - (s.bSeen == null ? (s.ach || []).length : s.bSeen)); }
  };
})(window.BB);

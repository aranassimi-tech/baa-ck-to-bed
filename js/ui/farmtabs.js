// Baa-ck to Bed: ui/farmtabs.js, the farm panel tabs (spec 11.3-11.6, Uma's docs/cozy-ui.md 5.1). Programmer B. Loads after ui/farm.js and
// draws on the hi-res layer with its sticker kit U.FK. Each tab: {head(now, r, P) -> head height, headTap(p, now), draw(now, a, P) -> content
//   height (a.y is already scrolled), tap(p, now, a) with p in content coordinates, badge() -> red count, (helpers) tourAt(), scrollTo()}.
// Helpers (menu-declutter 4.1 #11-13): one x1 / x10 / Max chip, slim 24-unit cards (icon with a level badge, name, wool/s, the bar to the
//   next x2, green buy pill); a tap on the card opens the helper card (description, next x2, level). Only the next locked tier shows (18 tall).
// Upgrades: the next one or two as cards (target icon with a berry x2 stamp, wool/s now and after, buy pill); a sleepy sheep when none.
// Prizes: the season strip (opens the season card) and the 6 Sleep Mode prizes as framed night pictures; buying plays the 1.5 s preview.
// Badges: no longer a tab; ui/farm.js's level sheet draws TB.badges.grid() and routes taps to gridTap(); badge() is the level star's dot.
(function (B) {
  const U = B.ui, K = U.FK, F21 = B.TUNE.farm21 || {}, fs = () => B.save.get().farm || {}, f = K.f, fmt = K.fmt, TB = U.farmTabs = U.farmTabs || {};
  const wool = () => fs().wool || 0, HID = K.HID, scrolled = () => U.farm.state().scroll || 0;
  // ---------- shared: the panel title (7.3) at the left of every tab's head ----------
  const TNAME = {helpers: 'Helpers', upgrades: 'Upgrades', prizes: 'Prizes', badges: 'Badges'};
  const head = (id, r, P, mw) => { K.fit(K.TX('tab.' + id, TNAME[id]), r.x + 6, r.y + 10, 7.3, mw || 60, P.ink, 'left', {weight: 900}); return 17; };
  const DESC = {lamb: 'Nibbles and fluffs', dog: 'Herds wool your way', shearer: 'Snips fluff all day', wheel: 'Spins tufts to yarn', mill: 'Breeze makes wool', barn: 'Stores heaps of wool',
    loom: 'Weaves wool from sky', starloom: 'Knits with starlight'};
  // ---------- Helpers ----------
  const MODES = [1, 10, 'max'], CH = 26, hop = {}, lastBtn = {};
  const chip = r => ({x: r.x + r.w - 26.5, y: r.y + 2.5, w: 22, h: 11});   // menu-declutter 4.1 #11: one chip cycles x1 -> x10 -> Max
  function cost(h) { const m = K.mode; if (m === 'max') { const n = f('maxBuy', 0, h.id); return {n, c: n > 0 ? f('price', h.price, h.id, 'max') : (h.price != null ? h.price : f('price', Infinity, h.id, 1))}; }
    return {n: m, c: f('price', Infinity, h.id, m)}; }
  const hs = () => f('helpers', []);
  function buyPill(id, X, Y, W, H, can, c, now, label) { const s = K.pScale(id, now), cx = X + W / 2, cy = Y + H / 2;
    K.juice(id, cx, cy, now, () => { const tc = K.pill(X, Y, W, H, can ? 'buy' : 'off', s), dy = s < 1 ? 0.7 : 0;
      if (label) K.fit(label, cx, cy + dy, 5.3, W - 6, tc, 'center', {weight: 900, out: can ? P0().leafSh : null});
      else { K.ic('yarn', X + 7.5, cy + dy, 6.7, can ? 'on' : 'off'); K.fit(isFinite(c) ? fmt(c) : '-', X + 14, cy + dy, 6, W - 16, tc, 'left', {weight: 900}); } }, W, H); K.at(id, cx, cy); }
  const P0 = () => K.P();
  const lvlName = n => { let s = K.TX('farm.level', 'Farm level {n}', {n}); if (!/[a-z]/i.test(s)) s = 'Farm level ' + n; return s; };
  function rows() {                     // the open, revealed tiers (24 + gap), then the next locked one (18 + gap); later tiers stay hidden
    const L = hs(), w = wool(), tr = K.tours(), R = []; let y = 0;
    for (const h of L) { const rv = h.lvl > 0 || w >= 0.5 * (h.price || 0) || tr.indexOf('rv:' + h.id) >= 0;
      if (h.open && rv) { R.push({h, y, ch: CH, lock: false}); y += CH; }
      else if (h.open) { R.push({h, y, ch: CH, lock: false}); break; }   // fix 3: open but not affordable: a normal card with a grey price, no padlock
      else { R.push({h, y, ch: 20, lock: true}); break; } }
    return R; }
  function helperCard(id) { const c = {x: 14, y: 50, w: 102, h: 104}; return {kind: 'helper', draw(x, now) { const P = K.P(), h = hs().find(o => o.id === id) || {}, end = K.card(now, this.t, c.x, c.y, c.w, c.h, x);
      K.fit(K.HN(id), 65, c.y + 9, 7.3, c.w - 10, P.ink, 'center', {weight: 900});
      K.wrap(K.TX('farm.helper.' + id + '.desc', DESC[id] || ''), c.w - 12, 5, 700, 2).forEach((l, j) => K.fit(l, 65, c.y + 17.5 + j * 5.8, 5, c.w - 10, P.inkSoft, 'center', {weight: 700}));
      K.disc(65, c.y + 42, 13, P.creamSh, {sh: 0.8}); K.ic(HID[id] || id, 65, c.y + 42, 18);
      if (h.lvl > 0) { K.disc(75, c.y + 51, 5.3, P.butter, {sh: 0.5, lw: 0.6}); K.starNum(h.lvl > 999 ? fmt(h.lvl) : h.lvl, 75, c.y + 51.3, h.lvl > 99 ? 4 : 5.3); }
      K.fit(K.TX('farm.helper.rate', '+{n}/s', {n: K.fmtR(h.rate || 0)}), 65, c.y + 64, 6, c.w - 10, P.rate, 'center', {weight: 900});
      const pr = h.prev || 0, nx = h.next || 0;
      if (nx) { K.fit(K.TX('help.more', 'Next x2 at level {n}', {n: nx}), 65, c.y + 75, 5, c.w - 10, P.ink, 'center', {weight: 800});
        K.bar(c.x + 12, c.y + 81, c.w - 40, 4, nx > pr ? (h.lvl - pr) / (nx - pr) : 1, P.butter); K.t('x2', c.x + c.w - 12, c.y + 83, 5.3, P.x2, 'right', {weight: 900});
        K.t((h.lvl || 0) + '/' + nx, 65, c.y + 93, 4.7, P.inkSoft, 'center', {weight: 800}); }
      end(); }, tap: () => 'close'}; }
  TB.helpers = {
    head(now, r, P) { head('helpers', r, P, r.w - 36); const c = chip(r), m = K.mode, cx = c.x + c.w / 2, cy = c.y + c.h / 2;
      K.juice('mode', cx, cy, now, () => { const tc = K.pill(c.x, c.y, c.w, c.h, 'chipOn', K.pScale('mode', now));
        K.fit(m === 'max' ? K.TX('farm.buy.max', 'Max') : 'x' + m, cx, cy, 5.3, c.w - 3, tc, 'center', {weight: 900}); }, c.w, c.h);
      MODES.forEach(q => K.at('mode:' + q, cx, cy)); K.at('mode', cx, cy); return 16; },
    headTap(p, now) { const c = chip(U.farm.zones().panel); if (p.x >= c.x - 4 && p.x < c.x + c.w + 4 && p.y >= c.y - 4 && p.y < c.y + c.h + 4) { K.mode = MODES[(MODES.indexOf(K.mode) + 1) % MODES.length]; K.press('mode', now); } },
    setMode(m) { if (MODES.indexOf(m) >= 0) K.mode = m; },
    draw(now, a, P) { const R = rows(), w = wool(); Object.keys(lastBtn).forEach(k => { lastBtn[k] = null; });
      R.forEach(o => { const h = o.h, y = a.y + o.y, X = a.x, W = a.w;
        if (y > a.top + a.h + 2 || y + o.ch < a.top - 2) return;
        if (o.lock) { const cy = y + 8.5; K.stk(X, y, W, 17, 6, P.creamSh, {sh: 0.8});   // 4.1 #13: the next locked tier only, 18 tall
          K.disc(X + 9.5, cy, 6.3, P.off, {sh: 0, lw: 0.6}); K.alpha(0.3, () => K.ic(HID[h.id] || h.id, X + 9.5, cy, 9, 'off')); K.ic('lock', X + 9.5, cy + 0.4, 6.3);
          K.fit(K.HN(h.id), X + 19, cy - 2.6, 5.3, W - 24, P.inkSoft, 'left', {weight: 800});
          K.fit(lvlName(h.openAt), X + 19, cy + 3.4, 4.3, W - 24, P.inkSoft, 'left', {weight: 700});
          return; }
        const rvd = h.lvl === 0 && K.tours().indexOf('rv:' + h.id) < 0; if (rvd) { K.seen('rv:' + h.id); K.pop(X + 12, y + 4, '+', {k: 2, col: P.butter}); }
        const ch = CH - 2.5, cy = y + ch / 2, bx = X + W - 39.5, tw = bx - X - 28;
        K.stk(X, y, W, ch, 6, P.card, {sh: 1}); K.disc(X + 12, cy, 9, P.creamSh, {sh: 0, lw: 0.6});
        const hy = hop[h.id] && now - hop[h.id] < 240 ? -3 * Math.sin(Math.PI * (now - hop[h.id]) / 240) : 0;
        K.ic(HID[h.id] || h.id, X + 12, cy + hy, 12.5); K.at('help:' + h.id, X + 12, cy);
        if (h.lvl > 0) K.disc(X + 19.3, y + 18.3, 4.2, P.butter, {sh: 0.4, lw: 0.6}), K.starNum(h.lvl > 999 ? fmt(h.lvl) : h.lvl, X + 19.3, y + 18.5, h.lvl > 99 ? 3.3 : 4.4);
        const nw = K.fit(K.HN(h.id), X + 25.5, y + 6, 5.7, tw, P.ink, 'left', {weight: 800}) || 0;
        const rs = K.fmtR(h.rate || 0) + '/s'; if (h.lvl > 0 && rs.length * 2.3 < tw - nw - 2) K.fit(rs, X + 27.5 + nw, y + 6.4, 4, tw - nw - 2, P.inkSoft, 'left', {weight: 700});   // the helper's total: small and quiet
        const pr = h.prev || 0, nx = h.next || 0, xs = nx ? K.TX('farm.helper2.x2', 'x2 at {n}', {n: nx}) : '', xw = xs ? B.ui2.textW(xs, {size: 4.3, weight: 900}) + 2 : 0;
        K.bar(X + 25.5, y + 13.2, tw - xw, 3.3, nx > pr ? (h.lvl - pr) / (nx - pr) : 1, P.butter); if (xs) K.t(xs, X + 25.5 + tw, y + 14.9, 4.3, P.x2, 'right', {weight: 900});   // the next x2
        const c = cost(h), can = c.n > 0 && c.c <= w, by = y + 8.2, gn = h.gain ? h.gain(K.mode) : 0;
        if (gn > 0) K.fit('+' + K.fmtR(gn) + '/s', bx + 18.7, y + 4.4, 4.4, 37, can ? P.rate : P.inkSoft, 'center', {weight: 900});   // fix 3: what this buy adds (x1 / x10 / Max)
        buyPill('buy:' + h.id, bx, by, 37.5, 12.5, can, c.c, now); lastBtn[h.id] = {x: bx + 18.7, y: by + 6.2};
      });
      const e = R[R.length - 1]; return e ? e.y + e.ch : 0; },
    tap(p, now, a) { const o = rows().find(q => p.y >= a.y + q.y && p.y < a.y + q.y + q.ch); if (!o) return; const h = o.h;
      if (o.lock) { K.toast(K.HN(h.id), h.open ? '' : lvlName(h.openAt), 'lock'); return; }
      if (p.x < a.x + a.w - 42) { K.press('help:' + h.id, now); K.modal(helperCard(h.id)); return; }   // the card: description, next x2, level
      const n = f('buy', 0, h.id, K.mode); K.press('buy:' + h.id, now);
      if (n > 0) { hop[h.id] = now; K.pop(a.x + 19.3, a.y + o.y - scrolled() + 21, '+' + n, {k: 1.5}); K.seen('t:buy'); } },
    badge() { return hs().filter(h => { if (!h.open) return false; const m = f('maxBuy', 0, h.id); return m > 0 && (h.lvl === 0 || (h.next && h.lvl + m >= h.next)); }).length; },   // only a new helper or an x2 in reach
    tourAt() { const b = lastBtn.lamb, h = hs()[0]; if (!b || !h || f('price', Infinity, 'lamb', 1) > wool()) return null; return b; },
    scrollTo() { const R = rows(), w = wool(); let best = null, c = Infinity; R.forEach(o => { const p = f('price', Infinity, o.h.id, 1); if (!o.lock && p <= w && p < c) { c = p; best = o; } });
      return best && best.y > CH ? best.y - CH : 0; }
  };
  // ---------- Upgrades ----------
  const CU = 34, ups = () => f('upgrades', []);
  const upMul = u => u.helper === 'tap' ? '+' + Math.round(((F21.tap && F21.tap.upPct) || 0.02) * 100) + '%' : 'x' + (F21.upgMul || 2);
  const upDesc = u => u.helper === 'tap' ? K.TX('farm.upgrade.tapDesc', 'Taps: +{n}% of wool/s', {n: Math.round(((F21.tap && F21.tap.upPct) || 0.02) * 100)}) : K.TX('farm.upgrade.desc', '{helper}: x2 wool', {helper: K.HN(u.helper)});
  TB.upgrades = {
    head(now, r, P) { return head('upgrades', r, P, r.w - 12); },
    draw(now, a, P) { const cx = a.x + a.w / 2;
      if (!f('feature', true, 'upgrades')) { const n = (F21.feat && F21.feat.upgrades) || 3; K.disc(cx, a.y + 18, 12, P.creamSh, {sh: 0.6}); K.ic('lock', cx, a.y + 18, 13);
        K.disc(cx + 11, a.y + 8, 5.3, P.butter, {sh: 0.5, lw: 0.6}); K.starNum(n, cx + 11, a.y + 8.3, 5.5); K.fit(K.TX('farm.helper.locked', 'Opens at farm level {n}', {n}), cx, a.y + 38, 5.3, a.w - 8, P.ink); return 46; }
      const L = ups();
      if (!L.length) { K.ic('sleepyEmpty', cx, a.y + 20, 26); for (let i = 0; i < 3; i++) K.alpha(0.3 + 0.7 * (Math.floor(now / 400) % 3 === i ? 1 : 0), () => B.ui2.circle(cx - 4 + i * 4, a.y + 37, 1.2, P.inkSoft));
        K.fit(K.TX('farm.upgrade.none', 'More upgrades soon'), cx, a.y + 46, 5.3, a.w - 8, P.ink); return 54; }
      const H = hs();
      L.forEach((u, i) => { const y = a.y + i * CU, X = a.x, W = a.w, ch = CU - 2.7, cy = y + ch / 2, can = u.can || (u.cost || 0) <= wool(), ic = HID[u.helper] || u.helper, tw = W - 42 - 31 - 2;
        K.stk(X, y, W, ch, 7, P.card, {sh: 1}); K.disc(X + 14, cy, 10, P.creamSh, {sh: 0, lw: 0.6}); K.ic(ic, X + 14, cy, 14);
        const m = upMul(u), mw = Math.max(12, B.ui2.textW(m, {size: 4.3, weight: 900}) + 4.5); K.pill(X + 14 - mw / 2, cy + 5.6, mw, 7.5, 'berry'); K.t(m, X + 14, cy + 9.4, 4.3, P.btnInk, 'center', {weight: 900});
        K.fit(K.T('upgrades', u.id) || u.id, X + 31, y + 6, 5.7, tw, P.ink, 'left', {weight: 800});
        const dl = K.wrap(upDesc(u), tw, 4.7, 700, 2); dl.forEach((l, j) => K.fit(l, X + 31, y + 12 + j * 5.4, 4.7, tw, P.inkSoft, 'left', {weight: 700}));
        if (u.helper === 'tap') { K.ic('questTap', X + 34, y + 24.8, 6); K.fit('+' + fmt(f('tapValue', 0)), X + 38.5, y + 24.8, 4.6, tw - 8, P.rate, 'left', {weight: 900}); }
        else { const h = H.find(o => o.id === u.helper) || {}, r = h.rate || 0, k = F21.upgMul || 2;
          K.fit('+' + K.fmtR(r) + '/s  >  +' + K.fmtR(r * k) + '/s', X + 31, y + 24.8, 4.6, tw, P.rate, 'left', {weight: 900}); }
        buyPill('up:' + i, X + W - 42, cy - 7.7, 40, 15.4, can, u.cost, now); });
      return L.length * CU; },
    tap(p, now, a) { const L = ups(), i = Math.floor((p.y - a.y) / CU), u = L[i]; if (!u) return;
      if (p.x >= a.x + a.w - 45) { K.press('up:' + i, now); if (f('buyUpgrade', false, u.id)) K.burst('upgrade', {x: 65, y: 86, stamp: HID[u.helper] || u.helper, s: 'x2'}); return; }
      K.toast(K.T('upgrades', u.id), upDesc(u), HID[u.helper] || u.helper); },
    badge() { return f('feature', true, 'upgrades') ? ups().filter(u => u.can || (u.cost || 0) <= wool()).length : 0; }
  };
  // ---------- Prizes and seasons ----------
  const SEASONS = (F21.year && F21.year.seasons) || ['spring', 'summer', 'autumn', 'winter'], PT = {w: 57.3, h: 54, gx: 4.7, gy: 3.3}, SH = 0;   // the season row lives in the Goals sheet only
  const prizes = () => f('prizes', []);
  // v2.3 night extras: Mira's icon 'extra<Id>' when it exists, else a simple placeholder on the night tile
  const EXIC = {lanterns: 'extraLanterns', dyelilac: 'extraDyelilac', moonface: 'extraMoonface', aurora: 'extraAurora', dyemint: 'extraDyemint', meteors: 'extraMeteors'};
  function exPic(id, X, Y, W, H, ghost) { const u = B.ui2, x = u.ctx, cx = X + W / 2, cy = Y + H / 2, a0 = x.globalAlpha; if (ghost) x.globalAlpha = a0 * 0.45;
    if (K.hasIc(EXIC[id])) K.ic(EXIC[id], cx, cy, H - 4);
    else if (id === 'lanterns') { u.round(X + 6, cy - 5, W - 12, 0.8, 0.4, '#6b4430', null); [-12, 0, 12].forEach(d => { u.circle(cx + d, cy + 1, 4.2, 'rgba(255,190,110,0.25)', null); u.round(cx + d - 1.8, cy - 2.4, 3.6, 5.6, 1.6, '#ffc27a', ['#6b4430', 0.5]); }); }
    else if (id === 'dyelilac' || id === 'dyemint') u.circle(cx, cy, 7, id === 'dyelilac' ? '#c6a6ec' : '#9fe0c4', ['#6b4430', 0.6]);
    else if (id === 'moonface') { u.circle(cx, cy, 7, '#fff1c4', ['#6b4430', 0.6]); u.round(cx - 3.5, cy - 0.6, 2, 0.7, 0.3, '#6b4430', null); u.round(cx + 1.5, cy - 0.6, 2, 0.7, 0.3, '#6b4430', null); u.round(cx - 4, cy - 9, 8, 3.5, 1.7, '#7a5cc8', ['#6b4430', 0.5]); }
    else if (id === 'aurora') { [['#8a6ad8', 0], ['#5ac8b8', 3]].forEach(q => u.round(X + 6, cy - 3 + q[1], W - 12, 2.6, 1.3, q[0], null)); }
    else if (id === 'meteors') { u.round(cx - 9, cy - 1, 14, 1.2, 0.6, 'rgba(255,241,196,0.5)', null); u.circle(cx + 6, cy - 0.4, 1.6, '#fff1c4', null); }
    x.globalAlpha = a0; }
  function pic(o, X, Y, W, H, ghost, P) {   // the art draws straight into the hi-res layer, clipped and scaled (as pick.js picture())
    const A = B.art, tl = (A && A.PICK && A.PICK.tiles) || {w: 34, h: 26}, x = B.ui2.ctx, k = W / (tl.w - 2);
    x.save(); B.ui2.round(X, Y, W, H, 4); x.clip(); x.fillStyle = '#2a2e5a'; x.fillRect(X, Y, W, H);
    try { if (o.kind === 'extras') exPic(o.id, X, Y, W, H, ghost); else if (A && typeof A.pickTile === 'function') { x.translate(X - k, Y + H - tl.h * k); x.scale(k, k); A.pickTile(x, o.kind.slice(0, -1), o.id, 0, 0, ghost ? 'locked' : false); } } catch (e) {}
    x.restore(); x.globalAlpha = 1; B.ui2.round(X, Y, W, H, 4, null, [P.line, 0.6]); }
  function preview(o) { return {kind: 'preview', full: true, draw(x, now) { const P = K.P(), u = now - this.t, M = 1500, k = Math.min(1, u / 400, (M - u) / 400), sv = B.save.get();
      if (u > M) { K.modal(null); K.burst('prize', {stamp: 'gift'}); for (let i = 0; i < 8; i++) K.pop(20 + Math.random() * 90, 60 + Math.random() * 60, '+', {k: 2, col: P.butter}); return; }
      x.save(); try { if (B.art && B.art.draw) B.art.draw(x, {p: 0.6, dim: 1, stage: 'preview', field: o.kind === 'fields' ? o.id : sv.sel.field, fence: o.kind === 'fences' ? o.id : sv.sel.fence,
        sheep: {x: 40, y: B.TUNE.groundY, frame: 0, curl: 0, wobble: 0}, nums: [], ripples: [], stars: (U.STARS || []).map((s, i) => ({x: s[0], y: s[1], a: 0.8, k: i})), line: {text: '', a: 0}, fade: 0, dimmer: 1}); } catch (e) {} x.restore();
      x.globalAlpha = 1 - k; x.fillStyle = P.veil; x.fillRect(0, 0, B.W, B.H); x.globalAlpha = 1;
      const nm = K.T('prizes', o.id); if (nm) { const w = B.ui2.textW(nm, {size: 7}) + 14; K.alpha(k, () => { K.stk(65 - w / 2, 32, w, 14, 7, '#2a2547', {sh: 1, line: '#514a7a'}); K.t(nm, 65, 39, 7, '#d8cfee'); }); } },
    tap: () => {}}; }
  const PKIND = o => K.TX('farm.prize.kind.' + o.kind.slice(0, -1), o.kind === 'fields' ? 'Field' : o.kind === 'extras' ? 'Night extra' : 'Fence');
  TB.prizes = {
    head(now, r, P) { return head('prizes', r, P, r.w - 12); },
    draw(now, a, P) { const s = f('season', {id: 'spring', day: 1, daysLeft: 6}, now), X = a.x, W = a.w, sv = fs(); let y = a.y;
      const L = prizes(), nx = L.findIndex(o => !o.owned), w = wool();
      L.forEach((o, i) => { const TX = X + (i % 2) * (PT.w + PT.gx), TY = y + Math.floor(i / 2) * (PT.h + PT.gy), next = i === nx, later = !o.owned && !next, cx = TX + PT.w / 2;
        K.stk(TX, TY, PT.w, PT.h, 6, P.card, {sh: 1, line: next ? P.butterSh : undefined, lw: next ? 1.1 : undefined});
        pic(o, TX + 3, TY + 3, PT.w - 6, 22.7, later, P);
        K.fit(K.T('prizes', o.id) || o.id, cx, TY + 30.6, 5.3, PT.w - 6, later ? P.inkSoft : P.ink, 'center', {weight: 800});
        if (o.owned) { K.disc(TX + PT.w - 7, TY + 7, 4.6, P.leaf, {sh: 0.5, lw: 0.6}); K.ic('tick', TX + PT.w - 7, TY + 7, 6.5); K.fit(K.TX('farm.prize.owned', 'In your bed'), cx, TY + 37, 4.3, PT.w - 6, P.rate, 'center', {weight: 800}); }
        else { K.fit(PKIND(o), cx, TY + 37, 4.3, PT.w - 6, P.inkSoft, 'center', {weight: 700});
          if (later) { K.disc(cx, TY + 14.3, 6.5, P.creamSh, {sh: 0.5, lw: 0.6}); K.ic('lock', cx, TY + 14.3, 8); }
          if (o.can) buyPill('prize:' + i, TX + 6, TY + 40.5, PT.w - 12, 10.5, true, o.cost, now, K.TX('farm.prize.buy', 'Get it'));
          else { if (next) K.bar(TX + 4, TY + 41.4, PT.w - 8, 2.6, w / (o.cost || 1), P.leaf); K.ic('yarn', TX + 10, TY + 48, 5.6); K.fit(fmt(o.cost), TX + 15, TY + 48, 5.3, PT.w - 18, P.ink, 'left', {weight: 900}); } }
        K.at('prize:' + i, cx, TY + PT.h / 2); });
      return SH + Math.ceil(L.length / 2) * (PT.h + PT.gy); },
    tap(p, now, a) {
      const L = prizes(), c = Math.floor((p.x - a.x) / (PT.w + PT.gx)), r = Math.floor((p.y - a.y - SH) / (PT.h + PT.gy)), o = L[r * 2 + c];
      if (!o || c > 1 || c < 0) return; const nm = K.T('prizes', o.id) || o.id, ds = K.TX('farm.prize.' + o.id + '.desc', '');
      if (o.owned) { K.toast(nm, ds || K.TX('farm.prize.owned', 'In your bed'), 'gift'); return; }
      K.press('prize:' + L.indexOf(o), now); if (f('buyPrize', false, o.kind, o.id)) K.modal(preview(o)); else K.toast(nm, ds || PKIND(o), 'gift'); },
    badge() { return prizes().filter(o => o.can).length; },
    scrollTo(id) { const L = prizes(), j = id != null ? L.findIndex(o => o.id === id) : -1, i = j >= 0 ? j : L.findIndex(o => !o.owned); return i > 1 ? SH + Math.floor(i / 2) * (PT.h + PT.gy) - 6 : 0; }
  };
  // ---------- Badges: the level star, then every badge ----------
  const BW = 23.3, BR = 24, BTOP = 25, HOW = {total: 'Make {n} wool in all', own: 'Own {n} {helper}', golds: 'Catch {n} gold sheep', seasons: 'Play through {n} seasons', taps: 'Tap {n} times', flies: 'Catch {n} fireflies'};
  const achIco = a => a.kind === 'total' ? 'yarn' : a.kind === 'own' ? HID[a.helper] || a.helper : a.kind === 'golds' ? 'goldSheep' : a.kind === 'seasons' ? 'seasonSpring' : a.kind === 'taps' ? 'questTap' : a.kind === 'flies' ? 'firefly' : 'rosette';
  const achV = a => { const s = fs(); return a.kind === 'total' ? s.total || 0 : a.kind === 'own' ? (s.own || {})[a.helper] || 0 : a.kind === 'golds' ? s.golds || 0 :
    a.kind === 'seasons' ? (f('season', {i: 0}) || {}).i || 0 : a.kind === 'taps' ? s.taps || 0 : s.flies || 0; };
  const how = b => K.TX(b.kind === 'own' ? ['farm.badge.how.' + b.helper, 'farm.badge.how.own'] : 'farm.badge.how.' + b.kind, HOW[b.kind] || '', {n: fmt(b.t), helper: K.HN(b.helper || 'lamb')});
  function badgeCard(b, back) { const c = {x: 18, y: 50, w: 94, h: 96}; return {kind: 'badge', draw(x, now) { const P = K.P(), on = f('ach', []).indexOf(b.id) >= 0, end = K.card(now, this.t, c.x, c.y, c.w, c.h, x);
      K.disc(65, c.y + 22, 15, on ? P.butter : P.creamSh, {sh: 1}); if (on) K.ic(achIco(b), 65, c.y + 22, 22); else K.alpha(0.35, () => K.ic(achIco(b), 65, c.y + 22, 22, 'off'));
      K.fit(K.T('badges', b.id) || '', 65, c.y + 45, 6, c.w - 10, P.ink, 'center', {weight: 900});
      K.wrap(how(b), c.w - 12, 5, 700, 2).forEach((l, j) => K.fit(l, 65, c.y + 53.5 + j * 6, 5, c.w - 10, P.inkSoft, 'center', {weight: 700}));
      if (on) { K.disc(65, c.y + 78, 6, P.leaf, {sh: 0.5}); K.ic('tick', 65, c.y + 78, 8); }
      else { K.bar(c.x + 12, c.y + 70, c.w - 24, 4, achV(b) / Math.max(1, b.t), P.leaf); K.t(fmt(Math.min(achV(b), b.t)) + '/' + fmt(b.t), 65, c.y + 82, 5.3, P.inkSoft, 'center', {weight: 800}); }
      end(); }, tap: () => { if (back) { K.modal(back); return; } return 'close'; }}; }
  TB.badges = {
    count: () => ({n: f('ach', []).length, m: f('achList', []).length}),
    grid(now, a, P) { const X = a.x, W = a.w, y = a.y - BTOP, L = f('achList', []), got = f('ach', []);   // a: the sheet's clipped, scrolled area
      const x0 = X + (W - 5 * BW) / 2;
      L.forEach((b, i) => { const cx = x0 + BW / 2 + (i % 5) * BW, cy = y + BTOP + 10.3 + Math.floor(i / 5) * BR, on = got.indexOf(b.id) >= 0;
        if (cy > a.top + a.h + 12 || cy < a.top - 12) return;
        K.disc(cx, cy, 9.3, on ? P.card : P.creamSh, {sh: on ? 1 : 0.5, line: on ? P.butterSh : undefined, lw: on ? 1 : undefined});
        if (on) K.ic(achIco(b), cx, cy, 12.5); else { const v = Math.min(achV(b), b.t), s = fmt(v) + '/' + fmt(b.t), fit = B.ui2.textW(s, {size: 4, weight: 900}) <= 15;
          K.ring(cx, cy, 8.2, v / Math.max(1, b.t), P.leaf, 1); K.alpha(0.28, () => K.ic(achIco(b), cx, fit ? cy - 1.5 : cy, 11, 'off')); if (fit) K.t(s, cx, cy + 5, 4, P.inkSoft, 'center', {weight: 900}); } });
      return Math.ceil(L.length / 5) * BR + 2; },
    gridTap(p, a, back) { const L = f('achList', []), x0 = a.x + (a.w - 5 * BW) / 2, c = Math.floor((p.x - x0) / BW), r = Math.floor((p.y - a.y) / BR), b = L[r * 5 + c];
      if (b && c >= 0 && c < 5 && p.y >= a.y) { K.modal(badgeCard(b, back)); return true; } return false; },
    badge() { const s = fs(); return Math.max(0, (s.ach || []).length - (s.bSeen == null ? (s.ach || []).length : s.bSeen)); }
  };
})(window.BB);

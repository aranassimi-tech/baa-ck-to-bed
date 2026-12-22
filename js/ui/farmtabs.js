// Baa-ck to Bed: ui/farmtabs.js, the farm panel tabs (spec 11.3-11.6, Uma 1.4-1.5). Programmer B. Loads after ui/farm.js and uses its kit U.FK.
// Each tab: {head(ctx, now, r, P) -> head height, headTap(p, now), draw(ctx, now, a, P) -> content height (a.y is already scrolled),
//   tap(p, now, a) with p in content coordinates, badge() -> count you can buy or claim, (helpers) tourAt(), scrollTo()}.
// Helpers: x1 / x10 / MAX toggle, one card per tier (icon, level, wool/s, milestone bar, buy button with the total cost); locked tiers show a
//   silhouette with the farm level that opens them; a tier never owned stays a silhouette until half its price is saved.
// Upgrades: the next one or two as 28x29 tiles; a tap opens a detail card with its name (BB.TEXT.farm.upgrades) and the buy button.
// Goals: farm level and XP, the season festival, three quests with claim buttons, then the badge wall (tap a badge: its name).
// Prizes: the calendar (4 seasons, day, rosettes, keepsakes) and the 6 Sleep Mode prizes as night tiles; buying plays the 1.5 s night preview.
(function (B) {
  const U = B.ui, K = U.FK, F21 = B.TUNE.farm21 || {}, fs = () => B.save.get().farm || {}, f = K.f, fmt = K.fmt, TB = U.farmTabs = U.farmTabs || {};
  const wool = () => fs().wool || 0, now0 = () => Date.now();
  // ---------- Helpers ----------
  const MODES = [1, 10, 'max'], CH = 21, hop = {}, lastBtn = {};
  const chips = r => MODES.map((m, i) => ({m, x: r.x + r.w - 62 + i * 20, y: r.y + 2, w: 18, h: 13}));
  function cost(h) { const m = K.mode; if (m === 'max') { const n = f('maxBuy', 0, h.id); return {n, c: n > 0 ? f('price', h.price, h.id, 'max') : (h.price != null ? h.price : f('price', Infinity, h.id, 1))}; }
    return {n: m, c: f('price', Infinity, h.id, m)}; }
  const hs = () => f('helpers', []);
  TB.helpers = {
    head(x, now, r, P) { K.ico(x, 'lamb', r.x + 10, r.y + 9, 1, P);
      chips(r).forEach(c => { const on = K.mode === c.m, tc = K.btn(x, c.x, c.y, c.w, c.h, on ? 'chipOn' : 'flat', P);
        K.txt(x, c.m === 'max' ? 'MAX' : 'x' + c.m, c.x + c.w / 2, c.y + 4, {col: K.has('lamb') ? tc : on ? '#fff3d6' : P.ink}); }); return 17; },
    headTap(p, now) { const r = U.farm.zones().panel, c = chips(r).find(c => p.x >= c.x - 1 && p.x < c.x + c.w + 1 && p.y >= c.y - 2 && p.y < c.y + c.h + 2); if (c) K.mode = c.m; },
    draw(x, now, a, P) { const L = hs(), w = wool(), tr = K.tours();
      L.forEach((h, i) => { const y = a.y + i * CH, X = a.x, W = a.w;
        if (y > a.top + a.h + 2 || y + CH < a.top - 2) return;
        const rv = h.lvl > 0 || w >= 0.5 * (h.price || 0) || tr.indexOf('rv:' + h.id) >= 0;
        if (h.open && rv && h.lvl === 0 && tr.indexOf('rv:' + h.id) < 0) { K.seen('rv:' + h.id); K.pop(X + 10, y + 4, '+', {k: 2, col: P.gold}); }
        K.box(x, X, y, W, CH - 1, h.open ? P.cream : P.creamSh, P.edge, 3);
        if (!h.open || !rv) { x.globalAlpha = 0.35; K.ico(x, h.id, X + 10, y + 10, 0.35, P); x.globalAlpha = 1;
          if (!h.open) { K.ico(x, 'lock', X + 30, y + 10, 1, P); K.txt(x, 'L' + h.openAt, X + 38, y + 8, {col: P.inkSoft, al: 'l'}); }
          else { const c = cost(h); K.bar(x, X + 26, y + 9, 50, 3, w / (c.c || 1), P.gold, P.track); } lastBtn[h.id] = null; return; }
        const hy = hop[h.id] && now - hop[h.id] < 240 ? -Math.round(3 * Math.sin(Math.PI * (now - hop[h.id]) / 240)) : 0;
        K.ico(x, h.id, X + 10, y + 10 + hy, 1, P);
        const lv = 'x' + h.lvl, k = lv.length <= 3 ? 2 : 1; K.txt(x, lv, X + 20, y + (k === 2 ? 2 : 3), {k, col: P.ink, al: 'l'});
        K.txt(x, '+' + K.fmtR(h.rate || 0) + '/s', X + 20, y + 13, {col: P.rate, al: 'l'});
        const pr = h.prev || 0, nx = h.next || 0, ms = nx > pr ? (h.lvl - pr) / (nx - pr) : 1;
        K.bar(x, X + 50, y + 4, 30, 3, ms, P.gold, P.track); if (nx) K.txt(x, String(nx), X + 50, y + 10, {col: P.inkSoft, al: 'l'});
        const c = cost(h), can = c.n > 0 && c.c <= w, bx = X + W - 41, by = y + 2, pr2 = K.pressed(h.id, now);
        const tc = K.btn(x, bx, by, 40, 16, can ? 'on' : 'off', P, pr2); K.ico(x, 'wool', bx + 7, by + 8 + (pr2 ? 1 : 0), 1, P);
        K.txt(x, isFinite(c.c) ? fmt(c.c) : '-', bx + 24, by + 5 + (pr2 ? 1 : 0), {col: tc});
        if (!can && isFinite(c.c) && c.c > 0) K.bar(x, bx + 2, by + 13, 36, 1, w / c.c, P.gold, P.offDk);
        lastBtn[h.id] = {x: bx + 20, sy: by + 8};
      });
      return L.length * CH; },
    tap(p, now, a) { const L = hs(), i = Math.floor((p.y - a.y) / CH); const h = L[i]; if (!h || !h.open) return;
      const bx = a.x + a.w - 41; if (p.x < bx - 4) return;   // the button (40x16, hit 20 tall with the card)
      const k = K.mode, n = f('buy', 0, h.id, k);
      K.press(h.id, now);
      if (n > 0) { hop[h.id] = now; K.pop(a.x + 10, a.y + i * CH - (U.farm.state().scroll || 0) + 2, '+' + n, {k: 1}); K.seen('t:buy'); } },
    badge() { return hs().filter(h => h.open && (f('maxBuy', null, h.id) != null ? f('maxBuy', 0, h.id) > 0 : f('price', Infinity, h.id, 1) <= wool())).length; },
    tourAt() { const b = lastBtn.lamb, h = hs()[0]; if (!b || !h || f('price', Infinity, 'lamb', 1) > wool()) return null; return {x: b.x, y: b.sy}; },
    scrollTo() { const L = hs(), w = wool(); let best = -1, c = Infinity; L.forEach((h, i) => { const p = f('price', Infinity, h.id, 1); if (h.open && p <= w && p < c) { c = p; best = i; } });
      return best > 2 ? (best - 1) * CH : 0; }
  };
  // ---------- Upgrades ----------
  const UT = {w: 28, h: 29, gap: 2};
  const ups = () => f('upgrades', []);
  function upgCard(u) { return {kind: 'upgrade', draw(x, now, P) { const c = {x: 15, y: 60, w: 100, h: 110};
      x.globalAlpha = 0.45; x.fillStyle = P.veil; x.fillRect(0, 0, B.W, B.H); x.globalAlpha = 1;
      K.box(x, c.x, c.y, c.w, c.h, P.card, P.edge, 7); x.save(); x.translate(65, c.y + 26); x.scale(2.4, 2.4); K.ico(x, u.helper === 'tap' ? 'tap' : u.helper, 0, 0, 1, P); x.restore();
      K.word(x, K.T('upgrades', u.id), 65, c.y + 48, {col: P.ink});
      K.txt(x, u.helper === 'tap' ? '+' + Math.round(((F21.tap && F21.tap.upPct) || 0.02) * 100) + '%' : 'x' + (F21.upgMul || 2), 65, c.y + 60, {k: 2, col: P.red});
      const can = (u.cost || 0) <= wool(), tc = K.btn(x, 35, c.y + 82, 60, 18, can ? 'on' : 'off', P); K.ico(x, 'wool', 46, c.y + 91, 1, P); K.txt(x, fmt(u.cost), 70, c.y + 88, {col: tc}); },
    tap(p, now) { if (p.x >= 33 && p.x < 97 && p.y >= 140 && p.y < 162) { if (f('buyUpgrade', false, u.id)) { K.burst('upgrade', {x: 65, y: 86, stamp: u.helper === 'tap' ? 'tap' : u.helper, s: 'x2'}); return 'close'; } return; } return 'close'; }}; }
  TB.upgrades = {
    draw(x, now, a, P) { if (!f('feature', true, 'upgrades')) { K.ico(x, 'lock', a.x + a.w / 2 - 8, a.y + 20, 1, P); K.txt(x, 'L' + ((F21.feat && F21.feat.upgrades) || 3), a.x + a.w / 2 + 2, a.y + 18, {k: 2, col: P.inkSoft, al: 'l'}); return 40; }
      const L = ups(); L.forEach((u, i) => { const X = a.x + 2 + (i % 4) * (UT.w + UT.gap), Y = a.y + 2 + Math.floor(i / 4) * (UT.h + UT.gap), can = u.can || (u.cost || 0) <= wool();
        K.box(x, X, Y, UT.w, UT.h, P.cream, can ? P.green : P.edge, 4); if (can) { x.strokeStyle = P.green; x.lineWidth = 1; K.rr(x, X + 1.5, Y + 1.5, UT.w - 3, UT.h - 3, 3); x.stroke(); }
        K.ico(x, u.helper === 'tap' ? 'tap' : u.helper, X + UT.w / 2, Y + 8, 1, P); K.txt(x, u.helper === 'tap' ? '+2%' : 'x2', X + UT.w / 2, Y + 14, {col: P.red});
        K.txt(x, fmt(u.cost), X + UT.w / 2, Y + 21, {col: P.ink}); });
      if (!L.length) K.ico(x, 'tick', a.x + a.w / 2, a.y + 20, 1, P);
      return 4 + Math.ceil(L.length / 4) * (UT.h + UT.gap); },
    tap(p, now, a) { const L = ups(), c = Math.floor((p.x - a.x - 2) / (UT.w + UT.gap)), r = Math.floor((p.y - a.y - 2) / (UT.h + UT.gap)), u = L[r * 4 + c]; if (u && c >= 0 && c < 4) K.modal(upgCard(u)); },
    badge() { return f('feature', true, 'upgrades') ? ups().filter(u => u.can || (u.cost || 0) <= wool()).length : 0; }
  };
  // ---------- Goals: level, festival, quests, badges ----------
  const RH = 21, qIco = id => { const k = String(id || '').split(':'); return {own: k[1] || 'lamb', milestone: k[1] || 'badge', taps: 'lamb', combo: 'ribbon', crits: 'star', gold: 'golden',
    flies: 'firefly', upgrades: 'shears', earn: 'wool', rate: 'rate', sack: 'sack', basket: 'basket'}[k[0]] || k[0]; };
  const achIco = a => a.kind === 'total' ? 'wool' : a.kind === 'own' ? a.helper : a.kind === 'golds' ? 'golden' : a.kind === 'seasons' ? 'spring' : a.kind === 'taps' ? 'tap' : a.kind === 'flies' ? 'firefly' : a.kind;
  function rows() { const r = [{k: 'level'}], fe = f('festival', null); if (fe) r.push({k: 'fest', o: Object.assign({}, fe, {done: !!fe.done && !fe.claimed, got: !!fe.claimed})}); f('quests', []).forEach((q, i) => r.push({k: 'quest', o: q, i})); return r; }
  function claimBtn(x, X, Y, done, now, P) { const pl = done ? 0.5 + 0.5 * Math.sin(now / 400) : 0; const tc = K.btn(x, X, Y, 30, 16, done ? 'gold' : 'off', P);
    if (done) { x.globalAlpha = 0.3 * pl; x.fillStyle = '#fff3d6'; x.fillRect(X + 2, Y + 2, 26, 11); x.globalAlpha = 1; } return tc; }
  TB.goals = {
    draw(x, now, a, P) { const R = rows(); let y = a.y;
      R.forEach(r => { const X = a.x, W = a.w; K.box(x, X, y, W, RH - 1, r.o && r.o.done ? P.gold : P.cream, P.edge, 3);
        if (r.k === 'level') { const lv = f('level', 1), xp = f('xp', {xp: 0, at: 0, next: null}); K.ico(x, 'rosette', X + 10, y + 10, 1, P);
          K.txt(x, 'L' + lv, X + 20, y + 3, {k: 2, col: P.ink, al: 'l'}); const sh = xp.next ? (xp.xp - xp.at) / Math.max(1, xp.next - xp.at) : 1;
          K.bar(x, X + 46, y + 6, W - 52, 4, sh, P.blue, P.track); K.txt(x, xp.next ? (xp.xp - xp.at) + '/' + (xp.next - xp.at) : 'MAX', X + W - 6, y + 12, {col: P.inkSoft, al: 'r'}); }
        else { const o = r.o, ic = r.k === 'fest' ? (o.id || 'festival') : qIco(o.id); K.ico(x, ic, X + 10, y + 10, 1, P);
          K.bar(x, X + 20, y + 5, W - 58, 4, (o.n || 0) / Math.max(1, o.goal || 1), o.done ? P.goldSh : P.green, P.track);
          K.txt(x, fmt(Math.min(o.n || 0, o.goal || 0)) + '/' + fmt(o.goal || 0), X + 20, y + 12, {col: o.done ? '#3b2a20' : P.inkSoft, al: 'l'});
          if (o.got) { K.ico(x, 'tick', X + W - 18, y + 10, 1, P); y += RH; return; }
          const tc = claimBtn(x, X + W - 33, y + 2, o.done, now, P); if (r.k === 'fest') K.ico(x, 'rosette', X + W - 18, y + 10, 1, P);
          else { K.ico(x, 'wool', X + W - 27, y + 10, 1, P); K.txt(x, fmt(o.reward || 0), X + W - 21, y + 8, {col: tc, al: 'l'}); } }
        y += RH; });
      const L = f('achList', []), got = f('ach', []); K.txt(x, got.length + '/' + L.length, a.x + a.w / 2, y + 3, {col: P.ink}); y += 11;
      L.forEach((b, i) => { const X = a.x + 2 + (i % 10) * 12, Y = y + Math.floor(i / 10) * 12, on = got.indexOf(b.id) >= 0;
        if (on) K.ico(x, achIco(b), X + 5, Y + 5, 1, P); else { x.globalAlpha = 1; x.fillStyle = P.off; x.beginPath(); x.arc(X + 5, Y + 5, 4.5, 0, 7); x.fill(); } });
      return (y - a.y) + Math.ceil(L.length / 10) * 12 + 2; },
    tap(p, now, a) { const R = rows(), i = Math.floor((p.y - a.y) / RH);
      if (i < R.length) { const r = R[i]; if (!r.o || !r.o.done || p.x < a.x + a.w - 40) return;
        const n = r.k === 'fest' ? f('claimFestival', 0) : f('claimQuest', 0, r.i);
        if (n) { const sy = a.y + i * RH - (U.farm.state().scroll || 0) + 10; K.flyFrom(a.x + a.w - 18, sy, r.k === 'fest' ? 1 : 6); K.burst('quest', {x: a.x + a.w - 18, y: sy, stamp: r.k === 'fest' ? 'rosette' : 'wool'}); } return; }
      const L = f('achList', []), y0 = a.y + R.length * RH + 11, c = Math.floor((p.x - a.x - 2) / 12), rr = Math.floor((p.y - y0) / 12), b = L[rr * 10 + c];
      if (b && c >= 0 && c < 10) K.toast(K.T('badges', b.id)); },
    badge() { const fe = f('festival', null) || {}; return f('quests', []).filter(q => q && q.done).length + (fe.done && !fe.claimed ? 1 : 0); }
  };
  // ---------- Prizes and seasons ----------
  const SEASONS = (F21.year && F21.year.seasons) || ['spring', 'summer', 'autumn', 'winter'], PT = {w: 58, h: 44};
  const prizes = () => f('prizes', []);
  function preview(o) { return {kind: 'preview', draw(x, now, P) { const u = now - this.t, M = 1500, k = Math.min(1, u / 400, (M - u) / 400), sv = B.save.get();
      if (u > M) { K.modal(null); K.burst('prize', {stamp: 'gate'}); for (let i = 0; i < 8; i++) K.pop(20 + Math.random() * 90, 60 + Math.random() * 60, '+', {k: 2, col: P.gold}); return; }
      x.save(); try { if (B.art && B.art.draw) B.art.draw(x, {p: 0.6, dim: 1, stage: 'preview', field: o.kind === 'fields' ? o.id : sv.sel.field, fence: o.kind === 'fences' ? o.id : sv.sel.fence,
        sheep: {x: 40, y: B.TUNE.groundY, frame: 0, curl: 0, wobble: 0}, nums: [], ripples: [], stars: (U.STARS || []).map((s, i) => ({x: s[0], y: s[1], a: 0.8, k: i})), line: {text: '', a: 0}, fade: 0, dimmer: 1}); } catch (e) {} x.restore();
      x.globalAlpha = 1 - k; x.fillStyle = P.veil; x.fillRect(0, 0, B.W, B.H); x.globalAlpha = 1; K.word(x, K.T('prizes', o.id), 65, 40, {col: '#ece0c4', a: k}); }, tap: () => {}}; }
  function tile(x, o, X, Y, P) { const pt = B.art && B.art.pickTile, t = (B.art && B.art.PICK && B.art.PICK.tiles) || {w: 36, h: 26}, tx = X + Math.round((PT.w - t.w) / 2), ty = Y + 3;
    if (typeof pt === 'function') { x.save(); try { x.beginPath(); x.rect(X + 2, Y + 2, PT.w - 4, t.h + 2); x.clip(); pt(x, o.kind.slice(0, -1), o.id, tx, ty, o.owned); } catch (e) {} x.restore(); x.globalAlpha = 1; }
    else { const Pl = (B.PAL && B.PAL[o.kind === 'fields' ? o.id : 'meadow']) || {sky: '#0b0d1e', ground: '#141834'}; x.fillStyle = Pl.sky; x.fillRect(tx, ty, t.w, t.h); x.fillStyle = Pl.ground; x.fillRect(tx, ty + t.h - 7, t.w, 7); } }
  TB.prizes = {
    draw(x, now, a, P) { const s = f('season', {id: 'spring', day: 1, daysLeft: 6}, now), X = a.x, W = a.w, sv = fs(); let y = a.y;
      K.box(x, X, y, W, 30, P.cream, P.edge, 4);
      SEASONS.forEach((id, i) => { const cx = X + 12 + i * 16, on = id === s.id; if (on) { x.fillStyle = P.gold; x.beginPath(); x.arc(cx, y + 10, 7, 0, 7); x.fill(); } K.ico(x, id, cx, y + 10, on ? 1 : 0.45, P); });
      const D = (F21.year && F21.year.days) || 7; for (let i = 0; i < D; i++) { x.fillStyle = i < s.day ? P.green : P.track; x.fillRect(X + 6 + i * 8, y + 22, 6, 3); }
      K.ico(x, 'rosette', X + 78, y + 10, 1, P); K.txt(x, 'x' + (sv.ros || 0), X + 86, y + 8, {col: P.ink, al: 'l'});
      const ks = f('keepsakes', null, now) || (sv.keep || []).map(k => ({id: k, kind: String(k).replace(/[:\d].*$/, '')})), wn = f('worn', null, now);
      ks.slice(-4).forEach((k, i) => { const cx = X + 72 + i * 13; if (k.id === wn || k.worn) { x.fillStyle = P.gold; x.fillRect(cx - 5, y + 29, 10, 1); } K.ico(x, k.kind, cx, y + 23, 1, P); });
      y += 32; const L = prizes(), nx = L.findIndex(o => !o.owned), w = wool();
      L.forEach((o, i) => { const TX = X + (i % 2) * (PT.w + 4) + 1, TY = y + Math.floor(i / 2) * (PT.h + 2), next = i === nx;
        K.box(x, TX, TY, PT.w, PT.h, P.cream, next ? P.gold : P.edge, 4); if (next) { x.strokeStyle = P.gold; x.lineWidth = 1; K.rr(x, TX + 1.5, TY + 1.5, PT.w - 3, PT.h - 3, 3); x.stroke(); }
        tile(x, o, TX, TY, P);
        if (o.owned) K.ico(x, 'tick', TX + PT.w - 8, TY + 8, 1, P);
        else { if (!next) { x.globalAlpha = 0.6; x.fillStyle = P.off; x.fillRect(TX + 2, TY + 2, PT.w - 4, 28); x.globalAlpha = 1; K.ico(x, 'lock', TX + PT.w / 2, TY + 16, 1, P); }
          if (next) K.bar(x, TX + 4, TY + 32, PT.w - 8, 2, w / (o.cost || 1), P.green, P.track);
          K.ico(x, 'wool', TX + 10, TY + 38, 1, P); K.txt(x, fmt(o.cost), TX + 16, TY + 36, {col: o.can ? P.greenDk : P.ink, al: 'l'}); } });
      return 32 + Math.ceil(L.length / 2) * (PT.h + 2); },
    tap(p, now, a) { if (p.y < a.y + 32) return; const L = prizes(), c = Math.floor((p.x - a.x) / (PT.w + 4)), r = Math.floor((p.y - a.y - 32) / (PT.h + 2)), o = L[r * 2 + c];
      if (!o || c > 1 || o.owned) return; if (f('buyPrize', false, o.kind, o.id)) K.modal(preview(o)); },
    badge() { return prizes().filter(o => o.can).length; }
  };
})(window.BB);

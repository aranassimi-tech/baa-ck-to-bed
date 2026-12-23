// Baa-ck to Bed: ui/menu.js, the main menu (docs/menu-declutter.md 2), the hub between the Game (stage 'farm') and Sleep Mode (stage 'pick').
// Programmer A. The sunset scene and the sleeping flock are the title's art on #c; the logo, two picture cards and the top buttons sit on BB.ui2.
// Layout B.ui.MENU (logical 130x267; B.ui.menu.lay() returns it): gear / snd {x, y, r}; logo {y, sz, gap}; game / sleep {x, y, w, h, r, pic}: the
//   picture cards (the Game's farm, live; tonight's field at night with a sheep over the fence, rendered once on enter); badge {x, y, r} on
//   the Game card: things to claim (morning sack, daily basket, finished quests); set: the settings card (comfort toggles, sound, tours, news).
// The two cards stand side by side with equal weight (the Director, 23 Dec 2026): the Game left, Sleep Mode right. Waking lands on Sleep Mode.
// A card press squashes it, then the screen dips to black (LEAVE ms) and the next screen fades in. First launch: tour.menu points at Sleep Mode.
(function (B) {
  const U = B.ui, T = B.TUNE, W = (k, fb, v) => U.T(k, fb, v), say = (str, x, y, o) => U.say(B.ui2, str, x, y, o);
  const LEAVE = 160, CARD = x => ({x, y: 58, w: 56, h: 132, r: 8, pic: {x: x + 3, y: 61, w: 50, h: 96}});
  const M = U.MENU = {gear: {x: 11.5, y: 12, r: 9}, snd: {x: 118.5, y: 12, r: 9}, logo: {y: 33, sz: 14.5, gap: 13},
    game: CARD(7), sleep: CARD(67), badge: {dx: 50, dy: 6, r: 5},
    set: {x: 65, y: 60, w: 124, h: 76, t: 25.5, gap: 38, ty: [38, 74]}, toast: {y: 32},
    gcrop: {x: 0, y: 14, w: 62, h: 119}, ncrop: {x: 33, y: 76, w: 63, h: 121}};   // picture crops of the farm and the night scene (50:96)
  const K = () => U.kit, C = () => U.kit.C, U2 = () => B.ui2;
  let t0 = 0, st = 0, out = null, bad = 0, badT = 0, np = null, npK = 0;   // st: settings card open since; out {t, to}: leaving; bad: Game badge (cached 1 s)
  const fs = () => B.save.get().farm || {};
  const shut = now => { try { return !!(B.farm && B.farm.shut && B.farm.shut(now)); } catch (e) { return false; } };
  function badge(now) {   // only things to claim now: the morning sack, the daily basket, finished quests
    if (now - badT < 1000) return bad; badT = now; let n = 0; const f = fs(), s = B.save.get();
    try { if (B.farm && B.farm.quests) n += B.farm.quests(now).filter(q => q.done).length; } catch (e) {}
    try { if (f.basket && f.basket.day && B.farm.basket) { const b = B.farm.basket(now); if (b && b.due) n++; } } catch (e) {}
    if ((f.pend || 0) > 0 || (s.nights > (f.seenNight || 0) && Object.keys(f.own || {}).some(k => f.own[k] > 0))) n++;
    return (bad = n);
  }
  // ---- the pictures: real art, clipped into the card ----
  function clip(q, fn, fill) { const c = U2().ctx; c.save(); U2().round(q.x, q.y, q.w, q.h, 5); c.clip(); c.fillStyle = fill; c.fillRect(q.x, q.y, q.w, q.h); try { fn(c); } catch (e) {} c.restore(); }
  function gamePic(now) {   // the farm as it is now (farmart.js; its own clock picks day or night)
    const q = M.game.pic, g = M.gcrop, k = q.w / g.w, FA = B.farmart;
    clip(q, c => { if (!(FA && FA.draw)) return; c.translate(q.x - g.x * k, q.y - g.y * k); c.scale(k, k);
      const f = fs(); FA.draw(c, {now, own: f.own || {}, gold: B.save.get().gold || 0, scarves: (B.farm && B.farm.scarves && B.farm.scarves()) || 0, shut: shut(now)}); }, '#8fcbf2');
    U2().round(q.x, q.y, q.w, q.h, 5, null, [C().line, 0.6]);
  }
  function nightRender() {   // tonight's field at night, a sheep over the fence: the night art drawn once offscreen at device px, then cropped
    const A = B.art, k = Math.max(1, Math.round((B.K || 3) * 2) / 2); if (!(A && A.draw)) return null;
    const cv = document.createElement('canvas'), g = M.ncrop; cv.width = Math.round(g.w * k); cv.height = Math.round(g.h * k);
    const x = cv.getContext('2d'); x.setTransform(k, 0, 0, k, -g.x * k, -g.y * k); const sv = B.save.get(), sel = sv.sel || {};
    const fl = B.unlocks && B.unlocks.has('fields', sel.field) ? sel.field : 'meadow', fe = B.unlocks && B.unlocks.has('fences', sel.fence) ? sel.fence : 'picket';
    try { U.undim(() => A.draw(x, {p: 0.6, drift: 0.6, dim: 1, stage: 'run', now: Date.now(), field: fl, fence: fe, sheep: {x: T.fenceX + 1, y: T.groundY - 13, frame: 2, curl: 0, walk: 0},
      nums: [], ripples: [], stars: U.STARS.map(s => ({x: s[0], y: s[1], a: 1})), line: {text: '', a: 0}, fade: 0, dimmer: 1})); } catch (e) { return null; }
    return cv;
  }
  function sleepPic(now) {
    const q = M.sleep.pic, c = U2().ctx;
    if (!np || npK !== B.K) { np = nightRender(); npK = B.K; }
    clip(q, c2 => { if (np) c2.drawImage(np, q.x, q.y, q.w, q.h);
      [[8, 10], [22, 30], [40, 6], [12, 52], [44, 44], [30, 18], [6, 72], [38, 62], [18, 40], [26, 80]].forEach((s, i) => { const a = 0.35 + 0.35 * Math.sin(now / 900 + i * 1.7); c2.globalAlpha = Math.max(0, a); U2().circle(q.x + s[0], q.y + s[1], 0.7, '#fff1c4'); });
      c2.globalAlpha = 1; }, '#2f2a5a');
    const mx = q.x + q.w - 10, my = q.y + 11 + Math.sin(now / 1800) * 0.6; c.save(); c.globalAlpha = 0.22; U2().circle(mx, my, 8.5, '#fff1c4'); c.restore();   // the sleepy moon in its nightcap
    K().ic('moonPhase', mx, my, 11, 45); U2().round(q.x, q.y, q.w, q.h, 5, null, ['#514a7a', 0.6]);
  }
  // ---- the two cards ----
  function card(id, now) {
    const q = M[id], k = K(), c = U2().ctx, pr = k.pressed(id, now), lv = out && out.id === id, s = lv || pr ? 0.97 : 1, cx = q.x + q.w / 2, cy = q.y + q.h / 2, dark = id === 'sleep';
    c.save(); c.translate(cx, cy); c.scale(s, s); c.translate(-cx, -cy);
    k.stk(cx, cy, q.w, q.h, q.r, dark ? '#2f2a5a' : C().cream, {pr: pr || lv, line: dark ? '#514a7a' : C().line, lw: 1});
    if (dark) sleepPic(now); else gamePic(now);
    const ny = q.pic.y + q.pic.h + 11, sy = ny + 10.5, mx = q.x + q.w / 2;   // the name in big letters, then the wool count or the week moons
    if (dark) { say(W('menu.sleep', 'Sleep Mode'), mx, ny, {style: 'scene', size: 9, max: q.w - 6, color: C().cream, out: '#1b1638'}); k.week(c, mx, sy, 2.2, 6.6, 0); }
    else { say(W('menu.game', 'Game'), mx, ny, {style: 'card', size: 9, weight: 900, max: q.w - 6});
      const wl = String(B.farm && B.farm.fmt ? B.farm.fmt(fs().wool || 0) : Math.floor(fs().wool || 0)), tw = Math.min(36, U2().textW(wl, {size: 6, weight: 900}));
      k.ic('yarn', mx - tw / 2 - 3.5, sy, 8); say(wl, mx - tw / 2 + 2, sy, {style: 'card', align: 'left', size: 6, weight: 900, max: 36});
      if (shut(now)) { c.save(); c.globalAlpha = 0.55; U2().round(q.pic.x, q.pic.y, q.pic.w, q.pic.h, 5, '#2a2547'); c.restore();
        k.ic('barnShut', q.pic.x + q.pic.w / 2, q.pic.y + q.pic.h / 2 - 4, 22); say(W('menu.gameShut', 'Opens at 5 am'), q.pic.x + q.pic.w / 2, q.pic.y + q.pic.h - 8, {style: 'scene', size: 4.7, max: q.pic.w - 4}); }
      const n = badge(now); if (n > 0) { const b = M.badge; k.disc(q.x + b.dx, q.y + b.dy, b.r, C().red, {line: C().white, lw: 0.8, shine: false}); U2().text(n > 9 ? '9+' : n, q.x + b.dx, q.y + b.dy, {size: 5.3, color: C().white, weight: 900}); } }
    c.restore();
  }
  // ---- the settings card: comfort toggles, sound, replay tours, news (the changelog) ----
  const SETS = [['dim', 'lamp'], ['night', 'alwaysNight'], ['breath', 'breathSheep'], ['vol', 'speaker'], ['tours', 'reroll'], ['log', 'sparkle']];
  const tiles = () => SETS.map(([k, icn], i) => ({k, icn, x: M.set.x + ((i % 3) - 1) * M.set.gap, y: M.set.ty[Math.floor(i / 3)]}));
  function setCard(now) {
    if (!st) return; const k = K(), c = U2().ctx, q = M.set, u = Math.min(1, (now - st) / 220), s = 0.88 + 0.12 * (1 - Math.pow(1 - u, 3)), cm = U.comfort(), pl = k.pal(), g = M.gear;
    c.save(); c.globalAlpha = Math.min(1, u * 1.5); c.translate(g.x, g.y); c.scale(s, s); c.translate(-g.x, -g.y);
    k.stk(q.x, q.y, q.w, q.h, 7.3, pl.panel);
    tiles().forEach(o => { const on = o.k === 'vol' ? k.lvl() > 0 : o.k === 'tours' || o.k === 'log' ? false : !!cm[o.k];
      k.juice('s:' + o.k, o.x, o.y, now, () => { k.stk(o.x, o.y, q.t - 2, q.t - 2, 5, on ? C().butter : pl.sh, {pr: k.pressed('s:' + o.k, now), shine: false});
        k.ic(o.icn, o.x, o.y, 16, o.k === 'vol' ? k.lvl() : on ? 'on' : 'off'); }, q.t - 2);
      const nm = {dim: W('comfort.dim.name', 'Dimmer'), night: W('comfort.night.name', 'Always night'), breath: W('comfort.breath.name', 'Breathe'), vol: W('comfort.vol.name', 'Sound'),
        tours: W('menu.tours', 'Tours'), log: W('menu.log', 'News')}[o.k];
      const sub = o.k === 'vol' ? W('comfort.vol.lv' + k.lvl(), ['Off', 'Soft', 'Mid', 'Loud'][k.lvl()]) : o.k === 'log' ? 'b' + ((B.CHANGES && B.CHANGES[0] && B.CHANGES[0].b) || '') : o.k === 'tours' ? '' : on ? W('comfort.dim.on', 'On') : W('comfort.dim.off', 'Off');
      say(nm, o.x, o.y + q.t / 2 + 3.3, {style: 'card', color: pl.ink, size: 5, max: q.gap - 3}); if (sub) say(sub, o.x, o.y + q.t / 2 + 8, {style: 'soft', size: 4.3, max: q.gap - 4}); });
    c.restore();
  }
  function setTap(p, now) {   // true when the tap belonged to the open settings card
    if (!st) return false; const q = M.set, h = q.t / 2, o = tiles().find(o => Math.abs(p.x - o.x) <= h + 1 && Math.abs(p.y - o.y) <= h + 1), k = K(), sv = B.save.get();
    if (!o) { if (!k.inR(p, q)) st = 0; return true; }
    k.press('s:' + o.k, now);
    if (o.k === 'vol') k.setLvl((k.lvl() + 1) % 4);
    else if (o.k === 'tours') { const f = sv.farm; B.save.set({toursSeen: [], farm: Object.assign({}, f, {tours: []})}); k.toast(W('toast.tours', 'Tips will show again')); }
    else if (o.k === 'log') { st = 0; U.log && U.log(); }
    else { U.setComfort({[o.k]: !U.comfort()[o.k]}); np = null; }
    return true;
  }
  // ---- the scene ----
  function scene(x) {
    const A = B.art, d = U.comfort().night ? ((A && A.DRIFT && A.DRIFT.starry) || 0.55) : 0, sv = B.save.get();
    let ok = false; if (A && A.draw) { try { U.undim(() => A.draw(x, {p: d, drift: d, dim: 1, stage: 'title', sheep: null, field: (sv.sel || {}).field, fence: (sv.sel || {}).fence, nums: [], ripples: [],
      stars: U.STARS.map(s => ({x: s[0], y: s[1], a: d > 0.2 ? 1 : 0.4})), line: {text: '', a: 0}, fade: 0, dimmer: 1})); ok = true; } catch (e) {} }
    if (!ok) U.bg(x, 1);
    const r = q => [q.x, q.y, q.x + q.w, q.y + q.h + 2]; U.flockClear ? U.flockClear(x, 'menu', [r(M.game), r(M.sleep)]) : U.flock(x, 'pick');
  }
  function go(id, now) {   // squash, dip to black, then the stage
    const k = K(); k.press(id, now); out = {id, t: now};
    setTimeout(() => { if (B.night.stage() !== 'menu') return; out = null;
      if (id === 'game') { B.sound && B.sound.farm && B.sound.farm(true); B.night.go('farm'); } else B.night.go('pick'); }, LEAVE);
  }
  U.menu = {
    cap: now => B.idleCap ? B.idleCap(now) : 0,
    lay: () => M, badge: () => badge(Date.now() + 2000), setOpen: () => !!st, toast: s => K().toast(s),
    enter(now) { t0 = now; st = 0; out = null; np = null; badT = 0; },
    draw(x, now) {
      scene(x); const u = U2(); if (!u) { U.fadeIn(x, t0, now); return; }
      const k = K(), g = M.gear, s = M.snd, sv = B.save.get(), c = u.ctx;
      k.juice('gear', g.x, g.y, now, () => { k.disc(g.x, g.y, g.r, st ? C().butter : C().cream, {pr: k.pressed('gear', now)}); k.ic('gear', g.x, g.y + (k.pressed('gear', now) ? 1 : 0), 12); }, 2 * g.r);
      k.juice('snd', s.x, s.y, now, () => { k.disc(s.x, s.y, s.r, C().cream, {pr: k.pressed('snd', now)}); k.ic('speaker', s.x, s.y + (k.pressed('snd', now) ? 1 : 0), 12, k.lvl()); }, 2 * s.r);
      if (U.logo) U.logo(u, M.logo.y, now, M.logo.sz, M.logo.gap);
      card('game', now); card('sleep', now);
      if (!sv.nights && sv.toursSeen.indexOf('menu') < 0 && !st && !out) { const q = M.sleep; k.bubble(W('tour.menu', 'Start with Sleep Mode tonight'), q.x + q.w / 2, q.y + q.h + 1, now); }
      setCard(now); k.toastDraw(now, M.toast.y);
      u.shade('#000', Math.max(1 - Math.min(1, (now - t0) / (U.FADE || 700)), out ? Math.min(1, (now - out.t) / LEAVE) : 0));
      U.fadeIn(x, t0, now);
    },
    tap(p, now) {
      if (out) return; const k = K(), sv = B.save.get(), inC = (o, r) => Math.hypot(p.x - o.x, p.y - o.y) <= r, inq = q => p.x >= q.x && p.x <= q.x + q.w && p.y >= q.y && p.y <= q.y + q.h;
      if (setTap(p, now)) return;
      if (inC(M.gear, M.gear.r + 1.5)) { k.press('gear', now); st = now; return; }
      if (inC(M.snd, M.snd.r + 1.5)) { k.press('snd', now); k.setLvl((k.lvl() + 1) % 4); return; }
      if (inq(M.sleep)) { if (sv.toursSeen.indexOf('menu') < 0) B.save.set({toursSeen: sv.toursSeen.concat('menu')}); go('sleep', now); return; }
      if (inq(M.game)) { if (shut(now) || !U.farm) { k.press('game', now); k.toast(W('toast.gameShut', 'The Game is asleep')); return; } go('game', now); }
    }
  };
})(window.BB);

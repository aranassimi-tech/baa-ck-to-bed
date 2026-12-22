// Baa-ck to Bed: icons.js, the cozy UI icons (Mira, Pixel Artist). Style: docs/cozy-ui.md 1 and 6 (Uma). Load after js/ui2.js
// (it also works before it: it creates BB.ui2.icons when missing, and ui2.js keeps an existing registry if it checks for one).
// BB.ui2.icons[name] = (ctx, size, state) => void, drawn centred on 0,0 inside a size x size box (any unit: ui2's logical px or phone px).
// Every icon is canvas paths in a 32 x 32 design box (-16..16), scaled to size, so it is crisp at any size and reads at 28 px.
// state: 'on' | 'off' | {on, off, pressed, dim, n, f, night, color}. off / dim = ghosted (locked, can't afford); night = the night variant
// (outline #514a7a, no shine); n = a count or frame (speaker / volume 0-3 arcs, jar 0-4 stars, moonPhase 10 | 20 | 30 | 45, levelStar the
// number, badgeDot the number); f = a share 0..1 (levelStar XP ring, wakeMoon fill, comboMeter fill); on = lit / open / active.
// BB.ui2.iconList: every name, for contact sheets and tests.   BB.ui2.cozy: the palette (Uma's table).
window.BB = window.BB || {};
(function (B) {
  const U2 = B.ui2 = B.ui2 || {}; const REG = U2.icons = U2.icons || {};
  const K = U2.cozy = {cream: '#fff4e0', creamSh: '#f3dfbf', butter: '#ffd873', butterSh: '#e8b24a', peach: '#ffb38a', rose: '#f48fb1',
    berry: '#d4577a', berrySh: '#a83c5e', lilac: '#b9a3e3', lilacSh: '#9a82cf', plum: '#4a3461', night: '#3b2f66', mint: '#8fd6a8', leaf: '#4fae6c',
    leafSh: '#2f7d4b', sky: '#8fcbf2', skySh: '#5fa8d8', moon: '#fff1c4', moonSh: '#e6cf8e', ink: '#5a3a2e', inkSoft: '#9a7662', line: '#6b4430',
    off: '#e6d6c0', offInk: '#a89482', red: '#e8574a', redSh: '#b83a30', wool: '#fffaf2', woolSh: '#eadfcf', face: '#5a4048', wood: '#d9a46a',
    woodSh: '#a8743e', barn: '#e8574a', roof: '#a83c5e', grass: '#8fd06a', grassSh: '#5fae4e', stone: '#d8d0c4', stoneSh: '#aaa092', steel: '#dfe5ee',
    skin: '#f6caa4', blue: '#6fa8e8', blueSh: '#4a7cc0', orange: '#f59a4a', orangeSh: '#c8702a', lineN: '#514a7a', panelN: '#2a2547', inkN: '#d8cfee'};
  let c = null, L = K.line, W = 2.2, NIGHT = false;
  // ---------- path helpers (design units) ----------
  const fs = (fill, lw) => { if (fill) { c.fillStyle = fill; c.fill(); } if (lw !== 0) { c.strokeStyle = L; c.lineWidth = lw || W; c.stroke(); } };
  const circ = (x, y, r, fill, lw) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); fs(fill, lw); };
  const ell = (x, y, rx, ry, rot, fill, lw) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2); fs(fill, lw); };
  const rr = (x, y, w, h, r, fill, lw) => { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); fs(fill, lw); };
  const poly = (pts, fill, lw, open) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); if (!open) c.closePath(); fs(fill, lw); };
  const ln = (pts, col, lw) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.strokeStyle = col || L; c.lineWidth = lw || W; c.stroke(); };
  const arcS = (x, y, r, a0, a1, col, lw) => { c.beginPath(); c.arc(x, y, r, a0, a1); c.strokeStyle = col || L; c.lineWidth = lw || W; c.stroke(); };
  const shine = (x, y, rx, ry, rot) => { if (NIGHT) return; const a = c.globalAlpha; c.globalAlpha = a * 0.6; c.beginPath(); c.ellipse(x, y, rx, ry || rx * 0.6, rot || -0.5, 0, Math.PI * 2); c.fillStyle = '#ffffff'; c.fill(); c.globalAlpha = a; };
  const blush = (x, y, r) => { const a = c.globalAlpha; c.globalAlpha = a * 0.7; circ(x, y, r || 1.6, K.rose, 0); c.globalAlpha = a; };
  const shut = (x, y, r) => arcS(x, y, r || 1.6, 0.25, Math.PI - 0.25, L, 1.5);   // a closed sleepy eye, a smile-shaped arc
  const eye = (x, y, r) => { circ(x, y, r || 1.3, L, 0); circ(x - 0.4, y - 0.5, 0.45, '#ffffff', 0); };
  function star(x, y, r, fill, lw, inner) { c.beginPath(); for (let i = 0; i < 10; i++) { const t = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * (inner || 0.5) : r; c.lineTo(x + q * Math.cos(t), y + q * Math.sin(t)); } c.closePath(); fs(fill, lw); }
  function cloud(pts, fill, lw) {             // a fluffy outline: union of circles, stroked once, then filled once (no inner lines)
    c.beginPath(); pts.forEach(([x, y, r]) => { c.moveTo(x + r, y); c.arc(x, y, r, 0, Math.PI * 2); });
    c.strokeStyle = L; c.lineWidth = (lw || W) * 2; if (lw !== 0) c.stroke(); c.fillStyle = fill; c.fill(); }
  function moonShape(x, y, r, f, cap, face) {   // f = lit share: 0.25 crescent, 0.5 half, 0.75 gibbous, 1 full; the lit side faces right
    circ(x, y, r, NIGHT ? K.panelN : K.night, 0);
    c.save(); c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.clip();
    c.beginPath(); if (f >= 1) c.arc(x, y, r, 0, Math.PI * 2);
    else { c.arc(x, y, r, -Math.PI / 2, Math.PI / 2, false); c.ellipse(x, y, r * Math.abs(1 - 2 * f), r, 0, Math.PI / 2, -Math.PI / 2, f < 0.5); }
    c.fillStyle = K.moon; c.fill();
    c.fillStyle = K.moonSh; [[0.45, 0.42, 0.14], [0.62, -0.05, 0.1]].forEach(([a, b, s]) => { if (f >= 0.5 || a > 0.4) { c.beginPath(); c.arc(x + a * r, y + b * r, s * r, 0, 7); c.fill(); } });
    if (f >= 0.75) { c.beginPath(); c.arc(x - 0.35 * r, y + 0.45 * r, 0.12 * r, 0, 7); c.fill(); }
    c.restore();
    circ(x, y, r, null);
    if (face !== false) {                     // a sleepy face on the lit part
      if (f >= 0.75) { shut(x - r * 0.3, y - r * 0.08, r * 0.15); shut(x + r * 0.32, y - r * 0.08, r * 0.15); blush(x - r * 0.5, y + r * 0.22, r * 0.12); blush(x + r * 0.52, y + r * 0.22, r * 0.12); arcS(x, y + r * 0.2, r * 0.14, 0.3, Math.PI - 0.3, L, 1.4); }
      else if (f >= 0.5) { shut(x + r * 0.42, y - r * 0.1, r * 0.15); blush(x + r * 0.55, y + r * 0.25, r * 0.12); }
      else { shut(x + r * 0.62, y - r * 0.12, r * 0.12); }
    }
    shine(x + r * (f >= 0.75 ? -0.35 : 0.55), y - r * 0.55, r * 0.16, r * 0.09, -0.6);
    if (cap) nightcap(x - r * 0.15, y - r * 0.78, r / 12);
  }
  function nightcap(x, y, s, col) {           // a floppy lilac nightcap whose tip droops right, a cream brim and pom
    poly([[x - 9 * s, y + 2 * s], [x - 4 * s, y - 7 * s], [x + 4 * s, y - 10 * s], [x + 13 * s, y - 4 * s], [x + 9 * s, y - 2 * s], [x + 6 * s, y - 5 * s], [x + 9 * s, y + 2 * s]], col || K.lilac);
    rr(x - 10 * s, y, 20 * s, 4.5 * s, 2.2 * s, K.cream); circ(x + 13.5 * s, y - 2.5 * s, 3 * s, K.cream);
  }
  // the house sheep: fluffy cream body, plum face, little legs; o {x, y, s, wool, sleep, cap, legs, lamb, flip}
  function sheep(o) {
    o = o || {}; const x = o.x || 0, y = o.y || 0, s = o.s || 1, w = o.wool || K.wool, f = o.flip ? -1 : 1;
    c.save(); c.translate(x, y); c.scale(s * f, s);
    if (o.legs !== false) { [[-6, 9.5], [-1, 10], [4, 9.5]].forEach(([a, b]) => rr(a - 1.5, b - 2, 3, 5, 1.5, K.face)); }
    cloud([[-7, 0, 6], [-2, -4, 6.5], [4, -3.5, 6], [6, 1.5, 5], [-1, 3, 6.5], [-8, 3.5, 4]], w);
    if (!NIGHT) { const a = c.globalAlpha; c.globalAlpha = a * 0.7; circ(-4, -5, 2.4, '#ffffff', 0); c.globalAlpha = a; }
    ell(9.5, -2.5, 5, 4.4, 0.15, K.face); ell(7, -6, 2, 1.2, -0.7, K.face, 1.6);   // head and ear
    if (o.sleep) shut(10.6, -3.2, 1.3); else eye(10.8, -3.4, 1.2);
    blush(8.4, -0.6, 1.3);
    if (o.cap) nightcap(8.5, -8, 0.42, o.cap === true ? K.lilac : o.cap);
    c.restore();
  }
  function curled(x, y, s, o) {               // a sheep curled up asleep: round body, tucked head, nightcap over the eyes
    o = o || {}; c.save(); c.translate(x, y); c.scale(s, s);
    cloud([[-7, 1, 6], [-1, -3, 7], [6, 0, 6], [0, 4, 6], [-5, 5, 4.5], [5, 5, 4.5]], o.wool || K.wool);
    if (!NIGHT) { const a = c.globalAlpha; c.globalAlpha = a * 0.7; circ(-3, -4, 2.6, '#ffffff', 0); c.globalAlpha = a; }
    ell(8, 3, 4.4, 3.8, 0, K.face); shut(9, 2.6, 1.3); blush(7.4, 5, 1.2);
    if (o.cap !== false) nightcap(6.5, -0.8, 0.38, o.cap || K.lilac);
    c.restore();
  }
  function zz(x, y, s, col) {                 // two round Zs, cream with the brown outline
    const Z = (a, b, k) => { const p = [[a, b], [a + 6 * k, b], [a, b + 6 * k], [a + 6 * k, b + 6 * k]]; ln(p, L, (W + 2.2) * k); ln(p, col || K.cream, 2.2 * k); };
    Z(x, y, s); Z(x + 7 * s, y - 6 * s, s * 0.65);
  }
  function sun(x, y, r) {
    c.strokeStyle = L; for (let i = 0; i < 8; i++) { const t = i * Math.PI / 4; ln([[x + (r + 2.2) * Math.cos(t), y + (r + 2.2) * Math.sin(t)], [x + (r + 5) * Math.cos(t), y + (r + 5) * Math.sin(t)]], K.butterSh, 2.4); }
    circ(x, y, r, K.butter); shine(x - r * 0.35, y - r * 0.4, r * 0.28);
  }
  function barn(x, y, s, shutDoors) {
    c.save(); c.translate(x, y); c.scale(s, s);
    poly([[-11, 12], [-11, -2], [0, -11], [11, -2], [11, 12]], K.barn);
    poly([[-13, -1], [0, -13], [13, -1]], null, W + 1, true); ln([[-13, -1], [0, -13], [13, -1]], K.roof, W);
    rr(-4.5, -6, 9, 5, 2, K.cream, 1.6);
    rr(-5.5, 2, 11, 10, 2, shutDoors ? K.roof : K.cream);
    if (shutDoors) { ln([[0, 2.5], [0, 11.5]], L, 1.6); } else { rr(-4, 3.5, 8, 8.5, 1.5, '#5a3a2e', 0); rr(-3, 9, 6, 3, 1.2, K.butter, 0); }   // open door: a warm dark doorway with hay, never an X
    shine(-6, -2, 2.4, 1.3);
    c.restore();
  }
  function jarG(x, y, s, n, night) {          // the dream jar: glass, a peach lid, n stars inside
    c.save(); c.translate(x, y); c.scale(s, s);
    const a = c.globalAlpha; c.globalAlpha = a * (night ? 0.6 : 0.9); rr(-9.5, -7, 19, 21, 6, night ? '#3a3f78' : '#cfe8f8', 0); c.globalAlpha = a;
    rr(-9.5, -7, 19, 21, 6, null);
    rr(-11, -13, 22, 7, 3, night ? '#6a5a8a' : K.peach);
    const P = [[-3.5, 8], [4, 9], [0.5, 2], [-4, -1], [4.5, 0]];
    for (let i = 0; i < Math.min(5, n | 0); i++) star(P[i][0], P[i][1], 3.4, night ? '#8a86b0' : K.butter, 1.4);
    if (!night) { const b = c.globalAlpha; c.globalAlpha = b * 0.75; rr(-7, -4, 2.4, 12, 1.2, '#ffffff', 0); c.globalAlpha = b; }
    c.restore();
  }
  function yarn(x, y, r, col, sh) {
    circ(x, y, r, col || K.butter);
    c.save(); c.beginPath(); c.arc(x, y, r - 1, 0, 7); c.clip(); c.strokeStyle = sh || K.butterSh; c.lineWidth = 1.8;
    for (let i = -2; i <= 2; i++) { c.beginPath(); c.ellipse(x + i * r * 0.38, y, r * 0.28, r * 1.15, 0.55, 0, 7); c.stroke(); } c.restore();
    circ(x, y, r, null); ln([[x + r * 0.7, y + r * 0.7], [x + r * 1.1, y + r * 1.05], [x + r * 1.45, y + r * 0.85]], L, W);
    shine(x - r * 0.35, y - r * 0.45, r * 0.25);
  }
  function gift(x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s);
    rr(-10, -3, 20, 14, 3, K.rose); rr(-12, -8, 24, 7, 3, K.berry);
    rr(-2.2, -8, 4.4, 19, 1, K.butter, 1.6);
    ell(-4.5, -11.5, 4.5, 3, -0.5, K.butter); ell(4.5, -11.5, 4.5, 3, 0.5, K.butter); circ(0, -10, 2, K.butterSh, 1.6);
    shine(-7, -5.5, 2.2, 1.1); c.restore();
  }
  function rosette(x, y, s, col, colSh) {
    c.save(); c.translate(x, y); c.scale(s, s);
    poly([[-6, 2], [-8.5, 14], [-4.5, 11.5], [-1.5, 15], [0, 2]], K.berry); poly([[6, 2], [8.5, 14], [4.5, 11.5], [1.5, 15], [0, 2]], K.berry);
    c.beginPath(); for (let i = 0; i < 24; i++) { const t = i / 24 * Math.PI * 2, r = i % 2 ? 8.5 : 10.5; c.lineTo(r * Math.cos(t), -3 + r * Math.sin(t)); } c.closePath(); fs(col || K.blue);
    circ(0, -3, 5, K.butter); star(0, -3, 2.8, K.cream, 1.2); shine(-5, -8, 1.8, 1); c.restore();
  }
  function shears(x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s);
    poly([[-2.5, 2], [5.5, -13], [2, 3]], K.steel); poly([[2.5, 2], [-5.5, -13], [-2, 3]], K.steel);
    circ(0, 1.5, 1.6, K.butterSh, 1.4);
    circ(-5.5, 8, 4.6, K.berry); circ(5.5, 8, 4.6, K.berry); circ(-5.5, 8, 1.8, K.cream, 1.4); circ(5.5, 8, 1.8, K.cream, 1.4);
    shine(4, -8, 0.8, 2.4, 0.4); c.restore();
  }
  function lock(x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s);
    arcS(0, -3, 5.5, Math.PI, 0, L, W + 2.4); arcS(0, -3, 5.5, Math.PI, 0, K.offInk, 2.4);
    rr(-8.5, -3, 17, 13, 4, K.butterSh); circ(0, 2.5, 1.8, L, 0); rr(-0.8, 3, 1.6, 3.5, 0.8, L, 0); shine(-5, 0, 1.6, 1); c.restore();
  }
  function tick(x, y, s, col) { c.save(); c.translate(x, y); c.scale(s, s); const p = [[-7, 0], [-2, 5.5], [8, -6]]; ln(p, L, 7.4); ln(p, col || K.leaf, 4.2); c.restore(); }
  function sparkle(x, y, r, col) { c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); fs(col || K.butter, 1.5); }
  function heart(x, y, s, col) { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(0, 11); c.bezierCurveTo(-14, 2, -10, -11, 0, -4); c.bezierCurveTo(10, -11, 14, 2, 0, 11); c.closePath(); fs(col || K.rose); shine(-5, -3, 2.2, 1.3); c.restore(); }
  function fencePosts(n, top, col, colSh) { for (let i = 0; i < n; i++) { const x = -10 + i * (20 / (n - 1)); poly([[x - 2.6, 10], [x - 2.6, top + 2], [x, top - 0.5], [x + 2.6, top + 2], [x + 2.6, 10]], col); } }
  // ---------- registry ----------
  const LIST = U2.iconList = [];
  function reg(name, fn) {
    LIST.push(name);
    REG[name] = function (ctx, size, state) {
      const s = typeof state === 'string' ? {[state]: true} : Object.assign({}, state || {}); if (s.n == null && typeof state === 'number') s.n = state;
      const c0 = c, L0 = L, N0 = NIGHT; c = ctx; NIGHT = !!s.night; L = NIGHT ? K.lineN : K.line;
      ctx.save(); const k = (size || 10) / 32; ctx.scale(k, k); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      if (s.pressed) ctx.translate(0, 1);
      if (s.off || s.dim) ctx.globalAlpha *= 0.42;
      try { fn(s); } finally { ctx.restore(); c = c0; L = L0; NIGHT = N0; }
    };
  }
  const alias = (a, b) => { LIST.push(a); REG[a] = (x, z, s) => REG[b](x, z, s); };
  const PHASE = {10: 0.25, 20: 0.5, 30: 0.75, 45: 1, 0: 0.25, 1: 0.5, 2: 0.75, 3: 1};

  // pick and global
  reg('gear', () => { c.beginPath(); for (let i = 0; i < 16; i++) { const t = i / 16 * Math.PI * 2 + 0.2, r = i % 2 ? 10 : 13.5; c.lineTo(r * Math.cos(t), r * Math.sin(t)); } c.closePath(); fs(K.lilac);
    circ(0, 0, 5, K.cream); shine(-5, -7, 2, 1.1); });
  reg('speaker', s => { const n = s.n == null ? (s.off ? 0 : 2) : s.n | 0;
    poly([[-12, -5], [-6, -5], [1, -11], [1, 11], [-6, 5], [-12, 5]], K.peach); shine(-2, -5, 0.9, 2.5, 0.2);
    if (n === 0) { ln([[5, -4], [12, 4]], K.red, 3); ln([[12, -4], [5, 4]], K.red, 3); }
    for (let i = 1; i <= 3; i++) if (i <= n) arcS(1, 0, 3 + i * 3.6, -0.75, 0.75, L, 2.6); });
  alias('volume', 'speaker'); alias('sound', 'speaker');
  reg('mute', () => REG.speaker(c, 32, {n: 0, night: NIGHT}));
  reg('moonPhase', s => { const m = s.n == null ? 20 : s.n, f = PHASE[m] != null ? PHASE[m] : 0.5; moonShape(0, 0, f >= 1 ? 11.5 : 13, f, f >= 1); });
  [10, 20, 30, 45].forEach(m => reg('moon' + m, s => REG.moonPhase(c, 32, Object.assign({}, s, {n: m, off: false, dim: false}))));
  reg('moon', s => moonShape(0, 0, 13, s.n != null && PHASE[s.n] != null ? PHASE[s.n] : 0.5, false));   // the farm's back button: a sleepy half moon
  reg('moonDash', () => { c.setLineDash([3, 3.6]); circ(0, 0, 10, null, 2.4); c.setLineDash([]); });
  reg('chevL', () => { const p = [[4, -9], [-5, 0], [4, 9]]; ln(p, L, 6); ln(p, K.cream, 2.6); });
  reg('chevR', () => { const p = [[-4, -9], [5, 0], [-4, 9]]; ln(p, L, 6); ln(p, K.cream, 2.6); });
  reg('sleepSheep', () => { curled(-1, 3, 1); zz(8, -12, 0.75); });
  reg('zz', () => zz(-9, 1, 1.3));
  reg('barnDay', () => { sun(8, -8, 5.5); barn(-1.5, 2.5, 0.95, false); });
  reg('barnShut', () => { barn(-1.5, 2.5, 0.95, true); zz(5, -11, 0.6); });
  reg('jar', s => jarG(0, 1.5, 1, s.n == null ? 3 : s.n, false));
  reg('jarNight', s => jarG(0, 1.5, 1, s.n == null ? 3 : s.n, true));
  reg('star', () => { star(0, 1, 13, K.butter, W, 0.48); shine(-3.5, -3.5, 2, 1.1); });
  reg('tick', () => tick(0, 0, 1.3));
  reg('lock', () => lock(0, 1, 1.15));
  reg('badgeDot', s => { circ(0, 0, 13, K.red, 2.6); if (s.n != null) { c.font = '900 17px ui-rounded, "Nunito", system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fffaf0'; c.fillText(String(s.n > 99 ? '99' : s.n), 0, 1.2); } else shine(-4, -5, 2.6, 1.5); });
  // comfort
  reg('lamp', s => { const on = !!s.on;
    if (on && !NIGHT) { const a = c.globalAlpha; c.globalAlpha = a * 0.35; circ(0, -4, 13, K.butter, 0); c.globalAlpha = a; }
    c.beginPath(); c.arc(0, -4, 8.5, Math.PI * 0.8, Math.PI * 0.2); c.lineTo(3.5, 5); c.lineTo(-3.5, 5); c.closePath(); fs(on ? K.butter : K.off);
    rr(-4.5, 5, 9, 6, 2, K.lilac); ln([[-4, 8], [4, 8]], L, 1.4);
    if (on) { shine(-3.5, -7, 2, 1.2); [[-13, -9], [13, -9], [0, -16.5]].forEach(([a, b]) => ln([[a * 0.92, b * 0.92], [a, b]], K.butterSh, 2.4)); }
    else { shut(-2.4, -3.5, 1.2); shut(2.4, -3.5, 1.2); } });
  reg('alwaysNight', () => { sun(-4, 2, 7); moonShape(5, -3, 9, 0.25, false, true); });
  // Breathe with Puff (comfort toggle): Puff lying asleep on its soft ring, a little breath puff rising from the mouth
  reg('puff', () => { c.save(); c.globalAlpha *= 0.85; ell(0, 11.5, 15.5, 3.6, 0, null, 2.2, K.butter); c.restore(); curled(-2, 3, 1, {}); cloud([[10.5, -9, 1.9], [13, -10.2, 1.5], [11.6, -12, 1.4]], K.cream, 1.6); });
  reg('breathSheep', () => { sheep({x: -1, y: 5, s: 0.82, sleep: true}); c.setLineDash([]); ln([[-11, -10], [-7, -13], [-3, -10], [1, -13], [5, -10]], K.sky, 2.6); });
  // fences
  reg('fencePicket', () => { rr(-13, -1, 26, 4, 2, K.wood); fencePosts(4, -11, K.cream); rr(-13, 4, 26, 4, 2, K.wood); });
  reg('fenceStone', () => { rr(-13, 3, 12, 7, 3, K.stone); rr(1, 3, 12, 7, 3, K.stoneSh); rr(-7, -5, 13, 7.5, 3, K.stone); rr(-14, -5, 6, 7.5, 3, K.stoneSh); rr(7, -5, 7, 7.5, 3, K.stoneSh); shine(-3, -3, 2, 1); });
  reg('fenceHedge', () => { cloud([[-9, 2, 5.5], [-2, -2, 6.5], [6, 0, 6], [10, 4, 4.5], [-3, 5, 6], [5, 6, 5]], K.grass); [[-6, -1], [3, -4], [8, 3]].forEach(([a, b]) => circ(a, b, 1.3, K.rose, 0)); shine(-5, -4, 2, 1.1); });
  reg('fenceLog', () => { rr(-14, -4, 28, 5, 2.5, K.wood); rr(-14, 4, 28, 5, 2.5, K.wood); [-9, 9].forEach(x => { rr(x - 3, -10, 6, 21, 3, K.woodSh); ell(x, -10, 3, 1.6, 0, K.wood, 1.6); }); });
  reg('fenceMoongate', () => { c.beginPath(); c.moveTo(-14, 11); c.lineTo(-14, -6); c.quadraticCurveTo(-14, -12, -8, -12); c.lineTo(8, -12); c.quadraticCurveTo(14, -12, 14, -6); c.lineTo(14, 11); c.lineTo(7.5, 11);
    c.arc(0, 2, 7.5, 0, Math.PI, true); c.lineTo(-7.5, 11); c.closePath(); fs(K.stone); c.save(); c.beginPath(); c.arc(0, 2, 7.5, Math.PI, 0); c.lineTo(7.5, 11); c.lineTo(-7.5, 11); c.closePath(); c.clip(); rr(-8, -6, 16, 18, 0, K.night, 0); circ(2, -0.5, 2.2, K.moon, 0); c.restore();
    arcS(0, 2, 7.5, Math.PI, 0); shine(-9, -8, 2, 1); });
  const field = (body) => { c.save(); c.beginPath(); c.arc(0, 0, 13, 0, 7); c.clip(); rr(-14, -14, 28, 28, 0, K.night, 0); [[-6, -7], [3, -9], [-9, -2]].forEach(([a, b]) => circ(a, b, 0.9, K.moon, 0)); circ(7, -6, 3, K.moon, 0); body(); c.restore(); circ(0, 0, 13, null); };
  reg('fieldMeadow', () => field(() => { c.beginPath(); c.moveTo(-14, 4); c.quadraticCurveTo(0, -1, 14, 4); c.lineTo(14, 14); c.lineTo(-14, 14); c.closePath(); fs(K.grass, 1.8); sheep({x: -1, y: 6, s: 0.42, legs: false}); }));
  reg('fieldHilltop', () => field(() => { c.beginPath(); c.moveTo(-14, 10); c.quadraticCurveTo(-2, -8, 14, 8); c.lineTo(14, 14); c.lineTo(-14, 14); c.closePath(); fs(K.grass, 1.8); rr(-1, -5, 2, 5, 1, K.woodSh, 0); circ(0, -6, 3.5, K.leaf, 1.6); }));
  reg('fieldPond', () => field(() => { rr(-14, 2, 28, 12, 0, K.grass, 1.8); ell(0, 7, 9, 3.6, 0, K.sky, 1.8); ln([[-4, 6.5], [0, 6.5]], '#ffffff', 1.2); ln([[-10, 4], [-10, -1]], K.leafSh, 1.6); ln([[10, 4], [10, 0]], K.leafSh, 1.6); }));
  // night
  reg('wakeMoon', s => { const f = Math.max(0, Math.min(1, s.f == null ? 0 : s.f)); circ(0, 0, 13, K.panelN, 0); arcS(0, 0, 13, 0, 7, K.lineN, 2.4);
    if (f > 0) { c.save(); c.beginPath(); c.arc(0, 0, 11.5, 0, 7); c.clip(); rr(-13, 11.5 - 23 * f, 26, 23 * f, 0, '#4a4278', 0); c.restore(); arcS(0, 0, 13, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2, '#8a86b8', 2.8); } });
  // farm HUD
  function crescent(R, cx, cy, r) {          // a fat crescent: circle (0,0,R) minus circle (cx,cy,r), outlined as one shape (no disc behind)
    const d = Math.hypot(cx, cy), a = (R * R - r * r + d * d) / (2 * d), h = Math.sqrt(Math.max(0, R * R - a * a)), ux = cx / d, uy = cy / d;
    const p1 = [a * ux - h * uy, a * uy + h * ux], p2 = [a * ux + h * uy, a * uy - h * ux];
    const t1 = Math.atan2(p1[1], p1[0]), t2 = Math.atan2(p2[1], p2[0]), u1 = Math.atan2(p1[1] - cy, p1[0] - cx), u2 = Math.atan2(p2[1] - cy, p2[0] - cx);
    c.beginPath(); c.arc(0, 0, R, t1, t2, false); c.arc(cx, cy, r, u2, u1, true); c.closePath(); fs(K.moon);
  }
  // back to bed: a sleepy crescent moon in a nightcap, and a little curl arrow pointing back (left) under its open side
  reg('moonBack', () => {
    c.save(); c.translate(-3, 0); crescent(12, 7, -3, 9.6);
    shut(-6.8, -0.6, 1.6); blush(-7.2, 3.6, 1.5); shine(-5, -8, 1.9, 1, -0.9); c.restore();
    arcS(6.5, 2.5, 4.6, Math.PI, Math.PI * 2 + 0.5, L, 5); arcS(6.5, 2.5, 4.6, Math.PI, Math.PI * 2 + 0.5, K.butter, 2.4);   // the back curl: over the top, ending in a head at the left
    poly([[-0.6, 1.4], [4.2, 1.4], [1.8, 6]], K.butter, 1.6); });
  reg('yarn', () => yarn(-1.5, -1.5, 11));
  // v2.3 night extras (Prizes tab, on the navy night tile) and the goal-time and reroll marks
  function lantern(x, y, s, glowA) {          // a round paper lantern on a short cord: warm glow, ribs, a cap and a tassel
    c.save(); c.translate(x, y); c.scale(s, s);
    if (glowA) { const a = c.globalAlpha; c.globalAlpha = a * glowA; circ(0, 1, 9.5, K.butter, 0); c.globalAlpha = a * glowA * 0.6; circ(0, 1, 12.5, K.butter, 0); c.globalAlpha = a; }
    ln([[0, -10], [0, -6]], L, 1.5);
    ell(0, 1, 6.6, 7.4, 0, K.orange); c.save(); c.beginPath(); c.ellipse(0, 1, 5.6, 6.4, 0, 0, 7); c.clip();
    ell(0, 2, 3.6, 5.6, 0, K.butter, 0); c.strokeStyle = K.orangeSh; c.lineWidth = 1.1; [-3, 3].forEach(d => { c.beginPath(); c.ellipse(d * 0.9, 1, 2.6, 7.4, 0, 0, 7); c.stroke(); }); c.restore();
    rr(-3.4, -7.4, 6.8, 2.6, 1.2, K.berry, 1.5); rr(-2.8, 7.2, 5.6, 2.2, 1, K.berry, 1.5); ln([[0, 9.6], [0, 12.2]], K.berry, 1.6);
    shine(-3, -2.6, 1.3, 2.4, 0.2); c.restore();
  }
  reg('extraLanterns', () => { ln([[-15, -9], [-7, -6.4], [0, -5.8], [7, -6.4], [15, -9]], K.woodSh, 1.6);
    lantern(-9.5, 1, 0.62, 0.32); lantern(9.5, 1, 0.62, 0.32); lantern(0, 3, 0.8, 0.4); });
  function woolBall(col, sh, tag) { yarn(-1.5, -1.5, 11, col, sh); sparkle(10, -10, 3.6, K.cream); if (tag) { rr(5, 6, 9, 6.5, 2.5, K.cream, 1.5); circ(7.5, 9.2, 1, L, 0); } }
  reg('extraDyelilac', () => woolBall(K.lilac, K.lilacSh));
  reg('extraDyemint', () => woolBall(K.mint, '#5fb88a'));
  reg('extraMoonface', () => { const a = c.globalAlpha; c.globalAlpha = a * 0.35; circ(0, 2.5, 14.5, K.butter, 0); c.globalAlpha = a;
    circ(0, 2.5, 11, K.moon); c.fillStyle = K.moonSh; [[6, 7, 1.6], [-7.2, -1, 1.2], [4.5, -4, 1]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); });
    shut(-4, 2.5, 2); shut(4, 2.5, 2); blush(-6.6, 6.2, 1.6); blush(6.6, 6.2, 1.6); arcS(0, 6, 1.8, 0.3, Math.PI - 0.3, L, 1.4); shine(-5.2, -4.6, 1.8, 1.1);
    nightcap(-2, -7.6, 0.66, K.lilac); });
  reg('extraAurora', () => { const band = (y0, col, lw) => { c.beginPath(); c.moveTo(-15, y0 + 2); c.bezierCurveTo(-7, y0 - 7, 2, y0 + 7, 15, y0 - 3); c.strokeStyle = col; c.lineWidth = lw; c.stroke(); };
    const a = c.globalAlpha; c.globalAlpha = a * 0.5; band(-6, K.lilac, 9); band(2, K.mint, 9); c.globalAlpha = a;
    band(-6, K.lilac, 4.4); band(2, K.mint, 4.4); c.globalAlpha = a * 0.8; band(-6, '#ffffff', 1.1); band(2, '#ffffff', 1.1); c.globalAlpha = a;
    [[-11, 10, 1.9], [3, 12, 1.5], [12, 8, 1.7]].forEach(([x, y, r]) => sparkle(x, y, r, K.moon)); ell(0, 15.5, 16, 2.6, 0, K.leafSh, 0); });
  reg('extraMeteors', () => { const st = (x, y, r, len) => { const a = c.globalAlpha;   // the tail: four soft steps, fading out (no gradient object)
      for (let i = 0; i < 4; i++) { const u0 = i / 4, u1 = (i + 1) / 4; c.globalAlpha = a * (0.2 + 0.25 * i); c.beginPath(); c.moveTo(x - len * (1 - u0), y + len * 0.55 * (1 - u0)); c.lineTo(x - len * (1 - u1), y + len * 0.55 * (1 - u1)); c.strokeStyle = K.moon; c.lineWidth = r * (0.5 + 0.2 * i); c.stroke(); } c.globalAlpha = a; star(x, y, r, K.butter, 1.4, 0.5); };
    st(8, -7, 6.5, 18); st(-6, 6, 3.6, 10); sparkle(-11, -9, 2.4, K.moon); sparkle(12, 9, 2, K.moon); });
  reg('clock', () => { circ(0, 0, 13, K.cream); circ(0, 0, 13, null); for (let i = 0; i < 12; i += 3) { const t = i / 12 * Math.PI * 2; circ(9.2 * Math.sin(t), -9.2 * Math.cos(t), 1.1, K.inkSoft, 0); }
    ln([[0, 0], [0, -7.5]], L, 2.6); ln([[0, 0], [5.2, 2.6]], L, 2.6); circ(0, 0, 1.8, K.berry, 0); shine(-6, -7, 2, 1.1); });
  reg('reroll', () => { const r = 9.5, A0 = -Math.PI * 0.95, A1 = -Math.PI * 0.12, B0 = Math.PI * 0.05, B1 = Math.PI * 0.88;
    const head = (a, dir) => { const x = r * Math.cos(a), y = r * Math.sin(a), tx = -Math.sin(a) * dir, ty = Math.cos(a) * dir, nx = Math.cos(a), ny = Math.sin(a);
      poly([[x + tx * 5.5, y + ty * 5.5], [x + nx * 4.6, y + ny * 4.6], [x - nx * 4.6, y - ny * 4.6]], K.cream, 1.6); };
    arcS(0, 0, r, A0, A1, L, 7); arcS(0, 0, r, B0, B1, L, 7); arcS(0, 0, r, A0, A1, K.cream, 3.4); arcS(0, 0, r, B0, B1, K.cream, 3.4); head(A1, 1); head(B1, 1); });
  alias('wool', 'yarn');
  reg('rate', () => { yarn(-4, 1, 8); c.beginPath(); c.moveTo(9, -12); c.lineTo(14, -5); c.lineTo(11, -5); c.lineTo(11, 4); c.lineTo(7, 4); c.lineTo(7, -5); c.lineTo(4, -5); c.closePath(); fs(K.leaf, 1.8); });
  reg('levelStar', s => { const f = s.f; if (f != null) { arcS(0, 0, 14.5, 0, 7, K.creamSh, 3.4); if (f > 0) arcS(0, 0, 14.5, -Math.PI / 2, -Math.PI / 2 + Math.min(1, f) * Math.PI * 2, K.leaf, 3.4); }
    star(0, 1, f != null ? 11 : 13.5, K.butter, W, 0.52);
    if (s.n != null) { c.font = '900 ' + (String(s.n).length > 1 ? 9.5 : 11) + 'px ui-rounded, "Nunito", system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = K.ink; c.fillText(String(s.n), 0, 2.2); }
    else shine(-3.5, -3, 2, 1.1); });
  const ringed = (fn) => (s) => { if (s.f != null) { arcS(0, 0, 14.5, 0, 7, K.creamSh, 3); if (s.f > 0) arcS(0, 0, 14.5, -Math.PI / 2, -Math.PI / 2 + Math.min(1, s.f) * Math.PI * 2, K.leaf, 3); c.save(); c.scale(0.8, 0.8); fn(s); c.restore(); } else fn(s); };
  reg('questTap', ringed(() => { sheep({x: -2, y: 2, s: 0.85}); c.save(); c.translate(7, 7); poly([[0, -2], [0, 8], [2.5, 5.5], [5, 9.5], [7, 8.5], [4.6, 4.6], [8, 4.4]], K.cream, 1.8); c.restore(); }));
  alias('tap', 'questTap');
  reg('questEarn', ringed(() => { yarn(-2, 0, 10); sparkle(10, -10, 3.5); }));
  reg('questCatch', ringed(() => { sheep({x: -1, y: 2, s: 0.85, wool: K.butter}); sparkle(-11, -9, 3.2, K.cream); sparkle(11, -11, 2.4, K.cream); }));
  reg('questBuy', ringed(() => { c.save(); c.translate(-3, 2); c.scale(0.8, 0.8); REG.dog && dogDraw(); c.restore(); circ(9, -8, 5.5, K.leaf, 1.8); ln([[9, -11], [9, -5]], K.cream, 2); ln([[6, -8], [12, -8]], K.cream, 2); }));
  reg('seasonSpring', () => { for (let i = 0; i < 5; i++) { const t = i / 5 * Math.PI * 2 - Math.PI / 2; circ(6 * Math.cos(t), 6 * Math.sin(t), 5.5, K.rose); } for (let i = 0; i < 5; i++) { const t = i / 5 * Math.PI * 2 - Math.PI / 2; circ(6 * Math.cos(t), 6 * Math.sin(t), 4.4, K.rose, 0); }
    circ(0, 0, 3.6, K.butter, 1.8); shine(-4, -8, 1.6, 1); });
  alias('spring', 'seasonSpring');
  reg('seasonSummer', () => sun(0, 0, 8.5));
  alias('summer', 'seasonSummer');
  reg('seasonAutumn', () => { c.beginPath(); c.moveTo(0, -13); c.quadraticCurveTo(12, -8, 9, 3); c.quadraticCurveTo(6, 10, 0, 11); c.quadraticCurveTo(-6, 10, -9, 3); c.quadraticCurveTo(-12, -8, 0, -13); c.closePath(); fs(K.orange);
    ln([[0, -10], [0, 14]], K.orangeSh, 1.8); ln([[0, -2], [5, -6]], K.orangeSh, 1.5); ln([[0, 3], [-5, -1]], K.orangeSh, 1.5); circ(0, 14, 0.1, null, 2.4); shine(-4, -6, 1.8, 1); });
  alias('autumn', 'seasonAutumn');
  reg('seasonWinter', () => { for (let i = 0; i < 3; i++) { const t = i * Math.PI / 3, a = 12 * Math.cos(t), b = 12 * Math.sin(t); ln([[-a, -b], [a, b]], L, 5.4); }
    for (let i = 0; i < 6; i++) { const t = i * Math.PI / 3, a = 8 * Math.cos(t), b = 8 * Math.sin(t), p = t + 0.6, q = t - 0.6; ln([[a + 3.5 * Math.cos(p + Math.PI), b + 3.5 * Math.sin(p + Math.PI)], [a, b], [a + 3.5 * Math.cos(q + Math.PI), b + 3.5 * Math.sin(q + Math.PI)]], L, 4.6); }
    for (let i = 0; i < 3; i++) { const t = i * Math.PI / 3, a = 12 * Math.cos(t), b = 12 * Math.sin(t); ln([[-a, -b], [a, b]], K.sky, 2.4); }
    for (let i = 0; i < 6; i++) { const t = i * Math.PI / 3, a = 8 * Math.cos(t), b = 8 * Math.sin(t), p = t + 0.6, q = t - 0.6; ln([[a + 3.5 * Math.cos(p + Math.PI), b + 3.5 * Math.sin(p + Math.PI)], [a, b], [a + 3.5 * Math.cos(q + Math.PI), b + 3.5 * Math.sin(q + Math.PI)]], K.sky, 2); }
    circ(0, 0, 2.6, K.cream, 1.6); });
  alias('winter', 'seasonWinter');
  reg('comboMeter', s => { const f = Math.max(0, Math.min(1, s.f == null ? 0.6 : s.f)); rr(-14, -5, 28, 10, 5, K.creamSh); if (f > 0) rr(-14, -5, Math.max(10, 28 * f), 10, 5, K.berry, 0); rr(-14, -5, 28, 10, 5, null); shine(-8, -2.5, 3, 0.9, 0); });
  reg('gift', () => gift(0, 2, 1.05));
  // helpers
  function dogDraw() {
    ell(-2, 4, 11, 6.5, 0, '#e0a66a'); rr(-11, 7, 4, 5, 2, '#e0a66a'); rr(3, 7, 4, 5, 2, '#e0a66a');
    ln([[-12, 1], [-15, -4]], L, 4.4); ln([[-12, 1], [-15, -4]], '#e0a66a', 2);
    circ(8, -3, 7, '#e0a66a'); ell(4, -6.5, 2.6, 5, -0.5, '#a8683a'); ell(13.5, -1, 2.8, 2.2, 0, K.cream, 1.6); circ(14.8, -1.8, 1, L, 0);
    eye(9, -4.2, 1.2); blush(9, -0.5, 1.2); rr(2, -0.5, 6, 2.4, 1.2, K.red, 1.4); shine(5, -8, 1.6, 1);
  }
  reg('lamb', () => { sheep({x: -1, y: 1, s: 0.92}); c.save(); c.translate(7.5, -7); ell(-2.2, 0, 2.6, 1.8, 0.4, K.rose, 1.4); ell(2.2, 0, 2.6, 1.8, -0.4, K.rose, 1.4); circ(0, 0, 1.2, K.berry, 1.2); c.restore(); });
  alias('tabHelpers', 'lamb'); alias('flock', 'lamb'); alias('helpers', 'lamb');
  reg('dog', () => dogDraw());
  reg('shearer', () => { rr(-8, 0, 16, 13, 6, K.blue); ln([[-3, 0], [-3, 6]], K.blueSh, 1.6); ln([[3, 0], [3, 6]], K.blueSh, 1.6);
    circ(0, -6, 6.5, K.skin); eye(-2.4, -6, 1); eye(2.4, -6, 1); blush(-4, -3.5, 1.1); blush(4, -3.5, 1.1); arcS(0, -4, 1.4, 0.4, Math.PI - 0.4, L, 1.2);
    ell(0, -11, 11, 3, 0, K.butter); rr(-6, -17, 12, 6.5, 3, K.butter); ln([[-6, -12.5], [6, -12.5]], K.berry, 1.6); shine(-3, -15, 1.8, 0.9); });
  reg('wheel', () => { ln([[-6, 13], [0, 1]], L, 4.6); ln([[6, 13], [0, 1]], L, 4.6); ln([[-6, 13], [0, 1]], K.woodSh, 2.2); ln([[6, 13], [0, 1]], K.woodSh, 2.2);
    circ(0, -2, 11, K.wood); circ(0, -2, 8, K.cream, 1.6); for (let i = 0; i < 3; i++) { const t = i * Math.PI / 3; ln([[-7.5 * Math.cos(t), -2 - 7.5 * Math.sin(t)], [7.5 * Math.cos(t), -2 + 7.5 * Math.sin(t)]], K.woodSh, 1.8); }
    circ(0, -2, 2.4, K.butter, 1.6); yarn(10, 8, 4); });
  reg('mill', () => { poly([[-5, 14], [-3.5, -4], [3.5, -4], [5, 14]], K.stone); rr(-1.8, 7, 3.6, 7, 1.8, K.woodSh, 1.4); circ(0, 1.5, 1.4, K.butter, 1.2);
    for (let i = 0; i < 4; i++) { c.save(); c.translate(0, -6); c.rotate(i * Math.PI / 2 + 0.6); rr(-2.6, -15, 5.2, 12, 2, K.cream); ln([[0, -14], [0, -3]], K.woodSh, 1.2); c.restore(); }
    circ(0, -6, 2.4, K.berry, 1.6); });
  reg('woolBarn', () => { rr(-10, -4, 20, 17, 3, K.stone); c.beginPath(); c.moveTo(-12, -3); c.quadraticCurveTo(0, -18, 12, -3); c.closePath(); fs(K.blue); ln([[-10, 3], [10, 3]], K.stoneSh, 1.4); circ(0, 5, 4.6, K.cream); yarn(0, 5, 3.6, K.wool, K.woolSh); shine(-5, -7, 2, 1); });
  alias('wbarn', 'woolBarn');
  reg('cloudLoom', () => { cloud([[-8, 7, 5], [0, 5, 6.5], [8, 7, 5], [0, 9, 5]], K.cream); rr(-11, -12, 22, 13, 3, K.wood); rr(-8, -9, 16, 7, 1.5, K.cream, 1.4);
    [-5, -2, 1, 4].forEach((x, i) => ln([[x, -8.5], [x, -2.5]], i % 2 ? K.rose : K.sky, 1.6)); });
  alias('loom', 'cloudLoom');
  reg('starLoom', () => { rr(-12, -12, 24, 22, 4, K.butter); rr(-8.5, -8.5, 17, 15, 2.5, K.night, 1.6); [-4, 0, 4].forEach(x => ln([[x, -7.5], [x, 5.5]], K.butterSh, 1)); star(0, -1, 5, K.moon, 1.6); sparkle(-5, 3, 1.6, K.moon);
    rr(-10, 9, 3.4, 5, 1.5, K.butterSh); rr(6.6, 9, 3.4, 5, 1.5, K.butterSh); });
  alias('starloom', 'starLoom');
  // upgrades and tabs
  reg('shears', () => shears(0, 0, 1.05));
  alias('tabUpgrades', 'shears');
  reg('tapUp', () => { c.save(); c.translate(-3, 1); rr(-5, -2, 12, 13, 5, K.skin); rr(-5, -13, 4.6, 14, 2.3, K.skin); [1, 4.2].forEach(x => rr(x - 1.2, -4, 4, 6, 2, K.skin, 1.6)); c.restore(); sparkle(9, -9, 5); sparkle(12, 2, 2.6, K.rose); });
  reg('x2stamp', () => { c.save(); c.rotate(-0.15); rr(-14, -9, 28, 18, 9, K.berry); c.font = '900 15px ui-rounded, "Nunito", system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineJoin = 'round'; c.lineWidth = 3; c.strokeStyle = K.berrySh; c.strokeText('x2', 0, 1); c.fillStyle = '#fffaf0'; c.fillText('x2', 0, 1); shine(-8, -5, 3, 1, 0); c.restore(); });
  alias('x2', 'x2stamp');
  reg('tabPrizes', () => gift(0, 2, 1.05));
  alias('prizes', 'tabPrizes');
  reg('rosette', () => rosette(0, -1, 1.05));
  alias('tabBadges', 'rosette');
  reg('gate', () => { [-11, 11].forEach(x => rr(x - 2.6, -12, 5.2, 25, 2.6, K.woodSh)); [-7, 0, 7].forEach(y => rr(-9, y - 2, 18, 4, 2, K.wood)); ln([[-8, 7], [8, -7]], L, 4.6); ln([[-8, 7], [8, -7]], K.wood, 2.4); });
  // rewards and cards
  reg('goldSheep', () => { sheep({x: -1, y: 2, s: 0.95, wool: K.butter}); sparkle(-12, -9, 3.4, K.cream); sparkle(12, -12, 2.4, K.cream); });
  alias('golden', 'goldSheep');
  reg('basket', s => { if (s.on) { yarn(-4, -3, 5); star(4, -5, 5, K.butter, 1.6); }
    else { arcS(0, -1, 10, Math.PI, 0, L, 5); arcS(0, -1, 10, Math.PI, 0, K.woodSh, 2.6); }
    c.beginPath(); c.moveTo(-13, -1); c.lineTo(13, -1); c.lineTo(10, 12); c.lineTo(-10, 12); c.closePath(); fs(K.wood);
    [-5, 0, 5].forEach(x => ln([[x, 0], [x * 0.85, 11]], K.woodSh, 1.5)); ln([[-11.5, 5], [11.5, 5]], K.woodSh, 1.5); rr(-14, -3, 28, 4, 2, K.woodSh); if (!s.on) ell(0, 3, 3.4, 2.4, 0, K.rose, 1.4); });
  reg('woolSack', s => { if (s.on || s.n) { [[-12, -10], [12, -11], [-14, 4], [14, 3]].forEach(([a, b]) => cloud([[a, b, 3]], K.wool, 0.8)); }
    c.beginPath(); c.moveTo(-5, -7); c.quadraticCurveTo(-13, -2, -12, 6); c.quadraticCurveTo(-11, 13, 0, 13); c.quadraticCurveTo(11, 13, 12, 6); c.quadraticCurveTo(13, -2, 5, -7); c.closePath(); fs(K.creamSh);
    poly([[-5, -7], [-7, -12], [0, -10], [7, -12], [5, -7]], K.creamSh, 1.8); rr(-6, -8.5, 12, 3, 1.5, K.berry, 1.6); yarn(0, 4, 4.4); shine(-7, -1, 1.6, 2.6, 0.3); });
  alias('sack', 'woolSack');
  reg('ribbon', () => { poly([[-4, 0], [-9, 14], [-5, 12], [-2, 15], [1, 2]], K.berry); poly([[4, 0], [9, 14], [5, 12], [2, 15], [-1, 2]], K.berry); ell(-6, -6, 6, 4.4, 0.4, K.rose); ell(6, -6, 6, 4.4, -0.4, K.rose); circ(0, -5, 3, K.berry); shine(-8, -8, 1.6, 1); });
  alias('badge', 'ribbon');
  reg('heart', () => heart(0, 0, 1.15));
  reg('tuft', () => { cloud([[-5, 1, 6], [3, -2, 6.5], [6, 4, 5], [-1, 5, 5.5]], K.wool); shine(-3, -3, 2, 1.1); });
  reg('sparkle', () => { sparkle(0, 0, 12); sparkle(10, -10, 3.6, K.cream); });
  reg('firefly', () => { if (!NIGHT) { const a = c.globalAlpha; c.globalAlpha = a * 0.35; circ(2, 5, 11, '#e8f070', 0); c.globalAlpha = a; } ell(-4, -6, 5, 3.6, -0.6, '#dff0ff'); ell(5, -6, 5, 3.6, 0.6, '#dff0ff');
    ell(0, 0, 4.6, 6, 0, K.plum); circ(2, 6, 4.4, '#f0f070'); eye(-1.4, -2.4, 0.8); eye(1.6, -2.4, 0.8); });
  reg('shootingStar', () => { const a = c.globalAlpha; [[2.6, 0.9], [4.6, 0.5], [6.6, 0.25]].forEach(([w, k], i) => { c.globalAlpha = a * k; ln([[-14, 12 - i * 2], [3, -2]], K.butter, w * 1.4); }); c.globalAlpha = a; star(5, -4, 8, K.butter, W, 0.5); shine(3, -6, 1.4, 0.8); });
  alias('star2', 'shootingStar');
  reg('butterfly', () => { ell(-6, -4, 6, 7, -0.4, K.rose); ell(6, -4, 6, 7, 0.4, K.rose); ell(-5, 6, 4.4, 4.6, 0.4, K.lilac); ell(5, 6, 4.4, 4.6, -0.4, K.lilac);
    circ(-6, -4, 2, K.cream, 1.2); circ(6, -4, 2, K.cream, 1.2); rr(-1.6, -8, 3.2, 17, 1.6, K.plum); ln([[-1, -8], [-4, -13]], L, 1.4); ln([[1, -8], [4, -13]], L, 1.4); });
  reg('flowerCrown', () => { arcS(0, 6, 12, Math.PI * 1.1, Math.PI * 1.9, L, 5); arcS(0, 6, 12, Math.PI * 1.1, Math.PI * 1.9, K.leaf, 2.6);
    [[-10, -1, K.rose], [-4, -5, K.butter], [3, -5.5, K.lilac], [9.5, -1.5, K.rose]].forEach(([a, b, col]) => { for (let i = 0; i < 5; i++) { const t = i / 5 * Math.PI * 2; circ(a + 2.6 * Math.cos(t), b + 2.6 * Math.sin(t), 2.2, col, 1.4); } circ(a, b, 1.4, K.cream, 1); }); });
  reg('sunHat', () => { ell(0, 4, 15, 5, 0, K.butter); c.beginPath(); c.moveTo(-8, 4); c.quadraticCurveTo(-8, -10, 0, -10); c.quadraticCurveTo(8, -10, 8, 4); fs(K.butter); rr(-8.2, -1, 16.4, 3.6, 1.6, K.rose, 1.6); shine(-3, -6, 2, 1.1); });
  reg('acornCap', () => { c.beginPath(); c.moveTo(-12, 4); c.quadraticCurveTo(-12, -9, 0, -9); c.quadraticCurveTo(12, -9, 12, 4); c.closePath(); fs(K.woodSh);
    [[-7, -2], [-1, -4], [5, -2], [-4, 1.5], [2.5, 1.5], [8, 1.5], [-9, 1.5]].forEach(([a, b]) => arcS(a, b, 1.8, 0.2, Math.PI - 0.2, '#7a4f2a', 1.3)); rr(-1.4, -14, 2.8, 6, 1.4, K.woodSh); ell(0, 6, 9, 3.6, 0, K.orange); });
  reg('bobbleHat', () => { c.beginPath(); c.moveTo(-11, 5); c.quadraticCurveTo(-11, -9, 0, -9); c.quadraticCurveTo(11, -9, 11, 5); c.closePath(); fs(K.red); [-5, 0, 5].forEach(x => ln([[x, -6], [x, 3]], K.redSh, 1.4));
    rr(-12.5, 2, 25, 6, 3, K.cream); cloud([[0, -11, 4]], K.cream, 1.1); shine(-5, -5, 1.8, 1); });
  alias('crown', 'flowerCrown'); alias('sunhat', 'sunHat'); alias('acorn', 'acornCap'); alias('bobble', 'bobbleHat');
  reg('sleepyEmpty', () => { curled(-2, 4, 0.95, {cap: K.lilac}); [7, 10.5, 14].forEach((x, i) => circ(x, -9 - i * 0.6, 1.4, L, 0)); });
  reg('fleece', () => { cloud([[-6, 0, 6], [2, -3, 7], [7, 3, 5], [-1, 5, 6]], K.butter); sparkle(9, -10, 3, K.cream); });
  reg('scarf', () => { rr(-12, -6, 24, 7, 3.5, K.red); rr(2, -2, 6, 13, 3, K.red); [4, 6].forEach(x => ln([[x, 10], [x, 13]], K.redSh, 1.4)); ln([[-6, -6], [-6, 1]], K.redSh, 1.4); });
  reg('cap', () => nightcap(-1, 4, 1));
  reg('rested', () => moonShape(0, 0, 13, 0.25, true));
})(window.BB);

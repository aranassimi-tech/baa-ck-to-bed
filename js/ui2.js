// Baa-ck to Bed: ui2.js, the hi-res UI layer (Theo). A second canvas #u over the pixel canvas #c, same place and CSS size, at device
// resolution. Units are the art canvas's logical px (130x267), so layout numbers and hit tests stay the same; shapes and text draw smooth.
// main.js calls fit() on resize, begin() and end() every frame (end repaints only a changed frame); screens draw HUD, tabs, chips and numbers here, the scene stays on #c.
// Icons: BB.ui2.icons[name] = (ctx, size, state) => void, drawn centred on 0,0 (size = diameter in logical px); until Mira fills one, a
// placeholder circle with the name's first letter.
window.BB = window.BB || {};
(function (B) {
  const c0 = typeof document !== 'undefined' && document.getElementById('c'); if (!c0) return;
  const cv = document.createElement('canvas'), rx = cv.getContext('2d'); cv.id = 'u'; c0.after(cv);
  // Retained frames (frame rate): ctx is a recorder. State calls and property sets run at once (so reads, measureText and getTransform are
  // right); drawing calls are recorded with a signature (path, transform, style, clip) and a device-pixel box. end() compares the frame with
  // the last one: nothing changed -> no paint; a few draws changed -> repaint only their boxes (clipped); else the whole layer.
  const NOW = {measureText: 1, getTransform: 1, getLineDash: 1, isPointInPath: 1, isPointInStroke: 1, getImageData: 1, getContextAttributes: 1, createPattern: 1, createImageData: 1};
  const STATE = {save: 1, restore: 1, translate: 1, scale: 1, rotate: 1, setTransform: 1, resetTransform: 1, transform: 1, setLineDash: 1};
  const GRAD = {createLinearGradient: 1, createRadialGradient: 1, createConicGradient: 1};
  const DRAW = {fill: 1, stroke: 1, fillRect: 2, strokeRect: 2, clearRect: 2, fillText: 3, strokeText: 3, drawImage: 4, putImageData: 5};
  const PATH = {moveTo: 2, lineTo: 2, quadraticCurveTo: 4, bezierCurveTo: 6, arcTo: 4, arc: 3, ellipse: 4, rect: 5, roundRect: 5, closePath: 0};
  let ops = [], last = null, spare = [], force = true, F = null, Fl = null, Fs = null;   // F: this frame {sig [], box []}; Fl the last one
  function Grad(t, a) { this.t = t; this.a = a; this.s = []; this.real = null; this.sig = ''; }
  Grad.prototype.addColorStop = function (o, c) { this.s.push(o, c); this.real = null; this.sig = ''; };
  const gsig = g => g.sig || (g.sig = g.t + g.a.join() + '|' + g.s.join());
  const greal = g => { if (!g.real) { g.real = rx[g.t].apply(rx, g.a); g.real._sig = gsig(g); for (let i = 0; i < g.s.length; i += 2) g.real.addColorStop(g.s[i], g.s[i + 1]); } return g.real; };
  let M = null, ps = '', pb = [1e9, 1e9, -1e9, -1e9], clipS = '', cst = [], cb = null, full = false;   // transform, path signature and box, clip signature and box, stack
  const SK = ['fillStyle', 'strokeStyle', 'lineWidth', 'lineCap', 'lineJoin', 'miterLimit', 'font', 'textAlign', 'textBaseline', 'globalAlpha', 'globalCompositeOperation',
    'imageSmoothingEnabled', 'shadowBlur', 'shadowColor', 'shadowOffsetX', 'shadowOffsetY', 'filter', 'lineDashOffset'];
  let S = {}, S0 = {};   // the drawing state in JS (reading the canvas back is slow); S0 = the frame's starting state, put back before a repaint
  const mat = (a, b, c, d, e, f) => ({a, b, c, d, e, f, _s: ''});
  M = mat(1, 0, 0, 1, 0, 0);
  function stOp(n, a) { const m = M;   // keep the transform in JS
    if (n === 'translate') M = mat(m.a, m.b, m.c, m.d, m.e + m.a * a[0] + m.c * a[1], m.f + m.b * a[0] + m.d * a[1]);
    else if (n === 'scale') M = mat(m.a * a[0], m.b * a[0], m.c * a[1], m.d * a[1], m.e, m.f);
    else if (n === 'rotate') { const co = Math.cos(a[0]), si = Math.sin(a[0]); M = mat(m.a * co + m.c * si, m.b * co + m.d * si, m.c * co - m.a * si, m.d * co - m.b * si, m.e, m.f); }
    else if (n === 'transform') M = mat(m.a * a[0] + m.c * a[1], m.b * a[0] + m.d * a[1], m.a * a[2] + m.c * a[3], m.b * a[2] + m.d * a[3], m.a * a[4] + m.c * a[5] + m.e, m.b * a[4] + m.d * a[5] + m.f);
    else if (n === 'setTransform') { const q = a.length >= 6 ? a : a[0] ? [a[0].a, a[0].b, a[0].c, a[0].d, a[0].e, a[0].f] : [1, 0, 0, 1, 0, 0]; M = mat(q[0], q[1], q[2], q[3], q[4], q[5]); }
    else if (n === 'resetTransform') M = mat(1, 0, 0, 1, 0, 0);
    else if (n === 'save') cst.push(M, clipS, cb, Object.assign({}, S));
    else if (n === 'restore') { if (cst.length) { S = cst.pop(); cb = cst.pop(); clipS = cst.pop(); M = cst.pop(); } }
    else if (n === 'setLineDash') dash = true; }
  const pt = (X, Y, r) => { const a = M.a * X + M.c * Y + M.e, b = M.b * X + M.d * Y + M.f, q = (r || 0) * Math.max(Math.hypot(M.a, M.b), Math.hypot(M.c, M.d));
    if (a - q < pb[0]) pb[0] = a - q; if (b - q < pb[1]) pb[1] = b - q; if (a + q > pb[2]) pb[2] = a + q; if (b + q > pb[3]) pb[3] = b + q; };
  const ms = () => M._s || (M._s = M.a.toFixed(3) + ',' + M.b.toFixed(3) + ',' + M.c.toFixed(3) + ',' + M.d.toFixed(3) + ',' + M.e.toFixed(2) + ',' + M.f.toFixed(2));
  const FZ = {}, fz = f => FZ[f] || (FZ[f] = parseFloat((/(\d*\.?\d+)px/.exec(f) || [0, 10])[1])); let dash = false;
  const sty = v => typeof v === 'string' ? v : v instanceof Grad ? gsig(v) : (v && v._sig) || '?';
  function pathOp(n, a) { if (n === 'beginPath') { ps = ms(); pb = [1e9, 1e9, -1e9, -1e9]; return; } ps += n + a.join();
    if (n === 'arc' || n === 'arcTo') { if (n === 'arc') pt(a[0], a[1], a[2]); else { pt(a[0], a[1], a[4]); pt(a[2], a[3], a[4]); } }
    else if (n === 'ellipse') pt(a[0], a[1], Math.max(a[2], a[3]));
    else if (n === 'rect' || n === 'roundRect') { pt(a[0], a[1]); pt(a[0] + a[2], a[1]); pt(a[0], a[1] + a[3]); pt(a[0] + a[2], a[1] + a[3]); }
    else for (let i = 0; i + 1 < a.length; i += 2) pt(a[i], a[i + 1]); }
  function drawOp(n, a) {   // signature and device box of one draw
    if (!F) return; if (S.globalCompositeOperation !== 'source-over' || S.shadowBlur > 0 || S.shadowOffsetX || S.shadowOffsetY || (S.filter && S.filter !== 'none')) full = true;
    let sig = n + a.join() + '|' + S.globalAlpha + clipS, b;
    if (n === 'fill' || n === 'stroke') { const w = n === 'stroke' ? S.lineWidth * Math.hypot(M.a, M.b) / 2 + 1 : 1; b = [pb[0] - w, pb[1] - w, pb[2] + w, pb[3] + w];
      sig += ps + (n === 'fill' ? sty(S.fillStyle) : sty(S.strokeStyle) + S.lineWidth + S.lineCap + S.lineJoin + (dash ? rx.getLineDash().join() : '')); }
    else { const s = ps, p0 = pb; pb = [1e9, 1e9, -1e9, -1e9]; sig += ms();
      if (n === 'fillText' || n === 'strokeText') { const fz_ = fz(S.font), w = rx.measureText(a[0]).width, al = S.textAlign,
          x0 = al === 'center' ? a[1] - w / 2 : al === 'right' || al === 'end' ? a[1] - w : a[1], o = n === 'strokeText' ? S.lineWidth : 0;
        pt(x0 - fz_ * 0.3 - o, a[2] - fz_ * 1.3 - o); pt(x0 + w + fz_ * 0.3 + o, a[2] + fz_ * 1.3 + o); sig += S.font + S.textAlign + S.textBaseline + (n === 'fillText' ? sty(S.fillStyle) : sty(S.strokeStyle) + S.lineWidth); }
      else if (n === 'drawImage') { const d = a.length >= 9 ? [a[5], a[6], a[7], a[8]] : a.length >= 5 ? [a[1], a[2], a[3], a[4]] : [a[1], a[2], a[0].width, a[0].height];
        pt(d[0], d[1]); pt(d[0] + d[2], d[1]); pt(d[0], d[1] + d[3]); pt(d[0] + d[2], d[1] + d[3]); sig += S.imageSmoothingEnabled; }
      else if (n === 'putImageData') full = true;
      else { pt(a[0], a[1]); pt(a[0] + a[2], a[1]); pt(a[0], a[1] + a[3]); pt(a[0] + a[2], a[1] + a[3]); sig += n === 'fillRect' ? sty(S.fillStyle) : n === 'strokeRect' ? sty(S.strokeStyle) + S.lineWidth : ''; }
      b = [pb[0] - 2, pb[1] - 2, pb[2] + 2, pb[3] + 2]; pb = p0; ps = s; }
    if (cb) b = [Math.max(b[0], cb[0]), Math.max(b[1], cb[1]), Math.min(b[2], cb[2]), Math.min(b[3], cb[3])];   // nothing paints outside the clip
    F.sig.push(sig); F.box.push(b[0], b[1], b[2], b[3]); }
  const FN = {};
  const x = new Proxy(rx, {
    get(t, n) { const v = rx[n]; if (typeof v !== 'function') return v; if (FN[n]) return FN[n];
      return (FN[n] = NOW[n] ? (...a) => v.apply(rx, a) : GRAD[n] ? (...a) => new Grad(n, a)
        : STATE[n] ? (...a) => { ops.push(n, a.length, ...a); stOp(n, a); return v.apply(rx, a); }
        : (...a) => { if (n === 'drawImage' && a[0] && !a[0]._still && !(a[0] instanceof HTMLImageElement)) force = true; ops.push(n, a.length, ...a);
          if (n === 'clip') { clipS += ps + ';'; cb = cb ? [Math.max(cb[0], pb[0] - 1), Math.max(cb[1], pb[1] - 1), Math.min(cb[2], pb[2] + 1), Math.min(cb[3], pb[3] + 1)] : [pb[0] - 1, pb[1] - 1, pb[2] + 1, pb[3] + 1]; } else if (DRAW[n]) drawOp(n, a); else if (n === 'beginPath' || PATH[n] != null) pathOp(n, a); else full = true; }); },
    set(t, n, v) { ops.push('=', n, v); rx[n] = v instanceof Grad ? greal(v) : v; if (n in S0) S[n] = v; return true; }});
  function dirty() {   // null = nothing changed, true = the whole layer, else a list of device boxes [x0, y0, x1, y1] (merged when they touch)
    if (force || full || !Fl || Fl.sig.length !== F.sig.length) return true;
    const A = F.sig, Bs = Fl.sig, b = F.box, c = Fl.box, R = [];
    const add = (x0, y0, x1, y1) => { x0 = Math.max(0, Math.floor(x0) - 1); y0 = Math.max(0, Math.floor(y0) - 1); x1 = Math.min(cv.width, Math.ceil(x1) + 1); y1 = Math.min(cv.height, Math.ceil(y1) + 1);
      if (x1 <= x0 || y1 <= y0) return; let q = [x0, y0, x1, y1];
      for (let k = 0; k < R.length; k++) { const r = R[k]; if (q[0] <= r[2] + 8 && r[0] <= q[2] + 8 && q[1] <= r[3] + 8 && r[1] <= q[3] + 8) {
        q = [Math.min(q[0], r[0]), Math.min(q[1], r[1]), Math.max(q[2], r[2]), Math.max(q[3], r[3])]; R.splice(k, 1); k = -1; } }
      R.push(q); };
    for (let i = 0; i < A.length; i++) if (A[i] !== Bs[i]) { const k = i * 4; add(b[k], b[k + 1], b[k + 2], b[k + 3]); add(c[k], c[k + 1], c[k + 2], c[k + 3]); }
    if (!R.length) return null; let a = 0; R.forEach(r => { a += (r[2] - r[0]) * (r[3] - r[1]); });
    return R.length > 12 || a > cv.width * cv.height * 0.5 ? true : R; }
  function paint(r) { if (r !== true) { r.forEach(q => pass(q)); return; } pass(null); }   // one pass per dirty box: a single-rect clip stays cheap
  function pass(q) { for (let i = 0; i < SK.length; i++) { const k = SK[i]; if (rx[k] !== S0[k]) rx[k] = S0[k]; }   // back to the frame's starting state
    rx.save(); rx.setTransform(1, 0, 0, 1, 0, 0); rx.globalAlpha = 1; rx.globalCompositeOperation = 'source-over';
    if (!q) rx.clearRect(0, 0, cv.width, cv.height); else { rx.beginPath(); rx.rect(q[0], q[1], q[2] - q[0], q[3] - q[1]); rx.clip(); rx.clearRect(q[0], q[1], q[2] - q[0], q[3] - q[1]); }
    rx.setTransform(kx, 0, 0, ky, 0, 0); let di = 0; const bx = F.box;
    for (let i = 0; i < ops.length;) { const n = ops[i];
      if (n === '=') { const v = ops[i + 2]; rx[ops[i + 1]] = v instanceof Grad ? greal(v) : v; i += 3; continue; }
      const m = ops[i + 1];
      if (DRAW[n] && q) { const k = di++ * 4; if (!(bx[k] < q[2] && bx[k + 2] > q[0] && bx[k + 1] < q[3] && bx[k + 3] > q[1])) { i += 2 + m; continue; } }   // outside the box: skipped
      rx[n].apply(rx, ops.slice(i + 2, i + 2 + m)); i += 2 + m; }
    rx.restore(); }
  const FONT = 'ui-rounded, "SF Pro Rounded", "Nunito", "Varela Round", "Arial Rounded MT Bold", system-ui, sans-serif';
  const PH = ['#e8a05a', '#6fb7e0', '#8acb6a', '#e88aa8', '#b49ae0', '#e8c25a'];   // placeholder colours, picked by name
  let kx = 1, ky = 1;
  const base = () => { rx.setTransform(kx, 0, 0, ky, 0, 0); rx.globalAlpha = 1; rx.globalCompositeOperation = 'source-over'; };
  const lw = l => Array.isArray(l) ? l : [l, 0.6];
  const icK = st => st == null || typeof st !== 'object' ? String(st) : st.f != null ? null : JSON.stringify(st);
  const dens = () => Math.max(1, Math.ceil(Math.hypot(M.a, M.b) * 2) / 2);
  const U2 = B.ui2 = {ctx: x, canvas: cv, icons: (B.ui2 && B.ui2.icons) || {}, font: FONT,
    k: () => kx,
    fit() { const r = c0.getBoundingClientRect(), d = B.dpr();
      Object.assign(cv.style, {left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px'});
      cv.width = Math.max(1, Math.round(r.width * d)); cv.height = Math.max(1, Math.round(r.height * d)); kx = cv.width / B.W; ky = cv.height / B.H; base(); force = true; },
    begin() { ops = spare; ops.length = 0; base(); M = mat(kx, 0, 0, ky, 0, 0); ps = ms(); pb = [1e9, 1e9, -1e9, -1e9]; clipS = ''; cst.length = 0; cb = null; full = false;
      for (let i = 0; i < SK.length; i++) S0[SK[i]] = rx[SK[i]]; S = Object.assign({}, S0);
      F = Fs || {sig: [], box: []}; F.sig.length = 0; F.box.length = 0; },
    end() { const r = U2.lastDirty = dirty(); if (r) { paint(r); U2.paints = (U2.paints || 0) + 1; if (r !== true) U2.parts = (U2.parts || 0) + 1; }
      force = false; spare = last || []; last = ops; ops = spare; Fs = Fl; Fl = F; F = null; base(); },
    _last: () => last,   // the last frame's recorded ops (debug and tools)
    // round(x, y, w, h, r, fill, line): line = colour or [colour, width] (default 0.6 logical px); null skips
    round(X, Y, W, H, r, fill, line) { x.beginPath(); if (x.roundRect) x.roundRect(X, Y, W, H, r || 0); else x.rect(X, Y, W, H);
      if (fill) { x.fillStyle = fill; x.fill(); } if (line) { const l = lw(line); x.strokeStyle = l[0]; x.lineWidth = l[1]; x.stroke(); } },
    circle(X, Y, r, fill, line) { x.beginPath(); x.arc(X, Y, Math.max(0, r), 0, Math.PI * 2);
      if (fill) { x.fillStyle = fill; x.fill(); } if (line) { const l = lw(line); x.strokeStyle = l[0]; x.lineWidth = l[1]; x.stroke(); } },
    // text(str, x, y, {size 7, color, align 'center' | 'left' | 'right', weight 800, out (outline colour), a}) y = the middle; -> width
    text(s, X, Y, o) { o = o || {}; s = String(s); const sz = o.size || 7;
      x.font = (o.weight || 800) + ' ' + sz + 'px ' + FONT; x.textAlign = o.align || 'center'; x.textBaseline = 'middle';
      const a0 = x.globalAlpha; if (o.a != null) x.globalAlpha = a0 * o.a;
      if (o.out) { x.lineJoin = 'round'; x.strokeStyle = o.out; x.lineWidth = sz * 0.28; x.strokeText(s, X, Y + sz * 0.06); }
      x.fillStyle = o.color || '#3b2a20'; x.fillText(s, X, Y + sz * 0.06); const w = x.measureText(s).width; x.globalAlpha = a0; return w; },
    textW(s, o) { o = o || {}; x.font = (o.weight || 800) + ' ' + (o.size || 7) + 'px ' + FONT; return x.measureText(String(s)).width; },
    // icon(name, x, y, size, state): state is the screen's ('on', 'off', ...), passed to the icon
    icon(n, X, Y, sz, st) { n = String(n || ''); sz = sz || 10; x.save(); x.translate(X, Y); const g = U2.icons[n];
      let ok = false; if (typeof g === 'function') { try { const k = icK(st);   // a still icon is a cached sprite (frame rate); a live share (st.f) draws each time
        const t = M, al = !t.b && !t.c && t.a > 0 && t.d > 0, dq = al ? Math.round(t.a * 16) / 16 : 0;   // unrotated: drawn at its own scale (1/16 steps), a 1:1 blit
        const c = k != null && B.cache && B.cache('ic:' + n + '|' + sz + '|' + k + (al ? '|a' : ''), sz * 1.5, sz * 1.5, q => { q.translate(sz * 0.75, sz * 0.75); g(q, sz, st); }, al ? dq : dens());
        if (!c) g(x, sz, st); else if (al) { x.save(); x.setTransform(1, 0, 0, 1, Math.round(t.e - c.width / 2), Math.round(t.f - c.height / 2)); x.drawImage(c, 0, 0); x.restore(); }
        else x.drawImage(c, -sz * 0.75, -sz * 0.75, sz * 1.5, sz * 1.5); ok = true; } catch (e) {} }
      if (!ok) { let h = 0; for (const c of n) h = (h * 31 + c.charCodeAt(0)) >>> 0; if (st === 'off') x.globalAlpha *= 0.6;
        U2.circle(0, 0, sz / 2, PH[h % PH.length], ['#5c3a28', sz * 0.07]); U2.text((n[0] || '?').toUpperCase(), 0, 0, {size: sz * 0.55, color: '#fff3d6'}); }
      x.restore(); },
    // shade(colour, a): tints only what is already drawn here (source-atop), for veils and fades over the hi-res parts
    shade(col, a) { if (!(a > 0)) return; x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = Math.min(1, a);
      x.fillStyle = col; x.fillRect(0, 0, cv.width, cv.height); x.restore(); }
  };
})(window.BB);

// Baa-ck to Bed: night.js, the night clock (spec 1.3-1.6, 2). Theo: wall clock and stages only for now;
// Programmer A fills in the curve, sheep, taps, numbers, drift and ending inside tick/tap without changing the interface.
(function (B) {
  const T = B.TUNE, N = B.night = {};
  let st = 'pick', t0 = 0, len = 0, cfg = null;
  function go(to) { if (to === st) return; const from = st; st = to; B.emit('stage', {from, to}); }
  N.stage = () => st;
  N.go = go;
  N.len = () => len;
  N.start = o => { cfg = o; t0 = o.now || Date.now(); len = o.ms || o.mins * 60000; go('run'); };
  N.endMs = () => Math.min(T.endMs, len / 2);   // short test nights squeeze the ending
  N.tick = now => {
    now = now || Date.now();
    const el = now - t0, p = Math.max(0, Math.min(1, el / len));
    if (st === 'run' || st === 'end') {
      if (el >= len) { go('black'); const s = B.save.get(); B.save.set({nights: s.nights + 1}); B.emit('black', {night: true}); }
      else if (el >= len - N.endMs()) go('end');
    }
    const left = len - el, fe = Math.min(T.fadeAt, N.endMs() / 4);
    return {p, dim: B.dim(p), stage: st, sheep: null, nums: [], ripples: [], stars: [], line: {text: '', a: 0},
      fade: st === 'black' ? 1 : left < fe ? Math.pow(1 - left / fe, 2) : 0};
  };
  N.tap = (x, y, now) => { if (st === 'run' || st === 'end') B.emit('tap', {x, y, counted: false}); };
})(window.BB);

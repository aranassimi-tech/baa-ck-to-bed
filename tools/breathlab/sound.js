// Breathing lab (docs/breath-v3.md 0): sound.js (Sol). Standalone Web Audio, no files, no game code.
//   LAB.sound.start()                      call from a tap (iOS); safe to call again
//   LAB.sound.phase(kind, seconds, level)  'in' | 'hold' | 'out' | 'rest'; eases the previous phase away, so end any time
//   LAB.sound.bell(level)                  top of the breath        LAB.sound.tok(level)  bottom of the breath
//   LAB.sound.stop()                       fade everything and close
// level 0..1 (default 1). In: air and tone rise. Out: they fall in a longer, softer sigh. Hold: warm hum, no air. Rest: bed only.
window.LAB = window.LAB || {};
(function (L) {
  let ac = null, out = null, noise = null, voices = [];
  const ss = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  const unit = v => v == null ? 1 : Math.max(0, Math.min(1, +v || 0));
  const gain = (v, to) => { const g = ac.createGain(); g.gain.value = v; g.connect(to); return g; };
  function filter(type, hz, q, to) {
    const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = hz; f.Q.value = q; f.connect(to); return f;
  }
  // a smooth curve as short linear steps (works everywhere, iOS included)
  function draw(param, fn, t, secs) {
    const n = Math.max(12, Math.ceil(secs * 10));
    param.setValueAtTime(fn(0), t);
    for (let i = 1; i <= n; i++) param.linearRampToValueAtTime(fn(i / n), t + secs * i / n);
  }
  function hiss() {
    const s = ac.createBufferSource(); s.buffer = noise; s.loop = true; return s;
  }
  // a voice = source -> (filter) -> shape gain -> cut gain. Only release() touches cut, so stopping early never clicks.
  function voice(src, chain, shape, secs, t) {
    const cut = gain(1, out), g = gain(0, cut);
    src.connect(chain ? chain.first : g); if (chain) chain.last.connect(g);
    draw(g.gain, shape, t, secs);
    src.onended = () => cut.disconnect();
    src.start(t); src.stop(t + secs + 0.05);
    voices.push({src, cut, done: t + secs});
  }
  function release(secs) {
    const t = ac.currentTime;
    for (const v of voices) {
      if (v.done <= t) continue;
      v.cut.gain.setValueAtTime(1, t); v.cut.gain.linearRampToValueAtTime(0, t + secs);
      v.src.stop(t + secs + 0.02);
    }
    voices = [];
  }
  // breath: noise shaped like a soft mouth (a wide band that moves, with the edge taken off)
  function air(hz, shape, amp, secs, t, purr) {
    const soft = ac.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = 1500; soft.Q.value = 0.5;
    const band = filter('bandpass', hz(0), 1.1, soft);
    draw(band.frequency, hz, t, secs);
    let last = soft;
    if (purr) { // a sleepy sheep's little flutter on the way out
      last = ac.createGain(); last.gain.value = 0.9; soft.connect(last);
      const lfo = ac.createOscillator(), depth = gain(0.1, last.gain);
      lfo.frequency.value = 17; lfo.connect(depth); lfo.start(t); lfo.stop(t + secs + 0.05);
    }
    voice(hiss(), {first: band, last}, u => amp * shape(u), secs, t);
  }
  function tone(hz, shape, amp, secs, t) {
    const o = ac.createOscillator(); o.type = 'sine'; draw(o.frequency, hz, t, secs);
    voice(o, null, u => amp * shape(u), secs, t);
  }
  const glide = (a, b) => u => a * Math.pow(b / a, ss(u));
  function breathIn(secs, k, t) { // grows to 82%, then eases off so the bell is heard coming
    const shape = u => Math.min(1, u * secs / 0.25) * (u < 0.82 ? 0.15 + 0.85 * ss(u / 0.82) : 1 - 0.8 * ss((u - 0.82) / 0.18))
      * Math.min(1, (1 - u) * secs / 0.12);
    air(glide(420, 1150), shape, 0.55 * k, secs, t);
    tone(glide(220, 330), shape, 0.04 * k, secs, t);
    tone(glide(440, 660), shape, 0.008 * k, secs, t);
  }
  function breathOut(secs, k, t) { // a quick soft start, then one long falling sigh to nothing
    const top = Math.min(0.12, 0.5 / secs);
    const shape = u => u < top ? ss(u / top) : Math.pow(1 - ss((u - top) / (1 - top)), 0.8);
    air(glide(850, 260), shape, 0.46 * k, secs, t, true);
    tone(glide(330, 185), shape, 0.032 * k, secs, t);
  }
  function hum(secs, k, t) {
    const shape = u => ss(u * secs / 0.6) * ss((1 - u) * secs / 0.5);
    tone(() => 220, shape, 0.05 * k, secs, t);
    tone(() => 277.18, shape, 0.028 * k, secs, t);
  }
  // one struck note for the two marks
  function mark(hz, end, secs, peak, attack) {
    const t = ac.currentTime + 0.01, o = ac.createOscillator(), g = gain(0, out);
    o.frequency.setValueAtTime(hz, t); o.frequency.exponentialRampToValueAtTime(end, t + secs);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0005, t + secs); g.gain.linearRampToValueAtTime(0, t + secs + 0.02);
    o.connect(g); o.onended = () => g.disconnect(); o.start(t); o.stop(t + secs + 0.03);
  }
  function bed() { // the night, barely there: dark wind and two low notes
    const wind = hiss(); wind.connect(filter('lowpass', 320, 0.5, gain(0.045, out))); wind.start();
    [[146.83, 0.008], [220.3, 0.005]].forEach(([hz, a]) => {
      const o = ac.createOscillator(); o.frequency.value = hz; o.connect(gain(a, out)); o.start();
    });
  }

  L.sound = {
    start() {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try {
        if (!ac) {
          ac = new AC();
          out = gain(0, ac.destination);
          noise = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate);
          const d = noise.getChannelData(0);
          for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
          bed();
          out.gain.setValueAtTime(0, ac.currentTime); out.gain.linearRampToValueAtTime(1, ac.currentTime + 1);
        }
        const p = ac.resume(); p && p.catch(() => {});
      } catch (e) { L.sound.stop(); }
    },
    phase(kind, seconds, level) {
      if (!ac) return;
      if (ac.state !== 'running') { const p = ac.resume(); p && p.catch(() => {}); }
      release(0.2);
      const secs = Math.max(0.3, Math.min(30, +seconds || 4)), k = unit(level), t = ac.currentTime + 0.02;
      if (!k) return;
      if (kind === 'in') breathIn(secs, k, t);
      else if (kind === 'out') breathOut(secs, k, t);
      else if (kind === 'hold') hum(secs, k, t);
    },
    bell(level) {
      if (!ac) return;
      const k = unit(level);
      mark(330, 330, 1.2, 0.11 * k, 0.02); mark(660, 660, 0.7, 0.022 * k, 0.02);
    },
    tok(level) {
      if (!ac) return;
      const k = unit(level);
      mark(247, 170, 0.18, 0.2 * k, 0.008); mark(520, 360, 0.07, 0.05 * k, 0.006);
    },
    stop() {
      if (!ac) return;
      const c = ac, g = out.gain, t = c.currentTime, close = () => { if (c.state !== 'closed') { const p = c.close(); p && p.catch(() => {}); } };
      ac = null; voices = []; noise = null;
      if (c.state !== 'running') return close();
      g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + 0.3);
      setTimeout(close, 400);
    }
  };
})(window.LAB);

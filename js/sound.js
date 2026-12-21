// Baa-ck to Bed: sound.js (Sol, Sound Designer). Night ambience in Web Audio, no files.
// Pad (triangle A2, E3, A3, slow swell) + wind (low-passed noise) + faint crickets (3.9 kHz sine pulses).
// BB.sound: start() (call from a tap), setLevel(0..1), stop(), pause() (hidden page: fade, then suspend), resume(),
//   mute(on?) -> muted (saved as save.mute), state() -> 'off' | AudioContext state.
window.BB = window.BB || {};
(function (B) {
  const VOL = 0.4, FADE_IN = 6, FADE_OUT = 0.3;
  let ac = null, master = null, sources = [], level = 1, born = 0, hush = 0;
  const muted = () => !!B.save.get().mute;
  const target = () => muted() ? 0 : VOL * level * level; // squared: the dim 1 -> 0.55 is clearly heard

  function ramp(secs) {
    const g = master.gain, t = ac.currentTime;
    if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(t);
    else { const v = g.value; g.cancelScheduledValues(t); g.setValueAtTime(v, t); }
    g.linearRampToValueAtTime(target(), t + secs);
  }
  const gain = (v, to) => { const g = ac.createGain(); g.gain.value = v; g.connect(to); return g; };
  const lowpass = (hz, to) => { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = hz; f.connect(to); return f; };
  function osc(type, hz, to) {
    const o = ac.createOscillator(); o.type = type; o.frequency.value = hz; o.connect(to); o.start(); sources.push(o); return o;
  }
  function loop(secs, rate, fill, to) {
    const buf = ac.createBuffer(1, secs * rate, rate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = fill(i / rate);
    const s = ac.createBufferSource(); s.buffer = buf; s.loop = true; s.connect(to); s.start(); sources.push(s);
  }
  // two soft three-pulse chirps in a 5 s loop, the second quieter
  function cricket(t) {
    for (const [at, a] of [[0.6, 1], [3.1, 0.6]]) {
      const x = (t - at) / 0.07;
      if (x >= 0 && x < 3) return a * Math.pow(Math.sin(Math.PI * (x % 1)), 2) * Math.sin(2 * Math.PI * 3900 * t);
    }
    return 0;
  }
  function build() {
    master = gain(0, ac.destination);
    const pad = gain(0.11, master), soft = lowpass(600, pad);
    osc('triangle', 110, soft); osc('triangle', 164.81, soft); osc('triangle', 220.4, gain(0.6, soft));
    osc('sine', 0.05, gain(0.035, pad.gain));               // 20 s swell
    const wind = gain(0.05, master);
    loop(4, 8000, () => Math.random() * 2 - 1, lowpass(350, wind));
    osc('sine', 0.07, gain(0.02, wind.gain));               // 14 s breath
    loop(5, 12000, cricket, gain(0.012, master));
  }

  B.sound = {
    start() {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      level = 1;
      try {
        if (!ac) { ac = new AC(); build(); born = ac.currentTime; }
        const p = ac.resume(); p && p.catch(() => {});
        ramp(FADE_IN);
      } catch (e) { B.sound.stop(); }
    },
    setLevel(x) { // called every frame: only reschedules on a real change
      x = Math.max(0, Math.min(1, +x || 0));
      if (Math.abs(x - level) < 0.01 && !(x === 0 && level !== 0)) return;
      level = x;
      if (ac) ramp(Math.max(0.5, born + FADE_IN - ac.currentTime));
    },
    stop() {
      clearTimeout(hush); if (!ac) return;
      const c = ac, src = sources, close = () => { if (c.state !== 'closed') c.close().catch(() => {}); };
      ac = null; sources = [];
      if (c.state !== 'running' || !master) return close();
      const g = master.gain, t = c.currentTime, v = g.value;
      g.cancelScheduledValues(t); g.setValueAtTime(v, t); g.linearRampToValueAtTime(0, t + FADE_OUT);
      if (src.length) src[0].onended = close; else close();
      src.forEach(s => s.stop(t + FADE_OUT));
    },
    pause() {        // page hidden: fade to silence, then suspend the context (no sound, no CPU)
      if (!ac || !master) return; const c = ac, g = master.gain, t = c.currentTime;
      g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + FADE_OUT);
      clearTimeout(hush); hush = setTimeout(() => { if (c.state === 'running') c.suspend().catch(() => {}); }, FADE_OUT * 1000 + 50);
    },
    resume() {
      if (!ac) return; clearTimeout(hush);
      const p = ac.resume(); p && p.catch(() => {}); born = ac.currentTime - FADE_IN + 1; ramp(1);
    },
    state: () => ac ? ac.state : 'off',
    mute(on) {
      if (on === undefined) return muted();
      B.save.set({mute: !!on});
      if (ac) { const p = ac.resume(); p && p.catch(() => {}); ramp(0.5); }
      return muted();
    }
  };
})(window.BB);

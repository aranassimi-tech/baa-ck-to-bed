// Baa-ck to Bed: sound.js (Sol, Sound Designer). Night ambience in Web Audio, no files.
// Pad (triangle A2, E3, A3, slow swell) + wind (low-passed noise) + faint crickets (3.9 kHz sine pulses).
// Dusk (8.1.8): a low distant bird coos every 20-40 s; it crossfades into the crickets from p 0.15 to 0.35.
// One-shots: hop(i), a muffled wooden tok as a sheep passes the fence, softer at night;
// catch(gold), a soft low note (two for gold) when something is caught.
// Farm (10, 11): farm(true/false) from a tap. Breeze and a rare bleat; far birds by day, crickets by night ('phase').
//   One-shots follow core events: wool (tap: poff, higher with the combo; collect, basket: sack burst), crit (sparkle),
//   buy, milestone, level, quest, ach, prize/unlock (jingles, queued so they never pile up), golden (trot or
//   shooting-star twinkle, catch chime), small (firefly chirp, butterfly flutter).
// Breathe with Puff (sleep-v2 6), made to be followed with eyes closed:
//   puff(phase, ms, level = 1, {I, at, mark, inMs}); ms = the whole phase; at = ms already gone (starts there, no catch-up);
//   I = guide intensity (volume x (0.4 + 0.6 I)); level = extra factor (default 0.4 for rest/drift).
//   in: air swell + tone rising a fourth. hold: steady hum, down to 60% in its last second. out: a long falling sigh.
//   o.mark (Build 23): 'tok' a soft wooden tok as an in starts, 'bell' a low bell as an out starts. rest/drift: a faint in (inMs) and out.
//   Any other phase just fades the guide away. buzz(ms or [on, off, on]) is Android only.
// BB.sound: start() (call from a tap), setLevel(0..1), stop(), pause() (hidden page: fade, then suspend), resume(),
//   setDusk(p 0..1 = share of the timer; night until called), hop(i), catch(gold),
//   setVol(0 soft | 1 normal | 2 loud; follows save.comfort.vol),
//   mute(on?) -> muted (saved as save.mute), state() -> 'off' | AudioContext state.
window.BB = window.BB || {};
(function (B) {
  const VOL = 0.45, VOLS = [0.6, 1, 1.35], FADE_IN = 6, FADE_OUT = 0.3, CRICKETS = 0.012;
  let ac = null, master = null, sources = [], vol = 1, level = 1, born = 0, hush = 0;
  let farmOn = false, popped = 0, night = false, busy = 0, bought = 0, puff = null;
  let air = null, voice = null, waking = false; // Puff's noise buffer and the swell now playing
  let bed = null; // the night ambience, ducked under the guide
  let dusk = 0, birds = null, crickets = null, call = 0; // dusk: 1 = birds only, 0 = night (crickets only)
  const muted = () => !!B.save.get().mute;
  const target = () => muted() ? 0 : VOL * VOLS[vol] * level * level; // squared: the dim 1 -> 0.55 is clearly heard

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
  // one soft sine note: slow attack, long tail, gliding from hz to end; frees itself
  function note(at, hz, end, secs, peak, to) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.setValueAtTime(hz, at); o.frequency.exponentialRampToValueAtTime(end, at + secs);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(peak, at + Math.min(0.06, secs / 3));
    g.gain.exponentialRampToValueAtTime(0.0005, at + secs); g.gain.linearRampToValueAtTime(0, at + secs + 0.02);
    o.connect(g); g.connect(to); o.onended = () => g.disconnect(); o.start(at); o.stop(at + secs + 0.03);
  }
  const live = () => !!ac && ac.state === 'running' && !muted();
  // distant wood-pigeon-like coo, three notes under 700 Hz
  function bird(wait) {
    call = setTimeout(() => {
      if (dusk > 0 && live()) {
        const t = ac.currentTime + 0.05;
        note(t, 560, 520, 0.35, 0.018, birds); note(t + 0.45, 640, 540, 0.6, 0.024, birds); note(t + 1.2, 520, 470, 0.5, 0.014, birds);
      }
      bird(20 + Math.random() * 20);
    }, wait * 1000);
  }
  // far-off birds: two or three short high-ish chirps (under 1.9 kHz), very quiet
  function farBird() {
    const t = ac.currentTime + 0.05, base = 1300 + Math.random() * 350;
    for (let i = 0, n = 2 + (Math.random() < 0.5); i < n; i++) note(t + i * 0.22, base, base * (i % 2 ? 0.86 : 1.1), 0.12, 0.022, master);
  }
  // one distant sheep: a triangle hum with a slow wobble behind a low-pass
  function bleat() {
    const t = ac.currentTime + 0.05, soft = lowpass(800, master), o = ac.createOscillator(), w = ac.createOscillator(), d = ac.createGain(), g = ac.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(290, t); o.frequency.linearRampToValueAtTime(250, t + 0.8);
    w.frequency.value = 9; d.gain.value = 12; w.connect(d); d.connect(o.frequency);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.07, t + 0.15); g.gain.linearRampToValueAtTime(0.05, t + 0.55);
    g.gain.linearRampToValueAtTime(0, t + 0.85); o.connect(g); g.connect(soft);
    o.onended = () => soft.disconnect(); o.start(t); w.start(t); o.stop(t + 0.9); w.stop(t + 0.9);
  }
  function day(wait, toBleat) {
    call = setTimeout(() => {
      const next = 6 + Math.random() * 8;
      if (live()) { if (toBleat <= 0) bleat(); else if (!night) farBird(); }
      day(next, toBleat <= 0 ? 35 + Math.random() * 35 : toBleat - next);
    }, wait * 1000);
  }
  function buildFarm() {
    master = gain(0, ac.destination);
    const wind = gain(0.06, master);
    loop(4, 8000, () => Math.random() * 2 - 1, lowpass(500, wind));
    osc('sine', 0.09, gain(0.025, wind.gain));               // 11 s breeze
    night = !!(B.farm && B.farm.dayPhase && B.farm.dayPhase(Date.now()).part === 'night');
    crickets = gain(night ? CRICKETS : 0, master);
    loop(5, 12000, cricket, crickets);
    puff = ac.createBuffer(1, 2400, 8000);                   // 0.3 s of decaying noise, reused by the sack burst
    const d = puff.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.min(1, i / 80) * Math.pow(1 - i / d.length, 2);
    busy = bought = 0;
    day(2, 12);
  }
  function open(make, fade) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    level = 1;
    B.sound.setVol((B.save.get().comfort || {}).vol);
    try {
      if (!ac) { ac = new AC(); voice = []; make(); born = ac.currentTime; }
      const p = ac.resume(); p && p.catch(() => {});
      ramp(fade);
    } catch (e) { B.sound.stop(); }
  }
  // farm one-shots: [delay, from Hz, to Hz, secs, peak]; silent off the farm
  const on = () => farmOn && live() && !!master;
  function play(notes, after) {
    if (!on()) return;
    const t = ac.currentTime + 0.01 + (after || 0);
    for (const [at, hz, end, secs, peak] of notes) note(t + at, hz, end, secs, peak, master);
  }
  // big moments often land together: one after another, and dropped if 2 s are already waiting
  function jingle(notes, len) {
    if (!on()) return;
    const wait = Math.max(0, busy - ac.currentTime);
    if (wait > 2) return;
    busy = ac.currentTime + wait + len;
    play(notes, wait);
  }
  const run = (hzs, gap, secs, peak) => hzs.map((hz, i) => [i * gap, hz, hz, secs, peak]);
  const pop = at => [at, 300, 470, 0.09, 0.11];
  function burst() { // sack or basket: a soft whump of wool, then three tufts
    if (!on()) return;
    const s = ac.createBufferSource(), soft = lowpass(900, gain(0.2, master));
    s.buffer = puff; s.connect(soft); s.onended = () => soft.disconnect(); s.start();
    play([[0, 180, 90, 0.25, 0.1], pop(0.14), pop(0.24), pop(0.34)]);
  }
  function wool(e) {
    if (e.src === 'collect' || e.src === 'basket') return burst();
    if (e.src !== 'tap' || !ac || ac.currentTime - popped < 0.08) return; // other sources have their own sound
    popped = ac.currentTime;
    const c = B.farm && B.farm.combo ? Math.min(50, B.farm.combo().n || 0) : 0;
    const hz = 260 * (1 + c / 50) * (0.97 + Math.random() * 0.06);
    play([[0, hz, hz * 1.5, 0.09, 0.12]]);
  }
  const crit = () => play(run([1046.5, 1318.5, 1568, 2093], 0.05, 0.25, 0.045), 0.03);
  function buyChime() {
    if (!ac || ac.currentTime - bought < 0.1) return;
    bought = ac.currentTime;
    play([[0, 392, 392, 0.3, 0.09], [0.1, 523.25, 523.25, 0.45, 0.08]]);
  }
  const unlockChime = () => jingle(run([261.63, 392, 440, 523.25], 0.18, 0.7, 0.075), 1.1);
  const milestone = () => jingle([[0, 196, 392, 0.2, 0.09], ...run([392, 493.88, 587.33], 0.09, 0.5, 0.065).map(n => (n[0] += 0.18, n))], 0.8);
  const levelUp = () => jingle([...run([329.63, 440, 554.37, 659.25], 0.13, 0.35, 0.075), [0.56, 880, 880, 0.9, 0.065]], 1.4);
  const quest = () => jingle(run([587.33, 783.99], 0.14, 0.4, 0.075), 0.6);
  const badge = () => jingle(run([698.46, 1046.5, 880], 0.1, 0.35, 0.055), 0.6);
  const twinkle = () => play(run([1760, 1397, 1568, 1175], 0.16, 0.5, 0.035));
  function golden(e) { // 'show' | 'catch' | 'gone'
    const star = e.ev && e.ev.kind === 'star';
    if (e.kind === 'show') star ? twinkle() : play([0, 0.14, 0.42, 0.56, 0.84, 0.98].map((at, i) => [at, i % 2 ? 330 : 390, 190, 0.07, 0.09]));
    else if (e.kind === 'catch') { if (star) twinkle(); jingle(run([523.25, 659.25, 783.99, 1046.5], 0.08, 0.5, 0.07), 0.8); }
  }
  function small(e) {
    if (e.kind === 'firefly') play([[0, 1500, 1800, 0.08, 0.05], [0.11, 1650, 1950, 0.09, 0.04]]);
    else play(run([660, 780, 720], 0.06, 0.08, 0.05));
  }
  function phase(e) { // the farm follows the real clock
    night = e.part === 'night';
    if (farmOn && ac && crickets) crickets.gain.setTargetAtTime(night ? CRICKETS : 0, ac.currentTime, 2);
  }
  // Puff's guide. An envelope is [[s into the phase, value]...]; `at` seconds are already gone when it starts.
  function valAt(pts, x) {
    for (let i = 1; i < pts.length; i++) if (x < pts[i][0]) {
      const [a, u] = pts[i - 1], [b, v] = pts[i];
      return x <= a ? u : u + (v - u) * (x - a) / (b - a);
    }
    return pts[pts.length - 1][1];
  }
  function trace(param, pts, at, t, lead) { // lead > 0: ease up from 0 (volume joining late, never a click)
    const from = at + lead;
    param.setValueAtTime(lead ? 0 : valAt(pts, at), t);
    if (lead) param.linearRampToValueAtTime(valAt(pts, from), t + lead);
    for (const [x, v] of pts) if (x > from) param.linearRampToValueAtTime(v, t + x - at);
  }
  // one voice: noise through a low-pass (hz = its sweep) or a sine (hz = its pitch), with envelope env
  function swell(isTone, hz, env, at) {
    const end = env[env.length - 1][0];
    if (at >= end - 0.3) return;
    const t = ac.currentTime + 0.02, g = gain(0, master);
    let src, f = null;
    if (isTone) { src = ac.createOscillator(); src.connect(g); trace(src.frequency, hz, at, t, 0); }
    else {
      if (!air) {
        air = ac.createBuffer(1, 32000, 8000);
        const d = air.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      src = ac.createBufferSource(); src.buffer = air; src.loop = true;
      f = lowpass(hz[0][1], g); src.connect(f); trace(f.frequency, hz, at, t, 0);
    }
    trace(g.gain, env, at, t, at > 0 ? 0.3 : 0);
    src.onended = () => { g.disconnect(); f && f.disconnect(); };
    src.start(t); src.stop(t + end - at + 0.05);
    voice.push({src, g, done: t + end - at});
  }
  function hush1(secs) { // a new phase: ease whatever is still sounding away
    const t = ac.currentTime;
    for (const v of voice || []) {
      if (v.done <= t) continue;
      const g = v.g.gain;
      if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(t);
      else { const x = g.value; g.cancelScheduledValues(t); g.setValueAtTime(x, t); }
      g.linearRampToValueAtTime(0, t + secs); v.src.stop(t + secs + 0.05);
    }
    voice = [];
  }
  // make room for the guide: the night dips while a phase sounds and drifts back afterwards
  function duck(secs) {
    if (!bed) return;
    const g = bed.gain, t = ac.currentTime;
    if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(t);
    else { const v = g.value; g.cancelScheduledValues(t); g.setValueAtTime(v, t); }
    if (secs > 0) { g.setTargetAtTime(0.5, t, 0.8); g.setTargetAtTime(1, t + secs + 1.5, 2); }
    else g.setTargetAtTime(1, t, 2);
  }
  const still = (hz, T) => [[0, hz], [T, hz]];
  // `off` shifts a part later in the phase (the out half of a rest breath)
  const later = (pts, off) => pts.map(([x, v]) => [x + off, v]);
  function breathIn(T, k, at) {
    swell(false, [[0, 400], [T, 900]], [[0, 0], [0.4, 0.035 * k], [T, 0.19 * k], [T + 0.6, 0]], at);
    [[1, 0.048], [2, 0.02]].forEach(([oct, a]) => // E3 to A3, and an octave up so a phone speaker carries it
      swell(true, [[0, 165 * oct], [T, 220 * oct]], [[0, 0], [0.8, a * k], [T - 0.2, a * k], [T + 0.5, 0]], at));
  }
  function breathOut(T, k, at, off) {
    swell(false, later([[0, 900], [T, 300]], off), later([[0, 0], [0.8, 0.2 * k], [T * 0.4, 0.125 * k], [T * 0.7, 0.054 * k], [T, 0]], off), at);
  }
  function hum(T, k, at) { // E3, A3 and a faint E4
    [[164.81, 0.052], [220, 0.037], [329.63, 0.017]].forEach(([hz, a]) =>
      swell(true, still(hz, T), [[0, 0], [1, a * k], [T - 1, a * k], [T, 0.6 * a * k], [T + 0.5, 0]], at));
  }
  function build() {
    master = gain(0, ac.destination);
    bed = gain(1, master);
    const pad = gain(0.08, bed), soft = lowpass(600, pad);
    osc('triangle', 110, soft); osc('triangle', 164.81, soft); osc('triangle', 220.4, gain(0.6, soft));
    osc('sine', 0.05, gain(0.025, pad.gain));               // 20 s swell
    const wind = gain(0.05, bed);
    loop(4, 8000, () => Math.random() * 2 - 1, lowpass(350, wind));
    osc('sine', 0.07, gain(0.02, wind.gain));               // 14 s breath
    crickets = gain(CRICKETS * (1 - dusk), bed);
    loop(5, 12000, cricket, crickets);
    birds = gain(dusk, bed);
    bird(5);
  }

  B.sound = {
    start() {
      if (farmOn) B.sound.stop();
      open(build, FADE_IN);
    },
    farm(on) { // entering (call from the tap) and leaving the farm screen
      if (!on) { if (farmOn) B.sound.stop(); return; }
      if (!farmOn) B.sound.stop();
      farmOn = true; popped = -1; open(buildFarm, 1.5);
    },
    setLevel(x) { // called every frame: only reschedules on a real change
      x = Math.max(0, Math.min(1, +x || 0));
      if (Math.abs(x - level) < 0.01 && !(x === 0 && level !== 0)) return;
      level = x;
      if (ac) ramp(Math.max(0.5, born + FADE_IN - ac.currentTime));
    },
    setVol(v) { // anything but 0, 1 or 2 means normal
      v = VOLS[v] ? Number(v) : 1;
      if (v === vol) return;
      vol = v;
      if (ac && master) ramp(Math.max(0.5, born + FADE_IN - ac.currentTime));
    },
    setDusk(p) { // may be called every frame, or before start()
      const x = Math.max(0, Math.min(1, ((+p || 0) - 0.15) / 0.2)), m = 1 - x * x * (3 - 2 * x);
      if (Math.abs(m - dusk) < 0.01 && !(m !== dusk && (m === 0 || m === 1))) return;
      dusk = m;
      if (!ac || !birds) return;
      birds.gain.setTargetAtTime(m, ac.currentTime, 1);
      crickets.gain.setTargetAtTime(CRICKETS * (1 - m), ac.currentTime, 1);
    },
    puff(phase, ms, lvl, o) {
      if (!ac || !master || farmOn || muted() || (ac.state !== 'running' && !waking)) return;
      o = o || {};
      hush1(0.6);
      if (!/^(in|hold|out|rest|drift)$/.test(phase)) return duck(0);
      const rest = phase === 'rest' || phase === 'drift';
      const T = Math.max(1, Math.min(20, (+ms || ({in: 4000, hold: 7000, out: 8000, rest: 7000, drift: 12000})[phase] || 4000) / 1000));
      const at = Math.max(0, (+o.at || 0) / 1000);
      const unit = x => Math.max(0, Math.min(1, +x || 0));
      const k = unit(lvl == null ? (rest ? 0.4 : 1) : lvl) * (o.I == null ? 1 : 0.4 + 0.6 * unit(o.I));
      if (!k || at >= T) return duck(0);
      duck(T - at);
      const t0 = ac.currentTime + 0.02, mk = at < 0.25 ? o.mark : null;   // Build 23: the marks always mean the same
      if (mk === 'tok') { note(t0, 247, 170, 0.18, 0.16 * k, master); note(t0, 520, 360, 0.07, 0.04 * k, master); }   // tok: the breath in starts
      if (mk === 'bell') { note(t0, 330, 330, 1.2, 0.09 * k, master); note(t0, 660, 660, 0.7, 0.018 * k, master); }   // bell: let it out (never at the top, so a hold is "not yet")
      if (phase === 'in') breathIn(T, k, at);
      else if (phase === 'hold') hum(T, k, at);
      else if (phase === 'out') breathOut(T, k, at, 0); else if (rest) {
        const n = o.inMs ? Math.min(T - 1, o.inMs / 1000) : T * (phase === 'rest' ? 3 / 7 : 0.4);
        breathIn(n, k, at); breathOut(T - n, k, at, n);
      }
    },
    buzz(ms) { // never more than a tick
      try { if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') navigator.vibrate(Array.isArray(ms) ? ms.slice(0, 5).map(x => Math.max(0, Math.min(100, +x || 0)))
        : Math.max(0, Math.min(15, ms == null ? 8 : +ms || 0))); } catch (e) {}
    },
    hop(i) { // low "tok" around 250 Hz, five pitches by sheep number plus a little chance; softer after dusk
      if (!live() || !master) return;
      const hz = [262, 233, 247, 220, 208][Math.abs(i | 0) % 5] * (0.98 + Math.random() * 0.04);
      note(ac.currentTime + 0.01, hz, hz * 0.7, 0.16, 0.095 + 0.025 * dusk, master);
    },
    catch(gold) { // A3; gold adds E4 just after. Follows the night's dim through master.
      if (!live() || !master) return;
      const t = ac.currentTime + 0.02;
      note(t, 233, 220, 0.6, 0.06, master);
      if (gold) note(t + 0.22, 329.6, 329.6, 0.9, 0.045, master);
    },
    stop() {
      clearTimeout(hush); clearTimeout(call); dusk = 0; farmOn = false; if (!ac) return;
      const c = ac, src = sources, close = () => { if (c.state !== 'closed') c.close().catch(() => {}); };
      ac = null; sources = []; birds = crickets = null; air = voice = bed = null; waking = false;
      if (c.state !== 'running' || !master) return close();
      const g = master.gain, t = c.currentTime, v = g.value;
      g.cancelScheduledValues(t); g.setValueAtTime(v, t); g.linearRampToValueAtTime(0, t + FADE_OUT);
      if (src.length) src[0].onended = close; else close();
      src.forEach(s => s.stop(t + FADE_OUT));
    },
    pause() {        // page hidden: fade to silence, then suspend the context (no sound, no CPU)
      if (!ac || !master) return; const c = ac, g = master.gain, t = c.currentTime;
      g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + FADE_OUT);
      waking = false; if (voice) hush1(FADE_OUT); // nothing left frozen to replay on return
      clearTimeout(hush); hush = setTimeout(() => { if (c.state === 'running') c.suspend().catch(() => {}); }, FADE_OUT * 1000 + 50);
    },
    resume() {
      if (!ac) return; clearTimeout(hush); waking = true;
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
  B.on && B.on('comfort', e => B.sound.setVol(e.comfort.vol));
  if (B.on) Object.entries({wool, crit, buy: buyChime, unlock: unlockChime, prize: unlockChime, milestone, level: levelUp, quest, ach: badge,
    golden, small, phase}).forEach(([n, f]) => B.on(n, f));
})(window.BB);

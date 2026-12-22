// Baa-ck to Bed: core.js, the shared interface (Theo, Programmer lead). Spec: docs/game-design.md sections 2, 3, 4, 6.
// Load order: changes, core, content, art, sound, game/night, game/lock, ui/*, main. Everything hangs on window.BB.
//
// BB.TUNE                every number of spec section 2 (+ lock). Nothing hard-coded elsewhere. Times in ms unless named S.
// BB.on(name, fn) / BB.off(name, fn) / BB.emit(name, data)
//   events: 'stage' {from, to} | 'hop' {n} (sheep cleared the fence, n = true count) | 'tap' {x, y, counted}
//           'black' {night: true if the night reached its end} | 'wake' {} (hold-to-wake done, going to pick)
// BB.night (js/game/night.js, Programmer A)
//   start({mins, ms?, field, fence, now})  ms overrides mins (test nights, ?t=10 -> 10 s)
//   tick(now) -> view   wall clock (Date.now()); a hidden tab jumps straight to the right moment
//   tap(x, y, now)      x, y in logical canvas pixels (BB.W x BB.H)
//   stage() -> 'title' | 'pick' | 'run' | 'end' | 'black'      go(stage) sets title/pick/black
// view = {p, dim, stage, sheep: {x, y, frame, curl, wobble}, nums: [{x, y, text, a, tap}], ripples: [{x, y, r, a}],
//         stars: [{x, y, a, k}], line: {text, a}, fade}   stars: always all 12, k = fixed index; nums[].w = text width        p 0..1 of the timer, dim per 2.4, fade 0..1 (1 = black)
//   nums (section 7): every hop shows a very faint number (tap: false, alpha TUNE.hopNumA); a tap shows a brighter one
//   (tap: true, alpha TUNE.numA). Both follow the drift/slip rules and share the numMax cap.
// BB.lock (js/game/lock.js): wakeOn() / wakeOff() (Wake Lock), full() (fullscreen, needs a gesture),
//   black(now) (pure #000, loop and sound stop, Wake Lock released, hold-to-wake armed), isBlack()
// BB.art (js/art.js, Mira + Programmer C): BB.PAL {name: '#rrggbb'}, draw(ctx, view), drawPick(ctx, sel, lastMins)
// BB.TEXT (js/content.js, Wren): {title, puns: [], slips: [{kind, shown}]}
// BB.sound (js/sound.js, Sol): start() (needs the moon tap gesture), setLevel(0..1, fades with the timer), stop(),
//   mute(on?) -> muted. Mute is saved (save.mute) and shown as one icon on the pick screen. Callers check BB.sound exists.
// BB.save.get() -> save, BB.save.set(obj) merges and writes. Key 'bb_save'. Old saves get defaults (SAVE_DEF).
// BB.CATALOG {fields: [{id, pal, cost}], fences: [{id, cost}]}; cost null = stubbed. BB.unlocks.has(kind, id), list(kind).
//   Section 7: locked slots are hidden in v1; the pick screen shows only BB.unlocks.list(kind).
// Darkness (section 3): every colour max channel <= 0x70 (moon only; scene <= 0x50), blue channel largest. BB.darkOk(hex).
//
// ---- v1.1 sunset and gentle play (spec section 8) ----
// BB.TUNE.sky  (8.1) keys [{p, zen, mid, hor, ground, rim}]; ground/zen/mid/hor null = the field palette (sky, skyLo, skyLo, ground);
//   rim null = no rim. sun, moon, stars, rimA, wool, mix: see below. BB.TUNE.play (8.2): dream, jar, gold, capless, stubborn.
// BB.skyAt(p, pal) -> {zen, mid, hor, ground, rim, rimA}   pal = BB.PAL[field]; hex strings, rim null when rimA is 0.
//   Pure; night.js calls it at most once per TUNE.sky.recalcMs and puts the result in view.sky. BB.mix(hexA, hexB, t) -> hex.
// BB.darkOk(hex, cap, dusk): dusk true = the 8.1.3 limits (max channel <= cap || 0x7a, blue <= 0x48, green <= 0x4a,
//   luma709 <= 0x50); pass cap 0x80 for sunCore only. dusk keys: sky*, sun*, ground tint, rim, gold*. BB.luma(hex) -> 0..255.
// view adds (all logical px, alphas 0..1, before dim(p) is applied by art):
//   sky  {zen, mid, hor, ground, rim, rimA}   BB.skyAt result; rimA = rim light alpha on the sheep/cap/fence left edge
//   sun  {x, y} | null                         disc centre; null once fully under the ground (p >= sky.sun.gone)
//   moon {x, y, a}                             whole pixels; replaces the fixed art moon spot
//   dream [{x, y, a, gold, glide}]             falling dream stars (at most 1 on screen); gold = golden star, glide 0..1 into the jar
//   jar  {fill, gold}                          fill 0..1 of TUNE.play.jar.cap (save.jar), gold 0..1 golden share at the bottom
//   sheep.kind 'plain' | 'gold' | 'capless' | 'stubborn'
//   sheep.sit  0 standing | 1 plop frame | 2 sitting (stubborn)
//   sheep.capDrop  1 = cap on head (default), 0 = no cap (capless, untapped), 0<x<1 = cap floating down (x = progress)
//   sheep.ring 0..1 amber stardust ring after a golden catch (0 = none)
//   stars (unchanged shape) also carry extra constellation/plain stars after index 11: {x, y, a, k, c} c = constellation id or 'plain'
// events: 'catch' {kind: 'dream' | 'gold' | 'cap' | 'stubborn', n: stars added to the jar (0 for cap/stubborn)}
//         'special' {kind: 'dream' | 'gold' | 'capless' | 'stubborn'} when one appears (tours, sound); 'const' {id} new constellation
// Jar (shared by night and pick): BB.jarAdd(n, gold) adds n stars (gold true = golden), capped at jar.cap;
//   BB.jarRoll() at night start: if the jar is full, empties it and adds the next constellation (or one extra plain star) -> id | 'plain' | null.
// Save v2 adds: jar 0..cap, jarGold (golden stars now in the jar), consts [ids in order found], extraStars, gold, caps, toursSeen [kinds].
//
// ---- v1.3 comfort, flock, moon calendar, breathing hops (spec 9.4-9.7) ----
// Save adds comfort {dim, night, breath, vol 0 soft | 1 normal | 2 loud} and cal {n 0..6 filled moons, day 'YYYY-MM-DD' local}.
// BB.comfort() -> save.comfort   BB.setComfort(partial) merges, saves, emits 'comfort' {comfort}
// BB.flock() -> [{cap: 'plain' | 'striped' | 'gold' | 'star'}] one per finished night, max TUNE.flock.max (12). Index i is stable:
//   nights past 12 upgrade caps from the front (i < u striped, i < u - 12 star; u = nights - 12); golden sheep caught give gold caps
//   from the back (i >= len - save.gold), gold wins.
// BB.cal() -> {n, max: 7}   BB.calMark(now) at a finished night: a new local day fills the next moon; the 7th adds one extra star
//   (capped at play.extraMax), resets n to 0 and emits 'calFull'. Returns true when a moon was filled. Missed days take nothing.
// TUNE.comfort {dimmer: 0.8, vol: [0.6, 1, 1.35]}   TUNE.breath {p0, p1, in0, out0, in1, out1} ms; night.js locks the hop cycle
//   to in + out from p0 (never faster than the curve), the hop (rise) on the in-breath, the landing tok at the start of the out-breath.
// view adds: dimmer (1, or TUNE.comfort.dimmer when comfort.dim), breath {ph: 'in' | 'out', k 0..1} | null.
window.BB = window.BB || {};
(function (B) {
  B.W = 130; B.H = 267;                       // logical canvas
  B.TUNE = {
    mins: [10, 20, 30, 45],
    cyc0: 3.0, cycK: 4.0, cycE: 1.6, cycMax: 9.0, // base cycle P(p) = cyc0 + cycK * p^cycE seconds, capped
    split: [0.35, 0.30, 0.35],                 // walk in / hop / walk out
    fenceX: 65, groundY: 190, sheepX0: -12, sheepX1: 142, hopW: 14, // field layout: fence centre, ground line, sheep path, half hop width
    hop0: 14, hop1: 9,                         // hop height px, start -> end
    tapK: 0.03, tapCap: 15, tapCool: 1500,     // tapMul = 1 + tapK * taps
    numRise: 18, numMs: 3500, numMsLate: 5000, numDrift: 4, numLateP: 0.6, numA: 0.8, numMax: 3, numIn: 600,   // numIn: fade-in ms (>= 500, spec 3)
    hopNumA: 0.45,                             // faint per-hop number (tap number uses numA); both x dim(p)
    rip0: 2, rip1: 12, ripMs: 1200, ripA: 0.35,
    wob: 2, wobSwings: 3, wobMs: 900,
    slip: [[0.4, 0], [0.6, 0.08], [0.8, 0.2], [0.9, 0.35], [1, -1]], // [p upto, chance]; -1 = no numbers
    slipW: {repeat: 30, skip: 25, back: 15, trail: 15, stretch: 15},
    sigP: 0.5,
    dimK: 0.45, dimA: 0.3, dimB: 0.9,          // dim(p) = 1 - dimK * smoothstep(dimA, dimB, p)
    stars: 12, starA: 0.6, starB: 0.95, starMs: 4000,
    endMs: 30000, curlAt: 24000, curlMs: 2000, lastStarAt: 18000, lastStarMs: 6000,
    lineAt: 12000, lineMs: 250, lineA: 0.35, fadeAt: 4000, // all "ms before T"
    titleIn: 2000, titleYawn: 1500, titleWait: 4000,
    lockIgnore: 10000, lockHold: 2000,         // black: taps ignored 10 s, then hold 2 s to wake
    sky: {                                     // 8.1; between keys: linear RGB mix eased by smooth(p_i, p_i+1, p)
      keys: [
        {p: 0.00, zen: '#3a2448', mid: '#5a2e40', hor: '#7a3c28', ground: '#2a1c2c', rim: '#6a3a30'},
        {p: 0.15, zen: '#2a1c40', mid: '#48243c', hor: '#6a3028', ground: '#241a2e', rim: '#5a3030'},
        {p: 0.35, zen: '#1a1634', mid: '#2a1a3c', hor: '#3e2034', ground: '#1c1834', rim: null},
        {p: 0.55, zen: '#0e0f24', mid: '#12122a', hor: '#1a142c', ground: '#161834', rim: null},
        {p: 0.80, zen: '#0b0d1e', mid: '#0d1024', hor: '#0d1024', ground: null, rim: null},
        {p: 1.00, zen: null, mid: null, hor: null, ground: null, rim: null}
      ],
      bands: [0, 60, 110, 150], dith: 2,        // band tops (zen, mid, hor) and haze line y; dither rows at band edges
      duskEnd: 0.55, recalcMs: 1000,           // dusk darkness exception ends; sky recomputed at most once per second
      mix: {hill: 0.6, grass: 0.4, groundLo: 1, fence: 0.3}, // share mixed toward the ground tint
      rimA: 0.6, rimTo: 0.35, woolK: 0.15, woolTo: 0.35, // rim alpha / wool-to-ground mix at p 0, easing to 0 at *To
      sun: {r: 8, x: 24, y: 182, gone: 0.12, core: '#80401c', rim: '#6a3020', streaks: 3}, // half behind the hills (below the pick moon row), sinks 1 px steps, under the hills by gone
      moon: {x0: 112, y0: 128, x1: 100, y1: 42, upTo: 0.5, a0: 0.3, a1: 1, aTo: 0.45}, // shallow arc, whole px
      starIn: {p0: 0.20, p1: 0.50, ms: 6000, a: 0.8} // 12 stars one by one, highest (smallest y) first, fade in over ms
    },
    comfort: {dimmer: 0.8, vol: [0.6, 1, 1.35]},
    breath: {p0: 0.3, p1: 0.8, in0: 5000, out0: 5000, in1: 6000, out1: 6000}, // 9.4: eased from p0 to p1 by smooth()
    flock: {max: 12}, cal: {max: 7},
    play: {                                    // 8.2; nothing interactive at or after endP; at most one thing on screen
      endP: 0.55, lateP: 0.35, hitR: 12, hitRLate: 16, // tap order: dream star, current sheep, field (field tap always counts)
      dream: {n: {10: 4, 20: 6, 30: 8, 45: 10}, p0: 0.10, p1: 0.55, jit: 0.2, fallMs: 12000, fallMsLate: 16000,
        zig: 6, size: 3, glideMs: 2000, fadeMs: 4000},
      jar: {cap: 24, x: 110, y: 190, w: 8, h: 10}, // x, y = bottom-left on the ground, right of the fence, clear of the curl spot (x ~90-104)
      consts: ['sheep', 'nightcap', 'crook', 'moonCap', 'fence', 'pillow', 'lamb', 'bell', 'hay', 'star', 'slipper', 'candle'], constStars: [4, 6], extraMax: 12,
      gold: {on: true, chance: 0.7, p0: 0.10, p1: 0.45, cyc: 1.6, minMs: 4800, hitW: 24, hitH: 20, worth: 3, ringMs: 1200,
        wool: '#5a4428', woolHi: '#664a2c', woolSh: '#46341f'},
      capless: {on: true, ch0: 0.085, p0: 0.25, p1: 0.50, dropMs: 800}, // chance ch0 until p0, linear to 0 at p1
      stubborn: {on: true, odds: 1 / 30, pMax: 0.45, max: 3, stopPx: 6, waitMs: 10000, plopMs: 300}
    }
  };
  B.smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  B.dim = p => 1 - B.TUNE.dimK * B.smooth(B.TUNE.dimA, B.TUNE.dimB, p);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
  B.luma = h => { const [r, g, b] = rgb(h); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  B.darkOk = (h, cap, dusk) => { const [r, g, b] = rgb(h);
    if (dusk) return Math.max(r, g, b) <= (cap || 0x7a) && b <= 0x48 && g <= 0x4a && B.luma(h) <= 0x50;
    return Math.max(r, g, b) <= (cap || 0x70) && b >= r && b >= g; };
  B.mix = (a, b, t) => { const x = rgb(a), y = rgb(b);
    return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  B.skyAt = (p, pal) => { const S = B.TUNE.sky, K = S.keys, f = {zen: 'sky', mid: 'skyLo', hor: 'skyLo', ground: 'ground'};
    const c = (k, key) => k[key] || (key === 'rim' ? null : pal[f[key]]);
    let i = 0; while (i < K.length - 2 && p >= K[i + 1].p) i++;
    const a = K[i], z = K[i + 1], t = B.smooth(a.p, z.p, p), o = {};
    ['zen', 'mid', 'hor', 'ground'].forEach(k => { o[k] = B.mix(c(a, k), c(z, k), t); });
    o.rimA = S.rimA * (1 - B.smooth(0, S.rimTo, p)); o.rim = o.rimA > 0 ? (a.rim && z.rim ? B.mix(a.rim, z.rim, t) : a.rim) : null;
    return o; };

  const ev = {};
  B.on = (n, f) => (ev[n] = ev[n] || []).push(f);
  B.off = (n, f) => { ev[n] = (ev[n] || []).filter(g => g !== f); };
  B.emit = (n, d) => (ev[n] || []).slice().forEach(f => f(d));

  B.CATALOG = {
    fields: [{id: 'meadow', pal: 'meadow', cost: 0}, {id: 'hilltop', pal: 'hilltop', cost: 5000}, {id: 'pond', pal: 'pond', cost: 12e6}],
    fences: [{id: 'picket', cost: 0}, {id: 'stone', cost: 300}, {id: 'hedge', cost: 80000}, {id: 'log', cost: 40e6}, {id: 'moongate', cost: 1e8}]
  };                                           // costs in wool (spec 10.3); bought in TUNE.farm.order
  B.SAVE_DEF = () => ({v: 2, nights: 0, lastMins: 20, punIdx: 0, slipIdx: 0, mute: false, sel: {field: 'meadow', fence: 'picket'},
    unlocked: {fields: ['meadow'], fences: ['picket']}, jar: 0, jarGold: 0, consts: [], extraStars: 0, gold: 0, caps: 0, toursSeen: [],
    comfort: {dim: false, night: false, breath: false, vol: 1}, cal: {n: 0, day: ''},
    farm: {wool: 0, total: 0, own: {lamb: 0, dog: 0, wheel: 0, mill: 0, loom: 0}, last: 0, lockUntil: 0, seenNight: 0, tours: [], pend: 0}, run: null});   // run: the night in progress {t0, ms, mins, seed, field, fence, taps, p} (resume after reload)
  const KEY = 'bb_save'; let cur = null;
  const ls = () => { try { return window.localStorage; } catch (e) { return null; } };
  B.save = {
    get() {
      if (cur) return cur;
      let o = {}; try { o = JSON.parse((ls() && ls().getItem(KEY)) || '{}') || {}; } catch (e) { o = {}; }
      const d = B.SAVE_DEF(); cur = Object.assign(d, o);
      cur.sel = Object.assign(d.sel, o.sel); cur.unlocked = Object.assign(B.SAVE_DEF().unlocked, o.unlocked);
      if (!(cur.v >= 2)) cur.v = 2;            // v1 -> v2: new fields come from SAVE_DEF (0 / empty)
      if (!o.farm) { cur.farm.last = Date.now(); cur.farm.seenNight = cur.nights; }   // v2 -> v3: empty farm, no first-day windfall
      else { cur.farm = Object.assign(d.farm, o.farm); cur.farm.own = Object.assign(B.SAVE_DEF().farm.own, o.farm.own);
        if (!Array.isArray(cur.farm.tours)) cur.farm.tours = []; }
      cur.v = 3;
      ['consts', 'toursSeen'].forEach(k => { if (!Array.isArray(cur[k])) cur[k] = []; });
      cur.comfort = Object.assign(d.comfort, o.comfort); cur.cal = Object.assign(B.SAVE_DEF().cal, o.cal);   // v1.3 fields
      return cur;
    },
    set(o) { Object.assign(B.save.get(), o); try { ls() && ls().setItem(KEY, JSON.stringify(cur)); } catch (e) {} return cur; }
  };
  B.jarAdd = (n, gold) => { const s = B.save.get(), cap = B.TUNE.play.jar.cap, k = Math.max(0, Math.min(n, cap - s.jar));
    return B.save.set({jar: s.jar + k, jarGold: Math.min(s.jar + k, s.jarGold + (gold ? k : 0))}); };
  B.jarRoll = () => { const s = B.save.get(), P = B.TUNE.play; if (s.jar < P.jar.cap) return null;
    const id = P.consts.find(c => s.consts.indexOf(c) < 0);
    if (id) B.save.set({jar: 0, jarGold: 0, consts: s.consts.concat(id)});
    else B.save.set({jar: 0, jarGold: 0, extraStars: Math.min(P.extraMax, s.extraStars + 1)});
    const r = id || 'plain'; B.emit('const', {id: r}); return r; };
  B.comfort = () => B.save.get().comfort;
  B.setComfort = o => { const c = Object.assign({}, B.comfort(), o); B.save.set({comfort: c}); B.emit('comfort', {comfort: c}); return c; };
  B.flock = () => { const s = B.save.get(), M = B.TUNE.flock.max, n = Math.min(M, s.nights), u = Math.max(0, s.nights - M), g = Math.min(n, s.gold);
    const a = []; for (let i = 0; i < n; i++) a.push({cap: i >= n - g ? 'gold' : i < u - M ? 'star' : i < u ? 'striped' : 'plain'}); return a; };
  const day = now => { const d = new Date(now == null ? Date.now() : now), z = v => String(v).padStart(2, '0');
    return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); };
  B.dayOf = day;
  B.cal = () => ({n: B.save.get().cal.n, max: B.TUNE.cal.max});
  B.calMark = now => { const s = B.save.get(), d = day(now); if (s.cal.day === d) return false;
    const n = s.cal.n + 1;
    if (n >= B.TUNE.cal.max) { B.save.set({cal: {n: 0, day: d}, extraStars: Math.min(B.TUNE.play.extraMax, s.extraStars + 1)}); B.emit('calFull', {}); }
    else B.save.set({cal: {n, day: d}});
    return true; };
  // ---- v2 Career Mode: Sleepy Sheep Farm (spec 10). Interface by Theo; js/game/farm.js (Programmer A) replaces the stubs. ----
  // TUNE.farm: tap {base, rateK} (tap = base + rateK x wool/s, then x (1 + goldK x min(gold, goldMax))); helpers [{id, base, rate}] in order;
  //   priceK, helperMax; offline {share, capS, rested}; flockK, flockMax (+10% wool/s per dream sheep = BB.flock().length);
  //   goldK, goldMax; scarfCaps (every 10 caps a scarf, cosmetic); lockHour (05:00 local); eve {dusk: 19, purple: 21} local hours;
  //   look {maxCh, luma} day palette caps; order [[kind, id]] unlock order (each needs the ones before it); ms {num, collect, preview}.
  // save.farm {wool, total (all wool ever made), own {lamb, dog, wheel, mill, loom}, last (ms, last farm visit or tick), lockUntil (ms),
  //   seenNight (save.nights at the last visit, for the rested bonus), tours [ids], pend (offline wool waiting for collect())}
  // BB.farm:
  //   rate() -> wool/s on the farm screen (helpers x flock bonus)    tapValue() -> wool per tap
  //   tap(now) -> wool added                     tick(now) -> wool added at the full rate since farm.last (call each frame on the farm)
  //   price(id) -> next price of helper id (ceil(base x priceK^owned)); Infinity at helperMax
  //   buy(id) -> true if bought                  canUnlock(kind, id) -> true if it is next in order, not owned and affordable
  //   unlock(kind, id) -> true if bought; adds id to save.unlocked[kind] so Sleep Mode's scene row shows it
  //   open(now) -> {gain, rested, away}: offline wool (share x rate x min(away, capS), x rested if a night finished since seenNight),
  //     held until collect(); away in s; the clock going back gives 0 and resets last      collect() -> wool added
  //   shut(now) -> true while now < farm.lockUntil      lockFromNight(now): night.js calls it when a night starts; lockUntil = next lockHour
  //   fmt(n) -> short text: 950, 12.4k, 3.1M (3x5 digits plus k and M)
  // events: 'wool' {n, wool, src: 'tap' | 'idle' | 'collect'}  'buy' {id, own, cost}  'unlock' {kind, id, cost}
  B.TUNE.farm = {
    tap: {base: 1, rateK: 0.02},
    helpers: [{id: 'lamb', base: 15, rate: 0.1}, {id: 'dog', base: 120, rate: 0.5}, {id: 'wheel', base: 900, rate: 2},
      {id: 'mill', base: 6000, rate: 8}, {id: 'loom', base: 40000, rate: 30}],
    priceK: 1.15, helperMax: 10,
    offline: {share: 0.25, capS: 8 * 3600, rested: 1.5},
    flockK: 0.10, flockMax: 12, goldK: 0.10, goldMax: 20, scarfCaps: 10,
    lockHour: 5, eve: {dusk: 19, purple: 21}, look: {maxCh: 0x90, luma: 0x70},
    order: [['fences', 'stone'], ['fields', 'hilltop'], ['fences', 'hedge'], ['fields', 'pond'], ['fences', 'log'], ['fences', 'moongate']],
    ms: {num: 1500, collect: 1000, preview: 1500}
  };
  const FT = B.TUNE.farm, fs = () => B.save.get().farm;
  B.farm = {
    rate: () => 0, tapValue: () => FT.tap.base, tap: now => 0, tick: now => 0,
    price: id => { const h = FT.helpers.find(o => o.id === id), n = fs().own[id] || 0; return !h || n >= FT.helperMax ? Infinity : Math.ceil(h.base * Math.pow(FT.priceK, n)); },
    buy: id => false, canUnlock: (kind, id) => false, unlock: (kind, id) => false,
    open: now => ({gain: 0, rested: false, away: 0}), collect: () => 0,
    shut: now => false, lockFromNight: now => {},
    fmt: n => { n = Math.floor(n || 0); const k = (v, u) => (v >= 100 ? String(Math.floor(v)) : String(Math.floor(v * 10) / 10)) + u;
      return n < 1000 ? String(n) : n < 1e6 ? k(n / 1e3, 'k') : n < 1e9 ? k(n / 1e6, 'M') : k(n / 1e9, 'B'); }
  };
  B.unlocks = {
    list: k => (B.save.get().unlocked[k] || []).slice(),
    has: (k, id) => B.unlocks.list(k).indexOf(id) >= 0
  };
})(window.BB);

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
    numRise: 18, numMs: 3500, numMsLate: 5000, numDrift: 4, numLateP: 0.6, numA: 0.55, numMax: 3, numIn: 600,   // numIn: fade-in ms (>= 500, spec 3)
    hopNumA: 0.24,                             // faint per-hop number (tap number uses numA); both x dim(p)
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
    lockIgnore: 10000, lockHold: 2000          // black: taps ignored 10 s, then hold 2 s to wake
  };
  B.smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  B.dim = p => 1 - B.TUNE.dimK * B.smooth(B.TUNE.dimA, B.TUNE.dimB, p);
  B.darkOk = (h, cap) => { const n = parseInt(h.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255;
    return Math.max(r, g, b) <= (cap || 0x70) && b >= r && b >= g; };

  const ev = {};
  B.on = (n, f) => (ev[n] = ev[n] || []).push(f);
  B.off = (n, f) => { ev[n] = (ev[n] || []).filter(g => g !== f); };
  B.emit = (n, d) => (ev[n] || []).slice().forEach(f => f(d));

  B.CATALOG = {
    fields: [{id: 'meadow', pal: 'meadow', cost: 0}, {id: 'hilltop', pal: 'hilltop', cost: null}, {id: 'pond', pal: 'pond', cost: null}],
    fences: [{id: 'picket', cost: 0}, {id: 'stone', cost: null}, {id: 'hedge', cost: null}]
  };
  B.SAVE_DEF = () => ({v: 1, nights: 0, lastMins: 20, punIdx: 0, slipIdx: 0, mute: false, sel: {field: 'meadow', fence: 'picket'},
    unlocked: {fields: ['meadow'], fences: ['picket']}});
  const KEY = 'bb_save'; let cur = null;
  const ls = () => { try { return window.localStorage; } catch (e) { return null; } };
  B.save = {
    get() {
      if (cur) return cur;
      let o = {}; try { o = JSON.parse((ls() && ls().getItem(KEY)) || '{}') || {}; } catch (e) { o = {}; }
      const d = B.SAVE_DEF(); cur = Object.assign(d, o);
      cur.sel = Object.assign(d.sel, o.sel); cur.unlocked = Object.assign(B.SAVE_DEF().unlocked, o.unlocked);
      return cur;
    },
    set(o) { Object.assign(B.save.get(), o); try { ls() && ls().setItem(KEY, JSON.stringify(cur)); } catch (e) {} return cur; }
  };
  B.unlocks = {
    list: k => (B.save.get().unlocked[k] || []).slice(),
    has: (k, id) => B.unlocks.list(k).indexOf(id) >= 0
  };
})(window.BB);

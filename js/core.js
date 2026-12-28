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
// ---- Build 23: Puff Breathes With You (docs/breath-v3.md version C, "As built"; replaces the Sleep v2 guide) ----
// Save: breaths (lifetime guided breaths the player pressed or breathed along, never shown at night), comfort.puff (the Breathe with Puff
//   switch, true by default), puffNew (Puff's jar stars from the last night, a pick toast, then 0). Nothing new is saved.
// BB.night.start({mins, ms, field, fence, now, guide: true}): guide = Puff leads N breaths (Sleep passes it; sims and old callers without
//   it get no guide). BB.night.press(down, now) -> true if the guide took it (a touch on y > hitY, the pillow band, while guiding);
//   BB.night.skip(now); BB.night.guiding() -> true while touches go to the guide (no field taps then).
// view.guide = {b (breath index 0..N-1, N after), N, ph 'intro' | 'in' | 'hold' | 'out' | 'rest' | 'settle' | 'drift', sub (the breath's
//   own phase: intro | in | hold | out | rest | wait | last | stop), mode ('show' | 'auto' | 'follow' | 'lead' | 'settle' | 'drift'), u 0..1
//   in sub, f fullness, I intensity, g guided share, h hand-over share, x, y, s (Puff: bottom centre, scale with his breath), base (the
//   place's scale), a (Puff's brightness: darker, never see-through), lift (1 above the veil -> 0 part of the scene), held (eased 0..1),
//   warm, skip (Skip alpha), col (glow colour), word {k: 'rule' | 'in' | 'hold' | 'out' | 'press' | 'letgo', a} | null, pillow {a, held,
//   warm, thumb}, cloud {a, w, y}, touched, curl} all night when the guide ran, else null (Puff sleeps at sleepSpot: view.puff as before).
// view.veil = the sleep veil alpha (5.1; never lets the frame brighten). Breathing night (Build 24): view.sheep {x, y (ground line), lift,
//   cloud, id, phase, kind, sit, capDrop, ring, curl, wobble, n, a (alpha)} is the current sheep, from breath 1: it walks up, rises with each
//   in (lift from Puff's fullness), floats in the hold and comes down over the out; view.next the landed one trotting off as it fades, or
//   null. The old curve (guide off) keeps view.sheep as before, with no lift. view.guide.zz {x, y, s, a}: Puff asleep at sleepSpot, fading
//   in over the settle while the guide Puff (fa) fades out in his place.
// BB.breath (pure, night.js): ss, sss, ease, med, I(g), fIdle(t), fIn(u, f0), fOut(u), fPress(ms, f0), fLift(ms, f0), len(i) (the rhythm's
//   breath i, ms x1), lead(i, mi, mo, ts), planMs(n), guideMs(n), hf(v) (the sheep's lift share), easeInv(y), trot(ms, ts),
//   place(k) -> {x, y, s} (0 guideSpot, 1 sleepSpot), count(len, ts, endMs) -> N. One curve each, of time.
// Events: puff {state, ms, b, I, at, inMs, mark: 'tok' (an in starts) | 'bell' (an out starts) | null}, breath {n, touched},
//   catch {kind: 'puff', n: 1}.
// Canvas #c (main.js) renders at device pixels: CSS size x BB.dpr() (devicePixelRatio capped at 2), contain fit; each frame main.js sets ctx.setTransform(BB.K,
//   0, 0, BB.KY, 0, 0) so screens and art draw in 130x267 logical units with smoothing on. BB.K = device px per unit (hairline =
//   1 / BB.K). Offscreen canvases: size them W * K and setTransform(K) too. BB.lock.paint() blacks the whole device canvas.
// BB.ui2 (js/ui2.js): the hi-res UI layer, a canvas over #c at CSS size x BB.dpr(), in the same logical units (130x267), so
//   layout and hit tests are unchanged. main.js: fit() on resize, begin() each frame (clears), end(). Draw: ctx (already scaled),
//   round(x, y, w, h, r, fill, line), circle(x, y, r, fill, line) (line = colour | [colour, width], null skips), text(str, x, y,
//   {size 7, color, align, weight 800, out, a}) -> width (y = middle; rounded system font), textW(str, o), icon(name, x, y, size, state),
//   shade(colour, a) tints only what ui2 drew (veils, fades). Icons: ui2.icons[name] = (ctx, size, state) => void, centred on 0,0,
//   size = diameter; a missing one draws a lettered circle. Farm names: moon wool flock rate tap spring summer autumn winter, tabs lamb
//   shears rosette gate (state 'on' | 'off'). The pixel scene stays on #c; ui2 sits on top, hidden on black.
window.BB = window.BB || {};
(function (B) {
  B.W = 130; B.H = 267;                       // logical canvas
  // B.cache(key, w, h, draw, k) -> an offscreen canvas of w x h logical units at k (default B.K) device px per unit, drawn once per key by
  //   draw(ctx) (logical units, 0,0 = its top-left; default density B.K x B.KY, so a screen-aligned layer blits 1:1); put it on screen with ctx.drawImage(c, x, y, w, h). Put everything it depends on in the
  //   key (phase, season, palette, step); k is added for you. opaque: a layer that covers its box (blits faster). Least recently used canvases go past ~5 full screens of pixels. null in sims.
  const CACHE = new Map(); let cpx = 0;
  B.cache = (key, w, h, draw, K, opaque) => { if (typeof document === 'undefined') return null; const KY = K || B.KY || B.K || 1; K = K || B.K || 1; const k = key + '@' + K + ',' + KY; let c = CACHE.get(k);
    if (c) { CACHE.delete(k); CACHE.set(k, c); return c; }
    c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * K)); c.height = Math.max(1, Math.round(h * KY)); c._still = true;
    const g = c.getContext('2d', opaque ? {alpha: false} : undefined); g.setTransform(c.width / w, 0, 0, c.height / h, 0, 0); g.lineJoin = g.lineCap = 'round'; draw(g);
    CACHE.set(k, c); cpx += c.width * c.height; const max = 5 * B.W * B.H * (B.K || 1) * (B.K || 1);
    while (cpx > max && CACHE.size > 1) { const o = CACHE.keys().next().value, oc = CACHE.get(o); cpx -= oc.width * oc.height; CACHE.delete(o); } return c; };
  B.dpr = () => Math.min(B._dc || 2, (typeof window !== 'undefined' && window.devicePixelRatio) || 1);   // backing-store density, capped at 2 (1.5 on the dim night: B.dprCap)
  B.TUNE = {
    mins: [10, 20, 30, 45, 60],                // the pick moons; a custom length (5-120 min, sel.custom) is any other value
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
    puff: {                                    // Build 23: Puff Breathes With You (docs/breath-v3.md version C, "As built"); the clock starts at Sleep
      guide: true,                              // the guide is part of the night
      onTop: false,                             // off: true would add the guide's time on top of the chosen minutes
      N: 12, per: 4, maxStars: 3, cycleMs: 20000, minN: 4, tailMs: 60000, settleMs: 45000,   // N = clamp(floor((len - endMs - tailMs - introMs) / cycleMs), 0, N); < minN: no guide
      rhythm: {in: [4000, 4000], hold: [2000, 7000], out: [6000, 8000], rest: [1000, 1000], growBy: 4},   // "Ease into 4-7-8" (the Director): breath i uses a + (b - a) ss(i / growBy)
      lead: {h0: 2000, to: {a: 4000, h: 7000, o: 8000}, aMin: 2000, aMax: 7000, oMin: 2500, oMax: 10000},   // from breath 5 after presses: your median in / out -> 4-7-8, hold 2 -> 7 s by breath 12
      pressTau: 1600, liftTau: 2200, pressMax: 10000, tapMs: 600, againMs: 700,   // a press fills Puff (1 - e^-t/1.6 s), a lift empties him (2.2 s); a press held 10 s: he lets go himself
      inMs: 4000, keepMs: 7000, outMs: 8000,    // 4-7-8 (the settle's start when no breath was guided)
      words: 2,                                 // soft words on the first two breaths of every night (view.guide.word)
      Imin: 0.35, buzzI: 0.6,                   // intensity at the end of the guide; buzz while I > buzzI
      buzzTouch: 10, buzzOut: [12, 90, 12], buzzIn: 15,
      veil0: 0.66, veilIn: 1200, veilMin: 0, veilCol: '#0b0d1e', veilF: 0.08,   // veilF: the scene dims a touch as Puff fills, so his breath never brightens the frame
      guideSpot: {x: 65, y: 128, s: 1.5}, sleepSpot: {x: 65, y: 232, s: 1.0}, introMs: 3000, skipFade: 3000, swell: 0.34,
      idleF: 0.15, idleMs: 7000,
      col: {in: '#8a86b8', hold: '#e8d2b0', out: '#6f80b4'},   // Puff's glow by phase
      pillow: {x: 65, y: 240, w: 60, h: 22, r: 8, a: 0.7}, cloud: {w: 50, h: 12, a: 0.5},
      sheep: {xIn0: 26, xWait: 48, xTop: 65, xLand: 84, lift: 18, fl: 0.1, knee: 0.6, fc: 0.45,   // Build 24: one sheep per breath, its lift L * hf(f): up off the ground above f 0.15; from f 0.45 it clears the fence with him
        flyMs: 1600, flyPx: 42, flyH: 12,       // let go before f fc: a small hop of its own over the fence (at least flyMs, flyPx ms per px)
        walkMs: 1300, wDelay: 450, fadeIn: 600, introW: 900, fadeAt: 200, fadeMs: 1000, trotV: 0.016, trotT: 600,   // the next walks up from xIn0 (fading in); the landed one trots off, fading
        cloud: {w: 16, h: 5, a: 0.5, inMs: 150, outMs: 800}},
      settle: {n: 3, in1: 4500, out1: 7000}, drift: {in: 4500, out: 7000, in2: 5000, out2: 8000, slowFrom: 0.8},
      hitY: 214                                 // the pillow band, y 214-267, is the breath pad (far below Puff)
    },
    flock: {max: 12}, cal: {max: 7},
    play: {                                    // 8.2; nothing interactive at or after endP; at most one thing on screen
      endP: 0.55, lateP: 0.35, hitR: 12, hitRLate: 16, // tap order: dream star, current sheep, field (field tap always counts)
      dream: {n: {10: 4, 20: 6, 30: 8, 45: 10, 60: 12}, p0: 0.10, p1: 0.55, jit: 0.2, fallMs: 12000, fallMsLate: 16000,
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
    fields: [{id: 'meadow', pal: 'meadow', cost: 0}, {id: 'hilltop', pal: 'hilltop', cost: 2e7}, {id: 'pond', pal: 'pond', cost: 3e12}],
    fences: [{id: 'picket', cost: 0}, {id: 'stone', cost: 5e3}, {id: 'hedge', cost: 1e10}, {id: 'log', cost: 3e14}, {id: 'moongate', cost: 5e15}],
    extras: ['lanterns', 'dyelilac', 'moonface', 'aurora', 'dyemint', 'meteors'].map(id => ({id, cost: 0}))   // v2.3 night extras (costs from farm21.unlocks)
  };                                           // costs in wool (spec 11.6, = TUNE.farm21.unlocks); prizes
  B.SAVE_DEF = () => ({v: 4, nights: 0, lastMins: 20, punIdx: 0, slipIdx: 0, mute: false, sel: {field: 'meadow', fence: 'picket', dye: null, custom: null},
    unlocked: {fields: ['meadow'], fences: ['picket'], extras: []}, jar: 0, jarGold: 0, consts: [], extraStars: 0, gold: 0, caps: 0, toursSeen: [],
    comfort: {dim: false, night: false, breath: false, vol: 1, puff: true}, cal: {n: 0, day: ''}, breaths: 0, puffNew: 0,
    farm: {wool: 0, total: 0, start: '', own: {lamb: 0, dog: 0, shearer: 0, wheel: 0, mill: 0, barn: 0, loom: 0, starloom: 0}, upg: {lamb: 0, dog: 0, shearer: 0, wheel: 0, mill: 0, barn: 0, loom: 0, starloom: 0}, tapU: 0, ros: 0, keep: [], fest: {}, xp: 0,
      quests: [], ach: [], basket: {step: 0, day: '', welcome: 0}, golds: 0, flies: 0, taps: 0, stats: {}, last: 0, seenNight: 0, pend: 0, tours: [], rr: [0, 0, 0], qn: 0}, run: null});   // run: the night in progress {t0, ms, mins, seed, field, fence, taps, p} (resume after reload)
  const KEY = 'bb_save'; let cur = null;
  const ls = () => { try { return window.localStorage; } catch (e) { return null; } };
  B.save = {
    get() {
      if (cur) return cur;
      let o = {}; try { o = JSON.parse((ls() && ls().getItem(KEY)) || '{}') || {}; } catch (e) { o = {}; }
      const d = B.SAVE_DEF(); cur = Object.assign(d, o);
      cur.sel = Object.assign(B.SAVE_DEF().sel, o.sel); cur.unlocked = Object.assign(B.SAVE_DEF().unlocked, o.unlocked);
      if (!(cur.v >= 2)) cur.v = 2;            // v1 -> v2: new fields come from SAVE_DEF (0 / empty)
      if (!o.farm) { cur.farm.last = Date.now(); cur.farm.seenNight = cur.nights; cur.farm.start = B.dayOf(Date.now()); }   // new / v2 -> v4: empty farm, no windfall
      else if (!(o.v >= 4) || o.farm.start == null) cur.farm = B.farmV3(cur);   // v3 (Build 13) -> v4 (spec 11.13)
      else { const D = B.SAVE_DEF().farm; cur.farm = Object.assign(D, o.farm); ['own', 'upg', 'basket'].forEach(k => { cur.farm[k] = Object.assign(B.SAVE_DEF().farm[k], o.farm[k]); });
        ['quests', 'ach', 'tours', 'keep'].forEach(k => { if (!Array.isArray(cur.farm[k])) cur.farm[k] = []; });
        if (!Array.isArray(cur.farm.rr)) cur.farm.rr = [0, 0, 0]; if (o.farm.qn == null) cur.farm.qn = cur.farm.xp > 0 ? 3 : 0; }   // v2.3: rerolls, scripted first quests
      cur.v = 4; if (!Array.isArray(cur.unlocked.extras)) cur.unlocked.extras = [];   // v2.3 night extras (additive, v stays 4)
      if (cur.farm.achFloor == null) cur.farm.achFloor = (Array.isArray(cur.farm.ach) ? cur.farm.ach.length : 0) * 0.01;   // mechanics fix 4: the badge % a save had at
        // achK 0.01 with all 63 badges; the bonus never drops below it (per-helper badges stop counting, the rest give 2.5%)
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
  // v2 (Build 13) numbers, kept only until the v2.1 farm.js lands (and for the v3 -> v4 migration)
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
  // ---- v2.1 farm rework (spec 11, revised with the Director's v2.1 answers; Uma's docs/ux-rework.md). Interface by Theo. ----
  // No prestige: nothing resets. Seasons are a 7-day calendar from farm.start. The farm follows the real local clock. No farm lock.
  // js/game/farm.js + js/game/farmgoals.js (Programmer A) replace every stub below with Object.assign(B.farm, {...}).
  // BB.TUNE.farm21 = the S21 object of tools/sim/farmsim.js, copied verbatim between the S21 markers (farmsim fails if they drift):
  //   helpers [{id, c base cost, r base wool/s, lvl farm level that opens it}]; priceK; milestones; upgAt, upgCost (x helper base), upgMul;
  //   tap {base, pct, upPct, upCost, comboAvg (sim only), critP, critX}; goldTapK, flockK, achK; gold {every, pBag, pRush, bagBank, bagMin, rushMul,
  //   rushS, frenzyMul, frenzyS} (big event, day and night); small {every, max, stay, s} (butterflies / fireflies); offline {share, capS, rested};
  //   clock {dawn, day, dusk, night} local start hours; year {seasons [ids], days, rosK, rosMax}; basket [7 steps {min} | {gold}], basketNoSleep;
  //   quest {every (sim), min, flat}; xp {quest, gold, unlock}; levels [xp at each level]; feat {golden, upgrades, basket, festival} levels;
  //   ach {total, own, golds, seasons, taps} thresholds; unlocks [[kind, id, cost, season look]] the prizes, bought in order at any time.
  //   Added after S21 (not sim numbers): combo {win s, max, div, drain /s, tiers}, goldShow {jit, stay} s, achFlies (fireflies badges),
  //   quests {shown, kinds}, pops {max, ms, rise}, rollMs, welcomeMin (v3 -> v4 basket), maxLevel. CATALOG costs are set from unlocks.
  // save.farm (v4, 11.13): {wool, total, start 'YYYY-MM-DD' (first farm day), own {8 ids: levels}, upg {8 ids: 0..5}, tapU 0..5, ros (rosettes),
  //   keep [keepsake ids], fest {season count: true when its festival is done}, xp, quests [{id, n, goal}], ach [ids],
  //   basket {step 0..6, day 'YYYY-MM-DD', nights, welcome wool}, golds, flies (fireflies), taps, stats {crits, upgs, smalls, sacks, baskets, c25, c50},
  //   last, seenNight, pend, tours [ids]}  (quests and fest: see js/game/farmgoals.js for their saved shape)
  // BB.farm (stubs return these shapes):
  //   rate() -> wool/s now (helpers x flock x rosettes x badges x rush)      tapValue() -> wool per tap now (combo, frenzy, night gold)
  //   tick(now) -> wool added since farm.last (call each frame on the farm; long gaps count as away)
  //   tap(now, x, y) -> {n, crit, combo, sheep}: a tap anywhere on the flock (no Big Ewe); sheep = index into flockAt(now) hit, -1 = missed
  //   flockAt(now) -> [{x, y, r, cap, nap}] where the flock grazes (hit circles, logical px); nap = a sleepy sheep at night (still pays)
  //   combo() -> {n, mul, tier 0..3}   boosts(now) -> {rush ms left, frenzy ms left}
  //   helpers() -> [{id, lvl, open, openAt, rate (wool/s from it), price, ms (milestones reached), prev, next (milestone levels)}]
  //   price(id, k = 1) -> cost of the next k levels ('max' = as many as affordable)   maxBuy(id) -> levels affordable   buy(id, k) -> levels bought
  //   upgrades() -> the next one or two [{id ('<helper>:<i>' | 'tap:<i>'), helper | 'tap', i, cost, can}]   buyUpgrade(id) -> true if bought
  //   prizes() -> [{kind, id, cost, season, owned, can}]   goal() -> {kind, id, cost, share 0..1} | null   buyPrize(kind, id) -> true (adds to save.unlocked)
  //   quests() -> [{id, n, goal, done, reward}] x3   claimQuest(i) -> wool paid (0 if not done)
  //   festival() -> {id, season, n, goal, done, reward} | null (one per calendar season, from farm level feat.festival)   claimFestival() -> rosette added
  //   keepsakes(now) -> [{id 'crown0', kind, season, year, worn}]   worn(now) -> the keepsake id the flock wears | null (flockAt()[i].hat)
//   level() -> 1..20   xp() -> {xp, at (xp of this level), next (xp of the next, null at max)}   feature(name) -> true if the level opens it
  //   achList() -> [{id, kind, t, helper?}] every badge (real, pure)   ach() -> [ids earned]
  //   season(now) -> {id, i (calendar season count since start), day 1..7, daysLeft}
  //   dayPhase(now) -> {t 0..1 through the current part, part: 'dawn' | 'day' | 'dusk' | 'night'} from the local clock (real, pure)
  //   golden(now) -> {kind: 'golden' (dawn, day, dusk) | 'star' (night), t0, until, k 0..1 across} | null   catchGolden(now) -> {kind: 'bag' | 'rush' | 'frenzy', n, until} | null
  //   smalls(now) -> [{kind: 'butterfly' | 'firefly', x, y, t0, until}]   catchSmall(i, now) -> wool paid
  //   basket(now) -> {due, kind: 'min' | 'gold' | 'welcome' | 'rest', n, step, rested} | null   openBasket(now) -> that reward, applied
  //   open(now) -> {gain, rested, away}   collect() -> wool added   (mechanics fixes, docs/mechanics-review.md top: income(), morning(),
  //   claimMorning(), helpers()[i].gain(k), questsAll(), nextLevel(); goalEta().show; 'ach' carries ids [] when several badges land at once)   canAny(tab) -> true if that tab ('helpers' | 'upgrades' | 'prizes' | 'badges') has something to do
  //   shut(now) -> false always   lockFromNight(now) -> nothing (night.js still calls it)   fmt(n): 950 12.4k 3.1M 4.2B 7.7T 5.0Qa 1.2Qi
  // events: 'wool' {n, wool, src: 'tap' | 'idle' | 'collect' | 'quest' | 'golden' | 'small' | 'basket'}  'crit' {n}  'buy' {id, lvl, k, cost}
  //   'milestone' {id, at}  'level' {lvl, feat [names opened]}  'quest' {i, id, n}  'ach' {id}  'golden' {kind: 'show' | 'catch' | 'gone', ev, reward}
  //   'small' {kind, n}  'phase' {part, prev} when the clock part changes  'season' {id, i} when the calendar turns  'prize' {kind, id, cost}
  B.TUNE.farm21 = Object.assign(/* S21 */{
    helpers: [{id: 'lamb', c: 15, r: 0.1, lvl: 1}, {id: 'dog', c: 100, r: 1, lvl: 1}, {id: 'shearer', c: 1100, r: 8, lvl: 2},
      {id: 'wheel', c: 12e3, r: 47, lvl: 3}, {id: 'mill', c: 130e3, r: 260, lvl: 4}, {id: 'barn', c: 1.4e6, r: 1400, lvl: 6},
      {id: 'loom', c: 20e6, r: 7800, lvl: 8}, {id: 'starloom', c: 330e6, r: 44e3, lvl: 10}],
    priceK: 1.15, milestones: [10, 25, 50, 100, 150, 200, 300, 400],
    upgAt: [1, 10, 25, 50, 100], upgCost: [10, 50, 500, 5e4, 5e6], upgMul: 2,
    tap: {base: 1, pct: 0.03, upPct: 0.02, upCost: [500, 5e4, 5e6, 5e8, 5e10], comboAvg: 2.2, critP: 0.05, critX: 10},
    goldTapK: 0.1, flockK: 0.1, achK: 0.025,
    // big event: golden sheep by day, shooting star by night; same odds and rewards (bag / rush / frenzy)
    gold: {every: 180, pBag: 0.5, pRush: 0.35, bagBank: 0.15, bagMin: 15, rushMul: 7, rushS: 30, frenzyMul: 10, frenzyS: 10},
    // small event: butterflies by day, fireflies by night: one every `every` s, up to `max`, each stays `stay` s, worth `s` seconds of wool/s
    small: {every: 15, max: 3, stay: 6, s: 10},
    offline: {share: 0.5, capS: 8 * 3600, rested: 2},
    // 11.17 real local clock (hours): dawn 05-06, day 06-20, dusk 20-21, night 21-05
    clock: {dawn: 5, day: 6, dusk: 20, night: 21},
    // 11.6 the year: a calendar of 7-day seasons from the farm's first day, cycling for ever; nothing resets.
    //   Finishing a season's festival quest gives a rosette (+rosK all wool, for good, up to rosMax).
    year: {seasons: ['spring', 'summer', 'autumn', 'winter'], days: 7, rosK: 0.1, rosMax: 20},
    basket: [{min: 30}, {gold: 1}, {min: 60}, {min: 30}, {min: 120}, {gold: 1}, {min: 240}], basketNoSleep: {min: 10},
    quest: {every: 120, min: 5, flat: 50}, xp: {quest: 1, gold: 1, unlock: 3},
    levels: [0, 0, 2, 4, 6, 9, 12, 16, 20, 25, 30, 36, 42, 50, 60, 70, 80, 90, 100, 115, 130],
    feat: {golden: 2, upgrades: 3, basket: 1, festival: 5},
    ach: {total: [1e3, 1e5, 1e7, 1e9, 1e11, 1e13, 1e15], own: [], golds: [1, 10, 50, 100], seasons: [1, 3, 5, 10], taps: [100, 1000, 1e4, 1e5]},
    // 12.4 guaranteed first big event: inS s after farm level 2 (golden feature), again every againS s until one is caught; stays `stay` s
    first: {inS: 15, againS: 30, stay: 12},
    // prizes, bought in order at any time; the 4th value is the season whose look it belongs to (art only, no gate).
    // v2.3 (spec 12): stone wall 1.5k; six small night extras fill days 11-29 (kind 'extras').
    unlocks: [['fences', 'stone', 1500, 0], ['fields', 'hilltop', 5e7, 0], ['fences', 'hedge', 3e11, 1], ['fields', 'pond', 6e12, 1],
      ['fences', 'log', 3.5e13, 2], ['extras', 'lanterns', 2.4e13, 2], ['extras', 'dyelilac', 2.9e13, 2], ['extras', 'moonface', 3.4e13, 3],
      ['extras', 'aurora', 3.9e13, 3], ['extras', 'dyemint', 4.4e13, 3], ['extras', 'meteors', 4.9e13, 3], ['fences', 'moongate', 6e13, 3]]
  }/* /S21 */, {
    combo: {win: 0.8, max: 50, div: 25, drain: 5, tiers: [10, 25, 50]}, goldShow: {jit: 60, stay: 8}, achFlies: [1, 25, 100, 500],
    quests: {shown: 3, rerollS: 600, kinds: ['own', 'milestone', 'taps', 'combo', 'crits', 'gold', 'flies', 'upgrades', 'earn', 'rate', 'sack', 'basket']},
    pops: {max: 8, ms: 800, rise: 30}, rollMs: 1500, welcomeMin: 60, maxLevel: 20,
    etaClockS: 7200, etaMoons: 30   // goal estimate (docs/mechanics-review.md fix 6): the clock under etaClockS, moons for 1..etaMoons nights, else nothing
  });
  B.TUNE.farm21.unlocks.forEach(u => { const c = (B.CATALOG[u[0]] || []).find(o => o.id === u[1]); if (c) c.cost = u[2]; });   // prize prices live in farm21 only
  const F2 = B.TUNE.farm21, fs = () => B.save.get().farm;
  const dayN = d => { const [y, m, dd] = String(d).split('-').map(Number); return Math.round(new Date(y, m - 1, dd).getTime() / 864e5); };
  B.farm = {
    rate: () => 0, tapValue: () => F2.tap.base, tick: now => 0,
    tap: (now, x, y) => ({n: 0, crit: false, combo: 0, sheep: -1}), flockAt: now => [],
    combo: () => ({n: 0, mul: 1, tier: 0}), boosts: now => ({rush: 0, frenzy: 0}),
    helpers: () => F2.helpers.map(h => ({id: h.id, lvl: fs().own[h.id] || 0, open: h.lvl <= 1, openAt: h.lvl, rate: 0, price: h.c, ms: 0, prev: 0, next: F2.milestones[0]})),
    price: (id, k) => { const h = F2.helpers.find(o => o.id === id); return h ? Math.ceil(h.c * Math.pow(F2.priceK, fs().own[id] || 0)) : Infinity; },
    maxBuy: id => 0, buy: (id, k) => 0,
    upgrades: () => [], buyUpgrade: id => false,
    prizes: () => F2.unlocks.map(u => ({kind: u[0], id: u[1], cost: u[2], season: u[3], owned: B.unlocks.has(u[0], u[1]), can: false})),
    goal: () => null, buyPrize: (kind, id) => false,
    quests: () => [], claimQuest: i => 0, festival: () => null, claimFestival: () => 0,
    level: () => 1, xp: () => ({xp: 0, at: 0, next: F2.levels[2]}), feature: name => (F2.feat[name] || 1) <= 1,
    achList: () => { const A = F2.ach, a = [];
      A.total.forEach((t, i) => a.push({id: 'total' + i, kind: 'total', t}));
      F2.helpers.forEach(h => A.own.forEach((t, i) => a.push({id: h.id + i, kind: 'own', helper: h.id, t})));
      ['golds', 'seasons', 'taps'].forEach(k => A[k].forEach((t, i) => a.push({id: k + i, kind: k, t})));
      (A.flies || F2.achFlies).forEach((t, i) => a.push({id: 'flies' + i, kind: 'flies', t})); return a; },
    ach: () => fs().ach.slice(),
    season: now => { const Y = F2.year, d = dayN(B.dayOf(now)) - dayN(fs().start || B.dayOf(now)), i = Math.max(0, Math.floor(d / Y.days));
      return {id: Y.seasons[i % Y.seasons.length], i, day: d - i * Y.days + 1, daysLeft: Y.days - (d - i * Y.days) - 1}; },
    dayPhase: now => { const C = F2.clock, d = new Date(now == null ? Date.now() : now), h = d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
      const P = [['dawn', C.dawn, C.day], ['day', C.day, C.dusk], ['dusk', C.dusk, C.night], ['night', C.night, C.dawn + 24]];
      const hh = h < C.dawn ? h + 24 : h, p = P.find(q => hh >= q[1] && hh < q[2]) || P[3];
      return {t: (hh - p[1]) / (p[2] - p[1]), part: p[0]}; },
    golden: now => null, catchGolden: now => null, smalls: now => [], catchSmall: (i, now) => 0,
    basket: now => null, openBasket: now => null,
    open: now => ({gain: 0, rested: false, away: 0}), collect: () => 0, canAny: tab => false,
    shut: now => false, lockFromNight: now => {},
    fmt: n => { n = Math.floor(n || 0); if (n < 1000) return String(Math.max(0, n));
      const U = ['k', 'M', 'B', 'T', 'Qa', 'Qi']; let i = Math.min(U.length, Math.floor(Math.log10(n) / 3)); const v = n / Math.pow(10, 3 * i);
      return (v >= 100 ? String(Math.floor(v)) : (Math.floor(v * 10) / 10).toFixed(1)) + U[i - 1]; }
  };
  B.farmV3 = s => {   // v3 (Build 13) -> v4 farm (11.13): prizes kept (save.unlocked untouched), start = today (spring), wool, helpers and
    const o = s.farm || {}, own = o.own || {};   // upgrades 0, and a welcome basket of 60 min of the old wool/s (Build 13 rates and flock bonus)
    const old = {lamb: 0.1, dog: 0.5, wheel: 2, mill: 8, loom: 30}, has = u => (s.unlocked[u[0]] || []).indexOf(u[1]) >= 0;
    const r = Object.keys(old).reduce((a, k) => a + old[k] * (own[k] || 0), 0) * (1 + 0.1 * Math.min(12, s.nights || 0));
    return Object.assign(B.SAVE_DEF().farm, {qn: 3, start: B.dayOf(Date.now()), xp: F2.xp.unlock * F2.unlocks.filter(has).length,
      basket: {step: 0, day: '', welcome: r * 60 * F2.welcomeMin}, last: o.last || Date.now(), seenNight: o.seenNight || 0, tours: Array.isArray(o.tours) ? o.tours : []}); };
  B.unlocks = {
    list: k => (B.save.get().unlocked[k] || []).slice(),
    has: (k, id) => B.unlocks.list(k).indexOf(id) >= 0
  };
})(window.BB);

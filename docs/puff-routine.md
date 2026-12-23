# Puff: the bedtime breathing routine (replaces docs/sleep-play.md 3.1-3.2 where they differ)

Uma (UX Designer), 22 Dec 2026. The Director, on a real phone: "Puff doesn't work! Make it interactive so I can use it as a routine for sleep."

**Why it failed:**
- Puff started 1.6 min in, so the player saw nothing at first.
- Puff was 34×18 and faint, in a corner.
- The cues were small words, and nothing said "do this now".
- Feedback was a 12 px mote.

**The fix:** Puff becomes a routine that opens the night. It is big and central, with one thumb pad and one countdown. Pace stays 4-7-8 (the Director's pick).

**Mockups (390×800):**
- `/tmp/claude-0/s/216071447072/scratchpad/puff2/puff-in.png`
- `/tmp/claude-0/s/216071447072/scratchpad/puff2/puff-hold.png`
- `/tmp/claude-0/s/216071447072/scratchpad/puff2/puff-out.png`
- Source: `/tmp/claude-0/s/216071447072/scratchpad/puff2/mock.html` (`?in`, `?hold`, `?out`)

## 1. Flow
- **Before:**
  1. Press Sleep.
  2. The sheep hop.
  3. At about 1.6 min a small Puff shows in the corner.
  4. Faint words appear, and holding anywhere maybe counts.
- **After:**
  1. Press Sleep.
  2. **The routine starts at once**: a big Puff in the centre, "Breathe in", a countdown and a "Hold here" pad.
  3. 12 breaths in 3 sets, with dots filling.
  4. Puff curls up and floats to its corner.
  5. The sheep-counting night starts and winds down as before.
- **Skip** (top-right) jumps straight to the curl and the night.
- **The night clock starts when the routine ends**, so a 10-min night is still 10 minutes of sheep. The routine is extra, about 4 min.
- **Back** (top-left) works as now.

## 2. Layout (logical units, canvas 130×267, ×3 = phone px)

| Element | Position | Size | Look |
|---|---|---|---|
| Back | as now (11, 12), r 9 | hit 17×17 | night disc `#2a2547`, edge `#514a7a`, chevron `#d8cfee`, alpha 0.8 |
| Skip | pill centred (115, 12) | 24×12, hit 30×17 | same style; text `puff.skip` "Skip", 5 units |
| Progress dots | y 30; x = 30 + i·6 + floor(i/4)·5 for i 0-11 (3 groups of 4) | r 1.9 | done: filled `#d8cfee` at 0.85; current: ring plus a soft halo at r 3.2 that breathes; to come: ring `#8a86b8` at 0.5 |
| Phase word | (65, 48) | 10 units (30 px), weight 800 | `#d8cfee` at 0.9: "Breathe in" / "Hold" / "Breathe out" (`puff.in`, `puff.hold`, `puff.out`) |
| Breath bubble | centre (65, 110) | r 30 (empty) to 44 (full) | radial fill `#8a86b8` 0 to 0.22 (0.32 on hold), edge `#d8cfee` at 0.55, 1 unit wide. A dashed "full" mark at r 44, alpha 0.25 |
| Phase timer arc | r 47 around the bubble | 1.3 units wide | `#d8cfee` at 0.6. It sweeps clockwise from 12 o'clock over the phase and resets each phase |
| Puff | centre (65, 110) | about 60×32 (2.6× the old Puff), swells ×1.12 at full | eyes shut. Out: 3 small wool puffs drift from the mouth |
| Countdown | (65, 164) | 18 units (54 px), weight 700 | `#d8cfee` at 0.7. It shows ceil(seconds left in the phase): 4…1, 7…1, 8…1. Each new digit fades in over 150 ms |
| Thumb pad | centre (65, 215) | r 18 (108 px); the hit area is the **whole lower half**, y > 140, minus Skip and Back | idle: `#2a2547` at 0.7, dashed edge `#8a86b8`, a thumb oval r 9×12 inside. Held: fill `#5a508c` at 0.55, solid edge `#d8cfee` at 0.8, outer glow to r 27 (`#8a86b8` 0.45 to 0) |
| Pad label | (65, 239) | 5.3 units (16 px) | "Hold here" (`puff.pad`) / "Keep holding" (`puff.keep`) / "Let go" (`puff.letgo`) |

The fence and field stay dim behind. The sheep don't hop yet: one sheep waits by the fence, grazing.

## 3. States and timings

| State | Puff | Bubble | Pad | Words |
|---|---|---|---|---|
| **wait** (before each guided cycle until the thumb is down) | idle breathing (in 3 s, out 4 s, small swell) | empty, edge breathing gently | idle, dashed edge, a slow 2.4 s pulse | "Breathe in" + "Hold here", no count |
| **in** 4 s (starts **on touch**) | swells to full | r 30 to 44, ease in-out | held glow | "Breathe in", 4…1, "Keep holding" |
| **hold** 7 s | still, full, soft glow | stays at r 44, fill 0.32, a slow shimmer | held glow | "Hold", 7…1 |
| **out** 8 s | sinks, wool puffs | r 44 to 30 | glow fades over 0.5 s; dashed edge again | "Breathe out", 8…1, "Let go" |
| **dot** (end of out) | a tiny nod | — | — | the dot fills with a soft pop (scale 0, then 1.2, then 1 over 300 ms) and the next ring lights |
| **rest** 10 s between sets | idle breathing | empty | idle | no word; the dots of the finished set breathe once |
| **curl** (after 12 breaths, or on Skip) | curls up (1.2 s), then shrinks and floats to the corner spot (65, 232), 34×18, over 2.5 s; then plays the old drift breathing | fades out over 1.5 s | fades out | "Goodnight, Puff" (`puff.bye`), 7 units, fades over 3 s |

- **Touch feedback, instant (within one frame of pointerdown):**
  - the pad glows;
  - a 12 ms buzz on Android (`navigator.vibrate`), every set, if sound is on;
  - the label changes.
- **The cycle starts on the touch.** No 300 ms wait in the routine, because no field taps are read during it.
- **Missed hold, no fail:**
  - **Lift during in or hold:** that phase **pauses**. Puff stays at its fullness, the countdown freezes and dims to 0.4, and the pad pulses "Hold here". Touch again and it carries on from where it stopped.
  - **No touch for 8 s (`lostMs`):** Puff finishes the breath on its own (out 8 s) and the dot stays empty but turns to a soft ring with a dot in the middle ("breathed with you"). Then it goes back to **wait**.
  - **Never touching:** after 20 s (`waitMs`) in **wait**, Puff leads hands-free cycles, all phases with no pauses, so eyes-closed players can follow the sound. These still fill the dots, as hollow ones.
- **Sets:**
  - set 1 has everything (words, countdown, timer arc);
  - set 2 has words and the countdown;
  - set 3 has words only (the countdown at alpha 0.3), so the player relies on the bubble.
  - The tempo stays 1.0 in all sets. It never gets faster.
- **Stars:** as before (`per` 4, `maxStars` 3). A star rises from Puff at the end of each set and glides to the jar at the corner. It is drawn dim.
- **Brightness:** nothing above `#d8cfee`. There is no white and no flash; every change fades over at least 150 ms. All of the routine's alphas × the comfort dimmer.
- **Frame rate:** the routine runs under the 30/20 fps cap. The bubble and arc are cheap (2 arcs and 1 gradient). Cache Puff's frames with `B.cache` by swell step (8 steps).

## 4. TUNE changes (`BB.TUNE.puff`)
```
puff: {
  routine: true,                 // the routine opens the night; the night clock starts after it (or on Skip)
  start: 0,                      // was 0.08
  R: {x: 65, y: 110, w: 60, h: 32, r0: 30, r1: 44, arcR: 47,      // big Puff + bubble
      word: {y: 48, size: 10}, count: {y: 164, size: 18}, dots: {y: 30, r: 1.9, gap: 6, setGap: 5},
      pad: {x: 65, y: 215, r: 18, hitY: 140, label: 239}, skip: {x: 115, y: 12, w: 24, h: 12}},
  inMs: 4000, keepMs: 7000, outMs: 8000,
  sets: [{n: 4, count: true, arc: true, cues: ['in', 'hold', 'out']},
         {n: 4, count: true, arc: false, cues: ['in', 'hold', 'out']},
         {n: 4, count: 0.3, arc: false, cues: ['in', 'hold', 'out']}],   // tempo 1.0 throughout
  restMs: 10000,                 // was 40000
  waitMs: 20000, lostMs: 8000,   // hands-free after 20 s untouched; finish the breath after 8 s lifted
  pressMs: 0,                    // routine only: a touch is a hold at once (field taps aren't read in the routine)
  buzzTouch: 12, buzzAll: true,  // ms on touch, every set
  curlMs: 1200, toCornerMs: 2500, byeMs: 3000,
  corner: {x: 65, y: 232, w: 34, h: 18},   // where Puff sleeps after (the old spot)
  per: 4, maxStars: 3
}
```
Remove `needIn` and `needHold`: a breath counts when **in** and **hold** completed with the thumb down; pauses are allowed. The old in-night guide (sets during the run, `sets[].ring`, `sets[].buzz` and the rest timings `restIn`/`restOut`) is replaced. Drift breathing after the curl stays (`driftIn`, `driftOut`).

**Text keys** (Wren, `B.TEXT.ui.puff`): `in`, `hold`, `out`, `pad`, `keep`, `letgo`, `skip`, `bye`. The old `puff.hint` is dropped.

**Files:**
- `js/ui/play.js`: the routine layer, input, pad, dots, words and countdown.
- `js/game/night.js`: the routine state and the night clock starting after it.
- `js/core.js`: TUNE.
- `js/puffart.js`: big Puff with its swell and curl frames.
- `js/sound.js`: an in/out breath sound per phase, as now.

**Comfort:** the gear card's "Breathe" toggle turns the routine on or off (on by default).

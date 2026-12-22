# Baa-ck to Bed: sleep play (interactive ways to fall asleep)

Gus's second hand (Game Designer), 22 Dec 2026. The Director's order: "look through go to sleep mode to add something interactive. Something that can make you do something and at the same time put you to sleep."

This builds on `docs/pitch.md`, `docs/room-notes.md` (final) and `docs/game-design.md` sections 1-3, 8 and 9. Nothing here reopens a room decision: no narrator, numbers only for the count, no shop or wool at night, the night winds itself down, and it ends on the black screen. Build on the recommended option (listed first) until the Director picks.

## 0. Rules every mechanic keeps

These come from the night rules already in force (8.2 and 9), plus what sleep research says helps:
- **Hands down by p = 0.55.** All play stops reading input at `play.endP` (0.55). After that the game hands you less, as it does now. Every mechanic must end **hands-free**: the guide carries on alone, slower and fainter, until the stars fade.
- **No score, no fail, no streak.** A missed beat or a stopped hold does nothing visible. Nothing asks you to try again.
- **Slow beats fast.** Faster input never earns more. Where speed matters at all, slow is the only way that works.
- **Nothing brightens.** Rewards glide, fade and settle (section 3 rules: fade-ins of at least 0.5 s, no flashes, nothing brighter after dusk).
- **One thing at a time.** At most one interactive thing on screen, as in 8.2. A new mechanic takes turns with dream stars and special sheep.
- **Works with eyes closed** wherever possible: sound and a phone buzz (Android only; iPhone Safari has no `navigator.vibrate`) can lead you.
- **Rewards go into the jar.** The dream-star jar and its constellations (8.2.1) are the one night reward. The farm link stays the one that exists (11.11): finished nights and caught gold. Sleep Mode never shows wool.

The sleep science used (in plain terms):
- **Slow breathing** at about 6 breaths a minute, with the out-breath longer than the in-breath, calms the heart and the nervous system. 4-7-8 (in 4, hold 7, out 8) and box breathing (4-4-4-4) are known patterns; long holds can feel uncomfortable for anxious people, so a gentle pace with no hold is the safer default.
- **Progressive relaxation**: attending to one body part at a time and letting it go loose.
- **Cognitive shuffling** (serial diverse imagining): picturing a stream of unrelated, harmless things (a kite, a teacup, a carrot) stops the mind from looping on worries. It works best with eyes closed.
- **Monotonous rhythm**: a steady, slowing beat with nothing to win.
- **Fading demands**: the task asks less and less, so falling asleep mid-task is the natural end, not a failure.

## 1. The five mechanics

### 1.1 Breathe with Puff (breathing guide)
**Hook:** A big sleepy sheep breathes in the foreground; hold your thumb down while it breathes in, let go while it breathes out.

- **What the player does:** Press and hold anywhere on the screen while Puff (a sleeping sheep lying in the foreground grass, below the fence) breathes in: its body swells and a soft ring grows around it. Let go as it breathes out. A short tap (under 300 ms) is still the normal field tap; only a press longer than 300 ms is a breath. Eyes closed works too: a soft airy swell in the sound rises with the in-breath and falls with the out-breath.
- **Gets gentler:** Three parts, by minutes, all cut off by p = 0.55:
  - *Lead* (3 min from p 0.08): in 4 s, out 6 s (6 breaths a minute). Puff, the ring and the cue words "in" and "out" are clear.
  - *Follow* (next 4 min): the pace eases to in 5 s, out 8 s; the cue words go; the ring halves in strength. Holding still counts.
  - *Drift* (after Follow, or from p 0.55): input is no longer read. Puff keeps breathing at in 5, out 8, fainter, until the stars fade (p 0.95). The sound swell fades out by p 0.8. Hands-free.
- **Reward:** A breath counts if your hold covered at least half of the in-breath (generous; a sloppy breath simply doesn't count, and nothing says so). Each counted breath lets a tiny wool mote drift up from Puff and fade. Every 6 counted breaths, one dream star floats from Puff into the jar (at most 3 a night). Lifetime breaths are saved but never shown at night.
- **Sound and haptics:** A low, airy filtered-noise swell (low-pass 400 to 900 Hz on the in-breath, back down on the out-breath), quieter than the pad. On Android, an 8 ms buzz at the start of each in-breath while your thumb is down, in Lead only.
- **Files:** `night.js` (breath clock, hold input, counting), `play.js` (press vs tap timing, tour, cue words), `art.js` (Puff lying down with a swell, ring, motes), `content.js` (cue words, tour line), `sound.js` (swell), `core.js` (TUNE, save).
- **Size:** M.

### 1.2 Brush the Wool (slow strokes, progressive relaxation)
**Hook:** Slowly stroke a sleeping sheep's wool, one body part at a time, and feel the same part of you let go.

- **What the player does:** Puff lies in the foreground (same sprite as 1.1). A soft glow sits on one part of it: ears, then shoulders, back, legs, tail. Slow-swipe along that part. Only slow strokes work: a stroke faster than about 60 px a second just slides off (Puff snuffles, nothing else). Each slow stroke fluffs the wool there, and after 3 strokes that part relaxes: the ears droop, the legs fold, the tail curls. A faint word names the part ("shoulders...") so you can relax your own.
- **Gets gentler:** Five parts take about 5 minutes. From p 0.35 the glow moves on by itself after 40 s even if you don't stroke. From p 0.55 Puff is fully curled and asleep; no input is read.
- **Reward:** Every part relaxed drops one tuft into the jar as a dream star (at most 5 a night). No streaks. A night where Puff ends fully relaxed could later give Puff a cosier blanket on the pick screen (cosmetic only).
- **Sound and haptics:** A soft brushing hiss that follows your finger, slowed and low. A long 20 ms buzz when a part relaxes (Android).
- **Files:** `night.js` (zones, stroke speed, relax states), `play.js` (pointer move tracking), `art.js` (Puff with 5 relax states, glow, tufts), `content.js` (part names), `sound.js` (brush hiss).
- **Size:** L (Puff needs many new frames).

### 1.3 Star Stitching (slow drag to join a constellation)
**Hook:** Draw a woolly thread from star to star and stitch tonight's constellation into the sky.

- **What the player does:** As the stars come out (p 0.20-0.50), the next unfound constellation's stars appear as faint dots. Slowly drag from one dot to the next; a soft wool thread follows your finger and settles between them. Any order, any star; lifting the finger keeps what you made.
- **Gets gentler:** The thread only follows a slow finger (fast drags leave a fading dotted trail that disappears). From p 0.40 each joined pair makes the next one join by itself after 20 s. At p 0.55 any unfinished thread stitches itself, slowly, one line every 6 s; no input.
- **Reward:** A finished shape adds 4 stars to the jar, and the shape stays drawn faintly in the sky for the rest of the night. It doesn't replace the jar's constellation order (still 24 stars per new one).
- **Sound and haptics:** A soft, low plucked note per joined star, each a step lower (a falling lullaby), never higher. A 6 ms buzz per join.
- **Files:** `night.js` (dots, joins, self-stitching), `play.js` (drag), `art.js` (thread, faint dots), `sound.js` (falling notes), `content.js` (none new; uses constellation names).
- **Size:** M.
- **Watch out:** aiming at small dots needs open eyes and focus, the most "awake" of the five. Dots need a 16 px hit radius.

### 1.4 Sheep Shuffle (cognitive shuffling)
**Hook:** Each sheep carries a little dream over the fence: a kite, a teacup, a carrot. Picture it, then let it go.

- **What the player does:** One sheep in four carries a small picture card on its back, with its word underneath ("kite"). Tap the sheep to hold the card in the air a moment longer (4 s) while you picture it; it then floats up and fades like a dream. Untapped, it just carries on. The pictures are picked to be unrelated and harmless (no people, no tasks, no screens).
- **Gets gentler:** Cards come every 4th sheep at first, then every 6th from p 0.30. From p 0.55 there are no pictures, only the word, shown faintly for 3 s, every 8th sheep, until p 0.80 (an eyes-closed version is a later idea: the word as a soft spoken whisper, but the room ruled out a narrator, so not now).
- **Reward:** Every 5 cards you held adds 1 dream star to the jar (at most 3 a night). Cards seen join a dream book on the pick screen (a drill-down collection, no numbers).
- **Sound and haptics:** A soft "pff" when a card floats away. No buzz.
- **Files:** `content.js` (60+ words), `art.js` (60+ small icons, the biggest cost), `night.js` (cards on sheep, timing), `play.js` (hold card), `pick.js` (dream book).
- **Size:** L (art), M if words only.

### 1.5 Count with Me (fading rhythm taps)
**Hook:** Tap along with each hop's soft tok; the beat slows, then you just listen.

- **What the player does:** Tap anywhere when a sheep lands (the tok). A tap close to the beat (within 0.6 s) makes a soft wool ring and the number shows a little brighter. Off-beat taps are normal field taps. Works with eyes closed: just listen for the tok.
- **Gets gentler:** The beat slows with the hops (already up to 7 s by the end). From p 0.30 a faint "hold your count" hint drops away; from p 0.40 the numbers stop showing on beat taps (only the ring); from p 0.55 taps are ignored and the toks soften until the end.
- **Reward:** Every 10 on-beat taps add 1 dream star (at most 3 a night).
- **Sound and haptics:** The tok already exists; on-beat taps add a very quiet woody echo. A 5 ms buzz on each on-beat tap (Android).
- **Files:** `night.js` (beat window), `play.js` (ring), `sound.js` (echo). No new art beyond the ring.
- **Size:** S.
- **Watch out:** it is close to today's optional tap, so it adds little new. It also rewards taps, which can keep a thumb busy.

### 1.6 Summary

| # | Mechanic | Input | Science | Eyes closed | Size |
|---|---|---|---|---|---|
| 1.1 | Breathe with Puff | hold and let go | slow breathing, long out-breath | yes (sound, buzz) | M |
| 1.2 | Brush the Wool | slow swipes | progressive relaxation, touch rhythm | partly | L |
| 1.3 | Star Stitching | slow drags | monotonous task | no | M |
| 1.4 | Sheep Shuffle | taps | cognitive shuffling | no (yet) | L |
| 1.5 | Count with Me | taps on the beat | monotonous rhythm | yes | S |

## 2. Recommendation: Breathe with Puff, then Brush the Wool (the Director picked Breathe with Puff, 4-7-8)

**Build 1.1 Breathe with Puff first.** It is the one with the strongest sleep science (slow breathing with a long out-breath), it works with eyes closed, its demand fades to nothing on its own, it is one simple gesture you can do half asleep with one thumb, and it grows from the breathing hops that already ship (9.4). It gives the Director's "make you do something" without any aiming.

Later, Puff can take **1.2 Brush the Wool** as a second activity on the same sprite (L, mostly art). 1.3 and 1.4 are good content updates; 1.5 adds the least.

## 3. Build spec: Breathe with Puff, 4-7-8 (the Director's picks, 22 Dec 2026)

The Director picked: **Breathe with Puff**, pace **4-7-8**, **on by default**, **up to 3 jar stars** a night. This section replaces the gentle-pace spec. Section 1.1 is the overview; where it differs (pace, phases), this section wins.

### 3.1 One breath, three phases
| Phase | Length | Puff | The player | Ring |
|---|---|---|---|---|
| **in** | 4 s | breathes in: body swells to full, ears lift a touch | press and hold anywhere | grows r 14 to 22 |
| **hold** | 7 s | still and full, eyes shut, a soft glow around it | keep holding | stays at r 22, glow fades in over 1 s and breathes very slowly |
| **out** | 8 s | breathes out slowly through the mouth: the body sinks, a tiny wool puff drifts from the mouth | let go | shrinks r 22 to 14, glow fades out |

One cycle is 19 s. 4-7-8 is done in short sets of 4 cycles (the usual practice), not for minutes on end, so the guide is built from sets with rests in between.

### 3.2 The fade: sets, then hands-free
Guide time g starts at p = `start` (0.08). Input is never read at or after `play.endP` (0.55) or in the last 30 s.

| Part | Length | Tempo | Count digits | Cue words | Ring | Buzz |
|---|---|---|---|---|---|---|
| **set 1** | 4 cycles, 76 s | 1.0 (4-7-8) | yes: 1-4, 1-7, 1-8 count up under Puff | in, hold, out | 1.0 | yes |
| rest | 40 s | Puff breathes on its own, in 3 s / out 4 s, no ring | no | no | 0 | no |
| **set 2** | 4 cycles, 76 s | 1.0 | no | hold only (the hard part) | 0.7 | no |
| rest | 40 s | as above | no | no | 0 | no |
| **set 3** | 4 cycles, 84 s | 1.1 (4.4-7.7-8.8) | no | no | 0.4 | no |
| **drift** | to the end | Puff sleeps: in 4 s / out 6 s, no hold, no input read | no | no | 0.4 easing to 0 by p 0.95 | no |

- **Easier over time:** each set asks less (cues drop away, the ring fades), there are only 3 sets (12 guided cycles, about 5.3 min with rests), and then the guide stops asking anything. Puff's drift breathing is plain slow breathing with no hold, so falling asleep mid-watch is the natural end.
- **Do the timings lengthen?** Only once: set 3 runs at 1.1× (the 4-7-8 ratio kept; the method allows slowing as you settle). Never faster, never longer holds.
- **Short nights:** a 10-min night has 282 s before p 0.55, so set 3 is cut short (about 2 cycles). Whatever cycle is running at p 0.55 plays out hands-free and doesn't count. A 45-min night has every set, then a long drift.
- **A missed hold, handled gently:**
  - Lift early in **hold**: Puff carries on holding, the glow stays, nothing changes on screen. That breath just doesn't count.
  - Press late in **in**: you can join; it counts if your finger covers the parts in 3.3.
  - Hold through **out**: fine, it still counts (no punishment for being sleepy).
  - Skip whole cycles or a whole set: the guide plays them anyway, then moves on. No "try again", no repeat, no message, nothing dims.
  - Never touch the screen: the night is exactly the same (Puff breathes the sets on its own; eyes-closed players can follow the sound).

### 3.3 Counting a breath
- A press becomes a **hold** after `pressMs` (300 ms); a lift before that is the normal field tap. A hold never fires a field tap; a tap never counts as a breath.
- A cycle **counts** when the finger was down for at least `needIn` (50%) of **in** and at least `needHold` (50%) of **hold**. Out is not checked.
- Every 4 counted cycles (`per`) one dream star rises from Puff and glides into the jar (2 s, the existing catch sound). At most 3 a night (`maxStars`), so a player who follows every set gets exactly one star per set.
- After each counted cycle a tiny wool mote rises 12 px from Puff and fades over 3 s. That is the only "well done".

### 3.4 TUNE numbers (`BB.TUNE.puff`, in `js/core.js`)
```
puff: {
  x: 65, y: 232, w: 34, h: 18,          // foreground spot below the fence (canvas 130x267); s = 1 is this size
  start: 0.08,                          // p the guide starts
  inMs: 4000, keepMs: 7000, outMs: 8000, // one 4-7-8 cycle = 19 s (keep = the hold phase)
  sets: [                               // the fade
    {n: 4, tempo: 1.0, count: true,  cues: ['in', 'hold', 'out'], ring: 1.0, buzz: true},
    {n: 4, tempo: 1.0, count: false, cues: ['hold'],              ring: 0.7, buzz: false},
    {n: 4, tempo: 1.1, count: false, cues: [],                    ring: 0.4, buzz: false}
  ],
  restMs: 40000, restIn: 3000, restOut: 4000,  // between sets: Puff breathes on its own, no ring, no input counted
  driftIn: 4000, driftOut: 6000, driftRing: 0.4, ringEnd: 0.95, swellEnd: 0.80,
  idleIn: 3000, idleOut: 4000,          // before the guide and on the pick screen
  swell: 0.12, ringR0: 14, ringR1: 22, ringA: 0.35, glowA: 0.25, glowIn: 1000,
  pressMs: 300, needIn: 0.5, needHold: 0.5, // press > pressMs = a hold; coverage needed to count a cycle
  per: 4, maxStars: 3,
  moteMs: 3000, moteRise: 12,
  buzzIn: 8, buzzOut: 4,                // ms, Android only, set 1 only: start of in (while held) and start of out (let go)
  cueA: 0.5, countA: 0.45
}
```
Jar pace: today's dream stars give 4-10 a night. Puff adds at most 3, so a 20-min night that catches everything fills the 24-star jar in about 2.7 nights instead of 4 (the Director's pick).

### 3.5 view and events
- `view.puff = {x, y, s, state 'idle' | 'in' | 'hold' | 'out' | 'rest' | 'drift' | 'curl', ph 0..1 (progress in that phase), a, ring 0..1, glow 0..1, held bool, cue 'in' | 'hold' | 'out' | null, count n | null, motes [{x, y, a}]}`.
- Events: `puff {state, set}` at each phase start (sound, buzz), `breath {n}` per counted cycle, `special {kind: 'puff'}` when set 1 starts (tour), `catch {kind: 'puff', n: 1}` for the star.
- `B.night.hold(down, x, y, now)`: `play.js` calls it with `true` once a press passes `pressMs`, `false` on lift.

### 3.6 Save fields (`bb_save`)
- `breaths`: lifetime counted cycles (never shown at night).
- `comfort.puff`: `true` by default (the Director's pick). Off: Puff just sleeps (idle breathing), no sets, no stars from it.
- `toursSeen` gains `'puff'`. Old saves load with `breaths: 0`, `comfort.puff: true`.

### 3.7 Comfort settings and the black screen
- **Dimmer:** Puff, ring, glow, motes, digits and cue words multiply by `view.dimmer`.
- **Always-night:** sets start at p 0.08 as usual; Puff uses the night palette from the first frame.
- **Breathing hops:** on: during sets the hop locks to the cycle (one sheep per 19 s: the hop at the top of **in**, the landing tok at the start of **out**); in rests and drift it follows 9.4 as today. Off: sheep keep their curve. Sheep counts change only for players who turn it on.
- **Sound level:** the swells follow `setVol` and `setLevel`, at 30% of the pad. Muted: the guide still works by sight (and buzz in set 1).
- **Black screen:** unchanged. Input stops at p 0.55, long before black; a thumb still down at black doesn't wake it (the lock needs a fresh press after its 10 s ignore, then a 2 s hold). Puff curls (`state 'curl'`) in the ending and fades with the scene.

### 3.8 Words for Wren (`js/content.js`, night words style, text-plan 6)
| Key | Use | Draft |
|---|---|---|
| `puff.name` | the sheep's name (tours, comfort sheet) | Puff |
| `puff.hint` | first night only, 8 s at the start of set 1 | Hold while Puff breathes in |
| `puff.in` | cue, set 1 | Breathe in |
| `puff.hold` | cue, sets 1 and 2 | Hold |
| `puff.out` | cue, set 1 | Let go, breathe out |
| `puff.toggle` | comfort sheet toggle label | Breathe with Puff |
| `puff.about` | one-line comfort sheet description | A 4-7-8 breath to help you drift off |

Count digits (set 1) are plain numbers, no key needed. Wren may reword; keep cues to 1-4 words and calm.

### 3.9 Sound for Sol (`js/sound.js`, `B.sound.puff(state, ms)`, called on each `puff` event)
- **in** (4 s): an airy filtered-noise swell rising, low-pass 400 to 900 Hz, gain 0 to the swell level.
- **hold** (7 s): the noise settles to a soft steady low hum (a quiet pad note, A2 or E3, no tremolo, nothing above 1 kHz); very slow 1 s fade in so the change is barely heard.
- **out** (8 s): a long falling sigh, low-pass 900 to 300 Hz, gain to 0, ease-out (the longest, softest sound of the cycle).
- **rest / drift:** a much fainter version of in and out only (no hum), fading to silence by `swellEnd` (p 0.80).
- All at 30% of the pad, under the hop tok. Tempo 1.1 in set 3 just stretches each swell.

### 3.10 Art for Mira (`js/puffart.js`, new file)
`BB.art.puff(ctx, x, y, s, phase, state, t)`: x, y = bottom centre in logical px; s = scale (1 = 34×18); phase 0..1 = progress in the state; state as in 3.5; t = ms clock for small idle motion. Ring, glow and alpha come in an optional 8th argument `o = {a, ring, glow, held, dim}` (Theo confirms the shape).
- **Puff lying down:** a big round sheep curled on the grass, side view facing right, legs tucked, eyes shut, nightcap on (the bobble resting on the grass), cosy cartoon style matching the v2.2 look; dusk rim light like the other sheep while p < 0.35.
- **in:** body grows to 1.12× tall and 1.06× wide by `phase` 1 (ease in-out sine), ears lift 1 px, cap bobble rises.
- **hold:** full and still; a soft round glow behind Puff (alpha `glowA`, a warm cream at dusk, a moonlit lilac at night), breathing very slowly ±2% so it never looks frozen.
- **out:** body sinks back; a tiny wool-puff breath cloud leaves the mouth at about phase 0.2, drifts 6 px and fades by phase 1; cheeks a little round.
- **idle / rest / drift:** small natural breathing (±3%), no glow.
- **curl:** the ending: tucks tighter over 2 s, matching the fence sheep's curl.
- **ring:** a soft ellipse on the grass under Puff (r from `ringR0` to `ringR1`, alpha `ringA × o.ring`); slightly warmer fill while `o.held`.
- **Pick screen:** Puff idle in the same spot. **Comfort sheet:** a small Puff icon for the toggle.
- Nothing brighter than the moon; obeys section 3 of game-design.md after p 0.55.

### 3.11 Files and order
| Who | File | Work |
|---|---|---|
| Theo (lead) | `js/core.js` | `TUNE.puff`, save fields and migration, view doc; confirm the `BB.art.puff` options shape |
| Programmer | `js/game/night.js` | set/rest/drift clock, `hold()`, counting, stars to the jar, `puff` events, breath-hop lock |
| Programmer | `js/ui/play.js` | press vs tap (300 ms), `hold()`, cue words, count digits, tour, buzz; calls `BB.art.puff` |
| Mira (Pixel Artist) | `js/puffart.js` (new; add to `index.html` after `art.js`) | 3.10 |
| Wren (Writer) | `js/content.js` | 3.8 |
| Sol (Sound) | `js/sound.js` | 3.9 |
| Bea (QA) | `tools/sim/nightsim.js`, `tools/tests/` | no input after 0.55; ≤ 3 stars a night; a hold never fires a tap; sheep counts unchanged with breathing hops off; 390×800 shots in set 1 in/hold/out, a rest, drift |

### 3.12 What can go wrong
- **The 7 s hold feels hard** (air hunger, anxious players): only half the hold must be covered to count, nothing reacts to an early lift, only 12 guided cycles in total, and the toggle turns it off.
- **Thumb tiredness:** a hold of 11 s per cycle; the out-breath and the 40 s rests are breaks.
- **Hold vs tap:** fixed 300 ms split.
- **Short nights cut set 3:** by design; the cycle running at p 0.55 plays out hands-free.
- **iPhone has no buzz:** sound and ring carry the guide.
- **Jar fills faster:** at most 3 more stars a night; `maxStars` is the knob.

# Baa-ck to Bed: Sleep v2, one breathing night

Gus's second hand (Game Designer), 23 Dec 2026, on Build 21. The Director: "Now make the sleeping part 10x better! Make the breathing exercise alot better and intuitive! Make some smooth animation and think of a good way of doing it for someone going to sleep!"

This replaces `docs/puff-routine.md` and section 3 of `docs/sleep-play.md` wherever they differ. Unchanged decisions: Puff, 4-7-8, on by default, one sheep per breath, up to 3 jar stars, skippable, cozy cartoon look, Back top left, night fps cap 30/20. No health claims in any words.

## 1. What's wrong today (played by touch at 390×800, Build 21)

| Suspicion | Verdict | What I saw |
|---|---|---|
| Bright number and words keep eyes open and the head counting | **Yes** | A 54 px countdown (4…1, 7…1, 8…1), a 30 px phase word, a pad label and 12 dots. That is four things to read every phase, and counting backwards is mental work. |
| You must watch to know when to lift | **Yes** | The only "let go" cues are the word, the label and the pad's edge going dashed. The out-sigh sound starts, but nothing sharp marks the moment. With eyes closed you can't tell when hold ends. |
| A 7 s hold is hard for beginners | **Partly** | Fine for most, but lifting early *pauses* the breath (frozen Puff, dimmed number, pulsing pad). That is a hidden fail state: the game waits for you to do it right. |
| Same intensity from first breath to last | **Yes** | All 12 breaths have the same bubble, pad and words. Set 3 only dims the number. |
| The jump from the routine to counting is abrupt | **Yes, and worse** | After 4 minutes of a dark veil, Skip or the last breath lifts the veil and the screen jumps to the **bright pink sunset** with a green field. The brightest moment of the night comes right after the calmest part. |
| Four minutes of precise thumb work wakes you up | **Yes** | Each touched breath needs 11 s of held thumb, timed to the screen, 12 times, plus 10 s rests that break the flow. |

Also:
- The routine and the night are two different screens (a big Puff in a bubble, then a small Puff in a corner, with a curl-and-fly between them).
- The sheep stand still for 4 minutes, so "one sheep per breath" isn't happening.
- The hold "pause" with eyes closed means silence that you can't explain.

## 2. The idea: your breath carries the sheep over the fence

One night, one scene, from Sleep to black. Puff lies big in the foreground grass. Your thumb rests on Puff's back. When you press, you breathe in with Puff, and the next sheep **rises** off the ground. While you hold, the sheep **floats** over the fence on a little cloud your thumb makes. As the hold ends the sheep settles down on the far side with its soft wooden **tok**: that's your cue to let go and breathe out, while the sheep wanders off and the next one walks up.

- **Taught by its shape.** The first press does something at once (Puff swells, the sheep lifts), so the link is clear on breath 1. No words, no numbers to read.
- **Eyes closed.** Each phase has its own sound: a rising air swell (in), a steady low hum (hold), a tok and then a long sigh (out). On Android a soft double buzz marks "let go".
- **Nothing can fail.** Lift early and the breath simply goes on without you. Never touch and Puff leads every breath on its own. Fall asleep at any moment and the night carries on exactly as it should.
- **It winds down.** Every breath is a little dimmer, quieter and asks a little less. After the guided breaths the hold melts away into plain slow breathing, still one sheep per breath, until the stars fade and the screen goes black.

## 3. The night, from Sleep to black

Times are for a 20-minute night; p = share of the night (the clock now starts at Sleep, see Q1).

| Time | What happens |
|---|---|
| **0 s: tap Sleep** | The pick UI fades (0.6 s). The scene dims under the **sleep veil** (5.1) to the routine's darkness and never gets brighter again. Puff, lying in the foreground, grows from s 1.0 to s 1.6 and slides up to its guide spot over 2 s. The first sheep walks to the fence and grazes. |
| **2 s: invite** | A ghost thumbprint glows softly on Puff's back, pulsing with Puff's slow idle breath. That is the whole lesson. |
| **First touch (or 8 s)** | Breath 1 starts. |
| **Breaths 1-12 (guided, about 4 min)** | 4-7-8, one sheep per breath. Each breath is a little softer than the last (section 4). |
| **After breath 12: settle** | No break. The hold melts from 7 s to 0 over 3 breaths. Puff drifts down to its sleeping spot and size (s 1.0 at y 232) over those breaths. Touch is no longer read. |
| **Drift (to p 0.95)** | Plain slow breaths (in 4.5 s, out 7 s), one sheep per breath, as the night darkens. Dream stars, golden, capless and stubborn sheep happen here (short taps) as before, starting after the guided breaths. |
| **Ending (last 30 s), black** | As today: the last sheep curls, the last star fades, the goodnight line, fade to black, the lock. |

**Skip** (top right) works at any point in the guided part. The guide fades over 3 s and Puff glides to its sleeping spot over 4 s along the same curve. The night goes straight into the settle breaths. Skip fades out with the guide.

## 4. The breathing in detail

### 4.1 One guided breath

| Phase | Length | Seen | Heard | Felt (Android) | Touched |
|---|---|---|---|---|---|
| **invite** | until you touch; at most `wait(b)` (4.2) | Puff breathes slowly on its own. The ghost thumbprint pulses on its back (breaths 1-4 only). The sheep grazes at the fence. | Only the night bed (pad, wind, birds or crickets). Nothing hurries you. | nothing | A touch anywhere on the lower half (y > 140, not Back or Skip) starts **in** at once. |
| **in** | 4 s | Puff swells. The ring around Puff grows. The sheep rises up to 22 px off the ground and moves toward the fence top. While held, a small cloud forms under the sheep and the ring is warm. | A rising air swell plus a soft low tone gliding up a fourth. | 10 ms on the touch | Hold. |
| **hold** | 7 s | Puff is still and full, with a tiny slow bob. The sheep floats across over the fence on its cloud, cap ribbon drifting. Inside the ring a soft glow fills up slowly: the only clock, and you never need to read it. In the last 1.2 s the sheep sinks to the ground. | A steady low hum (E3 and a fainter A3) that softens a little in its last second. | nothing | Keep holding (or don't). |
| **out** | 8 s | Starts the moment the sheep lands. Puff sinks and breathes a wisp from its mouth. The ring shrinks, the glow drains away, and the cloud melts. The landed sheep walks off to the right; its faint count number floats up. The next sheep walks in. | **tok** (the hop's wooden landing sound) on the first frame, then a long, falling sigh. | double buzz `[12, 90, 12]` with the tok | Let go. |

**If you lift early (in or hold):** nothing stops. The cloud thins over 0.8 s and the sheep keeps floating on the guide's timing. The breath still happens and still counts. There is no pause, no prompt and no grey state.

**If you keep holding into out:** fine. The out plays as normal. The next breath starts when you lift and press again, or after `wait(b)`.

**If you never touch:** after `wait(b)`, Puff starts **in** itself. The full breath plays with all its sounds, so an eyes-closed player can follow it. No cloud (it's the thumb's).

### 4.2 Breath by breath: less each time

Let g = guided progress, from 0 at breath 1 to 1 at the end of breath N. It is time-based and continuous, so nothing steps. Let I = intensity = `1 − 0.65 · smootherstep(0, 1, g)` (1.0 at the start, 0.35 at the end).

| Breaths | `wait(b)` (invite before the guide leads) | Ghost thumb | Ring alpha | Guide sound | Buzz | Puff |
|---|---|---|---|---|---|---|
| 1-4 | 8 s | yes | 0.55·I | (0.4 + 0.6 I) | yes | s 1.6, guide spot |
| 5-8 | 3 s | no | 0.55·I | (0.4 + 0.6 I) | yes while I > 0.6 (about breath 7) | same |
| 9-12 | 0 s (the guide leads; a touch still joins) | no | 0.55·I | (0.4 + 0.6 I) | no | starts sinking at g 0.6 |
| settle (3 breaths) | none, touch ignored | no | fades to 0 | rest level 0.4, falling | no | reaches s 1.0, y 232 |

- The **4-7-8 tempo stays 1.0** for every guided breath. Nothing ever speeds up.
- The cloud, the warm ring and the glow all multiply by I, so even holding gets visually quieter.
- The count number after each landing is the faint hop number (`hopNumA`), never the bright tap number.

### 4.3 How many guided breaths
N = 12 (3 sets of 4, so up to 3 jar stars: one per 4 breaths). On short nights there are fewer: `N = clamp(floor((len − endMs − 60 s) / 19 s), 0, 12)`. A 5-minute night gets 11 (2 stars) and a 3-minute night 7. Under 4 there is no guide and Puff just sleeps. Test nights (`?t=`) scale these times by `ts` as the other play times do.

### 4.4 The jar
A star rises from Puff after breaths 4, 8 and 12 and glides to the jar (2 s, dim, the existing catch sound at the guide level). Every guided breath counts, touched or not (Q2). `save.breaths` adds the guided breaths the player touched (lifetime, never shown at night).

## 5. Motion curves (for Kai and Theo)

All motion is a function of wall time, never of frames, so it stays smooth at the 30 and 20 fps caps. Let `ss(u) = u·u·(3 − 2u)` and `sss(u) = u³(u(6u − 15) + 10)` (smootherstep: zero speed and zero acceleration at both ends). Breath phases join with zero speed, so there are no kinks.

### 5.1 Brightness: the sleep veil
- The frame must **never get brighter** from the Sleep tap to black.
- A navy veil `#0b0d1e` covers the scene with alpha `a(t)`. It starts at `veil0` = 0.66, eased in over 1.2 s with `ss`.
- From then on: `a(t) = max(veilMin, 1 − (1 − veil0) · (Ls0 − Ln) / max(1, Ls(t) − Ln))`. Here Ls is the luma of `view.sky.mid` (B.luma) now, Ls0 its luma at Sleep, and Ln the veil colour's luma.
- So the veil only thins as fast as the sky under it darkens. It reaches 0 once the sky is darker than the veiled dusk was (about p 0.35 to 0.45). `veilMin` = 0.
- Always-night: Ls starts low, so the veil is about 0 from the start.
- The guide layer (Puff, ring, cloud) is drawn **above** the veil, at its own alphas × `view.dimmer`.

### 5.2 Puff
- **Breath fullness f** (0 to 1):
  - in: `f = sss(u)`
  - hold: `f = 1 + 0.012 · (1 − cos(2π u)) / 2` (one slow 7 s bob, starting and ending at rest)
  - out: `f = 1 − sss(u^0.85)` (a little faster at first, like a real sigh, with zero speed at both ends)
  - invite and idle: `f = 0.15 · (1 − cos(2π t / 7000)) / 2`
- **Body scale:** height × (1 + 0.12 f), width × (1 + 0.06 f), anchored at the bottom centre. Ears lift 1 px · f. Cap bobble rises 1.5 px · f.
- **Wisp on out:** leaves the mouth at u 0.15, drifts 8 px right and 3 px up with `ss`, alpha 0.5·I to 0 by u 0.9.
- **Place:** the guide spot is (65, 206) at s 1.6. The sleeping spot is (65, 232) at s 1.0. Puff moves between them with `sss(clamp((g − 0.6) / 0.4))` while guided, then finishes over the settle breaths. Skip: `sss` over 4 s from wherever Puff is.
- **Intro:** from the pick spot (65, 232, s 1.0) to the guide spot over 2 s with `sss`.

### 5.3 The ring and glow (around Puff, centre (65, 200))
- Radius `r = 22 + 12 f`, line 1 px, colour `#d8cfee`, alpha `0.55 · I`. Warm tint `#e8c8b0` mixed in by `held` (eased over 150 ms).
- Hold glow inside the ring: a radial fill, alpha `0.25 · I · u` over the hold (linear: time you can feel, not read). It drains with `1 − ss(u)` over the first 2 s of out.
- Ghost thumbprint (invite, breaths 1-4): an oval 9×12 on Puff's back at (65, 198). Alpha `0.35 · I · (0.5 + 0.5 · f_idle / 0.15)`, so it pulses with Puff's idle breath. It fades out over 0.3 s on touch.

### 5.4 The sheep (one per breath)
Path in logical px, fence at x 65, ground y 190. x is the sheep's centre; lift is height above the ground.

| Phase | x | lift | Curve |
|---|---|---|---|
| previous out (8 s) | −12 → 48 (walk in) | 0 | x by `ss`, walking legs at 2 steps/s, slowing to a stop |
| invite | 48 | 0 | grazes (head dip every 3 s) |
| in (4 s) | 48 → 58 | 0 → 22 | x `ss`, lift `sss` |
| hold, u 0 to (7 − 1.2)/7 | 58 → 74 | 22 + 1 · sin(2π u · 0.8) · (1 − u) | x `ss` over the whole hold; a soft bob that dies out |
| hold, last 1.2 s | (continues) | → 0 | lift `1 − sss(v)`, v = 0..1 over 1.2 s, lands exactly at the out start |
| out (8 s) | 74 → 142 (walk off) | 0 | x `ss`, the wobble on landing (existing nightcap wobble) |

- **Cloud under the sheep (held only):** an ellipse 16×5 at lift − 3, alpha `0.5 · I · held` (eased 150 ms in, 800 ms out).
- **Settle and drift breaths:** the same path. The hold segment shrinks with the hold (to a plain arc hop when the hold is 0). The in and out lengths follow the drift breath. Never faster than the old curve: `cycle = max(curve(p), breath)`.

### 5.5 Settle breaths (after N)
Breath j = 1, 2, 3, then drift:
- in = 4 s → 4.5 s
- hold = 7 · (1 − ss(j/3)) s
- out = 8 s → 7 s

These are eased by `ss(j/3)`. The drift breath is in 4.5 s, out 7 s (11.5 s). From p 0.8 it slows to in 5, out 8 (13 s) with `ss`. Puff follows the same breath at idle size (f × 0.6).

## 6. Sound (Sol, `js/sound.js`)
`B.sound.puff(phase, ms, level)` stays; the changes:
- **in:** keep the air swell (400 → 900 Hz). Add a soft sine at 165 Hz gliding to 220 Hz over the in (`level × 0.02`), so "in" is clear with eyes closed.
- **hold:** keep the E3/A3 hum. Over its last 1 s, ramp it down to 60%, so the change to out is expected.
- **out:** at the first moment play the **hop tok** (`hop()`, at the guide level, not quieter than a normal dusk hop), then the sigh as now. The tok is the "let go" cue for eyes-closed players.
- **invite:** no new sound. No sound on touch: the in swell starting *is* the reply.
- **Level:** every guide sound × `(0.4 + 0.6 I)`, then × the comfort level and `setLevel`. The settle and drift breaths use `'rest'` at 0.4, fading out by p 0.8 (as now).
- **Remove:** the `counted` two-note chime (it is bright and says "score"). The jar star keeps the low `catch`.
- **Hidden page:** when it comes back, don't replay missed swells. Pick up from the current phase only.

## 7. Art (Mira; Kai for the motion)
- **`js/puffart.js`:** `BB.art.puff(ctx, x, y, s, phase, state, t, o)` stays. New:
  - `o.f` (fullness 0..1 from 5.2) overrides the built-in swell so night.js owns one curve;
  - the out wisp from 5.2;
  - a ghost thumbprint (`o.thumb` alpha) drawn on the back;
  - a warm ring tint by `o.held`.
  - s up to 1.6 must stay crisp (cache keys per s step of 0.1).
- **`js/art.js`:**
  - a **floating sheep** pose: legs tucked, cap ribbon trailing back, for lift > 4;
  - a **small cloud** sprite (16×5, soft, `#d8cfee` at night, cream at dusk) drawn under it;
  - a **grazing** head dip.
  - The ring and glow can stay in `play.js` (cheap arcs).
- **Remove** from the night: the bubble disc, the dashed full mark, the timer arc, the thumb pad, the dots and the countdown.

## 8. Words (Wren, `js/content.js`)
- No words during breaths.
- Drop `puff.in`, `puff.hold`, `puff.out`, `puff.pad`, `puff.keep`, `puff.letgo` and `puff.bye` from the night (keep the keys in case the Director wants them back, Q3).
- Keep `puff.skip` "Skip".
- The night hint "Tap softly, if you like" moves to after the settle (it's about the field tap).

## 9. TUNE (`BB.TUNE.puff`, replaces the routine block)
```
puff: {
  guide: true,                              // v2: the guide is part of the night; the clock starts at Sleep
  N: 12, per: 4, maxStars: 3, cycleMs: 19000, minN: 4, tailMs: 60000,   // N = clamp(floor((len - endMs - tailMs) / cycleMs), 0, N); < minN: no guide
  inMs: 4000, keepMs: 7000, outMs: 8000,    // 4-7-8, tempo 1.0, never faster
  wait: [8000, 8000, 8000, 8000, 3000, 3000, 3000, 3000, 0, 0, 0, 0], // invite before the guide leads, by breath
  Imin: 0.35, buzzI: 0.6,                   // intensity at the end of the guide; buzz while I > buzzI
  buzzTouch: 10, buzzOut: [12, 90, 12],
  veil0: 0.66, veilIn: 1200, veilMin: 0, veilCol: '#0b0d1e',
  guideSpot: {x: 65, y: 206, s: 1.6}, sleepSpot: {x: 65, y: 232, s: 1.0}, introMs: 2000, sinkFrom: 0.6, skipMs: 4000, skipFade: 3000,
  swellH: 0.12, swellW: 0.06, holdBob: 0.012, idleF: 0.15, idleMs: 7000, outPow: 0.85,
  ring: {x: 65, y: 200, r0: 22, r1: 34, a: 0.55, warm: '#e8c8b0', glowA: 0.25, drainMs: 2000},
  thumb: {x: 65, y: 198, rx: 4.5, ry: 6, a: 0.35, upTo: 4},
  sheep: {xWait: 48, xIn: 58, xHold: 74, lift: 22, bob: 1, landMs: 1200, cloud: {w: 16, h: 5, a: 0.5, inMs: 150, outMs: 800}},
  settle: {n: 3, in1: 4500, out1: 7000}, drift: {in: 4500, out: 7000, in2: 5000, out2: 8000, slowFrom: 0.8},
  wisp: {at: 0.15, dx: 8, dy: 3, a: 0.5},
  hitY: 140                                 // the whole lower half is the breath pad (minus Back and Skip)
}
```
Removed: `routine`, `R` (bubble, arc, word, count, dots, pad), `sets`, `restMs`, `waitMs`, `lostMs`, `pressMs`, `curlMs`, `toCornerMs`, `byeMs`.

`view` adds `guide {b, N, ph 'intro' | 'invite' | 'in' | 'hold' | 'out' | 'settle' | 'drift', u, f, I, held, g}`; `view.rt` goes. `view.sheep` adds `lift` and `cloud`. Events: `puff {state, ms, b, I}`, `breath {n, touched}`, `catch {kind: 'puff'}`.

## 10. Edge cases
- **Thumb lifted mid-breath:** the breath goes on and counts (4.1). The cloud fades over 0.8 s.
- **Thumb never lifted:** the out plays anyway. Then the guide waits for a lift and a new press, up to `wait(b)`, and then leads. A thumb resting on the screen all night is harmless.
- **No touch at all:** the guide leads every breath after `wait(b)`. The night is identical apart from the cloud.
- **Short taps during the guide:** they count as a touch (they start a breath if inviting). No field taps or ripples until the settle.
- **Screen off or tab hidden:** the guide runs on the wall clock, hands-free. On return it joins the current phase (sheep, Puff and sound at the right place, no catch-up sounds). Breaths passed while hidden count for the jar, not for `save.breaths`. The Wake Lock is re-requested as now.
- **Reload mid-night:** back to the moon screen (as now).
- **Short nights (5 min):** N = 11, 2 stars. The settle runs from about 3.8 min, then the ending at 4.5 min. Dream stars and specials are scheduled after the guide (`p0 = max(p0, pGuideEnd + 0.02)`), so they may not appear at all on very short nights.
- **Always-night:** the night palette from the first frame, the veil about 0 (5.1). The guide is the same.
- **Dimmer:** every guide alpha × `view.dimmer`.
- **Sound muted or quiet:** the guide is fully visual. Buzz follows the existing rule (on unless muted).
- **Breathe toggle off:** no guide. Puff sleeps at its spot, and the sheep follow the old curve (or the breathing-hops lock if that is on). The veil still applies for the first minute so Sleep never brightens.
- **Breathing-hops comfort:** with the guide on it is already one sheep per breath, so the toggle only matters when the guide is off.
- **Old saves:** `comfort.puff` true by default as now; `breaths` kept. Nothing new is saved.
- **Back:** as now. **Skip:** 3.
- **Black screen:** input ends with the settle, long before black. A thumb resting at black doesn't wake it (the lock needs a fresh press after 10 s).
- **Night length:** the clock now includes the guide (Q1). So a 20-min night is 20 minutes total, and the sky drift covers the breathing.
- **Sheep counts:** with one sheep per breath, a 20-min night has about 12 guided + about 85 drift sheep (about 100) instead of about 280. Numbers are flavour; the count still slips and trails off.

## 11. Build split (3+ areas, so parallel after Theo's interface)
| Who | File | Work |
|---|---|---|
| Theo (lead, first) | `js/core.js` | TUNE.puff v2 (9), `view.guide`, `sheep.lift/cloud`, events; remove the routine's TUNE |
| Programmer A | `js/game/night.js` | One clock from Sleep. Guide state machine (invite/in/hold/out by touch or `wait(b)`; no pauses). N per night length. Intensity I(g). The sheep cycle locked to the breath (5.4), settle and drift breaths, `cycle = max(curve, breath)`. Stars after 4/8/12. Specials scheduled after the guide. Remove the routine state. |
| Programmer B | `js/ui/play.js` | Touch on the lower half → `press()`. Draw the veil (5.1), the ring, glow and ghost thumb (5.3), and call `BB.art.puff` with `o.f`. Buzz. Remove the bubble, arc, pad, dots, words and countdown. Skip fades with the guide. |
| Mira + Kai | `js/puffart.js`, `js/art.js` | Section 7; Kai checks the curves in 5.2-5.4 on device at 30 and 20 fps |
| Sol | `js/sound.js` | Section 6 |
| Wren | `js/content.js` | Section 8 |
| Bea | `tools/tests/ui.js`, a sim | Frame luma never rises from Sleep to black (sample every 2 s). A lift never pauses. No touch: 12 breaths and 3 stars on a 20-min night. 5-min night: N 11. No field taps during the guide. Screenshots at invite, in, hold, out, settle and drift. |

What can go wrong:
- **The floating sheep reads as a game to aim at:** it isn't tappable, and the thumb anywhere on the lower half works.
- **The veil makes the sunset look muddy:** `veil0` is the knob (0.66 today's look; 0.5 keeps more colour).
- **Fewer sheep per night:** accepted by "one sheep per breath".
- **A 0 s wait in breaths 9-12 may feel rushed** to someone who still wants to lead: a touch during invite still starts at once, and a held thumb is never cut off.

## Questions for the Director
**Answered 23 Dec 2026 (final):** inside the minutes; every breath counts; words on the first night only (breaths 1-4); 12 breaths. Build 22 works this way.

1. **Night time:** does the breathing count inside your chosen minutes?
   - Inside the minutes (Recommended): one continuous night; 20 min means 20 min to black.
   - On top: about 4 extra minutes before the night starts.
2. **Jar stars:** which breaths earn them?
   - Every guided breath, touched or not (Recommended): falling asleep is never a loss.
   - Only touched breaths.
3. **Words:** any words during the breaths?
   - None, the shapes and sounds guide you (Recommended).
   - Only on the first breath of your first night ("Hold", "Let go").
   - Keep the phase words, but drop the countdown.
4. **Breath count:** how many 4-7-8 breaths before it melts into slow breathing?
   - 12, getting softer each time (Recommended): keeps 3 jar stars.
   - 8: shorter; 2 jar stars.
   - 4: the classic first-week amount; 1 jar star.

# Baa-ck to Bed: game design (v1 = Sleep Mode)

Gus (Game Designer), 21 Dec 2026. Built on `docs/pitch.md` and the decisions in `docs/room-notes.md`; those are final and not reopened here. Open points are marked **[Q]** and wait on the Director; build on the stated default until he picks.

## Roadmap
- **v1 Sleep Mode** (this doc): one field (meadow), one fence (picket), four moon timers, optional tap, drifting count, curled-sheep ending, black-screen lock. Unlock slots stubbed. Black-screen lock is built and proven first.
- **v2 Career Mode, Sleepy Sheep Farm**: daytime cookie-clicker idle that unlocks fields and fences for Sleep Mode (outline in section 5).

## 1. The night, screen by screen

No helper text anywhere. The only words a player ever reads are the title and the goodnight line. A first-night tour (two dim pulses: one on a moon, one on the field) is the only teaching.

**1.1 Title yawn.** Night field, dim moon, still stars. The title "Baa-ck to Bed" fades in over 2 s; the "aa" stretches wide like a yawn (1.5 s), holds, settles. One sheep sleeps under the title. Tap anywhere (or wait 4 s) to go on. The version text sits bottom right as in the scaffold.

**1.2 Pick (scene and moon).** One screen, two rows.
- Scene row: the meadow-with-picket tile, already selected (v1 has only one). Locked slots: see [Q3].
- Moon row: four moon buttons, each a moon phase: crescent 10, half 20, gibbous 30, full 45 (the full moon wears a nightcap). The minutes show as tiny dim digits under each moon. Last-used moon has a faint halo.
- Tapping a moon starts the night at once: no confirm. The same tap requests fullscreen and the screen Wake Lock (both need a user gesture).

**1.3 The night (self-winding loop).** Field, fence, moon, 12 stars. One sheep at a time walks in from the left, hops the fence (4-frame hop, soft easing, nightcap wobbles on landing), walks out right; the next enters as it leaves. Everything slows on the curve in section 2. No HUD, no clock, no buttons. Numbers appear only when the player taps (default; see [Q1]).

**1.4 Optional tap.** The whole field is one tap zone. A tap gives:
- a soft dim stardust ripple at the touch point,
- the current sheep's nightcap wobble,
- one dim number that floats up from the sheep like a sleepy bubble and fades. No narrator, no words.
- the hops slow a little (section 2).
Tapping is never needed: with zero taps the night plays out the same way, a little faster.

**1.5 Numbers drift and lose count.** The count is the number of sheep that have hopped. From 40% of the timer the shown number starts to slip: repeats, skips, steps back, trails off (section 2.3). One slip per night is that night's **signature slip** from the content list, a small collectible surprise never shown in any menu. From 90% no numbers appear at all.

**1.6 Ending (last 30 s, same for every timer).** The last sheep hops and stops on the far side; it curls into a pixel blob (4 frames over 2 s). The last star fades out slowly. The goodnight line appears letter by letter and stops mid-word; the night's pun rotates (night 1 is "Goodnight, little shee..."). Then everything fades to black.

**1.7 Black-screen lock (fallback, built first).** A browser cannot lock the phone. What we do instead:
- Canvas filled with pure `#000`; the render loop and any sound are stopped (no rAF, no timers), so the page costs no power.
- The Wake Lock is **released**, so the phone's own auto-lock turns the screen off and locks the device after its normal timeout. That is the real "lock".
- Exit fullscreen is not forced (avoids a visible jump); if the browser drops it, the page is already black.
- Input: taps do nothing for the first 10 s. After that, wake needs a deliberate gesture (default: press and hold 2 s anywhere, a tiny dim moon grows under the thumb while held; see [Q4]). Waking goes to the Pick screen, never back into the night.
- Timer is wall-clock (`Date.now()`), not frames. If the tab was hidden or the phone slept mid-night, on return the night jumps to the right moment; past the end, it shows black directly.

Platform limits (for Theo and Bea to test):
- **Wake Lock** (`navigator.wakeLock`): Chrome Android yes; iOS Safari 16.4+ yes, but unreliable in home-screen mode before iOS 18.4. It is released by the browser whenever the tab is hidden, so re-request on `visibilitychange` while the night runs. Without it, the screen may time out early; that is acceptable (the player falls asleep sooner, the timer still ends on the wall clock).
- **Fullscreen**: Android Chrome yes; iPhone Safari has no element fullscreen. Fallback on iPhone: `viewport-fit=cover`, black theme-color and safe-area padding so the browser chrome is as dark as possible. Encourage "Add to Home Screen" later (manifest with `display: fullscreen`, black background), not in v1 UI.
- We cannot control screen backlight. Brightness is handled by our palette only.

## 2. Numbers

T = timer length (10, 20, 30 or 45 min). p = elapsed / T (0 to 1). The final 30 s is the fixed ending (1.6), so the loop runs until T − 30 s.

### 2.1 Hops and taps
| Item | Value |
|---|---|
| Crossing cycle (walk in, hop, walk out) | 35% / 30% / 35% of the cycle |
| Base cycle `P(p)` | `3.0 + 4.0 · p^1.6` s (3.0 s at start, 4.3 s at 50%, 7.0 s at end) |
| Hop height | 14 px at start, eases to 9 px at p = 1 (logical pixels, canvas 130×267) |
| Tap slowdown | each counted tap ×1.03 on the cycle (`tapMul = 1 + 0.03 · taps`) |
| Tap cap | 15 counted taps (`tapMul` max 1.45) |
| Tap cooldown | a tap counts for slowdown at most once per 1.5 s; faster taps still ripple and show a number |
| Cycle cap | `P(p) · tapMul` never above 9.0 s |
| Taps in the ending (last 30 s) | ripple only, no number, no slowdown |
| Taps on black | ignored (except the wake gesture) |

Sheep per night (sim of the curve above; tap cap = all 15 taps used early):

| Timer | No taps | Max taps |
|---|---|---|
| 10 min | 138 | 96 |
| 20 min | 280 | 194 |
| 30 min | 421 | 292 |
| 45 min | 633 | 439 |

### 2.2 Floating numbers and ripple
| Item | Value |
|---|---|
| Number size | 3×5 pixel digits (1 logical px stroke) |
| Rise | 18 px over 3.5 s, ease-out; from p > 0.6, 5 s and a sideways drift of ±4 px |
| Opacity | starts 0.55 × dim(p), fades linearly to 0 |
| Max numbers on screen | 3 (oldest fades out faster if a 4th comes) |
| Stardust ripple | ring grows 2 to 12 px over 1.2 s, opacity 0.35 to 0 |
| Nightcap wobble | ±2 px, 3 swings, 0.9 s |

### 2.3 Drift and count-slips
| p | Slip chance per shown number |
|---|---|
| 0 to 0.4 | 0% (exact count) |
| 0.4 to 0.6 | 8% |
| 0.6 to 0.8 | 20% |
| 0.8 to 0.9 | 35% |
| 0.9 to 1 | no numbers shown |

Slip kinds (weights): repeat the last number 30; skip ahead +2 or +3 25; step back 1 to 3 15; trail off (first digit only, e.g. "4", then nothing) 15; stretch (a digit doubled with a gap, "44 4") 15. The true count keeps rising underneath; a slip only changes what is shown, and the next number starts from the slipped value (the count really gets lost). The first slip after p = 0.5 is the night's signature slip, picked in order from the content list (new one each night, wraps after all are seen).

### 2.4 Dimming and fade timings
| Item | Value |
|---|---|
| Scene dim `dim(p)` | `1 − 0.45 · smoothstep(0.3, 0.9, p)` (1.0 to 0.55) |
| Stars | 12; from p = 0.6 to 0.95 they fade one by one, each over 4 s |
| Ending T−30 s | last sheep enters; no new sheep after it |
| T−24 s | sheep stops past the fence and curls (4 frames, 2 s) |
| T−18 s | last star fades over 6 s |
| T−12 s | goodnight line: one letter every 0.25 s, opacity max 0.35, stops mid-word, holds |
| T−4 s | whole scene fades to `#000` over 4 s (ease-in) |
| T | black lock (1.7) |
| Title yawn | fade-in 2 s, yawn stretch 1.5 s, auto-advance 4 s |

## 3. Darkness rules
- **No white, no near-white.** Every colour in every palette has max(R, G, B) ≤ `0x70` and sits on the indigo side (B is the largest channel). The moon is the brightest object and may use the ceiling; the rest of the scene stays at max channel ≤ `0x50`.
- Text and digits: indigo-grey `#4a4e7a` at most, always drawn with opacity ≤ 0.55 (numbers) or ≤ 0.35 (goodnight line).
- Background is `#0b0d1e`; the ground `#141834`. Black lock is `#000`.
- **No flashes**: no pixel's brightness may rise faster than 20% of the ceiling per 100 ms; nothing full-screen ever brightens. Fades in are always ≥ 0.5 s.
- **Few things move**: at most one sheep, 3 numbers, 1 ripple and the nightcap at a time. Stars do not twinkle; they only fade out.
- Each future field (meadow, hilltop, pond) has its own palette inside these limits. The palette check is a test (a sim reads `BB.PAL` and fails any colour over the ceiling).

## 4. Saved data and v2 stubs
localStorage key `bb_save`:
`{v: 1, nights, lastMins, punIdx, slipIdx, sel: {field, fence}, unlocked: {fields: ['meadow'], fences: ['picket']}}`
- `nights` counts finished nights (reached black). Pun and signature slip indices advance only on a finished night.
- Catalogue `BB.CATALOG = {fields: [{id, pal, cost}], fences: [{id, cost}]}`; v1 lists meadow and picket with cost 0 and hilltop, pond and two fences with `cost: null` (stubbed, not built).
- `BB.unlocks.has(kind, id)` and `BB.unlocks.list(kind)` are the only things Sleep Mode asks. Career Mode will later write `unlocked`; Sleep Mode never shows wool, costs or progress.

## 5. Career Mode: Sleepy Sheep Farm (v2, outline only)
Daytime only: reached from the title, never from the night. Tap the flock for wool; idle gains build while away (capped); wool unlocks fields and fences, which then appear in Sleep Mode's scene row. No shop or currency ever appears in Sleep Mode. To spec in v2: economy curve, idle cap, offline gains, and a "don't open the farm after the moon is picked" rule.

## 6. Build plan

Theo (Programmer, lead) writes the shared interface first, `js/core.js`:
- `BB.TUNE`: every number in section 2 (one object; nothing hard-coded elsewhere).
- `BB.night`: `start({mins, field, fence, now})`, `tick(now) → view`, `tap(x, y, now)`, `stage()` returns `'title' | 'pick' | 'run' | 'end' | 'black'`.
- `view` shape: `{p, dim, stage, sheep: {x, y, frame, curl, wobble}, nums: [{x, y, text, a}], ripples: [{x, y, r, a}], stars: [{x, y, a}], line: {text, a}, fade}`.
- Events: `BB.on(name, fn)` / `BB.emit(name, data)` for `hop`, `tap`, `stage`, `black`.
- `BB.save.get()` / `BB.save.set(obj)`, `BB.unlocks`, `BB.CATALOG`.

Then in parallel (different files):
| Who | Files | Work |
|---|---|---|
| Programmer A | `js/game/night.js`, `js/game/lock.js` | night clock, curve, taps, drift, ending; Wake Lock, fullscreen, visibility, black lock (first) |
| Programmer B | `js/ui/title.js`, `js/ui/pick.js`, `js/ui/play.js`, `js/main.js` | screens, input, render loop that draws a `view` via `BB.art` |
| Programmer C + Mira (Pixel Artist) | `js/art.js` | `BB.PAL`, sprites (sheep 4-frame hop and curl, nightcap, fence, moons, stars, digits), `BB.art.draw(ctx, view)` |
| Wren (Writer) | `js/content.js` | `BB.TEXT = {title, puns: [], slips: []}`: goodnight puns (all trail off mid-word), signature slips as data (`{kind, shown}`) |
| Sol (Sound), only if [Q2] says yes | `js/sound.js` | ambient loop with `BB.sound.setLevel(dim)`, silent on black |
| Bea (QA) / Theo | `tools/sim/nightsim.js`, `tools/tests/` | sheep counts per timer, palette ceiling check, black-screen and wake-lock tests at 390×800 |

Risks: Wake Lock missing or dropped (handled: wall clock, re-request); iPhone has no fullscreen (dark chrome instead); a bright sprite slips in (palette test); a player wakes the screen by accident in bed (10 s ignore plus hold-to-wake).

## 7. The Director's answers (21 Dec 2026, final)
- Numbers: a very faint number on every hop, brighter when you tap (this replaces "only on tap" above).
- Sound: a soft ambient loop that fades out with the timer, with a mute icon.
- Locked field and fence slots: hidden until Career Mode exists.
- Waking the black screen: press and hold for 2 s.

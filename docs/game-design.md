# Baa-ck to Bed: game design (v1 = Sleep Mode)

Gus (Game Designer), 21 Dec 2026. Built on `docs/pitch.md` and the decisions in `docs/room-notes.md`; those are final and not reopened here. Open points are marked **[Q]** and wait on the Director; build on the stated default until he picks.

## Roadmap
- **v1 Sleep Mode** (this doc): one field (meadow), one fence (picket), four moon timers, optional tap, drifting count, curled-sheep ending, black-screen lock. Unlock slots stubbed. Black-screen lock is built and proven first.
- **v1.1 Sunset and gentle play** (section 8): sunset, dream-star jar, golden sheep and constellations shipped in Build 6; capless and stubborn sheep shipped in Build 8 (v1.2).
- **v1.2 Readable dusk, capless and stubborn sheep** (9.1, 9.3): shipped in Build 8. 9.2 bigger sheep dropped (the Director kept the size); 9.8 content pack not picked yet.
- **v1.3 Comfort and a growing flock** (sections 9.4–9.7): comfort gear (dimmer, always-night, breathing hops, sound level), growing flock, moon calendar and cream dusk numbers shipped in Build 9.
- **v1.4 Polish for Beta** (9.8): content pack (6 constellations, 10 goodnight lines, 10 count-slips) and pre-Beta fixes shipped in Build 12.
- **v2.1 Farm rework** (section 11, shipped Build 14, 22 Dec 2026): a bright, real idle game: tap the whole flock with combo and crits, 8 helpers with milestones, upgrades, quests, farm levels, 63 badges, golden sheep and day/night events on the real clock, a daily basket tied to finished nights, and seasons that cycle as a calendar (no prestige). No farm lock after a moon pick. Layout by Uma in `docs/ux-rework.md`. Night panels turn navy after dusk (the Director, 22 Dec 2026).
- **v2.2 Cozy cartoon look** (shipped Build 17, 22 Dec 2026): the whole game in a smooth cartoon style at full phone detail (the Director's pick), 107 cozy icons on a sharp UI layer (`js/ui2.js`, `js/icons.js`), Uma's intuitive-UI fixes in `docs/cozy-ui.md`, rounded font, tap-to-cycle speaker, combo meter only while tapping, field arrows. Frame-rate pass with layer caching.
- **v2.2b Words everywhere** (shipped Build 18, 22 Dec 2026): text on every screen (the Director, replacing the no-text rule), plan in `docs/text-plan.md`, words in `B.TEXT.ui`; night back button (hold to quit, no credit); louder default volume; night capped at 30/20 fps with cached sprites. Next: Breathe with Puff (`docs/sleep-play.md`, 4-7-8), then v2.3 Steady goals (section 12), then the launch pass.
- **v2.2c Breathe with Puff + v2.3 Steady goals + Launch** (shipped Build 19, 22 Dec 2026, LAUNCHED): Puff guides 4-7-8 breathing (on by default, up to 3 jar stars, one sheep per breath; `docs/sleep-play.md`); section 12's 6 night extras, dyes, quest fixes, stone wall 1.5k; 1 hr and Custom (5-120 min) nights; app icon and manifest; public at https://aranassimi-tech.github.io/baa-ck-to-bed/. Next on the roadmap: v2.4 Good morning (morning card approved), v2.5 Festivals, v3 New lands, v3.1 Share and ritual.
- **v2.3b Puff bedtime routine** (shipped Build 20, 23 Dec 2026): Puff now opens the night as a guided routine (`docs/puff-routine.md`): 12 breaths of 4-7-8 with a big Puff, bubble, countdown and thumb pad; skippable, and hands-free after 20 s untouched.
- **v2.3c Main menu, cleaner Game, clearer mechanics** (shipped Build 21, 23 Dec 2026): side-by-side main menu, a simpler Sleep Mode menu, wake to Sleep Mode (`docs/menu-declutter.md`); goal ribbon, morning card, helper gains, income rows, 23 badges, lucky dream sheep, no scarves (`docs/mechanics-review.md`). "Game" is the farm, "Sleep Mode" is the night. Left over: the dye tour.
- **v2.3d One breathing night** (Build 22, 23 Dec 2026): the breathing carries each sheep over the fence, followable with eyes closed, softer every breath, then hands-free; the frame never brightens after Sleep. Spec: `docs/sleep-v2.md` (replaces `docs/puff-routine.md`).
- **v2.3e Puff breathes with you** (Build 23, 24 Dec 2026): after "still confusing", three guides were built and tested in the studio Lab; the Director rated this one 5 of 5. Puff shows one breath, follows your thumb for three (press = in, let go = out), then leads you into 4-7-8 as the hold grows from 2 to 7 s. No press needed, words on the first two breaths every night. Spec and test results: `docs/breath-v3.md` (replaces the guide in `docs/sleep-v2.md`).
- **v2.3f Sheep jump with your breath** (Build 24, 25 Dec 2026): one sheep per breath from the first breath to the last. It rises as Puff fills, floats over the fence while you hold and lands as you breathe out, then the next one walks up. The hop sound plays at the landing. Puff fades in his place at the hand-over. `docs/breath-v3.md` As built.
- **v2.3g Every sheep gets over** (Build 25, 28 Dec 2026): a very short breath still takes its sheep over the fence, in a small hop (the Director's pick).
- **v2.3 Steady goals** (section 12, spec 22 Dec 2026, the Director's pick after the Build 17 review): six small night extras fill days 11-29, a smoother prize ladder (stone wall 1.5k), quest fixes, a guaranteed first event and a time-to-goal estimate. Next after it: v2.4 Good morning (the morning icon card).
- **v2 Career Mode, Sleepy Sheep Farm** (section 10): shipped in Build 13 on the recommended answers; open questions wait on the Director. Daytime cookie-clicker idle that unlocks fields and fences for Sleep Mode. Outline in section 5; full spec in section 10 (22 Dec 2026). The Director's order is that v1 polish reaches Beta first, then v2 is built.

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
- **Dusk exception** (section 8.1): from p = 0 to 0.55 the sky, sun, ground tint and golden sheep may break the two rules above, inside the limits in 8.1.3. From p = 0.55 to the end every colour obeys this section again.
- **Few things move**: at most one sheep, 3 numbers, 1 ripple and the nightcap at a time (section 8 adds at most 1 dream star and 1 falling nightcap). Stars do not twinkle; they only fade out.
- Each future field (meadow, hilltop, pond) has its own palette inside these limits. The palette check is a test (a sim reads `BB.PAL` and fails any colour over the ceiling).

## 4. Saved data and v2 stubs
localStorage key `bb_save`:
`{v: 1, nights, lastMins, punIdx, slipIdx, sel: {field, fence}, unlocked: {fields: ['meadow'], fences: ['picket']}}`
- `nights` counts finished nights (reached black). Pun and signature slip indices advance only on a finished night.
- Catalogue `BB.CATALOG = {fields: [{id, pal, cost}], fences: [{id, cost}]}`; v1 lists meadow and picket with cost 0 and hilltop, pond and two fences with `cost: null` (stubbed, not built).
- `BB.unlocks.has(kind, id)` and `BB.unlocks.list(kind)` are the only things Sleep Mode asks. Career Mode will later write `unlocked`; Sleep Mode never shows wool, costs or progress.

## 5. Career Mode: Sleepy Sheep Farm (v2, outline only)
Daytime only: reached from the title, never from the night. Tap the flock for wool; idle gains build while away (capped); wool unlocks fields and fences, which then appear in Sleep Mode's scene row. No shop or currency ever appears in Sleep Mode. Full spec: section 10.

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

## 8. Sunset and gentle play (v1.1)

Gus (Game Designer), 21 Dec 2026. The Director's order: "Instead of it always being night, it should be a slow sunset! Also add more gamified interaction or something." Sections 1-7 stay true except where this section says so. Default picks are marked; they wait on the Director's questions.

### 8.1 A slow sunset

**8.1.1 What the player sees.** The pick screen already shows the dusk sky (the p = 0 stop), so starting a night is seamless. The sun sits half below the left horizon, the sky is a warm dim band of orange under purple, the moon is a faint pale disc low on the right. Over the timer the sun sinks, the orange drains into purple, the stars come out one by one, the moon climbs to its usual spot, and the field turns into the indigo night of build 4. Then the existing wind-down runs unchanged: stars fade (0.6-0.95), the ending (last 30 s) and the black lock.

**8.1.2 Keyframes** (p = share of the timer; colours are palette values before `dim(p)`, which still applies as in 2.4). The sky is three bands: zenith (y 0-60), middle (60-110), horizon (110-150, plus the existing dithered haze down to the ground). Each band is a flat colour with a 2-row checker dither at its edges (pixel art, no smooth gradient).

| p | Stage | Zenith | Middle | Horizon | Ground tint | Rim light | Luma max |
|---|---|---|---|---|---|---|---|
| 0.00 | Dusk | `#3a2448` | `#5a2e40` | `#7a3c28` | `#2a1c2c` | `#6a3a30` | 0x48 |
| 0.15 | Afterglow | `#2a1c40` | `#48243c` | `#6a3028` | `#241a2e` | `#5a3030` | 0x3c |
| 0.35 | Blue hour (purple) | `#1a1634` | `#2a1a3c` | `#3e2034` | `#1c1834` | none | 0x28 |
| 0.55 | Night | `#0e0f24` | `#12122a` | `#1a142c` | `#161834` | none | 0x19 |
| 0.80 | Deep night | `#0b0d1e` | `#0d1024` | `#0d1024` | meadow `ground` | none | 0x19 |
| 0.80-1 | as build 4 | meadow `sky` | meadow `skyLo` | meadow `skyLo` | meadow palette | none | |

- Between stops: linear RGB mix with `smooth(a, b, p)` easing. The art recomputes the sky colours at most once per second (no visible stepping: the fastest channel change, 10-min night, is about 0.3 per second).
- "Ground tint" replaces `ground`; `groundLo`, `grass`, `hill` and `fence*` are mixed toward it by the same share (hill 60%, grass 40%, fence 30%) so the field reads as a dark silhouette against the warm sky.
- Luma is Rec. 709 (`0.2126 R + 0.7152 G + 0.0722 B`). For scale: build 4's moon `#5a5c6e` has luma 0x5d. **Nothing in the dusk is brighter than today's moon.**

**8.1.3 Darkness-rule exceptions (explicit).** Only while p < 0.55, and only for these keys: `sky*`, `sun*`, the ground tint, `rim`, `gold*` (8.2.2).

| Rule | Build 4 (section 3) | Dusk exception |
|---|---|---|
| Max channel | 0x70 (moon), 0x50 (scene) | **0x80** for `sunCore` only; 0x7a for every other key |
| Blue largest | always | not needed; instead **blue ≤ 0x48** for every key |
| Green | no limit | **green ≤ 0x4a** (stops orange drifting to yellow) |
| Luma | none | **≤ 0x50** for every key (sun core 0x4b, horizon 0x48) |
| Over time | | luma of every key never rises between stops; one channel may rise only while luma falls (the orange-to-purple turn, horizon blue 0x28 to 0x34) |
| p ≥ 0.55 | | every colour back under section 3; the palette test checks both sets |

The brightest point of the whole night is the first frame of dusk. Starting from the pick screen at dusk, nothing ever gets brighter.

**8.1.4 The sun.** Disc r = 8, `sunCore #80401c` with a 1 px rim `sunRim #6a3020`; no rays, no glow halo. At p = 0 its centre is at (24, 150), half under the horizon line. It sinks straight down 1 px at a time and is gone by p = 0.12 (fully under the ground). From then the afterglow is only the horizon band. The pond field (later) reflects it as 3 short dim `sunRim` streaks, gone by p = 0.12.

**8.1.5 The moon.** Starts at (112, 128), alpha 0.3, colour as today. Climbs on a shallow arc to its build-4 spot (100, 42) by p = 0.5 (moves in whole pixels, about every 3 s on a 10-min night); alpha rises 0.3 to 1.0 by p = 0.45. Never brighter than today's moon.

**8.1.6 The stars.** None at p = 0. The 12 stars appear one by one from p = 0.20 to 0.50 in a fixed order (high zenith ones first), each fading in over 6 s to alpha 0.8 (no flash: well under the 20%-per-100 ms limit). They then fade out from 0.6 as in 2.4. Stars still never twinkle.

**8.1.7 The sheep.** Same wool palette all night. While p < 0.35 the sheep, cap and fence get a 1 px `rim` light on their left (sun) edge, alpha 0.6 at p = 0 easing to 0 at 0.35. After that they are moonlit as in build 4. The sheep's wool is mixed 15% toward the ground tint at p = 0 (warm dusk shade), 0% from 0.35.

**8.1.8 Sound** (Sol). A dusk layer: the build-4 wind and a very soft, low distant bird call (under 2 kHz, one call every 20-40 s), fading out from p = 0.15 to 0.35, while the crickets fade in over the same span. `setLevel(dim)` as today.

**What can go wrong.** Orange reads as "awake" if too bright: the luma cap and the luma-never-rises rule prevent it. A 10-min night sets fast (the sun is gone in 72 s): fine, the order is the same. Saved screenshots of dusk will look brighter than build 4: that is the planned exception, checked by the test.

### 8.2 Gentle play

Rules for every interaction:
- No fail state, no timer to beat, no score shown at night, no sound louder than the hop. Missing something just means it drifts away; nothing says so.
- Generous targets: at least 12 logical px radius (36 CSS px at 390 wide), growing later in the night.
- Every tap is still the field tap of 1.4 (ripple, number, slowdown, cooldown). An interaction only adds to it. Tap routing order: dream star, then the current sheep, then plain field.
- All of it lives in the warm part of the night and **stops at p = 0.55**. The last 45% is the pure wind-down of build 4: the game hands you less.
- At most one interactive thing on screen at once (one dream star, or one special sheep).
- Each is taught by a tour the first time it appears: one dim pulse on it, no words.

**8.2.1 Dream-star jar (recommended, build first).**
- A small jar sits on the ground right of the fence (8×10 px, `jar` key ≤ 0x50, a faint fill of stars inside).
- Dream stars: a tiny 3 px star drifts down from the sky on a slow zigzag (±6 px), 12 s to reach the ground (16 s after p = 0.35). Tap it (radius 12 px, 16 px after p = 0.35): it glides into the jar over 2 s and the jar's fill rises one notch. Untapped, it settles on the grass and fades over 4 s.
- Count per night: 10 min 4, 20 min 6, 30 min 8, 45 min 10; spread evenly from p = 0.10 to 0.55 with ±20% jitter (about one every 1 to 2 minutes). None after 0.55.
- The jar holds 24 stars (about 4 nights of 20-min play if you catch most). When it fills, at the start of the next night the jar is empty and a new **constellation** is in the sky: 4-6 extra stars in a sheep-world shape (sheep, nightcap, crook, moon-in-cap, fence, pillow). They appear and fade with the other stars (8.1.6, 2.4), never twinkle. After all 6, each full jar adds one plain star to the sky (cap 12 extra).
- Pick screen: the jar icon next to the moons shows its fill; tap it to drill down to a dim sky with the constellations found so far. No numbers anywhere.
- Saves: `jar` (0-23), `consts: [ids]`, `extraStars`.

**8.2.2 Golden sheep (recommended, build first).**
- At most one per night, chance 70%, at a random p from 0.10 to 0.45 (the last light of the sun; its wool is the sun's colour).
- Wool `gold #5a4428`, `goldHi #664a2c`, `goldSh #46341f` (luma ≤ 0x4e, dusk exception). Its cap is the normal cap.
- It walks at 1.6× the current cycle (the slowest sheep of the night, at least 4.8 s on screen). Tap it anywhere on its body (hit box 24×20 px) at any point of its crossing: a soft amber stardust ring, its cap wobbles, and one golden dream star floats from it into the jar worth **3** stars. Untapped, it hops and walks off like any sheep.
- Saves: `gold` (total caught; not shown) and golden stars sit at the bottom of the jar.

**8.2.3 Capless sheep (third).**
- Some sheep walk in without a nightcap: 12% of sheep while p < 0.25, falling linearly to 0% at p = 0.50 (about 8-10 on a 20-min night).
- Tap it before it reaches the fence: a cap floats down onto its head over 0.8 s and wobbles (counts as the one falling nightcap). Untapped: it walks on capless, nothing more.
- Saves: `caps` (total given). No reward in v1.1; held for Career Mode (for example, caps given unlock a fence style).

**8.2.4 Stubborn sheep (fourth).**
- 1 sheep in 30 while p < 0.45, at most 3 per night, never two in a row. It stops 6 px before the fence and sits down (2-frame plop).
- Tap it: it shakes its head and hops. Untapped: after 10 s it yawns and hops on its own. The pause is part of the slowdown; the count just waits.
- Saves: nothing. It is a moment, not a collection.

**Not proposed: a streak of nights.** A streak punishes a missed night, and missing a night's sleep game must never feel like losing. If the Director wants it, a gentle version is a moon calendar: each finished night adds a moon phase to a strip, missed days add nothing and remove nothing.

**Save shape (v: 2).** Adds `jar, consts, extraStars, gold, caps, toursSeen: []` to `bb_save`; a v1 save loads with all of them at 0 / empty.

**Recommendation:** build the **dream-star jar** and the **golden sheep** first. They share one system (stars into the jar), give the Director's "rewarding" collection with no numbers at night, and both live only in the sunset part, so the sunset and the play ship as one idea. Capless and stubborn sheep are small follow-ups.

**What can go wrong.** A player chases stars and stays awake: few of them, slow, none after 0.55. Fat-finger taps in bed: big targets, and a miss is still a normal field tap. The jar becomes a number to chase: it never shows digits and it lives on the pick screen, not in the night. Tap routing hides the field tap: it never does, every tap also counts as a field tap.

### 8.3 Build plan

Theo (Programmer, lead) first, small (`js/core.js`):
- `BB.TUNE.sky`: the keyframe table of 8.1.2 (`[{p, zen, mid, hor, ground, rim}]`), sun and moon paths, star-in times; `BB.TUNE.play`: every number in 8.2.
- `BB.darkOk(hex, cap, dusk)`: with `dusk` true, checks the 8.1.3 limits.
- `view` adds: `sky {zen, mid, hor, ground, rim, rimA}`, `sun {x, y}`, `moon {x, y, a}`, `dream [{x, y, a}]`, `jar {fill, gold}`, `sheep.kind ('plain' | 'gold' | 'capless' | 'stubborn')`, `sheep.sit`, `sheep.capDrop`.
- Events: `catch {kind}`, `special {kind}` (for the tour and sound). Save v2 migration.

Then in parallel (separate files):
| Who | Files | Work |
|---|---|---|
| Programmer A + Mira (Pixel Artist) | `js/art.js` | banded sky from `view.sky`, sun, rising moon, star fade-in, rim light, ground tint mix, golden sheep palette, dream star, jar (field and pick icon), constellation shapes, capless and sitting sheep frames |
| Programmer B | `js/game/night.js` | sky interpolation per second, sun/moon/star timing, dream-star spawns, golden/capless/stubborn scheduling, hit tests and tap routing, jar and constellation save at night's end |
| Programmer C (or B after night.js if only two) | `js/ui/play.js`, `js/ui/pick.js` | pass taps to `BB.night.tap`, tours (one pulse per new thing), jar icon and the drill-down constellation sky on the pick screen |
| Wren (Writer) | `js/content.js` | six goodnight puns for dusk nights (still trailing off), constellation ids in the order found, changes.js lines for Penny |
| Sol (Sound) | `js/sound.js` | dusk layer and crossfade to crickets (8.1.8); one soft low catch sound for a dream star (quieter than a hop, no high notes) |
| Bea (QA) / Theo | `tools/sim/nightsim.js`, `tools/tests/` | palette test with the dusk exception (luma, blue, green caps, luma never rising), dream stars and specials per timer, nothing interactive after p 0.55, 390×800 screenshots at p 0, 0.15, 0.35, 0.55 |

Order: core.js (Theo) → art, night, ui, content, sound at once → tests → Bea play-tests (this is a big build). Art and night logic only meet through `view`, so they don't wait on each other.

## 9. Improvement menu (v1.2)

Gus (Game Designer), 22 Dec 2026, after Build 7. The Director's order: "Let's discuss and design more improvements." Every idea keeps the night rules: no fail states, no fast reflexes, nothing gets brighter after dusk, nothing interactive after p = 0.55, no words in the UI (tours teach). Sizes: S = under a day for one agent, M = a few agents in parallel, L = a release of its own.

| # | Area | Idea | Size | Files |
|---|---|---|---|---|
| 9.1 | Feel | **Readable dusk.** Digits get a 1 px dark outline (`out`) while p < 0.55, so they read on the orange band without getting brighter. Dream stars get a 1 px `dust` halo, and the empty jar a visible glass edge (`jarHi`, raised to the 0x50 scene cap). Fixes Bea's note and the weak grey-blue numbers on orange. | S | `js/art.js` |
| 9.2 | Feel | **Bigger sheep.** 1.5× (16 to 24 logical px, 48 to 72 px on screen). The fence and hop height scale with it, and hit boxes grow by the same share. Answers Mira's open note. | M | `js/art.js`, `js/core.js` (TUNE geometry), `js/game/night.js` (hit boxes) |
| 9.3 | Play | **Capless and stubborn sheep.** Build 8.2.3 and 8.2.4 as specced: tap to drop a nightcap on a capless sheep; nudge a sitting sheep (it hops on its own after 10 s). Both stop at p = 0.5. | M | `js/game/night.js`, `js/art.js` (capless, sit and falling-cap frames), `js/core.js` (TUNE.play already has the slots) |
| 9.4 | Play / comfort | **Breathing hops.** An optional breath pace: from p = 0.3 the hop cycle locks to a slow breath (about 5 s in, 5 s out, stretching to 6 s and 6 s by p = 0.8), with the sheep rising on the in-breath and the tok on the out-breath. Turned on with a lungs icon on the pick screen. | M | `js/game/night.js`, `js/sound.js`, `js/ui/pick.js`, `js/art.js` (icon) |
| 9.5 | Progression | **The flock grows.** Each finished night adds one sleeping sheep around the title and pick scene (up to 12, then they wear rarer caps: striped, golden, star). It shows nights played with no number. Golden caps come from golden sheep caught. | M | `js/core.js` (save), `js/art.js`, `js/ui/title.js`, `js/ui/pick.js` |
| 9.6 | Progression | **Moon calendar.** A strip of 7 small moons on the pick screen; a finished night fills the next moon in its phase. Missed days add nothing and take nothing away (a gentle streak with no loss). A full strip adds one plain star to the sky. | S | `js/core.js` (save), `js/ui/pick.js`, `js/art.js` |
| 9.7 | Comfort / accessibility | **Comfort drill-down.** One gear-moon icon on the pick screen opens three icon toggles: dimmer (the whole scene a further ×0.8), always-night (skips the sunset, for light-sensitive eyes), and a softer or louder sound level (3 steps). Taught by a tour pulse, no labels. | M | `js/ui/pick.js`, `js/core.js` (save, TUNE), `js/art.js` (icons, dim), `js/sound.js` (level) |
| 9.8 | Content | **Content pack.** 6 more constellation shapes (so a full jar keeps paying off past the first 6), 10 more goodnight puns and 10 more signature count-slips. Fields and fences stay with Career Mode (the room's final decision). | S | `js/content.js` (Wren), `js/art.js` (constellation shapes, Mira) |

**First batch recommended: 9.1, 9.2 and 9.3.** They answer the three open notes (faint stars and jar, weak dusk numbers, sheep size) and finish section 8. 9.1 and 9.2 both touch `js/art.js`, so one artist and programmer pair does them together. 9.3 touches `js/game/night.js` plus new frames, so it runs alongside, with its art added after 9.2's resize. Next after that: 9.7 (comfort) and 9.5 (flock).

What can go wrong: the outline in 9.1 must not add a lighter pixel (it uses `out`, darker than any background). The bigger sheep in 9.2 crowds the 130 px wide field: the hop must still clear the fence with the fence at 1.5× height, and the jar moves 4 px right. In 9.4, the breath lock must never speed the sheep up (the cycle only takes the longer of the curve and the breath). Each comfort toggle in 9.7 is one icon, with no words.

## 10. Career Mode: Sleepy Sheep Farm (v2 spec)

Gus (Game Designer), 22 Dec 2026. The Director's order is "First 1. Then 2!": v1 polish ships to Beta first, then this. It builds on section 5, the pitch and the room decisions, which are final. Career Mode is a cookie-clicker idle game, played in the daytime only. Wool unlocks fields and fences for Sleep Mode, and Sleep Mode never shows wool, prices or progress. Open points are marked **[Q]**. Build on the recommended option (listed first) until the Director picks.

### 10.1 The loop
Tap the flock for wool. Spend wool on helpers that make wool on their own. Save up for a field or fence, which then appears in Sleep Mode's scene row. Close the app, sleep, and the flock keeps working (capped). A finished night makes the next morning's harvest bigger.

### 10.2 Screens (390×800, canvas 130×267, icon-only, tours teach)
- **Door:** a small barn icon top-left on the pick screen. The pick screen stays the hub; the title still auto-advances to it. When the farm is shut (10.6), the barn shows closed doors and a Zz; a tap only wobbles it.
- **Farm screen:**
  - Top: a wool-ball icon with the wool count in the 3×5 pixel digits (short form: 950, 12.4k, 3.1M), and wool per second smaller under it.
  - Middle (y 30-200): a calm daytime meadow. The barn sits left. The helpers are sprites you can see:
    - lambs wander (one sprite per lamb owned);
    - the dog naps by the barn;
    - the spinning wheel turns slowly by the barn door;
    - the windmill (the mill) stands on the hill;
    - the cloud loom floats in the sky.
  - The flock's dream sheep (from Sleep Mode, 10.5) graze in front, wearing their caps.
  - Tapping anywhere on the grass pops a soft wool tuft at the touch point, and a "+n" floats up and fades (1.5 s).
  - Bottom: three icon tabs, each opening a drill-down sheet:
    - **Helpers:** five rows, each with a sprite, owned pips (0-10) and a price with a wool icon. Tap a row to buy. A row you can't afford is dimmed.
    - **Fields and fences:** the `BB.CATALOG` tiles with prices. Locked ones are silhouettes. Buying plays a 1.5 s preview of the night scene with it, then the tile joins Sleep Mode's scene row.
    - **Flock:** the dream sheep, the golden fleece and the knitted caps, as icons with pips, no words.
  - Top-left: a moon icon goes back to the pick screen.
- **Morning card:** shown on opening the farm after time away. It is a wool ball with the amount gathered. If a night was finished since the last visit, a small moon with a nightcap shows the rested bonus. Tap to collect: the tufts drift into the wool count over 1 s.
- **Tours:** on the first visit, three dim pulses: the grass, the Helpers tab, the Fields and fences tab. On the first affordable unlock, one pulse on that tab.
- **Look [Q2]:** a soft, overcast day under house rules: no white, nothing above max channel 0x90, luma ≤ 0x70, low contrast, no flashes. From 19:00 local the farm uses the dusk stops of 8.1.2, and from 21:00 the 0.35 stop (purple). So a player who opens it at bedtime is never lit up.

### 10.3 Wool economy (tested with a sim, numbers below)
| Item | Value |
|---|---|
| Tap | 1 wool + 2% of wool/s per tap; no cap, no combo, no crit |
| Helper price | `base × 1.15^owned`; **max 10 of each** (the farm is small: every helper is a sprite you can see) |
| Lamb | base 15, 0.1 wool/s |
| Sheepdog (napping) | base 120, 0.5 wool/s |
| Spinning wheel | base 900, 2 wool/s |
| Windmill | base 6,000, 8 wool/s |
| Cloud loom | base 40,000, 30 wool/s |
| All helpers maxed | 406 wool/s before bonuses (893 wool/s with a full flock of 12) |

Unlock order and prices (alternating fence and field, see [Q3]):
| # | Unlock | Kind | Price | Day reached (2 sessions of 5 min a day, sleeps every night) | Not sleeping | Veteran (12-sheep flock already) |
|---|---|---|---|---|---|---|
| 1 | Stone wall | fence | 300 | day 1 | day 1 | day 1 |
| 2 | Hilltop | field | 5,000 | day 1 | day 1 | day 1 |
| 3 | Hedge | fence | 80,000 | day 2 | day 2 | day 2 |
| 4 | Pond | field | 12M | day 4-5 | day 5-6 | day 3 |
| 5 | Log fence (new) | fence | 40M | day 8 | day 13 | day 6 |
| 6 | Moon gate (new) | fence | 100M | day 15-16 | after day 30 | day 12-13 |

How the sim works: the player plays 2 sessions a day, taps 40% of the time at 1.5 taps/s and buys the best-value helper. Overnight is 16 h away and the afternoon gap is 6 h. Results: 2-min sessions run within a day of the 5-min ones, and 15-min sessions are about a day ahead. Pace target **[Q4]**: about two weeks to everything for a player who sleeps with the game. Playing longer barely helps, which is on purpose: offline gains cap at 8 h and helpers cap at 10. The farm rewards coming back after sleep, not grinding. The sim script is at `/tmp/claude-0/s/216071447072/scratchpad/farm.js` and should become `tools/sim/farmsim.js` (10.8).

### 10.4 Idle cap and offline gains
- Offline rate: **25%** of wool/s, counted from the last farm visit.
- Cap: **8 h** of offline time (one night's sleep). There are no barn upgrades.
- Rested bonus: if a Sleep Mode night reached the black screen since the last farm visit, the offline gain is ×1.5. **[Q5]**
- Time is wall-clock. If the clock went backwards (`now < last`), the gain is 0 and `last` resets. Gains are worked out once, when the farm opens; nothing runs in the background.
- Other screens of the app count as away time; only the farm screen earns at the full rate.

### 10.5 How v1.x ties in
- **Flock (one dream sheep per finished night, max 12):** the sheep graze on the farm, and each one gives +10% wool/s (up to +120%). They cannot be bought; only sleeping brings them.
- **Golden sheep caught (`gold`):** golden fleece, +10% tap value each, up to 20. The fleece shows as a gold shimmer on the dream sheep's wool.
- **Caps given (`caps`):** every 10 caps knits a scarf on one helper sprite. This is cosmetic only, with no wool effect, so the night's capless sheep never feel like a chore.
- **Constellations and the jar:** none on the farm. They stay a Sleep Mode collection.
- **No arrows back the other way:** Sleep Mode only asks `BB.unlocks.list(kind)`. A new field or fence simply appears in its scene row (section 7 hides locked ones).

### 10.6 The farm never fights sleep (replaced by 11.12 and 11.17: no lock, a farm day/night cycle)
- The farm opens only from the pick screen, never from the night, the ending or the black screen. Waking from black still goes to the pick screen.
- **Once a moon is picked and the night starts, the farm shuts until 05:00 local the next morning [Q1].** The barn shows its sleeping face, and a tap only wobbles it. If the player leaves the night early (wakes and goes back to the pick screen), the farm stays shut anyway. The lock is the save field `farm.lockUntil`.
- Evening palette (10.2): from 19:00 the farm is dusk-coloured, and from 21:00 purple.
- No notifications, no "your barn is full" nudges, no badges on the barn icon. The morning card is the only welcome.
- Sleep Mode never shows wool, prices or the farm's numbers. The test in 10.8 checks this.

### 10.7 Saved data (`bb_save`, v: 3)
`farm: {wool, total, own: {lamb, dog, wheel, mill, loom}, last, lockUntil, seenNight (the nights count at the last visit, for the rested bonus), tours: []}`. `BB.CATALOG` gets real `cost` values for the six unlocks above. The log fence and moon gate are new entries. A v2 save loads with `farm` empty and `last` = now, so there is no free first-day windfall.

### 10.8 Build plan
Theo (Programmer, lead) writes the shared interface first, in `js/core.js`:
- `BB.TUNE.farm`: every number in 10.3 and 10.4.
- `BB.CATALOG` costs.
- The save v3 migration.
- `BB.farm`, with:
  - `rate()`, `tapValue()`;
  - `tap(now)`, `buy(helperId)`, `unlock(kind, id)`;
  - `open(now) → {gain, rested}`, `collect()`;
  - `shut(now) → bool`, `lockFromNight(now)`.
- Events: `wool`, `buy`, `unlock`.

Then in parallel (separate files):
| Who | Files | Work |
|---|---|---|
| Programmer A | `js/game/farm.js` (new), `tools/sim/farmsim.js` (new) | economy, offline gains and cap, rested bonus, flock and gold bonuses, the 05:00 lock (night.js calls `lockFromNight` when a night starts: one line) |
| Programmer B | `js/ui/farm.js` (new), `js/ui/pick.js` (barn door), `js/main.js` (routing), `index.html` (script order) | farm screen, tap, three sheets, morning card, tours |
| Mira (Pixel Artist) + Programmer C | `js/farmart.js` (new), `js/art.js` (night sprites only) | day and evening farm palettes, barn, five helpers, grazing dream sheep, tuft, icons; in `art.js` the hilltop and pond scenes with sunset tints, and the stone, hedge, log and moon-gate fences |
| Kai (Animator) | `js/farmart.js` after Mira | lamb wander, dog breathing, wheel and mill turns, loom drift: all slow, 2-4 frames |
| Sol (Sound) | `js/sound.js` | soft daytime ambience (far birds, rare bleat), tuft pop, buy and unlock chimes, all under the night's loudness |
| Wren (Writer) | `js/changes.js` lines for Penny | the farm has no words; Wren names the helpers and fences for the changelog only |
| Bea (QA) | `tools/tests/` | farm at 390×800, the lock rule (pick a moon, then the barn is shut until 05:00), offline cap, clock-back case, a scan that no wool or price is drawn in the night |

Order: core.js (Theo) → farm logic, farm UI, art, sound in parallel → animation → tests → Bea play-tests. The night logic needs only the one-line `lockFromNight` call, so Sleep Mode stays untouched.

What can go wrong: the farm becomes the thing you open in bed (shut after a moon, purple after 21:00, no nudges); exponential runaway (helpers cap at 10, offline at 8 h); veterans blitz it (a full flock still needs about 12 days); a bright day palette at night (the evening palettes and luma cap); a clock change gives free wool (clock-back gives 0, forward is capped at 8 h).

**[Q] summary** (options, recommended first):
1. Farm lock after a moon: shut until 05:00 next morning / shut 6 h after the night / shut only while the night runs.
2. Farm look: soft overcast day that turns dusk at 19:00 and purple at 21:00 / always the dusk palette / full bright daylight.
3. Unlocks: the 4 stubbed plus log fence and moon gate (6) / the 4 stubbed only / 4 plus two more fields (8).
4. Pace to unlock everything: about 2 weeks / about 1 week / about 1 month.
5. Sleep feeds the farm: rested ×1.5 plus flock +10% each / flock only / no link.

## 11. Farm rework (v2.1)

Gus (Game Designer), 22 Dec 2026. The Director's order, about Build 13: "Do a big work with the clicker game! The visuals and the ui are really confusing! This is for the whole game! And the brightness is really dim for the campaign game! Make it a lot more gamified and like a real idle game!"
- Section 10 is the base. Where this section differs, it wins.
- `pitch.md` and `room-notes.md` stay final for Sleep Mode, and Sleep Mode does not change.
- Uma (UX Designer) owns layout and visual clarity in `docs/ux-rework.md`. This section owns systems and numbers, and 11.15 lists what each screen must show.
- Numbers are tested by the v2.1 part of `tools/sim/farmsim.js` (11.16).

**The Director's answers (22 Dec 2026), built into this section:**
- one long year with no reset;
- the farm follows the real clock, with its own day and night events;
- tap the whole flock;
- the helper panel is open on arrival;
- about a month to the end;
- 6 prizes, with the rested bonus and the flock kept.

**What's wrong with Build 13** (from the screenshot):
- The screen is grey and dim (the 0x90 cap).
- The tap target is "anywhere on the grass", so nothing invites a tap.
- The only goal is a far-off price.
- There is no feedback beyond a small "+n".
- Helpers are sprites with no levels or rates.
- Five helpers capped at 10 means the game runs out of things to do by day 3.

### 11.1 Brightness (the Director's call)
- The farm is **bright and colourful**: full daylight palettes, saturated greens and blues, a warm sun.
- The section 3 limits and the 10.2 limits (0x90, luma 0x70) no longer apply to the farm. They still apply to everything in Sleep Mode.
- Two comfort rules stay:
  - No full-screen flash. Big moments use a burst around the tap point, not a screen flash.
  - No pure `#ffffff` in large areas (snow and wool use warm off-white, `#f4efe6` at most).
- Each season (11.6) has its own palette: spring (blossom pink and fresh green), summer (gold and deep green), autumn (orange and russet), winter (snow and pale blue).
- The 19:00 dusk and 21:00 purple tints from 10.2 are dropped by default. **[Q2]**

### 11.2 Tap the flock (the Director's pick)
- **The whole flock and field are the tap target.** Tap anywhere on the field below the sky. The sheep nearest the finger, within 16 px, takes the tap: it squashes and stretches (80 ms), bleats softly and pops 3-6 wool tufts that fly to the counter. A tap on bare grass still counts and pops a tuft from the grass.
- Each tap can hit a different sheep, so the whole field feels alive. The flock grows with helpers (lambs, shearers' sheep) and dream sheep, up to about 40 sprites on screen; more are shown as a denser flock, not as numbers.
- **Tap value** = `(1 + tapPct × wool/s) × combo × crit × frenzy × gold bonus`:
  - `tapPct` is 3%, plus 2% per tap upgrade (up to 5);
  - the gold bonus is +10% per night golden sheep caught, up to 20 (from 10.5).
- **Combo:** each tap within 0.8 s of the last adds 1, up to 50. The multiplier is `1 + combo/25` (×3 at 50). After 0.8 s with no tap the combo drains 5 per second. A combo meter by the counter fills and changes colour at 10, 25 and 50, and the tapped sheep's pops grow with it.
- **Crit, "Super fluff":** a 5% chance per tap for ×10. A big gold number pops and the sheep bursts into a wool cloud that reforms.
- **Sound:** a soft "poff" that rises in pitch with the combo.
- The sim models a player at 3 taps/s with an average combo of ×2.2.

### 11.3 Helpers (8 tiers, unlimited levels)

The Director: the **helper panel is open on arrival**. The farm opens with the helper cards showing, the field above them and the cards scrolled to the cheapest one you can buy.

| # | Helper | Base cost | Base wool/s | Opens at farm level |
|---|---|---|---|---|
| 1 | Lamb | 15 | 0.1 | 1 |
| 2 | Sheepdog | 100 | 1 | 1 |
| 3 | Shearer | 1,100 | 8 | 2 |
| 4 | Spinning wheel | 12,000 | 47 | 3 |
| 5 | Windmill | 130,000 | 260 | 4 |
| 6 | Wool barn | 1.4M | 1,400 | 6 |
| 7 | Cloud loom | 20M | 7,800 | 8 |
| 8 | Star loom | 330M | 44,000 | 10 |

- **Prices:** next price = `base × 1.15^level`. There is no level cap; the price curve is what limits growth.
- **Milestones:** at levels 10, 25, 50, 100, 150, 200, 300 and 400, that helper's output **doubles**. The card's progress bar runs from the last milestone to the next. Reaching one plays a burst and a "×2" stamp.
- **Card contents** (Uma lays them out): icon, level, wool/s from this helper, next price, the milestone bar, and a buy button that is dimmed when you can't afford it.
- **Buy amount:** a ×1 / ×10 / Max toggle.
- **Locked tiers** show as a silhouette with the farm level that opens them.
- **Helper output** = `base rate × level × 2^milestones × 2^upgrades`.

### 11.4 Upgrades
- **Helper upgrades:** five per helper. They open at levels 1, 10, 25, 50 and 100, and cost `base × 10`, `× 50`, `× 500`, `× 50,000` and `× 5,000,000`. Each one doubles that helper.
- **Tap upgrades:** five, at 500, 50k, 5M, 500M and 50B. Each adds +2% of wool/s to every tap.
- **Opening:** upgrades open at farm level 3 and appear one at a time as they become buyable. The list shows only the next one or two, so it never floods.
- **No resets:** upgrades are kept for good (11.6).

### 11.5 Farm level, quests and achievements (the goals)
- **The goal bar:** the next Sleep Mode prize (field or fence) is always on screen, as a progress bar from wool now to its price. This is the main goal.
- **Farm level** (1-20). XP comes from quests (1 each), golden sheep caught (1 each) and prizes bought (3 each). XP needed for each level: 0, 0, 2, 4, 6, 9, 12, 16, 20, 25, 30, 36, 42, 50, 60, 70, 80, 90, 100, 115, 130. Levels open features one at a time, so the screen starts simple:
  - L1: flock tap, lamb, dog, daily basket;
  - L2: golden sheep events, shearer;
  - L3: upgrades, spinning wheel;
  - L4: windmill;
  - L5: season festivals (11.6);
  - L6: wool barn;
  - L8: cloud loom;
  - L10: star loom.

  A level-up plays a rosette burst and shows the new feature with a tour pulse.
- **Quests:** three are shown at once, drawn from a pool. A finished quest pays `5 min of wool/s + 50 × farm level` and 1 XP, and a new one slides in. Pool (targets scale with season and level):
  - own N of a helper;
  - reach a milestone;
  - tap N times;
  - reach combo 25 or 50;
  - land N Super fluffs;
  - catch a golden sheep;
  - buy N upgrades;
  - earn N wool;
  - reach N wool/s;
  - collect the morning sack;
  - open the daily basket.

  The sim assumes one quest finished per 2 minutes of active play.
- **Achievements:** 63 badges, each **+1% wool/s** for good (59 below, plus 4 for fireflies in 11.17). Every badge gets a pop-up and a badge wall. Thresholds:
  - total wool 1k, 100k, 10M, 1B, 100B, 10T, 1Qa;
  - each helper at levels 1, 10, 50, 100 and 200 (40 badges);
  - golden sheep 1, 10, 50, 100;
  - seasons seen 1, 3, 5, 10;
  - taps 100, 1k, 10k, 100k.

  Content (names and icons) goes to Wren and Mira.

### 11.6 The year: a cycling calendar, no reset (the Director's pick)
There is **no prestige**: nothing ever resets. The seasons are a calendar that turns every **7 days**, counted from the farm's first day: spring, summer, autumn, winter, then spring again, for ever.
- **Look:** each season repaints the farm in its bright palette (11.1).
- **Events:** each season adds its own touches. Spring has lambs bouncing and blossom; summer has the fair bunting and sunflowers; autumn has falling leaves and a harvest cart; winter has snow, scarves and a snowman.
- **Festival quest:** each season has one big quest alongside the normal three, scaled to your wool/s. For example: spring "lambing" (own N lambs), summer "the fair" (reach a combo of 50 N times), autumn "harvest" (earn N wool), winter "snow day" (catch N fireflies). It opens at farm level 5. Finishing it gives a **rosette**: +10% all wool for good, up to 20.
- **Prizes:** the 6 Sleep Mode prizes are bought in order, any time; the season doesn't gate them. Each one belongs to a season's look:

| Prize | Season look | Price |
|---|---|---|
| Stone wall | spring | 5k |
| Hilltop | spring | 50M |
| Hedge | summer | 30B |
| Pond | summer | 1.5T |
| Log fence | autumn | 60T |
| Moon gate | winter | 260T |

**What keeps day 30 and after interesting:**
- **The calendar keeps turning:** each season brings back its palette, events and a fresh festival quest.
- **Rosettes:** one a week, up to 20, a steady +10% each.
- **Seasonal keepsakes:** each finished festival also gives a cosmetic for the flock: a flower crown, sun hat, acorn cap or bobble hat. A new colour comes each year, so the farm records how long you've played.
- **Endless goals:** helper milestones up to level 400, the 63 badges, the farm level to 20, and the three rotating quests.
- **Daily rhythm:** the daily basket, and the day and night events (11.17).
- **More prizes:** new Sleep Mode fields and fences can be added later as yearly festival prizes, without changing the economy.

### 11.7 Golden sheep events
- From farm level 2, while the farm is open, a golden sheep trots across every 180 s (±60 s) and stays 8 s. There is no warning sound loop and no penalty for missing one.
- Tapping it gives one of three rewards:
  - **Lucky bag** (50%): `min(15% of the bank, 15 min of wool/s) + 1 min of wool/s`;
  - **Wool rush** (35%): wool/s ×7 for 30 s;
  - **Tap frenzy** (15%): taps ×10 for 10 s.
- Each catch gives 1 XP and counts toward quests and badges.
- The **night's** golden sheep (Sleep Mode) still gives +10% tap each, up to 20.

### 11.8 Daily basket (tied to finished nights)
- On the first farm visit of each local day (after the 05:00 reopening), a basket waits.
- If a Sleep Mode night reached the black screen since the last basket, it opens the **next step** of a 7-step basket, which follows the v1.3 moon calendar:
  1. 30 min of wool/s;
  2. a golden sheep at once;
  3. 60 min;
  4. 30 min;
  5. 120 min;
  6. a golden sheep;
  7. 240 min of wool/s (the big one).

  Then it loops.
- With no finished night, the basket holds 10 minutes of wool/s and the step doesn't move.
- Missing days never resets anything (the gentle-streak rule of 8.2).

### 11.9 Offline earnings and the morning sack
- Offline rate goes from 25% to **50%** of wool/s, still capped at **8 h**.
- Rested (a finished night since the last visit) goes from ×1.5 to **×2**.
- **The collect:** a big wool sack bounces in with the amount. Tapping it bursts the sack, the tufts stream into the counter, and the counter rolls up over 1.5 s. A moon "×2" stamp shows when rested.
- No ads and no paid doubling.

### 11.10 Numbers and pops
- **Number format:** 950, 12.4k, 3.1M, 4.2B, 7.7T, 5.0Qa, 1.2Qi. The `fmt` in core.js gets T, Qa and Qi.
- **Counter:** the wool count ticks up smoothly every frame, and wool/s shows under it.
- **Pops:** tap numbers rise 30 px and fade in 0.8 s, at most 8 on screen (the oldest goes first). Crits use a gold 2× font. Milestones, prizes, level-ups, badges, festivals and season changes get a centred burst with a stamp (never a full-screen flash).

### 11.11 Tie-ins with Sleep Mode (from 10.5, changed)
- **Flock:** each dream sheep gives +10% wool/s, up to 12. They graze in the flock and can be tapped like any sheep.
- **Night gold:** +10% tap each, up to 20.
- **Caps:** knitted scarves, still cosmetic.
- **Rested:** offline ×2 (11.9).
- **Daily basket:** 11.8.
- Sleep Mode still only asks `BB.unlocks` and never shows wool.

### 11.12 Sleep rule (changed by the Director, 22 Dec 2026)
The Director: "There is no moon pick for career/clicker mode! Just add a day/night cycle."
- **The shut-after-moon rule is dropped** (it replaces 10.6). The farm is open whenever the player goes to it from the pick screen. `shut()` is always false and `lockFromNight()` does nothing.
- The farm gets its own day and night instead (11.17).
- Still true: no notifications, no badges on the barn icon, and waking from the black screen goes to the pick screen. The farm is never reached from inside a night.

### 11.13 Saved data (`bb_save`, v: 4)
`farm` becomes:

`{wool, total, start (local date of the first farm day, for the calendar), own {8 ids}, upg {id: 0..5}, tapU, ros, keep [keepsake ids], fest {season index: done}, xp, quests [{id, n, goal}], ach [ids], basket {step, day}, golds, flies, taps, last, seenNight, pend, tours}`

There is no `sw`, `season`, `year`, `stars` or `rib`; the season comes from `start` and today's date.

**v3 to v4:**
- Prizes already owned are kept.
- `start` = today, so the calendar begins in spring.
- Wool, helpers and upgrades start at 0, and a welcome basket holds 60 min of the old wool/s.
- lamb, dog, wheel, mill and loom keep their ids.

### 11.14 Pace (sim, `node tools/sim/farmsim.js`, v2.1 part)
**No prestige; about a month to the end** for a player doing 2 sessions of 5 min a day who sleeps with the game. The sim runs 60 days. Sessions are at 08:00 and 14:00, events are caught 85% of the time, and the calendar gives a rosette each week from farm level 5. Each cell is the day that prize was bought.

| Player | Hilltop | Hedge | Pond | Log | Moon gate (end) | wool/s day 7 / 14 / 30 / 60 |
|---|---|---|---|---|---|---|
| 5 min ×2, sleeps | 1 | 2 | 4 | 11 | **30** | 160M / 260M / 350M / 740M |
| 5 min ×2, never sleeps | 1 | 2 | 5 | 34 | not by day 60 | 29M / 33M / 140M / 190M |
| 2 min ×2, sleeps | 2 | 3 | 5 | 12 | 31 | 150M / 250M / 340M / 740M |
| 15 min ×2, sleeps | 1 | 2 | 3 | 10 | 27 | 160M / 260M / 350M / 740M |
| Veteran (12-sheep flock) | 1 | 2 | 3 | 9 | 28 | 230M / 260M / 350M / 740M |
| Grinder, 30 min ×3 | 1 | 1 | 2 | 8 | **19** | 160M / 270M / 350M / 750M |

The order holds: the grinder is fastest and the non-sleeper slowest.

**No runaway:**
- With no resets, the price curve (1.15 per level against ×2 per milestone) flattens wool/s within the first week.
- Afterwards growth comes only from rosettes (+10% a week), badges and milestones, so wool/s roughly doubles from day 30 to day 60.
- Late prizes are priced against that flat curve: the moon gate is about 25 days of income at the day-14 rate.

**Sim checks** (all pass on the spec numbers):
- the sleeper ends on days 26-34;
- the non-sleeper is at least 10 days slower;
- 2-minute sessions end by day 40;
- the grinder is fastest, and not before day 14;
- veterans don't end before day 20;
- the first prizes come on days 1-2;
- no ×10 jump after the end.

**Sync:** `TUNE.farm21` in `js/core.js` must equal `S21`. Changed keys in this revision:
- removed: `ribK`, `starMul`, `ribMax`, `seasons`, `cycle`;
- added: `small`, `clock`, `year`;
- changed: `feat` (`season` becomes `festival`), `basket` (step 7 is now `{min: 240}`), `unlocks` (new prices; the 4th value is the season look, not a gate).

### 11.15 What each screen must show (for Uma's layout)
- **Farm:**
  - wool counter and wool/s;
  - goal bar to the next prize;
  - the field and flock as the tap target, with the combo meter;
  - the day and night event lane (11.17);
  - three quest chips;
  - the basket and morning sack when due;
  - tabs: Helpers, Upgrades, Prizes and seasons, Badges;
  - the moon back to the pick screen.
- **Helpers:** the cards of 11.3 and the ×1 / ×10 / Max toggle.
- **Upgrades:** the next one or two upgrades.
- **Prizes and seasons:** the 6 prizes in order, the calendar (this season, days left), the festival quest, rosettes and keepsakes.
- **Badges:** the badge wall and the farm level.
- **Helper panel:** open on arrival (the Director).
- **Tours:** the first visit pulses the flock, then the first helper card. Each feature gets one pulse when its level opens it. The farm is the awake game, so short number labels on cards and bars are fine. Explanatory sentences are still not.

### 11.16 Build plan (split by file; Theo writes the interface first)
1. **Theo (Programmer, lead), `js/core.js`:**
   - `BB.TUNE.farm21`, holding exactly the `S21` numbers in `tools/sim/farmsim.js` (the sim reads `farm21` once it exists);
   - save v4 and its migration;
   - `fmt` with T, Qa and Qi;
   - the `BB.farm` interface: rate, tapValue, tap(now) → {n, crit, combo}, price(id, k), buy(id, k), upgrades(), buyUpgrade(id), quests(), claimQuest(i), level(), xp(), ach(), golden(now) → event | null, catchGolden(), basket(now), openBasket(), open(now), collect(), season(now) → {id, day, daysLeft}, festival(), smalls(now), catchSmall(i), dayPhase(now), shut (always false), lockFromNight (does nothing);
   - events: wool, crit, milestone, level, quest, ach, golden, season, prize.
2. **Then in parallel:**

| Who | Files | Work |
|---|---|---|
| Programmer A | `js/game/farm.js` (rewrite), `js/game/farmgoals.js` (new: quests, levels, achievements, basket) | economy, combo, crit, milestones, upgrades, seasons, golden events, offline; quests, levels, badges, basket |
| Programmer B | `js/ui/farm.js` (main screen), `js/ui/farmtabs.js` (new: Helpers, Upgrades, Prizes and seasons, Badges sheets) | Uma's layouts, flock tap and hit-testing, pops, collect and basket animations, tours |
| Mira (Pixel Artist) + Programmer C | `js/farmart.js` (rewrite to bright) | four season palettes and seasonal touches, flock sheep with squash and wool-burst frames, keepsake hats, 8 helper icons and scene sprites, golden sheep, sack, basket, badge and rosette icons, bursts |
| Kai (Animator) | `js/farmart.js` after Mira | squash and stretch, tuft streams, the trotting golden sheep, milestone and level bursts |
| Wren (Writer) | `js/content.js` (farm block) | names for the helpers, quests and festival quests (short labels), keepsakes and the 63 badges; changes.js lines for Penny |
| Sol (Sound) | `js/sound.js` (farm part) | tap poff with combo pitch, crit sparkle, buy, milestone, level, golden trot, sack burst; the farm is allowed to be lively, the night is untouched |
| Bea (QA) + Theo | `tools/sim/farmsim.js` (rule checks for the v4 API), `tools/tests/` | 390×800 screens, migration from a Build 13 save, the farm stays shut after a moon pick, Sleep Mode screenshots unchanged |

Order: core.js (Theo) → Programmers A and B, Mira, Wren and Sol at once → Kai → Bea play-tests (a big build).

**What can go wrong:**
- **Too many systems at once.** The level drip opens them one by one, and Uma's layout keeps the first screen to the ewe, the counter and the goal bar.
- **A bright farm at bedtime.** It is shut after a moon pick, and [Q2] covers an evening tint.
- **A year with no reset runs out of steam.** The flat late curve is fed by rosettes, festivals, keepsakes and badges (11.6), and more prizes can be added as festival rewards.
- **Big numbers become unreadable.** The short format, and the goal bar shows a percentage, not the raw number.
- **Migrating Build 13 players.** 11.13 covers it.

**[Q] summary** (options, recommended first):
1. Seasons: **answered**, one long year, no reset (11.6).
2. Farm in the evening: bright all day / a soft warm tint after 21:00 / the 10.2 dusk and purple tints.
3. After winter: **answered**, the year repeats (11.6).
4. Tap target: **answered**, the whole flock (11.2).
5. Day/night: **answered**, follow the real clock (11.17).

### 11.17 Farm day and night: the real clock (the Director's pick)
The Director: "Follow real clock! At night there can be different events the same for day." The farm's time of day is the phone's local time. `BB.farm.dayPhase(now) → {t, part}`:
- `part` is from `S21.clock` (hours): dawn 05:00-06:00, day 06:00-20:00, dusk 20:00-21:00, night 21:00-05:00;
- `t` is the share through the current part, 0 to 1 (Theo's choice of exact shape is fine, as long as it is clock-driven).

There is no 12-minute cycle and no night multiplier.

**Look:**
- **Day:** the bright season palette.
- **Dusk:** warm orange light, with the sun setting behind the hill.
- **Night:** the scene is tinted blue at about ×0.7 brightness, with a moon, stars and the flock moonlit.
- **Dawn:** a pink sky lifting to day.
- Parts fade into each other over 2 minutes of real time when the hour turns while you play.
- **Readable at night:** only the scene layer is tinted. The counter, cards, chips, pops and buttons never are. Tapped sheep keep a moonlit rim so the flock reads as the tap target.

**Events: different by day and night, equal in value** (`S21.gold` and `S21.small` serve both):

| | Day (dawn, day, dusk) | Night |
|---|---|---|
| Big event, every 180 s ±60, stays 8 s | **Golden sheep** trots across | **Shooting star** streaks slowly across the sky (tap it before it fades) |
| Its reward (same odds) | Lucky bag 50%, Wool rush ×7 for 30 s 35%, Tap frenzy ×10 for 10 s 15% | Star bag, Moonlight rush, Dream frenzy: the same three, re-skinned |
| Small event, one every 15 s, up to 3 on screen, stays 6 s | **Butterflies** | **Fireflies** |
| Its reward | 10 s of wool/s and a small pop | same |
| Ambient (cosmetic) | lambs bounce, birds | **sleepy sheep**: about 30% of the flock nap with a "z"; tapping one still pays but it only stirs and yawns |

- Badges: 4 for fireflies (1, 25, 100, 500) and 4 for shooting stars would fit as well. The current list adds the fireflies set, making 63.
- Seasonal festival quests can use either part (winter's "snow day" counts fireflies, for example).

**Tie to Sleep Mode's rested bonus** (unchanged, the Director's answer): a finished Sleep Mode night gives the next visit's offline sack ×2, the daily basket's next step, and one more dream sheep (+10%). The farm's own night is not linked to bedtime. It is the bright, cartoon night of an awake game. Sleep Mode stays the only dark, calm night, and nothing in the farm asks you to play late.

**What can go wrong:**
- **Players who only play at night never see golden sheep:** the night events are worth the same.
- **The UI is hard to read at night:** only the scene is tinted, and Bea takes a 390×800 screenshot at 23:00.
- **Clock changes and time zones:** the clock only picks the look and the events, so changing it gives no wool. Offline gains still use the capped, clock-back-safe rule of 10.4.

**Build plan addition:**

| Who | Files | Work |
|---|---|---|
| Theo | `js/core.js` | mirror the changed S21 keys (11.14); `dayPhase(now)` from the local hour and `clock`; drop the cycle fields |
| Programmer A | `js/game/farm.js`, `js/game/farmgoals.js` | big event by part (golden sheep or shooting star), small events (`smalls(now)`, `catchSmall(i)`), calendar season from `start`, festival quests, rosettes, keepsakes |
| Programmer B | `js/ui/farm.js`, `js/ui/farmtabs.js` | flock hit-testing, helper panel open on arrival, the event lane by part, calendar and festival on the Prizes and seasons tab |
| Mira + Kai | `js/farmart.js` | dawn, dusk and night tints on the scene layer, shooting star, butterflies, fireflies, napping sheep, season touches and keepsake hats |
| Sol | `js/sound.js` | birds by day, crickets by night (farm only), butterfly, firefly and shooting-star sounds |
| Bea | `tools/tests/` | screenshots at 10:00, 20:30 and 23:00; UI contrast the same in every part |

## 12. Steady goals (v2.3)

Gus (Game Designer), 22 Dec 2026. Built from `docs/review-b17.md` (problems 1 and 4-7) and the Director's answers:
- v2.3 Steady goals is the next update;
- small night extras (lanterns, sky themes, wool dyes) fill days 11-29;
- the morning icon card is kept for v2.4.

Numbers are in `S21` in `tools/sim/farmsim.js`. Theo mirrors them into `TUNE.farm21` in `js/core.js`; until then the sim's sync check names the keys that differ, `first` and `unlocks`.

**Wait for the text update:** `js/ui/farm.js`, `js/ui/farmtabs.js` and the pick files are being edited right now (Uma and Wren). Their parts of this spec are built after that work lands.

### 12.1 The prize ladder (retuned) and six night extras
12 prizes, bought in order, any time. "Day" is when a nightly sleeper (2 sessions of 5 min a day) buys it, from the sim.

| # | Kind | id | Name (draft, Wren finalises) | Price | Day | What changes in Sleep Mode |
|---|---|---|---|---|---|---|
| 1 | fence | `stone` | Stone wall | **1.5k** (was 5k) | day 1, at 77 s | as today |
| 2 | field | `hilltop` | Hilltop | 50M | 1 | as today |
| 3 | fence | `hedge` | Hedge | **300B** (was 30B) | 3 | as today |
| 4 | field | `pond` | Pond | **6T** (was 1.5T) | 5 | as today |
| 5 | fence | `log` | Log fence | **35T** (was 60T) | 9 | as today |
| 6 | extra | `lanterns` | Fence lanterns | 24T | 12 | three small paper lanterns hang on the fence posts. A warm glow (lantern key, 3 px halo) dims with `dim(p)` and goes out one by one from p 0.85 to 0.95 |
| 7 | extra | `dyelilac` | Lilac wool | 29T | 14 | the hopping sheep's wool is tinted lilac (`wool`, `woolHi`, `woolSh` mixed 35% toward lilac) |
| 8 | extra | `moonface` | Sleepy moon | 34T | 17 | the moon wears a closed-eye face and a tiny nightcap. Its eyes open once at the start and close by p 0.3 |
| 9 | extra | `aurora` | Aurora sky | 39T | 20 | a slow, faint violet-teal ribbon above the hills from p 0.40 to 0.80 (alpha up to 0.30). It drifts 1 px every 2 s and fades out before the stars do |
| 10 | extra | `dyemint` | Mint wool | 44T | 23 | as 7, with soft mint |
| 11 | extra | `meteors` | Shooting stars | 49T | 26 | three slow shooting stars, one at a time, at p 0.60, 0.68 and 0.76. Each crosses in 3 s with a 6 px tail; nothing to tap |
| 12 | fence | `moongate` | Moon gate | **60T** (was 260T) | **30** | as today (the last prize) |

**Gaps for a sleeper** from day 9 on: 9 → 12 → 14 → 17 → 20 → 23 → 26 → 30, so never more than 4 days.

**Rules for the extras:**
- **All owned extras are on at once**, with one exception: of the dyes, only one is worn. It is the newest one bought, and a tap on the sheep in the pick card cycles through `none` and each owned dye. That tap waits for the pick files to be free.
- Each extra keeps the night's rules:
  - it fades with `dim(p)`;
  - nothing is brighter than the moon;
  - nothing starts after p 0.90;
  - no flashes;
  - at most one shooting star at a time.
- The fixed ending (the last 30 s) and the black screen are unchanged.
- The pick card's field picture shows the owned extras, so a new one is visible before you sleep.

**Files and functions:**

| Item | File, function |
|---|---|
| prices, ladder | `js/core.js` `TUNE.farm21.unlocks` (copy S21); add `B.CATALOG.extras = [{id, cost}]` (cost set from `unlocks` by the same loop at line 294) |
| prize buying | `js/game/farm.js` `prizes()`, `buyPrize(kind, id)`: kind `extras` adds to `save.unlocked.extras` (no other change; prizes are already generic) |
| night view | `js/game/night.js` `start()`: `S.extras = B.unlocks.list('extras')`; `tick()`: `view.extras = {lanterns: a 0..1 (per lantern), dye: id or null, moonface: eyes 0..1, aurora: a, meteor: {x, y, k} or null}` |
| drawing | `js/art.js`: `A.fence()` gets lanterns; the sheep palette mixes the worn dye (`goldPal`-style cache); `moon()` gets the face; `sky()` gets the aurora band and the meteor; `A.drawPick()` shows the extras in the card |
| icons | `js/icons.js`: six prize icons (lantern, lilac ball, moon face, aurora, mint ball, shooting star) for the Prizes tab |
| names | `js/content.js` `BB.TEXT` (Wren): `prizes.<id>` names |
| dye choice | `js/ui/pick.js` (after the text update): tap the card sheep to cycle dyes; saved as `sel.dye` |

**Save migration** (additive, `v` stays 4):
- `SAVE_DEF().unlocked.extras = []` and `sel.dye = null`. The existing merge `Object.assign(SAVE_DEF().unlocked, o.unlocked)` fills both in.
- Players who already own the moon gate keep it. `prizes()` lists the six extras as the next buys, because the ladder only requires earlier prizes for `can`, and the extras come before the moon gate. Build `can` as "every earlier prize owned, **or** this is an extra and the log fence is owned", so these players can buy them.
- Prices of prizes already owned don't matter.

### 12.2 Quest fixes (`js/game/farmgoals.js`)
1. **Combo while mid-combo.**
   - In `quests()`, a `combo` quest is done when `prog(q) >= q.goal` **or** `FM.combo(now).n >= q.h`. Once it is true, save `q.hit = true` so it stays done after the combo drains.
   - `quests(now)` needs `now`; the UI already passes it to the other calls.
2. **Reroll.**
   - New `rerollQuest(i, now) → bool` and `canReroll(i, now) → bool`.
   - Each slot gets one free reroll, then waits **10 minutes** (`TUNE.farm21.quests.rerollS = 600`) for the next. It is saved as `farm.rr = [ms, ms, ms]`.
   - A reroll replaces the quest with `make(now)` and never deals the same kind again at once.
   - UI: a circular-arrows icon on the quest popup in `js/ui/farm.js`, after the text update. It is dimmed while waiting, with the minutes left as a small number.
3. **Quests always possible now.** In `make(now)`:
   - `flies` counts **both** butterflies and fireflies (`st('smalls')` already does), so it works day and night. Its icon follows `dayPhase(now)`.
   - `sack` is dealt only if `(f.pend || 0) > 0`, and `basket` only if `basket(now).due` (as today).
   - `upgrades` is dealt only if an upgrade costs at most `wool + 300 × rate` (within 5 minutes).
   - `gold` (a big event) needs `feature('golden')`, as today. Both the golden sheep and the shooting star count.
   - **New:** a quest still open when its kind becomes impossible (for example `sack` after you collect) is swapped for free on the next `fill(now)`.
4. **Scripted first three.**
   - The first three quests a farm ever deals are, in order:
     - tap 30 times;
     - own 5 lambs;
     - hire 1 sheepdog.
   - Each pays as normal.
   - It is counted with `farm.qn` (quests dealt so far). `make()` uses `SCRIPT[qn]` while `qn < 3`, then random.
   - **Migration:** if `farm.qn` is missing, set it to 3 when `farm.xp > 0` (an existing player), else 0.

### 12.3 The first big event, guaranteed (`js/game/farm.js`)
- In `events(now)`: while `farm.golds === 0` and `feature('golden')`, the first big event comes **15 s** after the golden feature opens (farm level 2), not 120-240 s.
- If it is missed, the next comes **30 s** later, again until one is caught.
- The first one stays **12 s** instead of 8.
- A golden sheep by day and a shooting star by night, as now.
- Numbers: `TUNE.farm21.first = {inS: 15, againS: 30, stay: 12}`.
- UI: the first one gets a tour pulse (`js/ui/farm.js` `tours()`, after the text update).
- Sim: the first big event is caught at 15 s.

### 12.4 Time-to-goal estimate (`js/game/farm.js` + `js/ui/farm.js`)
- New `goalEta(now) → {s, nights}`:
  - `s` = `(cost − wool) / rate` (seconds of play), or 0 when it is affordable;
  - `nights` = `ceil((cost − wool) / nightGain)`, where `nightGain = rate × offline.share × offline.capS × offline.rested` (a rested night's sack);
  - `null` before any helper is owned.
- **Goal bar display** (after the text update):
  - when `s ≤ 2 h`, a clock icon with `m:ss` or `1h 20m`;
  - otherwise a moon icon with the number of nights, capped at 99.
  - This also tells the player that sleeping moves the goal.
- The bar fill stays bank ÷ price.
- Check: on day 12 a sleeper makes about 260M wool/s, so `nightGain` is 260M × 0.5 × 8 h × 2 ≈ 7.5T. Against 24-49T prizes, the estimate reads about 3-4 nights, matching the ladder's 3-day steps.

### 12.5 Sim results (`node tools/sim/farmsim.js`)
- **Sleeper prize days:** 1 1 3 5 9 12 14 17 20 23 26 30. The stone wall comes at 77 s and the first big event is caught at 15 s.

| Player | Log | Moon gate (end) | Largest gap from day 9 |
|---|---|---|---|
| 5 min ×2, sleeps | 9 | **30** | 4 days |
| 2 min ×2, sleeps | 10 | **31** | 4 days |
| 15 min ×2, sleeps | 9 | 27 | 3 days |
| Veteran (12-sheep flock) | 6 | 27-28 | 3 days |
| Grinder, 30 min ×3 | 7 | 19-20 | 2 days |
| Never sleeps | 29 | not by day 60 | |

- The grinder is still fastest and the non-sleeper slowest.
- No runaway: wool/s goes from 350M on day 30 to 740M on day 60.
- New checks:
  - no gap over 4 days from day 9 for every sleeper;
  - the stone wall within 3 minutes;
  - the first big event within 2 minutes;
  - the sleeper ends on day 29-31.

  All pass. The only remaining error is the sync check, until Theo copies `first` and `unlocks`.
- `nightsim.js`: `errs 0`.

### 12.6 Build plan
| Who | Files | Work | Can start |
|---|---|---|---|
| Theo | `js/core.js` | copy `S21.first`, `S21.unlocks`; `quests.rerollS: 600`; `CATALOG.extras`; save defaults (`unlocked.extras`, `sel.dye`, `farm.rr`, `farm.qn`) | now |
| Programmer A | `js/game/farm.js`, `js/game/farmgoals.js` | 12.1 extras in `prizes()` / `buyPrize()`; 12.2 quest fixes; 12.3 first event; 12.4 `goalEta()` | after Theo |
| Programmer B + Mira | `js/game/night.js`, `js/art.js`, `js/icons.js` | `view.extras` and the six night extras, the pick-card preview, six prize icons | after Theo, alongside A |
| Wren | `js/content.js` | names for the six extras and the scripted quests | now |
| Programmer C | `js/ui/farm.js`, `js/ui/farmtabs.js`, `js/ui/pick.js` | reroll button, first-event pulse, time-to-goal, extras on the Prizes tab, dye cycling | after the text update lands |
| Bea | `tools/tests/` | night screenshots with all extras at p 0.2, 0.5 and 0.8 (390×800); a fresh farm reaches the stone wall and the first event in the first session; a v4 save with the moon gate owned can buy the extras | at the end |

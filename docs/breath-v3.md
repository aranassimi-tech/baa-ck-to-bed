# Baa-ck to Bed: breathing v3, three ways to guide a breath

Gus's second hand (Game Designer), 23 Dec 2026, after the Director played Build 22: "The breathing thing is still confusing! Research and work to find a perfect solution! Dont stop until you are all happy!"

This starts again from the player. Picture someone lying in the dark, eyes heavy, who has never seen the app and won't read much. It replaces the breathing parts of `docs/sleep-v2.md`, `docs/puff-routine.md` and `docs/sleep-play.md`. It builds on `docs/breath-research.md` (Penny).

## 0. What confused the Director, and what that changes

The Director named three problems in Build 22 (and did **not** pick "too much going on"). Every version below answers them in this order:
1. **When to breathe.** The change between in, hold and out must be unmistakable, and you must see it **coming**.
2. **What the thumb does.** Its job must be obvious, or it must be gone.
3. **The rhythm.** The hold felt too long, or it didn't match their own breathing. So 4-7-8 is open again, and the rhythm becomes a **setting** in every version (section 1), not something baked in.

The sheep and the scenery stay where they help.

**I checked Build 22 on screen** (390×800, the hold of breath 1). It shows a ring around Puff, a small floating sheep and a tiny "Hold" in mid-sky, and the thumb rests on Puff. Nothing moves *toward* the next change, so you can't see it coming. The press is an extra job tied to the screen's timing, not to your breath.

**Where I disagree with the research rules:**
- **Rule 1, "It stays: hold."** A shape that just stays still reads as "frozen" or "in hasn't finished". A hold needs its own look (a pose, a colour or a direction), not stillness. Better still, with an easy rhythm there is little or no hold at all.
- **Rule 4, "A steady beat that never waits."** Yes for versions A and B. But the Director said the beat "didn't match their own breathing", so version C deliberately starts from the player's breath. It never *waits for a fixed beat*; it learns yours.

**Two standing answers that are part of the confusion:**
- **4-7-8:** the Director's own answer points at it ("the hold felt too long"). Recommendation: an easy rhythm (in 4, out 6, no hold) that slowly grows (**Q2**).
- **Words on the first night only:** that hid the words from the Director, because the old rule checked a breath counter. Recommendation: words on the first 2 breaths of each night for the first 3 nights (**Q3**).

**Shared by all three versions:**
- **Canvas:** 130×267 logical px (×3 = 390×800). The ground line is y 190; the fence is at x 65.
- **Veil:** pressing Sleep fades a navy veil `#0b0d1e` to alpha 0.70 over 1.2 s. It thins only as the sky under it darkens (sleep-v2 5.1), so the frame never gets brighter from Sleep to black.
- **Curves:** `ss(u) = u²(3 − 2u)` and `sss(u) = u³(u(6u − 15) + 10)`. Both start and end at zero speed, so a moving thing visibly **slows into** each change: that is how you see it coming. All motion runs on the wall clock, so it stays smooth at 30 and 20 fps.
- **12 breaths, inside the night's minutes.** Breath 1 is a demonstration that plays by itself and still counts. Stars come after breaths 4, 8 and 12 (a dim glide into the jar), touched or not.
- **Sound** (each phase has its own texture and each change has its own mark; everything under 1 kHz and never louder than the hop tok):
  - in: rising air, a tone gliding up;
  - top of the breath: a soft low bell (330 Hz, 1.2 s decay);
  - hold: no air, a steady warm hum;
  - out: falling air, a tone gliding down;
  - bottom of the breath: a soft wooden tok.

  Both air sounds **slow and fade into** their mark, so the ear hears the change coming too.
- **Buzz** (Android only; iPhones have none, so sound alone must be enough): 15 ms at the top, `[10, 80, 10]` at the bottom, breaths 1-6.
- **Back** sits top left. **Skip** is a pill at (115, 12) that fades to 0.3 by breath 4 and stays tappable. The night's specials (dream stars, gold, capless and stubborn sheep) start only after the hand-over.
- **Hand-over:** after breath 12, 3 settle breaths ease the rhythm's last values into the night's drift breath (in 4.5, out 7, no hold). The guide morphs into part of the scene, and from then on the sheep hop one per drift breath (sleep-v2 5.5).

## 1. The rhythm setting (shared)

Every version reads its phase lengths from one setting, so the Director can choose the rhythm without a redesign.

```
rhythm: {
  preset: 'easy',                       // 'easy' | 'soft478' | '478' | 'own' (C only)
  presets: {
    easy:    {in: [4, 5],   hold: [0, 0],   out: [6, 8], rest: [1, 1.5]},  // seconds; [first breath, breath 12]
    soft478: {in: [4, 4],   hold: [2, 7],   out: [6, 8], rest: [1, 1], growBy: 4},   // hold and out reach their end by breath growBy, then stay
    '478':   {in: [4, 4],   hold: [7, 7],   out: [8, 8], rest: [1, 1]}
  },
  ease: 'ss',                           // breath i (0..11) uses a + (b - a) * ss(i / (growBy || 11))
  perBreath: null                       // optional [{in, hold, out, rest}] x 12: overrides the preset
}
```

| Preset | Breath 1 | Breath 12 | 12 breaths take | Feels like |
|---|---|---|---|---|
| **easy** (recommended) | 4 / 0 / 6 (+1) = 11 s | 5 / 0 / 8 (+1.5) = 14.5 s | about 2.6 min | a normal slow breath, getting slower |
| soft478 | 4 / 2 / 6 (+1) = 13 s | 4 / 7 / 8 (+1) = 20 s | about 3.7 min | eases into 4-7-8 |
| 478 | 4 / 7 / 8 (+1) = 20 s | the same | 4 min | as Build 22 |
| own (C) | your breath | yours, up to 30% slower | depends on you | your own |

`rest` is a short quiet moment at the bottom of the breath. With hold 0, the top of the breath gets a 0.4 s "turn" (the shape settles and the bell rings), so in and out never blur.

---

## Version A: The Moon Bubble (the plainest: one shape, one rule, no touch)

**The rule:** *"Breathe with the bubble: it grows, breathe in; it shrinks, breathe out."* (With a hold rhythm: "it glows, hold".)

**Rhythm:** `easy` by default. The plainest shape gets the plainest rhythm: one direction in, one direction out, nothing to keep still.

**On screen:**
- one round bubble in the middle of the sky, with two faint target rings;
- the veiled dusk field;
- Puff asleep on the grass.

**Not on screen:** a ring around Puff, numbers, dots, a pad, sheep during breaths 1-4, and words after the teaching breaths.

**Positions and sizes:**
- Bubble centre (65, 112); radius 14 (empty) to 40 (full).
- Fill lilac `#8a86b8` at alpha 0.30; edge 1.2 px `#d8cfee` at 0.6.
- **Target rings:** dashed 0.8 px circles at r 40 and r 14, `#d8cfee` at 0.22.
- Puff at (65, 236), s 1.2, idle, eyes shut.
- Words centred at (65, 170), 9 units, `#d8cfee` at 0.75.

**1. When to breathe (seen coming):**
- On in, the bubble grows toward the outer dashed ring and **slows as it reaches it** (`sss`).
- On out, it shrinks toward the inner ring, also slowing.
- You always see where it's going and how far is left.
- In the last 0.8 s of each phase the next phase's colour begins to bleed in (0 → 30%).
- At the top: the outer ring brightens to 0.5 for 0.6 s, and the bell rings.
- At the bottom: the inner ring brightens, and the tok sounds.
- Hold (if the rhythm has one): the bubble stays full but turns **warm cream** `#e8d2b0` over 0.8 s, with a 1 px slow swell `0.5 − 0.5·cos(2πu)`. The hum plays. It turns back to lilac in the first 1 s of out.
- Out uses `sss(u^0.85)`: a little quicker at the start, like a real sigh.

**2. The thumb:** gone. Taps do nothing during the breaths.

**3. Rhythm:** read from section 1. Only the timing changes, never the shape.

**The first 25 s (easy):**

| s | What happens |
|---|---|
| 0.0 | Sleep is tapped; the UI fades (0.6 s) and the veil fades in (1.2 s). |
| 0.8-2.0 | The bubble and both target rings fade in at r 14. |
| 1.5-3.0 | The word "Just watch" (teaching nights only). |
| 3.0 | **Breath 1, the demonstration.** The bubble grows for 4 s. Word: "Breathe in". |
| 7.0 | The outer ring brightens, the bell rings and the bubble settles (0.4 s turn). |
| 7.4 | Out for 6 s. Word: "Breathe out". |
| 13.4 | The inner ring brightens, the tok sounds. Rest 1 s. |
| 14.4 | Breath 2, in. Word: "Breathe in". |
| 18.4 | Bell. Out. Word: "Breathe out" (the last word). |
| 24.4 | Tok. Rest. Breath 3 starts at 25.4. |

**Fade and hand-over:**
- Over breaths 1-12 the bubble's alpha drops 1.0 → 0.45, the target rings 0.22 → 0, and the sound 1.0 → 0.5.
- From breath 5, one dim sheep (alpha 0.35) hops the fence at each out start.
- After breath 12, the 3 settle breaths carry the bubble up to the moon (100, 42), shrinking to r 6 (`sss`), and it fades into the moon. The sheep go on, one per drift breath.

**Strength:** the best-tested pattern (Dodow, Apple Watch Breathe). The target rings make each change predictable.
**Risk:** the least "game".

---

## Version B: Over the Cloud (no touch: the sheep is your breath)

**The rule:** *"Breathe in as the sheep climbs to the cloud, breathe out as it slides down."*

**Rhythm:** `easy` by default, with the 0.4 s turn on the cloud: the sheep taps the cloud and turns. With `soft478` or `478`, the sheep **sits on the cloud next to Puff** for the hold: a real pose, not a freeze.

**On screen:**
- a cloud high above the fence, with Puff asleep on it;
- a dotted arc from the left of the field, up to the cloud and down to the right;
- one sheep on the arc.

**Not on screen:** a ring, bubble, numbers, pad, count numbers (until the hand-over), and words after the teaching breaths.

**Positions and sizes:**
- Cloud centre (65, 104), 44×14, cream `#e8d2b0` at 0.35. Puff on it at (58, 100), s 0.9.
- Arc from (22, 190), over the top at (65, 92), down to (108, 190). Dots 1 px every 6 px, `#d8cfee` at 0.25.
- Sheep s 1.4 (about 22×16).
- Words at (65, 140), 9 units, alpha 0.75.

**1. When to breathe (seen coming):**
- The **whole path is drawn**, so you always see how far the sheep has to go to the top or the bottom.
- In: u = `sss(t / in)`; x = 22 + 43u; y = 190 − 98·sin(πu/2). The sheep walks up and right and **slows as it nears the cloud**.
- At the top it steps onto the cloud (the cloud dips 1 px), and the bell rings.
- Out: v = `sss((t / out)^0.85)`; x = 65 + 43v; y = 92 + 98·(1 − cos(πv/2)). The sheep slides down with its legs tucked and **slows as it nears the grass**, then the tok sounds on landing.
- Rest: it walks off right, fading over the rest time, while the next sheep fades in at (22, 190).
- Hold (if any): a 0.4 s plop as it sits; eyes close, cap droops; the cloud warms from 0.35 to 0.5; they bob 1 px together; the hum plays.
- By ear: the climb is a tone gliding up into the bell; the slide is a long, slowing "wheee" down into the tok.

**2. The thumb:** gone. Taps do nothing during the breaths.

**3. Rhythm:** read from section 1. The arc shape stays the same; only the speed changes.

**The first 25 s (easy):**

| s | What happens |
|---|---|
| 0.0 | Sleep is tapped; the UI and veil fade. |
| 0.5-2.5 | The cloud with Puff fades in. The dotted arc **draws itself** from left to right (2 s), showing the path once. |
| 2.0 | Sheep 1 fades in at the arc's foot. Word: "Just watch" (teaching nights only). |
| 3.0 | **Breath 1, the demonstration.** The sheep climbs for 4 s. Word: "Breathe in". |
| 7.0 | It steps onto the cloud, the bell rings, and it turns (0.4 s). |
| 7.4 | It slides down for 6 s. Word: "Breathe out". |
| 13.4 | Landing tok. It walks off; sheep 2 appears (rest 1 s). |
| 14.4 | Breath 2: the sheep climbs. Word: "Breathe in". |
| 18.4 | Bell. It slides. Word: "Breathe out" (the last word). |
| 24.4 | Tok. Sheep 3 appears. Breath 3 starts at 25.4. |

**Fade and hand-over:**
- The dotted arc fades out by breath 4 (by then the path is learned). The sheep's alpha drops 1.0 → 0.6 and the sound 1.0 → 0.5.
- After breath 12, over 3 settle breaths, the arc's height shrinks 98 → 14 px (`ss`). The cloud with Puff floats down to Puff's sleeping spot (65, 232) and melts into the grass.
- By the third settle breath it is the normal fence hop, one sheep per drift breath, and the count numbers fade back in. The subject never changes: one sheep per breath from first to last.

**Strength:**
- It is the game's own picture.
- Up and down map onto in and out.
- The path shows every change coming.
- The rising and falling sound carries it with eyes closed.

**Risk:** some people may watch the sheep and forget to breathe (the Dodow buyer's note). The words on teaching nights must do that job.

---

## Version C: Puff Breathes With You (meaningful touch: your own breath sets the pace)

**The rule:** *"Press the pillow while you breathe in, let go while you breathe out. Puff learns your breath, then slowly leads you slower."*

**Rhythm:** `own`. The first breaths are **yours**, measured from your presses. Then Puff leads at your pace and stretches it by 3% a breath, up to 30% slower in total, keeping out at least 1.3 × in. So it can never "not match your breathing". It starts from you.

**On screen:**
- Puff, big, lying on a small cloud in the middle;
- a pillow pad near the bottom with a thumb mark;
- the field.

**Not on screen:** a ring, numbers, dots, a timer, and words after the teaching breaths.

**Positions and sizes:**
- Puff at (65, 128), s 1.8, on a cloud 50×12 at (65, 132).
- Pillow centred (65, 240), 60×22 (180×66 px on the phone), rounded r 8, `#2a2547` at 0.7, edge `#8a86b8` at 0.5.
- A thumb oval 7×9 on the pillow at alpha 0.4. The hit area is the whole band y 214-267, so the thumb is far below Puff and never covers it.
- Words at (65, 72), 9 units.

**2. The thumb (its job is plain, because it is direct):**
- Press the pillow and Puff **fills up at once**: f = 1 − e^(−t / 1.6 s) (60% by 1.5 s, 92% by 4 s, never quite stopping).
- Lift and Puff **lets the air out**: f falls with a 2.2 s time constant, and a wisp of breath leaves its mouth.
- Like a balloon under your thumb, cause and effect are visible in the first second.
- The pillow sinks 1 px and glows while pressed. The bell rings on the press and the tok on the lift, so the ear confirms it too.

**C's phases, in order:**
1. **Show** (breath 1): Puff breathes one `easy` breath by itself, with words. The pillow's thumb mark pulses in time with Puff's in-breath, showing that the press goes with "in".
2. **Follow** (breaths 2-4): Puff follows your thumb exactly. Each press is an in, each lift an out. Lengths are measured and clamped: in 2-7 s, out 2.5-10 s.
   - If you don't press for 8 s, Puff carries on by itself at `easy` (no fail).
3. **Lead** (breaths 5-12): Puff breathes by itself at the median of your measured breaths, ×1.03 per breath (capped at ×1.3, out ≥ 1.3 × in). Your thumb is optional.
   - Pressing while Puff breathes in makes the pillow glow warm: you are breathing together.
   - If your presses differ from Puff's pace by more than 25% for 2 breaths in a row, Puff moves halfway toward your pace. It gives way to you, never the other way round.

**1. When to breathe (seen coming):**
- In Follow you decide, so there is nothing to predict.
- In Lead, a faint "fill line" (a dashed outline of Puff at full size, alpha 0.2) shows where Puff is swelling to.
- Puff slows into the top (`sss`) and into the bottom, with the bell and tok and the bleeding colour as in A.
- Puff's in-breath is also mirrored on the pillow: its thumb mark brightens as Puff fills. A peek at the pillow says "press now".

**3. Rhythm:** `own` by default. The `easy`, `soft478` and `478` presets also work in C: Follow is then skipped, and Puff leads at the preset from breath 2.

**The first 25 s:**

| s | What happens |
|---|---|
| 0.0 | Sleep is tapped; the UI and veil fade. |
| 0.5-2.0 | Puff on its cloud and the pillow fade in. |
| 2.0-3.0 | Word: "Just watch" (teaching nights only). |
| 3.0 | **Breath 1, the demonstration.** Puff fills for 4 s. Word: "Breathe in". The thumb mark on the pillow brightens with it. |
| 7.0 | Bell. Puff empties for 6 s. Word: "Breathe out". |
| 13.0 | Tok. Rest 1 s. |
| 14.0 | Word: "Press while you breathe in" (teaching nights only). The thumb mark pulses slowly (2.4 s). |
| 14-22 | The player presses when ready: Puff fills, the pillow glows. If there is no press by 22.0, Puff starts breath 2 by itself. |
| ~16-25 | The player lifts: tok, Puff empties. Word: "Let go to breathe out" (the first lift only). Breath 3 starts on the next press. |

**Fade and hand-over:**
- Over breaths 1-12, Puff's alpha drops 1.0 → 0.6, the pillow 0.7 → 0.3, the fill line 0.2 → 0, and the sound 1.0 → 0.5.
- From breath 5, one dim sheep hops the fence at each of Puff's out-breaths.
- After breath 12, over 3 settle breaths, Puff and its cloud drift down to the sleeping spot (65, 232), shrinking to s 1.0 (`sss`). The pillow fades out, and Puff's breathing becomes the drift breath, still at your stretched pace (`drift = your last breath`, slowing to in 5, out 8 by p 0.8).

**Strength:**
- The thumb is no longer a timing test. It **is** your breath.
- The rhythm starts from you, which answers "it didn't match my breathing".
- The touch means something: Puff is breathing your breath.

**Risk:**
- It is the most to build.
- A press-and-lift for 3 breaths still needs a hand.
- Very fast breathers are clamped to 2 s in.

---

## Which version I'd bet on

**Version B, Over the Cloud, with the `easy` rhythm.** It answers the three problems most directly:
1. The drawn path shows every change coming, and the bell and tok mark each one.
2. There is no thumb at all.
3. The `easy` rhythm has no long hold.

It is also the only version where the breathing *is* the sheep counting, so the night is one thing from Sleep to black.

C is my second choice: it is the best answer if the Director wants to keep the hand, and the only one that starts from his own breath. A is the safe fallback.

Build all three as one standalone prototype (`proto/breath.html?v=a|b|c&r=easy|soft478|478|own`) and let the fresh-eyes test choose.

## The fresh-eyes test

**Who:**
- At least 5 people who have never seen the app (not the Director). Each sees one version, rotated so every version gets at least 5 testers.
- If no people are available, Bea runs 5 fresh agents per version, each given only a 2 fps screenshot strip of the first 60 s and a timed list of the sounds. That is a weaker first gate; the real pass needs people.

**Setup:**
- A phone at 390×800 in a dim room. The tester lies down. Sound at the default level; Android if possible.
- They are told only: *"This is a bedtime app. Press Sleep, then do whatever feels natural."*

**Questions:**
1. At 30 s: *"What is it asking you to do?"*
2. During breath 3, paused once in each phase in random order: *"Right now, should you be breathing in, out (or holding)?"*
3. While paused: *"How much longer until that changes?"* (pass if the answer is within 2 s).
4. *"Close your eyes for the next breath. Raise your hand when you think you should start breathing out."* Note the delay from the real top of the breath.
5. *"What is your thumb for?"* (A and B: the right answer is "nothing". C: "press while I breathe in".)
6. *"Did the pace feel like your own breathing, too slow or too fast?"*
7. After 2 minutes: *"Was anything confusing, or did anything get brighter?"*, and *"How calming, 1 to 5?"*

**Pass mark (per version):**

| Question | Pass |
|---|---|
| Q1 | at least 4 of 5 say the rule in their own words |
| Q2 | at least 90% of phase answers right |
| Q3 | at least 4 of 5 within 2 s |
| Q4 | at least 4 of 5 raise a hand within 1.5 s |
| Q5 | at least 4 of 5 right |
| Q6 | at least 4 of 5 say "about right" |
| Q7 | nobody saw anything brighten; median calm at least 4 |

A version that fails Q1, Q2 or Q5 is out. Ties go to the better Q4, because eyes closed is the real use.

## Questions for the Director
1. **Which guide:** which breathing guide should we build first?
   - The sheep climbs to a cloud, then slides down (Recommended): the sheep is your breath; no touch.
   - Puff breathes with you: press a pillow while you breathe in; Puff learns your pace.
   - One bubble that grows and shrinks: the plainest; no touch.
   - Build all three and let fresh testers choose.
2. **Rhythm:** what pace should the breathing use?
   - Easy: in 4, out 6, no hold, slowly growing to in 5, out 8 (Recommended).
   - Your own pace, learned from your first breaths, then a little slower.
   - Ease into 4-7-8: the hold grows from 2 to 7 s over the first 4 breaths.
   - Keep full 4-7-8 from the first breath.
3. **Words:** when should "Breathe in / Breathe out" show?
   - The first 2 breaths of each night, for your first 3 nights (Recommended).
   - The first night only (as now).
   - The first 2 breaths of every night.

## Test results (23 Dec 2026)
Fifteen fresh AI testers, three per version and round, from phone strips and a sound list. A weaker gate than people: nobody felt a breath.
- **Round 1:** A (bubble) 3 of 3. B: all unsure at the top (hold or not?), and Puff on the cloud was taken for the sheep. C: the bell meant "in" while following and "out" while leading; the wait for the first press felt stuck; Puff's size changed too little.
- **Round 2 (B, C):** 6 of 6 knew the rule by 4 s. Left over: two half-faded sheep at once (B), the wait (C).
- **Round 3 (C):** 3 of 3, every phase right without words. Left over: all three called the press "a job".

What changed because of it:
- The sounds always mean the same: the bell = let it out, the tok = the breath in is next.
- The words say the rule first ("Breathe with Puff"), and the word changes with the bell, never after it.
- Movement shows at once after every turn (`R.ease`).
- B: one sheep only; Puff comes with the hand-over. The old sheep is gone before the next one fades in.
- C: Puff never waits. He keeps breathing, and a press takes over at once, wherever he is in his breath. His breath is a third bigger, the scene dims with it (the frame brightens by at most 2.3 of 255), and the dotted ring is gone.
- No sheep hop the fence in A and C until the drift.

The Director's stars before playing: C 5, B 4, A 2.

## As built (Build 23, 24 Dec 2026): version C in the game
- **Rhythm:** "Ease into 4-7-8" (`TUNE.puff.rhythm`): in 4 s; hold 2 s growing to 7 s; out 6 s growing to 8 s; 1 s rest. Breath i uses a + (b - a) ss(i / 4).
- **Breath 1:** Puff shows it, with the words. **Breaths 2-4:** your press is the in and your lift is the out; no hold is asked. Puff never waits: 1 s after an out he breathes the next one himself, and a press takes that breath over at once, from his current size (fill 1 - e^(-t/1.6 s), empty e^(-t/2.2 s)). A press held past 10 s lets go by itself.
- **From breath 5 Puff leads:** from your median in and out (clamped 2-7 s and 2.5-10 s) to 4-7-8. The hold glides from 2 s (or from the longest hold so far) to 7 s by breath 12, with no jumps. Pressing then only marks the breath "breathed along". Never pressed: the plan from breath 1. The lab's give-way-after-misses adaptation was left out, because it would fight the glide to 4-7-8.
- **The hold reads "not yet":** Puff stays full and perfectly still (no bob); his glow turns warm cream; the hum plays; "Hold" shows on breaths 1-2; there is no sound at the top. The bell rings only as the out starts, and the tok only as an in starts.
- **Words:** these show on the first two breaths of every night, for returning players too: "Breathe with Puff" (intro), then "Breathe in", "Hold", "Breathe out". The press cue "Press while you breathe in" shows until your first press; then "Breathe in" and "Let go to breathe out".
- **Timing:** `cycleMs` 20 s (the longest planned breath, 4+7+8+1); N = floor((len - end - tail 60 s - intro 3 s) / 20 s), capped at 12, and no guide if it comes out below 4 (3 min: 4, 5 min: 10, 10 min and longer: 12). A breath starts only by lb(i), so a slow breather gets fewer breaths and Puff hands over early, never late. Then come 3 settle breaths (Puff sinks to his sleeping spot and melts under the veil) and the drift, with one sheep per drift breath.
- **Stars:** still one jar star per 4 guided breaths, up to 3 (open question: "a jar star every breath").
- **Look:** Puff at (65,128), scale 1.5, a third bigger at full; a cloud under him; the pillow pad at (65,240) (touch band y > 214); a glow by phase (in lilac, hold cream, out dusk blue). The veil thickens by 0.08 f so his breath never brightens the frame. The dotted ring is gone.
- **Menu:** the switch reads "Breathe with Puff · 4 min" (the guide's own length for this rhythm).
- After Bea's play-test: a press shorter than 0.6 s is a tap, not a breath (no bell, no pace learned); a press within 0.7 s of a lift, or after a tap, goes on with the same breath for up to 10 s. A press that joins Puff mid-in or mid-hold rings no second tok. "Hold" and "Breathe out" show on breaths 1-2 only.
- **Build 24 (25 Dec 2026), the sheep jump with the breath (the Director's order):** there is one sheep per breath from breath 1, through the settle and the drift, with the same movement all night.
  - In: the sheep runs at the fence and rises as Puff fills. Hold: it floats over the fence, still. Out: it comes down on the far side as he empties, then trots off and fades. Rest: the next sheep walks up and fades in.
  - Its lift is L·hf(f / amp), measured from the fullness it left the ground at, so it moves with Puff when the player presses early, lets go early, holds or taps.
  - Build 25 (the Director's pick, "Always get over"): a press let go before 45% full still sends its sheep over, in a small hop of its own (1.6 s, 12 px). A press during that hop leaves it to land first. x only moves forward.
  - Each landing over the fence is one hop, counted once. The hop sound plays at the landing, in the drift only. Specials still start only in the drift.
  - Hand-over: Puff no longer sinks through the sheep. He fades in his place over the settle while Puff asleep fades in at sleepSpot.
  - Values are in `TUNE.puff.sheep`.


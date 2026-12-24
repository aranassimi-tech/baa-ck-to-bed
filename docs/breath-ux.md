# Breathing with Puff: usability walk-through (Build 22)

Uma (UX Designer), 23 Dec 2026. I played the start of a night by emulated touch at 390×800 on port 8823, with a screenshot every 2 s. I ran two people:
- **New:** an empty save.
- **Returning:** `breaths` 40, `nights` 6, which is the Director's case.

Each person played two ways: **watch** (no touch) and **follow** (press at the invite, lift when the words say to).

This page is weighted to what the Director said confused them: **when** to breathe in, hold or let go; **what the thumb does**; and **the rhythm**.

Screenshots and logs (phase, breath and the word on screen every 2 s) are in `/tmp/claude-0/s/216071447072/scratchpad/breath/`: `new-watch/`, `new-follow/`, `ret-watch/`, `ret-follow/` and `log-*.txt`. The walk-through script is `walk.js`. There were no console errors.

## Before the night: the Sleep Mode menu

| They see | They think | App wants | Match? |
|---|---|---|---|
| A chip with a sheep in a moon disc, "Puff" and a switch; the Sleep button reads "20 min · with Puff" | "Puff is a sheep friend who comes along." Nothing says breathing, the thumb or about 4 min. | "A 4-7-8 guide will open the night, and you'll press and hold" | **MISMATCH**: the switch promises a companion, not an exercise you take part in |

## The first breaths

| t | New person sees | Returning person sees | They think | App wants | Match? |
|---|---|---|---|---|---|
| 0-8 s (invite) | A big Puff at the bottom, a faint ring, a faint thumbprint on Puff's back, and "Rest your thumb on Puff" | The same, but **no words**: only the faint thumbprint (alpha 0.2-0.34), which is hard to see | New: "lay my thumb there and leave it". Returning: "watch the sheep?" | A press that **starts breathing in** | **MISMATCH** for both. "Rest" means leave it, not "pressing = in". The returning player gets no instruction at all (confirms Penny's item 1). |
| press (follow) | The thumb covers Puff and the middle of the ring; the hand covers the screen below | same | "Something should happen under my thumb" | Watch Puff swell and the ring grow | **MISMATCH**: the cue for "in" is under the thumb. What stays visible is the sheep rising and the word. |
| in, 4 s | "Breathe in" (new only); the sheep rises; Puff swells by 12% | The sheep rises; no word | "Breathe in, and keep the thumb down?" Nothing says how long. | Breathe in for 4 s and keep holding | Partial. Nothing counts the 4 s. |
| hold, 7 s | "Hold"; the sheep floats over the fence; the ring stays the same size | The sheep floats; no word | "Hold my breath, or hold the thumb? How long?" After 4 s in, 11 s with no air feels long. | Keep the breath and the thumb for 7 s | **MISMATCH**: "Hold" names two things. Nothing counts down. It looks like the end of "in". |
| out, 8 s | "Let go", a tok, Puff sinks | A tok, Puff sinks; no word | "Let go of the screen." Nothing says breathe out. | Lift the thumb **and** breathe out | **MISMATCH**: the word is about the thumb, and the breath is never named. In watch mode "Let go" shows even when nothing is held. |
| after out | "Rest your thumb on Puff" again | nothing | A person who left the thumb resting (as told) waits | Lift and press again, or the guide starts after **8 s** | **MISMATCH**: the beat stops. A watch cycle took 27 s (19 + 8). Someone breathing on their own is out of step from breath 2. |

**What the thumb hides:** at (65, 214) a thumb about 25 units wide covers Puff (s 1.6 at y 226) and the lower half of the ring, which are the two things that show in and out. The hand covers everything below y 200. Only the floating sheep (y 160-190), the word (y 138) and the sky stay in view.

## Penny's list (docs/breath-research.md): confirmed, corrected, added
1. Words never show for returning players: **confirmed**. `words` is false whenever `breaths` > 0, and `ret-watch` shows no word in 4 breaths.
2. The thumb covers the guide: **confirmed**. Also, the hand covers the whole lower half.
3. Too much moving: partly true. The Director didn't pick this, so it is the lowest priority.
4. Two jobs at once: **confirmed and sharpened**. The words themselves mix them up: "Rest", "Hold" and "Let go" are all thumb words, and none says breathe.
5. Hold looks like the end of in: **confirmed**. The ring doesn't change; only the sheep drifting shows it.
6. The beat stops: **confirmed**, 8 s per breath for breaths 1-4 (27 s cycles). **Added:** a thumb left resting, which the invite asks for, makes every breath wait.
7. No start: **confirmed**.
8. **New:** the Puff switch promises a friend, not a 4-minute exercise.
9. **New:** nothing ever shows the count. 4, 7 and 8 s are invisible, so the hold always feels "too long".

## Top 5 fixes, by effect
1. **Take the timing off the thumb.** Puff breathes on a fixed beat whatever the thumb does. The thumb **rests** anywhere on a pad below Puff (y 236-262) to join: a buzz and a warm ring mark each phase change through it. There is never a press or lift on time. Put the guide (Puff and the ring) higher, at about y 150, so the hand can't cover it. This fixes both "what does the thumb do" and "the thumb hides it".
2. **Name the breath, not the thumb, on every night.** Show "Breathe in", "Hold", "Breathe out" with a big soft count (4·3·2·1 / 7…1 / 8…1) for the first 4 breaths of **every** night, then fade. A returning player still gets words, at a lower alpha.
3. **Make the rhythm kinder.** Keep the 4-7-8 ratio (the Director's pick) but count fast at first and slow down: the method itself allows a faster count for beginners. For example, breaths 1-2 at about 0.6× (11 s), up to 1.0× by breath 6. The numbers are Gus's call.
4. **A steady beat that never waits.** Remove the 8 s and 3 s invites. Each breath follows the last with a 1 s rest, so the player's own breath can lock on.
5. **Watch one breath, then join** (below), and **rename the switch** "Breathe with Puff · 4 min" with a breath icon (Puff with a rising wisp). The Sleep button line becomes "20 min · breathe first".

## The start: yes, watch one breath first
After Sleep, the scene dims (1.5 s). Then:
1. "Watch Puff" shows, and Puff does **one** breath alone with the ring, the words and the count (about 11 s at the fast count).
2. During the out, the pad below fades in with "Rest your thumb here to join".
3. Breath 1 starts on the beat whether or not a thumb is down.

A returning player gets the same breath with the words at a lower alpha. Touching the pad during the demo just joins it early. Skip stays top-right.

## Gus's versions (docs/breath-v3.md): I back B, "Over the Cloud"
Version B answers all three of the Director's confusions:
- **When:** the drawn arc shows each change coming, and the bell and tok mark it.
- **The thumb:** there is no thumb job, so nothing to time and nothing hidden.
- **The rhythm:** it runs on a fixed beat with no waits.

It also already does "watch one breath, then join": breath 1 is the demonstration.

Three changes I'd ask for:
1. **Words on every night**, not only on teaching nights: "Breathe in" and "Breathe out" for the first 2 breaths at a lower alpha for returning players. This is the Director's case, and it covers the "watch and forget to breathe" risk.
2. **Rhythm `soft478`, not `easy`, as the default.** The Director picked 4-7-8, and soft478 eases into it with a hold the sheep sits through. That keeps his pick and fixes "the hold felt too long". This is his call; see the question.
3. **An optional resting thumb:** a light buzz at the top and the bottom of each breath for anyone holding the phone with eyes closed. There is no press-and-lift timing.

C is my second choice if the Director wants the hand to steer. Version A is clear, but it loses the game's own picture.

**Question for the Director:** which rhythm should be the default? soft478, easing into 4-7-8 (recommended) / easy, no hold / full 4-7-8 from breath 1.

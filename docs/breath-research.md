# Why the breathing confuses, and what others do

Penny (Producer), 23 Dec 2026. The Director on Build 22: "The breathing thing is still confusing! Research and work to find a perfect solution! Dont stop until you are all happy!"

## How far to trust this
From web search summaries only. The study and review pages could not be opened from here, so read each line as a pointer, not as proof. Nothing found tests a press-and-hold thumb like ours.

## What the search turned up
- A game-like breathing app (Breeze, 16 people) was liked and still worked, but its breathing instructions were **less clear** than a plain breathing app's.
- In a study of a breathing device (ViBreathe), a user said the change between in and out was not clearly marked, "so sometimes I didn't know when to breathe in, and when to breathe out". A mode that reacted to the user's breathing was harder to learn than fixed guidance, and subtle cues were missed.
- Plain visual guidance on a tablet was "clear and easy to follow", though rigid. A subtle, heat-based cue was harder to follow.
- Extra visuals around the guide distracted people (an AR study).
- Dodow, a bedside light: breathe in as it grows, out as it shrinks. One rule, one shape, nothing to do. Even so, one buyer watched the light and forgot to breathe.
- Apple Watch Breathe: one growing and shrinking shape plus taps on the wrist, so eyes can close.
- A therapist reviewing a circle app missed a sound for in, hold and out, for closed eyes. Another app swapped its timers for the words "Inhale" and "Exhale".
- 4-7-8 can make beginners lightheaded. 4-6 is often called gentler, but that claim comes from an app seller. No good evidence that either is better for falling asleep.

## What is wrong in Build 22 (checked in the code and on screen)
1. **The words never show for existing players.** They need a save with no touched breath (`breaths` = 0), and Build 20 already counted breaths. The Director most likely saw no words at all.
2. **The thumb covers the guide.** You press on Puff, and Puff is the thing you must watch.
3. **Too many things move at once:** Puff, the ring, the glow, the sheep, the cloud, the next sheep, a number. Nothing says which one is your breath.
4. **Two jobs at once:** breathing and working a button, 11 s of holding, then a lift on time.
5. **Hold looks almost like the end of in.** Nothing marks the change except a sheep drifting.
6. **The beat stops:** up to 8 s of waiting before each of the first breaths, so there is no rhythm to fall into.
7. **No start:** the night begins without showing one breath first.

## Rules for the new version
1. One shape is your breath. It grows: in. It stays: hold. It shrinks: out. Everything else is quiet or gone while you learn it.
2. The change between phases can't be missed: by eye, by ear, and by word while learning.
3. The thumb never covers the guide, and the breathing works fully without touching.
4. A steady beat that never waits.
5. It shows you one breath before it asks you to join.
6. Fresh eyes must get it: people who know nothing say what to do, and when, from breath 1.

## What the Director said confused them (23 Dec 2026, Inbox)
Picked: **When to breathe**, **What the thumb does**, **The rhythm** (the hold felt too long, or didn't match their own breathing). Not picked: "Too much going on". So the rhythm (4-7-8) is open again, and points 1, 2, 4, 5 and 6 above matter most.

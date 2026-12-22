# Baa-ck to Bed: Build 17 review

Gus (Game Designer), 22 Dec 2026. The Director's order: "...Then look everything through and see if it works for a game! Then look Whats next in the pipeline!"

**How I tested it:**
- Played at 390×800 in Chromium (Playwright) at 21:00, so the farm was in its night part:
  - title;
  - pick;
  - a 20 s test night through to the black screen and the hold-to-wake;
  - a fresh farm, then 5 minutes of tapping and buying;
  - every farm tab;
  - a mid-game save on the pick screen, the jar sky and the comfort menu.
- Ran `farmsim.js` (`errs 0`) and `nightsim.js` (`errs 0`).
- Labels are being added right now (Uma and Wren), so I ignored missing text.
- Screenshots: `/tmp/claude-0/s/216071447072/scratchpad/rv17/` (`night-strip.png`, `tabs-strip.png`, `mid-strip.png`, `34-farm-m5.png`).

## 1. Does it work as a game?

**Yes. Both loops work, there were no errors in Build 17, and the two modes are linked.** The weak spots are long-term pacing and showing the player how the modes feed each other.

| | What happens | Verdict |
|---|---|---|
| **Sleep Mode loop** | Pick a moon, then Sleep. The sunset fades into the night, the sheep count themselves, you catch dream stars, the sheep curls up, the screen goes black, and the phone locks itself. | Works and feels calm. The 20 s test ran clean to black, and hold-to-wake goes back to the pick screen. |
| **Farm loop** | Tap the flock for wool, hire helpers, reach milestones and buy upgrades. Quests and badges pay XP, and levels open new features. Prizes unlock fields and fences for the night. | A real idle game. Wool/s went 0 → 44 in 5 minutes. |
| **First 5 minutes (farm)** | Level 3 after 1 minute, 29 lambs and 15 dogs by minute 5. The first prize (stone wall, 5k) was never reached, because buying keeps draining the bank. In the same 5 minutes XP stalled at 4 for 4 minutes. | Too few wins after minute 1. |
| **First day** | Sim: the stone wall and hilltop on day 1. Basket, sack, flock sheep and calendar moon all work. | Good. |
| **First week** | Sim: hedge on day 2 and pond on day 3. The first season change and festival come on day 8. | Front-loaded: 4 of the 6 prizes are gone in 3 days. |
| **Pace to the end** | Real modules: the moon gate on **day 29** for a 2×5-minute sleeper. Spec sim: day 30; the grinder day 19; the non-sleeper not by day 60. | **About a month: holds.** |
| **Reasons to come back** | Daily basket, offline sack (×2 after a night), quests, weekly season and festival, the jar, the calendar strip. | Present, but mostly hidden behind icons until tapped. |
| **Modes feed each other** | Night → farm: a dream sheep (+10% each), the rested ×2 sack, the basket's next step. Farm → night: fields and fences. | The links exist but are invisible: nothing on screen says "you slept, so you earned this". |

### Top 10 problems, by impact

1. **An 18-day prize drought.**
   - The log fence comes on day 11 and the moon gate on day 29, with nothing in between except the slow goal bar (about 4% a day).
   - This is the biggest churn risk.
   - **Fix:** add 5-6 small prizes in the gap (night extras: fence lanterns, a sky theme, wool dyes, a moon face, sheep pyjamas), priced so one lands every 2-3 days, and retune in `farmsim.js`. Move the hedge to about day 4 and the pond to about day 7.
2. **Sleeping helps the farm, but the player never sees it.**
   - Rested ×2, +10% per dream sheep and the basket step are silent numbers.
   - **Fix:**
     - the morning sack shows a sleeping-sheep stamp with "×2";
     - last night's dream sheep walks out of the barn on the first visit;
     - a small flock-bonus chip by wool/s.
3. **A farm prize doesn't reach the night with a moment.**
   - A bought field just becomes another picture on the pick card.
   - **Fix:** the next pick screen preselects the new field with a sparkle, and the first night there gets a special goodnight line plus one rare event (a pond reflection star, wind on the hilltop).
4. **A combo quest can't finish if you're already mid-combo.**
   - `farmgoals.js` counts only *crossings* of 25 and 50 (`farm.js:73`). Assigned while the combo sits at ×3, it stays 0/1.
   - **Fix:** count it done if the current combo is at or above the target.
5. **Quests stall the first levels.**
   - At level 3 my run had fireflies 0/3, combo 0/1 and upgrades 0/1, so there was no XP for 4 minutes.
   - **Fix:**
     - one free reroll per quest every 10 minutes;
     - never deal a quest the current time of day can't serve (fireflies need night, butterflies need day);
     - the first three quests are scripted easy ones (tap 50, own 5 lambs, buy a dog).
6. **The goal bar goes backwards.**
   - It shows bank ÷ price, so every purchase drops it, and a player who buys often never reaches the stone wall in the first session.
   - **Fix:** lower the stone wall to 1.5k so it lands by minute 3. Show a small "time to goal" estimate next to the bar.
7. **The first session has no big event.**
   - In 5 minutes I caught no golden sheep or shooting star (every 180 s ±60, 8 s on screen, easy to miss).
   - **Fix:** the first big event is guaranteed in the first 90 s, with a tour pulse. After that the normal timer runs.
8. **Sleep Mode has little that's new after the first week.**
   - The flock caps at 12, and nights look alike.
   - **Fix:**
     - the night sky follows the farm season (blossom petals in spring, snow in winter);
     - each owned field gets its own night touch;
     - the constellation book grows with every jar.
9. **The weekly season change passes quietly.** It is the main weekly beat.
   - **Fix:** on the first open in a new season:
     - a festival card on the pick screen and the farm;
     - the keepsake revealed on the flock;
     - the festival quest pinned above the normal three.
10. **Bugs from work in progress.**
    - With today's uncommitted text edits, the farm throws `Cannot access 'HN' before initialization` (`js/ui/farm.js:96` uses `HN`, which is defined on line 176), so the barn door doesn't open.
    - **Fix:** Theo moves `HN` above the `FK` object before this ships.
    - Not in Build 17 itself, but it blocks the farm.

Smaller notes:
- At local night the farm is navy and fairly dark, which is the Director's choice. Bea should check the contrast at 23:00.
- The quest rings and the season wheel only make sense once tapped. The new labels may fix this.

## 2. What's next

| Update | Items | Value to players | Size |
|---|---|---|---|
| **v2.3 Steady goals** (recommended next) | 5-6 small night prizes to fill days 11-29, with a retuned ladder; quest fixes (combo, reroll, time-of-day aware, scripted first three); stone wall at 1.5k; a guaranteed first event; a time-to-goal estimate | Fixes the biggest drop-off (week 2 to 4) and the first session | M |
| **v2.4 Good morning** | a morning card after a finished night (new sheep, ×2 sack, basket, jar stars, as icons); the dream sheep walking in from the barn; the new field preselected with a sparkle; a special first-night line on a new field | Makes "sleep feeds the farm" visible: the game's unique hook | S |
| **v2.5 Festivals** | season-change event cards; a 3-step festival track per season; a seasonal visitor sheep (spring lamb, winter snow sheep); season-matched night skies in Sleep Mode | A weekly reason to come back, and lifts weeks 2-5 | M |
| **v3 New lands** | 2 new fields (orchard, snowy hill) and 2 fences, each with its own night look and sound; year-2 festival prizes; 6 more constellations; a constellation book | Content for players past day 30 | L |
| **v3.1 Share and ritual** | a postcard image of your star sky or farm (Web Share); an "Add to Home Screen" tour for a fullscreen night on iPhone; a sound pass (a pad per field, optional soft rain); haptics on catches | Word of mouth, a better night on iPhone, polish | S-M |

## QUESTIONS
1. **Which update next?** v2.3 Steady goals (Recommended) / v2.4 Good morning / v2.5 Festivals / v3 New lands.
2. **What fills the day 11-29 gap?** Small night extras: lanterns, sky themes, wool dyes (Recommended) / 2 more fields and fences / spread the 6 prizes out evenly.
3. **A morning card after a finished night?** Yes, a short icon card (Recommended) / only the sack stamp / no.

# Baa-ck to Bed: Game mechanics review

## For the UI programmers: what the rules side gives you (Theo, 23 Dec 2026)
The Director picked the recommended option of all four questions (final).
- **Fix 1, morning:** `B.farm.morning(now)` is a peek and changes nothing. It returns:
  - `{away s, sack wool (pending + this visit, x2 when rested), rested, bonus, welcome wool (0 if none), moons (cal.n 0-6), dream (new dream sheep since the last visit), dreamPct, due}`;
  - `bonus` is `{kind 'min' | 'gold' | 'rest', n, step 0-6, rested, moons}` or null.

  `B.farm.claimMorning(now)` applies it all (open, collect, the welcome, then the day's bonus) and returns `{sack, rested, away, welcome, bonus {kind, n} | null, dream}`.
  - Rested means `nights > farm.seenNight`, the same test the sack uses; `open()` keeps it in `basket.rest` for the basket.
  - The step comes from `cal.n`; `basket.step` stays in old saves, unused.
  - The old `open()`, `collect()`, `basket()` and `openBasket()` still work.
- **Fix 2 and 5, income:** `B.farm.income(now)` returns `{base (helpers' wool/s before bonuses), rate, tap, rush (multiplier), rows}`. Each row is `{id, n, pct}`; `pct` is a share, so 0.3 = +30%. The rows are:
  - `flock` (dream sheep);
  - `hats` (season hats, which are the rosettes);
  - `badges` (with `floor: true` while the old-save floor applies);
  - `lucky` (lucky dream sheep, `taps: true`: it multiplies taps only).
- **Fix 3, helper cards:** `helpers()[i].gain(k)` gives the wool/s this buy adds, for `k` = 1, 10 or `'max'`, milestones included. `helpers()[i].next` is the next milestone level, as before.
- **Fix 4, badges:** there are 23 badges now (`ach.own: []`), at `achK: 0.025`.
  - Badges stay in `farm.ach`. The bonus is `max(farm.achFloor, 0.025 x badges that still count)`.
  - `achFloor` is set once on load, from the old count x 0.01, so no save loses income.
  - Several new badges at once raise one event: `'ach' {id (the first), ids [], n}`. The 8 s toast gap is UI work.
- **Fix 5, festival:**
  - `B.farm.questsAll(now)` returns the three quests plus the festival as a fourth: `{id: 'festival', season (its id), fest (season index), kind, n, goal, done, claimed, hat, pct}`. Claim it with `claimFestival()`.
  - `festival()` now also returns `hat` (the keepsake kind: crown, sunhat, acorn or bobble) and `pct`.
- **Fix 6, level and goal:**
  - `B.farm.nextLevel()` returns `{lvl, xp, feat [names], helpers [ids]}`, or null at the top level.
  - `goalEta()` adds `show`: `'clock'` (under 2 h), `'moons'` (1-30 nights) or null (draw only the bar). Remove the 99 cap in the UI.
  - `B.farm.scarves()` returns 0 (scarves are cut); `save.caps` is kept.

Gus (Game Designer), 23 Dec 2026. The Director: "Look the mechanics through! It feels like sometimes it dodint make sense!" and "Everything feels cluttery! Make it cleaner!"

**Scope:** this doc covers rules and numbers. Uma owns layout in `docs/menu-declutter.md`; where a fix needs a screen change, it names what must be shown and leaves where to her.

**What I played (Build 20, 390×800, no console errors):**
- a fresh Game for 4 minutes (tapping, buying, quests);
- a mid-game save (level 11, summer, 9 h away after a night): the morning sack and every tab and card.

Screenshots: `/tmp/claude-0/s/216071447072/scratchpad/mech/` (`s1.png` to `s5.png`, `f-200.png`, `q-16.png`).

**The short answer:** the core (tap, helpers, prizes) makes sense. The confusion comes from three things:
- **seven bonuses that change wool/s with no visible cause**;
- **two different "golden sheep"**;
- **three separate daily rewards** that all mean "come back after sleeping".

## 1. Every mechanic

"Why?" asks whether the player can see why it happened.

| # | Mechanic | What it does | Why? | What's confusing or overlapping | Verdict |
|---|---|---|---|---|---|
| 1 | **Wool** (the only currency) | buys everything | yes | none | keep |
| 2 | **Tap the flock** | 1 + 3% of wool/s per tap; the sheep squashes and a number pops | yes | none | keep |
| 3 | **Combo** (×1 to ×3) | fast taps raise a meter, which multiplies taps | partly: the meter shows ×2.3, but not that speed drives it | a second tap multiplier next to crits and frenzy | keep (Uma shows it only while tapping) |
| 4 | **Crits** "Super fluff" (5%, ×10) | a random big tap | yes: a big gold pop | three tap multipliers stack (combo × crit × frenzy) | keep |
| 5 | **Helpers** (8) | wool/s; price ×1.15 a level | mostly | the green "+14/s" above the buy pill is the helper's **total**, but it reads as "what this buy adds". The **padlock** means both "can't afford yet" (Wee Lamb at 0 wool) and "locked until level 2". | explain better (fix 3) |
| 6 | **Milestones** (×2 at 10, 25, 50…) | double one helper | partly: the bar fills | the pink "x2" by the bar has no target ("×2 at 50") | explain better (fix 3) |
| 7 | **Buy ×1 / ×10 / Max** | bulk buying | yes | none | keep (Uma: one chip) |
| 8 | **Upgrades** | ×2 per helper (5 each); taps +2% of wool/s (5) | yes: each card shows before → after | the helper ×2 overlaps milestones; both are "double a helper" | keep |
| 9 | **Farm level + XP** | XP from quests, events and prizes opens helpers and features | partly | the level card shows "4/6" with nothing about what the next level opens. The level also appears in the Badges tab. | explain better (fix 6) |
| 10 | **Quests** (3, with reroll) | small tasks pay wool and XP | partly | labels are too short: two rings both said "Flock" (one meant lambs, one collies); "Ups" means upgrades | explain better (Uma merges them into a goal ribbon; fix 6 sets the wording) |
| 11 | **Festival quest** | one per season, pays a rosette and a hat | no | hidden in the season card; "Fleece Fair 0/5" doesn't say what to do (reach a ×3 combo 5 times) | merge into quests (fix 5) |
| 12 | **Seasons** (7-day calendar, cycling) | look, festival, keepsake | yes for the look | the season card says "0 days left" on the last day | keep; say "Last day" (fix 6) |
| 13 | **Rosettes** (+10% each, up to 20) | the festival reward | no | in the income card, the row labelled "Rosettes" also adds the **badge** bonus | merge with keepsakes (fix 5) |
| 14 | **Keepsakes** (season hats) | cosmetic; the flock wears this season's | barely | a second festival reward, separate from the rosette | merge with rosettes (fix 5) |
| 15 | **Badges** (63, +1% wool/s each) | trophies | no | 40 of the 63 are "own N of a helper", which repeats the milestones. Toasts arrive one after another ("Season Ticket", "Little Glow", "Jar of Light"…) and the tab shows a 9+ count. | simplify (fix 4, Q3) |
| 16 | **Golden sheep / shooting star** (Game, every 3 min) | tap for a bag, a ×7 rush or a ×10 tap frenzy | partly: a toast | **shares its name with Sleep Mode's golden sheep (#22), which does something else** | keep; rename one (fix 2) |
| 17 | **Butterflies / fireflies** | tap for 10 s of wool/s | yes: a small pop | a quest named "Fireflies" also counts butterflies | keep |
| 18 | **Morning sack** (50% offline, 8 h cap, ×2 rested) | wool earned while away | yes, and clear | "Away for 9:00" reads like a time of day | keep; show "9h" (fix 6) |
| 19 | **Daily basket** (7 steps, a bigger step after a night) | once a day | no | a second "welcome back" card right after the sack; its steps look like the Sleep Mode moon calendar but run separately | merge into the sack (fix 1, Q1) |
| 20 | **Dream flock** (+10% per finished night, up to 12) | sheep in nightcaps graze in the Game | no | the main Sleep → Game link, but only shown deep in the income card | explain better (fix 1) |
| 21 | **Rested ×2** | sack ×2 after a finished night | yes, on the sack ("Well rested x2") | the basket uses its own "rested" test (nights since the last basket), so the two can disagree | merge into one rule (fix 1) |
| 22 | **Night golden sheep** (Sleep Mode) | 3 jar stars, plus a hidden **+10% Game tap power** each (up to 20) | no | invisible in the Game, and the same name as #16 | simplify (fix 2, Q2) |
| 23 | **Caps given → scarves** (Sleep Mode capless sheep) | one scarf per 10 caps on a helper sprite; cosmetic | no | shown as "ribbon ×N" next to the rosette, so it looks like a third reward | cut (Q4) |
| 24 | **Prizes** (5 fences and fields, 6 extras, the moon gate) | unlock things for Sleep Mode | yes: "In your bed" | the goal-bar estimate switches between a clock and a moon with no key, and reads "99" when far off | keep; fix the estimate (fix 6) |
| 25 | **Extras and dyes** | lanterns, sky and wool colours at night | partly | a dye is changed by tapping the sheep on the Sleep Mode card, which nobody tells you | explain better: a tour on the first dye (fix 1) |
| 26 | **Dream stars, jar and constellations** (Sleep Mode) | tap stars at night; a full jar adds a constellation | yes | no Game link, which is fine | keep |
| 27 | **Moon calendar** (Sleep Mode, 7 moons → a star) | counts nights in a week | yes | a 7-step tracker next to the basket's 7 steps | merge: the sack's bonus step reads from it (fix 1) |
| 28 | **Day and night** (real clock) | events and look swap | yes | the toast at each switch adds noise | keep; drop the toast (fix 4) |
| 29 | **Prestige** | none (the Director: one long year, no reset) | — | none left in code or UI | done |

**Count:** wool/s today is multiplied by up to **seven** things: milestones, upgrades, dream flock, rosettes, badges, a rush, and (for taps) night gold and frenzy. Only the first two are shown where they happen.

## 2. Top fixes, in order

### Fix 1: make "sleep feeds the Game" one visible rule (the Sleep Mode ↔ Game link)
**Today the link is real but scattered:** a dream sheep (+10%), the ×2 sack, the basket step, and a hidden tap bonus, each with its own rule.

**New rule (one sentence for Wren's tour):**

> Every finished night gives your farm a **dream sheep** (+10% wool for good, up to 12) and makes your next **morning sack** a **double** sack.

The morning card becomes the one place where this is shown:
- **Sack:** away wool, ×2 when rested (as now).
- **Bonus row (replaces the basket card):** the moon calendar's moons for this week (Sleep Mode's 7-moon strip, `cal.n`), with tonight's filled moon. The reward for that step comes from today's basket table (`TUNE.farm21.basket`: 30 min, golden sheep, 60 min, 30 min, 120 min, golden sheep, 240 min). With no finished night, the row shows today's moon empty and the small 10-minute gift.
- **New dream sheep:** if a night finished since the last visit, the card shows the new nightcap sheep with "+10%". On closing, that sheep walks out of the barn into the flock.

Rules and files:
- `js/game/farmgoals.js` `basket(now)`: "rested" uses the same test as the sack: `save.nights > farm.seenNight`, taken **before** `open()` updates `seenNight`. Add `basketStepFromCal = true`; the step index becomes `cal.n − 1` (the night's place in the week) instead of `basket.step`.
- `js/ui/farm.js` `sackCard` / `basketCard`: one combined card; layout by Uma.
- A dye tour: on the first dye bought, one pulse on the Sleep Mode card's sheep (`js/ui/pick.js`, after Uma's menu work).
- **Old saves:**
  - `basket.step` stays in the save, unused, so nothing is lost;
  - `basket.day` still limits the bonus to once a day;
  - a pending `welcome` basket is paid inside the first combined card.

### Fix 2: one meaning for "golden sheep" (Q2)
- **Game (#16):** keeps the name **golden sheep** (day) and **shooting star** (night).
- **Sleep Mode (#22):** renamed **dream sheep with a golden cap** ("lucky dream sheep", Wren's call) for text and tours. It still gives 3 jar stars.

Its hidden +10% tap power each (`goldTapK` in `js/game/farm.js` `tapBase`), recommended:
- show it in the income card as its own row, "Lucky dream sheep: taps +N%";
- or (Q2, option 2) fold it into the dream flock bonus. Then a lucky dream sheep counts as one dream sheep (+10% wool/s) instead of +10% taps, and `goldTapK` goes away.

Either way the player sees the bonus where wool/s is explained.

**Old saves:** `save.gold` is kept. With option 2, existing gold sheep become dream-flock entries up to the cap of 12, and the extras are dropped. Taps lose at most 20%, but wool/s gains, so the net is positive for every save that has a helper.

### Fix 3: helper cards say what a buy does
- The green number above the buy pill becomes the **gain from this buy**: `+{rate × (lvl+k) / lvl − rate}/s` for the chosen ×1 / ×10 / Max, including a milestone reached by the buy. The helper's total moves next to its name (small, ink-coloured). `js/game/farm.js` `helpers()` adds `gain(k)`; `js/ui/farmtabs.js` draws it.
- **Padlock** only for "opens at farm level N". When you can't afford a buy, the price is shown greyed with no padlock. `js/ui/farmtabs.js`.
- The pink "x2" becomes "×2 at {next}", using `helpers()[i].next`.

### Fix 4: fewer, calmer badges and toasts (Q3)
- **Cut the 40 per-helper badges** (own 1/10/50/100/200 of each helper), which repeat the milestones. That leaves 23:
  - total wool 7;
  - golden 4;
  - seasons 4;
  - taps 4;
  - fireflies 4.
- So the badge bonus doesn't shrink, `achK` goes from **0.01 to 0.025** (23 × 2.5% = 57.5%, against 63% before; the sim impact is under 1 day).
- **Toasts:** at most one every 8 s. Several new badges in a row become one toast, "3 new badges". There is no toast at the day/night switch (the sky already shows it).
- **Old saves:** earned per-helper badge ids stay in `farm.ach` but stop counting. To never lower anyone's income, add `farm.achFloor` = the old badge % at migration; the badge bonus is `max(achFloor, 2.5% × kept badges)`. In `js/core.js` (save merge) and `js/game/farm.js` `calm()`.
- Files: `TUNE.farm21.ach.own: []` and `achK: 0.025` in `js/core.js`, plus `tools/sim/farmsim.js` `S21` (same values); `js/game/farmgoals.js` `achList()`.

### Fix 5: one festival, one reward (Q1 also covers the festival)
- The **festival quest becomes a pinned fourth quest** in Uma's goals sheet, with plain wording:
  - spring "Own {n} Wee Lambs";
  - summer "Reach a ×3 combo {n} times";
  - autumn "Earn {n} wool";
  - winter "Catch {n} fireflies or butterflies".
- **One reward:** the season's hat (the keepsake) **is** the rosette. "Summer hat: +10% wool for good" is one item, worn by the flock.
- Rules unchanged (one per season, +10%, up to 20). `js/game/farmgoals.js` `festival()` and `claimFestival()` already pay both; only the names and the card change. In `js/content.js`, Wren writes four hat names with the bonus line.
- The income card row "Rosettes" splits into "Season hats +N%" and "Badges +N%" (`js/ui/farm.js` `incomeCard`).
- **Old saves:** `ros` and `keep` stay as they are, with the same count (one of each per festival).

### Fix 6: words and numbers that read right
All of these go to Wren and Uma as text and display rules, with no rule changes:
- **Quest labels name the thing:**
  - "Own 5 Wee Lambs" and "Hire 2 Wool Collies" (not "Flock");
  - "Buy an upgrade" (not "Ups");
  - "Catch a golden sheep";
  - "Reach a ×3 combo".
  - `js/content.js` `farm.quest.*`; `js/ui/farm.js` `qTag`.
- **Level card:** shows what the next level opens (an icon and a name from `TUNE.farm21.feat` and `helpers[].lvl`), and nothing about badges once Uma moves them. `js/ui/farm.js` `levelCard`.
- **Season card:** "Last day" when `daysLeft === 0`.
- **Sack:** "Away 9h 0m", not "9:00".
- **Goal estimate** (`goalEta`): show the clock when it is under 2 h; show moons for 1 to 30 nights; beyond that show nothing, only the bar. Remove the 99 cap.

## 3. How old saves stay safe

| Change | Save fields | What happens to an old save |
|---|---|---|
| Fix 1: sack + bonus | `basket.step` (kept, unused), `basket.day`, `basket.welcome`, `cal.n` | nothing is lost; a pending welcome is paid in the first new card |
| Fix 2: gold | `gold` | option 1: no change. Option 2: converted to dream-flock entries up to 12 (net income goes up). |
| Fix 3: cards | none | display only |
| Fix 4: badges | `ach` (kept), new `achFloor` | the badge bonus never drops below what the player had |
| Fix 5: festival | `ros`, `keep`, `fest` | same counts, new names |
| Fix 6: text | none | display only |

`v` stays 4: every change is additive and filled in by the existing `Object.assign` merge in `js/core.js`. Theo adds `achFloor` (computed once from the old `ach` length × 0.01) in the v4 load path.

**Pacing:** only fix 4 touches the numbers, and it keeps the total bonus within 6 points. I'll rerun `farmsim.js` with the new `S21` when Theo is out of `core.js`.

## 4. Build split
| Who | Files | Fixes | Can start |
|---|---|---|---|
| Theo | `js/core.js` (TUNE, `achFloor` migration) | 4 | after his current core.js work |
| Programmer A | `js/game/farm.js`, `js/game/farmgoals.js` | 1 (rested rule, step from `cal.n`), 2, 3 (`gain(k)`), 4 (`achList`, floor) | after Theo |
| Programmer B | `js/ui/farm.js`, `js/ui/farmtabs.js` | 1 (one morning card), 3 (cards), 5 (income rows), 6 | with Uma's declutter build, same files |
| Wren | `js/content.js` | 2 (names), 5 (hat names), 6 (quest labels, "Last day", "9h") | now |
| Gus | `tools/sim/farmsim.js` | 4 (S21 `ach.own`, `achK`), rerun | after Theo |

## QUESTIONS
1. **Merge the daily basket into the morning sack?** Yes: one morning card whose bonus row uses the Sleep Mode moon calendar (Recommended) / keep two cards, shown one after another / cut the basket.
2. **The night's golden sheep and its hidden tap bonus?** Rename it "lucky dream sheep" and show the bonus in the income card (Recommended) / fold it into the dream flock (+10% wool/s like any dream sheep) / cut the Game bonus (it gives jar stars only).
3. **Badges?** Cut the 40 per-helper badges and raise each remaining badge to +2.5%, with no save losing income (Recommended) / keep all 63 and only batch the toasts / cut badges entirely.
4. **Scarves from caps given?** Cut them: capless sheep stay a Sleep Mode moment (Recommended) / keep them, shown on the helper cards / turn them into a small Game bonus.

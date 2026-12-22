# Baa-ck to Bed: UX rework (whole game)

Uma (UX Designer), 22 Dec 2026. The Director's order: "Do a big work with the clicker game! The visuals and the ui are really confusing! This is for the whole game! And the brightness is really dim for the campaign game! Make it a lot more gamified and like a real idle game!"

Uma owns layout and visuals. Gus (Game Designer) owns the idle systems and numbers in `docs/game-design.md` section 11. Any number here (costs, ×2, goal sizes) is only a placeholder for the mockups. Open points are marked **[Q]**, with the recommended option first. Build on the recommended option until the Director picks.

**The Director's answers (22 Dec 2026, final):**
- Tap the whole flock, with no big sheep: the field and its sheep are the tap target.
- Day and night follow the real local clock, with their own day and night events, and the farm stays readable at night.
- No prestige: the seasons cycle as a calendar.
- The Helpers panel is open when you arrive.
- Pick screen: tap a moon to select it, then Zz starts (as before).

House rules still apply: icon-based UI, tap to drill down, tours teach, no helper text. Numbers and three short labels (`x1`, `x10`, `MAX`) are allowed.

## 0. What is wrong today (build 13, played at 390×800)

Before screenshots: `/tmp/claude-0/s/216071447072/scratchpad/uxr/before/` (title.png, pick.png, farm.png, farm-helpers.png). QA's screenshots are in `/tmp/claude-0/s/216071447072/scratchpad/bbqa5/`. No console errors.

| Screen | Problem |
|---|---|
| Farm | The whole screen is grey-green under a grey sky (capped at max channel 0x90, luma 0x70), so it reads as "broken" rather than "daytime". |
| Farm | There is no tap object. You tap "the grass", but nothing on screen says so. |
| Farm | The wool count is on the sky, with no panel behind it. The rate is a 12 px icon and a number. |
| Farm | The tabs are three 12 px icons on the grass. The active tab is a dim disc. |
| Farm | The sheets are full-screen dark-navy boxes that hide the farm. Helper rows show pips and a price, but no rate, no level number, no buy button and no sign that you can afford it. |
| Farm | The fields sheet is six identical dark boxes. |
| Farm | The flock sheet is rows of pips with no meaning. |
| Farm | There are no goals and nothing to aim for between unlocks. |
| Pick | The moons have r 7, which is 42 px: under the 44 px rule. |
| Pick | The comfort gear and the barn are the same size and sit side by side, so "settings" and "go to the day farm" look like the same kind of thing. |
| Pick | The mute icon is a faint 10 px glyph. |
| Pick | The 7 calendar dots in mid-screen look like page dots. |
| Pick | The field and fence rows float with no grouping. |
| Pick | Moon (pick) and Zz (start) look like the same kind of button. |
| Pick | The flock sheep crowd the Zz button and the jar. |
| Night | The jar and the stone fence turn into dim smudges, because they have no outline. |

## 1. Farm screen: a real idle game

### 1.1 Layout (canvas 130×267 logical, ×3 = 390×800; y in logical px)

```
 y  0 ┌──┐┌──────────────────────┐┌──┐
      │☾ ││ (o) 2.4k             ││🐑│   back moon 17x17 | wool counter, digits k=2 | flock chip (+40%)
 y 19 └──┘└──────────────────────┘└──┘
 y 20     [❄] ┌──── +4.6/s ────┐           season chip 16x11 (hit box 17x15) | rate, green, k=1 (15 px)
 y 30  sky  ☁        [loom]     ☀ mill
           barn  wheel  🐑  🐑   🐑   +12      THE FLOCK FIELD: about 10 sheep at s 1.1 (20x16 logical, 60x48 px)
           dog       🐑  (🐑) 🐑  🐑           the whole field y 30-130 is the tap target
                   🐑   🐑     🐑              the sheep you hit squashes and pops wool
 y132 ┌[rosette]▓▓▓▓▓▓░░░░  6/10   (o)┐     current goal strip, 13 tall (tap: Goals tab)
 y147 ┌────────────────────────────────┐
      │[tab icon]          [x1][x10][MAX]│   panel header: buy toggle, 18x13 chips (Helpers tab only)
      │ [lamb] x6  ▪▪▪▪▪▪▫▫▫▫  [(o) 35 ] │   helper cards, 20 tall (60 px)
      │        +0.6/s ▓▓▓▓▓▓▓            │
      │ [dog]  x3  ...         [(o) 183] │
      │ ...  (drag to scroll)            │
 y244 ├───────┬───────┬───────┬────────┤
      │ lamb  │shears │rosette│ gate   │   tab bar, 4 x 32 wide, 23 tall (69 px); badge = count you can buy or claim
 y267 └───────┴───────┴───────┴────────┘
```

- **Zones never overlap.** HUD 0-30, scene 30-130, goal strip 132-145, panel 147-243, tab bar 244-267. The smallest tap target is a buy toggle chip at 18×13 logical, which is 54×39 px. Make its hit box 15 tall (45 px) by padding it 1 px up and 1 px down. Everything else is 15 logical or more.
- **Panel open on arrival** (the Director's pick), showing Helpers. **Collapse:** tapping the active tab again hides the panel and the goal strip moves down to y 228, so the field fills the screen. Any tab opens it again. The farm always opens with the panel open, even on the first visit; the tour pulses the flock above it.
- **Scroll:** the panel drags vertically with a short ease-out. It needs a pointermove handler in `ui/farm.js`; `touch-action: none` stays. A card cut off at the bottom edge is the scroll cue, so no scrollbar is drawn.
- **Text sizes:** wool count 3×5 digits at k=2 (18×30 px). Card level `x6` at k=2. Rates, costs and goal counts at k=1 (15 px tall), which meets the 14 px content rule. Nothing is smaller.
- **No words.** Only digits, `k M B`, `+ / s % x`, `MAX` and the `x1`/`x10` labels.

### 1.2 HUD
- **Back:** a moon in a cream button, top-left (17×17). It goes to the pick screen, as now.
- **Wool counter:** a cream pill with a gold wool ball and the count. The count rolls up when wool comes in (it moves toward the real value over 250 ms) and never jumps. When income arrives, the pill bumps (scale 1.08 for 120 ms). When the count passes a new k or M unit, the wool ball spins once.
- **Rate:** `+4.6/s` in green under the pill. Tapping it opens a small card that breaks the rate down: helper icons, each with its share, the flock bonus and the rested bonus. This replaces the old Flock sheet.
- **Flock chip:** top-right, a sheep in a nightcap with `+40%`. Tapping it opens the dream-flock card: 12 sheep slots, golden fleece pips and the scarf count. This is the old Flock tab, one tap deeper.
- **Season chip:** left of the rate, the season's icon (snowflake, blossom, sun, leaf), from the real calendar. Tapping it opens a card with the 4 seasons in a ring and the current one lit, plus what this season brings (icons from Gus's section 11). There is no prestige and no reset. The season tints the field (snow patches in winter, blossoms in spring, golden grass in autumn); Mira draws the tints inside the palettes below.

### 1.3 The flock field (the tap target)
- There is no big sheep. The whole field (y 30-130) is the tap target, and the sheep on it are the "cookie".
- **The flock on the field:** about 10 sheep at s 1.1 (about 20×16 logical, 60×48 px each), spread over the field in loose rows with no overlap greater than 4 px. They graze and wander slowly. Lambs you own join as smaller sheep, and dream sheep from Sleep Mode wear their caps. When more sheep are owned than fit, the field shows at most 14, and a tap on any sheep still counts.
- **Each tap:**
  1. the sheep nearest the touch point (within 14 logical px) gets a thin ring for 200 ms;
  2. that sheep squashes (scale 1.15 × 0.82 for 60 ms, then 0.95 × 1.05, then 1) and its nightcap wobbles;
  3. 3 to 5 wool tufts burst out of it;
  4. a `+n` pop appears above it.
- A tap on empty grass still gives the wool, with one tuft at the touch point, so a miss is never wasted. The nearest sheep looks up.
- Several fingers at once work: each touch hits its own sheep.
- **The pop:** k=2 digits (`pop`) with a 1 px outline (`popOut`). It rises 14 logical px over 900 ms with ease-out, drifts ±4 px sideways at random and fades over the last 300 ms. At most 8 pops show at once; older ones fade early.
- **Tuft fly:** every 5th tap one tuft flies in an arc into the wool counter (400 ms) and the counter bumps. This ties tapping to the number.
- **Helpers on screen:** lambs wander, the dog naps, the wheel turns, the mill turns and the loom floats. They give a tiny `+n` (k=1, 50% alpha) every few seconds, so the idle income is visible.
- **Day and night events** (Gus picks which, in section 11): an event is one tappable sprite in the sky or the field, at least 15 logical with its hit box. By day this could be a butterfly or a golden sheep; by night a shooting star or fireflies. Each event has a soft pulse while it lasts. Tapping it pops its reward into the counter. It shows no timer text, only a small ring that empties.

### 1.4 Tabs and panels
| Tab | Icon | Panel |
|---|---|---|
| Helpers | lamb | Buy toggle `x1 / x10 / MAX`, then 5 helper cards (1.5). The default tab. |
| Upgrades | golden shears | A grid of 4 tiles across, each 28×29 (84×87 px): the target's icon, its effect (`x2` in red), and the cost. A tile you can afford gets a green edge; one you own turns gold with a tick. Tapping a tile opens a detail card: big icon, effect, cost and a green buy button. Gus defines the upgrades in section 11. |
| Goals | blue rosette (a farm-fair ribbon) | The count of goals done (`3/12`), then goal rows. Each row has the goal's icon (helper, wool ball, moon for nights), a progress bar, a `6/10` count and its reward. A finished row turns gold, with a gold **claim** button that pulses slowly. Claiming flies the reward into the counter. |
| Unlocks | gate | A 2×3 grid of the six fields and fences as night tiles (the real sleep-scene art). Owned tiles have a green tick. The next one has a gold edge, a progress bar to its price and the price. Later ones are grey silhouettes with a lock and a price. Buying plays the 1.5 s night preview as now, then a confetti of wool tufts. |

- **Badges:** a red dot with a number on a tab counts what you can do there right now (helpers you can afford, upgrades you can buy, goals to claim, an unlock you can afford). This badge rule applies only inside the farm. The barn door on the pick screen still never shows a badge (10.6).
- **Goal strip:** above the panel it always shows the nearest unfinished goal, or a claimable one in gold. Tapping it opens Goals. It answers "what do I do next?" at a glance.

### 1.5 Helper card (120×20 logical, 360×60 px)
```
┌──────────────────────────────────────────────┐
│ [sprite] x6   ▪▪▪▪▪▪▫▫▫▫   ┌───────────────┐ │   level pips (cap 10, gold)
│ 16x16    +0.6/s ▓▓▓▓▓▓░░    │ (o)  35       │ │   green button = can buy; grey = can't
└──────────────────────────────────────────────┘   bar = wool / cost (fills as you save up)
```
- **Sprite:** the helper's own sprite, 16 px.
- **`x6`** is how many you own; the pips show the cap of 10.
- **`+0.6/s`** is what this helper line makes right now.
- **Buy button:** green with cream text when you can afford it; beige-grey with dark text when you can't. The bar under the pips fills with your wool against the price, so a grey button that is close to green is easy to spot.
- **Buy toggle:** `x1` buys one; `x10` buys ten, or as many as the cap allows; `MAX` buys as many as you can afford. The button shows the total cost for the current mode.
- **At the cap:** the button turns into a gold `MAX` plate.
- **A helper you have never owned:** the card shows its sprite as a silhouette until you have saved 50% of its price. It reveals with a pop. This is the idle game's "something new is coming" tease.
- **Buying:**
  1. the button presses in by 1 px;
  2. the sprite hops;
  3. a `+1` pops;
  4. a new sprite walks in from the edge of the scene.
- **Milestone:** at 5 and 10 owned, the card flashes a gold edge and the rate number grows for a moment. A ×2 at the milestone would be Gus's call.

### 1.6 Collect (morning card)
- The card sits centred over a dark veil (the veil is ink at 45%, not black), 102×120 logical.
- **Top band (gold):** a moon and the time you were away (`8:00`, h:mm). A green `x1.5` chip shows when you are rested.
- **Middle:** a big wool ball with a ring of sparkles. Under it is the gain, which counts up from 0 over 800 ms (k=3).
- **Bottom:** a green button (wool ball `+` sheep).
- **Tapping it:**
  1. 12 tufts fly in arcs into the counter over 1 s;
  2. the counter rolls up and bumps;
  3. the card shrinks away.
- Tapping anywhere also collects, as now.
- **Optional (Gus):** a second "double" button if section 11 adds one.

### 1.7 Tours (no text)
- **First visit:** pulses on one sheep in the flock, then the Helpers buy button (once the player can afford a lamb), then the goal strip.
- **Later tours:** one pulse on each tab the first time its badge appears.
- These replace the current three pulses.

Mockups (390×800, drawn in canvas): `/tmp/claude-0/s/216071447072/scratchpad/uxr/mock-farmHelpers.png` (the main screen: flock field with the panel open), `mock-farmNight.png` (the same screen at night), `mock-farmUpgrade.png`, `mock-farmGoals.png`, `mock-farmUnlocks.png` and `mock-farmCollect.png`, all in `/tmp/claude-0/s/216071447072/scratchpad/uxr/`. The source is `/tmp/claude-0/s/216071447072/scratchpad/uxr/mock.html` (open it with `#farmHelpers` and so on).

## 2. Bright daytime palette (farm only)

The Director wants the farm much brighter. That breaks the house rule in `CLAUDE.md` ("dark, low-contrast and calm: no white") and the `look: {maxCh: 0x90, luma: 0x70}` cap in `TUNE.farm`, but only for the daytime farm. The night, the pick screen and the title keep the dark rules. Penny should change the house-rule line to: "Night screens: dark, low-contrast and calm. The farm: bright and clear by day, readable and moonlit by night, no pure white."

| Key | Hex | Use |
|---|---|---|
| sky / skyLo | `#6ec3f2` / `#a8ddf5` | the sky (two bands) |
| sun | `#ffd45a` | flat sun disc |
| cloud / cloudSh | `#f4f1e6` / `#cfe3ee` | clouds (the brightest colour; no `#fff`) |
| hillFar / hill | `#7cc46a` / `#5db050` | hills |
| grass / grassHi / grassSh | `#7ed957` / `#a6e86f` / `#4e9e3f` | meadow |
| wall / wallSh / roof / trim / door | `#d8463a` / `#a8322c` / `#7a3b4e` / `#f6e7c8` / `#5a2a24` | red barn |
| wool / woolSh / face | `#f7f0e2` / `#d9cdb8` / `#4a3a36` | sheep |
| cap | `#6a4fb0` | nightcaps stay purple |
| wood / woodSh / stone / dog | `#b5793f` / `#7a4f2a` / `#c9c1b4` / `#c98a4b` | helpers |
| cream / creamSh | `#fff3d6` / `#ecd9b0` | panels, HUD pills |
| edge / edgeDk | `#8a5a3c` / `#5c3a28` | panel borders, tab bar wood |
| ink / inkSoft | `#3b2a20` / `#7a5a44` | text on cream (13:1 contrast) / muted numbers |
| gold / goldSh | `#ffc23a` / `#d9921c` | wool ball, progress fill, claim, MAX |
| green / greenDk | `#4fbf5a` / `#2e7a36` | can-buy button, rate |
| off / offDk | `#bfb3a0` / `#8f8574` | can't afford |
| track | `#e6d3ae` | empty bar |
| red | `#e8483a` | badges, `x2` |
| blue / pink | `#3f8fd8` / `#f08ab0` | moon icon, rosette / loom threads |

- **Contrast:** ink on cream is 13:1, cream on green 2.4:1 at 15 px bold pixels (it reads because the text is large; switch to ink if Bea flags it), and ink on gold 9:1. Number pops use cream with a 1 px ink outline, so they read on sky, grass and wool alike.
- **No flashes:** pops and bumps change scale and alpha only. Nothing flashes full-screen.
- Swatches: `/tmp/claude-0/s/216071447072/scratchpad/uxr/mock-palette.png`.
### 2.1 Night farm (the real local clock, readable)
The farm follows the local clock: day 07:00-18:00, night 19:00-06:00, and a one-hour blend of the two palettes at 06:00 and 18:00. Gus owns the exact hours. At night the farm is a deep blue moonlit field, not a dim purple smear: the scene goes dark, but the UI keeps strong contrast, with cream text on navy panels. The brightest colour is the cream text `#ece0c4`; there is no white and the screen never flashes. The barn loft is lit and fireflies drift, so the screen still feels alive.

| Key | Hex | Use |
|---|---|---|
| sky / skyLo | `#1a2250` / `#26306a` | night sky with stars, moon `#e8d9a8` |
| hillFar / hill | `#24464a` / `#1f3e40` | hills |
| grass / grassHi / grassSh | `#2d5a48` / `#3c7058` / `#21463a` | moonlit meadow |
| wool / woolSh / face | `#d8d2c4` / `#a8a2a0` / `#2a2430` | the flock stays the lightest thing in the field, so the tap target reads |
| wall / roof / trim | `#8a3a40` / `#3e2a48` / `#c8b894` | barn, loft window `#e8c070` |
| cream / creamSh / card | `#2a3060` / `#222852` / `#343a72` | panels, HUD pills, cards |
| edge / edgeDk | `#5a64a8` / `#161a3a` | borders, tab bar |
| ink / inkSoft | `#ece0c4` / `#a8a4c0` | text on panels (about 11:1 on `#2a3060`) |
| gold / green / rate | `#e8b040` / `#3e9a50` / `#8ad898` | wool ball and claim / can-buy button / the rate text |
| off / track / red | `#3a3f62` / `#1a1e40` / `#d8463a` | can't afford / empty bar / badges |
| pop / popOut | `#ece0c4` / `#161a3a` | `+n` pops |

Every colour key has a day and a night value, so `farmart.pal(now)` swaps the whole set and the UI code never picks colours by hour. Mockup: `/tmp/claude-0/s/216071447072/scratchpad/uxr/mock-farmNight.png`.

## 3. Pick screen and navigation (stays dark and calm)

Mockup: `/tmp/claude-0/s/216071447072/scratchpad/uxr/mock-pick.png`.

```
 ┌──┐ ●●●●○○○               ┌──┐     top bar: gear (comfort) | 7-moon calendar (real tiny moons) | sound
 └──┘                        └──┘
 ┌────────────────────────────────┐  "your bed" panel: one framed group
 │ [meadow*] [hilltop] [pond]     │  field tiles 34x26 (102x78 px), selected = lilac frame
 │ [picket][stone*][hedge][log]   │  fence tiles 24x23 (72x69 px), selected = lilac frame
 └────────────────────────────────┘
   (10)   (20*)   (30)   (45)          moons r9 (54 px), hit 22x30 with digits; selected lifts 2 px + halo ring
    10     20      30     45           minutes at k=2 (30 px), selected one lighter
     ┌──────── ☾ Zz ────────┐           the ONE start button 70x22 (210x66 px), slow breathing edge
     └──────────────────────┘
 ┌────┐   sleeping flock    ┌────┐      barn door (day farm) bottom-left 30x30, a small sun on its roof
 │barn│                      │jar │      jar bottom-right 30x30, the same frame
 └────┘                      └────┘
```
- **Grouping by job:**
  - top bar = settings (gear, sound) and progress (calendar);
  - the panel = what tonight looks like;
  - the moons = how long;
  - Zz = go;
  - bottom corners = other places (the day farm, the jar collection).
- **Look:** every icon sits in the same dark rounded frame (`#1e2244`, edge `#3a3f70`), so a framed icon always reads as "tap me".
- **Size:** every frame is at least 17 logical (51 px).
- **Barn vs gear:** the barn moves to the bottom-left and grows to 30×30 with a dim sun on its roof. Its meaning ("the day side") then shows in the picture, not in its position next to the gear. When the farm is shut, it shows closed doors and Zz as now.
- **Calendar:** 7 tiny moons (r 3): filled moons are nights done, ring moons are still to come. They no longer look like page dots.
- **Moon vs Zz:** a moon selects (it lifts with a halo). Zz starts the night. Zz shows the selected moon's phase, so the link is visible. This flow is the Director's decision and stays as it is; only the look is clearer.
- **Colours:** nothing new. All colours stay inside the current dusk and night caps (the pick test ceilings in `tools/tests/ui.js` still pass). The selected frame `#7a6fb0` is the brightest pixel and sits under the 0x80 sun-core cap for green and red.
- **Flock:** the sleeping flock keeps a clear 8 px margin around Zz, the barn and the jar.

## 4. Night screen icons (no brightening)

- Everything gets clearer through shape and outline, not light. Each fix adds a darker 1 px `out` (`#0a0b18`) outline, never a lighter pixel:
  - **jar:** a 14-wide glass outline with a rim, and the fill drawn as 2×2 star dots rather than a flat bar;
  - **fences:** the stone wall becomes 2 rows of offset blocks with dark mortar gaps; the hedge gets a dark scalloped top line; the log fence gets dark end rings;
  - **dream stars:** a 3×3 plus shape instead of a single pixel;
  - **hold-to-wake moon:** grows inside a 1 px dark ring, so the thumb sees progress.
- These changes go in `js/art.js`, inside the existing `darkOk` checks.

## 5. Flow changes (before → after)

**Start a night**
- Before:
  1. Tap a moon.
  2. Tap the Zz pill.
- After: the same steps, but the moon lifts with a halo, the Zz shows that moon, and both are 54 px or bigger.

**Go to the farm**
- Before: tap the small barn top-left, next to the gear.
- After: tap the framed barn bottom-left.

**Earn wool**
- Before: tap the grass (nothing tells you to) and a faint `+n` appears.
- After: tap a sheep in the flock. That sheep squashes, tufts burst out of it, a `+n` pops, and every 5th tuft flies into the counter.

**Buy a helper**
- Before:
  1. Tap the tiny lamb tab.
  2. A dark full-screen sheet opens.
  3. Tap a row.
  4. Guess whether it worked.
- After:
  1. The Helpers panel is already open when you arrive.
  2. Pick `x1`, `x10` or `MAX`.
  3. Tap the green button. The button presses, `+1` pops and a sprite walks in.

**See the next goal**
- Before: there are no goals.
- After: the goal strip is always visible. Tap it to see every goal, then tap the gold claim button.

**Unlock a field**
- Before:
  1. Open the fields sheet.
  2. Six dark boxes appear.
  3. Tap one.
- After:
  1. Open the Unlocks tab: owned tiles have ticks and the next one has a progress bar and price.
  2. Tap it to buy.
  3. The night preview plays, then the tuft confetti.

**Morning wool**
- Before: a dim card; tap anywhere.
- After: a gold card with the away time, the rested `x1.5` chip and the counting gain. Tap the button and the tufts fly to the counter.

## 6. Build plan (split by file)

Theo (Programmer, lead) first writes the shared layout and palette interface:
- `BB.farmart.L`: new zones `hud`, `season`, `field {y0, y1, spots[]}`, `goal`, `panel`, `tabs[4]`.
- `BB.farmart.DAY` and `BB.farmart.NIGHT`: the palettes in sections 2 and 2.1, with the same keys. `pal(now)` follows the local clock.
- `TUNE.farm.look`: the new caps for the day (night caps unchanged).
- Gus's section 11 data shapes for upgrades and goals.

Then these parts run in parallel:

| Who | Files | Work |
|---|---|---|
| Mira (Pixel Artist) + Programmer C | `js/farmart.js` | Bright palette and golden-hour step. Field sheep at s 1.1 with squash frames, night palette (2.1), season tints and chip icons, day and night event sprites. Icons: shears, rosette, gate, flock chip, `x2`, tick, lock. Helper sprites redrawn in colour. Cream panel and button drawing helpers (`box`, `button(state)`, `bar`). |
| Programmer B | `js/ui/farm.js` | The new layout. Flock tap (nearest sheep, multi-touch), pops, tuft fly and counter roll. 4 tabs with badges and collapse. Panel scroll. Buy toggle. Helper cards. Upgrade grid and detail card. Goals list and claim. Unlocks grid. Rate and flock cards. Morning card. New tours. |
| Programmer A | `js/game/farm.js`, `js/core.js` (with Gus's section 11) | `buyN(id, n)` and `maxBuy(id)`, upgrades, goals and claims, and `canAny(tab)` for the badges. Layout needs no logic changes beyond these. |
| Programmer D | `js/ui/pick.js`, `js/art.js` (`A.PICK`, `drawPick`, `pickTile`, the jar and fence outlines, `icon`) | New pick layout and frames, calendar moons, moons r9, barn bottom-left, night outline fixes (section 4). Both layout copies, `ui.PICK` and `art.PICK`, must change together. |
| Kai (Animator) | `js/farmart.js` after Mira | Flock grazing and wander, the squash of the sheep you hit and its cap wobble, event sprites, tuft burst and fly, sprite walk-in on buy, claim pulse, Zz breathing edge. |
| Sol (Sound) | `js/sound.js` | Tap pop (with a little pitch spread), buy, claim, unlock and collect sounds. The farm may be louder than the night. |
| Bea (QA) | `tools/tests/ui.js`, `tools/tests/farm*.js` | Change the farm ceiling test to "no pure white, at any hour". Add a readability check: the panel text contrast is 7:1 or more by day and by night. Check that every hit box is at least 15 logical, that nothing overlaps at 390×800, and that the pick and night ceilings still pass. |

**Order:**
1. Theo's interface.
2. Mira's farmart work, Programmer B, Programmer A and Programmer D in parallel. B builds against fallback shapes until Mira lands.
3. Kai.
4. Sol and Bea.

## 7. Open points
- **[Q1] Farm rendering:** all on canvas with the pixel digits (recommended: one renderer, crisp pixels, the existing canvas tests keep working) / DOM overlays for the panel and tab bar (real scrolling and text, but a second look to keep in step).
- Decided by the Director (22 Dec 2026): tap the flock, the farm follows the real clock and stays readable at night, the seasons cycle with no prestige, the Helpers panel is open on arrival, and the pick screen keeps moon-select then Zz.

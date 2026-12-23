# Baa-ck to Bed: main menu, Sleep Mode menu and a cleaner Game

Uma (UX Designer), 23 Dec 2026.

**The Director's order:** "Look att the "game"(thats what we call the clicker thing) the other part of the app is "sleep mode". 1. Everything feels cluttery! Make it cleaner! 2. Look the mechanics through! It feels like sometimes it dodint make sense! For the main menu! 1. I want it to be a good looking menu where you can pick if you want to go game mode or sleep mode! 2. Make the keep modes menu more intuitive!"

**Names from now on:** "Game" means the farm and clicker. "Sleep Mode" means the night. All UI words use these names, so `pick.farm` "Farm" becomes "Game".

**Assumption:** "keep modes menu" means the **Sleep Mode menu** (today's pick screen).

**Scope:** this doc covers layout and flow only. Rules and numbers are Gus's (`docs/mechanics-review.md`). Where the screen showed a rule badly, this doc fixes the display, not the rule.

**Before screenshots (Build 31, 390×800, no console errors):** `/tmp/claude-0/s/216071447072/scratchpad/menu/before/`: title.png, pick.png, pick-comfort.png, game.png, game-tap.png.

**Mockups:**
- `/tmp/claude-0/s/216071447072/scratchpad/menu/mock-main.png`
- `/tmp/claude-0/s/216071447072/scratchpad/menu/mock-sleep.png`
- `/tmp/claude-0/s/216071447072/scratchpad/menu/mock-game.png`
- Source: `/tmp/claude-0/s/216071447072/scratchpad/menu/mock.html` (`?main`, `?sleep`, `?game`).

Units are logical px (canvas 130×267; 1 unit = 3 phone px). Every target is at least 17×17 units (51 px).

## 1. Moving between screens

```
 launch ──> Title (logo yawn, 1.5 s, tap skips) ──> MAIN MENU
 MAIN ──[Game card]──────> GAME ──[back, top-left]──> MAIN
 MAIN ──[Sleep Mode card]> SLEEP MODE MENU ──[back]──> MAIN
 SLEEP MODE MENU ──[Sleep]──> Puff routine (if on) ──> night ──> black
 night ──[back, top-left]──> SLEEP MODE MENU   (as now)
 black ──[hold to wake]──> MAIN, with the toast "Good morning!"
```

- **Before:**
  1. Title.
  2. Pick screen. The Farm button sits on it, and the Farm's back moon returns to the pick screen. Waking also returns to the pick screen.
- **After:** Main is the hub, and every screen's back button returns to it.
  - The Game and Sleep Mode no longer link to each other directly. That ends the "where am I?" feeling.
  - Waking lands on Main because by morning the player may want the Game.
- **Reopening the app** goes Title, then Main (as at launch), except that a night still running resumes as now.
- **When Gus's rules shut the Game** (for example after a night has started), the Game card on Main shows the barn asleep and "Opens at 5 am". Tapping it gives the toast "The Game is asleep". The card is never hidden.

## 2. Main menu (new screen: `js/ui/menu.js`)

Mockup `mock-main.png`. The sunset scene behind it is the title's art (pixel layer), and the sleeping flock sits on the grass.

| Element | Position (centre or box) | Size | What it does | Text key, draft |
|---|---|---|---|---|
| Settings gear | (11, 12) | r 9 | Settings card: sound level, the comfort toggles, replay tours, changelog (version) | — |
| Sound | (119, 12) | r 9 | Tap cycles Off, Soft, Mid, Loud (as on today's pick screen) | toast `toast.vol` |
| Logo | (65, 32) | 13 units | — | reuse `title` |
| Tagline | (65, 43) | 5.3 | — | `title.tag` "Count sheep. Drift off." |
| **Game card** | box (10, 54, 110×78), r 8, cream sticker | picture 104×52 plus a 22-unit name row | Opens the Game | `menu.game` "Game" (10 units); right of it the yarn icon and the wool count (6 units) |
| Game card badge | (111, 60) | r 5 | Red dot with a count: things to claim (morning sack, basket, ready quest). It shows only actionable things. | — |
| **Sleep Mode card** | box (10, 140, 110×78), r 8, night sticker `#2f2a5a` | same | Opens the Sleep Mode menu | `menu.sleep` "Sleep Mode" (10 units, cream); right of it the 7 week moons (r 1.7), which are display only |
| Version | bottom-right | 3.7 | Changelog | as now |

- **Why the Game card is on top and the Sleep Mode card below:** the bottom card sits in the thumb zone, so the bedtime choice is the easiest to reach in the dark.
- **Press feedback:** each card presses in (scale 0.97, its shadow drops) and the screen cross-fades over 300 ms.
- **Tour (first launch only):** one bubble on the Sleep Mode card, `tour.menu` "Start with Sleep Mode tonight".

## 3. Sleep Mode menu (`js/ui/pick.js`)

Mockup `mock-sleep.png`.

**Shown first** is only what a night needs: the bed, the length, Puff, and Sleep. Everything else is one tap away.

| Element | Position | Size | What it does | Today → change |
|---|---|---|---|---|
| Back | (11, 12) | r 9 | To Main | Was the gear. The gear moves into the Comfort chip. |
| Title | (65, 12.5) | 8 units, scene style | — | New: `sleep.title` "Sleep Mode" |
| Dream Jar | (119, 12) | r 9, red count of new stars | Opens the Jar card. The calendar (week moons) moves into this card. | The jar was a 32-unit sticker at the bottom, and the moon string ran along the top. Both move here: one tap away. |
| Bed card | box (15, 26, 100×52), r 7 | picture 94×36, name plate | Opens the **Bed sheet**: a row of fields, a row of fences, tap to pick, tap outside to close | Today it has prev and next chevrons plus a fence chip, which is 3 controls. Now it is 1 control, with a small swap icon (r 6) at (110, 71). |
| "How long tonight?" | (65, 87) | 6 units | — | as now |
| Length pills | 3 columns × 2 rows; centres x 23 / 65 / 107, y 101 / 122 | 38×17 each | 10, 20, 30, 45, 60, Custom. Each pill holds its moon icon (r 3.7) plus "{m} min". The selected pill is butter. | Today a moon sits above each pill, which makes 2 stacked targets; now each pill is a single target. Custom opens the existing +/- card. After setting, its pill reads "{m} min" with the custom moon. |
| Puff chip | box (9, 140, 56×20) | switch 13×10 | On/off for the Puff routine; on by default | It was buried in Comfort. It moves out because Puff decides what happens first. `sleep.puff` "Puff" |
| Comfort chip | box (69, 140, 52×20) | — | Opens the comfort card: Dimmer, Always night, Breathe (hops) and Sound | It was the top-left gear. Puff leaves this card and Sound joins it. `comfort.title` "Comfort" |
| **Sleep** button | box (12, 172, 106×30), r 15, berry | 30-unit-tall target | Starts: the Puff routine, then the night | It moves down into the thumb zone (was y 165). Its second line says what will happen: `pick.startSub` "{m} min · with Puff", or "{m} min" with Puff off. |
| Ground | y 210-267 | — | The sleeping flock, as decoration | The Farm and Jar stickers are gone from here. |

**Removed from this screen:**
- the hint bubble "Pick a moon, then Sleep" (a first-night tour bubble only);
- the Farm sticker (Main owns it now);
- the moon string (moved to the Jar card).

**Tap flow:**
- **Before:**
  1. Read the moon grid.
  2. Tap a moon.
  3. Find Sleep in the middle.
  4. Comfort and Puff hide behind the gear.
- **After:**
  1. The length is already set (last used, butter).
  2. Puff on/off is in view.
  3. Tap the big Sleep button.

  A regular night is **one tap**.

## 4. Game screen (`js/ui/farm.js`, `js/ui/farmtabs.js`)

Mockup `mock-game.png`. The aim is 5 zones only: the HUD, one goal ribbon, the field, the panel and 3 tabs.

### 4.1 Every element today, and what happens to it

| # | Element today (Build 31) | Where | Decision | Where it goes |
|---|---|---|---|---|
| 1 | Back moon | HUD (11, 12) | **keep**, restyled | A back chevron to Main (it used to go to the pick screen) |
| 2 | Wool pill (count + wool/s) | HUD | **keep** | Same place, 82×17. Tapping it opens the income card, as now. |
| 3 | Level star + XP ring | HUD (119, 12) | **keep** | Tapping it opens the level card, which now also holds **Badges** (#14). A small red dot on the star means a new badge. |
| 4 | Three quest rings ("Taps", "Flock", "Flock") | row 2 | **merge** | Into the **goal ribbon** (4.2). Two chips with the same "Flock" label made no sense. The full list is one tap away in the Goals sheet. |
| 5 | Season chip ("Spring") | row 2 | **move behind a tap** | Into the Goals sheet header. The field's colours already show the season. |
| 6 | Combo meter (only while tapping) | row 2 right | **keep**, moved | A pill at (104, 47), 36×11, over the field's top-right corner, shown only while tapping |
| 7 | Toasts (badge earned and the like) | over the field, y 50-62 | **keep**, moved | They slide over the goal ribbon (same box) for 2.5 s, so the field stays clear. At most one at a time, queued. |
| 8 | Tour bubble ("Tap the sheep for wool!") | over the field | **keep**, first visit only | Hidden after the first 10 taps |
| 9 | Field (flock, barn, dog, shearer, wheel, sun with face, golden sheep, events, pops) | y 43-148 | **keep** | Unchanged. It is the play space and now gets about 30 more units of height (y 43-148). |
| 10 | Goal bar ("Stone Wall is ready!") | y 131-148 | **merge** | Into the goal ribbon. The prize appeared in 3 places (bar, Prizes tab badge, toast); now it shows in one. |
| 11 | Panel title + x1 / x10 / Max pills | panel head | **merge** | One chip at (111, 158), 22×11, that cycles x1 → x10 → Max. It frees space and keeps the function. |
| 12 | Helper cards (icon, level badge, name, description, wool/s, milestone bar, x2, buy) | panel | **keep**, slimmer | Card 116×24 (was about 25 units with a description line). The description and x2 move behind a tap on the card's icon (a helper card with the description, the next x2 milestone and its level). The bar stays as the visible "progress to x2". |
| 13 | Locked tier cards (all of them) | panel | **keep only the next one** | The next locked tier only, 18 tall, with a padlock, name and "Farm level {n}". Later tiers stay hidden until the one before opens. |
| 14 | Badges tab (with a red count) | tab 4 | **move behind a tap** | Into the level card (#3). Badges are trophies, not actions, so they no longer get a red count. |
| 15 | Prizes tab | tab 3 | **keep** | Its red badge shows only when a prize can be bought. The goal ribbon's "Get it" opens this tab at that prize. |
| 16 | Upgrades tab | tab 2 | **keep** | Red badge only when an upgrade can be bought. |
| 17 | Helpers tab | tab 1 | **keep** | Default, open on arrival (the Director's earlier pick) |
| 18 | Morning sack, daily basket | pop-up cards on entering | **keep**, queued | One card at a time: sack first, then basket. Never both at once. |
| 19 | Income card, quest card, season card | behind taps | **keep** | Season and quests merge into one **Goals sheet** (4.2). |
| 20 | Gold-sheep and event dashed rings | field | **keep** | — |

There are no removals, so nothing needs the Director's call.

### 4.2 The goal ribbon (new; replaces #4, #5 and #10)

**Box:** (8, 24, 114×17), r 8.5, card style.

**Left to right:** an icon disc (r 6.5) for the current goal type, a title line (5 units, max 22 characters), a 50×4 bar under the title, and an action pill (34×11) on the right.

**What it shows**, in order of priority (the first that applies):
1. A quest is complete. Its icon, then `farm.quest.<kind>` and the button **"Claim"**.
2. A prize can be bought. A gift icon, then "{prize} is ready" and the button **"Get it"**, which opens the Prizes tab at that prize.
3. Otherwise, the nearest unfinished quest. Its icon, its title and progress bar, and a small "{done}/{n}" in place of the button.

**Tapping the ribbon** (outside the button) opens the **Goals sheet**, from y 43 down to the tab bar:
- the season header: season name, days left and the festival quest;
- the 3 quests as rows with their bars and claim buttons;
- the next prize with its bar.

This puts every "what should I do?" item behind one tap, with one at a time on the main screen.

### 4.3 Final Game zones (logical y)

| Zone | Contents |
|---|---|
| 0-21 | HUD: back (11, 12) r 9 · wool pill (24, 3.5, 82×17) · level star (119, 12) r 9 |
| 24-41 | Goal ribbon (toasts slide over it) |
| 43-148 | Field (combo pill at its top-right only while tapping) |
| 150-245 | Panel: title "Helpers" + x1 chip, then 2-3 cards of 24 units, then the next locked card. Tapping the active tab still collapses the panel. |
| 246-267 | 3 tabs, 43.5 wide each: Helpers, Upgrades, Prizes. Each has an icon and a 4.7-unit label; red counts only for things you can do now |

## 5. Text changes (Wren, `B.TEXT.ui`)

| Key | Draft |
|---|---|
| `menu.game` | Game |
| `menu.sleep` | Sleep Mode |
| `menu.gameShut` | Opens at 5 am |
| `tour.menu` | Start with Sleep Mode tonight |
| `sleep.title` | Sleep Mode |
| `sleep.puff` | Puff |
| `pick.startSub` | {m} min · with Puff / {m} min |
| `goal.claim` | Claim |
| `goal.get` | Get it |
| `goal.ready` | {name} is ready |
| `goals.title` | Goals |
| `help.more` | (helper card) Next x2 at level {n} |
| `toast.gameShut` | The Game is asleep |

**Retire or rename:**
- `pick.farm` "Farm" → `menu.game`;
- `tab.badges` → used as the title in the level card;
- `pick.week` → the title in the Jar card.

## 6. Build split (two programmers, separate files)

Theo is in `play.js`, `night.js`, `pick.js`, `core.js` and `content.js` now (Puff), so pick.js work waits for his Puff merge.

| Who | Files | Work |
|---|---|---|
| **Programmer A: menus** | `js/ui/menu.js` (new); `js/ui/title.js` (auto-advance to `menu` after 1.5 s); `js/main.js` (stage `menu`, routing, wake goes to `menu`); `js/ui/pick.js` (after Theo's Puff merge: new layout, Bed sheet, Puff chip, Comfort chip with Sound, Jar with the calendar, back to menu); `index.html` (script order) | Sections 1-3 |
| **Programmer B: Game** | `js/ui/farm.js` (HUD back to menu, goal ribbon + Goals sheet, combo pill move, toast slot, panel head chip, queued cards); `js/ui/farmtabs.js` (3 tabs, slim helper cards with the tap-for-more card, only the next locked tier, Badges moved into the level card) | Section 4 |
| Wren | `js/content.js` (after Theo) | Section 5 keys |
| Bea | `tools/tests/ui.js` | The new route (title → menu → Game / Sleep Mode → back to menu; wake → menu). Every target ≥ 17 units, no overlaps at 390×800, no console errors. Check that the ribbon shows claim > prize > quest. |

The only shared contract is the stage name `menu` and `B.ui.menu.enter/draw/tap`; A writes it first in `main.js`. B only changes the Game's back target to `B.night.go('menu')`.

## 7. Open points
- **[Q1] Main menu look:** two big picture cards stacked, the Game on top and Sleep Mode at the bottom in the thumb zone (recommended) / two cards side by side (smaller pictures) / one big Sleep Mode card with a smaller Game card.
- **[Q2] After waking:** go to the Main menu with "Good morning!" (recommended) / go straight to the Game / go to the Sleep Mode menu as now.

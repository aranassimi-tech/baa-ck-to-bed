# Baa-ck to Bed: text plan (Build 17 and on)

Uma (UX Designer), 22 Dec 2026. The Director's order: "We should introduce text! For now there is no text anywhere! Put it in everywhere it needs to and make it look great!" This replaces the old no-helper-text rule.

**The contract:**
- Every slot below has a **key**. Wren writes the final words into `js/content.js` under `B.TEXT.ui.<key>`. The UI reads only these keys; the draft lines here are placeholders.
- Names that already exist stay in `B.TEXT.farm.*` and `B.TEXT.consts`, and the UI reads them there. Those slots are marked "reuse" below.
- `{n}`, `{m}`, `{name}` and the like are filled in by code.
- All text draws through `BB.ui2.text(str, x, y, {size, color, align, weight, out, a})` in the rounded font. Sizes below are in ui2 units: 1 unit = 3 phone px, so 5 = 15 px, which is the smallest size for content.

**Mockups (390×800):**
- `/tmp/claude-0/s/216071447072/scratchpad/text/mock-pick.png` and `/tmp/claude-0/s/216071447072/scratchpad/text/mock-farm.png`.
- Source: `/tmp/claude-0/s/216071447072/scratchpad/text/mock.html` (`?pick`, `?farm`), drawn over Build 17 screenshots.

## 1. Style rules

| Style | Where | Look |
|---|---|---|
| **scene** | Text on the sky, field or sunset (labels under buttons, headers) | Cream `#fff4e0`, weight 800-900, with a brown `#6b4430` outline about 0.12 × size (`out`). |
| **card** | Text on cream stickers, cards and pills | Dark brown ink `#5a3a2e` for names and titles; `#9a7662` for second lines. No outline. |
| **button** | Text on coloured buttons | `#fffaf0` with a 1 px outline in the button's dark shade (berry `#a83c5e`, leaf `#2f7d4b`). |
| **number** | Counts, costs, rates | As now. Green `#2f7d4b` for rates, berry `#d4577a` for `x2`. |
| **night** | Anything during a night | Night ink `#8a86b8`, no outline, weight 700, capped at the scene's dim alpha. |

**Sizes:**

| Use | Units | Phone px | Weight |
|---|---|---|---|
| Logo | 14 | 42 | 900 |
| Screen title, panel title | 7.3 | 22 | 900 |
| Button label | 9.3 (Sleep) / 6 (others) | 28 / 18 | 900 |
| Card title, name | 5.7 | 17 | 800 |
| Second line, description | 4.7-5 | 14-15 | 600-700 |
| Labels under icons, tabs | 4.7 | 14 | 800 |
| Toasts | 5.3 title / 4.3 sub | 16 / 13 | 800 / 700 |

**Length and layout:**
- Every slot has a max length in characters (column "max"). Code shrinks the text by up to 10% to fit, and Wren keeps under the max.
- There is no wrapping except in tour bubbles and descriptions (2 lines max).

**Night fade:**
- At night, words fade with the scene: alpha = the scene's dim factor × 0.8.
- From p = 0.4 only numbers and the goodnight line may show; nothing else is written.
- The goodnight line types in letter by letter (as now) and fades with the last star.
- No text appears on black except the hold-to-wake word (section 7).

**Tours:** a cream speech bubble with a brown outline and a tail pointing at the target. Line 1 is the card style at 5.3 units (16 px); an optional line 2 is the second-line style at 4.7 units. A bubble holds at most 2 lines and 28 characters per line. Tap anywhere to move on.

**Toasts:** a cream pill sliding down from under the HUD: an icon, a title and a sub line. It stays 2.5 s, at most one at a time, queued.

## 2. Title

| Key | Place | Style, size | Max | Draft |
|---|---|---|---|---|
| reuse `title` | Middle of the sky | Logo: cream with a brown outline, a nightcap on the B | 14 | Baa-ck to Bed |
| `title.tag` | Under the logo | scene 5.3 | 32 | Count sheep. Drift off. |
| `title.tap` | Above the sleeping sheep, breathing after 2 s | scene 4.7, alpha 0.8 | 16 | Tap to begin |

## 3. Moon pick

| Key | Place | Style, size | Max | Draft |
|---|---|---|---|---|
| `pick.bed` | Name plate inside the picture frame, under the picture | card 5.3 | 22 | {field} · {fence} |
| `pick.field.<id>` | Used by `pick.bed` and the prize cards | — | 12 | Meadow / Hilltop / Pond |
| `pick.fence.<id>` | — | — | 12 | Picket / Stone Wall / Hedge / Log Fence / Moon Gate (reuse `farm.prizes`) |
| `pick.how` | Header above the moons | scene 6 | 20 | How long tonight? |
| `pick.min` | Moon tags | card 5.3; selected on butter | 7 | {m} min |
| `pick.start` | Sleep button, line 1 | button 9.3 | 8 | Sleep |
| `pick.startSub` | Sleep button, line 2 | button 5, alpha 0.85 | 10 | {m} min |
| `pick.farm` | Under the barn sticker | scene 5.7 | 8 | Farm |
| `pick.farmShut` | Under the barn when shut | scene 5, alpha 0.8 | 14 | Opens at 5 am |
| `pick.jar` | Under the jar sticker | scene 5.7 | 10 | Dream Jar |
| `pick.week` | Tiny label under the moon string (only after the first night) | scene 4.3, alpha 0.7 | 12 | This week |

**Tours:**

| Key | Draft |
|---|---|
| `tour.pick.moon` | Pick a moon, then Sleep |
| `tour.pick.bed` | Swipe for a new field |
| `tour.pick.farm` | Your farm wakes by day |

## 4. Gear (comfort card), sound and calendar

| Key | Place | Style, size | Max | Draft |
|---|---|---|---|---|
| `comfort.title` | Comfort card header | card 7.3 | 12 | Comfort |
| `comfort.dim.name` / `.on` / `.off` | Under the lamp tile; state under the name | card 5 / second line 4.7 | 12 / 6 | Dimmer / On / Off |
| `comfort.night.name` | Under the sun-to-moon tile | card 5 | 12 | Always night |
| `comfort.breath.name` | Under the breathing tile | card 5 | 12 | Breathe |
| `comfort.vol.name` / `.lv0-3` | Volume tile, or the speaker toast | card 5 | 12 / 6 | Sound / Off / Soft / Mid / Loud |
| `toast.vol` | Toast when tapping the speaker | toast | 12 | Sound: {lv} |
| `cal.title` | Calendar card header (tap the moon string) | card 7.3 | 14 | Moon week |
| `cal.sub` | Under it | second line 4.7 | 30 | {n} of 7 nights slept |
| `cal.full` | When the week is full | card 5.3 | 30 | A new star joins your sky! |

## 5. Dream Jar

| Key | Place | Style, size | Max | Draft |
|---|---|---|---|---|
| `jar.title` | Card header | card 7.3 | 12 | Dream Jar |
| `jar.count` | Under the header | second line 5 | 20 | {n} dream stars |
| reuse `consts.<id>` | Under each found constellation | card 5 | 16 | The Woolly Ram |
| `jar.locked` | Under silhouettes | second line 4.7 | 10 | ??? |
| `jar.how` | Bottom of the card | second line 4.7 | 34 | Tap dream stars at night to catch them |
| `toast.const` | When a constellation completes (on the pick screen, never at night) | toast | 28 | New constellation: {name} |

## 6. Night and end screen

| Key | Place | Style, size | Max | Draft |
|---|---|---|---|---|
| (numbers) | Floating counts and slips | night 8.7 (26 px) | — | as now |
| reuse `puns`, `duskPuns` | The goodnight line, low centre | night 6, letter by letter | 30 | Goodnight, little shee... |
| `night.first` | Night 1 only, at p 0.02-0.1, fading | night 5 | 24 | Tap softly, if you like |

There are no other words at night.

## 7. Black and wake

| Key | Place | Style, size | Max | Draft |
|---|---|---|---|---|
| `wake.hold` | Under the thumb's moon while held (after 10 s) | night 5, alpha 0.5 | 14 | Hold to wake |
| `wake.morning` | Pick screen toast after waking | toast | 24 | Good morning! |

## 8. Farm HUD and field

| Key | Place | Style, size | Max | Draft |
|---|---|---|---|---|
| `farm.rate` | Under the wool count | number 5 | 10 | +{n}/s |
| `farm.level` | Inside the star; level card title | card 5 / 7.3 | 12 | {n} / Farm level {n} |
| `farm.levelNext` | Level card, above the icons that unlock next | second line 5 | 20 | Next level opens |
| `farm.quest.<kind>.tag` | One word under each quest chip | scene 4.7 | 6 | Taps / Lambs / Wool / Gold / Combo / Fluff / Flies / Ups / Speed / Sack / Basket |
| reuse `farm.quests.<kind>` | Quest card title | card 6 | 18 | Grow the flock |
| `farm.quest.<kind>.goal` | Quest card line 2 | second line 5 | 26 | Own {n} {helper} / Tap {n} times / Earn {n} wool / Catch {n} gold sheep / Reach combo {n} / Get {n} super fluffs / Catch {n} fireflies / Buy {n} upgrades / Reach {n} wool/s / Open the morning sack / Open the daily basket |
| `farm.quest.reward` | Quest card reward | number 5.3 | 12 | +{n} wool |
| `farm.quest.claim` | Claim button | button 6 | 8 | Claim |
| `farm.season.tag` | Under the season chip | scene 4.7 | 6 | Spring / Summer / Autumn / Winter |
| reuse `farm.seasons.<id>` | Season card title | card 7.3 | 14 | Lamb Spring |
| `farm.season.left` | Season card | second line 5 | 16 | {n} days left |
| reuse `farm.festivals.<id>` | Festival quest name | card 5.7 | 16 | Lambing Time |
| `farm.combo` | Combo meter label | number 5.7 | 6 | x{n} |
| `farm.crit` | Crit pop | number 8, gold | 12 | Super fluff! |
| reuse `farm.day` / `farm.night` | Event toast while it lasts | toast | 18 | Gold sheep ahoy! |
| `farm.goal` | Goal bar, above the bar | card 5 | 24 | Next prize: {name} |
| `farm.goalReady` | When affordable | card 5, berry | 24 | {name} is ready! |
| `farm.income.title` | Income card (tap the wool pill) | card 7.3 | 12 | Wool income |
| `farm.income.flock` / `.rested` / `.rosettes` | Income card rows | card 5 | 16 | Dream flock / Well rested / Rosettes |

## 9. Farm tabs and cards

| Key | Place | Style, size | Max | Draft |
|---|---|---|---|---|
| `tab.helpers` / `tab.upgrades` / `tab.prizes` / `tab.badges` | Under the tab icons, and as panel titles (7.3) | 4.7, cream on wood; ink when active | 9 | Helpers / Upgrades / Prizes / Badges |
| reuse `farm.helpers.<id>` | Helper card name | card 5.7 | 14 | Wee Lamb |
| `farm.helper.<id>.desc` | Helper card line 2 | second line 4.7 | 20 | see below |
| `farm.helper.locked` | Locked card line 2 | second line 4.7 | 22 | Opens at farm level {n} |
| `farm.helper.rate` | Above the buy pill | number 4.3 | 10 | +{n}/s |
| `farm.buy.max` | Buy pill at the max | button 5.3 | 6 | Max |
| reuse `farm.upgrades.<id:i>` | Upgrade card name | card 5.7 | 16 | Milk Bottle |
| `farm.upgrade.desc` | Upgrade card line 2 | second line 4.7 | 22 | {helper} make x2 wool / Taps get +2% of wool/s |
| `farm.upgrade.none` | Empty upgrades panel | card 5.3 | 24 | More upgrades soon |
| reuse `farm.prizes.<id>` | Prize tile name | card 5.3 | 12 | Stone Wall |
| `farm.prize.kind.field` / `.fence` | Prize tile line 2 | second line 4.3 | 8 | Field / Fence |
| `farm.prize.owned` | Owned tile | second line 4.3, green | 10 | In your bed |
| `farm.prize.buy` | Buy button | button 5.3 | 8 | Get it |
| reuse `farm.badges.<id>` | Badge name (badge card and toast) | card 6 | 18 | First Fleece |
| `farm.badge.how.<family>` | Badge card line 2 (how to earn) | second line 5 | 30 | total: Make {n} wool in all / <helper>: Own {n} {helper} / golds: Catch {n} gold sheep / seasons: Play through {n} seasons / taps: Tap {n} times / flies: Catch {n} fireflies |
| `farm.badge.count` | Badges panel header | second line 5 | 12 | {n} of {m} |

**Helper descriptions** (`farm.helper.<id>.desc`, max 20 characters):

| Helper | Draft |
|---|---|
| Wee Lamb | Munches, grows fluff |
| Wool Collie | Herds wool your way |
| Shear Genius | Snip snip, fluff! |
| Spinning Wheel | Spins tufts to yarn |
| Windmill | Breezy wool power |
| Wool Barn | Stacks fluff to roof |
| Cloud Loom | Weaves wool from sky |
| Star Loom | Knits with starlight |

## 10. Pop-up cards, toasts and tours (farm)

| Key | Place | Style, size | Max | Draft |
|---|---|---|---|---|
| `sack.title` | Morning sack card | card 7.3 | 18 | Morning wool! |
| `sack.away` | Under it | second line 5 | 20 | You were away {h:mm} |
| `sack.rested` | Rested stamp | button 5 | 14 | Well rested x2 |
| `sack.tap` | Under the sack | second line 4.7 | 14 | Tap to collect |
| `basket.title` / `.day` | Basket card | card 7.3 / second line 5 | 16 / 12 | Daily basket / Day {n} of 7 |
| `basket.slept` / `.notslept` | Basket line 2 | second line 4.7 | 28 | You slept, so it's extra full / Sleep tonight for more |
| `toast.badge` | Badge toast (as in the mockup) | toast | 18 + 14 | {name} / Badge earned! |
| `toast.level` | Level up | toast | 18 + 22 | Farm level {n}! / {feature} unlocked |
| `toast.milestone` | Helper milestone | toast | 22 | {helper} make x2 wool! |
| `toast.prize` | Prize bought | toast | 18 + 22 | {name} / Now in your bed tonight |
| `toast.season` | Season change | toast | 18 + 16 | {season} is here! / New festival |
| `toast.gold` | Gold catch | toast | 18 | Lucky bag! / Wool rush! / Tap frenzy! |
| `toast.shut` | Barn tapped while shut | toast | 22 | The farm is asleep |

**Tours** (bubble, max 2 × 28):

| Key | Draft |
|---|---|
| `tour.farm.tap` | Tap the sheep for wool! / Every tap counts |
| `tour.farm.buy` | Buy a lamb / It makes wool for you |
| `tour.farm.quest` | Finish quests for prizes |
| `tour.farm.goal` | Save up for a new field |
| `tour.farm.<feature>` | One bubble for each feature at the level it opens: upgrades, gold, combo, festival, badges |

## 11. Build split
- **Wren:** writes every key above into `B.TEXT.ui` in `js/content.js`. She reuses the existing `B.TEXT.farm` and `consts` keys, and her lines must stay under the max column.
- **Theo or Programmer B:** `js/ui2.js` gets `T(key, vars)`, a lookup with `{}` fill-in that falls back to the key. It also gets the `scene`, `card`, `button` and `night` style presets, `bubble()` and `toast()`. Each screen file adds its slots: `ui/title.js`, `ui/pick.js`, `ui/play.js` (night only `night.first` and the goodnight line), `ui/farm.js` and `ui/farmtabs.js`.
- **Layout changes:** taken from the mockups.
  - Moon tags are 76 px wide.
  - The helper card is 70 px tall, with its rate moved above the buy pill.
  - The goal bar is 56 px tall.
  - The tab bar has labels.
  - Quest chips get one-word tags.
- **Bea:** check that no text overflows its slot at 390×800, that nothing smaller than 14 px is used for content, and that from p = 0.4 the night shows nothing but numbers and the goodnight line.

## 12. Open points
- **[Q1] Night words:** only the goodnight line, plus one first-night hint (recommended: keeps sleep calm) / no hint at all / soft labels on the night jar too.
- **[Q2] Quest chips:** a one-word tag under each, with the full text one tap deeper (recommended: fits at 390) / a full quest line under the chips (takes 40 px from the field).

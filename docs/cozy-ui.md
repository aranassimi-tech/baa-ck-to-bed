# Baa-ck to Bed: cozy UI layer (whole game)

Uma (UX Designer), 22 Dec 2026. The Director's order: "1. The ui should be more intuitive 2. The icons look blurry and confusing 3. Remake all that so it looks better in a cute and cozy style!"

**Cause of the blur (Penny):** the game is drawn on a 130×267 canvas (`js/core.js:65`) and stretched about 3× to fit the phone. An 8-14 px icon becomes a 24-42 px blob that can't hold detail.

**The plan** (recommended; the Director's answer is pending): keep the pixel scene (sky, field, sheep, barn, night). Draw a new UI layer at full phone resolution on top of it: icons, buttons, numbers, panels and pops. The layer is crisp, round and cozy. Theo is building it now. This doc says what goes in that layer, how it looks, and what Mira draws.

House rules still hold: icon-based UI, tap to drill down, tours teach, and no helper or explanatory text. Numbers and the short labels `x1`, `x10` and `Max` are fine. Every tap target is at least 51 px, and every icon is drawn at 28 px or more.

**Screenshots (390×800, no console errors):**
- Before: `/tmp/claude-0/s/216071447072/scratchpad/cozy/before/`: title.png, pick.png, pick-comfort.png, night.png, farm.png, farm-up.png, farm-goals.png and farm-unlocks.png.
- After (mockups): `/tmp/claude-0/s/216071447072/scratchpad/cozy/mock-pick.png`, `/tmp/claude-0/s/216071447072/scratchpad/cozy/mock-farm.png`, and the style sheet with icons, `/tmp/claude-0/s/216071447072/scratchpad/cozy/mock-guide.png`.
- Mockup source: `/tmp/claude-0/s/216071447072/scratchpad/cozy/mock.html`, opened with `#pick`, `#farm` or `#guide`. Its `I.*` icon functions are vector drafts Mira can use as references.

## 1. Cozy style guide (the UI layer only)

**Shapes**
- Everything is a rounded "sticker":
  - panels: radius 22;
  - cards: radius 18;
  - pills and buttons: the full height ÷ 2;
  - icon buttons: circles 50-56 px across.
- There are no sharp corners and no square boxes.

**Outline**
- 2.5 px soft brown `line #6b4430` around every sticker and icon (3 px on the main button).
- There is never a black outline. Strokes have round caps and round joins.

**Shadow**
- A solid soft drop shadow, offset 4 px straight down, `rgba(74,36,60,.28)` (warm plum). It has no blur, so it stays crisp.
- Small chips use a 2-3 px shadow. Pressed buttons drop to 1 px and move down 3 px.

**Highlight:** a 6 px band of white at 35% opacity inside the top edge of big stickers. This gives the "soft plastic toy" look.

**Palette** (it suits both the sunset on the pick screen and the bright farm):

| Key | Hex | Use |
|---|---|---|
| cream / creamSh | `#fff4e0` / `#f3dfbf` | panels, icon discs / inactive chips |
| butter / butterSh | `#ffd873` / `#e8b24a` | selected, wool, stars, level |
| peach | `#ffb38a` | speaker, jar lid, warm accents |
| rose / berry / berrySh | `#f48fb1` / `#d4577a` / `#a83c5e` | the sleep button, gifts, combo |
| lilac / plum / night | `#b9a3e3` / `#4a3461` / `#3b2f66` | gear, nightcaps / dark discs, moon shadow |
| mint / leaf / leafSh | `#8fd6a8` / `#4fae6c` / `#2f7d4b` | buy buttons, progress, wool/s |
| sky | `#8fcbf2` | glass, cool accents |
| moon / moonSh | `#fff1c4` / `#e6cf8e` | moon faces |
| ink / inkSoft | `#5a3a2e` / `#9a7662` | numbers on cream (about 10:1) / secondary numbers |
| off / offInk | `#e6d6c0` / `#a89482` | can't afford, locked |
| red | `#e8574a` | badges only |

Text on a coloured button is `#fffaf0` with a 1 px darker outline in the button's shade.

**Night variant**
- Used for night-screen UI and the farm at night.
- Same shapes and outlines. Panels become `#2a2547`, outlines `#514a7a`, ink `#d8cfee`. There are no highlights, no glow and nothing brighter than the moon.

**Icons**
- Drawn at 28-36 px inside a 50-56 px disc or button.
- Two tones plus the brown outline, and one small white shine where it helps.
- The shape is simple enough to read at a glance: every icon must pass the "squint test" at 50% size.

**Numbers**
- A rounded heavy font at full resolution:
  - the wool count: 30 px;
  - minutes and costs: 18-20 px;
  - card numbers: 15-16 px;
  - small counts: 12-13 px, never for anything you must read in order to act.
- Pops are cream with a brown outline.
- **[Q1]** asks which font.

**Motion**
- A sticker scales to 0.94 when pressed and bounces back to 1.04, then 1, over 160 ms.
- Badges pop in with a scale of 0, then 1.2, then 1.
- Nothing flashes, so the night stays calm.

## 2. Title

| Control | What it does | Clear to a first-timer? | Change |
|---|---|---|---|
| The whole screen | Tap, or wait 4 s, to go to the pick screen | Mostly. People wait or tap. | After 2 s, a soft round "tap" ripple breathes under the sleeping sheep (tour style, not text). The title becomes a full-res cozy logo: rounded cream letters with a brown outline and a nightcap on the "B" (Mira). |
| Version `b16` | Opens the changelog | No, and that's fine (it's for regulars) | Keep, at 11 px, 60% cream, bottom-right. |

## 3. Moon pick (the hub)

Mockup: `mock-pick.png`. The flow stays as the Director decided: **tap a moon to select it, then tap the Zz button to start.**

| Control | What it does | Clear today? | New look and grouping |
|---|---|---|---|
| Gear (top-left) | Opens comfort: dimmer, always-night, breathing hops, volume | No: the gear is clear, but the 4 icons inside are cryptic (a circle, dotted half-moons, lungs, a speaker) | A lilac gear in a cream disc. It opens a **comfort card** of 4 big tiles (86 px), each showing its state in the picture: **lamp** (bulb dim or lit); **sun-to-moon** (a sun with a moon sliding over it = always night); **breathing sheep** (a sheep with a soft wave over it); **volume** (a speaker with 0-3 arcs). An active tile is butter-coloured with a tick. |
| Speaker (top-right) | Mute and sound level | Half: the speaker reads, but the level doesn't | A peach speaker with 0-3 arcs. Tapping it cycles off → low → mid → high, and the arcs show the level. The volume tile is then removed from the comfort card so it isn't in two places (**[Q2]**). |
| Week of moons (top middle) | The 7-night moon calendar (a gentle streak) | No: today it reads as page dots | Seven moon stickers on a little bunting string. A finished night is a filled moon in its phase; nights still to come are dashed rings. It can't be tapped (it's a display), so it has no button frame. |
| Tonight's bed (picture card) | Choose the field and fence | No: one framed picture with no sign it can change | A cream picture frame (220×150) shows the night scene. **Chevrons** left and right (44 px discs, 51 px hit areas) step through the unlocked fields, with dots under the picture for the count. A round **fence chip** on the frame's corner (the current fence's icon) opens the fence row. With only one field, the chevrons and dots are hidden. |
| Moons 10 / 20 / 30 / 45 | Select the timer | Yes, now that the moons are big | Moon stickers r 31 (62 px). The minutes sit on a cream tag under each. The selected moon lifts 6 px, turns butter-coloured and gets a warm halo. The 45 moon wears its nightcap. |
| Zz button | Starts the night | Half: Zz is cute but doesn't say "go with this moon" | One big berry pill (250×76). It shows **the selected moon, its minutes and a sleeping sheep with Zz**, so it reads as "sleep now, 20 minutes". It breathes slowly (scale 1-1.02 over 3 s). It is the only berry-coloured thing on the screen. |
| Barn (bottom-left) | Goes to the day farm | Half: it looks like decoration | A 96 px cream sticker with a red barn and a **sun** peeking over it, which reads as "the day side". When the farm is shut, the doors are closed and a small Zz shows instead of the sun. It never gets a badge (10.6). |
| Jar (bottom-right) | Opens the dream-star collection (constellations) | No: today it is an empty glass | A 96 px sticker with a glass jar (peach lid) holding the stars you've caught. A red badge shows the count of new stars since you last looked; tapping clears it. |
| Sleeping flock | Decoration (nights played) | Fine | It stays in the pixel layer. Keep 12 px clear around the barn and jar stickers. |

**Tap flow (start a night)**
- Before:
  1. Find the moons.
  2. Tap one.
  3. Tap the pill that says Zz.
- After:
  1. Tap a moon: it lifts.
  2. The Zz button now shows that moon and its minutes.
  3. Tap Zz.

  The tour pulses the 20 moon on the first night, then the Zz button.

**Tap flow (change the bed)**
- Before: tap the picture and guess.
- After: tap the chevrons to change the field, or tap the fence chip to see the fence row, then tap a fence.

## 4. Night (run, ending, black and wake)

No brightening. The night uses the UI layer only for a few crisp marks:

| Element | What it does | Change |
|---|---|---|
| Floating digits | The count, then the drift | Full-res rounded digits, 26 px, in the night ink `#8a86b8` at the current dim alpha. They are crisper but no brighter, so they no longer show as a blurry blob. |
| Jar (bottom right, on the grass) | Shows the night's catches | The same jar icon as the pick screen, at 34 px, drawn in the night variant with the outline `#514a7a` and stars `#8a86b0`. It shows its shape through the outline, not through light. |
| Tap ripple and cap wobble | Tap feedback | Stays in the pixel layer (part of the scene). |
| Hold-to-wake on black | Press for 2 s to wake | A 56 px moon outline (`#2a2547`) grows under the thumb and fills as you hold. Nothing else shows on black. |
| Goodnight line | The pun | Stays pixel text in the scene. It is a story beat, not UI. |

There are no buttons at night; that is on purpose (Sleep Mode is zero-decision).

## 5. Farm

Mockup: `mock-farm.png`. The panel is open on arrival (the Director). Zones top to bottom, in phone px:

```
  0- 70  HUD row 1:  (moon back)  [ yarn 2.4k / +52/s ]  (level star + XP ring)
 74-128  HUD row 2:  (quest)(quest)(quest) (season)        [combo x1.9]  <- only while tapping
130-385  the field: flock tap target, golden sheep and night events
392-444  goal bar:   (gift) [======      ] (yarn) 5k     -> tap opens Prizes
454-728  panel:      tab icon ............ [x1][x10][Max]
                     helper cards, 64 px each, scrolls
734-800  tab bar:    helpers | upgrades | prizes | badges   (badges = red count)
```

| Control | What it does | Clear today? | New look and fix |
|---|---|---|---|
| Moon (back) | Goes to the pick screen | Yes | A 52 px night-blue disc with a cream crescent, so it reads as "back to bedtime". |
| Wool pill | Wool count and wool/s | Half: wool/s sits in a separate pill | **One** pill: a butter yarn ball (34 px), the count at 30 px, and `+52/s` at 15 px green underneath. Tapping it opens the **income card**, a list of helper icons each with its share, plus the flock, rested and rosette bonuses. The old flock chip's "0%" moves in here. |
| Flock chip `0%` | The dream-sheep bonus | No: "0%" means nothing to a new player | It is removed from the HUD and moves into the income card and the Badges tab. When a new dream sheep joins, it walks onto the field with a heart pop instead. |
| Level star (top-right) | Farm level and XP | Missing today | A butter star with the level number, inside a green XP ring. Tapping it opens the **level card**: the level, the XP bar and the icons of what the next level opens. A level-up plays a burst and a star stamp. |
| `First Spin` banner | The current quest | No: it is a sentence, and it breaks the rule | **Three round quest chips** (48 px). Each shows the quest's subject icon (sheep = tap, yarn = earn, golden sheep = catch, helper = buy) and a green progress ring. A finished chip turns butter-coloured and bounces; tapping it claims the reward, which flies to the counter. Tapping an unfinished chip opens a tiny card with the icon, `12/25` and the reward. |
| Season chip (flower) | This season and the days left | No: a lone flower | A season sticker after the quests: a blossom, sun, leaf or snowflake. Tapping it opens the **season card**: 4 seasons on a ring with this one lit, the days left as pips, the festival quest chip, and rosettes as a row of ribbons. |
| `x1` combo chip | The combo multiplier | No: it looks like the `x1` buy toggle | It is **hidden at ×1**. While you tap, a berry meter slides in: a bar plus `x1.9`, berry-coloured so it is never confused with the brown `x1` toggle. It slides out 1.5 s after the last tap. |
| The field | Tap the flock for wool | Yes: the tap ring helps | Stays in the pixel layer. Pops (`+36`) and tufts move to the UI layer: crisp, cream with a brown outline, and 28 px for crits. A white oval ring flashes for 150 ms on the sheep you hit. |
| Golden sheep and night events | Bonus to catch | Half | The pixel sprite gets a dashed butter ring in the UI layer that empties as its 8 s run out (no timer text). |
| Goal bar (fence icon and %) | The next Sleep Mode prize | No: a fence and "100%" with nothing to tap | A **gift** in a rose disc, a green bar and the price with a yarn ball. When affordable, the gift wiggles and the bar shines. Tapping it opens Prizes at that prize. |
| Buy toggle | ×1, ×10 or Max | Yes | Three pills (58×34). The selected one is dark ink with cream text. |
| Helper card | Buy a helper | Half: the level `x6` and the bar aren't explained by their shape | **Left:** a 48 px icon disc with a butter level badge (`12`) on its corner. **Middle:** `+0.6/s` in green, then a butter milestone bar with `12/25` under it and a berry `x2` at its end, so the bar reads as "fill this to double". **Right:** a green buy pill with a yarn ball and the cost; it turns beige when you can't afford it. |
| Locked card `L2` with a padlock | A tier opens at a farm level | No: "L2" is jargon | A ghosted icon (35%), a padlock, and the **level star** badge with `2`: the same star as in the HUD, so the link to the farm level shows itself. |
| Tab bar | Helpers, Upgrades, Prizes, Badges | Half: the shears and the rosette are fine, but the gate (prizes) isn't | A brown wooden bar. Active tab: a cream sticker rising into the panel. Icons: **sheep** (helpers), **shears** (upgrades), **gift** (prizes and seasons), **rosette** (badges). Red badges show how many you can do there now. |

### 5.1 Tabs
- **Upgrades:** the next one or two upgrades, as big cards. Each card shows the target's icon with a berry `x2` stamp and a green buy pill. When none are open, the panel shows a sleeping sheep with "…" dots, an icon empty state with no text.
- **Prizes and seasons:**
  - the 6 prizes as framed night pictures: owned ones have a green tick, the next has a progress bar and price, later ones are silhouettes with a padlock;
  - above them, the season ring (as on the season card).
- **Badges:**
  - the farm level star with its XP ring at the top;
  - then a grid of badge stickers (64 px). Earned ones are in colour; unearned ones are cream silhouettes with a `3/10` count;
  - tapping a badge opens a card with the badge big and its count.

### 5.2 Cards that pop over the farm
- **The basket:**
  - a wicker basket on a cream card, with the 7 basket steps shown as moon stickers (the same as the pick calendar), today's one lifted;
  - tapping it opens the basket, and the reward flies to the counter.
- **The morning sack:**
  - a wool sack bounces in, showing the amount at 34 px, the away time as a moon with `8:00`, and a green moon `x2` stamp when rested;
  - tapping bursts the sack, the tufts stream into the counter, and the counter rolls up.
- **Level-up, milestone, festival and season change:**
  - a centred star or rosette stamp, with a short burst of tufts;
  - tap anywhere to close.

**Tap flow (buy a helper)**
- Before:
  1. Find the lamb tab.
  2. Read the pips.
  3. Tap a row.
- After: the panel is already open, scrolled to the cheapest card you can buy. Tap the green pill: it presses, `+1` pops on the level badge, and a sprite walks into the field.

**Tap flow (what do I do next?)**
- Before: a text banner ("First Spin") and a fence bar.
- After:
  1. Look at the three quest rings and the gift bar.
  2. Tap a full ring to claim it, or tap the gift when it wiggles.

**Tours (no text):**
1. First visit: pulse the flock, then the first green buy pill, then a quest chip.
2. When the goal bar first becomes affordable: pulse the gift.
3. Each feature gets one pulse when its farm level opens it (11.15).

## 6. Icons for Mira (full-res UI layer, 28-36 px, in the cozy style)

**Pick and global:**
- `gear`
- `speaker` (frames 0-3 arcs)
- `moonPhase` (crescent, half, gibbous, full; full with nightcap)
- `moonDash` (calendar, not yet)
- `chevL`, `chevR`
- `sleepSheep` (a curled sheep with a nightcap, eyes shut)
- `zz`
- `barnDay` (barn and sun)
- `barnShut` (barn, closed doors, Zz)
- `jar` (fill states 0-4 stars)
- `star`
- `tick`
- `lock`
- `badgeDot`

**Comfort:**
- `lamp` (dim and lit)
- `alwaysNight` (sun with moon over it)
- `breathSheep` (sheep with breath wave)
- `volume` (0-3)

**Fences and fields (chips):**
- fence chips: `fencePicket`, `fenceStone`, `fenceHedge`, `fenceLog`, `fenceMoongate`
- field chips: `fieldMeadow`, `fieldHilltop`, `fieldPond`

**Night:**
- `jarNight`
- `wakeMoon` (ring fill frames)
- `digits` (only if **[Q1]** picks custom digits)

**Farm HUD:**
- `moonBack`
- `yarn`
- `levelStar`
- quest chips: `questTap` (sheep), `questEarn` (yarn), `questCatch` (golden sheep), `questBuy` (helper)
- seasons: `seasonSpring` (blossom), `seasonSummer` (sun), `seasonAutumn` (leaf), `seasonWinter` (snowflake)
- `comboMeter` (bar caps)
- `gift`

**Helpers (portraits for cards):**
- `lamb`
- `dog`
- `shearer`
- `wheel`
- `mill`
- `woolBarn`
- `cloudLoom`
- `starLoom`

**Upgrades:**
- `shears` (also used as a tab icon)
- `tapUp` (a hand with a sparkle)
- `x2stamp`

**Tabs:**
- `tabHelpers` (sheep)
- `tabUpgrades` (shears)
- `tabPrizes` (gift)
- `tabBadges` (rosette)

**Rewards and cards:**
- `goldSheep`
- `basket` (shut and open)
- `woolSack` (and a burst frame)
- `rosette`
- `ribbon`
- `heart`
- `tuft`
- `sparkle`
- `firefly`
- `shootingStar`
- `butterfly`
- keepsakes: `flowerCrown`, `sunHat`, `acornCap`, `bobbleHat`

**Empty and states:**
- `sleepyEmpty` (sheep with … dots)
- `pressed` and `disabled` versions of the button stickers (drawn in code, not art)

That is about 75 icons. The vector drafts in `mock.html` (`I.gear`, `I.speaker`, `I.moon`, `I.barn`, `I.jar`, `I.yarn`, `I.levelStar`, `I.shears`, `I.gift`, `I.rosette`, `I.lock`, `I.dog`, `I.shearer`, `I.leaf`, `I.sheep`) can be the starting shapes.

## 7. Build notes for Theo's layer
- **The layer:** a second, full-resolution canvas over the pixel canvas, sized `innerWidth × innerHeight × devicePixelRatio`. Layouts are in phone px from section 3 and 5, scaled by `min(innerWidth/390, innerHeight/800)`.
- **Hit testing:** done in the layer's coordinates. Every target has a hit box of at least 51×51.
- **Sticker helpers:** one module draws all the stickers (`sticker`, `disc`, `pill`, `bar`, `ring`, `badge`), so the outline, shadow and highlight rules live in one place.
- **Icon art:** Mira's icons as small SVG paths or 2× PNG sprites; either is crisp at full resolution.
- **Tests:** Bea tests at 390×800 (no overlaps, targets of 51 px or more, no console errors) and checks that the night screens draw nothing brighter than today.

## 8. Open points
- **[Q1] Number font:** a rounded heavy font shipped with the game, an OFL font such as Fredoka (recommended: the cutest and most readable) / chunky pixel digits drawn crisp at 2× (keeps the retro feel, less cozy) / the phone's own system font (no download, but it looks different on every phone).
- **[Q2] Sound:** a one-tap speaker at the top right that cycles the level, with volume removed from the comfort card (recommended) / volume only in the comfort card / both, as today.
- **[Q3] Combo meter:** shows only while tapping (recommended) / always on screen.
- **[Q4] Changing the field:** chevrons on the picture (recommended) / tapping the picture opens a grid of every field and fence.

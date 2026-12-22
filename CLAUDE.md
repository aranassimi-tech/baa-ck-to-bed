# Baa-ck to Bed

A sleep-aid pixel-art game for phones by Godzill Crafts (studio rules and the team are in `/home/user/landlord-simulator/CLAUDE.md`, "The studio" section). It is a plain static site with no build step and no server.

## Read first
- `docs/pitch.md`: the greenlit pitch card.
- `docs/room-notes.md`: every decision the Creative Director made in the Creative Room, then the full conversation. These decisions are final: build on them.
- `docs/game-design.md`: the design spec (Gus, Game Designer), once it exists.

## House rules
- Played on a phone: check every UI change at 390×800 (Playwright; Chromium is preinstalled).
- The whole game is colourful and juicy, with lively animations (the Director, 22 Dec 2026, replacing the old "Sleep Mode stays dark" rule). The night starts as a colourful sunset and fades to dark as you drift off, so it still helps you sleep.
- Text is welcome (the Director, 22 Dec 2026, replacing the old "no helper text" rule): clear labels, names and short descriptions wherever they help, styled to look great in the cozy font. Tours still teach the flow.
- After every change, add an entry to `js/changes.js` (newest first): the build number (commit count on main after the push), the date, and short lines starting with Added, Fixed, Changed or Removed.
- Team members never commit; Penny (Producer) commits and pushes.

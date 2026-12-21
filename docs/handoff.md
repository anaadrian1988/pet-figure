# Handoff notes

Two AI assistants work on this project in turns: Claude in `pet-figure` (branch `main`) and Astra in `pet-figure-astra` (branch `astra/ui-review`). This file tells the next one what changed. Newest first.

**When you start:** read the entries added since your last one, then run `git log --oneline -10`. Tell the owner in one or two lines what changed since your last turn.
**When you finish:** add an entry at the top with the date, your name, what changed, and anything the other must not undo. Keep it to a few lines.

## 2026-12-22 · Claude

**Phone menu is a drawer on the right** (`components/SiteHeader.css`, under 640px)
- The owner chose this over the full-width panel: 70% wide (at least 264px), top to bottom, gifts stacked as rows. Tablet and desktop keep the floating panel.
- iOS Safari cuts the drawer off at its toolbar, so `.nav-shade::after` carries the cream to the bottom of the screen there. `.site-bar::after` dims the bar. Keep both.

**Create a gift button no longer stuck in the top bar** (`components/SiteHeader.tsx`)
- Next keeps a page's state while it is hidden, so after scroll down > menu > My designs > logo, the home page came back at the top with the button still showing. `useBarPosition` now resets it when the page is left. Don't remove that reset.

**Menu flicker fixed** (`components/SiteHeader.tsx`, `components/SiteHeader.css`, commit 27012a8)
- Opening the menu no longer sets `overflow: hidden` on the page. That removed the desktop scrollbar and left a bright strip. `useStillPage` blocks scrolling instead. Don't bring the overflow rule back.
- On iOS the grey background (`.nav-shade`) is `position: absolute`, placed with `--page-y`. When it was `fixed` down to the bottom edge, Safari painted a solid cream strip behind its toolbar. Don't change it back to `fixed` there.
- The panel, the background and the button icon share `--menu-time`: 80 ms on phones and tablets, 120 ms on desktop. The panel stays in the page and uses `data-open`, not `hidden`, so it can fade out. The owner wants the blur kept.

**Tapping the menu while the page coasts on an iPhone: leave it.** iOS uses that first tap to stop the scroll and sends the page no touch or click event at all (tested in Safari on an iOS 27.2 simulator). The second tap opens the menu. This is normal iOS behaviour, so it needs no further fix.

**Not checked:** the menu on a real iPhone and on Android. The "Create a gift" pop-up (`components/NewDesignPicker.css`) still uses the `overflow: hidden` rule and may show the same strip.

## 2026-12-21 · Claude

- Every price is in `lib/pricing.ts`: digital $2.99, sticker $3.99, card $4.99. `lib/price.ts` and the `STRIPE_UNIT_AMOUNT` setting are gone.
- The sample designs on My designs also show on the live site for now.

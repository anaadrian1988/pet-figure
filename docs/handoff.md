# Handoff notes

Two AI assistants work on this project in turns: Claude in `pet-figure` (branch `main`) and Astra in `pet-figure-astra` (branch `astra/ui-review`). This file tells the next one what changed. Newest first.

**When you start:** read the entries added since your last one, then run `git log --oneline -10`. Tell the owner in one or two lines what changed since your last turn.
**When you finish:** add an entry at the top with the date, your name, what changed, and anything the other must not undo. Keep it to a few lines.

## 2026-12-31 · Claude · Action figure opens with its pictures

- **The dog photo** beside the Superhero box has its own file, `public/home/biscuit-photo.webp` (4 KB). It was cut in CSS from `gift-shelf-two-rows.webp` (308 KB), which nothing uses any more. The file is still there.
- **`FIRST_PICTURES` in `app/action-figure/page.tsx`:** Next reads the page when a link to it is in sight, and these pictures load then, before the tap. If the first packs or the Superhero picture change, change this list too.
- Tested in Safari on the iPhone simulator and in Chrome. Not tested: real phones, a slow connection.

## 2026-12-31 · Claude · The logo is there with the page

- **`BrandMark` (`SiteHeader.tsx`) draws the logo in the page** instead of loading `/brand/logo.svg`, which came a moment late on the first visit to a page. The file stays as the original: change both together.
- Tested in Safari on the iPhone simulator and in Chrome. Not tested: real phones.

## 2026-12-31 · Claude · The gift rows no longer blink in Safari

- **Why:** just after a link, Safari on iPhone still thinks the new page is scrolled as far as the last one, and leaves out rows that can be swiped. `markArrival` (`lib/fadeIn.ts`) sets `data-arriving` during the page fade, and `swipeRow` (`components/gifts/rows.tsx`) holds a row still for that time. Use `swipeRow` for any new row on the gift page.
- **The other swipe rows were filmed too and don't blink,** so they are unchanged: the packs on `/action-figure`, the homepage pictures, and the two rows on `/portrait`, which fit on every phone from 320 px.
- Tested in Safari on the iPhone simulator and in Chrome. Not tested: real phones.

## 2026-12-31 · Claude · Back always leaves the page

- **Portraits (`/portrait`) on phones** has the arrow and the small logo in the middle, like the gift page, so no menu button there. The picture got the 14 px the lower bar gave up (`--stage`).
- **The arrow on a portrait style** goes back in the history (`BackLink`) instead of opening `/portrait` again, or the two arrows would send the visitor round in a loop. Use `BackTo` only for pages whose parent has no arrow.
- **Gift page:** Gift and Picture are tabs of one page, not two steps in the browser's history (`#picture` is gone). The arrow and the phone's own Back leave the page from either tab. This is the owner's rule: Back goes to the previous page, never to another tab. Changing a gift from the cart still goes back to the cart.
- Tested in Chrome, phone and web. Not tested: real phones, Android, Safari on a Mac.

## 2026-12-31 · Claude · Going back without a flicker, and a loading line

- **Back and forward:** Safari drew the earlier page from its top for a few frames, without its bar and floating button, and then jumped. `returnToPlace` (`lib/pageReturn.ts`, called by `PageFade`) now puts the page at the visitor's place before it is drawn. The top bar is always there on a return, also when it had slid away.
- **Loading line** (`components/LoadingLine.tsx`): a page that takes longer than 180 ms shows a red line along the top, slow at first and fast to the end. Never on Back. It replaces the small spinner on My designs (`LinkProgress` is gone; `Waiting` stays for buttons).
- **A link that opens a window instead of a page** needs `data-window`, like the cart, or the line starts and never finishes. The legal texts don't: they stop the click earlier.
- Tested in Chrome on phone and web sizes and in Safari on the iPhone simulator. Not tested: real phones, Android, Safari on a Mac, and the line when opening a saved design.

## 2026-12-31 · Claude · Every window and picture swap is smooth, on all pages

- **One way to open and close every window:** `openWindow`, `closeWindow` and `closeOnEscape` in `lib/giftWindow.ts`, never `showModal()` or `.close()`. This now covers Close-up, Compare, both editors, My designs, the country window, Add a sticker, the cart and the legal texts. Safari cuts a closing window off, so it moves first and closes after that. This replaces the notes below about the cart, the country window and Add a sticker.
- **Times:** 200 ms in, 180 ms out, from `.gift-window` in `NewDesignPicker.css`. The cart keeps its 180 ms slide and the legal texts their 200 ms fade. An editor fills a phone's screen, so there it only fades.
- **In a `PortraitDialog`**, a button with `data-close` closes the window.
- **Pictures ready before the tap:** Close-up, the other Royal Court examples, every gift and model (`usePreload`, about 435 KB after the page has loaded) and the code of the cart. The gift editor loads once there is a picture to edit.
- **Portrait examples** fade over each other in 200 ms, the small photo together with the painting. **Gifts** change at once: each gift photo has its own `key`, or the last gift shows stretched in the new one's shape.
- **Flowstep** reviewed the motion and agreed. Its one idea not used: a fade for gifts, which would leave an empty moment now that the pictures are ready.

## 2026-12-31 · Claude · The three windows with pictures open and close smoothly

- **Which:** Create a gift, all portraits (also "All styles" on the gift page) and Choose a pack. They share `.gift-window` in `NewDesignPicker.css`: open in 200 ms as before, close in 180 ms like the cart.
- **Pictures ready:** `useReadyWindow` draws the inside of a window shortly after the page has loaded, and only the pictures in sight at opening are loaded early (`eager`). The rest still load on scrolling. Don't go back to drawing them on opening: that is what made them pop in.
- **Always `openWindow` and `closeWindow`** (`lib/giftWindow.ts`) for these three, never `showModal()` or `.close()`. Safari takes a closing window away at once, so it has to fade before it closes.
- **Flowstep** reviewed the whole design. Its other ideas, and ours, wait for the owner.

## 2026-12-31 · Claude · The new homepage (branch `feature/gift-page`, not on the live site)

- **Where it comes from:** the owner had the design reviewed in Google Stitch and chose that version, drawn on the canvas as "Homepage, from Stitch". Keep the title and the Create a gift font.
- **From top to bottom:** title, Create a gift and pictures to swipe (`HeroGifts`), the yellow part with Dog, Cat, You and Family (`PhoneToWall`), every gift in a photo with its price (`GiftPhotos`), four steps, questions (`HomeFaq`). The steps and questions are Stitch's option A, chosen by the owner: no boxes, plain icons (`StepIcon`), thin lines. The owner wants the dotted line between the steps: keep it. All in `components/home`.
- **The swipe pictures stay,** although Stitch had one still picture: they are the only place on the first screen that shows more than portraits. They never move by themselves.
- **The answers** were rewritten with the owner: "What if I don't love it?" stays, and also covers a faulty order (a new one or the money back, as in `components/legal/Refunds.tsx`). "One to two weeks" comes from `lib/delivery.ts`, where the days of some makers are still examples: check it when their accounts exist. Check "we don't keep your photo" too before gifts printed with the real photo are sold, because the maker needs that picture.
- **If a new style doesn't show in `npm run dev`:** the server can keep an old stylesheet after a change to `globals.css`. Stop it, move `.next/dev` away and start again.
- **Create a gift:** the button is in the page once, at the top. The floating one shows only while neither it nor the footer is in sight: mark any such button with `data-create`.
- **Names:** "Mugs & more" is now "Photo gifts", second after Portrait in the bar, the footer and the create window. The bar shows only these two (`MAIN_LINKS` in `lib/shop.ts`), as the owner asked. Storybook and Action figure are in the footer (`SHOP_LINKS`) and the create window.
- **Product names on the homepage** are in the toy font (owner's choice), prices in the text font.
- **Create a gift window:** Portrait and Photo gifts are the two large cards on the web, the other two are small rows. Every product uses its full drawing, `public/home/product-<id>.webp`, the ones the homepage buttons had; the owner chose the Photo gifts one with the yellow T-shirt, on apricot (`#ffd9b0`), because no two gifts may share a background. My designs uses the same drawings for its samples.
- **Gone:** the coloured price table, its Pricing links and the local `/pricing-preview`.
- **Gift photos** are in `public/home/gifts`. The mug, pillow, bowl and jar are wide (1200 × 750), so the whole product shows. They show looks our tool can't make yet (watercolour, a crown, a repeated blanket): that must work before advertising.
- **By country:** gifts that aren't sent there are left out, and `WIDE` in `GiftPhotos` keeps the rows full for 8, 7 and 4 gifts. A new gift needs a photo and a look at that table.
- Next: the owner takes the other pages to Stitch. Don't restyle them before that.
- Tested in Chrome from 320 to 1280 pixels wide, for Romania, the US and Canada, and the first screen in Safari on the iPhone simulator. Not tested: the rest of the page in Safari, Android and real phones.

## 2026-12-30 · Claude · Everything so far, for Astra to continue from (branch `feature/gift-page`, not on the live site)

- **For Astra:** your folder is on the new branch `astra/site-design`, which starts from all of Claude's gift work and the live site. Your own gift version is untouched on `astra/gift-studio`. Run `npm install` after switching branches.
- **What comes next here:** the owner wants to ask you for a design update of the homepage and the website. Wait for that request, and show it before building.
- **Leave alone for now:** the gift editor (`components/gifts/editor`, `components/gifts/design`). The owner is deciding on a new look for it with Claude.
- **Gifts stand on a plain background,** the owner's choice until each product gets its own picture. The room behind them is gone.
- **Maker first:** a new rule in `AGENTS.md`. The print sizes in `lib/giftPrints.ts` now all come from merchOne's or Printful's own guides.
- **Fixed:** a natural photo for the Classic hoodie, the print on hoodies below the hood, also on the back, and the picture on the bowl inside its print area.
- **All gift photos are placeholders.** The owner is making new ones.
- Don't push this to `main`: the gift pages wait for the makers' accounts and the owner's OK.

## 2026-12-30 · Claude · Make it for me asks Claude (branch `feature/gift-page`, not on the live site)

- **What it does:** a few words and "Make it" send the words, the gift's name and the name on it to Claude, which answers with six designs. They are made from the editor's own parts, so everything can still be changed. The photo is never sent.
- **The owner's choice:** the cheapest model, Claude Haiku 5.5, for less than $0.001 per use. A flat picture from an image model was turned down, because a visitor couldn't change it.
- **The key** (`ANTHROPIC_API_KEY`) is in the main folder's `.env.local` since 2026-12-30. The gift page is live since 2026-12-31 (the owner's decision, to see it on the real site); Vercel needs the key too. Without the key, or when Claude is slow, busy or declines, the free list in `lib/giftIdeas.ts` answers instead. A visitor never sees an error, so keep that list.
- **Where:** the request and the check of the answer are in `lib/giftIdeasAi.ts`, the address is `/api/ideas`, the call is `lib/guard/providers/claude.ts`. Nothing from the answer is used unchecked: length, letters, colours that can be read, and only shapes and pictures we have.
- **Limits:** 20 per visitor per hour, and the day's budget and ceiling. It uses no free picture tries. The guard counts whole cents, so each use counts as 1 cent, about fifteen times what it costs. A test from one computer reaches the 20 quickly: the free list then shows until the next full hour.
- **New little pictures** in `lib/giftShapes.ts` are offered to Claude by themselves.
- **The instructions** in `lib/giftIdeasAi.ts` were tuned on real answers: a twist instead of repeating what was typed, kind when the words are unkind, and nothing about loss when someone has died (the brand is happy). Turning Claude's thinking off was hardly faster and less kind, so it stays on. A line that is too long goes over two lines.
- Tested with 22 real requests in English, Romanian and German: an answer takes 3 to 8 seconds and costs about $0.0006. Works in Chrome from 320 to 1280 pixels wide and in Safari on the iPhone simulator. Not tested: Android and real phones.

## 2026-12-30 · Claude · One editor for all gifts (branch `feature/gift-page`, not on the live site)

- **The owner's decision:** Edit on the gift page opens one editor for every gift, easy first, with more for who wants it. It replaces the shared portrait editor there and the Shape step that was drawn. The portrait page keeps its own editor, which is the same as on the live site again.
- **The gift is only a preview.** Parts are moved, sized and turned on the flat print. A mug, glass, bowl or jar turns only when the visitor turns it: never turn it from code when a part is touched. Clothes and the plush pillow have Front and Back.
- **Konva** (free, MIT) handles the fingers and the mouse, only in `editor/Board.ts`. Everything seen is drawn by `design/draw.ts`, the same in the editor, on the page and in the cart. The turning gift is our own WebGL in `editor/round.ts`.
- **A design is plain data** (`lib/giftDesign.ts`), in millimetres of the maker's print (`lib/giftPrints.ts`). A new gift needs a line there. `sure` is missing where the maker's size isn't confirmed.
- **Your touch:** a drawing or signature, an added photo, or a little picture. The little pictures are our own drawings, in `lib/giftShapes.ts`.
- **Make it for me** turns a few words into ready designs (see the entry above).
- **Safari:** `ctx.filter` does nothing on a canvas there, so colours are changed per pixel in `draw.ts`.
- **To settle before selling:** the price of a printed back on clothes, the maker's print sizes for the glass and for gifts made in the US and Canada, and a larger picture. The picture is 520 pixels wide now, which is too small for print.
- Tested in Chrome from 320 to 1280 pixels wide and in Safari on the iPhone simulator. Not tested: Android and real phones.

## 2026-12-30 · Claude · Portraits and Mugs & more, each with its own page (branch `feature/gift-page`, not on the live site)

- **The owner's decision:** "Make it yours" sells a portrait as a framed print, wall tile, card or download. Mugs, pillows and clothes are sold only on the gift page. Don't put them back on the portrait page.
- **No jump between them** (the owner, 2026-12-30). A "Mugs & more" row that took the portrait along to a mug was built and removed again, because it made the page clunky. A line such as "Want a mug instead?" and a dropdown on the picture were drawn and turned down too. "Add another gift" in the cart is the way from one to the other. Don't add a new one to "Make it yours".
- **Old carts:** a mug, pillow, T-shirt or hoodie saved on the portrait page becomes the same gift of the gift page (`asGift` in `lib/portraitCart.ts`). It can be removed a week after the gift page is live.
- **Edit:** the gift page has the same "Edit" button as the portrait page, bottom left of the picture.
- Tested in Chrome on phone, small phone and web, and in Safari on the iPhone simulator. Not tested: Android and real phones.

## 2026-12-30 · Claude · One delivery fee, free from €50 (branch `feature/gift-page`, not on the live site)

- **The owner's decision:** €4.99 for the whole order and free from €50, for every product, tiles, stickers and cards included. Gifts under €50 cost about €5 less, because delivery is no longer in their price. The amounts for each currency, and why, are in section 5 of the plan.
- **One place:** `DELIVERY` in `lib/prices.ts`. Ask `deliveryFee(total, currency)` there, in the cart and the checkout too. Don't add a fee per product or per maker again.
- **A new price under €50 must not include delivery, one from €50 must.** Set all five currencies, and keep each on the same side of its own free amount.
- **On the site:** `DeliveryTo` (`components/portrait/choices.tsx`) is the line above the red button, always two rows high, so the button stays in place. `DeliveryRule` is the line beside a price list.
- `SHIPPING_IS_EXAMPLE` stays true until the makers' delivery days and costs are checked.
- **The three buttons on the homepage** are Portrait, Storybook and Mugs & more (the owner, 2026-12-30). Action figure left that row only: it stays in the menu, the footer and the Create a gift window. The buttons have their own list in `components/home/GiftChoices.tsx`, no longer `SHOP_PRODUCTS`.
- **Gift cards** (`components/gifts/GiftCards.tsx`): the price sits under the name up to 1023px and beside it from 1024px. Beside the name it was cut off on tablets.
- **The price list on the homepage** has the same three tabs as those buttons (the owner, 2026-12-30). Mugs & more reads its gifts from `lib/gifts.ts` and its prices from `lowestGiftPrice`, the same as the gift cards. A new gift needs an icon in `giftLooks` (`components/home/GiftPricing.tsx`). Action figure prices are on the action figure page.
- Tested in all five currencies in Chrome, up to Stripe's test page. Not tested: Android and real phones.

## 2026-12-30 · Claude · Real products on the gift page (branch `feature/gift-page`, not on the live site)

- **The owner's decision:** start with merchOne's real range, and Printful only where merchOne has nothing. The Type row is now exactly what they offer, with real colours and sizes per region: `lib/gifts.ts`, and "What each gift is" in section 4 of the plan.
- **Photos instead of drawings:** `components/gifts/GiftPhoto.tsx` (it replaces `GiftDrawing.tsx`) lays the colour over one white photo per product, and the picture over that. To add a product: a photo in `public/gifts/products` and one line there that says where the picture and the name go.
- **Don't push this branch before merchOne agrees to their photos** (or the owner exports their own from a merchOne account). GitHub is public. The photos are one commit, so they can be swapped.
- **The price is on the picture until there is a picture to buy** (the owner, 2026-12-30). "Add your photo" has no price, because adding one is free. "Save to cart" has it.
- **Prices** (the owner, 2026-12-30): the last four gifts have one, and the basic mug, T-shirt, hoodie and pillow became cheaper, on the portrait pages and the homepage too. All in `lib/prices.ts`. A type or size can have its own price, so ask `giftPrice(gift, currency)` with the whole gift, not only its kind. On phones the gift cards show the price under the name.
- The owner wants to advertise with "Gifts made affordable". Don't put that line on the site yet.
- The glass is Printful's pint glass, the only one made in Europe and the US and sent to Canada.
- Not tested: Android and real phones.

## 2026-12-30 · Claude · Gifts that start with the product (branch `feature/gift-page`, not on the live site)

- The owner asked for this and for Astra's own version, to compare them and share the good parts. Everything here is on this branch only, until the owner's OK.
- **The page:** `/gifts/mug` and so on, two steps. 1 Gift: which one, its type, colour and size. 2 Picture: who goes on it, all on one or one each, the style (Pencil first), the place and a name. With one each, every piece can have its own colour, size and name. It is `components/gifts/GiftPage.tsx`; the picture and the red button stay in place in both steps.
- **The list:** `lib/gifts.ts`. Visitors see one list with the same names everywhere; only `made` says who makes each model in Europe, the UK, the US and Canada. A gift without a maker in a country isn't shown there. To add a product: one entry there and one photo.
- **Faces:** `lib/findFaces.ts` finds people and pets in the browser, free, and nothing is sent. Circles can be tapped, dragged and added. Someone turned away or cut off is sometimes missed.
- **Placeholder:** `lib/giftPictures.ts` draws the pencil picture with a simple filter. It is the one function to replace by the AI, through `lib/guard`. The pictures are kept in the browser, up to about 200 KB each in Chrome and more in Safari, so a very full cart can say it couldn't save.
- **Homepage:** a new section with all gifts after the first screen, asked for by the owner on 2026-12-30. `/gifts` shows the same cards. "Mugs & more" is in the top bar, the Create a gift window and the footer.
- **Fixed on the way:** Edit in the cart left the cart open when the gift was on the page underneath. That one is on the live site too, since the legal texts of 2026-12-28.
- Not tested: Android and real phones. Orders for these gifts can't be paid for, like the other printed gifts.

## 2026-12-30 · Astra · Two steps for printed gifts

- The owner wants shoppers to choose the exact product, size and colour first, then choose people or pets from one photo, style the artwork and place it. Include glasses, several shirt cuts and Pencil drawing as its own style.
- Tried a chat concept with visual product choices, Together or One each, and manual crop correction. The four crops in the Royal Court example were preset. Automatic extraction for new photos is still to build. The current detector returns only a subject label or null. Product variants need supplier confirmation. No storefront changes or deployment.

## 2026-12-30 · Astra · Gift shopping research

- Proposal only, awaiting the owner's choice. Keep Portrait and add a “Shop by product” link inside Create a gift. Start with a mug page, carry the selected gift and suggested style through upload, then show the visitor's portrait on that gift in Make it yours. Keep the homepage shelf removed.
- Compared a few other shops. Tried a separate concept in chat with existing artwork and different layouts per product. No storefront changes, paid calls or deployment. Confirm print areas and options with each maker before building.

## 2026-12-30 · Claude · Edit in the cart closes the cart again

- When the gift was on the page underneath (save a portrait, then press Edit straight away), the cart stayed open on top of the editor. It came with the legal texts of 2026-12-28. `components/CartWindow.tsx` now asks `clickedLegalPage` which link was pressed: only a legal text leaves the cart open. Don't use `event.defaultPrevented` there, because every `Link` sets it.

## 2026-12-28 · Claude · Terms, Privacy, Refunds and Support open on top

- **They open on top of whatever the visitor is looking at, and the X or Back only closes them.** The owner's rule: nothing underneath may reload, move or play its entrance again. Don't turn them back into pages that a link goes to.
- **`components/legal/LegalWindow.tsx`** (in `app/layout.tsx`) catches every plain click on a link to one of them, anywhere on the site. So a new link is just `<Link href="/terms">`, without `target="_blank"`. The list is `LEGAL_PAGES` in `lib/legal.ts`; the texts are in `components/legal/`.
- **The addresses still work on their own** (`/terms` and so on, `LegalPage.tsx`), for a visitor from a search or an email, with the menu and the footer.
- **Going back to any page shows it at once where it was left** (`lib/pageReturn.ts`, set by `PageFade`): no glide down from the top, no entrance, no bar sliding in. Something new that moves when a page appears should ask `isReturn()` first.
- Test such things from the cart over a scrolled homepage, and on localhost too. Old cached styles there showed the owner a bug that was already fixed: stop `next dev`, delete `.next/dev/cache`, start it again.
- Not tested: Android and real phones.

## 2026-12-28 · Claude · The action figure page and "Add your photo" in the new look

- **Action figure page** (`FigureExperience.tsx`): the same parts as the portrait's Make it yours. `ChoiceTabs.tsx` holds the tabs and `PriceButton.tsx` the red button with the price; use them for every product. Rays, confetti, swiping, the name on the box and the discount work as before. "Add to cart" is now "Save to cart".
- **The red button must not move** when another gift or tab is chosen, at any size. That is why the text above it always has two lines, and why "How many" is on one line on web.
- **Add your photo** (`components/AddPhoto.tsx`) is one page for every product: a white box with a thin dashed line and the yellow icon (the owner's choice). The storybook must use it too. Only the picture, the title and the hint differ. The box has the same size on phones and web, and only its line gets darker under the mouse: the owner found a yellow hover too strong.
- **A photo can be dropped anywhere on that page,** so a near miss doesn't open the file in the browser. File checks are in `lib/photoFile.ts`.
- "Try a different portrait" and "Try a different pack" are a white button on the picture. On web, action figures keep the "Try another pack" row instead.
- **Every way back** uses `components/BackLink.tsx`: `BackTo` for a fixed page, the default one for where the visitor was.
- **Next:** "Pick your portrait" is drawn on the canvas. "Your portrait is ready", Choose your tiles and the page after paying still have the old look and are not drawn.
- Not tested: Android, real phones, a finished payment and a newly made figure (tests used existing ones).

## 2026-12-28 · Claude · My designs and the photo editor in the new look

Both are built as drawn on the owner's design canvas. The owner agreed to the whole look there, so build the next pages from it without asking again, then show real captures before pushing.

- **My designs** (`app/my-designs/MyDesigns.tsx`, was `Spotlight.tsx`): large pictures, two in a row on phones and four on the web, and one tap opens a design. Portraits in the cart are in the same list. "Remove from list" is behind the three dots. The large picture with the original photo, the filter and sort menus and "Show mine" are gone on purpose. `designs.css` is deleted, everything is Tailwind.
- **The samples show only to visitors with no designs of their own.**
- **`FloatingButton.tsx`** is the red button at the bottom of a page: Create a gift on the homepage, New design on My designs.
- **Phones have an X in the bar instead of the menu** on My designs (`back` on `SiteHeader`, `ClosePage plain`).
- **Editor** (`EditPicture.tsx`): X, undo, redo and Done on top, the picture from edge to edge, icon tabs, and one red button with the price. Before and Reset sit beside the picture so they never cover it. On web the page behind is darker, without blur.
- **`--color-chosen`** (`bg-chosen`) is the yellow behind a chosen option where a gift is made. Use it for every choice there.
- **Each gift will get its own choices** (mug sides, clothes cuts, pillow back and so on): see "Each gift has its own choices" in `docs/unboxd-plan.md`. Decide them with each maker.
- If a new colour in `@theme` doesn't show in `next dev`, the styles are cached: stop it, delete `.next/dev/cache`, and start it again.
- Not tested: Android and real phones. My designs was tested with example designs, not the real database.

## 2026-12-28 · Claude · Five currencies, by delivery country

- **Romania pays in lei, the UK in pounds, Canada in its dollars, the rest of Europe in euros,** and everyone else in US dollars (`currencyOf` in `lib/money.ts`).
- **Stripe opens in that same currency, with the cart's total.** Its own conversion (`adaptive_pricing`) stays off, because it follows where the buyer is, not the country they chose. It is on only for downloads bought in countries we have no price for.
- **Romania is cheaper on purpose:** local shops ask much less for framed pet portraits.
- **Every amount is set by us, never converted:** `money(usd, eur, gbp, cad, ron)` in `lib/prices.ts`. A new price needs all five.
- The server works out the price again from the country, never from an amount sent by the browser. Sales are still counted in US cents for the free budget (`items_cents`).
- Until the country is known, prices stay empty instead of showing the wrong currency for a moment.
- A discount code for a fixed amount must be created in Stripe with all five currencies. Percentage codes work as they are.
- Not tested: a finished payment, Safari and real phones.

## 2026-12-28 · Claude · Real prices on portrait gifts, with free delivery

- **All prices are in `lib/prices.ts`,** the same in every country. The homepage, Make it yours, Choose your tiles and the cart all read them from there, so change a price only in that file.
- **Delivery is free** for the whole order as soon as it has a tile, print, pillow, mug or clothes. Only stickers and cards, alone, pay for it (`paysDelivery` in `lib/catalogue.ts`). "Free delivery" shows from the start, not after the address.
- A portrait on a card counts together with figure cards for "3 or more: $1 off each".
- **Storybooks still show $00:** no price is agreed. Orders with a portrait can't be paid for yet, because there is no maker account (`app/cart/actions.ts`).
- The owner will check the prices again once the maker accounts exist.
- **Next, agreed in words, not built:** "Wall tile" and "Framed print" confuse people, because both have a frame. The idea is one "Framed print" with four sizes, 20 × 20 marked "No nails". Both kinds stay.

## 2026-12-28 · Claude · The site refresh: homepage top, menu, cart, Create and Make it yours

The owner picked every screen on a design canvas first. Build what is drawn, phone first, and show a drawing before any new look.

- **Homepage top:** one finished picture by the owner (`public/home/hero-royal-dog.webp`), then the three gifts. The portrait, the photo and the light are all in the picture, so nothing is drawn on top, and there is no "Your photo" label (the owner's choice). Later the owner will have more of these and wants to swipe between them: make each one with the same framing. The gift shelf, its links and `?gift=` are gone at the owner's request. Don't bring them back. `public/home/gift-shelf-one-row.webp` is unused now.
- **Create a gift** on the homepage is one red button at the bottom of the screen until the footer: full width on phones, floating in the middle on tablets and web (`SiteHeader.tsx`). The owner had the button beside the picture and the yellow one in the top bar removed, so don't add a second one. The picture and the three gifts get lower in short windows, so the button doesn't cover them.
- **Menu:** a plain list from the right on phones and tablets, with the delivery country. On web all links are in the bar and there is no menu.
- **Cart:** a window over the page (`lib/cartWindow.ts`, `CartWindow`, `CartContents`), from the right on tablets and web, from the bottom on phones. `openCart()` opens it. `/cart` stays for coming back from payment and for old links. It has its own step in the browser's history, so test Back after changing it.
- **`globals.css` must stay the first import in `app/layout.tsx`.** After a component's CSS, the reset wins over every component style.
- **On web the page behind the cart is darker, without blur** (the owner's choice). Phones keep the blur. The other windows still blur everywhere.
- **Make it yours** (`ChooseProduct.tsx`): tabs on phones, everything in view on tablets and web, line icons (`GiftIcon.tsx`), and the price inside the button. Phones have an arrow instead of the menu (`back` on `SiteHeader`).
- **Every size hangs at its true scale.** The view comes closer for small ones (`VIEW`), so don't enlarge the frame itself.
- **The cart, My designs and the legal pages have an X** that goes back (`lib/backTo.ts`).
- Each portrait theme gets its own room photo later. Only the finished wall keeps one shared photo.
- Not tested: Android and real phones. Safari only on a simulated iPhone.

## 2026-12-28 · Claude · A simpler "Pick your portrait"

- **No footer and no row of small pictures (the owner's request):** a first-time visitor should see where to start. One large picture, one wide Create button, and "View all" opens at the category on screen. Don't bring the row back here.
- The card fills one phone screen (`--stage` in `PortraitGallery.tsx`). Create stays in place between portraits at 402px, and moves a little at 320px and for the two longest names on web.
- **A counter ("2 / 8") shows the place in the category,** a number instead of dots. "Collector series" is gone from portraits and stays on action figures (the owner's decision).
- The action figure page still has its row, questions and footer. Changing it the same way is proposed, not agreed.
- Not tested: Safari and real phones.

## 2026-12-28 · Claude · Delivery dates and a square size for portraits

- **Sizes are the same in every country (the owner's rule).** Never hide or add one by country: find another maker for it. Who can make each size is in section 4 of `docs/unboxd-plan.md`.
- **20 × 20 cm is the square size of a single portrait.** Choosing it switches the gift to Wall tile (black or white, no oak). This replaces the earlier "no wall tile on a single picture". Canada now gets wall tiles too, also in the homepage prices and for packs.
- **Delivery dates** are on "Make it yours", "Choose your tiles" and in the cart. The days are in `lib/delivery.ts`: merchOne's are its published times, all others are examples until the accounts exist.
- Off Vercel the country is Romania (`lib/region.ts`), so local copies look like the live site. `?country=` still works in development on the pages that read it.
- To confirm: a maker for 40 × 60 and 60 × 80, and for white frames, in Canada. Not tested: Safari and real phones.

## 2026-12-28 · Claude · Astra's Portrait work goes live, titles and wording

- **All of Astra's Portrait work is live**, with the changes below. Checkout stays blocked while a portrait is in the cart.
- **New rule in `AGENTS.md`, "Site copy":** every text describes the finished product. The owner had "aren't available yet", "Preview" and "sample" labels removed. The cart shows its normal order summary with $00 again (Edit sits under each portrait's details), and Storybook says Create and Add. Don't bring the hedged versions back.
- **Page titles** use `components/pageTitle.ts`: small, one colour, never bigger than the logo. My designs and the results page share it, so their pictures stay lined up on web.
- **Photo effects are calculated on the pixels** (`applyTone`), because Safari ignores `filter` on a canvas. Don't go back to `pen.filter`.
- The button after a finished single portrait says Continue.
- Not tested: real phones, Android, pinch to zoom, and saving or reopening a portrait in Safari. Visitors can't make their own storybook yet: `/storybook` is a sample story.

## 2026-12-28 · Astra · Portrait editor and price preview, local only

- Owner likes the editor. Show changes in the in-app browser, using [the local Royal Court sample](http://localhost:3001/portrait/royal-court?sample#choose) → Edit. Keep the product and frame visible through editing, Close-up, cart and My designs. Tile finish applies to the set. Crop, border and effects are per picture.
- Keep $00 until the owner supplies prices. Done returns to product choices. Save to cart also works directly from Edit. Checkout stays blocked. No paid calls or push.
- Chrome checks covered eight viewport sizes, gestures, undo, saving and reopening. Type check, full lint and production build passed. Physical phones still need verification. Local dev badge hidden to keep the price visible. Lint skips the generated MediaPipe runtime.

## 2026-12-28 · Astra · Portrait and gift flow, local only

- Owner approved the new gallery. Keep View all at the top, Close-up, examples off the room photo, keyboard focus and the selected example through upload. Each theme can have its own subjects and display wall (see [portrait artwork](portrait-artwork.md)). Castle and other artwork are for later. Keep the real room for scale.
- Shelf gifts lead into the flow, Mystery picks a surprise theme and Storybook opens a sample. Portrait has Compare, Adjust, Change gift, persistent choices on Back, and country-aware saving. Save to cart keeps editable previews on this browser only, also shown in My designs. No original upload is stored. Portrait checkout stays blocked until real prices and fulfilment exist.
- Checked Chrome at 320–1280px, type checking, lint and production build. Physical iOS and Android still need a pass. No paid calls, no push.

## 2026-12-28 · Astra · Usability review

- Review only. Browser-only mockups moved View all up, separated examples from themes and tried a compact print picker with Close-up. No storefront changes or decisions. Keep the shared upload layout and the owner's room photo.
- Chrome at phone and desktop sizes: Back resets print size and tile choices, the selected Royal Court example resets on Create, and Next portrait loses keyboard focus. Canada hides tiles in pricing but still allows a tile pack into the cart. Storybook Create has no destination. No paid calls, checkout or physical-device tests.

## 2026-12-28 · Claude · Portrait picker, and design work moves to Astra

- **The owner continues the design in your folder.** Everything of mine is committed and live; nothing is waiting.
- **Pick your portrait works like Pick your action figure:** one large theme, a row below, and "View all" (no number in the label) with every theme in a window: two columns on phones, scrolled up and down. `AllPortraits.tsx` replaces the old theme window. The phone's Back button closes it. The photo page opens the same window with "Try a different portrait".
- **The row is shared code now:** `useStrip` in `packShared.tsx` runs both pickers, so check the action figure page too when you change it.
- **Four pictures or one, everywhere a theme is chosen or previewed** (the owner's decision). Six hang only on the finished wall. A pack needs at least four scenes.
- **The "Add your photo" page is the same pattern for every product: don't redesign it.** Title, upload box and texts stay; only the example picture differs per product. The room photo is the owner's own and stays.
- **Open idea, not decided or built:** the big portrait picture comes out of a coloured Unboxd box, so Portrait looks more like us. It would change the picture only. Show it on the pick page first and wait for the owner's OK.
- Not checked: the View all window and the new photo page in Safari on an iPhone, and anything on Android.

## 2026-12-28 · Claude · Portrait, first version

- **The whole flow is at `/portrait`:** gallery, photo, the wall filling up, choice, cart. The 22 themes and their names are in `lib/portraits.ts`; add one there and everything else follows.
- **Everything visible is a placeholder,** except the Royal Court examples: scenes are a colour and an emoji, products are drawings (`Mockup.tsx`), prices are $00. **Nothing calls the AI.** `makePicture` in `lib/portraitPictures.ts` is the one function to replace, through `lib/guard`. The owner wants prompts and pictures last: don't start them unasked.
- **Open and linked** from the homepage, Create a gift, the menu, the footer and the cart. The site is live but not advertised, so finished work is linked right away, placeholders included (the owner's decision).
- **One wall product per kind of theme:** packs are wall tiles, single pictures are a framed print in three sizes. No wall tile on a single picture: a tall portrait loses too much in a small square.
- **Cart:** portraits are kept apart (`lib/portraitCart.ts`). While one is in the cart there is no total and `startOrder` refuses the order.
- The six-tile wall is a photo with real empty frames; pictures lie under it (`mix-blend-mode`), so their places are in `Wall.css`. Every other wall is drawn at true size on `room.webp`.
- Not built: who is in a group photo, move and zoom.

## 2026-12-28 · Claude · Product list and prices by country

- **`lib/catalogue.ts` is the one list of what a design can be bought as,** with the places each product can be sent to and an `off` switch. The gift cards and Gift pricing on the homepage read from it. The results page, cart and checkout don't yet: connect them when Portrait is built.
- **Gift pricing has a "Shipping to" line,** the same country button as the cart, and lists only what we can send there (no wall tile or pillow in Canada). The page itself stays instant: only that line and the list wait for the country. All homepage prices are still $00.
- New for portraits: a stick-on wall tile. **No memorial products, themes or copy:** Unboxd is a happy brand (the owner's decision).

## 2026-12-28 · Claude · Products and makers (plan only, no code)

- **Section 4 of `docs/unboxd-plan.md` has a new list, agreed with the owner:** the same products in Europe, the UK, the US and Canada, with a maker per country and the cost delivered. It replaces the Prodigi and Gooten list. `lib/pricing.ts` keeps its example fees until there are real quotes.
- **Portrait leads, and the action figure stays as one style.** New themes: a funny licence, a wanted poster and Employee of the Month.

## 2026-12-27 · Claude · Canada

- **Canada can be chosen for stickers and cards**, as its own zone in `lib/countries.ts` and `lib/pricing.ts`. Its fees are examples like the others, with Prodigi as the maker. Not confirmed yet: that Prodigi makes stickers and cards in Canada (see "Check first" in `docs/unboxd-plan.md`).

## 2026-12-27 · Claude · Country window

- **Only the list scrolls (`CountryButton.tsx`), with a thin bar inside the window,** the same pattern at every size. The owner turned down showing all countries at once: it has to work on phones and while searching.
- A part that scrolls on its own inside a window needs `data-scrolls`, otherwise `useHoldPage` blocks it.
- **Phone keyboard:** the list gets extra room at its end while the keyboard is open (`--covered`), so the last match can be reached.
- iPhone simulator: with the keyboard open, start a swipe well above Safari's small address pill, or Safari takes the swipe and the list looks stuck.

## 2026-12-27 · Claude · Questions and Create buttons

- **Questions (`Faq.tsx`), the owner's choice after comparing many layouts:** always closed, with plain black arrows (no coloured circles). The homepage shows two columns of white boxes from tablets up, read down the left one first, with an envelope box to Support in the last place ("Got a different question? We're happy to help"; white and a sliding arrow on hover). Every box has a very thin line around it, and an open question stays black; red is only for hover. Phones keep one white card with thin lines, with the envelope as its last row. The action figure page keeps the card without the envelope. The cream background and the yellow footer stay. Opening one doesn't close the others.
- **Create buttons:** no border, and lighter under the mouse, never darker. The shade is `create-yellow-hover` in `globals.css`. Create a gift in the top bar has no arrow (the owner's choice: it pointed at the menu button). The other Create buttons keep theirs.
- **Lines (the owner's choice):** between page sections use `section-line` (`globals.css`), which fades out at both sides. The lines between questions are paler and don't fade. The footer's top line is pale and solid, on every page.

## 2026-12-27 · Claude · Cart and checkout for stickers and cards

- **`lib/pricing.ts` holds every price, discount and shipping fee.** The shipping fees are examples. `SHIPPING_IS_EXAMPLE` blocks cart orders with a live Stripe key; set it to false only when every fee there is a real quote.
- **Flow:** results page (country, quantity, Add to cart) → `/cart` → Stripe → thank-you page. The browser sends only ids and quantities; `lib/orders.ts` sets the prices. Digital is still bought directly, without the cart.
- **`confirmOrder` runs from both the webhook and the thank-you page.** The sale and the emails happen once per order. Nothing is sent to a print company yet: the owner gets an email instead.
- **Cart look:** the title is never bigger than the logo and stays one colour. Each product is its own card with a soft colour header, and empty ones have a dashed outline, at every size. Only phones have the fine line before the order summary (the owner's choice). An empty cart shows "Your cart is empty" and Create a gift where the order summary goes. Figure pictures use `figure-corners` (`globals.css`), because a rounder corner cuts their frame.
- **Cart sections are always shown, in the site's order,** also when empty. One shipping price, never one per parcel, and never name the makers.
- Don't use `onToggle` on a `<dialog>`: React misses it when the page is opened directly or reloaded. Set the state where you call `showModal()`.

## 2026-12-27 · Claude · Product wording and the shipping plan

- **Digital, Sticker and Card say the same three things in the same order** on the results page: what you get, payment, delivery. Keep new products to that pattern. The pixel size is gone, also from the localhost version.
- **Nothing moves between products on phones**, down to 320px wide (`min-h` on the details in `FigureExperience`).
- **Shipping:** the country with its flag is the button, and the full total is in the cart. See "How buyers see shipping" in `docs/unboxd-plan.md`.
- **Currencies:** four are planned (US dollar, euro, Canadian dollar, Romanian leu), each with its own price. Build them with the cart. See "Currencies" in the same file.

## 2026-12-27 · Claude · Results page and the phone keyboard

- **Phones: while the name or age is typed, the Download button is hidden and the page can't be dragged** (`.buy-bar` in `PackPage.css`). Safari keeps the page at full height behind the keyboard, so it could be pulled up over an empty area with the button riding along. The owner chose this; don't show the button above the keyboard.
- **Saving closes the keyboard on phones**, with Update or Return (`BoxNameEditor`), otherwise the button would stay hidden.
- Test text fields in the iPhone simulator with the on-screen keyboard open: Chrome doesn't show this problem.

## 2026-12-27 · Claude · Results page redesign

- **"Try a different pack" is gone from the results**, at every size. The owner didn't want "All packs" added there instead. The upload page keeps both.
- **Phones: one screen, nothing scrolls under the Download button** (from 360x640). Picture and choices sit in one white card, like the pick page. The picture takes the spare height: `--rest` in `FigureExperience.css` is everything except the picture, so change it when you add or remove a line. Phones under about 600px of height still scroll a little.
- **Nothing moves between Digital, Sticker and Card**: the details have the same height for all three (`min-h-[84px]`).
- **Rays and confetti** (`Confetti.tsx`, `FigureExperience.css`) appear behind the finished figure at all sizes, in the pack's colours. On web every position is as before, so Continue still keeps the picture in place.
- **Footer:** Instagram and Facebook only. YouTube and X were removed until there is something to post there.

## 2026-12-27 · Claude · Continue keeps the picture in place (web)

- **On web the results page has the same shape as My designs**: title at the top, picture and columns below it in exactly the same place and size, so the picture doesn't jump after Continue. The numbers in `SavedFigureExperience` (`--picture`, `--gap`, `--picture-height`, `30px`) copy `designs.css`: change them together.
- `titleAbove` on `FigureExperience` is only for that page. The page right after making a figure keeps its title beside the picture, and phones are unchanged.

## 2026-12-27 · Claude · Pick page on phones

- **The whole row of packs shows on the first phone screen** of `/action-figure`. The owner tried hiding it behind a "View all" link and chose to keep it visible: fewer clicks. The arrows on the big picture stay too.
- The big picture gives up height on short phones (`.pack-spotlight` in `CollectorCard.css`, `100svh - 442px`). If you add anything above the packs, change that 442px too.
- **Pack descriptions stay on one line on phones** (360px and wider): the text size follows the screen width. Keep new ones under about 50 characters and check them at 360px.
- Laptop and tablet layout is unchanged. The footer stays on this page, below the questions.

## 2026-12-27 · Claude · New upload page

The owner chose every detail here one by one, so please ask before changing the look.

- **One phone screen, no scrolling**, from 320x568 up. The picture gives up height first on short phones (`.showcase` in `PackPage.css`). Check the longest names when you add text.
- **Spare height on tall phones goes under the privacy line**, never between it and the upload box. Check a narrow, tall screen too (402x1000).
- **"Try a different pack" and Download are `fixed` on phones**, not `sticky`: Safari moved a sticky one late when its toolbar came and went. Pull-to-refresh is off on these pages, because it dragged them down.
- **Upload box** (`PackPage`): takes the pack's colour (`--tint`, `--back`), and the whole box is the button. It says "Add your photo" on web too.
- **Title:** pack name in red and its short title, all capitals in the toy font, on one line. It uses the text printed on the box (`tagline`), or `titles` in `PackPage` where that repeats the name or is too long. On web it starts where the description starts.
- "Collector series / No." stays, close to the picture on phones. The Digital, Sticker and Card switch is gone from this page; the results page offers the choice.

## 2026-12-27 · Claude · Results and upload pages, phones first

The owner wants the important things visible straight away on phones, like Evertiles: one big picture, options as plain text, the main button held at the bottom.

- **Products** (`ProductPicker`): short buttons with name and price, no small pictures. The big picture shows the choice.
- **Download** stays at the bottom of the screen on phones (`buyBar` in `FigureExperience`), above "Try a different pack". On web it stays in its place.
- **Packs** (`PackPicker`): "Try a different pack" stays at the bottom and opens every pack in the same window as New design. The results page has it at all sizes; the upload page only on phones, where it replaces the carousel (`PackAlternatives`, still on web).
- The packs in that window use flat shadows (`.pack-grid`). With the soft ones, iPhone Safari took 0.6s to open it. Please keep them flat.
- **Upload page:** no price (the results show it) and no footer. Privacy sits beside "No sign-up" because visitors hand over a photo there; please keep it.
- **Results on web** start lower. The space follows the screen height, not the text, so nothing moves when another product is chosen.

## 2026-12-27 · Claude · Pages fade in when opened from a link

- One rule for the whole site (`PageFade` in the root layout): a link to another page fades its content in over 300ms, the same fade as the homepage sections (`lib/fadeIn.ts`). The top bar stays still, back and forward are instant, and reduced motion gets no fade.
- The homepage keeps its own entrance, and pop-ups keep theirs. Please don't add separate page animations on top.
- It fades whatever comes after the header, so new pages need `SiteHeader` before their content.
- It only follows clicked links. A page opened by code (`router.push`) won't fade.

## 2026-12-27 · Claude · Opening a design, and the loading pattern

- Continue on My designs no longer shows white boxes. The design arrives in about 200ms, but React holds any placeholder for at least 300ms, so `/result/[id]` now waits for the design (`instant = false`, no Suspense).
- **Loading pattern for the site:** keep the current page until the next is ready, and put `LinkProgress` around the link's icon. It turns into a small spinner after 300ms. Don't add skeleton boxes for quick pages.
- An opened design stays in the browser for 5 minutes (`staleTimes.dynamic`, still experimental in Next), so reopening it makes no database call. Anything that changes a design must call `router.refresh()`, as a rename does. We don't preload designs, to avoid needless database calls.

## 2026-12-27 · Claude · Menu stutter on web

- The `backdrop-filter` on the shade caused the stutter: on a 5K 144Hz screen Chrome redrew the whole window for every frame and dropped 4 to 12 of them. With a mouse, from 640px up, the page after the header now gets `filter: blur()` instead. Same strength, same shade, same animation. Safari, phones and touch tablets keep the `backdrop-filter`.
- Safari is the opposite of Chrome: blurring the page made its first opening slower, on Mac (38-110ms against 26-34ms) and in the iPhone simulator (55-199ms against 22-39ms). That is why the rule sits in `@supports not (font: -apple-system-body)`. Android isn't measured.
- Please don't put a full-screen `backdrop-filter` back on web in Chrome. The blur must stay; the owner wants it.
- The header has to come before the page content (as a sibling, or inside the first block of `main`), or that content won't blur.
- Headless Chrome doesn't show this problem. Measure in a real window at full size, with the mouse moving to the button first. `will-change: filter` on hover made it worse.
- Near the footer, 2 or 3 frames can still drop just after the menu stops.

## 2026-12-27 · Claude · Social icons in the footer

- The icons show the hand cursor and only the mark changes colour on hover (100ms). No lift, zoom or stronger shadow. The owner chose this over filling the circle, so please keep it.
- The profile links are still empty in `SiteFooter.tsx`; the owner will send the addresses.

## 2026-12-27 · Claude · Create a gift button on phones

- On iPhone the text in the top bar button sat 2px too low, because the arrow comes from another font with a taller line. Phones now set the line height, and the arrow no longer affects it. Tablet and web are unchanged.
- Chrome didn't show this. Check text centring in the iPhone simulator too.

## 2026-12-27 · Claude · Menu animation on web and tablet

- From 640px up the menu now drops 8px while it fades in (150ms) and leaves in 100ms, moving up 4px. These are Atlassian's values for dropdown menus. The owner chose this after trying it next to a full slide and a plain fade, so please don't tune it again. No zoom: it made the gift pictures drift.
- This replaces the "fade only" note below. Phones keep their drawer from the right at 160ms, and the blur is unchanged.

## 2026-12-27 · Claude · Menu after a reload

- The owner saw the menu stutter on the live site, mostly after a reload. One real bug was fixed; the stutter itself was never caught in a recording, so ask the owner before calling it solved.
  - A click made before React had loaded was lost. `components/EarlyMenu.tsx` is a small inline script that opens the menu until `HeaderView` takes over (`data-ready` on the button). If you change the menu's `data-open`, `aria-expanded` or labels, change them there too.
  - The blur behind the menu was removed for a short while and is back exactly as it was, at every screen size. It takes about 0.6ms a frame, which is well within budget, so it was not shown to cause the stutter. The owner wants it: keep it.
- The owner also likes the phone menu's slide from the right as it is.
- The owner's rule: fix only what was reported. If a change would also affect another screen size or page, ask first.
- If it still stutters, look at the homepage's `hero-rise` entrance next: it runs for about 1.3 seconds after a load, behind the menu.

## 2026-12-27 · Claude · Menu accessibility

- Checked the header and menu against WCAG 2.2 AA with axe and by keyboard, in Chrome. Two fixes:
  - "GIFT" in the menu title uses `#df252d`, slightly deeper than the brand red, because text that small needs a contrast of 4.5. The owner tried a larger title instead and didn't like it: keep 19px and 17px.
  - On phones, Create a gift may wrap when a visitor uses wide text spacing, so the menu button never leaves the screen. Below 340px the header buttons sit slightly closer together.
- The header already shows Gifts, Pricing and My designs on desktop, and the owner wants it left that way.

## 2026-12-27 · Claude · Menu opens with a fade

- On desktop and tablet the menu panel only fades in now. It used to zoom 2% and slide 4px as well, which made the gift pictures drift while it opened. The phone drawer still slides in from the right, and the timings are unchanged. Please don't add a zoom or slide back to the panel.

## 2026-12-27 · Claude · Gift pricing starts fresh

- Next keeps a page's state while the visitor is elsewhere, so Gift pricing kept the last chosen tab. It is now keyed on `useRouter().bfcacheId`: a visit through a link starts at Portrait, and the Back button still restores the choice. Remember this for any new tabs or pickers on pages people return to.

## 2026-12-27 · Claude · Logo alignment

- Below 1024px the header logo sat 3px higher than Create a gift and the menu button. Its link is now `flex` at every width, so all three share one centre line. Keep it that way.

## 2026-12-27 · Claude · Section fade from other pages

- Coming from another page, a homepage section now fades from invisible to fully visible in 300ms with ease-out (`ENTRANCE_MS` in `components/SiteHeader.tsx`). This replaces the 250ms version below. Still no lift, and links clicked on the homepage itself only scroll.
- The values follow published guidance (W3C view transitions, Nielsen Norman Group, Material, Atlassian). The owner approved this after trying several versions, so please don't tune it again. For motion questions, the owner wants published best practice rather than our own taste.

## 2026-12-27 · Claude · Pricing entrance

- The homepage Pricing card now fades and lifts in once on scroll, using `Reveal` at the FAQ's 600ms. The owner wants every homepage section to follow this design. The title and gift tabs stay still.

## 2026-12-27 · Claude · CSS clean-up

- The owner made two rules the standard for all future work: separate commits and this styling approach. See "Professional development" in `AGENTS.md`.
- New rules for styling are in `AGENTS.md` ("Styling"). In short: Tailwind for ordinary styling, a small CSS file for drawings, animations and menu states. Read them before your next UI change.
- Colours moved: `var(--cream)` is now `var(--color-cream)`, and the same for every colour. The old names no longer exist, so a CSS line using them silently does nothing. Tailwind names such as `bg-cream` are unchanged.
- All CSS files are now inside `@layer components`. A Tailwind class on the same element now beats the CSS file; before, the CSS file won.
- Now written with Tailwind: homepage pricing (`GiftPricing.css` is gone), the pack page, the result screen, and the gallery's tabs, text, arrows and Create button.
- Left as CSS on purpose: My designs, the gift pop-up, the header menu, the footer icons and all the drawings.
- Meant to look exactly the same. Compared with the version before, in Chrome from 360 to 1280px. One known change: the name and age box on the page shown right after payment now matches the one on the result screen.
- If `localhost` ignores an edit to `app/globals.css`, restart the dev server. It missed some of those edits here.

## 2026-12-27 · Claude · Picked up from Astra

- Astra is out of usage, so Claude continues in `pet-figure-astra`. Checked the 500ms section entrance from Refunds (868px and 375px), same-page and repeat links, types, lint on `app`, `components` and `lib`, and the production build. All fine.
- Everything is committed and live, including the homepage pricing with its $00 placeholders.
- The git history was rewritten to split mixed commits, so commit numbers from before today no longer exist. Both folders and GitHub are already on the new history.
- Final choice for the section entrance from other pages: a 250ms fade only (`useSectionEntrance` in `components/SiteHeader.tsx`). The owner found that lifting the whole section did not fit the rest of the design. Do not bring the 10px rise back. The card lifts on scroll stay.
- On the homepage, scrolling (wheel, touch or keys) now stops the glide to a section, because Chrome and Safari otherwise ignore the visitor until it ends (`useInterruptibleGlide` in `components/SiteHeader.tsx`). The owner approved this.
- The red "Create a gift" button on the homepage now uses `SiteLink`. As a plain `<a>` it changed the address without the router knowing, so the section link clicked before it stopped working. Use `SiteLink` for every link to a homepage section.

## 2026-12-27 · Astra · 500ms preview

- The owner is trying 500ms for cross-page entrances to homepage sections. Kept the easing from the 350ms version.

## 2026-12-27 · Astra · Section entrance timing

- Slowed the entrance from other pages to homepage sections from 230ms to 350ms with gentler easing. Same-page scrolling and reduced motion are unchanged.

## 2026-12-27 · Astra · Footer and section links

- The owner wants the original SVG looping wherever the footer appears. Keep the existing reduced-motion fallback and speech bubble. No timers, replay controls or per-page still overrides.
- Cross-page links to homepage sections now fade and rise for 230ms. Same-page links keep smooth scrolling. Policy and contact pages use an 88px minimum footer gap, with extra space below 360px for the bubble. Local desktop and phone preview at `/navigation-preview/motion`. No deployment.

## 2026-12-27 · Astra · Navigation and footer review

- Review only. Gallery and upload request the still cat. Home and legal pages animate unless reduced motion is enabled. Next scrolls smoothly for same-page anchors and jumps directly across routes. Tested Chrome desktop and simulated phone layouts.
- Tried 88px after the policy text in browser-only mockups, with more room below 360px for the cat bubble. No UI changes. Await the owner's choice.

## 2026-12-27 · Astra · Homepage price labels

- Removed “From” from homepage pricing and its preview. Section 5 of `docs/unboxd-plan.md` records when to use “From” during product selection and when to show the final configured price. Checkout is unchanged.

## 2026-12-27 · Astra · Portrait pricing

- Removed the left “Product” heading. Keep only “From” above the amount column.

## 2026-12-27 · Astra · Portrait pricing columns

- Moved “From” to a single column heading beside “Product” on Portrait. No explainer sentence or per-row labels. Apparel is a list item here. Leave specific garment choices for the product picker. Verified all three tabs in Chrome at 320, 390 and 1280px. Local only.

## 2026-12-27 · Astra · Starting price style approved

- Applied option A to Wall print and Apparel. “From” uses the price typeface at a smaller size with a gap before the amount. Verified alignment at 320, 390 and 1280px in Chrome. Local only.

## 2026-12-27 · Astra · Starting price review

- The owner disliked the inline “From” treatment. Compared A (spaced, matching type) and B ($00+) in desktop and phone screenshots. Homepage unchanged pending a choice.

## 2026-12-27 · Astra · Portrait price labels

- The owner chose one Apparel row for T-shirts and hoodies. Show “From $00” only for Apparel and Wall print in Portrait pricing. Keep checkout unchanged. Review competitors and supplier options before designing the 1, 2, 4 and 6 print choices.

## 2026-12-27 · Astra · Homepage pricing and raised gift picker

- The owner chose A above “Got questions?” with Portrait first and manual switching only. Keep $00 placeholders until providers are connected. Defer “From” until variant pricing is known. Checkout is unchanged. See [pricing artwork](pricing-artwork.md).
- Pricing links in the header, menu and footer work on repeat visits to the same anchor. The shared picker lifts by 54px at 900px height, keeps the desktop scrollbar and stays a bottom sheet on phones. Tested locally at 360–1280px in Chrome. No deployment.

## 2026-12-27 · Astra · Pricing and gift popup review

- Added development-only `/pricing-preview` with two interactive pricing templates and `?view=popup` to compare centred and raised desktop dialogs. All $00 amounts are placeholders pending provider quotes. No storefront, checkout or price changes. Wait for the owner's choice.
- The owner confirmed iPhone tapping can stay as it is. Keep the drawer. The gift picker still shows a 15px bright gutter with desktop scrollbars. A browser-only test kept the scrollbar and blocked background wheel input, allowing inner scroll only on the dialog body. No popup fix deployed.

## 2026-12-27 · Astra

Started the local Next.js server on port 3001. The homepage and `/action-figure` both returned HTTP 200. No app changes. Keep the phone drawer and menu behavior described below.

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

# Unboxd: the plan so far

As of 2026-12-30. Where this file disagrees with `docs/product-v1.md` or the old roadmap prompts, **this file is the current one**. Those two still describe ideas that were dropped (separate Pets / Humans pages, keychains, merchOne as the only maker, "Coming soon" labels).

## 1. What Unboxd is

Personalised gifts made from a photo of a pet, a person or a whole family. Retro toy-shop look. Buyers are worldwide. The company will be a Romanian SRL, planned for January 2027.

The site is organised by product. Nobody has to say whether the photo is a pet or a person: the browser checks the photo, and asks only if it can't tell.

| Product | Themes | Can be bought as |
|---|---|---|
| **Portrait** | Four groups, see "Portrait v1" below. First: Real photo, Royal Court, The Gallery, Splash Day | Digital, wall print in several sizes, mug, T-shirt, hoodie, pillow, card |
| **Storybook** | Still to be agreed (15 to 20 stories wanted) | Digital book, printed book |
| **Action figure** | 39 packs | Digital, sticker, card |

**The flow for every product:** pick a theme from a gallery of previews → the theme's own page, with only a photo uploader → the free preview starts by itself → result page → choose what to buy it on → cart → pay.

### Portrait v1

The four groups were agreed on 2026-12-28. The list below is proposed and waits for the owner's OK. There are two kinds of theme, in one gallery (two in a row on phones, four on the web, each opening in a window). Packs carry a small "Pack of 6" label.

**Single pictures:** one scene, one big framed print.

| Group | Theme | What it is | For |
|---|---|---|---|
| **Dress up** | Royal Court | Velvet, ermine and a very serious face | Everyone, groups |
| | Hero Squad | Capes, masks and a city to save | Everyone, groups |
| **Art** | Daydream | Their outline, filled with the place they dream of: sea, mountains, night sky | Everyone, groups |
| | Toon Town | Ready for their own animated film | Everyone, groups |
| | One Line | Drawn in one line | Everyone, groups |
| | Paper World | Layers of cut paper | Everyone, groups |
| **Real photo** | Colour Pop | The real photo on a bold colour, with the name | Everyone, groups |
| | After Dark | The real photo in dramatic black and white | Everyone, groups |
| | Side by Side | You and your best friend, close up | A person and a pet |
| **Fun** | Most Wanted | Wanted for stealing one whole sausage | Everyone, groups |

**Packs:** one photo becomes several different scenes of the same pet or person, in one matching look, hung together as tiles.

| Group | Pack | Scenes | For |
|---|---|---|---|
| **Dress up** | Palace Life | Signing the law, the banquet, the balcony wave, a ride in the coach, knighting the ball, the royal nap | Pets, people |
| | Time Machine | Wild West, jazz club, rock and roll, flower power, disco, arcade kid | Pets, people |
| | Big Heads | Chef, striker, guitar hero, gardener, angler, cyclist | People |
| **Art** | The Gallery | Watercolour, oil, pencil, pop art, stained glass, mosaic | Pets, people |
| | Grand Tour | Paris, Rome, New York, Tokyo, the Alps, Greek islands | Pets, people |
| | Cover Star | Cereal box, comic book, film poster, magazine, arcade game, record sleeve | Pets, people |
| **Real photo** | Nose to Tail | Nose, eyes, paws, tail | Pets |
| **Fun** | Splash Day | Bubble beard, duck fleet, snorkel check, singing in the shower, caped in a towel, hairdryer storm | Pets |
| | Lazy Sunday | Pancakes, still in bed, film night, crossword, yoga, sofa inspection | Pets |
| | Employee of the Month | Head of Security, Chief Nap Officer, treat tester, post inspector, head chef, boss on a call | Pets, people |
| | Official Papers | Passport, driving licence, diploma in naps, library card | Pets, people |
| | Snow Day (in season) | Knitted jumper, snowman helper, sledge captain, hot chocolate, snow angel, by the fire | Pets, people |

Royal Court gets real pictures first; the others use placeholders until their prompts are written.

- **Path of a single picture:** window, "One each" or "All together", photo, who is in it, one free preview on the wall, size and frame, cart.
- **Path of a pack:** window with all its scenes, photo, free previews of every scene on the wall, keep the favourites and choose the frame, cart. Nobody has to buy the whole pack: the price is per tile and drops with more tiles.
- **After the photo: first the moment, then the choice** (the owner asked for a strong first picture, 2026-12-28; the screens are proposed). No sunburst or confetti, those belong to the action figure.
  1. **While the pictures are being made:** a photo of a real room, warm and cream, with empty frames on the wall. Each picture appears in its frame when it is done, and nothing moves.
  2. **The moment:** "Your wall is ready" or "Your portrait is ready", everything hanging in the room, and one red button.
  3. **The choice for a pack:** all scenes large on plain cream, two in a row on phones and three on the web. Each is added from the start and one tap leaves it out. The frame colour, the price and the red button stay at the bottom.
  4. **The choice for a single picture:** product, size and frame, seen on the same wall at true size. A size and a frame are already chosen. Move and zoom sits behind one small button.
  - The room is one ready photo, made once and used for everyone, with the empty frames already in it, so their edges and shadows are real. Our own code places each visitor's pictures under the photo's own light, at no cost. The room is the owner's (2026-12-28): cream wall, window light, an oak table with a plant, plus our own touch, red and yellow books and a tennis ball. Phones get a tall photo and the web a wide one, for each layout: six, four and three tiles, one tall print, one wide print. Made so far, for six tiles: the tall one, and a wide one still without the books and ball. Each costs about 6 cents with Nano Banana 2.1 at 2K on fal, starting from the owner's photo so the room stays the same.
  - The page to choose size and frame needs other colours and sizes, so its frames are drawn by our own code: thin, flat, with one soft shadow falling away from the window.
  - We line up the tiles ourselves (1 to 3 in a row, 2 × 2, 3 + 2, 3 × 2). There is no layout tool: the tiles come off the wall and can be moved at home.
  - Mugs, pillows and the rest need a real product photo to look right.
    - Today they are simple drawings (`components/portrait/Mockup.tsx`), as placeholders. The owner's idea (2026-12-28): one ready scene for each product, like the room, with a blank mug, pillow or shirt, and our own code places the picture on it. It must show the exact product we sell, so it starts from the maker's own photo of it. AI may only make the scene around it, never the product. Made last, once each product has its maker.
- **What a pack costs us:** about 9 cents for six scenes, against 1.5 cents for a single picture. Proposed: show every scene at once, because choosing favourites is the point of a pack, and count each scene as one free try. With today's 10 tries a day, a visitor gets one pack and four single pictures. The free budget of $3 a day covers about 33 packs, and grows with sales. This replaces the earlier idea of adding the scenes one by one.
- **Groups:** almost every single picture works both ways, "One each" (a tile per person or pet) and "All together" (up to 6 in one picture). Together costs us one AI picture, however many are in it.
- **Frames (agreed 2026-12-28): black, white and oak,** all three at the same price from the maker. merchOne's framed poster comes in 30 × 40, 40 × 60 and 60 × 80 cm in Europe (about €12, €24 and €38 before VAT and shipping), and in three sizes in the US. Europe also has silver and walnut at the same price, but the US doesn't. Wall tiles are 20 × 20 cm and come in black or white only. merchOne mentions no white border, so we leave it out.
- **What costs AI money:** only making a new picture. Moving, zooming, cropping, frames, lining up tiles and the room view are done by our own code. A crop always uses the same picture.
- **People stay covered:** prompts ask for closed, high-collared clothes, and every theme with people is checked for it. In the test, the AI lowered necklines on its own.
- **Real photo keeps the real subject:** remove the background and leave the pet or person untouched. Black and white, cropping and the name need no AI.
- **One editor for every gift, and one for portraits** (the owner, 2026-12-30), showing only the controls it needs. All: move, zoom, colour or black and white, name. Mug: one side, both sides, all around. Wall tile and print: frame colour. T-shirt and hoodie: colour and size. It shows the printed area and warns when a picture is too small to print well. Editing costs nothing.
- **Each gift has its own choices (the owner, 2026-12-28).** A mug, T-shirt or pillow needs more steps than a tile, which only has a frame colour, a border and the number of tiles. On "Make it yours" every choice is a tab beside Gift, so each gift can have its own: size and frame for prints and tiles. Mugs, clothes and the like have theirs on the page of "Start with the product" below. The rest is decided when each maker is connected, from what it really offers in every region:
  - Mug: picture on one side, both sides or all around, colour of the inside and handle, size.
  - T-shirt and hoodie: more colours, cuts for women, men and children, picture with its background or cut out, on the front or the back.
  - Pillow: size, picture on one or both sides, colour of the back.
  - Card: the message inside.
  - Something is always chosen already, so a visitor in a hurry can go straight to the cart. The price follows the choices.
- **Group photos** (owner's idea, 2026-12-28): one photo with several people and pets. We find each one, the visitor taps who stays in, and each gets a picture in the same theme, ready as a set of wall tiles. Or all of them together in one picture: tested once on 2026-12-28 with three adults and a dog, and all four stayed recognisable. The prompt follows who each one is (person, dog, cat and so on), and the visitor can correct a wrong guess.
  - What we have: the free check in the browser (`lib/detectSubject.ts`) already returns a box for each person or pet, but only the main one is used. Showing them all, and cutting each one out, is still to build.
  - Each person or pet costs one AI picture, and counts as one free try.
- **Finished product pictures:** a room, a mug and so on are made once for the site. Each visitor's picture is then placed into them by our own code, at no cost.
- **AI model:** FLUX 3.1 fast ($0.015 a picture) kept faces best for its price in the test on 2026-12-28 (a dog, a cat and a person). FLUX.3 Klein ($0.009) is good for pets but changed the person's face more.
- **Group photos need a better detector:** in the test, the free one found 2 of the 4 in a group photo and missed the dog.
- **Next:** the page design with the owner.

### Start with the product: mugs, clothes, pillows

The owner's idea, 2026-12-30. Mugs, clothes and pillows are buried: today a visitor finds them only after making a portrait. So they get a second way in. The first way stays as it is.

| | Start with the picture (today) | Start with the product (new) |
|---|---|---|
| For | Someone who wants a portrait, and then sees what it can go on | Someone who wants a mug, for example from an advert for that mug |
| Steps | Style → photo → free preview → framed print, wall tile, card or download | Mug → style and photo → free preview on that mug → colour, how many |

- **Both use the same engine:** one AI picture, the same editor, the cart, prices and makers. The new part is a page for each product, and a way to order several.
- **Product pages:** Mug, Glass, T-shirt, Hoodie, Pillow, Blanket, Pet bowl and Treat jar. Each has its own address, so an advert or a search can lead straight to it.
- **Styles:** on mugs and clothes the **pencil drawing comes first**, and the other portrait styles are there too. On wall tiles and framed prints the full portrait comes first, with pencil as a choice. Pencil becomes one of the portrait styles, so it exists once and works everywhere.
  - A pencil drawing has no background, so it sits on the mug or the fabric without a square around it. Ask the AI for a plain white background.
  - On black clothes and on glass the pencil drawing is **white**, made from the same picture. Use solid lines there, no half-transparent edges, because those print badly on dark fabric. Order a black T-shirt as a test before it goes on sale.
  - A name or a short line under the drawing is written by our own code, free.
- **Several in one go:**
  - "One each" makes one gift for every face the visitor picked, side by side in the picture. Each has its own name, type, colour and size. One button saves them all to the cart.
  - The same picture again: change the size or colour and save again, or change the number in the cart.
  - Another photo, or the same photo in another style, costs one more AI picture and counts as one free try. Another number, size or colour costs nothing.
  - **A lower price for more than one:** since 2026-12-30 the one delivery fee does this (section 5). Every gift after the first has no delivery to pay, and from €50 the whole order has none. The proposal of 2026-12-30 for cheaper mugs from the second one on would come on top of that, and there is little left for both. *(Not built, the owner decides)*
- **How maker products get on the site:** we don't import a maker's catalogue. We keep our own short list (`lib/gifts.ts`) with our names, pictures and prices. The owner picks the products. Orders go to the maker automatically after payment.
- **Several models per gift** (the owner, 2026-12-30). A gift, such as T-shirt, has a few models, such as Classic, Soft and Organic. Each model has its own picture, colours, sizes and, if needed, price. We name them by what a buyer notices, never by the maker's brand code. Two to five per gift: they are small pictures in one row that slides sideways.
- **One list for the visitor, the maker per region in the code.** Each model says who makes it in Europe, the UK, the US and Canada, with the maker's product name. A model with no maker in a region isn't shown there. Names and sizes stay the same everywhere. A colour that isn't made in a region is left out there (`without`).
- **Choices per product** (white mug, coloured inside and so on) are in "Each gift has its own choices" above. merchOne and Printful both make a white mug and one with a coloured inside.
- **One page, two steps** (drawn on the design canvas and approved by the owner on 2026-12-30). The big picture always stays in the same place: on top on phones, on the left on the web. Under it are two tabs with the red line, and going between them loses nothing.
  - **1. Gift:** Mug, Glass, T-shirt, Hoodie or Pillow, then only the choices that gift has: type, colour, size. Something is always chosen already, and the picture changes at once.
  - **2. Picture:** who goes on it, all on one or one each, style, place, name.
  - Every choice is a button that can be seen, never a drop-down: people overlook what is hidden in one, most of all on phones (Baymard). One red button stays in one place and changes its words: "Add your photo", "Make my picture", "Save to cart".
  - **Two separate paths** (the owner, 2026-12-30). A portrait is for the wall, a card or a download, so "Make it yours" has only those four, and nothing on that page leads to a mug. Mugs, pillows and clothes are sold on the gift page and nowhere else, and start there with the visitor's own photo. The ways to them are the homepage, the menu and "Add another gift" in the cart.
  - On the gift page, another gift, type, colour, place or name keeps the same picture. Another style or other people makes a new one.
  - The types, colours and sizes are the makers' real ones (see "What each gift is" in section 4).
- **Picking the faces:** after the upload we show everyone we found, people and pets, as rings on the photo and as small round pictures. The visitor taps who goes on it, and "+" adds another photo.
  - This runs in the visitor's browser and costs nothing. Only the finished picture costs an AI picture: one for "all on one", one per face for "one each".
  - Today's finder (`lib/detectSubject.ts`) is too weak: in the test of 2026-12-28 it found 2 of 4 and missed the dog. It needs a better one for faces and for pets, and a way to draw a ring by hand when somebody is missed.
- **Which picture the visitor sees** (researched at other shops, 2026-12-30):
  - **Before the photo:** our own ready-made pictures of the finished product with an example pet, and the photo it was made from in a small white frame beside it. Clothes are shown on a person, so the size of the print is clear.
  - **After the photo:** the visitor's own picture on the product they chose, with their colour and name. The "Edit" button on the picture opens the gift editor: layout, shape, words, colours, effects, a visitor's own touch (a signature, a photo, a little picture) and "Make it for me", where Claude turns a few words into six designs. Portraits keep their own editor (the owner, 2026-12-30).
  - **Without AI:** one AI picture is placed by our own code on real photos of the exact product, so every colour and product shows their own pet at no extra cost.

#### How we write prompts

From the model maker's guide (docs.bfl.ml) and our own test. The same photo and model gave a dull or a great picture depending only on the words.

1. Describe the whole finished picture, in this order: medium, who it is, pose and expression, clothes, place, light, framing.
2. Say what must stay the same about this pet or person: markings, eyes, ears, hair, glasses.
3. Give the subject something to do, with a small joke: a tennis ball as the royal orb, a cat pushing a goblet off the table.
4. Dress in layers and name the materials and colours. Never a costume on an empty background.
5. Pets sit like a person but keep a big head, a furry neck and round paws. Without this, paws turn into human hands.
6. Light the face fully, and leave air above the head so it can be cropped for tiles and mugs.
7. Say what we want, not what we don't want.
8. With Klein, let fal expand the prompt (`enable_prompt_expansion`). The maker says results are noticeably weaker without it.


## 2. What is built, and what is not

| Part | Status |
|---|---|
| Home page: hero, gift shelf, three products, How it works, questions, footer | Live |
| Action figure: pack gallery, a page per pack, upload starts the preview | Live. No real figure has been made through the new pages yet |
| Result page: optional name and age, redrawn for free | Live. Not yet tried on a real figure |
| Buying the digital figure ($2.99), unlock, download, email | Works in Stripe **test mode** |
| Spending limits, alerts, daily owner email, clean-up after 7 days | Live |
| Legal pages | Live, with placeholder company details |
| **Portrait** and **Storybook** pages | Not built: their home page cards lead nowhere yet |
| **Stickers, cards and all printed products** | Not built: shown as examples, can't be ordered |
| My designs | Guests can revisit previews and purchases saved in this browser. Account sync is planned below. |
| **Cart** and **Sign in** | Buttons only |
| **Homepage pricing** | Built above “Got questions?”, with three tabs like the buttons at the top: Portrait, Storybook, and Mugs & more. Portrait is selected first. |
| Photo editor for portraits, and one editor for all gifts | Built. The gift editor is on `feature/gift-page`, which goes live with the makers' API |
| Bot check on free previews | Agreed, not built |

## 3. Tools in use today

| Job | Tool |
|---|---|
| Website | Next.js 16, React 19, TypeScript, Tailwind CSS 4 |
| Hosting, daily job, visitor statistics | Vercel (Hobby plan; Pro is needed before selling) |
| AI pictures | fal.ai, model FLUX.3 Klein image edit, about 1 cent per picture |
| Finding who is in the photo | MediaPipe, runs in the visitor's browser, free |
| Drawing the toy box, name, age and watermark | sharp and opentype.js, on our server, free |
| Database and picture storage | Supabase |
| Daily limits and spending counters | Upstash Redis |
| Payments | Stripe Checkout (test mode) |
| Emails to buyers and to the owner | Resend |
| Icons and fonts | Lucide, Noto emoji; Bungee (titles), Plus Jakarta Sans (text) |
| Code | GitHub; every push to `main` goes live through Vercel |

**Agreed, not connected yet:** Cloudflare Turnstile (bot check).

**Not chosen yet:** the AI that writes the storybooks, the AI upscaling provider for action figure downloads and print files, the PDF tool for books.

### Optional sign-in and My Designs · planned

Visitors can create and buy as guests. Offer Google and email/password sign-in without interrupting creation or checkout.

- [ ] On first registration or a later sign-in, merge the visitor’s eligible guest designs from this browser into My Designs. Keep existing account designs and deduplicate by design ID. Repeated sign-ins and retries must produce the same collection.
- [ ] Preserve paid downloads and the original expiry dates for unpaid previews. Use the server’s purchase records and creation dates. Signing in must never restart the preview period.
- [ ] Verify ownership on the server before linking designs. The browser also remembers opened links, so a saved ID alone cannot establish ownership. On shared devices, keep other accounts’ designs separate and ask the visitor to verify any uncertain claims.
- [ ] Keep guest references until the server confirms the merge. If syncing fails, retain access and allow a retry. On sign-out, clear account-specific data from the device and keep unclaimed guest designs separate.
- [ ] Once sync is available, show guests “Saved on this device. Sign in to access your designs anywhere.” For signed-in customers, show “Saved to your account” after successful sync and personalise the greeting when a name is available.

### Action figure PNG quality · planned

The current download is 896 × 1152 px. Keep the free watermarked preview at that size. The results page says "PNG file, no watermark", without a size (2026-12-27). The larger file is planned at 1792 × 2304 px.

- [ ] After confirmed payment, use a 2× AI upscaler to improve detail and double the width and height of the original artwork. Run it once per order as a level 3 operation through `guardedCall`. Reuse the result for repeat downloads.
- [ ] Render the box lettering, name and age at the final resolution so they stay sharp. Supply the same watermark-free PNG to digital buyers and with every sticker or greeting card purchase.
- [ ] Verify the exported dimensions, likeness, fine detail and lettering against the preview. Once verified, agree the wording with the owner and update the checkout description and terms to match the delivered file.

## 4. Merch products and makers

Agreed on 2026-12-28, after comparing the makers' public prices. This replaces the list of 2026-12-10.

**The rule:** Europe, the UK, the US and Canada get the same products, and the maker behind them can differ per country. An order is made in the buyer's own region. A product that isn't available in a country isn't shown there. **Sizes are the same in every country** (the owner's rule, 2026-12-28): only the maker differs, never the list a visitor sees.

One item delivered (maker's price plus shipping), in US dollars, before tax and payment fees, at €1 = $1.12:

| Product | Europe | UK | US | Canada |
|---|---|---|---|---|
| Greeting card, posted in an envelope | Print.one $3.57 | Print.one $3.57 | Thanks.io $3.04 | Print.one $3.80, sent from Europe |
| Sticker, 3 inch | Printful $6.38 | Printful $6.38 | Printful $6.83 | Printful $7.39 |
| Wall print, smallest size, no frame | Printful $12.09 | Printful $12.21 | Printful $11.42 | Printful $12.09 |
| Wall tile, framed, 20 × 20 cm, sticks on without nails | merchOne $13.15 | merchOne or Prodigi (from £6), shipping to check | merchOne $6.90 or Prodigi, shipping to check | Prodigi, same size, ships worldwide, shipping to check |
| Mug, 11 oz | Printful $11.46 | Printful $11.26 | Printful $12.76 (Teelaunch $9.14) | Printful $14.16 (Gelato $14.79) |
| T-shirt | Printful $16.98 | Printful $16.84 | Printful $17.17 | Printful $20.87 |
| Hoodie | Printful $29.33 | Printful $28.88 | Printful $31.35 | Printful $33.03 |
| Printed storybook, softcover | Gelato, to check | Gelato, to check | Gelato about $14.70 | Gelato about $15.10 |
| Pillow with filling | merchOne $12.23 (30 cm), $18.67 (standard) | Prodigi, from £9 plus shipping | Printful $24.24 (14 inch) | None found |

- **Extra items are cheap to ship:** about 5 to 10 cents per sticker at Printful, and €0.99 per pillow at merchOne.
- **The pillow is a star product.** In the US, Printful also makes one cut in the shape of the pet, about $21 delivered for the 10 inch size.
- **The wall tile leads the portraits.** Mixtiles is reported to make $175 million a year from its stick-on tiles (calcalistech.com). merchOne's tile hangs on magnetic strips that stick to the wall. Several cost little extra to ship: 3 framed tiles about $33 delivered in Europe, 6 about $62. Order a sample before selling it.
- **The framed print is for single pictures (checked 2026-12-28).** Shops that sell portraits lead with a framed picture, and sell stick-on tiles as something separate. Packs are always tiles. A single picture can also be a 20 × 20 cm tile, its square size (2026-12-28).
- **Both stay (the owner's decision, 2026-12-28):** the small 20 × 20 frame that sticks on, and the big frames that hang on a nail. Both have a frame, so the names "Wall tile" and "Framed print" confuse people. No maker was found for stick-on frames bigger than about 20 × 25 cm.
- **Who can make each wall size (makers' public pages, 2026-12-28):**
  - 20 × 20 tile, black or white: merchOne in Europe, the UK and the US, and Prodigi in all of those plus worldwide.
  - 30 × 40: merchOne in Europe, the UK and the US. In Canada Printful (black and oak), or Prodigi, which lists Canada as a place it sends this size from. White is to confirm there.
  - 40 × 60: merchOne in Europe, the UK and the US (24 × 16 in). Canada still to confirm.
  - 60 × 80: merchOne in Europe and the UK. Its largest in the US is 36 × 24 in, so Prodigi makes 60 × 80 there. Prodigi ships worldwide, but doesn't list Canada as a place it sends this size from, so check the cost and time.
  - Hanging: Prodigi's frames come with a hook. At merchOne the hanging set is an extra, about €1. Order it with every big frame.
- **Delivery dates:** `lib/delivery.ts` holds the days for each portrait product and place. merchOne's are its published times. The others are examples until the accounts exist.
- **What each gift is** (`lib/gifts.ts`, from the makers' own pages, 2026-12-30). merchOne first (the owner's choice), Printful where merchOne doesn't make or send it. Maker's cost for the first one, before tax and delivery:
  - **Mugs:** colour inside €6.53, classic €6.06, heart handle €6.56, magic €8.91, enamel €9.49, porcelain €8.91. merchOne makes these for Europe and the UK only. For the US and Canada, Printful makes the first two and the enamel one, and its mug with colour inside comes to Canada in black, blue, red and yellow only.
  - **Glass:** Printful's 16 oz pint glass, printed in white. merchOne makes no glasses. This is the only Printful glass made in both Europe and the US, and it is sent to Canada too. About €15.73 with tax in Romania, plus €6.69 delivery. Washed by hand. Order samples, because glass breaks.
  - **T-shirts:** Classic is Gildan 5000 (€7.85, $8.79) and Soft is Bella+Canvas 3001 (€12.21, $10.37), from merchOne in Europe, the UK and the US and from Printful in Canada. Organic is Stanley/Stella Creator 2.0 (€14.64, Europe and the UK). Washed is Comfort Colors 1717 ($11.39, US).
  - **Hoodies:** Classic is Gildan SF500 in Europe and the UK (€22.84) and Gildan 18500 in the US ($19.87) and in Canada (Printful). Premium is B&C WU33B in Europe and the UK (€27.41) and Lane Seven 14001 in the US ($25.74).
  - **Pillows, Europe, UK and US:** plush 30, 40 and 60 cm (€11.63, €13.68, €18.08) and satin 40 cm (€12.68, with a white border).
  - **Blankets, Europe, UK and US:** fleece (€14.50, €22.47, €33.66) and extra soft with a grey back (€25.53, €37.37, €67.57), in 100 × 70, 150 × 100 and 200 × 150 cm.
  - **Pets:** dog bowl €20.92 and treat jar €16.73 from merchOne in Europe and the UK. The US gets Printful's steel bowl. No jar in the US or Canada, and no bowl in Canada.
  - **Left out:** the travel mug (€19.55) and the Stanley/Stella hoodie (€41.32), which leave nothing at our prices, and the cotton pillow, which has no usable photo. merchOne has no women's or kids' clothes.
- **Product photos (before this goes live):** the empty products in `public/gifts/products` are made from the makers' own web photos, with their example prints taken off. merchOne's terms keep all rights to its pictures and its product pages say to ask for mockups, so **get its OK, or export our own from a free account, before the photos are published or pushed to GitHub, which is public.** Printful's pictures may only be used to sell Printful's products, so the glass is the only one of theirs.
- **More from merchOne** (their public catalogue, read 2026-12-30: 82 products, prices before tax, first parcel €3.99 in Europe and €0.99 for each extra item). The owner wants a picked list of their most wanted products with our pictures on them.
  - **Sold in Europe and the US** (same maker, so everything can share a parcel): standard blanket (from €14.50, $9.90), premium blanket (from €25.53, $16.90), pillow (from €11.63, $19.90), rug (€15.26, $19.90), towel (from €16.41, $24.90), glitter picture frame that you shake (€12.43, $9.90), acrylic print (from €5.73, $16.90), framed canvas (from €11.78, $29.90), metal door plate (from €5.76, $16.04), T-shirts Bella+Canvas 3001 (€12.21, $10.37) and Gildan 5000 (€7.85, $8.79).
  - **Europe and the UK only:** every mug (classic €6.06, coloured inside €6.53, heart handle €6.56, enamel €9.49, magic €8.91), acrylic block (from €12.65), acrylic heart (€13.60), dog bowl (€20.92), treat jar (€16.73), paw rug (€16.35), dog bed (from €14.74), puzzle (from €6.91), tote bag (€12.25). In the US and Canada these need Printful, which has mugs, enamel mugs and a steel pet bowl ($26.50), or they are not shown there.
  - **Bestsellers by their own label**, among these: classic mug, heart mug, enamel mug, premium and standard blanket, pillow, rug, acrylic block, acrylic print, framed canvas, door plate.
  - **First list:** "What each gift is" above. **Next:** rug, acrylic block, glitter frame, towel. Canada is not on their public list of delivery countries, so ask them.
- **Dropped:** keychains and ornaments. **No memorials:** Unboxd is a happy brand (decided 2026-12-28). **Not now:** magnets, puzzles and playing cards.
- **Later, maybe:** the funny licence as a real plastic card, €7.90 in Europe and $12 in the US before shipping. Similar cards sell for about $16 to $20 on Etsy.
- **One list in the code:** `lib/catalogue.ts` holds every product, the places it can be sent to and an on/off switch. The homepage reads from it.
- `lib/pricing.ts` still names Prodigi and Gooten, with example delivery days. Change it once their accounts exist.

**Check first, with free maker accounts and samples:**

- [ ] Printful lists these products as available in all four places. Confirm where each one is printed, and which ones share a parcel.
- [ ] Cards for Canada would come from Europe, which breaks the rule above. Find a Canadian maker, or agree the exception.
- [ ] Pillow in Canada: Art of Where (Montreal) makes covers without filling, $16.50 plus shipping. No automatic ordering found for a site like ours.
- [ ] How the card looks on arrival: 15 cm square, in an envelope with a window for the address. Check the size and look of the US card too.
- [ ] UK pillow shipping, storybook prices in Europe and the UK, larger wall prints, and print quality.

### New funny themes

Action figures peaked in spring 2025 (Google Trends), so they stay as one style and **Portrait leads**. These use the same products as the other themes:

- **Funny licence**, for pets and people. Sold as a download, sticker, greeting card and wall print. It must clearly be a joke: an invented office, "Not an identity document", and never a real licence layout, state name or seal.
- **Wanted poster / mugshot** and **Employee of the Month**.

## 5. Prices and spending limits

- **Prices set** (all in `lib/prices.ts`; here in US dollars): digital figure **$2.99**, sticker **$3.99**, card **$4.99**. The sticker stays at $3.99 because the products are sold as affordable (decided 2026-12-27). A small increase can be considered once there are sales. Portrait gifts: see the next part.
- Free previews: a hidden limit of 10 per visitor per day, $3 of free previews per day for the whole site plus 20% of that day's sales, and a hard stop at $25 per day for all AI spending.
- One free picture per try, shown on every product. Never a new AI picture per product before payment.
- Video is only ever a paid extra after purchase.

### One price everywhere, and one delivery fee

The prices were agreed on 2026-12-28. The delivery fee was agreed on 2026-12-30 and changed most of them. Everything is in `lib/prices.ts`. To be checked again when the maker accounts exist.

**Delivery: one fee for the whole order, free from an amount.** The same rule for every product, tiles, stickers and cards included.

| | US dollar | Euro | Pound | Canadian dollar | Leu |
|---|---|---|---|---|---|
| Delivery, once per order | $4.99 | €4.99 | £3.99 | CA$6.99 | 19.99 lei |
| Free from | $50 | €50 | £40 | CA$70 | 200 lei |

| Product | Price, without delivery |
|---|---|
| Wall tile 20 × 20 | €19 |
| Set of wall tiles | 2 for €37, 3 for €55, 4 for €71, 5 for €86, 6 for €99 |
| Framed print 30 × 40 | €44 |
| Framed print 40 × 60 | €79 |
| Framed print 60 × 80 | €99 |
| Pillow | €29, and €34 for 60 × 60 |
| Mug | €15, and €19 for magic, enamel and porcelain |
| T-shirt | €22, and €29 for soft, organic and washed |
| Hoodie | €44, and €59 for premium |
| Glass, for now | €29 |
| Blanket, fleece, for now | €34, €55, €75 (100 × 70, 150 × 100, 200 × 150 cm) |
| Blanket, extra soft, for now | €59, €79, €125 |
| Pet bowl, for now | €44 |
| Treat jar, for now | €34 |

- **The direction: "Gifts made affordable"** (the owner, 2026-12-30). It is what we want to advertise with, so our prices have to hold up next to other shops.
- **Why one fee.** Delivery was hidden in every price, so somebody who bought four gifts paid for it four times, while sending a second gift costs us about €1 instead of €4. One gift costs the same as before (a mug €15 + €4.99). Three mugs and a T-shirt went from €87 to €67.
- **Why €50.** One small gift doesn't reach it, one more gift usually does, and three tiles do. From €40, a single hoodie would already be free. We have no orders yet: once there are some, set it a little above what people usually spend.
- **A gift that costs the free amount or more has delivery in its price.** So a new price under €50 has none in it, and one above it has.
- **What is left** (Europe, after VAT, maker and delivery, before card fees, AI and ads): about €6 on one mug, €10 on a T-shirt, €22 on three mugs and a T-shirt, €16 on three tiles, €26 on six. The lowest in Romania are one enamel mug (about €3) and one tile (about €4). No gift, pair of gifts or tile set loses money in any currency, with merchOne's fees for Europe. **Not checked: what delivery costs in the UK, the US and Canada.**
- **Where a buyer sees it:** above the gift lists, under the homepage prices, beside the price on every product page, and in the cart from the first item ("Add €35 more for free delivery"). In the UK, an advert for one gift must show the price with delivery (CMA209, 5.14 to 5.18).
- **The same price in every country.** The country decides what can be bought, when it arrives and the currency, never a different price. Each item is made in the buyer's own region.
- Each other currency has its own round amounts, at about the same level (see "Currencies"). **Romania is lower on purpose** (2026-12-28): local shops sell a framed 30 × 40 pet portrait for 99 to 169 lei. Ours is 149, plus delivery. Check again when the maker accounts exist, with a Romanian print shop too.
- **Check before selling:** what merchOne and Prodigi charge to deliver wall products in the UK, the US and Canada, tax with the accountant, and the price of the printed storybook.

### Protection before going live

Asked for on 2026-12-28, from the owner's own research, compared with what is built. To finish before the live launch. The aim: invisible to real visitors, and capped in money even if a bot gets through.

| Protection | Status |
|---|---|
| Previews only through our server, with our own prompts (no free text to the AI) | Built |
| Daily money limit for free previews, taken before each call, and a hard daily stop for everything | Built |
| Limit per visitor (IP address, 10 a day), hidden | Built |
| Watermark on unpaid previews, full files private until payment | Built |
| Reopening a design never makes a new picture | Built |
| Owner alerts at 80% and 100% of the limits | Built |
| **Cloudflare Turnstile**, checked on our server before every preview (the box on the page alone protects nothing) | To build first |
| **Same photo and same look again:** show the existing picture, don't pay twice | To build |
| **One preview at a time** per visitor | To build |
| **More than the IP address:** a signed visitor cookie too, and IPv6 counted per network, because one person can have many addresses | To build |
| **Firewall rate limit** in front of the site, so floods never reach our server | To build, check what Vercel includes |
| **Extra free tries** after confirming an email, and for buyers | To decide |
| Load test and a security review | Before launch |

- Keep previews free without an account.
- Device fingerprinting (Fingerprint.com) only if abuse shows up: it costs money and needs consent in Europe.
- **AI models:** stay on fal.ai, with one connection for many models. A cheap preview, then a larger file after payment. Prices read on 2026-12-28 at 1K: FLUX.3 Klein edit $0.009 (used today), FLUX 3.1 fast edit $0.015, FLUX 3.1 edit $0.03, Nano Banana 2 edit $0.08. Choose by a test on real photos, not by price alone.
- **At 10,000 visitors a day**, with half of them making one preview: about $1,350 a month with Klein and $4,500 with FLUX 3.1. The daily limits in `lib/guard/config.ts` must be raised step by step with sales.

### How buyers see prices

1. **Homepage.** Show the lowest price of each product in the visitor's country, with a small “From” where another type or size costs more (the owner, 2026-12-30; before that there was no “From”). Keep $00 until a price is confirmed.
2. **Product selection.** When buyers choose what to put their design on, show “From” for products with price options, such as Apparel and Wall print. Show a single price for fixed-price products.
3. **Configuration.** Keep “From” until the buyer has made every choice that affects the price. For wall prints, that includes choosing 1, 2, 4 or 6 portraits and a print size. Review competitor flows and supplier options before designing this step.
4. **Final product price.** Show the exact price for the chosen configuration before adding it to the cart. Recalculate it whenever a selection changes.

### How buyers see shipping

Chosen on 2026-12-27 and built with the cart. The fee is in `lib/prices.ts` (see "One price everywhere, and one delivery fee"). **Some delivery days are examples:** those of stickers and cards are in `lib/pricing.ts`, the others in `lib/delivery.ts`. While `SHIPPING_IS_EXAMPLE` is true, printed products can only be ordered in Stripe's test mode.

1. **Results page, printed products only.** "€4.99 delivery to [flag] **Germany** ▾" with the dates, and "Free delivery from €50" below it. When the gift itself costs that much: "Free delivery to Germany", "On every order from €50". The country is the button. Guess it from the visitor's connection and remember their choice. If there is no guess, ask them to choose. Digital has no shipping line.
2. **Country list.** Searchable, with a flag and the full name, and only countries we deliver to. Flags are small images, because Chrome on Windows doesn't show flag emojis.
3. **Cart.** The fee or "Free", what is still missing for free delivery, the dates and the full total, before payment. Use "Shipping" for the price and "Delivery" for the date.
4. **Checkout.** Accept only an address in the country chosen in the cart, so a VPN or a wrong guess can't change what is paid. Stripe's hosted page can't change shipping once the address is typed.

**Choosing the country**, agreed on 2026-12-28:

- **No message on arrival, and no surprise at checkout.** Guess the country silently and show it where buyers choose a product. Previews and downloads work the same everywhere.
- The results page shows only the products we deliver to that country. Changing the country there updates products, currency and delivery dates. *(To build)*
- If the country is changed in the cart and an item isn't available there, say so on that item at once, before payment. *(To build; agree the wording with the owner)*
- Ask only when there is no guess, on the same shipping line. *(Built)*
- With the four currencies, the country sets the currency on the homepage too. Then add a small flag button in the footer and the phone menu, after showing the owner.
- The homepage pricing has the same "Shipping to" line, and lists only what we can send to that country. *(Built)*
- Why: in Baymard's tests, people took country pop-ups for ads and closed them unread (baymard.com/blog/ecommerce-homepage-ux).

**Decided on 2026-12-30:** a buyer pays our own fee, never a maker's quote. The makers' APIs return what delivery costs us before an order is placed (Prodigi quotes, Gooten `shippriceestimate` and `shippingprices`). Use those to check that the fee covers it.

### Currencies

Agreed on 2026-12-27, built on 2026-12-28. The amounts are in `lib/prices.ts`.

- **Five currencies: US dollar, euro, pound, Canadian dollar and Romanian leu** (the pound was added on 2026-12-28). Each has its own price that we set, not a converted one. Buyers in other countries see US dollars. For downloads there, Stripe can convert at checkout (Adaptive Pricing, 2 to 4% paid by the buyer). Orders that are delivered are always paid in the currency of the chosen country.
- **The country sets the currency** everywhere: site, cart, shipping and Stripe. Digital has no shipping line, so it uses the detected country or the one chosen earlier. A small currency choice in the footer is still to build.
- Stripe supports this with a price per currency (`currency_options`). Products, shipping rates and discounts all need the same currencies.
- Prices shown to EU buyers include VAT, so the euro and leu prices must leave room for it.
- The sales total that raises the free preview budget is counted in US dollars (`recordSale`). Convert the other currencies before counting them.

**Check first:**

- [ ] In the live Stripe account: which of the five it can pay out to a Romanian company without converting, and the fee for the others. An older list shows leu, euro and US dollar, but not Canadian dollar or pound.

### More than one: packs and several figures

Asked for on 2026-12-27 and built with the cart, for stickers and cards. Buyers can order several of the same design and mix several designs, for example five dogs with two stickers each. The layout is agreed. The discounts are a first version, to be checked against real quotes.

- **No separate pack product.** A quantity control (− 1 +) sits beside "Add to cart", and the price follows it. Digital has no quantity.
- **Discount per product type, any mix of designs:** 3 or more stickers $2.99 each, 3 or more cards $3.99 each. Portraits: a discount from the second set, amount to be decided once the printing cost is known.
- **Results page:** one line under the product, "3 or more: $2.99 each, mix any figures". It takes the place of the payment line, which moves to the cart for printed products.
- **One cart, one section per product, always in the site's order:** Portraits, Storybooks, Stickers, Greeting cards. An empty section stays, as one short row with "+ Add".
- Each section has its own discount line ("Add 1 more: $1 off each", then "You save $3.00") and its own button: "Add another sticker" opens the visitor's own designs, with "New figure" as the last choice.
- **Portraits for several pets:** each pet's set is its own line in the cart. Offer the same theme again with another photo. Several pets together in one portrait is a separate question for the Portrait design.
- Each design in a paid order includes its own digital download, once, whatever the quantity.

**Several parcels in one order:**

- Products from different makers, and large wall prints even from the same maker, arrive separately. The buyer still sees one shipping amount and pays once.
- With more than one parcel, list what comes in each and when, under the one shipping price: "2 parcels, each sent as soon as it's ready", then "Portraits · January 8–13" and "Stickers and cards · January 6–9". Don't show the price per parcel in the cart, it reads like paying twice. Never name the makers.
- Build that list from the makers' quotes, because it depends on the country: stickers and cards come from different makers.
- The order email repeats the list, with a tracking link per parcel. Add a FAQ answer on why an order can come in several parcels.
- Ask each maker for a quote and add them up. Only after payment, send one order to each maker (from `confirmOrder` in `lib/orders.ts`). Until the accounts exist, the owner gets an email with what to print. If one fails, alert the owner and keep the other going.
- Prodigi charges the highest first-item rate once and a smaller additional rate for every other item, so more small items cost little extra to ship.
- Fewer makers means fewer parcels. Printful for most products keeps the others to cards, storybooks and pillows.

## 6. Next steps, in order

1. Design review and improvements, plus the pricing section on the home page (the Astra prompt, `docs/astra-prompt.md`).
2. One real figure from start to finish (about 1 cent), with the name change and the check that fal.ai deletes its copies after an hour.
3. Bot check on free previews.
4. Portrait: gallery, theme pages, preview, digital download.
5. Storybook: agree the stories, then the same.
6. Merch: open the makers' accounts, get quotes, set prices; then the photo editor, cart, addresses and orders.
7. Optional sign-in and the guest design transfer described in section 3.
8. Going live: company, live Stripe, Vercel Pro, domain, verified email sender, real company details, test data cleared.

**Only the owner can do:** the company, the domain, every account and key, prices, the final product pictures, and setting `DAILY_GENERATION_LIMIT` to 10 on Vercel if it is defined there.

## 7. After launch: finding customers

Ideas from the owner, 2026-12-30. Nothing here is decided, and no sales number is known until we measure it.

1. **Short videos** that show an ordinary photo turning into the finished gift. The change itself is what sells.
2. **Test a few adverts** with a small daily amount, and spend more only on the ones that earn more than they cost. Each advert leads to the page of the product it shows.
3. **Smaller pet accounts first:** a free gift made from their own pet, a fee and a share of each sale. Ask for their real story views, the countries of their followers and the clicks of earlier paid posts. Large accounts only once we know that visitors buy.
4. **Pages for search:** one for each product, style and occasion (birthday, Christmas, Mother's Day, new puppy), each with real examples.
5. Before spending: real example pictures, finished products photographed in rooms, and a tested checkout. Count visits, previews, carts and orders from the first day.

**On the homepage, to consider:** a starting price near the headline, and more real pictures of finished products.

## 8. Later, once the first products sell

- **More gifts:** blanket, tote bag, tumbler, gifts for couples and families, seasonal collections. Add the ones people ask for, a few at a time.
- **Home and living:** ready-made wall art and sets that match, from our own pictures. A bigger market with more competition, so only after the personalised gifts work.
- **No memorial gifts** (see section 4).

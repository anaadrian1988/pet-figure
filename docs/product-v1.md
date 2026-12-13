# Unboxd v1 — product design (draft for discussion)

Nothing here is built yet. We agree this first, then code it.

## 0. Current structure (decided 2026-12-13, replaces the Pets / Humans split below)

The site is organised by **product**, not by who is in the photo. The photo check finds out whether it is a dog, cat, bird, person and so on, and the design adapts to that (`lib/subject.ts`).

| Product | Themes | Can become |
|---|---|---|
| **Portrait** | Seven, see below | Digital, **printed portrait for the wall (several sizes)**, mug, T-shirt, hoodie, pillow, card |
| **Storybook** | To be agreed | Digital book, printed book |
| **Action figure** | The accessory packs | Digital, sticker, card |

- **Portraits of people** are either one person alone or the full picture with the whole family, with their faces drawn in the style they choose. Splash Day (the bath scenes) is never offered for people.
- **Order of steps:** product, photo, theme, preview, then what to buy it on. The photo comes before the theme so only fitting themes are shown.
- **The printed portrait** is a main product: it is the framed picture on the home shelf, and posters and canvas were listed under Portrait on 2026-12-10. It was left out of the 2026-12-13 list by mistake.
- The product list lives in `lib/shop.ts` and drives the home page, the menu and the footer.

### Portrait themes (agreed 2026-12-13)

Seven themes with six looks each. Every visitor sees six: the five shared ones plus the one for pets or for people. A Holiday theme can join as an extra in season.

| Theme | Who | Looks |
|---|---|---|
| **Royal Court** | Everyone | King, Queen, Prince, Princess, Lord, Lady |
| **Hero Squad** | Everyone | Storm, Fire, Ice, Forest, Galaxy, Caped hero |
| **Toon Town** | Everyone | 3D film, comic ink, storybook watercolour, 1930s black and white, anime, paper cut-out |
| **The Gallery** | Everyone | Oil, watercolour, pencil, pop art, stained glass, mosaic |
| **Cover Star** | Everyone | Cereal box, comic cover, film poster, magazine, arcade game, travel poster |
| **Splash Day** | Pets only | Bubble bath, spa day, shower singer, toothbrush time, blow-dry, rubber duck race |
| **Big Heads** | People only | Chef, gardener, footballer, gamer, angler, the boss |

**Flow:** photo, then the themes that fit who is in it, then one look, one free preview, and last what to put it on. With several people in the photo, the visitor chooses "just one person" or "the whole family". The family picture needs a test image before we promise it, because faces can lose their likeness in a group.

**Names:** Mixtiles uses "Bath time" and "Your Majesty", so we don't.

Everything below is the earlier draft. It is kept for the theme ideas, the evertiles study and the group-photo plan.

## 1. What evertiles does (studied 2026-12-06)

**Two top categories:** Pet portraits and Family portraits. They appear in the header menu, the footer, and as two "aisles" on the create page.
Pages like Dogs, Cats, Dog bathroom art and Cat bathroom art are **search landing pages**. They reuse the same styles with copy written for that search, so they are not extra products.

**Four kinds of style:**

| Kind | What you get | Example |
|---|---|---|
| Fun set | **6 different scenes** in one matching style, all from one photo | Bathroom Tales: bubble bath, morning news, brush time, shower concert, curtain patrol, blowout |
| Fine art | **1 statement portrait** | Royal Majesty, Pencil Sketch, Classic Brushwork |
| Family set | They **find the faces** in one group photo, you **tick up to 6 people**, and **each person gets their own portrait** in the same style | 3D Animated, Royal Family, Caricature |
| Special | Two photos (you + your pet in one portrait), or no photo at all (a child's name, one tile per letter) | Timeless Bond, Name Letter Tiles |

**Flow:**
1. Pick a style.
2. Upload one photo. The hint says "Face & body visible".
3. A free preview arrives within a few minutes. No sign-up is needed.
4. Pick your favourites.
5. Choose the format and frame.
6. Cart, then checkout.

**Account:** works without one. Sign-in is optional, with Google or email and password, and gives "My Portraits" and "My Orders".

**Prices:**
- Wall tiles: 1 for $26, 3 for $70, 6 for $125, so bundles save up to 20%.
- Each tile includes the digital download.
- Posters: $98 or $138.
- Free US shipping and a 30-day guarantee.

**One difference from us:** at evertiles, the style decides the product (fun sets become tiles, fine art becomes posters).

## 2. Our version

### Top of the site: two doors
**🐾 Pets** and **👫 Humans** (renamed 2026-12-06: not every theme is a portrait, e.g. Action figure; "Humans" keeps our playful tone and says pets are welcome). They appear on the home page, in the header and in the footer. Each door opens its list of themes.

### Theme kinds (the same idea as evertiles)
- **Scene set:** 6 scenes from one photo (fun pet themes).
- **Statement:** 1 portrait (Action figure, royal).
- **Family set:** both ways are offered (decided 2026-12-06). After the upload, the user picks one:
  - **"A portrait each":** we find the faces, the user ticks up to 6 people and pets, and each one gets their own portrait in the theme. Costs one image per person.
  - **"All together":** built **from the standalone portraits** (user's idea, 2026-12-06). First each person is made on their own, then they are placed together roughly where they stood in the original photo. Each face is already done well on its own, so likeness holds.
    - Option 1, **fal composes** (recommended): the standalone portraits go in as references (the model takes up to 10), with the original photo for the layout, and fal makes one matching group scene. Costs 1 extra image (~$0.009).
    - Option 2, **we arrange them ourselves**: cut out each portrait and place it at the original position with sharp. It's free to place, but the background removal is paid, and it can look pasted on.
    - Needs a test sample before launch.

### Pet themes (proposal: our own names, bathroom kept)
| Theme | Kind | Note |
|---|---|---|
| Action figure | Statement | Live today |
| Bath time | Scene set | Bathroom scenes, our own name (chosen 2026-12-06) |
| Holiday cheer | Scene set | Christmas |
| Superstar | Scene set | The fashion-icon idea (bold colours, sunglasses, street style), our name |
| 3D cartoon | Scene set | The pet as an animated-film character |
| Your Majesty | Statement | Royal |
| Cereal box / Comic cover / Arcade hero | Scene set | Our retro-toy twist; pick 1–2 for launch |

### Humans themes (launch: four, revised 2026-12-06)
Like evertiles, **no theme sits on both sides** except royal (their Royal Majesty / Royal Family). Pets themes are *situations for the pet*; Humans themes are *a drawing style for everyone in the photo*, pets included. 3D cartoon, Holiday cheer and Action figures were dropped from Humans because they live on the Pets side.

Each theme offers both "A portrait each" and "All together".

| Theme | A portrait each | All together |
|---|---|---|
| **Royal court** | Each person in velvet and crowns, oil-painting style | The whole court around a throne |
| **Picture book** | A clean flat illustration of each person | The family drawn together, like a page from a children's book |
| **Comic heroes** | Each person as a superhero | One comic-book cover with the whole team |
| **Bobbleheads** | Big head, small body, for each person (our take on caricature) | The whole crew side by side |

### Products (v1, merchOne)
Mugs, T-shirts / sweatshirts / hoodies, pillows, Digital AI Storybook, high-res digital download, and credit packs.
Unlike evertiles, **any kept design can go on any product**. The products are chosen in the cart, after the designs.

## 3. Flow, screen by screen

| # | Screen | User does | Costs us |
|---|---|---|---|
| 1 | Home | Picks Pet or Family, then a theme | $0 |
| 2 | Theme page | Sees example results, then uploads a photo | $0 |
| 3 | Check | "Is there a dog/cat/person in this photo?" | a small paid check through the guard (price to be found) |
| 3b | Family only | Chooses "A portrait each" (then ticks up to 6 faces) or "All together" | face finding (price to be found) |
| 4 | Making | Waits ~1 min | ~$0.009 × number of images (6 ≈ $0.054) |
| 5 | Results | Keeps one or several designs; they go to the cart | $0 |
| 6 | Cart | For each design: digital, mug, tee, pillow, storybook, plus colour and size | $0 (mockups made with sharp) |
| 7 | Checkout | Pays (Stripe); high-res file and print order after payment | upscale/print after payment only |

## 4. Decisions needed

1. ~~Name for the bathroom theme.~~ **Bath time.**
2. ~~Which pet themes at launch.~~ **Action figure, Bath time, Holiday cheer, Your Majesty, 3D cartoon, Superstar** (decided 2026-12-06).
3. ~~Family: one per person or one group picture?~~ **Both.** "All together" is built from the standalone portraits (see section 2). Still to do: one test sample.
4. **Dog and cat landing pages:** now, or later for search traffic?
6. ~~Humans themes at launch.~~ **Royal court, Picture book, Comic heroes, Bobbleheads** (revised 2026-12-06: no repeats of Pets themes).
5. **Prices:** digital per design and the 6-pack, plus each physical product.

## 5. Page design (draft): evertiles' structure, our playful toy-shop look

### What evertiles' pages look like
- **Theme card:** a tall card showing a **real result** hung on a wall (the 4–6 tiles in a room), with arrows to flip through examples. A small photo of the **original upload** sits in the corner, so you see before and after. Below it are the name and a "Create" button.
- **Rows:** each collection ("Fun Collections", "Fine Art Canvas") has a banner with a mascot pet, then a **horizontal row** of cards that scrolls sideways, with the next card peeking in.
- **Home:** headline, a collage of framed results, trust line (free preview · free shipping · guarantee), styles, 3 steps, products, reviews, FAQ, and a footer that lists the categories.
- **Theme page:** a big example on the left; on the right, "Upload your pet's photo" with the hint "Face & body visible", plus "Free preview · No sign-up".

### Our version, section by section (home)
1. **Header:** logo · Pets · Humans · How it works · cart · Sign in.
2. **Hero:** headline + one button + trust line. **The shelf stays** as the playful hero.
3. **Two big doors:** 🐾 Pets / 👫 Humans, as big toy-box cards, under "Who's in the photo?".
4. **Theme aisles:** one row per category.
   - **Aisle sign:** the row's title hangs on strings like the shelf labels.
   - **Sideways scroll:** a row of bigger cards (~240 px) that snap into place, with the next one peeking in. There are arrows on desktop, so more themes fit without making the page longer.
   - **Card = a toy box:** a thick black outline, the toy shadow and a tilted price tag with the name.
   - **Inside the card:** real results you can flip through (instead of the emoji), plus a small **polaroid of the original photo** in the corner. The polaroid waits for the real images: next to emoji it says nothing (removed from the mock 2026-12-06).
5. **How it works:** 1 Pick a theme → 2 Add your photo → 3 Keep your favourites → 4 Digital or printed (already updated).
6. **Put it on anything:** mug, tee, pillow, storybook, using real product photos once the merchOne API is connected.
7. **Reviews:** only real ones, after launch. We never invent reviews.
8. **FAQ.**
9. **Footer:** Pets · Humans · Help · Legal (like evertiles).

### Real example images (later, with your OK for downloads and spend)
- **Source photos:** free-licence photos (e.g. Pexels) of a dog, a cat, a family with a pet, a family, and a couple. They're only for making the examples.
- **Theme examples:** each theme is made once from those photos through fal and the guard. 12 themes × up to 6 scenes is about 72 images, roughly $0.65, run in small batches with a sample first.
- **Product photos** (mug, tee, pillow): wait for the merchOne API and use their mockups or real samples. Mockups made by fal could show a product that differs from what ships.

### Photo cleanup option ("Studio portrait")
Evertiles has **no plain background-removal option**. Their closest are realistic styles:
- **Cozy Close-Ups** and **The Peek:** black-and-white close-ups.
- **Classic Brushwork:** a painterly portrait with the name.
- **Pencil Sketch:** the pet on a clean cream background with the name in script. That's the cat "Maverick" on their home page.

We could add a **Studio portrait** theme for pets and families: fal keeps the photo realistic, replaces the background with a clean studio backdrop, sharpens it and adds the name. It still goes through fal, as decided.

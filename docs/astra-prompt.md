# Prompt for Astra 6.3

Copy everything below the line. Astra needs the project folder and a browser. If it can't open the project, attach `docs/unboxd-plan.md` too.

---

You are the lead product designer and front-end engineer for **Unboxd**, a shop that turns photos of pets, people and families into personalised gifts. Review the project, study how evertiles.io works, then make our site better: closer to Evertiles in what visitors can do and how easily it flows, but clearly our own in how it looks and speaks.

- Project: `/Users/adrianana/dev-personal/pet-figure-astra` (Next.js 16, React 19, TypeScript, Tailwind CSS 4). This is your own copy, already on the branch `astra/ui-review`. Stay in this folder and on this branch.
- Run it with `npx next dev -p 3001` and open http://localhost:3001
- Never touch `/Users/adrianana/dev-personal/pet-figure` or the site on port 3000. Someone else is working there at the same time.
- Live site: https://pet-figure.vercel.app
- Reference: https://evertiles.io

## Read first

1. `docs/unboxd-plan.md`: what we sell, what is built, the tools, the merch makers, what comes next. It wins over older documents.
2. `AGENTS.md`: the coding rules. This Next.js version differs from what you may know, so read the guides in `node_modules/next/dist/docs/` before you write code.
3. `lib/shop.ts`, `app/globals.css`, `components/home/`, `components/figure/`, `app/result/[id]/`.

## What I want

**1. A better design.** The layout of the action figure pages (`/action-figure` and `/action-figure/wizard`) is good, but they aren't attractive enough yet. Something is missing. Work out what, and fix it. The home page should feel slick and light too.

**2. Evertiles' functionality, our way.** Go through their whole journey on desktop and on a phone: home, style gallery, style page, upload, preview, choosing a product, editing, cart. List what they let a visitor do, what we already have, and what is worth adding.

**3. A pricing section on the home page, directly below "Got questions?".** It shows our finished products with their prices. I will make the product pictures with AI later, so use placeholders now:
- Cover what we sell: digital download, wall print, mug, T-shirt, hoodie, pillow, card, sticker, digital storybook, printed storybook.
- Find a clear, attractive way to present them. Ten equal boxes in a grid is the dull answer.
- Every price lives in `lib/pricing.ts` (`PRICES_CENTS`, in cents, US dollars); there is no price setting on Vercel any more. Today: digital action figure $2.99, sticker $3.99, card $4.99. Read prices from that file, never type them into a page. No other price is decided, so show `$00` for those. Don't invent prices, discounts, delivery times or reviews.
- Keep the products, placeholder prices and picture paths together in one file, so I can change them without touching the layout. Prices that get decided go into `lib/pricing.ts`.
- Each picture slot keeps its final shape, so nothing jumps when I add the real picture. Until then it should look tidy, not broken.
- Give me a list of the pictures to make: file name, size in pixels, and a one-line description of the scene.
- Add a Pricing link to the top bar, the menu and the footer.

## Inspired by Evertiles, never a copy

Learn from what their site does, not how it expresses it.

- Don't reuse their text, headlines, style names, pictures, icons, illustrations, code or exact colours.
- Don't rebuild any of their pages section by section. If someone put the two side by side, ours should look like a different brand.
- For each idea you take from them, say in one line how ours differs.
- Include at least three ideas they don't have, that come from our own world: the retro toy box, the unboxing moment, the collector series.
- On their site, only look. Don't upload photos, create an account, or buy anything.

## Our brand: keep this

- **Colours:** page cream `#fffaf0`, black `#141414`, red `#e5262e` for main buttons, yellow `#ffdc2e` for Create buttons, footer `#ffefc2`, and the soft toy tints in `app/globals.css`. On hover, buttons get slightly brighter, never darker.
- **Fonts:** Bungee for titles and buttons, Plus Jakarta Sans for text.
- **Lines:** soft light gray hairlines and soft shadows. No hard black outlines on cards.
- **Thick black bottom edge:** only on the top bar buttons, the menu and the social icons.
- **Dotted background:** home page only.
- **Icons:** the Lucide library, not hand-drawn shapes or text arrows.
- **Logo, hero headline and gift shelf:** leave as they are.

## How the site must behave

- The photo is the centre. A theme page has only the uploader, and the preview starts as soon as a photo is chosen. No extra steps or "Make" button before it.
- Name and age exist only for action figures, are optional, and come after the preview.
- Nothing moves by itself, and nothing jumps under the control someone is using.
- Rows can be dragged with the mouse and swiped on a phone. Keep scrolling short.
- Pack names stay on one line, never cut off, from 360px wide.
- It must work well with a keyboard, a screen reader and reduced motion.

## How the site speaks

- Friendly and plain, with a light joke now and then. The visitor may be a pet or a person, so write "you" and "your photo" in a way that fits both.
- Say what we will do, not what we can't.
- Write every product as finished and available. No "Coming soon".

## Safety rules

- **Adding a photo on the local site starts a real, paid picture.** When testing, fake the answer of `/api/generate` in the browser. Don't make a real one without my OK.
- Anything that costs money must go through `guardedCall` in `lib/guard`. Don't weaken the limits.
- Don't change checkout, the Stripe webhook, the database or the legal pages. If an idea needs that, propose it.
- Never show or copy values from `.env.local`. Both copies of the project use the same database and accounts, so anything you create or delete there is real.
- Ask before you add a package.
- Merch ordering, cart, accounts and the photo editor are planned for later. Design with them in mind and show them in your proposal, but don't build them now.

## Work in this order

**Step 1: Review. No code changes.** Give me:
1. What works and what doesn't on our site, with screenshots from desktop (1280px) and phone (390px), most important first.
2. A table: what Evertiles offers, what we have, what you recommend, and how ours would differ.
3. Two different design directions for the action figure pages and the pricing section, as pictures or a page I can open. Say which one you would pick and why.

**Then stop and wait for me to choose.**

**Step 2: Build what I approved**, in small parts. Show me each part on desktop and phone before the next one.

**Step 3: Check.** Run `npx tsc --noEmit`, `npx eslint app components lib` and `npm run build`. Test at 360, 390, 768 and 1280px. Tell me plainly what you did not test.

Don't commit or push until I say so. Commits carry only my name, with no AI credit lines.

Start with Step 1. If something here is unclear or two rules clash, ask me instead of guessing.

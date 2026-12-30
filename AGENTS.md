<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Start here: what changed since your last turn

Two AI assistants work on this project in turns. Before anything else, read `docs/handoff.md` and run `git log --oneline -10`, then tell the owner in one or two lines what changed since your last turn. Don't undo what the notes say to keep. When you finish, add a short entry at the top of `docs/handoff.md`.

## Professional development: the standard for all work

The owner wants this project built the way a professional team would. Two rules apply to every change from now on, for every assistant, without being asked:

1. **Separate commits:** one issue, one commit, so any change can be found, undone or restored on its own. See "Commits" below.
2. **One styling approach:** Tailwind first, small CSS files where they help. See "Styling" below.

## Commits: one issue, one commit

This applies to every assistant and to all work, without the owner having to ask.

- Each fix or feature gets its own commit. The owner often asks for several things at once: split them into a list first, then work on, check and commit them one by one.
- When a piece is finished and checked, tell the owner where to see it and ask for their OK. Commit it before starting the next one, so work never piles up uncommitted. If the owner moves on without answering, remind them and keep the pieces separate.
- If two issues touch the same file, commit only the lines that belong to each. Something found along the way is its own issue and its own commit.
- The type check and lint must pass at every commit, not only the last one. Run the production build before pushing.
- The message says what changed for the visitor, in one plain sentence. Commits carry only the owner's name, with no AI credit lines.
- Push only after the owner's OK: `main` deploys straight to the live site.

## Money safety: every paid API call goes through the guard

Any call that costs money (fal or any other image/video/3D/LLM/voice/upscaling API) must go through `guardedCall` from `@/lib/guard`. Provider SDKs live only in `lib/guard/providers/` (ESLint blocks importing them anywhere else). The guard applies the visitor's free tries, the sales-based free budget, the hard daily ceiling, owner alerts and the spend table in the daily email.

Every style and product declares its preview level (`lib/styles/types.ts`): 0 template and 2 mockup cost nothing (sharp only); 1 is one personal watermarked image per free try, reused on every product; 3 runs only after a confirmed payment, once per order. Video is always level 3, never a free preview.

## Site copy: write every product as finished

The site is live but not advertised, and the owner only shows it once everything works. So every text a visitor reads, buttons included, describes the finished product.

- **No hedging:** no "coming soon", "not yet", "aren't available yet", "preview only" or "sample", and no button renamed because a step isn't built. Keep the finished label and `$00` until the owner supplies prices.
- **Say what we do for the visitor**, never excuses or refusals. If a line adds nothing, leave it out.
- **Address the visitor as "you"**, in words that suit a person as well as a pet. Few jokes.
- **Safety stays in the code:** an unfinished product still can't be paid for. What isn't built goes in `docs/handoff.md` and to the owner, not on the site.
- **Don't replace wording the owner has approved.** Propose it first.

## Gifts: offer only what the maker can print

The owner's rule (2026-12-30): an option is shown, drawn or proposed only after it is confirmed with the maker.

- **Look it up first:** the print guide on merchOne's product page, or "File guidelines" on Printful's. Check the size, the sides that can be printed, fades and see-through parts, and the countries.
- **The numbers live in `lib/giftPrints.ts`**, with where they come from. The picture and the name stay inside the maker's print area, on the first page as well as in the editor.
- **No guide found?** Leave the option out and tell the owner. Never guess a size.

## Styling: Tailwind first, small CSS files where they help

- **Tailwind classes in the component** for ordinary styling: layout, spacing, text, colours, borders, hover, screen sizes. This is the default for anything new.
- **A CSS file beside the component** for what reads badly as classes: drawings (the collector box, card and sticker mockups), animations, `::before`/`::after`, the menu's open and closed states, browser fixes, and layouts that change at several odd widths.
- **One owner per element.** Don't set the same thing (say, the margin) both in a CSS file and with a Tailwind class.
- **Every CSS file is wrapped in `@layer components { … }`**, so a Tailwind class always wins over it. Never use `!important` to win.
- **Colours are named once**, in `@theme` at the top of `app/globals.css`. Use `bg-toy-red` in a component and `var(--color-toy-red)` in a CSS file. A colour used in three or more places gets a name there; a one-off can stay as `bg-[#fff3d3]`.
- **`app/globals.css` holds only what the whole site shares.** A small shared effect is an `@utility` there, like `btn-tint`. A repeated block of markup becomes a component, not a class and not `@apply`.
- **Don't convert working CSS just for the sake of it.** `NewDesignPicker.css` and `SiteHeader.css` stay as they are. Move a part to Tailwind when you are changing it anyway, in its own commit, with nothing visibly different.
- Delete a style together with the last thing that uses it.

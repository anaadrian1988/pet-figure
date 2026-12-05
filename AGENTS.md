<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Money safety: every paid API call goes through the guard

Any call that costs money (fal or any other image/video/3D/LLM/voice/upscaling API) must go through `guardedCall` from `@/lib/guard`. Provider SDKs live only in `lib/guard/providers/` (ESLint blocks importing them anywhere else). The guard applies the visitor's free tries, the sales-based free budget, the hard daily ceiling, owner alerts and the spend table in the daily email.

Every style and product declares its preview level (`lib/styles/types.ts`): 0 template and 2 mockup cost nothing (sharp only); 1 is one personal watermarked image per free try, reused on every product; 3 runs only after a confirmed payment, once per order. Video is always level 3, never a free preview.

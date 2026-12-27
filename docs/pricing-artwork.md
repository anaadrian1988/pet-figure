# Gift pricing artwork

The three pricing tabs reuse the homepage artwork in `public/home/`. Each file is a 1000 × 1000 px WebP. Keep the main subject centred so it fits the wide phone crop and the taller desktop panel.

| File | Scene |
| --- | --- |
| `product-portrait.webp` | A framed royal portrait of a child with their dog, with the same portrait on a small keepsake beside it, on pale lavender. |
| `product-storybook.webp` | A personalised adventure book standing upright on a mint background, with a second copy open to an illustrated spread. |
| `product-action-figure.webp` | Biscuit the dog in a retro collector pack on pale blue, with the whole box visible and its name readable. |

These are shared assets. Check the gift cards, menu and gift picker before replacing them. The Biscuit cutout relies on the existing box outline. For pricing-only artwork, use separate files and change the image path in `PriceArt` in `components/home/GiftPricing.tsx`.

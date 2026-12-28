import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep the fixed price and cart controls visible in local phone previews.
  devIndicators: false,
  cacheComponents: true,
  // 90 is for a photo that is shown close up, where 75 smooths its texture away.
  images: { qualities: [75, 90] },
  // The card compositor reads this font from disk at runtime; make sure it ships with the function.
  outputFileTracingIncludes: {
    "/api/generate": ["./lib/fonts/**/*"],
  },
  partialPrefetching: true,
  // Reopening a design within 5 minutes uses the copy in the visitor's browser: instant, and no database call.
  // Saving a new name clears it (SavedFigureExperience), and coming back from Stripe loads the page fresh.
  experimental: { staleTimes: { dynamic: 300 } },
  // The old addresses from when the site was split into pets and humans.
  async redirects() {
    return [
      { source: "/pets/action-figure", destination: "/action-figure", permanent: true },
      { source: "/pets", destination: "/#products", permanent: true },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

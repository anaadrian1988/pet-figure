import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // The card compositor reads this font from disk at runtime; make sure it ships with the function.
  outputFileTracingIncludes: {
    "/api/generate": ["./lib/fonts/**/*"],
  },
  partialPrefetching: true,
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

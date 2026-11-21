import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The dev badge sits over the mobile tab bar / headers at 390px; compile and runtime errors still surface.
  devIndicators: false,
  // Tests run a second dev server (real AI provider against a fake OpenAI API) from its own build dir.
  distDir: process.env.CAREERAI_DIST_DIR || ".next",
  cacheComponents: true,
  partialPrefetching: true,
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

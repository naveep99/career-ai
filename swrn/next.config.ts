import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  devIndicators: false,
  images: {
    // Required allowlist from Next.js 16 onwards.
    qualities: [75, 85],
    formats: ["image/avif", "image/webp"],
  },
  turbopack: {
    // This app lives inside another repository; pin the root so the parent lockfile is not used.
    root: path.resolve(__dirname),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

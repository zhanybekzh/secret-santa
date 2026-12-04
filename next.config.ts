import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // This app is entirely dynamic (session cookies, per-request DB reads) —
  // Cache Components' strict prerendering boundaries add friction with no
  // benefit here, so we use the standard dynamic-rendering model instead.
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

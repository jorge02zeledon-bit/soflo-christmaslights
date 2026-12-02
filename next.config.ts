import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    // The offer is presented by the quote crew, not on a public page.
    return [{ source: "/offer", destination: "/quote", permanent: false }];
  },
  /* config options here */
  cacheComponents: true,
  experimental: {
    serverActions: {
      // Quote photos are compressed client-side to ~300 KB each; allow a dozen per save.
      bodySizeLimit: "16mb",
    },
  },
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

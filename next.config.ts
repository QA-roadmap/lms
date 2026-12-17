import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["react-syntax-highlighter"],
  experimental: {
    // Keep Turbopack's cache from growing unbounded during long dev sessions.
    turbopackMemoryLimit: 8 * 1024 ** 3,
  },
  images: {
    remotePatterns: [
      { hostname: "lh3.googleusercontent.com" },
      { hostname: "images.unsplash.com" },
      { hostname: "cdn.sanity.io" },
    ],
  },
};

export default nextConfig;

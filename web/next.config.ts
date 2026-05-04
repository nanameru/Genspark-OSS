import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  turbopack: {
    root: path.resolve(__dirname),
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "workoscdn.com" },
      { protocol: "https", hostname: "*.workoscdn.com" },
    ],
  },
};

export default nextConfig;

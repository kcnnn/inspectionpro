import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    // Pre-existing lint debt (no-explicit-any, etc.) shouldn't block production builds.
    // Run `npm run lint` separately to see and clean these up.
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;

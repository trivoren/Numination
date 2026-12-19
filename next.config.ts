import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    "127.0.0.1",
    "remarks-running-realize-monkey.trycloudflare.com",
  ],
  devIndicators: false,
};

export default nextConfig;

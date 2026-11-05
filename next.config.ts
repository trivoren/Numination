import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingRoot: process.cwd(),
  allowedDevOrigins: ["*.localhost"],

  async rewrites() {
    return [
      { source: "/chat", destination: "/chat.html" },
      { source: "/coder", destination: "/coder.html" },
      { source: "/auth/login", destination: "/login.html" },
      {
        source: "/api/:path*",
        destination:
          "https://whxqciwphwgzcshejpty.supabase.co/functions/v1/api/:path*",
      },
    ];
  },
};

export default nextConfig;

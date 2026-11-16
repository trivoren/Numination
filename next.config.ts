import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingRoot: process.cwd(),
  allowedDevOrigins: ["*.localhost"],

  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.numination.app" }],
        destination: "https://numination.app/:path*",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "chat.numination.app" }],
        destination: "https://numination.app/chat/:path*",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "coder.numination.app" }],
        destination: "https://numination.app/coder/:path*",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "docs.numination.app" }],
        destination: "https://numination.app/docs/:path*",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "status.numination.app" }],
        destination: "https://numination.app/status/:path*",
        permanent: true,
      },
    ];
  },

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

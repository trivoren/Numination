import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingRoot: process.cwd(),
  allowedDevOrigins: ["*.localhost"],

  async redirects() {
    return [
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
      // Rutas legacy .html -> nuevas rutas TSX (308)
      { source: "/chat.html", destination: "/chat", permanent: true },
      { source: "/coder.html", destination: "/coder", permanent: true },
      { source: "/auth/login.html", destination: "/login", permanent: true },
      { source: "/login.html", destination: "/login", permanent: true },
    ];
  },

  async rewrites() {
    return [
      // Proxy para Supabase Auth (oculta el dominio .supabase.co)
      {
        source: "/supabase-auth/:path*",
        destination:
          "https://whxqciwphwgzcshejpty.supabase.co/:path*",
      },
      {
        source: "/api/:path*",
        destination:
          "https://whxqciwphwgzcshejpty.supabase.co/functions/v1/api/:path*",
      },
    ];
  },
};

export default nextConfig;

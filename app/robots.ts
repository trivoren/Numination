import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/downloads", "/docs", "/legal/terms", "/legal/privacy", "/assets/"],
        disallow: ["/api/", "/chat/", "/status/", "/auth/", "/coder/", "/downloads/api/"],
      },
      {
        userAgent: "GPTBot",
        allow: ["/", "/downloads", "/docs", "/legal/terms", "/legal/privacy"],
        disallow: ["/api/", "/chat/", "/status/", "/auth/"],
      },
      {
        userAgent: "ClaudeBot",
        allow: ["/", "/downloads", "/docs", "/legal/terms", "/legal/privacy"],
        disallow: ["/api/", "/chat/", "/status/", "/auth/"],
      },
      {
        userAgent: "PerplexityBot",
        allow: ["/", "/downloads", "/docs", "/legal/terms", "/legal/privacy"],
        disallow: ["/api/", "/chat/", "/status/", "/auth/"],
      },
    ],
    sitemap: "https://numination.app/sitemap.xml",
    host: "https://numination.app",
  };
}
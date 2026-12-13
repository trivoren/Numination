import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/downloads", "/docs", "/legal/terms", "/legal/privacy"].map(
    (ruta) => ({ url: `https://numination.app${ruta}` }),
  );
}

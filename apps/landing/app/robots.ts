import type { MetadataRoute } from "next";
import { landingSettings } from "@/config/settings";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  const base = landingSettings.productionUrl;

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/_next/static/development/"],
      },
      {
        userAgent: "Googlebot",
        allow: "/",
      },
      {
        userAgent: "Bingbot",
        allow: "/",
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}

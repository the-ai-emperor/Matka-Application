import type { MetadataRoute } from "next";
import { landingSettings } from "@/config/settings";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = landingSettings.productionUrl;
  const now = new Date();

  return [
    {
      url: `${base}/`,
      lastModified: now,
      changeFrequency: "hourly",
      priority: 1,
    },
    {
      url: `${base}/privacy`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];
}

import type { MetadataRoute } from "next";
import { landingSettings } from "@/config/settings";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${landingSettings.appName} — Satta Matka Live Results`,
    short_name: landingSettings.appName,
    description: landingSettings.description,
    start_url: "/",
    display: "standalone",
    background_color: "#0a1128",
    theme_color: "#eab308",
    icons: [
      {
        src: landingSettings.logoSrc,
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}

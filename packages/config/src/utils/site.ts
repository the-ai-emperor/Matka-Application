import { envs } from "./env";

function stripTrailingSlash(url: string): string {
  return url.replace(/\/+$/, "");
}

const apiUrl = stripTrailingSlash(
  envs.NEXT_PUBLIC_API_URL || "http://localhost:3004",
);

const mainSiteUrl = stripTrailingSlash(
  envs.NEXT_PUBLIC_MAIN_SITE_URL || envs.SITE_URL || "http://localhost:3000",
);

const landingSiteUrl = stripTrailingSlash(
  envs.NEXT_PUBLIC_LANDING_SITE_URL || "http://localhost:3002",
);

const apkDownloadUrl =
  envs.NEXT_PUBLIC_APK_URL.trim() || `${mainSiteUrl}/downloads/app.apk`;

export const siteConfig = {
  name: "Royal Kalyan",
  shortName: "Royal Kalyan",
  description:
    "Official Satta Matka platform for live market results, fastest open and close panel updates, Jodi & Pana charts, and instant Android APK access.",
  url: envs.SITE_URL || landingSiteUrl,
  locale: "en_US",
  keywords: [
    "Royal Kalyan",
    "Satta Matka",
    "Satta Matka Results",
    "Live Matka Result",
    "Kalyan Matka Chart",
    "Matka Jodi Chart",
    "Matka Panel Chart",
    "Satta Matka App APK",
  ],
  author: {
    name: "Royal Kalyan",
  },
  apps: {
    apiUrl,
    mainUrl: mainSiteUrl,
    landingUrl: landingSiteUrl,
  },
  links: {
    email: "",
    whatsapp: "",
    apk: apkDownloadUrl,
  },
} as const;

export type SiteConfig = typeof siteConfig;

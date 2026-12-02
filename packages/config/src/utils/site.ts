import { envs } from "./env";

export const siteConfig = {
  name: "Royal Kalyan",
  shortName: "Royal Kalyan",
  description: "Royal Kalyan official satta matka result platform",
  url: envs.SITE_URL,
  locale: "en_US",
  keywords: ["Royal Kalyan"],
  author: {
    name: "Royal Kalyan",
  },
  links: {
    email: "contact@royalkalyan.com",
    whatsapp: "https://wa.me/123",
  },
} as const;

export type SiteConfig = typeof siteConfig;

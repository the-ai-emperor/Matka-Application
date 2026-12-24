import type { Metadata, Viewport } from "next";
import { DM_Sans, Geist_Mono } from "next/font/google";
import { NotificationPermissionPrompt } from "@repo/common/components/notification-permission-prompt";
import { cn } from "@repo/ui/lib/utils";
import { landingSettings } from "@/config/settings";
import { buildAbsoluteAssetUrl } from "@/lib/landing-api";
import "./globals.css";

const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-sans" });
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const absoluteLogoUrl = buildAbsoluteAssetUrl(
  landingSettings.productionUrl,
  landingSettings.logoSrc,
);

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: landingSettings.appName,
  url: landingSettings.productionUrl,
  logo: {
    "@type": "ImageObject",
    url: absoluteLogoUrl,
    width: 512,
    height: 512,
  },
  description: landingSettings.longDescription,
  foundingDate: "2020",
  areaServed: {
    "@type": "Country",
    name: "India",
  },
  aggregateRating: {
    "@type": "AggregateRating",
    ratingValue: landingSettings.schema.ratingValue,
    reviewCount: landingSettings.schema.reviewCount,
    bestRating: landingSettings.schema.bestRating,
  },
  sameAs: [landingSettings.productionUrl, landingSettings.appUrl].filter(
    Boolean,
  ),
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: landingSettings.appName,
  url: landingSettings.productionUrl,
  description: landingSettings.description,
  inLanguage: "en-IN",
};

const softwareAppSchema = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: landingSettings.appName,
  operatingSystem: landingSettings.schema.operatingSystem,
  applicationCategory: landingSettings.schema.applicationCategory,
  description: landingSettings.description,
  url: landingSettings.productionUrl,
  downloadUrl: landingSettings.apkDownloadUrl,
  offers: {
    "@type": "Offer",
    price: landingSettings.schema.price,
    priceCurrency: landingSettings.schema.priceCurrency,
  },
  aggregateRating: {
    "@type": "AggregateRating",
    ratingValue: landingSettings.schema.ratingValue,
    reviewCount: landingSettings.schema.reviewCount,
    bestRating: landingSettings.schema.bestRating,
  },
};

const sitelinksSchema = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: `${landingSettings.appName} Navigation`,
  itemListElement: [
    {
      "@type": "SiteNavigationElement",
      position: 1,
      name: "Market Results",
      description: `Check today's live open & close Satta Matka market results on ${landingSettings.appName}.`,
      url: `${landingSettings.productionUrl}/#markets`,
    },
    {
      "@type": "SiteNavigationElement",
      position: 2,
      name: "Play Online",
      description: `Open the official ${landingSettings.appName} web platform.`,
      url: landingSettings.appUrl,
    },
    {
      "@type": "SiteNavigationElement",
      position: 3,
      name: "Download APK",
      description: `Download the official ${landingSettings.appName} Android APK.`,
      url: landingSettings.apkDownloadUrl,
    },
    {
      "@type": "SiteNavigationElement",
      position: 4,
      name: "Market Charts",
      description: `Explore live Jodi and Panel charts on ${landingSettings.appName}.`,
      url: `${landingSettings.appUrl}/charts`,
    },
  ],
};

export const viewport: Viewport = {
  themeColor: "#0a1128",
};

export const metadata: Metadata = {
  metadataBase: new URL(landingSettings.productionUrl),
  title: {
    default: `${landingSettings.appName} — ${landingSettings.tagline}`,
    template: `%s | ${landingSettings.appName}`,
  },
  description: landingSettings.description,
  keywords: [...landingSettings.seoKeywords],
  authors: [
    { name: landingSettings.appName, url: landingSettings.productionUrl },
  ],
  creator: landingSettings.appName,
  publisher: landingSettings.appName,
  applicationName: landingSettings.appName,
  alternates: {
    canonical: "/",
    languages: {
      "en-IN": "/",
    },
  },
  icons: {
    icon: landingSettings.logoSrc,
    shortcut: landingSettings.logoSrc,
    apple: landingSettings.logoSrc,
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    siteName: landingSettings.appName,
    title: `${landingSettings.appName} — ${landingSettings.tagline}`,
    description: landingSettings.description,
    images: [
      {
        url: landingSettings.logoSrc,
        width: 512,
        height: 512,
        alt: `${landingSettings.appName} — Official Satta Matka Platform`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${landingSettings.appName} — ${landingSettings.tagline}`,
    description: landingSettings.description,
    images: [landingSettings.logoSrc],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  other: {
    "geo.region": "IN",
    "geo.placename": "India",
    "geo.position": "20.5937;78.9629",
    ICBM: "20.5937, 78.9629",
    rating: "general",
    language: "English",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-IN"
      className={cn(
        "dark h-full antialiased",
        dmSans.variable,
        geistMono.variable,
        "font-sans",
      )}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(websiteSchema),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(softwareAppSchema),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(sitelinksSchema),
          }}
        />
        <NotificationPermissionPrompt />
        {children}
      </body>
    </html>
  );
}

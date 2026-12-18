import type { Metadata } from "next";
import { MarketingAbout } from "@/components/marketing-about";
import { MarketingFaq } from "@/components/marketing-faq";
import { MarketingFeatures } from "@/components/marketing-features";
import { MarketingFloatingActions } from "@/components/marketing-floating-actions";
import { MarketingFooter } from "@/components/marketing-footer";
import { MarketingGameRates } from "@/components/marketing-game-rates";
import { MarketingHero } from "@/components/marketing-hero";
import { MarketingHowToPlay } from "@/components/marketing-how-to-play";
import { MarketingLiveMarkets } from "@/components/marketing-live-markets";
import { MarketingNavbar } from "@/components/marketing-navbar";
import { MarketingSupport } from "@/components/marketing-support";
import { landingSettings } from "@/config/settings";
import { LandingDataProvider } from "@/context/landing-data-context";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: `${landingSettings.appName} — ${landingSettings.tagline} | Live Satta Matka Results`,
  description: landingSettings.description,
  keywords: [...landingSettings.seoKeywords],
  alternates: {
    canonical: "/",
  },
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: landingSettings.faqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: faq.answer,
    },
  })),
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: landingSettings.productionUrl,
    },
    {
      "@type": "ListItem",
      position: 2,
      name: "Market Results",
      item: `${landingSettings.productionUrl}/#markets`,
    },
    {
      "@type": "ListItem",
      position: 3,
      name: "Play Online",
      item: landingSettings.appUrl,
    },
  ],
};

const howToSchema = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: `How to Use ${landingSettings.appName}`,
  description: landingSettings.description,
  totalTime: "PT3M",
  step: landingSettings.howToPlay.map((step) => ({
    "@type": "HowToStep",
    position: Number(step.number),
    name: step.title,
    text: step.description,
    url: `${landingSettings.productionUrl}/#how-to-play`,
  })),
};

export default function LandingPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }}
      />

      <LandingDataProvider>
        <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden scroll-smooth bg-background text-foreground selection:bg-primary/30 selection:text-foreground">
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-primary-foreground"
          >
            Skip to main content
          </a>
          <MarketingNavbar />
          <main
            id="main-content"
            className="w-full flex-1 pt-16"
          >
            <MarketingHero />
            <MarketingLiveMarkets />
            <MarketingAbout />
            <MarketingGameRates />
            <MarketingFeatures />
            <MarketingHowToPlay />
            <MarketingFaq />
            <MarketingSupport />
          </main>
          <MarketingFooter />
          <MarketingFloatingActions />
        </div>
      </LandingDataProvider>
    </>
  );
}

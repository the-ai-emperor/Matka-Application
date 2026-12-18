"use client";

import Image from "next/image";
import {
  IconBolt,
  IconBrandWhatsapp,
  IconCurrencyRupee,
  IconDownload,
  IconPlayerPlay,
  IconShieldCheck,
} from "@tabler/icons-react";
import { Button } from "@repo/ui/components/ui/button";
import { landingSettings } from "@/config/settings";
import { useLandingData } from "@/context/landing-data-context";

const trustBadges = [
  { icon: IconShieldCheck, text: "100% Secure & Verified" },
  { icon: IconBolt, text: "Instant Live Results" },
  { icon: IconCurrencyRupee, text: "Superfast Payouts" },
];

export function MarketingHero() {
  const { hasWhatsapp, whatsappLink } = useLandingData();

  return (
    <section
      aria-labelledby="hero-heading"
      className="relative overflow-hidden bg-gradient-to-b from-card/80 via-background to-background py-14 sm:py-20 md:py-24"
    >
      {/* Ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-center opacity-40"
      >
        <div className="size-[500px] rounded-full bg-primary/10 blur-3xl sm:size-[700px]" />
      </div>

      <div className="mx-auto max-w-5xl px-4 text-center sm:px-6">
        {/* Logo */}
        <div className="mx-auto mb-6 flex justify-center">
          <div className="relative size-28 rounded-full bg-card p-3 shadow-2xl shadow-primary/20 transition-transform duration-300 hover:scale-105 sm:size-36">
            <Image
              src={landingSettings.logoSrc}
              alt={`${landingSettings.appName} official emblem`}
              width={144}
              height={144}
              className="size-full object-contain"
              priority
              unoptimized
            />
          </div>
        </div>

        {/* Heading */}
        <div className="space-y-3">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3.5 py-1 text-xs font-bold tracking-widest text-primary uppercase">
            <span>Official Satta Matka Platform</span>
          </div>
          <h1
            id="hero-heading"
            className="font-heading text-4xl font-black tracking-tight text-foreground sm:text-5xl md:text-6xl"
          >
            {landingSettings.appName}
          </h1>
          <p className="font-heading text-base font-bold tracking-widest text-primary uppercase sm:text-lg md:text-xl">
            {landingSettings.tagline}
          </p>
        </div>

        {/* CTAs */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          {landingSettings.showApkDownload && (
            <a
              href={landingSettings.apkDownloadUrl}
              download={landingSettings.apkFilename}
              className="w-full sm:w-auto"
            >
              <Button
                size="lg"
                className="h-11 w-full bg-primary px-6 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/25 transition-transform hover:brightness-110 active:scale-95"
              >
                <IconDownload
                  className="size-4.5"
                  aria-hidden="true"
                />
                Download APK
              </Button>
            </a>
          )}

          <a
            href={landingSettings.appUrl}
            className="w-full sm:w-auto"
          >
            <Button
              size="lg"
              variant={landingSettings.showApkDownload ? "outline" : "default"}
              className="h-11 w-full border-primary/60 px-6 text-sm font-bold text-foreground transition-transform hover:bg-primary/15 hover:text-primary active:scale-95"
            >
              <IconPlayerPlay
                className="size-4.5 fill-current"
                aria-hidden="true"
              />
              Play Online
            </Button>
          </a>

          {hasWhatsapp && (
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto"
            >
              <Button
                size="lg"
                className="h-11 w-full border border-emerald-400 bg-emerald-600 px-6 text-sm font-bold text-white shadow-lg shadow-emerald-500/20 transition-transform hover:bg-emerald-500 active:scale-95"
              >
                <IconBrandWhatsapp
                  className="size-4.5"
                  aria-hidden="true"
                />
                WhatsApp Us
              </Button>
            </a>
          )}
        </div>

        {/* Trust Badges */}
        <div className="mt-12 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
          {trustBadges.map(({ icon: Icon, text }) => (
            <div
              key={text}
              className="flex items-center justify-center gap-2.5 rounded-xl border border-border/70 bg-card/70 px-4 py-3 text-xs font-bold text-foreground shadow-xs backdrop-blur-xs transition-colors hover:border-primary/50 sm:text-sm"
            >
              <Icon
                className="size-4.5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span>{text}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

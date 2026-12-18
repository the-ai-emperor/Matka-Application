"use client";

import Image from "next/image";
import Link from "next/link";
import {
  IconAlertTriangle,
  IconBrandInstagram,
  IconBrandTelegram,
  IconBrandWhatsapp,
  IconBrandYoutube,
  IconChartBar,
  IconClock,
  IconDownload,
  IconMail,
  IconPhoneCall,
  IconPlayerPlay,
  IconShieldCheck,
  IconStarFilled,
} from "@tabler/icons-react";
import { landingSettings } from "@/config/settings";
import { useLandingData } from "@/context/landing-data-context";
import { formatPhoneDisplay } from "@/lib/landing-api";

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "Live Market Results", href: "#markets" },
  { label: `About ${landingSettings.appName}`, href: "#about" },
  { label: "Game Rates & Payouts", href: "#rates" },
  { label: "Platform Features", href: "#features" },
  { label: "How It Works", href: "#how-to-play" },
  { label: "FAQ", href: "#faq" },
  { label: "Privacy Policy", href: "/privacy" },
];

export function MarketingFooter() {
  const {
    support,
    whatsappLink,
    telegramLink,
    instagramLink,
    youtubeLink,
    hasWhatsapp,
    hasTelegram,
    hasInstagram,
    hasYoutube,
    hasPhone,
    hasEmail,
    hasWorkingHours,
    hasAnySupport,
  } = useLandingData();

  return (
    <footer
      className="border-t border-border/60 bg-card/90 text-muted-foreground"
      aria-label="Site footer"
      itemScope
      itemType="https://schema.org/WPFooter"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand column */}
          <div className="space-y-4 lg:col-span-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5"
            >
              <div className="relative size-11 shrink-0 overflow-hidden rounded-xl border border-primary/40 bg-card p-1 shadow-md">
                <Image
                  src={landingSettings.logoSrc}
                  alt={`${landingSettings.appName} Satta Matka logo`}
                  width={44}
                  height={44}
                  className="size-full object-contain"
                  unoptimized
                />
              </div>
              <div>
                <span className="font-heading block text-xl font-black text-foreground">
                  {landingSettings.appName}
                </span>
                <span className="block text-[11px] font-semibold tracking-widest text-primary uppercase">
                  Official Satta Matka Platform
                </span>
              </div>
            </Link>
            <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">
              {landingSettings.description}
            </p>

            {/* Trust badges */}
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-bold text-emerald-400">
                <IconShieldCheck
                  className="size-3"
                  aria-hidden="true"
                />
                256-bit SSL Secure
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[10px] font-bold text-amber-400">
                <IconStarFilled
                  className="size-3"
                  aria-hidden="true"
                />
                4.8★ Rated — 10M+ Players
              </span>
            </div>

            {/* Social icons */}
            {hasAnySupport && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="mr-1 text-[10px] font-bold tracking-wider text-muted-foreground/70 uppercase">
                  Follow Us:
                </span>
                {hasTelegram && (
                  <a
                    href={telegramLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex size-8 items-center justify-center rounded-lg border border-sky-500/30 bg-sky-500/10 text-sky-400 transition-all hover:bg-sky-500 hover:text-white"
                    aria-label={`${landingSettings.appName} on Telegram`}
                  >
                    <IconBrandTelegram
                      className="size-4"
                      aria-hidden="true"
                    />
                  </a>
                )}
                {hasInstagram && (
                  <a
                    href={instagramLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex size-8 items-center justify-center rounded-lg border border-pink-500/30 bg-pink-500/10 text-pink-400 transition-all hover:bg-gradient-to-tr hover:from-amber-500 hover:via-rose-500 hover:to-purple-600 hover:text-white"
                    aria-label={`${landingSettings.appName} on Instagram`}
                  >
                    <IconBrandInstagram
                      className="size-4"
                      aria-hidden="true"
                    />
                  </a>
                )}
                {hasYoutube && (
                  <a
                    href={youtubeLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex size-8 items-center justify-center rounded-lg border border-red-500/30 bg-red-500/10 text-red-400 transition-all hover:bg-red-600 hover:text-white"
                    aria-label={`${landingSettings.appName} on YouTube`}
                  >
                    <IconBrandYoutube
                      className="size-4"
                      aria-hidden="true"
                    />
                  </a>
                )}
                {hasWhatsapp && (
                  <a
                    href={whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex size-8 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 transition-all hover:bg-emerald-600 hover:text-white"
                    aria-label={`${landingSettings.appName} WhatsApp Support`}
                  >
                    <IconBrandWhatsapp
                      className="size-4"
                      aria-hidden="true"
                    />
                  </a>
                )}
              </div>
            )}

            {/* Direct Helpline Contacts */}
            {(Boolean(support.whatsappNumber) ||
              hasPhone ||
              hasEmail ||
              hasWorkingHours) && (
              <div className="space-y-1.5 border-t border-border/40 pt-2">
                <span className="block text-[10px] font-bold tracking-wider text-muted-foreground/70 uppercase">
                  Official Helpline:
                </span>
                {support.whatsappNumber && (
                  <a
                    href={whatsappLink || "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 font-mono text-xs font-semibold text-emerald-400 hover:underline"
                  >
                    <IconBrandWhatsapp
                      className="size-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      WhatsApp: {formatPhoneDisplay(support.whatsappNumber)}
                    </span>
                  </a>
                )}
                {hasPhone && (
                  <a
                    href={`tel:${support.supportPhone.replace(/\s+/g, "")}`}
                    className="flex items-center gap-1.5 font-mono text-xs font-semibold text-amber-400 hover:underline"
                  >
                    <IconPhoneCall
                      className="size-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      Helpline: {formatPhoneDisplay(support.supportPhone)}
                    </span>
                  </a>
                )}
                {hasEmail && (
                  <a
                    href={`mailto:${support.supportEmail.trim()}`}
                    className="flex items-center gap-1.5 text-xs font-semibold text-indigo-400 hover:underline"
                  >
                    <IconMail
                      className="size-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{support.supportEmail}</span>
                  </a>
                )}
                {hasWorkingHours && (
                  <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground/80">
                    <IconClock
                      className="size-3 shrink-0 text-emerald-400"
                      aria-hidden="true"
                    />
                    <span>Hours: {support.supportWorkingHours}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Quick links */}
          <nav aria-label="Quick site navigation">
            <h3 className="mb-4 text-xs font-black tracking-widest text-foreground uppercase">
              Quick Links
            </h3>
            <ul className="space-y-2.5">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* App links */}
          <nav aria-label="App download and play links">
            <h3 className="mb-4 text-xs font-black tracking-widest text-foreground uppercase">
              Get the App
            </h3>
            <ul className="space-y-2.5">
              <li>
                <a
                  href={landingSettings.appUrl}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground transition-colors hover:text-primary"
                >
                  <IconPlayerPlay
                    className="size-3.5 shrink-0"
                    aria-hidden="true"
                  />
                  Play Online — Web App
                </a>
              </li>
              <li>
                <a
                  href={`${landingSettings.appUrl}/charts`}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground transition-colors hover:text-primary"
                >
                  <IconChartBar
                    className="size-3.5 shrink-0"
                    aria-hidden="true"
                  />
                  Jodi &amp; Panel Charts
                </a>
              </li>
              {landingSettings.showApkDownload && (
                <li>
                  <a
                    href={landingSettings.apkDownloadUrl}
                    download={landingSettings.apkFilename}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground transition-colors hover:text-primary"
                  >
                    <IconDownload
                      className="size-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    Download Android APK
                  </a>
                </li>
              )}
            </ul>

            <div className="mt-6 border-t border-border/30 pt-4">
              <p className="mb-2 text-[10px] font-bold tracking-widest text-muted-foreground/60 uppercase">
                Popular Searches
              </p>
              <div className="flex flex-wrap gap-1.5">
                {[
                  "Kalyan Matka",
                  "Satta Matka",
                  "Matka Result",
                  "Jodi",
                  "Single Ank",
                  "Panna",
                ].map((kw) => (
                  <span
                    key={kw}
                    className="rounded-full border border-border/50 bg-card/70 px-2 py-0.5 text-[10px] text-muted-foreground/70"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          </nav>
        </div>

        {/* Responsible notice & copyright */}
        <div className="space-y-2 border-t border-border/40 py-6 text-center">
          <div className="inline-flex items-center justify-center gap-1.5 text-[11px] font-bold tracking-wide text-amber-400 uppercase">
            <IconAlertTriangle
              className="size-4 shrink-0"
              aria-hidden="true"
            />
            <span>18+ Only • Responsible Participation</span>
          </div>
          <p className="mx-auto max-w-2xl text-[11px] leading-relaxed text-muted-foreground/80">
            {landingSettings.appName} is an official Satta Matka results,
            charts, and online portal intended strictly for users 18 years of
            age and older.
          </p>
          <p className="pt-1 text-xs text-muted-foreground/60">
            © {new Date().getFullYear()}{" "}
            <Link
              href="/"
              className="font-semibold transition-colors hover:text-primary"
            >
              {landingSettings.appName}
            </Link>
            . All rights reserved. |{" "}
            <a
              href={landingSettings.appUrl}
              className="transition-colors hover:text-primary"
            >
              Web App
            </a>{" "}
            |{" "}
            {landingSettings.showApkDownload && (
              <>
                <a
                  href={landingSettings.apkDownloadUrl}
                  download={landingSettings.apkFilename}
                  className="transition-colors hover:text-primary"
                >
                  Download APK
                </a>{" "}
                |{" "}
              </>
            )}
            <a
              href="#about"
              className="transition-colors hover:text-primary"
            >
              About
            </a>{" "}
            |{" "}
            <a
              href="#faq"
              className="transition-colors hover:text-primary"
            >
              FAQ
            </a>{" "}
            |{" "}
            <Link
              href="/privacy"
              className="transition-colors hover:text-primary"
            >
              Privacy Policy
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}

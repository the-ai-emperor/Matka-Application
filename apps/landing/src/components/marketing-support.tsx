"use client";

import {
  IconBrandInstagram,
  IconBrandTelegram,
  IconBrandWhatsapp,
  IconBrandYoutube,
  IconClock,
  IconExternalLink,
  IconHeadset,
  IconMail,
  IconPhoneCall,
} from "@tabler/icons-react";
import { useLandingData } from "@/context/landing-data-context";
import { formatPhoneDisplay } from "@/lib/landing-api";
import { SupportLoadingSkeleton } from "./support-skeleton";

export function MarketingSupport() {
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
    isSettingsLoading,
  } = useLandingData();

  if (isSettingsLoading) {
    return <SupportLoadingSkeleton />;
  }

  if (!hasAnySupport) return null;

  const channels = [
    ...(hasWhatsapp
      ? [
          {
            id: "whatsapp",
            title: "WhatsApp Support",
            subtitle: "24/7 dedicated one-to-one player helpline & chat",
            helplineNumber: support.whatsappNumber
              ? formatPhoneDisplay(support.whatsappNumber)
              : null,
            link: whatsappLink,
            cta: "Chat on WhatsApp",
            icon: IconBrandWhatsapp,
            borderClass: "border-emerald-500/30 hover:border-emerald-500/60",
            bgClass: "bg-emerald-500/5 hover:bg-emerald-500/10",
            iconBg: "bg-emerald-500 text-white",
            buttonClass: "bg-emerald-600 hover:bg-emerald-500 text-white",
            badgeClass:
              "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
          },
        ]
      : []),
    ...(hasPhone
      ? [
          {
            id: "phone",
            title: "Direct Helpline Phone",
            subtitle: "Direct telephone voice assistance for customer queries",
            helplineNumber: formatPhoneDisplay(support.supportPhone),
            link: `tel:${support.supportPhone.replace(/\s+/g, "")}`,
            cta: "Call Helpline",
            icon: IconPhoneCall,
            borderClass: "border-amber-500/30 hover:border-amber-500/60",
            bgClass: "bg-amber-500/5 hover:bg-amber-500/10",
            iconBg: "bg-gradient-to-br from-amber-500 to-amber-600 text-white",
            buttonClass: "bg-amber-600 hover:bg-amber-500 text-white",
            badgeClass: "border-amber-500/40 bg-amber-500/15 text-amber-300",
          },
        ]
      : []),
    ...(hasTelegram
      ? [
          {
            id: "telegram",
            title: "Telegram Channel",
            subtitle: "Daily updates, announcements & live market results",
            helplineNumber: null,
            link: telegramLink,
            cta: "Join Telegram",
            icon: IconBrandTelegram,
            borderClass: "border-sky-500/30 hover:border-sky-500/60",
            bgClass: "bg-sky-500/5 hover:bg-sky-500/10",
            iconBg: "bg-sky-500 text-white",
            buttonClass: "bg-sky-600 hover:bg-sky-500 text-white",
            badgeClass: "border-sky-500/40 bg-sky-500/15 text-sky-300",
          },
        ]
      : []),
    ...(hasInstagram
      ? [
          {
            id: "instagram",
            title: "Instagram Profile",
            subtitle: "Exclusive highlights, updates & player community",
            helplineNumber: null,
            link: instagramLink,
            cta: "Follow on Instagram",
            icon: IconBrandInstagram,
            borderClass: "border-pink-500/30 hover:border-pink-500/60",
            bgClass: "bg-pink-500/5 hover:bg-pink-500/10",
            iconBg:
              "bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 text-white",
            buttonClass:
              "bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 text-white",
            badgeClass: "border-pink-500/40 bg-pink-500/15 text-pink-300",
          },
        ]
      : []),
    ...(hasYoutube
      ? [
          {
            id: "youtube",
            title: "YouTube Channel",
            subtitle: "Official video guides, chart tutorials & updates",
            helplineNumber: null,
            link: youtubeLink,
            cta: "Watch on YouTube",
            icon: IconBrandYoutube,
            borderClass: "border-red-500/30 hover:border-red-500/60",
            bgClass: "bg-red-500/5 hover:bg-red-500/10",
            iconBg: "bg-red-600 text-white",
            buttonClass: "bg-red-600 hover:bg-red-500 text-white",
            badgeClass: "border-red-500/40 bg-red-500/15 text-red-300",
          },
        ]
      : []),
    ...(hasEmail
      ? [
          {
            id: "email",
            title: "Official Support Email",
            subtitle: "Primary customer inquiries & account verification",
            helplineNumber: support.supportEmail,
            link: `mailto:${support.supportEmail.trim()}`,
            cta: "Send Email",
            icon: IconMail,
            borderClass: "border-indigo-500/30 hover:border-indigo-500/60",
            bgClass: "bg-indigo-500/5 hover:bg-indigo-500/10",
            iconBg: "bg-indigo-600 text-white",
            buttonClass: "bg-indigo-600 hover:bg-indigo-500 text-white",
            badgeClass: "border-indigo-500/40 bg-indigo-500/15 text-indigo-300",
          },
        ]
      : []),
  ];

  if (channels.length === 0) return null;

  const gridClasses =
    channels.length >= 4
      ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
      : channels.length === 3
        ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
        : channels.length === 2
          ? "grid-cols-1 sm:grid-cols-2 max-w-3xl mx-auto"
          : "grid-cols-1 max-w-md mx-auto";

  return (
    <section
      id="support"
      aria-labelledby="support-heading"
      className="relative border-t border-border/40 bg-card/40 py-14 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-10 space-y-3 text-center sm:mb-12">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-[11px] font-bold tracking-wider text-primary uppercase">
              <IconHeadset
                className="size-3.5"
                aria-hidden="true"
              />
              <span>Official Support</span>
            </div>
            {hasWorkingHours && (
              <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-400">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
                </span>
                <IconClock
                  className="ml-0.5 size-3 text-emerald-400"
                  aria-hidden="true"
                />
                <span>{support.supportWorkingHours}</span>
              </div>
            )}
          </div>

          <h2
            id="support-heading"
            className="font-heading text-2xl font-black tracking-tight text-foreground uppercase sm:text-3xl md:text-4xl"
          >
            Official Community &amp; Helpline
          </h2>
          <p className="mx-auto max-w-md text-xs text-muted-foreground sm:text-sm">
            Stay connected with us across verified channels for 24/7 assistance,
            daily updates, and community support.
          </p>
        </div>

        <div className={`grid gap-4 sm:gap-5 ${gridClasses}`}>
          {channels.map((channel) => {
            const Icon = channel.icon;
            const isExternal = channel.link.startsWith("http");
            return (
              <a
                key={channel.id}
                href={channel.link}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noopener noreferrer" : undefined}
                className={`group flex flex-col justify-between rounded-2xl border p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg ${channel.borderClass} ${channel.bgClass}`}
              >
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <div
                      className={`flex size-11 shrink-0 items-center justify-center rounded-xl shadow-xs transition-transform group-hover:scale-105 ${channel.iconBg}`}
                    >
                      <Icon
                        className="size-6"
                        aria-hidden="true"
                      />
                    </div>
                    <IconExternalLink
                      className="size-4 text-muted-foreground transition-colors group-hover:text-foreground"
                      aria-hidden="true"
                    />
                  </div>

                  <h3 className="font-heading mb-1 text-base font-bold text-foreground">
                    {channel.title}
                  </h3>

                  {channel.helplineNumber && (
                    <div
                      className={`mb-2 inline-flex items-center gap-1.5 rounded-lg border px-2 py-0.5 font-mono text-xs font-bold ${channel.badgeClass}`}
                    >
                      <Icon
                        className="size-3.5"
                        aria-hidden="true"
                      />
                      <span>{channel.helplineNumber}</span>
                    </div>
                  )}

                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {channel.subtitle}
                  </p>
                </div>

                <div className="mt-5">
                  <div
                    className={`w-full rounded-xl px-3 py-2 text-center text-xs font-bold shadow-xs transition-colors ${channel.buttonClass}`}
                  >
                    {channel.cta}
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}

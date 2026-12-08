"use client";

import Link from "next/link";
import {
  IconArrowLeft,
  IconBrandInstagram,
  IconBrandTelegram,
  IconBrandWhatsapp,
  IconBrandYoutube,
  IconClock,
  IconExternalLink,
  IconHeadset,
  IconMail,
  IconPhone,
  type TablerIcon,
} from "@tabler/icons-react";
import { Button } from "@repo/ui/components/ui/button";
import { Card, CardContent } from "@repo/ui/components/ui/card";
import { cn } from "@repo/ui/lib/utils";

export interface SupportConfig {
  whatsappNumber?: string;
  whatsappLink?: string;
  whatsappCommunity?: string;
  telegramLink?: string;
  instagramLink?: string;
  youtubeLink?: string;
  supportPhone?: string;
  supportEmail?: string;
  supportWorkingHours?: string;
}

export interface SupportViewProps {
  config: SupportConfig;
}

function formatBrowseUrl(url?: string): string {
  const trimmed = (url || "").trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function buildWhatsAppHref(link?: string, phone?: string): string {
  const formattedLink = formatBrowseUrl(link);
  if (formattedLink) return formattedLink;
  const cleanDigits = (phone || "").replace(/\D/g, "");
  if (!cleanDigits) return "";
  if (cleanDigits.length === 10) {
    return `https://wa.me/91${cleanDigits}`;
  }
  return `https://wa.me/${cleanDigits}`;
}

interface SupportChannelCardProps {
  title: string;
  subtitle: string;
  href: string;
  icon: TablerIcon;
  iconBgClass: string;
  borderClass?: string;
  bgClass?: string;
  titleHoverClass?: string;
  actionLabel?: string;
  isTel?: boolean;
}

function SupportChannelCard({
  title,
  subtitle,
  href,
  icon: Icon,
  iconBgClass,
  borderClass = "border-border/70",
  bgClass = "bg-card hover:bg-muted/40",
  titleHoverClass = "group-hover:text-primary",
  actionLabel,
  isTel = false,
}: SupportChannelCardProps) {
  const displayAction = actionLabel || (isTel ? "Call" : "Browse");
  return (
    <a
      href={href}
      target={isTel ? undefined : "_blank"}
      rel={isTel ? undefined : "noopener noreferrer"}
      className={cn(
        "group flex items-center justify-between rounded-xl border p-3.5 shadow-2xs transition-all active:scale-[0.99]",
        borderClass,
        bgClass,
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        <div
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-lg shadow-xs",
            iconBgClass,
          )}
        >
          <Icon className="size-5" />
        </div>
        <div className="min-w-0">
          <div
            className={cn(
              "truncate font-bold text-foreground transition-colors",
              titleHoverClass,
            )}
          >
            {title}
          </div>
          <p className="truncate text-[11px] text-muted-foreground">
            {subtitle}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 rounded-lg bg-muted/60 px-2 py-1 text-[11px] font-semibold text-muted-foreground transition-colors group-hover:bg-muted group-hover:text-foreground">
        <span>{displayAction}</span>
        <IconExternalLink className="size-3.5" />
      </div>
    </a>
  );
}

export function SupportView({ config }: SupportViewProps) {
  const whatsappNumber = (config.whatsappNumber || "").trim();
  const whatsappLink = buildWhatsAppHref(config.whatsappLink, whatsappNumber);
  const whatsappCommunity = formatBrowseUrl(config.whatsappCommunity);
  const telegramLink = formatBrowseUrl(config.telegramLink);
  const instagramLink = formatBrowseUrl(config.instagramLink);
  const youtubeLink = formatBrowseUrl(config.youtubeLink);
  const supportPhone = (config.supportPhone || "").trim();
  const supportEmail = (config.supportEmail || "").trim();
  const workingHours = (config.supportWorkingHours || "").trim();

  const channels: SupportChannelCardProps[] = [];

  if (whatsappLink) {
    channels.push({
      title: "WhatsApp Support",
      subtitle: whatsappNumber
        ? `Chat directly at ${whatsappNumber}`
        : "Instant 1-on-1 assistance",
      href: whatsappLink,
      icon: IconBrandWhatsapp,
      iconBgClass: "bg-emerald-500 text-white",
      borderClass: "border-emerald-500/30 hover:border-emerald-500/60",
      bgClass: "bg-emerald-500/5 hover:bg-emerald-500/10",
      titleHoverClass: "group-hover:text-emerald-400",
      actionLabel: "Chat",
    });
  }

  if (whatsappCommunity) {
    channels.push({
      title: "WhatsApp Community",
      subtitle: "Official updates & announcements",
      href: whatsappCommunity,
      icon: IconBrandWhatsapp,
      iconBgClass: "bg-teal-500 text-white",
      borderClass: "border-teal-500/30 hover:border-teal-500/60",
      bgClass: "bg-teal-500/5 hover:bg-teal-500/10",
      actionLabel: "Join",
    });
  }

  if (supportPhone) {
    channels.push({
      title: "Phone Helpline",
      subtitle: supportPhone,
      href: `tel:${supportPhone.replace(/\s+/g, "")}`,
      icon: IconPhone,
      iconBgClass: "bg-amber-500 text-white",
      borderClass: "border-amber-500/30 hover:border-amber-500/60",
      bgClass: "bg-amber-500/5 hover:bg-amber-500/10",
      isTel: true,
    });
  }

  if (telegramLink) {
    channels.push({
      title: "Telegram Channel",
      subtitle: "Official alerts & updates",
      href: telegramLink,
      icon: IconBrandTelegram,
      iconBgClass: "bg-sky-500 text-white",
      borderClass: "border-sky-500/30 hover:border-sky-500/60",
      bgClass: "bg-sky-500/5 hover:bg-sky-500/10",
      actionLabel: "Join",
    });
  }

  if (instagramLink) {
    channels.push({
      title: "Instagram",
      subtitle: "Follow our official page",
      href: instagramLink,
      icon: IconBrandInstagram,
      iconBgClass: "bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 text-white",
      borderClass: "border-pink-500/30 hover:border-pink-500/60",
      bgClass: "bg-pink-500/5 hover:bg-pink-500/10",
    });
  }

  if (youtubeLink) {
    channels.push({
      title: "YouTube Channel",
      subtitle: "Watch official videos & guides",
      href: youtubeLink,
      icon: IconBrandYoutube,
      iconBgClass: "bg-red-600 text-white",
      borderClass: "border-red-500/30 hover:border-red-500/60",
      bgClass: "bg-red-500/5 hover:bg-red-500/10",
      actionLabel: "Watch",
    });
  }

  if (supportEmail) {
    channels.push({
      title: "Support Email",
      subtitle: supportEmail,
      href: `mailto:${supportEmail}`,
      icon: IconMail,
      iconBgClass: "bg-indigo-600 text-white",
      borderClass: "border-indigo-500/30 hover:border-indigo-500/60",
      bgClass: "bg-indigo-500/5 hover:bg-indigo-500/10",
      actionLabel: "Email",
      isTel: true,
    });
  }

  return (
    <div className="space-y-4 pb-6">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            className="h-8 shrink-0 gap-1.5 border border-border text-xs"
            nativeButton={false}
            render={<Link href="/" />}
          >
            <IconArrowLeft className="size-3.5" />
            <span>Back</span>
          </Button>
          <h1 className="font-heading truncate text-base font-bold text-foreground sm:text-lg">
            Support &amp; Help
          </h1>
        </div>
        {workingHours ? (
          <div className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-500">
            <IconClock className="size-3" />
            <span>{workingHours}</span>
          </div>
        ) : null}
      </div>

      {channels.length === 0 ? (
        <Card className="border-border/70 shadow-xs">
          <CardContent className="flex min-h-40 flex-col items-center justify-center space-y-1.5 p-5 text-center">
            <div className="rounded-full bg-muted/60 p-2.5 text-muted-foreground">
              <IconHeadset className="size-5" />
            </div>
            <p className="text-xs font-semibold text-foreground">
              Support channels unavailable
            </p>
            <p className="max-w-xs text-[11px] text-muted-foreground">
              Support channels have not been configured yet.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2.5 text-xs">
          {channels.map((channel) => (
            <SupportChannelCard key={channel.title} {...channel} />
          ))}
        </div>
      )}
    </div>
  );
}


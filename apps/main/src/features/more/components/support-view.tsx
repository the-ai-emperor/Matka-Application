"use client";

import * as React from "react";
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
  IconUsersGroup,
} from "@tabler/icons-react";
import { PhoneLink } from "@repo/common/components/phone-link";
import { Button, buttonVariants } from "@repo/ui/components/ui/button";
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

function buildWhatsAppHref(link?: string, phone?: string): string | null {
  if (link?.trim()) return link.trim();
  const clean10 = (phone || "").replace(/\D/g, "").slice(-10);
  if (clean10.length === 10) {
    return `https://wa.me/91${clean10}`;
  }
  return null;
}

interface ChannelRow {
  id: string;
  title: string;
  subtitle?: string;
  phone?: string;
  href: string;
  actionLabel: string;
  icon: React.ReactNode;
  iconClassName: string;
}

export function SupportView({ config }: SupportViewProps) {
  const whatsappHref = buildWhatsAppHref(
    config.whatsappLink,
    config.whatsappNumber,
  );

  const channels: ChannelRow[] = [];

  if (whatsappHref) {
    channels.push({
      id: "whatsapp",
      title: "WhatsApp Support",
      phone: config.whatsappNumber,
      subtitle: config.whatsappNumber ? undefined : "Chat directly on WhatsApp",
      href: whatsappHref,
      actionLabel: "Chat",
      icon: <IconBrandWhatsapp className="size-5" />,
      iconClassName: "bg-emerald-500/15 text-emerald-500",
    });
  }

  if (config.whatsappCommunity?.trim()) {
    channels.push({
      id: "whatsapp_community",
      title: "WhatsApp Community",
      subtitle: "Join official updates & announcements",
      href: config.whatsappCommunity.trim(),
      actionLabel: "Join",
      icon: <IconUsersGroup className="size-5" />,
      iconClassName: "bg-emerald-500/15 text-emerald-500",
    });
  }

  if (config.supportPhone?.trim()) {
    const cleanPhone = config.supportPhone.trim();
    channels.push({
      id: "phone",
      title: "Call Helpline",
      phone: cleanPhone,
      href: `tel:${cleanPhone.replace(/\s+/g, "")}`,
      actionLabel: "Call",
      icon: <IconPhone className="size-5" />,
      iconClassName: "bg-blue-500/15 text-blue-500",
    });
  }

  if (config.telegramLink?.trim()) {
    channels.push({
      id: "telegram",
      title: "Telegram Channel",
      subtitle: "Follow updates on Telegram",
      href: config.telegramLink.trim(),
      actionLabel: "Open",
      icon: <IconBrandTelegram className="size-5" />,
      iconClassName: "bg-sky-500/15 text-sky-500",
    });
  }

  if (config.supportEmail?.trim()) {
    const email = config.supportEmail.trim();
    channels.push({
      id: "email",
      title: "Email Support",
      subtitle: email,
      href: `mailto:${email}`,
      actionLabel: "Email",
      icon: <IconMail className="size-5" />,
      iconClassName: "bg-amber-500/15 text-amber-500",
    });
  }

  if (config.instagramLink?.trim()) {
    channels.push({
      id: "instagram",
      title: "Instagram",
      subtitle: "Follow us on Instagram",
      href: config.instagramLink.trim(),
      actionLabel: "Follow",
      icon: <IconBrandInstagram className="size-5" />,
      iconClassName: "bg-pink-500/15 text-pink-500",
    });
  }

  if (config.youtubeLink?.trim()) {
    channels.push({
      id: "youtube",
      title: "YouTube",
      subtitle: "Watch official videos & guides",
      href: config.youtubeLink.trim(),
      actionLabel: "Watch",
      icon: <IconBrandYoutube className="size-5" />,
      iconClassName: "bg-rose-500/15 text-rose-500",
    });
  }

  return (
    <div className="space-y-4 pb-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            className="h-8 shrink-0 gap-1.5 border border-border text-xs"
            nativeButton={false}
            render={<Link href="/more" />}
          >
            <IconArrowLeft className="size-3.5" />
            <span>Back</span>
          </Button>
          <h1 className="truncate font-heading text-base font-bold text-foreground sm:text-lg">
            Support &amp; Help
          </h1>
        </div>

        {config.supportWorkingHours?.trim() && (
          <div className="inline-flex items-center gap-1.5 rounded-lg border border-border/70 bg-muted/40 px-2.5 py-1 text-xs font-medium text-muted-foreground">
            <IconClock className="size-3.5 text-primary" />
            <span>{config.supportWorkingHours.trim()}</span>
          </div>
        )}
      </div>

      {channels.length === 0 ? (
        <Card className="border-border/80 bg-card shadow-xs">
          <CardContent className="flex flex-col items-center justify-center space-y-2 p-8 text-center">
            <div className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <IconHeadset className="size-5" />
            </div>
            <p className="text-sm font-semibold text-foreground">
              No support channels configured yet
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2.5">
          {channels.map((channel) => (
            <Card
              key={channel.id}
              className="border-border/80 bg-card shadow-xs transition-colors hover:border-border"
            >
              <CardContent className="flex items-center justify-between gap-3 p-3.5">
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={cn(
                      "flex size-10 shrink-0 items-center justify-center rounded-xl",
                      channel.iconClassName,
                    )}
                  >
                    {channel.icon}
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <h2 className="truncate text-sm font-bold text-foreground">
                      {channel.title}
                    </h2>
                    {channel.phone ? (
                      <PhoneLink
                        phone={channel.phone}
                        textClassName="text-xs text-muted-foreground"
                      />
                    ) : (
                      channel.subtitle && (
                        <p className="truncate text-xs text-muted-foreground">
                          {channel.subtitle}
                        </p>
                      )
                    )}
                  </div>
                </div>

                <a
                  href={channel.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "h-8 shrink-0 gap-1.5 border border-border text-xs font-semibold",
                  )}
                >
                  <span>{channel.actionLabel}</span>
                  <IconExternalLink className="size-3" />
                </a>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}


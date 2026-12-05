"use client";

import {
  IconBrandInstagram,
  IconBrandTelegram,
  IconBrandWhatsapp,
  IconBrandYoutube,
  IconExternalLink,
  IconMail,
  IconPhone,
  type TablerIcon,
} from "@tabler/icons-react";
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
  const whatsappCommunityLink = formatBrowseUrl(config.whatsappCommunity);
  const telegramLink = formatBrowseUrl(config.telegramLink);
  const instagramLink = formatBrowseUrl(config.instagramLink);
  const youtubeLink = formatBrowseUrl(config.youtubeLink);
  const rawEmailLink = (config.supportEmail || "").trim();
  const phoneNumber = (config.supportPhone || "").trim();

  const hasAnyChannel = Boolean(
    whatsappLink ||
      whatsappCommunityLink ||
      phoneNumber ||
      telegramLink ||
      instagramLink ||
      youtubeLink ||
      rawEmailLink,
  );

  return (
    <div className="space-y-4 pb-4">
      <div className="flex min-w-0 items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="min-w-0">
            <h1 className="truncate text-base font-bold text-foreground">
              Support &amp; Help
            </h1>
          </div>
        </div>
      </div>

      <div className="space-y-2.5">
        {whatsappLink && (
          <SupportChannelCard
            title="WhatsApp Support"
            subtitle={whatsappNumber || "Live Chat Helpline"}
            href={whatsappLink}
            icon={IconBrandWhatsapp}
            iconBgClass="bg-emerald-500 text-white"
            borderClass="border-emerald-500/30"
            bgClass="bg-emerald-500/5 hover:bg-emerald-500/10"
            titleHoverClass="group-hover:text-emerald-500"
            actionLabel="Chat"
          />
        )}

        {whatsappCommunityLink && (
          <SupportChannelCard
            title="Join Our Community"
            subtitle="Official WhatsApp Community"
            href={whatsappCommunityLink}
            icon={IconBrandWhatsapp}
            iconBgClass="bg-emerald-600 text-white"
            borderClass="border-emerald-600/30"
            bgClass="bg-emerald-600/5 hover:bg-emerald-600/10"
            titleHoverClass="group-hover:text-emerald-500"
            actionLabel="Join"
          />
        )}

        {telegramLink && (
          <SupportChannelCard
            title="Telegram Channel"
            subtitle="Join our official community"
            href={telegramLink}
            icon={IconBrandTelegram}
            iconBgClass="bg-sky-500 text-white"
            borderClass="border-sky-500/30"
            bgClass="bg-sky-500/5 hover:bg-sky-500/10"
            titleHoverClass="group-hover:text-sky-500"
            actionLabel="Join"
          />
        )}

        {instagramLink && (
          <SupportChannelCard
            title="Instagram"
            subtitle="Follow our official page"
            href={instagramLink}
            icon={IconBrandInstagram}
            iconBgClass="bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 text-white"
            borderClass="border-pink-500/30"
            bgClass="bg-pink-500/5 hover:bg-pink-500/10"
            titleHoverClass="group-hover:text-pink-500"
            actionLabel="Follow"
          />
        )}

        {youtubeLink && (
          <SupportChannelCard
            title="YouTube"
            subtitle="Watch guides & tutorials"
            href={youtubeLink}
            icon={IconBrandYoutube}
            iconBgClass="bg-red-600 text-white"
            borderClass="border-red-500/30"
            bgClass="bg-red-500/5 hover:bg-red-500/10"
            titleHoverClass="group-hover:text-red-500"
            actionLabel="Watch"
          />
        )}

        {phoneNumber && (
          <SupportChannelCard
            title="Phone Helpline"
            subtitle={phoneNumber}
            href={`tel:${phoneNumber.replace(/\s+/g, "")}`}
            icon={IconPhone}
            iconBgClass="bg-primary/10 text-primary"
            borderClass="border-border/70"
            bgClass="bg-card hover:bg-muted/40"
            titleHoverClass="group-hover:text-primary"
            isTel
          />
        )}

        {rawEmailLink && (
          <SupportChannelCard
            title="Email Support"
            subtitle={rawEmailLink}
            href={`mailto:${rawEmailLink}`}
            icon={IconMail}
            iconBgClass="bg-primary/10 text-primary"
            borderClass="border-border/70"
            bgClass="bg-card hover:bg-muted/40"
            titleHoverClass="group-hover:text-primary"
            actionLabel="Mail"
          />
        )}

        {!hasAnyChannel && (
          <div className="rounded-xl border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
            Support contact channels are currently being updated.
          </div>
        )}
      </div>
    </div>
  );
}

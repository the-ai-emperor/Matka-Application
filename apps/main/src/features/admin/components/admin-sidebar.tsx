"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  IconCurrencyRupee,
  IconDashboard,
  IconGift,
  IconPercentage,
  IconReceipt2,
  IconSettings,
  IconSparkles,
  IconSpeakerphone,
  IconTicket,
  IconTopologyStar3,
  IconTrophy,
  IconUsers,
  IconX,
} from "@tabler/icons-react";
import { siteConfig } from "@repo/config";
import logo from "@repo/config/logo.png";
import { Button } from "@repo/ui/components/ui/button";
import { cn } from "@repo/ui/lib/utils";

interface NavGroup {
  label: string;
  items: {
    title: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
  }[];
}

const navGroups: NavGroup[] = [
  {
    label: "General",
    items: [
      { title: "Home", href: "/admin", icon: IconDashboard },
      { title: "Settings", href: "/admin/settings", icon: IconSettings },
    ],
  },
  {
    label: "People",
    items: [
      { title: "Users", href: "/admin/users", icon: IconUsers },
      { title: "Referrals", href: "/admin/referrals", icon: IconGift },
      { title: "Bonuses", href: "/admin/bonuses", icon: IconSparkles },
    ],
  },
  {
    label: "Funds",
    items: [
      {
        title: "Transactions",
        href: "/admin/transactions",
        icon: IconReceipt2,
      },
      { title: "Payments", href: "/admin/payments", icon: IconCurrencyRupee },
    ],
  },
  {
    label: "Game Management",
    items: [
      {
        title: "Markets",
        href: "/admin/markets",
        icon: IconTopologyStar3,
      },
      {
        title: "Declare Result",
        href: "/admin/declare-result",
        icon: IconSpeakerphone,
      },
      { title: "Bids", href: "/admin/bids", icon: IconTicket },
      { title: "Results", href: "/admin/results", icon: IconTrophy },
      {
        title: "Game Rates",
        href: "/admin/game-rates",
        icon: IconPercentage,
      },
    ],
  },
];

function SidebarContent({
  pathname,
  isOpen,
  onClose,
}: {
  pathname: string;
  isOpen: boolean;
  onClose: () => void;
}) {
  return (
    <>
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-border/50 px-4">
        <Link
          href="/admin"
          className="flex items-center gap-2.5 font-heading font-bold text-foreground"
        >
          <div className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border/70 bg-card/60 p-1 shadow-xs backdrop-blur-xs">
            <img
              src={logo.src}
              alt={siteConfig.name}
              className="size-full object-contain"
            />
          </div>
          <div className="flex flex-col">
            <span className="text-sm leading-none">{siteConfig.name}</span>
            <span className="text-[10px] font-semibold tracking-wider text-primary uppercase">
              Admin Console
            </span>
          </div>
        </Link>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onClose}
          className="md:hidden"
          aria-label="Close sidebar"
        >
          <IconX className="size-5" />
        </Button>
      </div>

      <nav className="flex flex-1 flex-col gap-5 overflow-y-auto p-3">
        {navGroups.map((group) => (
          <div
            key={group.label}
            className="flex flex-col gap-1"
          >
            <h3 className="px-2 text-[11px] font-semibold tracking-wider text-muted-foreground/80 uppercase">
              {group.label}
            </h3>
            <div className="flex flex-col gap-0.5">
              {group.items.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href === "/admin/users" &&
                    pathname.startsWith("/admin/user")) ||
                  (item.href !== "/admin" && pathname.startsWith(item.href));
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => {
                      if (isOpen) onClose();
                    }}
                    className={cn(
                      "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors",
                      isActive
                        ? "bg-primary font-semibold text-primary-foreground shadow-xs"
                        : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
                    )}
                  >
                    <Icon
                      className={cn(
                        "size-4 shrink-0",
                        isActive
                          ? "text-primary-foreground"
                          : "text-muted-foreground",
                      )}
                    />
                    <span>{item.title}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
    </>
  );
}

export function AdminSidebar({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();

  return (
    <>
      <div
        className={cn(
          "fixed inset-0 z-40 md:hidden",
          isOpen ? "pointer-events-auto" : "pointer-events-none",
        )}
      >
        <div
          role="presentation"
          onClick={onClose}
          className={cn(
            "fixed inset-0 bg-background/80 backdrop-blur-xs transition-opacity duration-200",
            isOpen ? "opacity-100" : "pointer-events-none opacity-0",
          )}
        />

        <aside
          className={cn(
            "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border/60 bg-card/95 shadow-2xl backdrop-blur-md transition-transform duration-200 ease-out",
            isOpen ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <SidebarContent
            pathname={pathname}
            isOpen={isOpen}
            onClose={onClose}
          />
        </aside>
      </div>

      <aside className="hidden w-64 flex-col border-r border-border/60 bg-card/95 backdrop-blur-md md:static md:flex md:h-full md:shrink-0">
        <SidebarContent
          pathname={pathname}
          isOpen={false}
          onClose={onClose}
        />
      </aside>
    </>
  );
}

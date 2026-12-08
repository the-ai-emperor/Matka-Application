"use client";

import * as React from "react";
import {
  IconBrandWhatsapp,
  IconChartBar,
  IconGift,
  IconPercentage,
  IconUser,
} from "@tabler/icons-react";
import { useAuthStore } from "@repo/auth/stores/auth-store";
import { SharedAppNavbar } from "@repo/common/components/app-navbar";
import {
  SharedAppSidebar,
  type AppSidebarLink,
} from "@repo/common/components/app-sidebar";
import { siteConfig } from "@repo/config";
import logo from "@repo/config/logo.png";

const MOBILE_SIDEBAR_LINKS: readonly AppSidebarLink[] = [
  { title: "My Profile", href: "/profile", icon: IconUser },
  { title: "Past History", href: "/charts", icon: IconChartBar },
  { title: "Support & Help", href: "/support", icon: IconBrandWhatsapp },
  { title: "Game Rates", href: "/game-rates", icon: IconPercentage },
  { title: "Refer", href: "/referrals", icon: IconGift },
];

const INACTIVE_MOBILE_SIDEBAR_LINKS: readonly AppSidebarLink[] = [
  { title: "Past History", href: "/charts", icon: IconChartBar },
  { title: "Support & Help", href: "/support", icon: IconBrandWhatsapp },
  { title: "Game Rates", href: "/game-rates", icon: IconPercentage },
];

export function MobileShell({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);
  const user = useAuthStore((state) => state.user);
  const isActive = user?.isActive ?? true;
  const links = isActive ? MOBILE_SIDEBAR_LINKS : INACTIVE_MOBILE_SIDEBAR_LINKS;

  return (
    <div className="flex h-[100dvh] w-full overflow-hidden bg-background text-foreground selection:bg-primary/20">
      <div className="flex h-full max-w-full min-w-0 flex-1 flex-col overflow-x-hidden overflow-y-auto">
        <SharedAppNavbar
          brandName={siteConfig.name}
          logoSrc={logo.src}
          onOpenSidebar={() => setIsSidebarOpen(true)}
          rightSlot={null}
        />

        <main className="flex w-full max-w-full flex-1 flex-col px-3 py-4 pb-8 sm:px-4 md:px-6">
          <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-3">
            {children}
          </div>
        </main>
      </div>

      <SharedAppSidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        brandName={siteConfig.name}
        logoSrc={logo.src}
        links={links}
        userPhone={user?.phone}
        balanceLabel={null}
      />
    </div>
  );
}


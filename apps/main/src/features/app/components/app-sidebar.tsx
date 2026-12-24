"use client";

import {
  IconAward,
  IconBook,
  IconBrandWhatsapp,
  IconChartBar,
  IconGift,
  IconPercentage,
  IconSparkles,
  IconUser,
} from "@tabler/icons-react";
import { useAuthStore } from "@repo/auth/stores/auth-store";
import {
  SharedAppSidebar,
  type AppSidebarLink,
} from "@repo/common/components/app-sidebar";
import { siteConfig } from "@repo/config";
import logo from "@repo/config/logo.webp";
import { formatRupees } from "@repo/transactions/utils";

const ACTIVE_SIDEBAR_LINKS: readonly AppSidebarLink[] = [
  { title: "My Profile", href: "/profile", icon: IconUser },
  { title: "Offers & Bonuses", href: "/bonuses", icon: IconSparkles },
  { title: "Winning History", href: "/winning-history", icon: IconAward },
  { title: "Past History", href: "/charts", icon: IconChartBar },
  { title: "Support & Help", href: "/support", icon: IconBrandWhatsapp },
  { title: "Game Rates", href: "/game-rates", icon: IconPercentage },
  { title: "How to Play", href: "/how-to-play", icon: IconBook },
  { title: "Refer & Earn", href: "/referrals", icon: IconGift },
];

const INACTIVE_SIDEBAR_LINKS: readonly AppSidebarLink[] = [
  { title: "Past History", href: "/charts", icon: IconChartBar },
  { title: "Support & Help", href: "/support", icon: IconBrandWhatsapp },
  { title: "Game Rates", href: "/game-rates", icon: IconPercentage },
  { title: "How to Play", href: "/how-to-play", icon: IconBook },
];

export function AppSidebar({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const user = useAuthStore((state) => state.user);
  const isActive = user?.isActive ?? true;
  const links = isActive ? ACTIVE_SIDEBAR_LINKS : INACTIVE_SIDEBAR_LINKS;

  return (
    <SharedAppSidebar
      isOpen={isOpen}
      onClose={onClose}
      brandName={siteConfig.name}
      logoSrc={logo.src}
      links={links}
      userPhone={user?.phone}
      balanceLabel={user && isActive ? formatRupees(user.balance) : null}
    />
  );
}

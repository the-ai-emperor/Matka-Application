import * as React from "react";
import {
  IconCoins,
  IconDice5,
  IconHeadset,
  IconSettings,
} from "@tabler/icons-react";
import type { SettingCategory } from "@repo/settings/types";

export interface SettingsCategoryMeta {
  key: SettingCategory;
  title: string;
  description: string;
  icon: React.ReactNode;
  iconContainerClass: string;
}

export const SETTINGS_CATEGORIES: readonly SettingsCategoryMeta[] = [
  {
    key: "finance",
    title: "Finance & Limits",
    description:
      "Deposit and withdrawal limits, gateway toggles, and UPI configuration.",
    icon: <IconCoins className="size-5 text-emerald-500" />,
    iconContainerClass:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-500",
  },
  {
    key: "betting",
    title: "Betting Settings",
    description: "Minimum stakes and default prefilled bet amounts.",
    icon: <IconDice5 className="size-5 text-amber-500" />,
    iconContainerClass: "border-amber-500/30 bg-amber-500/10 text-amber-500",
  },
  {
    key: "general",
    title: "General & App Control",
    description:
      "Analytics data scope, maintenance mode, announcement banner, and player counters.",
    icon: <IconSettings className="size-5 text-blue-500" />,
    iconContainerClass: "border-blue-500/30 bg-blue-500/10 text-blue-500",
  },
  {
    key: "support",
    title: "Helpline & Support",
    description:
      "WhatsApp, Telegram, social links, helpline phone, email, and hours.",
    icon: <IconHeadset className="size-5 text-purple-500" />,
    iconContainerClass: "border-purple-500/30 bg-purple-500/10 text-purple-500",
  },
];

export const SETTINGS_CATEGORY_MAP: Record<
  SettingCategory,
  SettingsCategoryMeta
> = {
  finance: SETTINGS_CATEGORIES[0]!,
  betting: SETTINGS_CATEGORIES[1]!,
  general: SETTINGS_CATEGORIES[2]!,
  support: SETTINGS_CATEGORIES[3]!,
};

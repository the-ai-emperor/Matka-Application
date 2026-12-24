import * as React from "react";
import {
  IconBell,
  IconCoins,
  IconDice5,
  IconHeadset,
  IconSettings,
  IconUsers,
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
    title: "Finance",
    description:
      "Deposit and withdrawal limits, gateway toggles, and UPI configuration.",
    icon: <IconCoins className="size-5 text-emerald-500" />,
    iconContainerClass:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-500",
  },
  {
    key: "betting",
    title: "Bettings",
    description: "Minimum stakes and default prefilled bet amounts.",
    icon: <IconDice5 className="size-5 text-amber-500" />,
    iconContainerClass: "border-amber-500/30 bg-amber-500/10 text-amber-500",
  },
  {
    key: "live_users",
    title: "Live Users",
    description:
      "Default online player counts, fluctuation range, and day-wise 30-minute interval schedules.",
    icon: <IconUsers className="size-5 text-cyan-500" />,
    iconContainerClass: "border-cyan-500/30 bg-cyan-500/10 text-cyan-500",
  },
  {
    key: "general",
    title: "General Control",
    description:
      "Analytics data scope, maintenance mode, and global announcement banner.",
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
  {
    key: "notifications",
    title: "Notifications",
    description:
      "Global notification delivery toggle and custom notification trigger.",
    icon: <IconBell className="size-5 text-rose-500" />,
    iconContainerClass: "border-rose-500/30 bg-rose-500/10 text-rose-500",
  },
];

export const SETTINGS_CATEGORY_MAP: Record<
  SettingCategory,
  SettingsCategoryMeta
> = {
  finance: SETTINGS_CATEGORIES[0]!,
  betting: SETTINGS_CATEGORIES[1]!,
  live_users: SETTINGS_CATEGORIES[2]!,
  general: SETTINGS_CATEGORIES[3]!,
  support: SETTINGS_CATEGORIES[4]!,
  notifications: SETTINGS_CATEGORIES[5]!,
};

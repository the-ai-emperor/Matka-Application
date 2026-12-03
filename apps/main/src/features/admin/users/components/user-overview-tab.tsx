"use client";

import {
  IconArrowDownLeft,
  IconArrowUpRight,
  IconBrandWhatsapp,
  IconCoins,
  IconDice5,
  IconPhone,
  IconReceipt2,
  IconTrendingUp,
  IconTrophy,
} from "@tabler/icons-react";
import { formatDisplayPhone } from "@repo/auth/schemas";
import type { AdminAuthUser } from "@repo/auth/types";
import { formatRupees } from "@repo/transactions/utils";
import { Badge } from "@repo/ui/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/ui/card";

export function UserOverviewTab({ user }: { user: AdminAuthUser }) {
  const clean10 = user.phone.replace(/\D/g, "").slice(-10);

  const financeCards = [
    {
      label: "Total Balance",
      value: formatRupees(user.balance),
      icon: IconCoins,
      color: "text-primary",
      bg: "bg-primary/10 border-primary/25",
    },
    {
      label: "Withdrawable",
      value: "-",
      icon: IconArrowUpRight,
      color: "text-emerald-500 dark:text-emerald-400",
      bg: "bg-emerald-500/10 border-emerald-500/25",
    },
    {
      label: "Total Income",
      value: "-",
      icon: IconArrowDownLeft,
      color: "text-sky-500 dark:text-sky-400",
      bg: "bg-sky-500/10 border-sky-500/25",
    },
    {
      label: "Total Winnings",
      value: "-",
      icon: IconTrophy,
      color: "text-amber-500 dark:text-amber-400",
      bg: "bg-amber-500/10 border-amber-500/25",
    },
    {
      label: "Total Outgo",
      value: "-",
      icon: IconReceipt2,
      color: "text-rose-500 dark:text-rose-400",
      bg: "bg-rose-500/10 border-rose-500/25",
    },
  ];

  const betCards = [
    {
      label: "Total Bids",
      value: "-",
      icon: IconDice5,
      color: "text-primary",
      bg: "bg-primary/10 border-primary/25",
    },
    {
      label: "Total Staked",
      value: "-",
      icon: IconCoins,
      color: "text-amber-500 dark:text-amber-400",
      bg: "bg-amber-500/10 border-amber-500/25",
    },
    {
      label: "Total Won",
      value: "-",
      icon: IconTrophy,
      color: "text-emerald-500 dark:text-emerald-400",
      bg: "bg-emerald-500/10 border-emerald-500/25",
    },
    {
      label: "Net P&L",
      value: "-",
      icon: IconTrendingUp,
      color: "text-sky-500 dark:text-sky-400",
      bg: "bg-sky-500/10 border-sky-500/25",
    },
  ];

  return (
    <div className="space-y-6">
      <Card className="border-border/80 shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between border-b border-border/40 pb-3">
          <CardTitle className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
            User Summary
          </CardTitle>
          <div className="flex items-center gap-1.5">
            <Badge
              variant="outline"
              className={
                user.isActive
                  ? "border-emerald-500/30 bg-emerald-500/10 text-[10px] text-emerald-500"
                  : "border-rose-500/30 bg-rose-500/10 text-[10px] text-rose-500"
              }
            >
              {user.isActive ? "Active" : "Inactive"}
            </Badge>
            <Badge
              variant="outline"
              className={
                user.isVerified
                  ? "border-sky-500/30 bg-sky-500/10 text-[10px] text-sky-400"
                  : "border-amber-500/30 bg-amber-500/10 text-[10px] text-amber-400"
              }
            >
              {user.isVerified ? "Verified" : "Unverified"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 pt-3.5 text-xs sm:grid-cols-3">
          <div>
            <span className="block text-[11px] font-semibold text-muted-foreground uppercase">
              Player Name
            </span>
            <p className="mt-1 text-sm font-bold text-foreground">
              {user.name}
            </p>
          </div>

          <div>
            <span className="flex items-center gap-1 text-[11px] font-semibold text-muted-foreground uppercase">
              <IconPhone className="size-3 text-primary" /> Mobile Number
            </span>
            <div className="mt-1 flex items-center gap-1.5">
              <span className="font-mono text-sm font-bold text-foreground">
                {formatDisplayPhone(user.phone)}
              </span>
              {clean10.length === 10 ? (
                <a
                  href={`https://wa.me/91${clean10}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center rounded p-1 text-emerald-500 transition-colors hover:bg-emerald-500/10 hover:text-emerald-400"
                  title="Open WhatsApp"
                >
                  <IconBrandWhatsapp className="size-4" />
                </a>
              ) : null}
            </div>
          </div>

          <div>
            <span className="block text-[11px] font-semibold text-muted-foreground uppercase">
              User Type
            </span>
            <p className="mt-1 font-semibold capitalize text-foreground">
              {user.userType}
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <h3 className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
          Financial Overview
        </h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {financeCards.map((c) => {
            const Icon = c.icon;
            return (
              <Card
                key={c.label}
                className="flex flex-col justify-between border-border/80 p-3 shadow-xs sm:p-3.5"
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className="truncate text-[11px] font-semibold text-muted-foreground">
                    {c.label}
                  </span>
                  <div className={`shrink-0 rounded-md border p-1 ${c.bg}`}>
                    <Icon className={`size-3.5 ${c.color}`} />
                  </div>
                </div>
                <div className="mt-1.5">
                  <p className="font-mono text-sm font-bold text-foreground sm:text-base">
                    {c.value}
                  </p>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
          Bids Overview
        </h3>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {betCards.map((c) => {
            const Icon = c.icon;
            return (
              <Card
                key={c.label}
                className="flex flex-col justify-between border-border/80 p-3.5 shadow-xs sm:p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-muted-foreground">
                    {c.label}
                  </span>
                  <div className={`rounded-lg border p-1.5 ${c.bg}`}>
                    <Icon className={`size-4 ${c.color}`} />
                  </div>
                </div>
                <p className="mt-1.5 font-mono text-sm font-bold text-foreground sm:text-base">
                  {c.value}
                </p>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}

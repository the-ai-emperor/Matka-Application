"use client";

import * as React from "react";
import Link from "next/link";
import {
  IconArrowLeft,
  IconBook,
  IconChevronDown,
  IconClock,
  IconDice,
  IconShieldCheck,
  IconWallet,
} from "@tabler/icons-react";
import { Button } from "@repo/ui/components/ui/button";
import { Card, CardContent } from "@repo/ui/components/ui/card";
import { cn } from "@repo/ui/lib/utils";

interface GuideSection {
  id: string;
  title: string;
  icon: React.ReactNode;
  iconClassName: string;
  steps: string[];
}

const GUIDES: GuideSection[] = [
  {
    id: "account",
    title: "Account & Wallet Setup",
    icon: <IconWallet className="size-4" />,
    iconClassName: "bg-emerald-500/15 text-emerald-500",
    steps: [
      "Create an account with your 10-digit mobile number and verify your PIN.",
      "Add funds from the Wallet or Deposit section to start playing.",
      "Track all deposits, bids, winnings, and withdrawals cleanly in Transactions.",
    ],
  },
  {
    id: "place-bid",
    title: "How to Place a Bid",
    icon: <IconDice className="size-4" />,
    iconClassName: "bg-primary/15 text-primary",
    steps: [
      "Choose any open or running market from the Home or Markets page.",
      "Select a game type (Single Ank, Jodi, Single/Double/Triple Panna, Half Sangam, or Full Sangam).",
      "Pick Open or Close session where applicable, enter your numbers and stake points, then tap Place Bid.",
    ],
  },
  {
    id: "results",
    title: "Results & Settlement Timing",
    icon: <IconClock className="size-4" />,
    iconClassName: "bg-amber-500/15 text-amber-500",
    steps: [
      "Each market follows its fixed daily Open and Close timing in IST.",
      "Once Open result is declared, Open Ank and Open Panna bids settle automatically.",
      "Once Close result is declared, Close session, Jodi, and Sangam bids settle immediately and winnings credit straight to your wallet.",
    ],
  },
  {
    id: "game-types",
    title: "Game Types & Examples",
    icon: <IconShieldCheck className="size-4" />,
    iconClassName: "bg-blue-500/15 text-blue-500",
    steps: [
      "Single Ank (0-9): Pick a single digit for Open or Close (e.g., 4).",
      "Jodi (00-99): Combine Open Ank and Close Ank into a 2-digit pair (e.g., 47).",
      "Single / Double / Triple Panna: 3-digit panna combinations matching the declared Open or Close panna (e.g., 128, 112, 000).",
      "Half & Full Sangam: Combine Ank with Panna (e.g., 4 × 356) or Open Panna with Close Panna (e.g., 128 × 356).",
    ],
  },
];

export function HowToPlayView() {
  const [openMap, setOpenMap] = React.useState<Record<string, boolean>>({
    account: true,
    "place-bid": true,
    results: true,
    "game-types": true,
  });

  const toggle = (id: string) => {
    setOpenMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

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
          <h1 className="truncate font-heading text-base font-bold text-foreground sm:text-lg">
            How to Play
          </h1>
        </div>

        <Link
          href="/game-rates"
          className="inline-flex items-center gap-1 rounded-lg border border-primary/25 bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary hover:bg-primary/15"
        >
          <IconBook className="size-3.5" />
          <span>View Rates</span>
        </Link>
      </div>

      <div className="space-y-2.5">
        {GUIDES.map((guide, index) => {
          const isOpen = Boolean(openMap[guide.id]);
          return (
            <Card
              key={guide.id}
              className="overflow-hidden border-border/80 bg-card shadow-xs"
            >
              <button
                type="button"
                onClick={() => toggle(guide.id)}
                className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/40"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-lg",
                      guide.iconClassName,
                    )}
                  >
                    {guide.icon}
                  </div>
                  <div className="min-w-0">
                    <span className="block text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
                      Step {index + 1}
                    </span>
                    <span className="block truncate text-sm font-bold text-foreground">
                      {guide.title}
                    </span>
                  </div>
                </div>
                <IconChevronDown
                  className={cn(
                    "size-4 shrink-0 text-muted-foreground transition-transform duration-200",
                    isOpen && "rotate-180",
                  )}
                />
              </button>

              {isOpen && (
                <CardContent className="border-t border-border/40 px-4 py-3">
                  <ol className="space-y-2 text-xs leading-relaxed text-muted-foreground">
                    {guide.steps.map((step, stepIndex) => (
                      <li
                        key={step}
                        className="flex items-start gap-2.5"
                      >
                        <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-muted font-mono text-[10px] font-bold text-foreground">
                          {stepIndex + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </CardContent>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}

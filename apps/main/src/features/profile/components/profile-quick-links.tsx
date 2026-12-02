"use client";

import Link from "next/link";
import {
  IconChevronRight,
  IconCoins,
  IconGift,
  IconHeadset,
  IconLogout,
  IconReceipt2,
} from "@tabler/icons-react";
import { Button } from "@repo/ui/components/ui/button";
import { Card, CardContent } from "@repo/ui/components/ui/card";

export interface ProfileQuickLinksProps {
  onSignOut: () => void;
  isSigningOut: boolean;
}

export function ProfileQuickLinks({
  onSignOut,
  isSigningOut,
}: ProfileQuickLinksProps) {
  const links = [
    { title: "Funds & Balance", href: "/funds", icon: IconCoins },
    { title: "My Bid History", href: "/bids", icon: IconReceipt2 },
    { title: "Referrals & Network", href: "/profile/referrals", icon: IconGift },
    { title: "Help & Support", href: "/more/support", icon: IconHeadset },
  ];

  return (
    <Card className="border-border/70 shadow-xs">
      <CardContent>
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className="group flex items-center justify-between rounded-lg p-2.5 transition-colors hover:bg-muted/40 active:scale-[0.99]"
            >
              <div className="flex items-center gap-3">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary">
                  <Icon className="size-4" />
                </div>
                <div>
                  <h4 className="font-semibold text-foreground transition-colors group-hover:text-primary">
                    {link.title}
                  </h4>
                </div>
              </div>

              <IconChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
            </Link>
          );
        })}

        <div className="px-1 pt-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onSignOut}
            disabled={isSigningOut}
            className="h-9 w-full gap-1.5 border-destructive/30 text-xs font-medium text-destructive hover:bg-destructive/10"
          >
            <IconLogout className="size-4" />
            <span>{isSigningOut ? "Signing Out..." : "Sign Out"}</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}


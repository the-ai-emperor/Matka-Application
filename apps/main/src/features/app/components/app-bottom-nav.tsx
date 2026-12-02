"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  IconCoins,
  IconHome2,
  IconReceipt2,
  IconUserCircle,
} from "@tabler/icons-react";
import { cn } from "@repo/ui/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: IconHome2, exact: true },
  { href: "/funds", label: "Funds", icon: IconCoins, exact: false },
  { href: "/bids", label: "Bid History", icon: IconReceipt2, exact: false },
  { href: "/profile", label: "Profile", icon: IconUserCircle, exact: false },
];

export function AppBottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed right-0 bottom-0 left-0 z-40 h-16 w-full select-none border-t border-border/60 bg-card/95 px-2 shadow-lg backdrop-blur-md">
      <div className="mx-auto flex h-full w-full max-w-4xl items-center justify-around">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group relative flex flex-1 flex-col items-center justify-center py-1 text-center transition-all duration-150 active:scale-95",
                isActive
                  ? "font-semibold text-primary"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {isActive ? (
                <span className="absolute -top-[1px] h-[3px] w-8 rounded-full bg-primary" />
              ) : null}

              <div
                className={cn(
                  "rounded-full p-1 transition-all duration-150",
                  isActive ? "bg-primary/10" : "group-hover:bg-muted/40",
                )}
              >
                <Icon
                  className={cn(
                    "size-5 transition-transform",
                    isActive && "scale-105",
                  )}
                />
              </div>

              <span className="mt-0.5 text-[10px] leading-none tracking-tight">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}


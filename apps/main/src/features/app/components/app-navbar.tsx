"use client";

import * as React from "react";
import Link from "next/link";
import { IconCoins, IconMenu2, IconPlus } from "@tabler/icons-react";
import { siteConfig } from "@repo/config";
import logo from "@repo/config/logo.png";
import { Button } from "@repo/ui/components/ui/button";
import { AppSidebar } from "./app-sidebar";

export function AppNavbar() {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 h-14 w-full shrink-0 select-none border-b border-border/60 bg-background/85 px-3 backdrop-blur-md sm:px-4 md:px-6">
        <div className="mx-auto flex h-full w-full max-w-4xl items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Open menu"
              className="-ml-1"
            >
              <IconMenu2 className="size-5" />
            </Button>

            <Link
              href="/"
              className="group flex items-center gap-2 transition-opacity hover:opacity-90"
            >
              <div className="relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border/70 bg-card/60 p-0.5 shadow-xs backdrop-blur-xs">
                <img
                  src={logo.src}
                  alt={siteConfig.name}
                  className="size-full object-contain"
                />
              </div>
              <span className="text-sm leading-tight font-bold tracking-tight text-foreground">
                {siteConfig.name}
              </span>
            </Link>
          </div>

          <Link
            href="/funds"
            className="group flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary shadow-xs transition-all hover:bg-primary/20 active:scale-95"
          >
            <IconCoins className="size-3.5 shrink-0 text-primary" />
            <span className="font-mono font-bold tracking-tight text-foreground">
              ₹0
            </span>
            <span className="ml-0.5 flex size-4 items-center justify-center rounded-full bg-primary/20 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
              <IconPlus className="size-2.5" />
            </span>
          </Link>
        </div>
      </header>

      <AppSidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
    </>
  );
}


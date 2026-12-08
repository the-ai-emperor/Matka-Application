"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { IconMenu2 } from "@tabler/icons-react";
import { Button } from "@repo/ui/components/ui/button";

export interface SharedAppNavbarProps {
  brandName: string;
  logoSrc: string;
  onOpenSidebar: () => void;
  rightSlot?: React.ReactNode;
}

export function SharedAppNavbar({
  brandName,
  logoSrc,
  onOpenSidebar,
  rightSlot = null,
}: SharedAppNavbarProps) {
  return (
    <header className="sticky top-0 z-40 h-14 w-full shrink-0 border-b border-border/60 bg-background/85 px-3 backdrop-blur-md select-none sm:px-4 md:px-6">
      <div className="mx-auto flex h-full w-full max-w-4xl items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={onOpenSidebar}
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
              <Image
                src={logoSrc}
                alt={brandName}
                width={32}
                height={32}
                className="size-full object-contain"
                priority
                unoptimized
              />
            </div>
            <span className="text-sm leading-tight font-bold tracking-tight text-foreground">
              {brandName}
            </span>
          </Link>
        </div>

        {rightSlot}
      </div>
    </header>
  );
}


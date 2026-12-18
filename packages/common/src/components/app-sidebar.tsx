"use client";

import * as React from "react";
import Link from "next/link";
import {
  IconChevronRight,
  IconUser,
  IconX,
  type TablerIcon,
} from "@tabler/icons-react";
import { Button } from "@repo/ui/components/ui/button";
import { cn } from "@repo/ui/lib/utils";
import { PhoneLink } from "./phone-link";

export interface AppSidebarLink {
  title: string;
  href: string;
  icon: TablerIcon;
}

export interface SharedAppSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  brandName: string;
  logoSrc: string;
  links: readonly AppSidebarLink[];
  userPhone?: string | null;
  balanceLabel?: string | null;
}

export function SharedAppSidebar({
  isOpen,
  onClose,
  brandName,
  logoSrc,
  links,
  userPhone,
  balanceLabel,
}: SharedAppSidebarProps) {
  React.useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  return (
    <div
      data-slot="sidebar"
      data-state={isOpen ? "open" : "closed"}
      data-side="left"
      className={cn(
        "fixed inset-0 z-50 select-none",
        isOpen ? "pointer-events-auto" : "pointer-events-none",
      )}
    >
      <div
        data-slot="sidebar-backdrop"
        onClick={onClose}
        aria-hidden="true"
        className={cn(
          "fixed inset-0 z-50 bg-black/60 transition-opacity duration-200 ease-out",
          isOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      <aside
        data-slot="sidebar-panel"
        aria-modal="true"
        role="dialog"
        data-state={isOpen ? "open" : "closed"}
        aria-hidden={!isOpen}
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex h-full w-[82%] max-w-[320px] flex-col border-r border-border bg-card shadow-2xl transition-transform duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform",
          isOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex shrink-0 flex-row items-center justify-between border-b border-border/70 p-3.5">
          <Link
            href="/"
            onClick={onClose}
            className="flex items-center gap-2"
          >
            <div className="size-8 overflow-hidden rounded-full border border-border/70 bg-background/80 p-0.5">
              <img
                src={logoSrc}
                alt={brandName}
                className="size-full object-contain"
              />
            </div>
            <span className="text-sm font-bold tracking-tight text-foreground">
              {brandName}
            </span>
          </Link>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <IconX className="size-5" />
          </Button>
        </div>

        <div className="shrink-0 border-b border-border/60 bg-muted/20 p-3.5">
          {userPhone ? (
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                  <IconUser className="size-4" />
                </div>
                <div className="min-w-0 truncate">
                  <PhoneLink
                    phone={userPhone}
                    textClassName="text-xs font-bold"
                  />
                </div>
              </div>
              {balanceLabel ? (
                <div className="shrink-0 rounded-full border border-primary/20 bg-primary/10 px-2 py-0.5 font-mono text-[11px] font-bold text-primary">
                  {balanceLabel}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className="no-scrollbar flex flex-1 flex-col gap-2 overflow-x-hidden overflow-y-auto p-2.5">
          <ul className="flex w-full min-w-0 flex-col gap-1.5">
            {links.map((item) => {
              const Icon = item.icon;
              return (
                <li
                  key={item.href}
                  className="relative list-none"
                >
                  <Link
                    href={item.href}
                    onClick={onClose}
                    className="group flex items-center justify-between rounded-xl border border-border/70 bg-card p-2.5 shadow-2xs transition-all duration-150 hover:border-primary hover:bg-primary hover:text-primary-foreground active:scale-[0.98]"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="flex size-7.5 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground transition-colors group-hover:bg-primary-foreground/20 group-hover:text-primary-foreground">
                        <Icon className="size-4" />
                      </div>
                      <span className="truncate text-xs font-medium text-foreground transition-colors group-hover:text-primary-foreground">
                        {item.title}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <IconChevronRight className="size-3.5 text-muted-foreground/70 transition-all group-hover:translate-x-0.5 group-hover:text-primary-foreground" />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="flex shrink-0 flex-row items-center justify-between border-t border-border/70 bg-muted/10 p-3 text-[11px] text-muted-foreground">
          <span>Online Users:</span>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-600 shadow-2xs backdrop-blur-xs select-none dark:text-emerald-400">
            <span className="relative flex size-2 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
            </span>
            <span className="text-[10px] font-medium text-muted-foreground">
              Live
            </span>
          </div>
        </div>
      </aside>
    </div>
  );
}

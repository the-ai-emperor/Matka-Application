"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { IconMenu2, IconX } from "@tabler/icons-react";
import { landingSettings } from "@/config/settings";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "About", href: "#about" },
  { label: "Game Rates", href: "#rates" },
  { label: "Features", href: "#features" },
  { label: "Support", href: "#support" },
];

export function MarketingNavbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50 w-full border-b border-border/60 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center gap-2.5 transition-transform active:scale-95"
        >
          <div className="relative size-10 shrink-0 overflow-hidden rounded-xl border border-primary/40 bg-card p-1 shadow-md shadow-primary/10">
            <Image
              src={landingSettings.logoSrc}
              alt={`${landingSettings.appName} logo`}
              width={36}
              height={36}
              className="size-full object-contain"
              priority
              unoptimized
            />
          </div>
          <span className="font-heading text-lg font-black tracking-tight text-foreground sm:text-xl">
            {landingSettings.appName}
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-6 md:flex"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-xs font-semibold tracking-wider text-muted-foreground uppercase transition-colors hover:text-primary"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden md:block" />

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="flex size-9 items-center justify-center rounded-lg border border-border/70 text-muted-foreground transition-colors hover:text-foreground md:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? (
            <IconX
              className="size-5"
              aria-hidden="true"
            />
          ) : (
            <IconMenu2
              className="size-5"
              aria-hidden="true"
            />
          )}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-border/60 bg-background/95 px-4 py-4 backdrop-blur-lg md:hidden">
          <nav
            aria-label="Mobile navigation"
            className="flex flex-col space-y-2"
          >
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-semibold tracking-wide text-foreground hover:bg-card"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApiAction as useAction } from "@/lib/api-client";
import { IconLogout, IconMenu2 } from "@tabler/icons-react";
import { siteConfig } from "@repo/config";
import logo from "@repo/config/logo.webp";
import { Button } from "@repo/ui/components/ui/button";
import { useAdminAuthStore } from "@/lib/admin-auth-store";
import { adminLogoutAction } from "@/features/admin/auth/actions/admin-auth.actions";

function getSectionTitle(pathname: string): string {
  if (pathname === "/") return "Dashboard Overview";
  if (pathname.startsWith("/user/")) return "User Details";
  if (pathname.includes("/users/deleted")) return "Deleted Users";
  if (pathname.includes("/users")) return "Manage Users";
  if (pathname.includes("/transactions")) return "Transactions Ledger";
  if (pathname.includes("/payments")) return "Payments Record";
  if (pathname.includes("/referrals")) return "Referrals Network";
  if (pathname.includes("/bonuses")) return "Bonuses";
  if (pathname.includes("/settings")) return "Settings";
  if (pathname.includes("/markets")) return "Markets";
  if (pathname.includes("/declare-result")) return "Declare Result";
  if (pathname.includes("/bids")) return "Bids";
  if (pathname.includes("/results")) return "Results";
  if (pathname.startsWith("/game-rates/")) return "Game Rate Details";
  if (pathname.includes("/game-rates")) return "Game Rates";
  return "Admin Console";
}

export function AdminNavbar({ onMenuToggle }: { onMenuToggle: () => void }) {
  const pathname = usePathname();
  const { executeAsync: execLogout, isExecuting } =
    useAction(adminLogoutAction);

  const handleSignOut = async () => {
    await execLogout();
    useAdminAuthStore.getState().clearSession();
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 max-h-16 min-h-16 w-full shrink-0 items-center justify-between border-b border-border/60 bg-card/85 px-4 backdrop-blur-md sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          onClick={onMenuToggle}
          className="md:hidden"
          aria-label="Open sidebar"
        >
          <IconMenu2 className="size-5" />
        </Button>
        <Link
          href="/"
          className="shrink-0 md:hidden"
        >
          <div className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border/70 bg-card/60 p-1 backdrop-blur-xs">
            <img
              src={logo.src}
              alt={siteConfig.name}
              width={40}
              height={40}
              decoding="async"
              className="size-full object-contain"
            />
          </div>
        </Link>
        <h2 className="truncate font-heading text-sm font-bold text-foreground sm:text-base">
          {getSectionTitle(pathname)}
        </h2>
      </div>

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={handleSignOut}
        disabled={isExecuting}
        className="h-8 shrink-0 gap-1.5 px-2.5 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
      >
        <IconLogout className="size-3.5" />
        <span className="hidden sm:inline">Sign Out</span>
      </Button>
    </header>
  );
}

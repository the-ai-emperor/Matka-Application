"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAction } from "next-safe-action/hooks";
import { IconLogout, IconMenu2 } from "@tabler/icons-react";
import { useAuthStore } from "@repo/auth/stores/auth-store";
import { siteConfig } from "@repo/config";
import logo from "@repo/config/logo.png";
import { Button } from "@repo/ui/components/ui/button";
import { logoutAction } from "@/features/auth/actions/auth.actions";

function getSectionTitle(pathname: string): string {
  if (pathname === "/admin") return "Dashboard Overview";
  if (pathname.startsWith("/admin/user/")) return "User Details";
  if (pathname.includes("/users/deleted")) return "Deleted Users";
  if (pathname.includes("/users")) return "Manage Users";
  if (pathname.includes("/transactions")) return "Transactions Ledger";
  if (pathname.includes("/payments")) return "Payments Record";
  if (pathname.includes("/referrals")) return "Referrals Network";
  if (pathname.includes("/bonuses")) return "Bonuses";
  if (pathname.includes("/settings")) return "Settings";
  if (pathname.includes("/main-market/mechanics"))
    return "Main Market Mechanics";
  if (pathname.includes("/main-market/declare-result")) return "Result Declare";
  if (pathname.includes("/main-market/bids")) return "Main Market Bids";
  if (pathname.includes("/main-market/results")) return "Main Market Results";
  if (pathname.includes("/main-market/game-rates"))
    return "Main Market Rates";
  if (pathname.includes("/own-market/mechanics")) return "Own Market Mechanics";
  if (pathname.includes("/own-market/bids")) return "Own Market Bids";
  if (pathname.includes("/own-market/results")) return "Own Market Results";
  if (pathname.includes("/own-market/game-rates")) return "Own Market Rates";
  if (pathname.includes("/bids")) return "All Bids";
  return "Admin Console";
}

export function AdminNavbar({ onMenuToggle }: { onMenuToggle: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const clearSession = useAuthStore((state) => state.clearSession);
  const { executeAsync: execLogout, isExecuting } = useAction(logoutAction);

  const handleSignOut = async () => {
    await execLogout();
    clearSession();
    router.replace("/login");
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
        <Link href="/admin" className="shrink-0 md:hidden">
          <div className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border/70 bg-card/60 p-1 backdrop-blur-xs">
            <img
              src={logo.src}
              alt={siteConfig.name}
              className="size-full object-contain"
            />
          </div>
        </Link>
        <h2 className="truncate font-heading text-sm font-bold text-foreground sm:text-base">
          {getSectionTitle(pathname)}
        </h2>
      </div>

      <Button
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


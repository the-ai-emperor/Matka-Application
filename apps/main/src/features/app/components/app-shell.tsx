"use client";

import * as React from "react";
import { AppBottomNav } from "./app-bottom-nav";
import { AppNavbar } from "./app-navbar";

export function AppShell({
  children,
  lowBalanceThreshold = 100,
}: {
  children: React.ReactNode;
  lowBalanceThreshold?: number;
}) {
  return (
    <div className="flex h-[100dvh] w-full overflow-hidden bg-background text-foreground selection:bg-primary/20">
      <div className="flex h-full max-w-full min-w-0 flex-1 flex-col overflow-x-hidden overflow-y-auto">
        <AppNavbar lowBalanceThreshold={lowBalanceThreshold} />
        <main className="flex w-full max-w-full flex-1 flex-col px-3 py-4 pb-24 sm:px-4 md:px-6">
          <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-3">
            {children}
          </div>
        </main>
      </div>
      <AppBottomNav />
    </div>
  );
}

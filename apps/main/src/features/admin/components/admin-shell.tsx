"use client";

import * as React from "react";
import { AdminNavbar } from "./admin-navbar";
import { AdminSidebar } from "./admin-sidebar";

export function AdminShell({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background text-foreground">
      <AdminSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex h-full min-w-0 max-w-full flex-1 flex-col overflow-x-hidden overflow-y-auto">
        <AdminNavbar onMenuToggle={() => setSidebarOpen((prev) => !prev)} />
        <main className="mx-auto flex w-full min-w-0 max-w-7xl flex-1 flex-col gap-4 px-3 pt-3 pb-8 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}


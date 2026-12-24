import * as React from "react";
import { MainAppShellLoader } from "@/features/app/components/main-app-shell-loader";

export default function AppProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <MainAppShellLoader>{children}</MainAppShellLoader>;
}

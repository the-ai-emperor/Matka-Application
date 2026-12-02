import * as React from "react";
import { DefaultAuthLink, type AuthLinkComponent } from "./auth-link";

export interface AuthLayoutShellProps {
  appName: string;
  subtitle?: string;
  logoSrc: string;
  homeHref?: string;
  footerNote?: string;
  LinkComponent?: AuthLinkComponent;
  children: React.ReactNode;
}

export function AuthLayoutShell({
  appName,
  subtitle,
  logoSrc,
  homeHref = "/",
  footerNote,
  LinkComponent = DefaultAuthLink,
  children,
}: AuthLayoutShellProps) {
  return (
    <div className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-gradient-to-b from-background via-background/95 to-muted/30 px-4 py-8 sm:px-6 lg:px-8">
      {/* Ambient brand logo watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 flex select-none items-center justify-center overflow-hidden"
      >
        <div className="relative size-[360px] scale-110 opacity-[0.09] drop-shadow-2xl transition-opacity sm:size-[560px] md:size-[720px] dark:opacity-[0.07]">
          <img
            src={logoSrc}
            alt=""
            className="size-full object-contain"
          />
        </div>
      </div>

      {/* Subtle background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80"
      >
        <div className="relative left-[calc(50%-11rem)] aspect-1155/678 w-144.5 -translate-x-1/2 rotate-30 bg-gradient-to-tr from-primary/20 to-accent/30 opacity-40 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]" />
      </div>

      {/* Brand header */}
      <header className="relative z-10 mx-auto flex w-full max-w-md flex-col items-center justify-center pt-2 pb-6 text-center">
        <LinkComponent
          href={homeHref}
          className="group flex flex-col items-center gap-3.5 transition-transform active:scale-95"
        >
          <div className="relative flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border/80 bg-card/85 p-3 shadow-xl shadow-primary/10 backdrop-blur-md transition-all group-hover:scale-105 group-hover:border-primary/50 sm:size-28">
            <img
              src={logoSrc}
              alt={appName}
              className="size-full object-contain"
            />
          </div>
          <div className="flex flex-col items-center">
            <span className="font-heading text-2xl font-black tracking-tight text-foreground sm:text-3xl">
              {appName}
            </span>
            {subtitle ? (
              <span className="mt-0.5 text-[11px] font-bold tracking-widest text-muted-foreground uppercase">
                {subtitle}
              </span>
            ) : null}
          </div>
        </LinkComponent>
      </header>

      {/* Main content */}
      <main className="relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-2">
        {children}
      </main>

      {/* Minimal footer */}
      <footer className="relative z-10 mx-auto mt-8 w-full max-w-md text-center text-xs text-muted-foreground">
        <p>
          © {new Date().getFullYear()} {appName}. All rights reserved.
        </p>
        {footerNote ? (
          <p className="mt-1 text-[11px] text-muted-foreground/80">
            {footerNote}
          </p>
        ) : null}
      </footer>
    </div>
  );
}

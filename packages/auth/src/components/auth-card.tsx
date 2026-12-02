"use client";

import * as React from "react";
import {
  IconAlertCircle,
  IconBrandWhatsapp,
  IconCheck,
} from "@tabler/icons-react";
import { siteConfig } from "@repo/config";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/ui/card";
import { cn } from "@repo/ui/lib/utils";

export interface AuthCardProps {
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  errorMessage?: string | null;
  successMessage?: string | null;
  showWhatsAppSupport?: boolean;
  whatsappHref?: string;
  className?: string;
}

export function AuthCard({
  title,
  description,
  children,
  footer,
  errorMessage,
  successMessage,
  showWhatsAppSupport = true,
  whatsappHref = siteConfig.links.whatsapp,
  className,
}: AuthCardProps) {
  return (
    <Card
      className={cn(
        "w-full border-border/70 shadow-lg backdrop-blur-sm",
        className,
      )}
    >
      <CardHeader className="pb-2 text-center">
        <CardTitle className="font-heading text-xl font-bold tracking-tight sm:text-2xl">
          {title}
        </CardTitle>
        {description ? (
          <CardDescription className="text-sm text-muted-foreground">
            {description}
          </CardDescription>
        ) : null}
      </CardHeader>

      <CardContent className="flex flex-col gap-4 pt-2">
        {errorMessage ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs font-medium text-destructive sm:text-sm"
          >
            <IconAlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
            <p className="flex-1 leading-snug">{errorMessage}</p>
          </div>
        ) : null}

        {successMessage ? (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-lg border border-primary/30 bg-primary/10 p-3 text-xs font-medium text-primary sm:text-sm"
          >
            <IconCheck className="mt-0.5 size-4 shrink-0 text-primary" />
            <p className="flex-1 leading-snug">{successMessage}</p>
          </div>
        ) : null}

        {children}
      </CardContent>

      {footer || (showWhatsAppSupport && whatsappHref) ? (
        <CardFooter className="flex flex-col gap-2.5 border-t border-border/50 pt-3 text-center text-xs text-muted-foreground sm:text-sm">
          {footer}
          or
          {showWhatsAppSupport && whatsappHref ? (
            <div className="w-full pt-1">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-600 shadow-2xs transition-all hover:bg-emerald-500/15 dark:text-emerald-400"
              >
                <IconBrandWhatsapp className="size-4 shrink-0 text-emerald-600 transition-transform group-hover:scale-110 dark:text-emerald-400" />
                <span>Facing issues? Chat on WhatsApp</span>
              </a>
            </div>
          ) : null}
        </CardFooter>
      ) : null}
    </Card>
  );
}

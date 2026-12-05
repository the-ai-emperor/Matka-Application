"use client";

import Link from "next/link";
import { IconArrowRight } from "@tabler/icons-react";
import { cn } from "@repo/ui/lib/utils";

export interface NotFoundScreenProps {
  title?: string;
  description?: string;
  homeHref?: string;
  homeLabel?: string;
  className?: string;
}

export function NotFoundScreen({
  title = "Page Not Found",
  description = "The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.",
  homeHref = "/",
  homeLabel = "Return Home",
  className,
}: NotFoundScreenProps) {
  return (
    <div
      className={cn(
        "flex min-h-[70vh] flex-col items-center justify-center bg-background px-4 text-center",
        className,
      )}
    >
      <h1 className="mb-4 font-heading text-8xl font-bold text-accent-foreground md:text-9xl">
        404
      </h1>
      <h2 className="mb-4 font-heading text-3xl font-bold text-foreground md:text-4xl">
        {title}
      </h2>
      <p className="mx-auto mb-8 max-w-md text-lg text-muted-foreground">
        {description}
      </p>
      <Link
        href={homeHref}
        className="inline-flex items-center gap-2 rounded-full bg-primary px-8 py-3 font-medium text-primary-foreground shadow-md transition-transform hover:-translate-y-0.5 hover:bg-primary/90"
      >
        <span>{homeLabel}</span>
        <IconArrowRight className="size-5" />
      </Link>
    </div>
  );
}


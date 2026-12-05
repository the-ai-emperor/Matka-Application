"use client";

import * as React from "react";
import Link from "next/link";
import { IconAlertTriangle } from "@tabler/icons-react";
import { cn } from "@repo/ui/lib/utils";

export interface ErrorScreenProps {
  error?: Error & { digest?: string };
  reset?: () => void;
  title?: string;
  description?: string;
  homeHref?: string;
  homeLabel?: string;
  className?: string;
}

export function ErrorScreen({
  error,
  reset,
  title = "Something went wrong!",
  description = "An unexpected error occurred. Please try again or return to the home page.",
  homeHref = "/",
  homeLabel = "Return Home",
  className,
}: ErrorScreenProps) {
  React.useEffect(() => {
    if (error) {
      console.error("Application Error:", error);
    }
  }, [error]);

  return (
    <div
      className={cn(
        "flex min-h-[70vh] flex-col items-center justify-center bg-background px-4 text-center",
        className,
      )}
    >
      <div className="mb-6 flex size-20 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <IconAlertTriangle className="size-10" />
      </div>
      <h2 className="mb-4 font-heading text-3xl font-bold text-foreground md:text-4xl">
        {title}
      </h2>
      <p className="mx-auto mb-8 max-w-md text-lg text-muted-foreground">
        {description}
      </p>
      <div className="flex flex-col gap-4 sm:flex-row">
        {reset ? (
          <button
            type="button"
            onClick={() => reset()}
            className="cursor-pointer rounded-full bg-primary px-8 py-3 font-medium text-primary-foreground shadow-md transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
        ) : null}
        <Link
          href={homeHref}
          className="rounded-full border-2 border-primary px-8 py-3 font-medium text-primary shadow-sm transition-colors hover:bg-primary hover:text-primary-foreground"
        >
          {homeLabel}
        </Link>
      </div>
    </div>
  );
}


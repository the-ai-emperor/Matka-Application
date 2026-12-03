"use client";

import * as React from "react";
import { IconAlertCircle, IconArrowLeft } from "@tabler/icons-react";
import { Button } from "@repo/ui/components/ui/button";

export function ResultNotFoundState({ onBack }: { onBack: () => void }) {
  return (
    <div className="space-y-6">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onBack}
        className="h-8 cursor-pointer gap-1.5 text-xs"
      >
        <IconArrowLeft className="size-3.5" />
        <span>Back</span>
      </Button>

      <div className="space-y-3 rounded-xl border border-border/70 bg-card p-8 text-center shadow-2xs">
        <IconAlertCircle className="mx-auto size-8 text-muted-foreground" />
        <h3 className="text-sm font-bold text-foreground">
          Result Record Not Found
        </h3>
        <p className="text-xs text-muted-foreground">
          The requested market result does not exist or has been removed.
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={onBack}
          className="mt-2 cursor-pointer gap-1 text-xs font-semibold"
        >
          Back to Overview
        </Button>
      </div>
    </div>
  );
}

export function ResultDateEmptyCard({
  marketName,
  date,
}: {
  marketName: string;
  date: string;
}) {
  return (
    <div className="space-y-1 rounded-xl border border-dashed bg-card p-6 text-center">
      <p className="text-xs text-muted-foreground">
        No result declared for {marketName} on {date}.
      </p>
    </div>
  );
}


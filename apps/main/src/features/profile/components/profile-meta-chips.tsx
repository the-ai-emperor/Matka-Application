"use client";

import * as React from "react";
import {
  IconCalendar,
  IconCheck,
  IconCopy,
  IconHash,
} from "@tabler/icons-react";

export interface ProfileMetaChipsProps {
  joinDate: string;
  userId: string;
}

export function ProfileMetaChips({ joinDate, userId }: ProfileMetaChipsProps) {
  const [copiedId, setCopiedId] = React.useState(false);

  const handleCopyId = () => {
    navigator.clipboard.writeText(userId);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  return (
    <div className="grid grid-cols-2 gap-2 pt-3 text-xs">
      <div className="flex items-center gap-2 rounded-xl border border-border/40 bg-background/50 p-2">
        <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <IconCalendar className="size-3.5" />
        </div>
        <div className="min-w-0">
          <span className="block text-[10px] leading-tight text-muted-foreground">
            Joined Date
          </span>
          <span className="block truncate text-xs font-semibold text-foreground">
            {joinDate}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-xl border border-border/40 bg-background/50 p-2">
        <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <IconHash className="size-3.5" />
        </div>
        <div className="min-w-0 flex-1">
          <span className="block text-[10px] leading-tight text-muted-foreground">
            Player ID
          </span>
          <button
            type="button"
            onClick={handleCopyId}
            className="flex cursor-pointer items-center gap-1 truncate text-left font-mono text-xs font-semibold text-foreground transition-colors hover:text-primary"
          >
            <span>#{userId.slice(0, 8)}</span>
            {copiedId ? (
              <IconCheck className="size-2.5 shrink-0 text-emerald-500" />
            ) : (
              <IconCopy className="size-2.5 shrink-0 text-muted-foreground" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}


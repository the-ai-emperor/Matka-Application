"use client";

import * as React from "react";
import { IconTrophy } from "@tabler/icons-react";
import {
  getSynchronizedWinnings,
  type LiveWinningItem,
} from "../lib/live-winnings-data";

function formatCurrency(val: number): string {
  return "₹" + val.toLocaleString("en-IN");
}

function subscribeToTime(callback: () => void) {
  const interval = setInterval(callback, 3000);
  return () => clearInterval(interval);
}

function getTimeSnapshot(): number {
  return Math.floor(Date.now() / 3000);
}

function getServerTimeSnapshot(): number {
  return 0;
}

export function LiveWinningsTicker() {
  const timeTick = React.useSyncExternalStore(
    subscribeToTime,
    getTimeSnapshot,
    getServerTimeSnapshot,
  );

  const winnings: LiveWinningItem[] = React.useMemo(() => {
    return getSynchronizedWinnings(20, timeTick * 3000);
  }, [timeTick]);

  const marqueeRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (marqueeRef.current) {
      const offsetSec = ((Date.now() % 40000) / 1000).toFixed(2);
      marqueeRef.current.style.animationDelay = `-${offsetSec}s`;
    }
  }, []);

  return (
    <div className="relative flex items-center gap-2 overflow-hidden rounded-xl border-2 border-border/80 bg-linear-to-r from-emerald-500/10 via-card to-emerald-500/5 px-2.5 py-2 shadow-xs select-none">
      <div className="z-10 flex shrink-0 items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/15 px-2 py-1 text-[11px] font-bold tracking-wide text-emerald-600 backdrop-blur-xs dark:text-emerald-400">
        <span className="relative flex size-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
        </span>
        <IconTrophy className="size-3 text-emerald-600 dark:text-emerald-400" />
        <span className="hidden text-[10px] font-extrabold tracking-wider uppercase sm:inline">
          Live Wins
        </span>
      </div>

      <div className="relative flex-1 overflow-hidden mask-[linear-gradient(to_right,transparent,black_4%,black_96%,transparent)]">
        <div
          ref={marqueeRef}
          className="animate-marquee gap-3 py-0.5"
        >
          {[...winnings, ...winnings].map((item, idx) => (
            <div
              key={`${item.id}-${idx}`}
              className="flex shrink-0 items-center gap-2 rounded-full border border-border/60 bg-card/80 px-2.5 py-1 text-xs shadow-2xs backdrop-blur-xs"
            >
              <div className="flex size-5 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-primary/80 to-emerald-600 text-[10px] font-bold text-white shadow-2xs">
                {item.userName.charAt(0).toUpperCase()}
              </div>

              <span className="text-[11px] font-semibold tracking-tight text-foreground">
                {item.userName}
              </span>

              <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                +{formatCurrency(item.amount)}
              </span>

              <span className="text-[9px] font-medium text-muted-foreground/80">
                {item.timeAgo}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

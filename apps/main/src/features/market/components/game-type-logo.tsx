"use client";

import { cn } from "@repo/ui/lib/utils";

export interface GameTypeLogoProps {
  gameType: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function GameTypeLogo({
  gameType,
  className,
  size = "md",
}: GameTypeLogoProps) {
  const sizeClasses = {
    sm: "size-8 text-[10px]",
    md: "size-10 text-xs",
    lg: "size-12 text-sm",
  }[size];

  switch (gameType) {
    case "single_ank":
      return (
        <div
          className={cn(
            "relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 font-black text-white shadow-xs ring-1 shadow-amber-500/25 ring-white/15",
            sizeClasses,
            className,
          )}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="absolute inset-0 size-full opacity-20"
          >
            <circle
              cx="12"
              cy="12"
              r="9"
              strokeDasharray="2 2"
            />
          </svg>
          <span className="z-10 font-mono font-black tracking-tighter drop-shadow-xs">
            1
          </span>
        </div>
      );
    case "jodi":
      return (
        <div
          className={cn(
            "relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 font-black text-white shadow-xs ring-1 shadow-indigo-500/25 ring-white/15",
            sizeClasses,
            className,
          )}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="absolute inset-0 size-full opacity-20"
          >
            <rect
              x="3"
              y="3"
              width="18"
              height="18"
              rx="4"
            />
          </svg>
          <span className="z-10 font-mono font-black tracking-tighter drop-shadow-xs">
            00
          </span>
        </div>
      );
    case "single_panna":
      return (
        <div
          className={cn(
            "relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 font-black text-white shadow-xs ring-1 shadow-emerald-500/25 ring-white/15",
            sizeClasses,
            className,
          )}
        >
          <span className="z-10 font-mono font-black tracking-tighter drop-shadow-xs">
            SP
          </span>
        </div>
      );
    case "double_panna":
      return (
        <div
          className={cn(
            "relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-cyan-500 to-blue-700 font-black text-white shadow-xs ring-1 shadow-cyan-500/25 ring-white/15",
            sizeClasses,
            className,
          )}
        >
          <span className="z-10 font-mono font-black tracking-tighter drop-shadow-xs">
            DP
          </span>
        </div>
      );
    case "triple_panna":
      return (
        <div
          className={cn(
            "relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-purple-500 to-fuchsia-700 font-black text-white shadow-xs ring-1 shadow-purple-500/25 ring-white/15",
            sizeClasses,
            className,
          )}
        >
          <span className="z-10 font-mono font-black tracking-tighter drop-shadow-xs">
            TP
          </span>
        </div>
      );
    case "half_sangam":
      return (
        <div
          className={cn(
            "relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-orange-500 to-amber-700 font-black text-white shadow-xs ring-1 shadow-orange-500/25 ring-white/15",
            sizeClasses,
            className,
          )}
        >
          <span className="z-10 font-mono font-black tracking-tighter drop-shadow-xs">
            HS
          </span>
        </div>
      );
    case "full_sangam":
      return (
        <div
          className={cn(
            "relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-rose-500 to-red-700 font-black text-white shadow-xs ring-1 shadow-rose-500/25 ring-white/15",
            sizeClasses,
            className,
          )}
        >
          <span className="z-10 font-mono font-black tracking-tighter drop-shadow-xs">
            FS
          </span>
        </div>
      );
    default:
      return (
        <div
          className={cn(
            "relative flex shrink-0 items-center justify-center rounded-xl bg-primary font-black text-primary-foreground shadow-xs",
            sizeClasses,
            className,
          )}
        >
          <span className="font-mono font-black tracking-tighter">?</span>
        </div>
      );
  }
}

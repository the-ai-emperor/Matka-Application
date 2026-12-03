import type {
  BetSession,
  GameType,
  WinningStatus,
} from "@repo/markets/types";

export const GAME_OPTIONS: { value: GameType | "all"; label: string }[] = [
  { value: "all", label: "All Games" },
  { value: "single_ank", label: "Single Ank" },
  { value: "jodi", label: "Jodi Digit" },
  { value: "single_panna", label: "Single Panna" },
  { value: "double_panna", label: "Double Panna" },
  { value: "triple_panna", label: "Triple Panna" },
  { value: "half_sangam", label: "Half Sangam" },
  { value: "full_sangam", label: "Full Sangam" },
];

export const STATUS_OPTIONS: { value: WinningStatus | "all"; label: string }[] =
  [
    { value: "all", label: "All Statuses" },
    { value: "pending", label: "Pending" },
    { value: "win", label: "Win" },
    { value: "lost", label: "Lost" },
    { value: "refunded", label: "Refunded" },
    { value: "cancelled", label: "Cancelled" },
  ];

export const SESSION_OPTIONS: { value: BetSession | "all"; label: string }[] = [
  { value: "all", label: "All Sessions" },
  { value: "open", label: "Open" },
  { value: "close", label: "Close" },
];


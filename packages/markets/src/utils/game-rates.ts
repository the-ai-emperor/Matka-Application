import type { GameRate, StandardGameDef } from "../types";

export const STANDARD_GAMES: StandardGameDef[] = [
  { type: "single_ank", name: "Single Ank", defaultBase: 1, defaultRate: 10 },
  { type: "jodi", name: "Jodi Digit", defaultBase: 1, defaultRate: 100 },
  {
    type: "single_panna",
    name: "Single Panna",
    defaultBase: 1,
    defaultRate: 150,
  },
  {
    type: "double_panna",
    name: "Double Panna",
    defaultBase: 1,
    defaultRate: 300,
  },
  {
    type: "triple_panna",
    name: "Triple Panna",
    defaultBase: 1,
    defaultRate: 800,
  },
  {
    type: "half_sangam",
    name: "Half Sangam",
    defaultBase: 1,
    defaultRate: 1400,
  },
  {
    type: "full_sangam",
    name: "Full Sangam",
    defaultBase: 1,
    defaultRate: 10000,
  },
];

const GAME_TYPE_SORT_INDEX: Record<string, number> = {
  single_ank: 1,
  singleank: 1,
  "single ank": 1,
  jodi: 2,
  jodi_digit: 2,
  "jodi digit": 2,
  single_panna: 3,
  singlepanna: 3,
  "single panna": 3,
  double_panna: 4,
  doublepanna: 4,
  "double panna": 4,
  triple_panna: 5,
  triplepanna: 5,
  "triple panna": 5,
  half_sangam: 6,
  halfsangam: 6,
  "half sangam": 6,
  full_sangam: 7,
  fullsangam: 7,
  "full sangam": 7,
};

export function getGameName(gameType: string): string {
  switch (gameType) {
    case "single_ank":
      return "Single Ank";
    case "jodi":
      return "Jodi";
    case "single_panna":
      return "Single Panna";
    case "double_panna":
      return "Double Panna";
    case "triple_panna":
      return "Triple Panna";
    case "half_sangam":
      return "Half Sangam";
    case "full_sangam":
      return "Full Sangam";
    default:
      return gameType
        .split("_")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");
  }
}

export function getGameTypeSortIndex(gameType?: string | null): number {
  if (!gameType) return 999;
  const key = gameType
    .toLowerCase()
    .trim()
    .replace(/[\s-]+/g, "_");
  return GAME_TYPE_SORT_INDEX[key] ?? 999;
}

export function getEffectiveMultiplier(base: number, rate: number): number {
  if (!base || base <= 0) return 0;
  return Number((rate / base).toFixed(2));
}

export function compareGameRates(a: GameRate, b: GameRate): number {
  const indexA = getGameTypeSortIndex(a.gameType);
  const indexB = getGameTypeSortIndex(b.gameType);

  if (indexA !== indexB) {
    return indexA - indexB;
  }

  if (indexA === 999) {
    const typeCmp = a.gameType.localeCompare(b.gameType);
    if (typeCmp !== 0) return typeCmp;
  }

  const hasMarketA = Boolean(a.marketId);
  const hasMarketB = Boolean(b.marketId);

  if (!hasMarketA && hasMarketB) return -1;
  if (hasMarketA && !hasMarketB) return 1;

  if (hasMarketA && hasMarketB) {
    const nameA = a.marketName || "";
    const nameB = b.marketName || "";
    const nameCmp = nameA.localeCompare(nameB);
    if (nameCmp !== 0) return nameCmp;
  }

  return a.rateValue - b.rateValue;
}

export function sortGameRates(rates: GameRate[]): GameRate[] {
  return [...rates].sort(compareGameRates);
}

const IN_NUM_FMT = new Intl.NumberFormat("en-IN");

export function formatIndianNumber(num: number): string {
  return IN_NUM_FMT.format(num);
}

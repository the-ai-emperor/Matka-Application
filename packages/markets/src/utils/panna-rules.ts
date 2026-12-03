import type { GameType } from "../types";

export const DOMAIN_DIGIT_ORDER = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0] as const;
export const DOMAIN_RANK: Record<string, number> = {
  "1": 0,
  "2": 1,
  "3": 2,
  "4": 3,
  "5": 4,
  "6": 5,
  "7": 6,
  "8": 7,
  "9": 8,
  "0": 9,
};
export const DOMAIN_DIGIT_STRINGS = [
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "0",
] as const;

export const ALL_ANKS = [
  "0",
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
] as const;
export const EVEN_ANKS = ["0", "2", "4", "6", "8"] as const;
export const ODD_ANKS = ["1", "3", "5", "7", "9"] as const;

export const PANNA_TABS = [
  "ALL",
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "0",
] as const;

export type PannaTab = (typeof PANNA_TABS)[number];

export const JODI_BRACKETS = [
  "ALL",
  "00s",
  "10s",
  "20s",
  "30s",
  "40s",
  "50s",
  "60s",
  "70s",
  "80s",
  "90s",
] as const;

export type JodiBracket = (typeof JODI_BRACKETS)[number];

export const BET_AMOUNT_PRESETS = [10, 50, 100, 200, 500, 1000] as const;

export function getPannaAnk(panna: string): number {
  const digits = panna.split("").map(Number);
  const sum = digits.reduce(
    (acc, digit) => acc + (Number.isNaN(digit) ? 0 : digit),
    0,
  );
  return sum % 10;
}

export function getPannaType(
  panna: string,
): "single_panna" | "double_panna" | "triple_panna" {
  const [a, b, c] = panna.split("");
  if (a === b && b === c) return "triple_panna";
  if (a === b || b === c || a === c) return "double_panna";
  return "single_panna";
}

function generateCanonicalPannas(): {
  single: string[];
  double: string[];
  triple: string[];
  all: string[];
} {
  const single: string[] = [];
  const double: string[] = [];
  const triple: string[] = [];

  for (let i = 0; i < DOMAIN_DIGIT_ORDER.length; i++) {
    for (let j = i; j < DOMAIN_DIGIT_ORDER.length; j++) {
      for (let k = j; k < DOMAIN_DIGIT_ORDER.length; k++) {
        const panna = `${DOMAIN_DIGIT_ORDER[i]}${DOMAIN_DIGIT_ORDER[j]}${DOMAIN_DIGIT_ORDER[k]}`;
        const kind = getPannaType(panna);
        if (kind === "single_panna") {
          single.push(panna);
        } else if (kind === "double_panna") {
          double.push(panna);
        } else {
          triple.push(panna);
        }
      }
    }
  }

  return {
    single,
    double,
    triple,
    all: [...single, ...double, ...triple],
  };
}

const GENERATED_PANNAS = generateCanonicalPannas();

export const ALL_SINGLE_PANNAS: readonly string[] = GENERATED_PANNAS.single;
export const ALL_DOUBLE_PANNAS: readonly string[] = GENERATED_PANNAS.double;
export const ALL_TRIPLE_PANNAS: readonly string[] = GENERATED_PANNAS.triple;
export const ALL_220_PANNAS: readonly string[] = GENERATED_PANNAS.all;

const VALID_PANNA_SET: ReadonlySet<string> = new Set(ALL_220_PANNAS);

export function canonicalizePanna(raw: string): string {
  if (!/^[0-9]{3}$/.test(raw)) return raw;
  return raw
    .split("")
    .sort((a, b) => (DOMAIN_RANK[a] ?? 0) - (DOMAIN_RANK[b] ?? 0))
    .join("");
}

export function isCanonicalPanna(raw: string): boolean {
  return VALID_PANNA_SET.has(raw);
}

export function getPannasByAnk(
  pannas: readonly string[],
  tab: PannaTab,
): string[] {
  if (tab === "ALL") return [...pannas];
  return pannas.filter((panna) => String(getPannaAnk(panna)) === tab);
}

export const ALL_JODIS: readonly string[] = Array.from(
  { length: 100 },
  (_, i) => String(i).padStart(2, "0"),
);

export const JODI_DOUBLETS: ReadonlySet<string> = new Set([
  "00",
  "11",
  "22",
  "33",
  "44",
  "55",
  "66",
  "77",
  "88",
  "99",
]);

export function getJodisByBracket(bracket: JodiBracket): string[] {
  if (bracket === "ALL") return [...ALL_JODIS];
  const prefix = bracket[0] ?? "0";
  return ALL_JODIS.filter((jodi) => jodi.startsWith(prefix));
}

export const GAME_TIMING_COPY: Record<
  GameType,
  { closedLabel: string; sessionRule: string }
> = {
  single_ank: {
    closedLabel: "Closed for Today",
    sessionRule: "Accepting Open & Close sessions",
  },
  jodi: {
    closedLabel: "Closed (Market Open)",
    sessionRule: "Available before Open time only",
  },
  single_panna: {
    closedLabel: "Closed for Today",
    sessionRule: "Accepting Open & Close sessions",
  },
  double_panna: {
    closedLabel: "Closed for Today",
    sessionRule: "Accepting Open & Close sessions",
  },
  triple_panna: {
    closedLabel: "Closed for Today",
    sessionRule: "Accepting Open & Close sessions",
  },
  half_sangam: {
    closedLabel: "Closed (Market Open)",
    sessionRule: "Available before Open time only",
  },
  full_sangam: {
    closedLabel: "Closed (Market Open)",
    sessionRule: "Available before Open time only",
  },
};

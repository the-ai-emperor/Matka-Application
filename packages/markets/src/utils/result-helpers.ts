import type {
  BetSession,
  GameType,
  MarketResult,
  MarketResultSummary,
  PreviewSimulatedStatus,
  ResultStatus,
} from "../types";
import { getPannaAnk } from "./panna-rules";

export function computeResultStatus(
  result?: Pick<MarketResult, "halfResultAt" | "fullResultAt"> | null,
): ResultStatus {
  if (!result) return "pending";
  if (result.fullResultAt) return "full";
  if (result.halfResultAt) return "half";
  return "pending";
}

export function deriveResultDigits(
  openPanna?: string | null,
  closePanna?: string | null,
): {
  openDigit: string | null;
  closeDigit: string | null;
  jodi: string | null;
} {
  const validOpen = openPanna && /^\d{3}$/.test(openPanna) ? openPanna : null;
  const validClose =
    closePanna && /^\d{3}$/.test(closePanna) ? closePanna : null;

  const openDigit = validOpen ? String(getPannaAnk(validOpen)) : null;
  const closeDigit = validClose ? String(getPannaAnk(validClose)) : null;
  const jodi =
    openDigit !== null && closeDigit !== null
      ? `${openDigit}${closeDigit}`
      : null;

  return { openDigit, closeDigit, jodi };
}

export function formatResultString(
  result?:
    | (Pick<MarketResultSummary, "openPanna" | "closePanna"> & {
        openDigit?: string | null;
        closeDigit?: string | null;
      })
    | null,
): string {
  const openPanna =
    result?.openPanna && /^\d{3}$/.test(result.openPanna)
      ? result.openPanna
      : null;
  const closePanna =
    result?.closePanna && /^\d{3}$/.test(result.closePanna)
      ? result.closePanna
      : null;

  const openDigit =
    result?.openDigit ?? (openPanna ? String(getPannaAnk(openPanna)) : "*");
  const closeDigit =
    result?.closeDigit ?? (closePanna ? String(getPannaAnk(closePanna)) : "*");

  return `${openPanna ?? "***"}-${openDigit}${closeDigit}-${closePanna ?? "***"}`;
}

export function evaluateSimulatedBet(params: {
  gameType: GameType;
  session: BetSession | null;
  primaryOption: string;
  secondaryOption: string | null;
  openPanna?: string | null;
  closePanna?: string | null;
}): PreviewSimulatedStatus {
  const openPanna =
    params.openPanna && /^\d{3}$/.test(params.openPanna)
      ? params.openPanna
      : null;
  const closePanna =
    params.closePanna && /^\d{3}$/.test(params.closePanna)
      ? params.closePanna
      : null;
  const { openDigit, closeDigit, jodi } = deriveResultDigits(
    openPanna,
    closePanna,
  );

  if (params.session === "open" && params.gameType === "single_ank") {
    return openDigit && params.primaryOption === openDigit ? "win" : "lost";
  }

  if (
    params.session === "open" &&
    (params.gameType === "single_panna" ||
      params.gameType === "double_panna" ||
      params.gameType === "triple_panna")
  ) {
    return openPanna && params.primaryOption === openPanna ? "win" : "lost";
  }

  if (params.session === "close" && params.gameType === "single_ank") {
    if (!closeDigit) return "unknown";
    return params.primaryOption === closeDigit ? "win" : "lost";
  }

  if (
    params.session === "close" &&
    (params.gameType === "single_panna" ||
      params.gameType === "double_panna" ||
      params.gameType === "triple_panna")
  ) {
    if (!closePanna) return "unknown";
    return params.primaryOption === closePanna ? "win" : "lost";
  }

  if (params.gameType === "half_sangam") {
    if (!openPanna || !closePanna || !openDigit || !closeDigit) {
      return "unknown";
    }
    if (params.session === "open") {
      return params.primaryOption === openDigit &&
        params.secondaryOption === closePanna
        ? "win"
        : "lost";
    }
    if (params.session === "close") {
      return params.primaryOption === closeDigit &&
        params.secondaryOption === openPanna
        ? "win"
        : "lost";
    }
    return "unknown";
  }

  if (params.gameType === "jodi") {
    if (!jodi) return "unknown";
    return params.primaryOption === jodi ? "win" : "lost";
  }

  if (params.gameType === "full_sangam") {
    if (!openPanna || !closePanna) return "unknown";
    return params.primaryOption === openPanna &&
      params.secondaryOption === closePanna
      ? "win"
      : "lost";
  }

  return "unknown";
}


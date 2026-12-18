import type {
  PaymentStatus,
  TransactionKind,
  TransactionStatus,
} from "../types";

export const TRANSACTION_KIND_OPTIONS: {
  value: TransactionKind | "all" | "other";
  label: string;
}[] = [
  { value: "all", label: "All Types" },
  { value: "deposit", label: "Deposit" },
  { value: "withdrawal", label: "Withdrawal" },
  { value: "bet", label: "Bet" },
  { value: "bet_win", label: "Bet Win" },
  { value: "bet_refund", label: "Bet Refund" },
  { value: "settlement_add", label: "Settlement Add" },
  { value: "settlement_subtract", label: "Settlement Subtract" },
  { value: "bonus", label: "Bonus" },
  { value: "other", label: "Other (Bets & Adj.)" },
];

export const TRANSACTION_STATUS_OPTIONS: {
  value: TransactionStatus | "all";
  label: string;
}[] = [
  { value: "all", label: "All Statuses" },
  { value: "pending", label: "Pending" },
  { value: "success", label: "Success" },
  { value: "failed", label: "Failed" },
];

export const PAYMENT_STATUS_OPTIONS: {
  value: PaymentStatus | "all";
  label: string;
}[] = [
  { value: "all", label: "All Statuses" },
  { value: "captured", label: "Captured" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
  { value: "expired", label: "Expired" },
];

export const MXPAY_STATUS_MAP: Record<string, PaymentStatus> = {
  PENDING: "pending",
  TXN_SUCCESS: "captured",
  FAILED: "failed",
  EXPIRED: "expired",
};

export function formatRupeesNumber(amount: number): string {
  return Math.round(amount).toLocaleString("en-IN");
}

export function formatRupees(amount: number): string {
  return `₹${formatRupeesNumber(amount)}`;
}

export function isCreditTransaction(kind: TransactionKind): boolean {
  return (
    kind === "deposit" ||
    kind === "settlement_add" ||
    kind === "bet_win" ||
    kind === "bet_refund" ||
    kind === "bonus"
  );
}

export function getTransactionKindLabel(kind: TransactionKind): string {
  switch (kind) {
    case "deposit":
      return "Deposit";
    case "withdrawal":
      return "Withdrawal";
    case "bet":
      return "Bet Placed";
    case "bet_win":
      return "Bet Win";
    case "bet_refund":
      return "Bet Refund";
    case "settlement_add":
      return "Admin Credit";
    case "settlement_subtract":
      return "Admin Debit";
    case "bonus":
      return "Bonus";
  }
}

export function getTodayIstDateString(date: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const y = parts.find((p) => p.type === "year")?.value ?? "2026";
  const m = parts.find((p) => p.type === "month")?.value ?? "01";
  const d = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${y}-${m}-${d}`;
}

/** Converts IST calendar dates (YYYY-MM-DD) to exact UTC ISO bounds for PostgreSQL filtering. */
export function istDateToUtcRange(
  dateFrom?: string,
  dateTo?: string,
): { fromUtc?: Date; toUtc?: Date } {
  const fromUtc = dateFrom
    ? new Date(`${dateFrom}T00:00:00.000+05:30`)
    : undefined;
  const toUtc = dateTo ? new Date(`${dateTo}T23:59:59.999+05:30`) : undefined;

  return {
    fromUtc: fromUtc && !Number.isNaN(fromUtc.getTime()) ? fromUtc : undefined,
    toUtc: toUtc && !Number.isNaN(toUtc.getTime()) ? toUtc : undefined,
  };
}

/**
 * Resolves a direct WhatsApp chat URL from a configured `wa.me` link or
 * helpline phone number (defaulting 10-digit numbers to India `+91`).
 */
export function buildWhatsAppHref(link?: string, phone?: string): string {
  const trimmedLink = (link || "").trim();
  if (trimmedLink) {
    return /^https?:\/\//i.test(trimmedLink)
      ? trimmedLink
      : `https://${trimmedLink}`;
  }

  const cleanDigits = (phone || "").replace(/\D/g, "");
  if (!cleanDigits) return "";
  if (cleanDigits.length === 10) {
    return `https://wa.me/91${cleanDigits}`;
  }
  return `https://wa.me/${cleanDigits}`;
}

export function sanitizePaymentUrl(url: string | null | undefined): string {
  if (!url) return "";
  const trimmed = url.trim();
  if (!trimmed) return "";

  if (trimmed.startsWith("//")) {
    return `https:${trimmed}`;
  }

  if (/^http:\/\//i.test(trimmed)) {
    return trimmed.replace(/^http:\/\//i, "https://");
  }

  if (trimmed.startsWith("/")) {
    return `https://mxpay.vip${trimmed}`;
  }

  return trimmed;
}

export function getPaymentEmbedUrl(
  url: string | null | undefined,
  fallbackOrigin = "https://mxpay.vip",
): string {
  const safeUrl = sanitizePaymentUrl(url);
  if (!safeUrl) return "";

  try {
    const parsed = new URL(safeUrl, fallbackOrigin);
    parsed.protocol = "https:";
    parsed.searchParams.set("embed", "true");
    return parsed.toString();
  } catch {
    const sep = safeUrl.includes("?") ? "&" : "?";
    return `${safeUrl}${sep}embed=true`;
  }
}

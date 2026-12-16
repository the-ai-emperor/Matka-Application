export interface WalletBalanceBreakdown {
  readonly deposit: number;
  readonly withdrawal: number;
  readonly bet: number;
  readonly bet_win: number;
  readonly bet_refund: number;
  readonly settlement_add: number;
  readonly settlement_subtract: number;
  readonly bonus: number;
  readonly locked_balance: number;
}

export type WalletBalanceInput = {
  readonly [K in keyof WalletBalanceBreakdown]?: number | null;
};

const MAX_VALUE_CACHE_ENTRIES = 512;
const objectCache = new WeakMap<object, number>();
const valueCache = new Map<string, number>();

function toFiniteInt(value: unknown): number {
  const num = Number(value ?? 0);
  return Number.isFinite(num) ? num : 0;
}

/**
 * Computes net wallet balance from per-kind totals and `locked_balance`:
 * `bonus + deposit + bet_win + bet_refund + settlement_add - withdrawal - bet - settlement_subtract - locked_balance`.
 *
 * Memoized by object identity (`WeakMap`, assumes immutable wallet snapshots)
 * and a bounded value-key cache so repeated calls avoid recalculation.
 */
export function calculateWalletBalance(
  wallet?: WalletBalanceInput | null,
): number {
  if (!wallet) {
    return 0;
  }

  const cachedByRef = objectCache.get(wallet);
  if (cachedByRef !== undefined) {
    return cachedByRef;
  }

  const bonus = toFiniteInt(wallet.bonus);
  const deposit = toFiniteInt(wallet.deposit);
  const betWin = toFiniteInt(wallet.bet_win);
  const betRefund = toFiniteInt(wallet.bet_refund);
  const settlementAdd = toFiniteInt(wallet.settlement_add);
  const withdrawal = toFiniteInt(wallet.withdrawal);
  const bet = toFiniteInt(wallet.bet);
  const settlementSubtract = toFiniteInt(wallet.settlement_subtract);
  const lockedBalance = toFiniteInt(wallet.locked_balance);

  const key = `${bonus}|${deposit}|${betWin}|${betRefund}|${settlementAdd}|${withdrawal}|${bet}|${settlementSubtract}|${lockedBalance}`;
  const cachedByValue = valueCache.get(key);
  if (cachedByValue !== undefined) {
    objectCache.set(wallet, cachedByValue);
    return cachedByValue;
  }

  const balance =
    bonus +
    deposit +
    betWin +
    betRefund +
    settlementAdd -
    withdrawal -
    bet -
    settlementSubtract -
    lockedBalance;

  if (valueCache.size >= MAX_VALUE_CACHE_ENTRIES) {
    const oldestKey = valueCache.keys().next().value;
    if (oldestKey !== undefined) {
      valueCache.delete(oldestKey);
    }
  }

  valueCache.set(key, balance);
  objectCache.set(wallet, balance);
  return balance;
}

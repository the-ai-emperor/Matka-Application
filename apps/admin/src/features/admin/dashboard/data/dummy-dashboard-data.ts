import type {
  BetStats,
  Market,
  MarketBetWithDetails,
  MarketResult,
} from "@repo/markets/types";
import type { Transaction, TransactionStats } from "@repo/transactions/types";
import { getTodayIstDateString } from "@repo/transactions/utils";

export interface PendingMarketItem {
  market: Market;
  result: MarketResult | null;
  isHalfDeclared: boolean;
  isFullDeclared: boolean;
}

export interface DashboardPlatformExtras {
  settlementAdd: number;
  settlementSubtract: number;
  bonusGiven: number;
}

function makeIsoHoursAgo(hoursAgo: number): string {
  return new Date(Date.now() - hoursAgo * 3_600_000).toISOString();
}

function makeIsoDaysAgo(daysAgo: number, hourOffset = 10): string {
  const now = new Date();
  const target = new Date(
    now.getTime() - daysAgo * 86_400_000 - hourOffset * 3_600_000,
  );
  return target.toISOString();
}

export function createInitialDummyMarkets(): Market[] {
  const nowIso = new Date().toISOString();
  return [
    {
      id: "mkt-kalyan-morning",
      name: "Kalyan Morning",
      openingTime: "11:00",
      closingTime: "12:02",
      isActive: true,
      isHoliday: false,
      weeklyHolidays: [],
      isDeleted: false,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: "mkt-sridevi",
      name: "Sridevi",
      openingTime: "11:35",
      closingTime: "12:35",
      isActive: true,
      isHoliday: false,
      weeklyHolidays: [],
      isDeleted: false,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: "mkt-time-bazar",
      name: "Time Bazar",
      openingTime: "13:00",
      closingTime: "14:00",
      isActive: true,
      isHoliday: false,
      weeklyHolidays: [],
      isDeleted: false,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: "mkt-madhur-day",
      name: "Madhur Day",
      openingTime: "13:30",
      closingTime: "14:30",
      isActive: true,
      isHoliday: false,
      weeklyHolidays: [],
      isDeleted: false,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: "mkt-milan-day",
      name: "Milan Day",
      openingTime: "15:00",
      closingTime: "17:00",
      isActive: true,
      isHoliday: false,
      weeklyHolidays: [],
      isDeleted: false,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: "mkt-kalyan",
      name: "Kalyan",
      openingTime: "16:15",
      closingTime: "18:15",
      isActive: true,
      isHoliday: false,
      weeklyHolidays: ["sunday"],
      isDeleted: false,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: "mkt-main-bazar",
      name: "Main Bazar",
      openingTime: "21:40",
      closingTime: "23:55",
      isActive: true,
      isHoliday: false,
      weeklyHolidays: [],
      isDeleted: false,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];
}

export function createInitialDummyResults(): MarketResult[] {
  const today = getTodayIstDateString();
  const halfAt = makeIsoHoursAgo(2);
  const fullAt = makeIsoHoursAgo(4);

  return [
    {
      id: "res-kalyan-morning",
      marketId: "mkt-kalyan-morning",
      resultDate: today,
      openPanna: "148",
      closePanna: "359",
      openDigit: "3",
      closeDigit: "7",
      jodi: "37",
      halfResultAt: fullAt,
      fullResultAt: fullAt,
      createdAt: fullAt,
      updatedAt: fullAt,
    },
    {
      id: "res-sridevi",
      marketId: "mkt-sridevi",
      resultDate: today,
      openPanna: "249",
      closePanna: null,
      openDigit: "5",
      closeDigit: null,
      jodi: null,
      halfResultAt: halfAt,
      fullResultAt: null,
      createdAt: halfAt,
      updatedAt: halfAt,
    },
    {
      id: "res-time-bazar",
      marketId: "mkt-time-bazar",
      resultDate: today,
      openPanna: "560",
      closePanna: null,
      openDigit: "1",
      closeDigit: null,
      jodi: null,
      halfResultAt: halfAt,
      fullResultAt: null,
      createdAt: halfAt,
      updatedAt: halfAt,
    },
  ];
}

export function createInitialDummyTransactions(): Transaction[] {
  return [
    {
      id: "tx-dep-101",
      authId: "usr-rahul",
      amount: 5000,
      kind: "deposit",
      status: "pending",
      note: "UPI Ref: 634819204411",
      systemNote: null,
      refId: "634819204411",
      isAutomatic: false,
      createdAt: makeIsoHoursAgo(0.25),
      updatedAt: makeIsoHoursAgo(0.25),
      user: {
        id: "usr-rahul",
        name: "Rahul Sharma",
        phone: "9876543210",
        userType: "user",
        isActive: true,
      },
    },
    {
      id: "tx-dep-102",
      authId: "usr-vikram",
      amount: 2500,
      kind: "deposit",
      status: "pending",
      note: "PhonePe transfer",
      systemNote: null,
      refId: "634818991204",
      isAutomatic: false,
      createdAt: makeIsoHoursAgo(0.7),
      updatedAt: makeIsoHoursAgo(0.7),
      user: {
        id: "usr-vikram",
        name: "Vikram Patel",
        phone: "9820112233",
        userType: "user",
        isActive: true,
      },
    },
    {
      id: "tx-dep-103",
      authId: "usr-amit",
      amount: 10000,
      kind: "deposit",
      status: "success",
      note: "GPay instant deposit",
      systemNote: "Approved by Admin",
      refId: "634817004312",
      isAutomatic: true,
      createdAt: makeIsoHoursAgo(1.4),
      updatedAt: makeIsoHoursAgo(1.3),
      user: {
        id: "usr-amit",
        name: "Amit Verma",
        phone: "9811223344",
        userType: "user",
        isActive: true,
      },
    },
    {
      id: "tx-dep-104",
      authId: "usr-suresh",
      amount: 1500,
      kind: "deposit",
      status: "success",
      note: "Paytm wallet",
      systemNote: null,
      refId: "634815229801",
      isAutomatic: true,
      createdAt: makeIsoHoursAgo(2.2),
      updatedAt: makeIsoHoursAgo(2.1),
      user: {
        id: "usr-suresh",
        name: "Suresh Yadav",
        phone: "9765432109",
        userType: "user",
        isActive: true,
      },
    },
    {
      id: "tx-dep-105",
      authId: "usr-deepak",
      amount: 3000,
      kind: "deposit",
      status: "failed",
      note: "UTR mismatch",
      systemNote: "Payment not received",
      refId: "634812009182",
      isAutomatic: false,
      createdAt: makeIsoHoursAgo(3.5),
      updatedAt: makeIsoHoursAgo(3.1),
      user: {
        id: "usr-deepak",
        name: "Deepak Joshi",
        phone: "9898765432",
        userType: "user",
        isActive: true,
      },
    },
    {
      id: "tx-dep-106",
      authId: "usr-manish",
      amount: 12000,
      kind: "deposit",
      status: "success",
      note: "UPI deposit",
      systemNote: null,
      refId: "634791002311",
      isAutomatic: true,
      createdAt: makeIsoDaysAgo(1, 2),
      updatedAt: makeIsoDaysAgo(1, 2),
      user: {
        id: "usr-manish",
        name: "Manish Kumar",
        phone: "9911223355",
        userType: "user",
        isActive: true,
      },
    },
    {
      id: "tx-dep-107",
      authId: "usr-kiran",
      amount: 7500,
      kind: "deposit",
      status: "success",
      note: "Bank IMPS",
      systemNote: null,
      refId: "634711009911",
      isAutomatic: false,
      createdAt: makeIsoDaysAgo(4, 3),
      updatedAt: makeIsoDaysAgo(4, 3),
      user: {
        id: "usr-kiran",
        name: "Kiran Deshmukh",
        phone: "9823456789",
        userType: "user",
        isActive: true,
      },
    },
    {
      id: "tx-wd-201",
      authId: "usr-rohit",
      amount: 4200,
      kind: "withdrawal",
      status: "pending",
      note: "UPI: rohit99@oksbi",
      systemNote: null,
      refId: null,
      isAutomatic: false,
      createdAt: makeIsoHoursAgo(0.4),
      updatedAt: makeIsoHoursAgo(0.4),
      user: {
        id: "usr-rohit",
        name: "Rohit Nair",
        phone: "9845012345",
        userType: "user",
        isActive: true,
      },
    },
    {
      id: "tx-wd-202",
      authId: "usr-ankit",
      amount: 1800,
      kind: "withdrawal",
      status: "pending",
      note: "HDFC ****4912",
      systemNote: null,
      refId: null,
      isAutomatic: false,
      createdAt: makeIsoHoursAgo(1.1),
      updatedAt: makeIsoHoursAgo(1.1),
      user: {
        id: "usr-ankit",
        name: "Ankit Singh",
        phone: "9900112233",
        userType: "user",
        isActive: true,
      },
    },
    {
      id: "tx-wd-203",
      authId: "usr-amit",
      amount: 6000,
      kind: "withdrawal",
      status: "success",
      note: "UPI payout completed",
      systemNote: "Paid via IMPS",
      refId: "WD-99812",
      isAutomatic: false,
      createdAt: makeIsoHoursAgo(2.8),
      updatedAt: makeIsoHoursAgo(2.5),
      user: {
        id: "usr-amit",
        name: "Amit Verma",
        phone: "9811223344",
        userType: "user",
        isActive: true,
      },
    },
    {
      id: "tx-wd-204",
      authId: "usr-suresh",
      amount: 950,
      kind: "withdrawal",
      status: "failed",
      note: "Invalid IFSC code",
      systemNote: "Refunded to wallet",
      refId: null,
      isAutomatic: false,
      createdAt: makeIsoHoursAgo(4.2),
      updatedAt: makeIsoHoursAgo(3.9),
      user: {
        id: "usr-suresh",
        name: "Suresh Yadav",
        phone: "9765432109",
        userType: "user",
        isActive: true,
      },
    },
    {
      id: "tx-wd-205",
      authId: "usr-manish",
      amount: 5500,
      kind: "withdrawal",
      status: "success",
      note: "UPI payout",
      systemNote: null,
      refId: "WD-99741",
      isAutomatic: false,
      createdAt: makeIsoDaysAgo(1, 4),
      updatedAt: makeIsoDaysAgo(1, 4),
      user: {
        id: "usr-manish",
        name: "Manish Kumar",
        phone: "9911223355",
        userType: "user",
        isActive: true,
      },
    },
    {
      id: "tx-wd-206",
      authId: "usr-kiran",
      amount: 3200,
      kind: "withdrawal",
      status: "success",
      note: "SBI transfer",
      systemNote: null,
      refId: "WD-99402",
      isAutomatic: false,
      createdAt: makeIsoDaysAgo(5, 2),
      updatedAt: makeIsoDaysAgo(5, 2),
      user: {
        id: "usr-kiran",
        name: "Kiran Deshmukh",
        phone: "9823456789",
        userType: "user",
        isActive: true,
      },
    },
    {
      id: "tx-bonus-301",
      authId: "usr-rahul",
      amount: 500,
      kind: "bonus",
      status: "success",
      note: "Welcome bonus",
      systemNote: null,
      refId: null,
      isAutomatic: true,
      createdAt: makeIsoHoursAgo(3.0),
      updatedAt: makeIsoHoursAgo(3.0),
      user: {
        id: "usr-rahul",
        name: "Rahul Sharma",
        phone: "9876543210",
        userType: "user",
        isActive: true,
      },
    },
    {
      id: "tx-settle-add-302",
      authId: "usr-vikram",
      amount: 300,
      kind: "settlement_add",
      status: "success",
      note: "Manual bonus credit",
      systemNote: null,
      refId: null,
      isAutomatic: false,
      createdAt: makeIsoHoursAgo(4.5),
      updatedAt: makeIsoHoursAgo(4.5),
      user: {
        id: "usr-vikram",
        name: "Vikram Patel",
        phone: "9820112233",
        userType: "user",
        isActive: true,
      },
    },
    {
      id: "tx-settle-sub-303",
      authId: "usr-deepak",
      amount: 450,
      kind: "settlement_subtract",
      status: "success",
      note: "Adjustment debit",
      systemNote: null,
      refId: null,
      isAutomatic: false,
      createdAt: makeIsoHoursAgo(5.0),
      updatedAt: makeIsoHoursAgo(5.0),
      user: {
        id: "usr-deepak",
        name: "Deepak Joshi",
        phone: "9898765432",
        userType: "user",
        isActive: true,
      },
    },
  ];
}

export function createInitialDummyBets(): MarketBetWithDetails[] {
  const today = getTodayIstDateString();
  const yesterday = getTodayIstDateString(new Date(Date.now() - 86_400_000));

  return [
    {
      id: "bet-501",
      authId: "usr-rahul",
      marketId: "mkt-kalyan",
      gameType: "single_ank",
      gameName: "Single Ank",
      session: "open",
      primaryOption: "7",
      secondaryOption: null,
      amount: 1000,
      rateMultiplier: 9.5,
      potentialPayout: 9500,
      winStatus: "pending",
      winAmount: 0,
      betDate: today,
      resultId: null,
      createdAt: makeIsoHoursAgo(0.2),
      updatedAt: makeIsoHoursAgo(0.2),
      user: {
        id: "usr-rahul",
        name: "Rahul Sharma",
        phone: "9876543210",
        isActive: true,
      },
      market: {
        id: "mkt-kalyan",
        name: "Kalyan",
        openingTime: "16:15",
        closingTime: "18:15",
      },
      result: null,
    },
    {
      id: "bet-502",
      authId: "usr-amit",
      marketId: "mkt-milan-day",
      gameType: "jodi",
      gameName: "Jodi",
      session: null,
      primaryOption: "48",
      secondaryOption: null,
      amount: 500,
      rateMultiplier: 95,
      potentialPayout: 47500,
      winStatus: "pending",
      winAmount: 0,
      betDate: today,
      resultId: null,
      createdAt: makeIsoHoursAgo(0.55),
      updatedAt: makeIsoHoursAgo(0.55),
      user: {
        id: "usr-amit",
        name: "Amit Verma",
        phone: "9811223344",
        isActive: true,
      },
      market: {
        id: "mkt-milan-day",
        name: "Milan Day",
        openingTime: "15:00",
        closingTime: "17:00",
      },
      result: null,
    },
    {
      id: "bet-503",
      authId: "usr-vikram",
      marketId: "mkt-sridevi",
      gameType: "single_panna",
      gameName: "Single Panna",
      session: "close",
      primaryOption: "249",
      secondaryOption: null,
      amount: 300,
      rateMultiplier: 140,
      potentialPayout: 42000,
      winStatus: "pending",
      winAmount: 0,
      betDate: today,
      resultId: null,
      createdAt: makeIsoHoursAgo(1.0),
      updatedAt: makeIsoHoursAgo(1.0),
      user: {
        id: "usr-vikram",
        name: "Vikram Patel",
        phone: "9820112233",
        isActive: true,
      },
      market: {
        id: "mkt-sridevi",
        name: "Sridevi",
        openingTime: "11:35",
        closingTime: "12:35",
      },
      result: null,
    },
    {
      id: "bet-504",
      authId: "usr-rohit",
      marketId: "mkt-kalyan-morning",
      gameType: "single_ank",
      gameName: "Single Ank",
      session: "open",
      primaryOption: "3",
      secondaryOption: null,
      amount: 400,
      rateMultiplier: 9.5,
      potentialPayout: 3800,
      winStatus: "win",
      winAmount: 3800,
      betDate: today,
      resultId: "res-kalyan-morning",
      createdAt: makeIsoHoursAgo(3.2),
      updatedAt: makeIsoHoursAgo(2.8),
      user: {
        id: "usr-rohit",
        name: "Rohit Nair",
        phone: "9845012345",
        isActive: true,
      },
      market: {
        id: "mkt-kalyan-morning",
        name: "Kalyan Morning",
        openingTime: "11:00",
        closingTime: "12:02",
      },
      result: null,
    },
    {
      id: "bet-505",
      authId: "usr-suresh",
      marketId: "mkt-kalyan-morning",
      gameType: "double_panna",
      gameName: "Double Panna",
      session: "close",
      primaryOption: "118",
      secondaryOption: null,
      amount: 2500,
      rateMultiplier: 280,
      potentialPayout: 700000,
      winStatus: "lost",
      winAmount: 0,
      betDate: today,
      resultId: "res-kalyan-morning",
      createdAt: makeIsoHoursAgo(3.7),
      updatedAt: makeIsoHoursAgo(2.8),
      user: {
        id: "usr-suresh",
        name: "Suresh Yadav",
        phone: "9765432109",
        isActive: true,
      },
      market: {
        id: "mkt-kalyan-morning",
        name: "Kalyan Morning",
        openingTime: "11:00",
        closingTime: "12:02",
      },
      result: null,
    },
    {
      id: "bet-506",
      authId: "usr-ankit",
      marketId: "mkt-main-bazar",
      gameType: "half_sangam",
      gameName: "Half Sangam",
      session: "open",
      primaryOption: "128",
      secondaryOption: "5",
      amount: 1200,
      rateMultiplier: 1000,
      potentialPayout: 1200000,
      winStatus: "pending",
      winAmount: 0,
      betDate: today,
      resultId: null,
      createdAt: makeIsoHoursAgo(1.6),
      updatedAt: makeIsoHoursAgo(1.6),
      user: {
        id: "usr-ankit",
        name: "Ankit Singh",
        phone: "9900112233",
        isActive: true,
      },
      market: {
        id: "mkt-main-bazar",
        name: "Main Bazar",
        openingTime: "21:40",
        closingTime: "23:55",
      },
      result: null,
    },
    {
      id: "bet-507",
      authId: "usr-deepak",
      marketId: "mkt-kalyan-morning",
      gameType: "jodi",
      gameName: "Jodi",
      session: null,
      primaryOption: "54",
      secondaryOption: null,
      amount: 3200,
      rateMultiplier: 95,
      potentialPayout: 304000,
      winStatus: "lost",
      winAmount: 0,
      betDate: today,
      resultId: "res-kalyan-morning",
      createdAt: makeIsoHoursAgo(4.1),
      updatedAt: makeIsoHoursAgo(2.8),
      user: {
        id: "usr-deepak",
        name: "Deepak Joshi",
        phone: "9898765432",
        isActive: true,
      },
      market: {
        id: "mkt-kalyan-morning",
        name: "Kalyan Morning",
        openingTime: "11:00",
        closingTime: "12:02",
      },
      result: null,
    },
    {
      id: "bet-508",
      authId: "usr-manish",
      marketId: "mkt-kalyan",
      gameType: "single_ank",
      gameName: "Single Ank",
      session: "close",
      primaryOption: "9",
      secondaryOption: null,
      amount: 4500,
      rateMultiplier: 9.5,
      potentialPayout: 42750,
      winStatus: "lost",
      winAmount: 0,
      betDate: yesterday,
      resultId: null,
      createdAt: makeIsoDaysAgo(1, 3),
      updatedAt: makeIsoDaysAgo(1, 2),
      user: {
        id: "usr-manish",
        name: "Manish Kumar",
        phone: "9911223355",
        isActive: true,
      },
      market: {
        id: "mkt-kalyan",
        name: "Kalyan",
        openingTime: "16:15",
        closingTime: "18:15",
      },
      result: null,
    },
    {
      id: "bet-509",
      authId: "usr-kiran",
      marketId: "mkt-milan-day",
      gameType: "jodi",
      gameName: "Jodi",
      session: null,
      primaryOption: "22",
      secondaryOption: null,
      amount: 200,
      rateMultiplier: 95,
      potentialPayout: 19000,
      winStatus: "win",
      winAmount: 4500,
      betDate: yesterday,
      resultId: null,
      createdAt: makeIsoDaysAgo(1, 5),
      updatedAt: makeIsoDaysAgo(1, 4),
      user: {
        id: "usr-kiran",
        name: "Kiran Deshmukh",
        phone: "9823456789",
        isActive: true,
      },
      market: {
        id: "mkt-milan-day",
        name: "Milan Day",
        openingTime: "15:00",
        closingTime: "17:00",
      },
      result: null,
    },
  ];
}

export function isIsoInIstRange(
  isoDate: string,
  dateFrom?: string,
  dateTo?: string,
): boolean {
  if (!dateFrom && !dateTo) return true;
  const itemDate = getTodayIstDateString(new Date(isoDate));
  if (dateFrom && itemDate < dateFrom) return false;
  if (dateTo && itemDate > dateTo) return false;
  return true;
}

export function computeDummyTransactionStats(
  transactions: Transaction[],
): TransactionStats {
  let successCount = 0;
  let failedCount = 0;
  let pendingCount = 0;
  let totalVolume = 0;
  let totalDeposit = 0;
  let totalWithdrawal = 0;
  let betsInflow = 0;
  let betsPayout = 0;
  let bonusGiven = 0;
  let settlementAdd = 0;
  let settlementSubtract = 0;

  for (const tx of transactions) {
    if (tx.status === "success") successCount += 1;
    else if (tx.status === "failed") failedCount += 1;
    else pendingCount += 1;

    if (tx.status !== "success") continue;
    totalVolume += tx.amount;

    switch (tx.kind) {
      case "deposit":
        totalDeposit += tx.amount;
        break;
      case "withdrawal":
        totalWithdrawal += tx.amount;
        break;
      case "bet":
        betsInflow += tx.amount;
        break;
      case "bet_win":
        betsPayout += tx.amount;
        break;
      case "bonus":
        bonusGiven += tx.amount;
        break;
      case "settlement_add":
        settlementAdd += tx.amount;
        break;
      case "settlement_subtract":
        settlementSubtract += tx.amount;
        break;
      default:
        break;
    }
  }

  return {
    totalCount: transactions.length,
    successCount,
    failedCount,
    pendingCount,
    totalVolume,
    totalDeposit,
    totalWithdrawal,
    netMargin: totalDeposit - totalWithdrawal,
    betsInflow,
    betsPayout,
    bonusGiven,
    settlementAdd,
    settlementSubtract,
    netMovement: betsInflow - betsPayout,
  };
}

export function computeDummyBetStats(bets: MarketBetWithDetails[]): BetStats {
  let totalStake = 0;
  let totalWin = 0;
  let pendingCount = 0;
  let wonCount = 0;
  let lostCount = 0;
  let lossStake = 0;
  let pendingStake = 0;

  for (const bet of bets) {
    totalStake += bet.amount;
    if (bet.winStatus === "win") {
      wonCount += 1;
      totalWin += bet.winAmount;
    } else if (bet.winStatus === "lost") {
      lostCount += 1;
      lossStake += bet.amount;
    } else if (bet.winStatus === "pending") {
      pendingCount += 1;
      pendingStake += bet.amount;
    }
  }

  return {
    totalCount: bets.length,
    totalStake,
    totalWin,
    pendingCount,
    wonCount,
    lostCount,
    lossStake,
    pendingStake,
  };
}

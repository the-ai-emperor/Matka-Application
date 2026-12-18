import type { UserType, WalletStatus } from "@repo/auth/types";
import {
  payoutMethodTypeValues,
  type PayoutMethodType,
} from "@repo/database/enums/payout_method_type";
import {
  transactionKindValues,
  type TransactionKind,
} from "@repo/database/enums/transaction_kind";
import {
  transactionStatusValues,
  type TransactionStatus,
} from "@repo/database/enums/transaction_status";

export {
  payoutMethodTypeValues,
  transactionKindValues,
  transactionStatusValues,
  type PayoutMethodType,
  type TransactionKind,
  type TransactionStatus,
};

export interface TransactionUserInfo {
  id: string;
  name: string;
  phone: string;
  userType: UserType;
  isActive: boolean;
}

export interface Transaction {
  id: string;
  authId: string;
  amount: number;
  kind: TransactionKind;
  status: TransactionStatus;
  note: string | null;
  systemNote: string | null;
  refId: string | null;
  isAutomatic: boolean;
  createdAt: string;
  updatedAt: string;
  user?: TransactionUserInfo | null;
}

export interface ListTransactionsResult {
  transactions: Transaction[];
  total: number;
}

export interface TransactionStats {
  totalCount: number;
  successCount: number;
  failedCount: number;
  pendingCount: number;
  totalVolume: number;
  totalDeposit: number;
  totalWithdrawal: number;
  netMargin: number;
  betsInflow: number;
  betsPayout: number;
  bonusGiven: number;
  settlementAdd: number;
  settlementSubtract: number;
  netMovement: number;
}

export interface PayoutMethod {
  id: string;
  authId: string;
  type: PayoutMethodType;
  title: string;
  upiId: string | null;
  bankName: string | null;
  accountNumber: string | null;
  ifscCode: string | null;
  accountHolderName: string | null;
  phoneNumber: string | null;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserFundsSettings {
  maintenanceMode: boolean;
  withdrawalEnabled: boolean;
  minDepositRupees: number;
  maxDepositRupees: number;
  minWithdrawalRupees: number;
  maxDailyWithdrawalRupees: number;
  lowBalanceThresholdRupees: number;
  depositUpiId: string;
  depositUpiName: string;
  whatsappNumber: string;
  whatsappLink: string;
}

export interface UserFundsInitialData {
  isAccountActive: boolean;
  walletBalance: number;
  walletStatus: WalletStatus;
  isWithdrawalEnabled: boolean;
  hasDeposited: boolean;
  hasPlayedBet: boolean;
  settings: UserFundsSettings;
  payoutMethods: PayoutMethod[];
  transactions: ListTransactionsResult;
}

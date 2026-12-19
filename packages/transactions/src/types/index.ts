import type { UserType, WalletStatus } from "@repo/auth/types";
import type { WithdrawalTimeWindow } from "@repo/settings/withdrawal-time";
import {
  paymentStatusValues,
  type PaymentStatus,
} from "@repo/database/enums/payment_status";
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
  paymentStatusValues,
  payoutMethodTypeValues,
  transactionKindValues,
  transactionStatusValues,
  type PaymentStatus,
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
  pendingWithdrawal: number;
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
  withdrawalTimeWindow: WithdrawalTimeWindow;
  automaticDepositEnabled: boolean;
  manualDepositEnabled: boolean;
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

export interface PaymentRecord {
  id: string;
  authId: string;
  transactionId: string | null;
  gatewayOrderId: string | null;
  linkToken: string | null;
  paymentUrl: string | null;
  provider: string | null;
  merchantAccountId: string | null;
  accountLabel: string | null;
  template: string | null;
  amountRupees: number;
  currency: string;
  status: PaymentStatus;
  mxpayStatus: string | null;
  utr: string | null;
  gatewayTxnId: string | null;
  paidAt: string | null;
  customerMobile: string | null;
  remark: string | null;
  errorCode: string | null;
  errorDescription: string | null;
  expiresAt: string | null;
  capturedVia: string | null;
  metadata: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface AdminPaymentItem extends PaymentRecord {
  user?: TransactionUserInfo | null;
}

export interface CreateDepositOrderResult {
  paymentId: string;
  transactionId: string | null;
  orderId: string;
  linkToken: string | null;
  paymentUrl: string;
  amountRupees: number;
  currency: string;
  expiresAt: string | null;
  provider: string | null;
}

export interface PaymentStatusResult {
  status: PaymentStatus;
  isCompleted: boolean;
  amountRupees?: number;
  utr?: string | null;
  paymentUrl?: string | null;
}

export interface ListAdminPaymentsResult {
  payments: AdminPaymentItem[];
  total: number;
}

export interface AdminPaymentStats {
  totalVolumeRupees: number;
  capturedVolumeRupees: number;
  totalCount: number;
  capturedCount: number;
  pendingCount: number;
  failedCount: number;
  expiredCount: number;
  successRate: number;
}

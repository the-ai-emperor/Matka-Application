"use client";

import * as React from "react";
import { useAction } from "next-safe-action/hooks";
import { useAuthStore } from "@repo/auth/stores/auth-store";
import type { WalletStatus } from "@repo/auth/types";
import type {
  PayoutMethod,
  UserFundsInitialData,
  UserFundsSettings,
} from "@repo/transactions/types";
import { getFundsSummaryAction } from "../actions/funds.actions";
import { DepositModal } from "./deposit-modal";
import { FundsActionButtons } from "./funds-action-buttons";
import { FundsStatsCard } from "./funds-stats-card";
import { FundsTransactionsLedger } from "./funds-transactions-ledger";
import { WithdrawalModal } from "./withdrawal-modal";

export interface FundsViewProps {
  initialData: UserFundsInitialData;
}

export function FundsView({ initialData }: FundsViewProps) {
  const [isAccountActive, setIsAccountActive] = React.useState<boolean>(
    initialData.isAccountActive,
  );
  const [walletBalance, setWalletBalance] = React.useState<number>(
    initialData.walletBalance,
  );
  const [walletStatus, setWalletStatus] = React.useState<WalletStatus>(
    initialData.walletStatus,
  );
  const [isWithdrawalEnabled, setIsWithdrawalEnabled] = React.useState<boolean>(
    initialData.isWithdrawalEnabled,
  );
  const [hasDeposited, setHasDeposited] = React.useState<boolean>(
    initialData.hasDeposited,
  );
  const [hasPlayedBet, setHasPlayedBet] = React.useState<boolean>(
    initialData.hasPlayedBet,
  );
  const [settings, setSettings] = React.useState<UserFundsSettings>(
    initialData.settings,
  );
  const [payoutMethods, setPayoutMethods] = React.useState<PayoutMethod[]>(
    initialData.payoutMethods,
  );
  const [refreshSignal, setRefreshSignal] = React.useState(0);
  const [isDepositOpen, setIsDepositOpen] = React.useState(false);
  const [isWithdrawalOpen, setIsWithdrawalOpen] = React.useState(false);

  const { executeAsync: executeSummary } = useAction(getFundsSummaryAction);

  const refreshAll = React.useCallback(async () => {
    const res = await executeSummary();
    if (res?.data) {
      setIsAccountActive(res.data.isAccountActive);
      setWalletBalance(res.data.walletBalance);
      setWalletStatus(res.data.walletStatus);
      setIsWithdrawalEnabled(res.data.isWithdrawalEnabled);
      setHasDeposited(res.data.hasDeposited);
      setHasPlayedBet(res.data.hasPlayedBet);
      setPayoutMethods(res.data.payoutMethods);
      setSettings(res.data.settings);

      const authState = useAuthStore.getState();
      if (authState.user && authState.token) {
        authState.setSession({
          token: authState.token,
          user: {
            ...authState.user,
            balance: res.data.walletBalance,
            walletStatus: res.data.walletStatus,
            isWithdrawalEnabled: res.data.isWithdrawalEnabled,
            isActive: res.data.isAccountActive,
          },
        });
      }
    }
    setRefreshSignal((s) => s + 1);
  }, [executeSummary]);

  const isWalletFrozen = walletStatus !== "active";

  return (
    <div className="space-y-2.5">
      {/* Funds Stats Card */}
      <FundsStatsCard
        balance={walletBalance}
        isAccountActive={isAccountActive}
        isWalletFrozen={isWalletFrozen}
        lowBalanceThreshold={settings.lowBalanceThresholdRupees}
      />

      {/* Action Buttons: Deposit & Withdraw */}
      <FundsActionButtons
        onOpenDeposit={() => setIsDepositOpen(true)}
        onOpenWithdrawal={() => setIsWithdrawalOpen(true)}
        isLocked={settings.maintenanceMode}
        isAccountLocked={!isAccountActive}
        isWalletFrozen={isWalletFrozen}
        isWithdrawalBlocked={
          !settings.withdrawalEnabled || !isWithdrawalEnabled
        }
      />

      {/* Transactions History Ledger with Filters & Pagination */}
      <FundsTransactionsLedger
        initialData={initialData.transactions}
        refreshSignal={refreshSignal}
      />

      {/* Modals */}
      <DepositModal
        isOpen={isDepositOpen}
        onClose={() => setIsDepositOpen(false)}
        settings={settings}
        onSuccess={() => void refreshAll()}
      />
      <WithdrawalModal
        isOpen={isWithdrawalOpen}
        onClose={() => setIsWithdrawalOpen(false)}
        isAccountActive={isAccountActive && !isWalletFrozen}
        isWithdrawalEnabled={isWithdrawalEnabled}
        hasDeposited={hasDeposited}
        hasPlayedBet={hasPlayedBet}
        walletBalance={walletBalance}
        settings={settings}
        payoutMethods={payoutMethods}
        onPayoutMethodAdded={(created) =>
          setPayoutMethods((prev) => [created, ...prev])
        }
        onSuccess={() => void refreshAll()}
      />
    </div>
  );
}

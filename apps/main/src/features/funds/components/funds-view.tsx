"use client";

import * as React from "react";
import { IconCheck, IconX } from "@tabler/icons-react";
import { useApiAction as useAction } from "@/lib/api-client";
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
  depositSuccess?: boolean;
}

export function FundsView({
  initialData,
  depositSuccess = false,
}: FundsViewProps) {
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
  const [showDepositSuccess, setShowDepositSuccess] =
    React.useState(depositSuccess);

  const { executeAsync: executeSummary } = useAction(getFundsSummaryAction);

  React.useEffect(() => {
    const authState = useAuthStore.getState();
    if (authState.user && authState.token) {
      authState.setSession({
        token: authState.token,
        user: {
          ...authState.user,
          balance: initialData.walletBalance,
          walletStatus: initialData.walletStatus,
          isWithdrawalEnabled: initialData.isWithdrawalEnabled,
          isActive: initialData.isAccountActive,
        },
      });
    }
  }, [
    initialData.isAccountActive,
    initialData.isWithdrawalEnabled,
    initialData.walletBalance,
    initialData.walletStatus,
  ]);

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
      {showDepositSuccess && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-300">
          <div className="flex items-center gap-2 font-medium">
            <IconCheck className="size-4 shrink-0 text-emerald-500" />
            <span>Deposit confirmed and added to your wallet.</span>
          </div>
          <button
            type="button"
            onClick={() => setShowDepositSuccess(false)}
            aria-label="Dismiss notification"
            className="cursor-pointer rounded p-0.5 hover:bg-emerald-500/20"
          >
            <IconX className="size-3.5" />
          </button>
        </div>
      )}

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

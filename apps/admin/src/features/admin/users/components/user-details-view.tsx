"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  IconArrowLeft,
  IconCoins,
  IconDice5,
  IconInfoCircle,
  IconMinus,
  IconPlus,
  IconRefresh,
  IconUser,
  IconWallet,
} from "@tabler/icons-react";
import {
  adminApiRequest,
  useApiAction as useAction,
} from "@/lib/api-client";
import type { AdminAuthUser } from "@repo/auth/types";
import type { BetStats, ListBetsResult } from "@repo/markets/types";
import { Button } from "@repo/ui/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/ui/card";
import { Skeleton } from "@repo/ui/components/ui/skeleton";
import { cn } from "@repo/ui/lib/utils";
import { listAdminBetsAction } from "@/features/admin/bids/actions/admin-bids.actions";
import { adjustUserWalletFundsAction } from "@/features/admin/transactions/actions/admin-transactions.actions";
import { AdminWalletFundsModal } from "@/features/admin/transactions/components/transaction-modals";
import { TransactionsView } from "@/features/admin/transactions/components/transactions-view";
import {
  getUserDetailsAction,
  updateUserTypeAction,
} from "../actions/admin-users.actions";
import { UserBetsTab } from "./user-bets-tab";
import {
  ChangeUserPinDialog,
  ChangeUserStatusDialog,
  ChangeUserWalletStatusDialog,
  ChangeUserWithdrawalAccessDialog,
  DeleteUserAccountDialog,
  EditUserProfileDialog,
} from "./user-detail-modals";
import { UserOverviewTab } from "./user-overview-tab";
import { UserProfileTab } from "./user-profile-tab";
import { UserWalletTab } from "./user-wallet-tab";

type UserTabKey = "overview" | "profile" | "wallet" | "bids" | "payments";

const TABS: {
  key: UserTabKey;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { key: "overview", label: "Overview", icon: IconInfoCircle },
  { key: "profile", label: "Profile", icon: IconUser },
  { key: "wallet", label: "Wallet", icon: IconWallet },
  { key: "bids", label: "Bids", icon: IconDice5 },
  { key: "payments", label: "Payments", icon: IconCoins },
];

export function UserDetailsView({ userId }: { userId: string }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = React.useState<UserTabKey>("overview");
  const [user, setUser] = React.useState<AdminAuthUser | null>(null);
  const [betStats, setBetStats] = React.useState<BetStats | null>(null);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const [isEditOpen, setIsEditOpen] = React.useState(false);
  const [isPinOpen, setIsPinOpen] = React.useState(false);
  const [isStatusOpen, setIsStatusOpen] = React.useState(false);
  const [isWalletOpen, setIsWalletOpen] = React.useState(false);
  const [isWithdrawalAccessOpen, setIsWithdrawalAccessOpen] =
    React.useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = React.useState(false);
  const [walletFundsModalType, setWalletFundsModalType] = React.useState<
    "add" | "deduct" | null
  >(null);
  const [paymentsRefreshSignal, setPaymentsRefreshSignal] = React.useState(0);

  const { executeAsync, isExecuting } = useAction(getUserDetailsAction);
  const { executeAsync: executeBetsStats, isExecuting: isBetStatsLoading } =
    useAction(listAdminBetsAction);
  const { executeAsync: executeAdjustFunds, isExecuting: isAdjustingFunds } =
    useAction(adjustUserWalletFundsAction);
  const { executeAsync: executeUpdateType, isExecuting: isUpdatingUserType } =
    useAction(updateUserTypeAction);

  const handleToggleUserType = React.useCallback(async () => {
    if (!user) return;
    setErrorMsg(null);
    const nextType = user.userType === "demo" ? "user" : "demo";
    const res = await executeUpdateType({
      id: user.id,
      userType: nextType,
    });
    if (res?.serverError?.message) {
      setErrorMsg(res.serverError.message);
      return;
    }
    if (res?.data) {
      setUser(res.data);
    }
  }, [executeUpdateType, user]);

  const loadUser = React.useCallback(async () => {
    setErrorMsg(null);
    const [res, betsRes] = await Promise.all([
      executeAsync({ id: userId }),
      executeBetsStats({ authId: userId, page: 1, limit: 1 }),
    ]);
    if (res?.serverError?.message) {
      setErrorMsg(res.serverError.message);
      return;
    }
    if (res?.data) {
      setUser(res.data);
    }
    if (betsRes?.data?.stats) {
      setBetStats(betsRes.data.stats);
    }
  }, [executeAsync, executeBetsStats, userId]);

  React.useEffect(() => {
    let active = true;
    void Promise.all([
      adminApiRequest<AdminAuthUser>("/api/v1/admin/users/get", {
        method: "POST",
        body: { id: userId },
      }),
      adminApiRequest<ListBetsResult>("/api/v1/admin/bids/list", {
        method: "POST",
        body: { authId: userId, page: 1, limit: 1 },
      }).catch(() => null),
    ])
      .then(([userData, betsData]) => {
        if (!active) return;
        setErrorMsg(null);
        setUser(userData);
        if (betsData?.stats) {
          setBetStats(betsData.stats);
        }
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(
          err instanceof Error ? err.message : "Failed to load user details.",
        );
      });
    return () => {
      active = false;
    };
  }, [userId]);

  if ((isExecuting && !user) || (!user && !errorMsg)) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={<Link href="/users" />}
              className="h-8 gap-1.5 text-xs"
            >
              <IconArrowLeft className="size-3.5" />
              <span>Users</span>
            </Button>
            <div className="space-y-1.5">
              <Skeleton className="h-5 w-40 rounded" />
              <Skeleton className="h-3 w-28 rounded" />
            </div>
          </div>
          <Skeleton className="h-8 w-24 rounded-lg" />
        </div>
        <div className="flex gap-2">
          {TABS.map((t) => (
            <Skeleton
              key={t.key}
              className="h-9 w-24 rounded-lg"
            />
          ))}
        </div>
        <Skeleton className="h-56 w-full rounded-xl" />
      </div>
    );
  }

  if (errorMsg || !user) {
    return (
      <Card className="border-destructive/30 bg-destructive/5">
        <CardHeader>
          <CardTitle className="text-sm">User Not Found</CardTitle>
          <CardDescription>
            {errorMsg ?? "Unable to load this user account."}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={<Link href="/users" />}
          >
            <IconArrowLeft data-icon="inline-start" />
            <span>Back to Users</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void loadUser()}
          >
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="min-w-0 space-y-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            className="h-8 shrink-0 gap-1.5 text-xs"
            nativeButton={false}
            render={<Link href="/users" />}
          >
            <IconArrowLeft className="size-3.5" />
            <span>Back</span>
          </Button>

          <h1
            className={cn(
              "truncate font-heading text-base font-bold tracking-tight sm:text-xl",
              !user.isActive
                ? "text-rose-600 dark:text-rose-400"
                : !user.isVerified
                  ? "text-amber-600 dark:text-amber-400"
                  : "text-emerald-600 dark:text-emerald-400",
            )}
          >
            {user.name}
          </h1>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void loadUser()}
          disabled={isExecuting}
          className="h-8 shrink-0 gap-1.5 border-border/70 px-2.5 text-xs font-semibold shadow-2xs"
          aria-label="Refresh"
          title="Refresh"
        >
          <IconRefresh
            className={cn(
              "size-3.5",
              isExecuting && "animate-spin text-primary",
            )}
          />
          <span className="hidden sm:inline">
            {isExecuting ? "Refreshing..." : "Refresh"}
          </span>
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex max-w-full flex-wrap items-center gap-1 self-start rounded-lg border border-border/60 bg-muted/70 p-1 sm:gap-1.5">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;

            return (
              <Button
                key={tab.key}
                type="button"
                variant={isActive ? "default" : "outline"}
                size="sm"
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  "h-7 shrink-0 gap-1 rounded-md border px-2.5 text-[11px] font-semibold transition-all select-none sm:h-8 sm:gap-1.5 sm:px-3.5 sm:text-xs",
                  isActive
                    ? "border-primary bg-primary font-bold text-primary-foreground shadow-xs hover:bg-primary/90"
                    : "border-border/60 bg-transparent text-muted-foreground hover:border-border hover:bg-background/50 hover:text-foreground",
                )}
              >
                <Icon className="size-3.5 shrink-0" />
                <span>{tab.label}</span>
              </Button>
            );
          })}
        </div>

        {activeTab === "payments" ? (
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              disabled={user.walletStatus !== "active"}
              onClick={() => setWalletFundsModalType("add")}
              className="h-8 cursor-pointer gap-1.5 border border-emerald-600 bg-emerald-600 px-3 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              <IconPlus className="size-3.5" />
              <span>Add Funds</span>
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              disabled={user.walletStatus !== "active"}
              onClick={() => setWalletFundsModalType("deduct")}
              className="h-8 cursor-pointer gap-1.5 border border-destructive/40 px-3 text-xs font-semibold"
            >
              <IconMinus className="size-3.5" />
              <span>Deduct Funds</span>
            </Button>
          </div>
        ) : null}
      </div>

      {activeTab === "overview" ? (
        <UserOverviewTab
          user={user}
          betStats={betStats}
          isBetStatsLoading={isBetStatsLoading}
        />
      ) : null}

      {activeTab === "profile" ? (
        <UserProfileTab
          user={user}
          onOpenEdit={() => setIsEditOpen(true)}
          onOpenPin={() => setIsPinOpen(true)}
          onOpenStatus={() => setIsStatusOpen(true)}
          onOpenDelete={() => setIsDeleteOpen(true)}
          onToggleUserType={() => void handleToggleUserType()}
          isUpdatingUserType={isUpdatingUserType}
        />
      ) : null}

      {activeTab === "wallet" ? (
        <UserWalletTab
          user={user}
          onOpenWalletStatus={() => setIsWalletOpen(true)}
          onOpenWithdrawalAccess={() => setIsWithdrawalAccessOpen(true)}
          onOpenAddFunds={() => setWalletFundsModalType("add")}
          onOpenDeductFunds={() => setWalletFundsModalType("deduct")}
        />
      ) : null}

      {activeTab === "bids" ? <UserBetsTab userId={user.id} /> : null}

      {activeTab === "payments" ? (
        <TransactionsView
          mode="all"
          authId={user.id}
          refreshSignal={paymentsRefreshSignal}
          onChanged={() => void loadUser()}
        />
      ) : null}

      <AdminWalletFundsModal
        isOpen={Boolean(walletFundsModalType)}
        onClose={() => setWalletFundsModalType(null)}
        type={walletFundsModalType}
        userName={user.name}
        currentBalance={user.balance}
        isPending={isAdjustingFunds}
        onConfirm={async (data) => {
          const res = await executeAdjustFunds({
            authId: user.id,
            ...data,
          });
          if (res?.serverError?.message) {
            throw new Error(res.serverError.message);
          }
          if (res?.data) {
            setUser((prev) =>
              prev ? { ...prev, balance: res.data!.balance } : prev,
            );
            setPaymentsRefreshSignal((s) => s + 1);
            void loadUser();
          }
        }}
      />

      <EditUserProfileDialog
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        user={user}
        onUpdated={setUser}
      />

      <ChangeUserPinDialog
        isOpen={isPinOpen}
        onClose={() => setIsPinOpen(false)}
        user={user}
        onUpdated={setUser}
      />

      <ChangeUserStatusDialog
        isOpen={isStatusOpen}
        onClose={() => setIsStatusOpen(false)}
        user={user}
        onUpdated={setUser}
      />

      <ChangeUserWalletStatusDialog
        isOpen={isWalletOpen}
        onClose={() => setIsWalletOpen(false)}
        user={user}
        onUpdated={setUser}
      />

      <ChangeUserWithdrawalAccessDialog
        isOpen={isWithdrawalAccessOpen}
        onClose={() => setIsWithdrawalAccessOpen(false)}
        user={user}
        onUpdated={setUser}
      />

      <DeleteUserAccountDialog
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        user={user}
        onDeleted={() => router.replace("/users")}
      />
    </div>
  );
}

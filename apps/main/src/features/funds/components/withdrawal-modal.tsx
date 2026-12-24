"use client";

import {
  formatWithdrawalTimeWindowLabel,
  isWithinWithdrawalTimeWindow,
  type WithdrawalTimeWindow,
} from "@repo/settings/withdrawal-time";
import type { PayoutMethod, UserFundsSettings } from "@repo/transactions/types";
import {
  buildWhatsAppHref,
  formatRupeesNumber,
} from "@repo/transactions/utils";
import { Button } from "@repo/ui/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@repo/ui/components/ui/dialog";
import { Input } from "@repo/ui/components/ui/input";
import { cn } from "@repo/ui/lib/utils";
import {
  IconAlertCircle,
  IconAlertTriangle,
  IconBrandWhatsapp,
  IconBuildingBank,
  IconCheck,
  IconDeviceMobile,
  IconLock,
  IconPlus,
  IconReceipt2,
  IconX,
} from "@tabler/icons-react";
import { useApiAction as useAction } from "@/lib/api-client";
import * as React from "react";
import { requestManualWithdrawalAction } from "../actions/funds.actions";
import { AddPayoutMethodModal } from "./add-payout-method-modal";
import { AmountQuickChips } from "./amount-quick-chips";

export interface WithdrawalModalProps {
  isOpen: boolean;
  onClose: () => void;
  isAccountActive: boolean;
  isWithdrawalEnabled: boolean;
  hasDeposited: boolean;
  hasPlayedBet: boolean;
  walletBalance?: number;
  settings: UserFundsSettings;
  payoutMethods: PayoutMethod[];
  onPayoutMethodAdded: (method: PayoutMethod) => void;
  onSuccess: () => void;
}

function WithdrawalSuccessView({
  amount,
  methodTitle,
  onClose,
}: {
  amount: number;
  methodTitle?: string;
  onClose: () => void;
}) {
  return (
    <div className="space-y-3 p-4 text-center">
      <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600">
        <IconCheck className="size-6 stroke-[2.5]" />
      </div>
      <div className="space-y-1">
        <h4 className="text-sm font-bold text-foreground">
          ₹{formatRupeesNumber(amount)} Withdrawal Requested
        </h4>
        <p className="mx-auto max-w-xs text-xs leading-relaxed text-muted-foreground">
          Your request is pending verification. Payout will be sent to{" "}
          {methodTitle || "your chosen payout method"}.
        </p>
      </div>
      <Button
        type="button"
        size="sm"
        onClick={onClose}
        className="mt-2 w-full cursor-pointer border border-primary"
      >
        Done
      </Button>
    </div>
  );
}

function WithdrawalMethodsSelector({
  methods,
  selectedMethodId,
  onSelectMethod,
  onOpenAddMethod,
}: {
  methods: PayoutMethod[];
  selectedMethodId: string | null;
  onSelectMethod: (id: string) => void;
  onOpenAddMethod: () => void;
}) {
  if (methods.length === 0) {
    return (
      <div className="space-y-2 rounded-xl border border-dashed border-amber-500/40 bg-amber-500/5 p-3.5 text-center">
        <div className="mx-auto flex size-8 items-center justify-center rounded-full bg-amber-500/10 text-amber-500">
          <IconAlertCircle className="size-4.5" />
        </div>
        <div className="space-y-0.5">
          <p className="text-xs font-semibold text-foreground">
            No Payout Method Added
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          onClick={onOpenAddMethod}
          className="h-8 cursor-pointer gap-1.5 border border-primary text-xs font-semibold"
        >
          <IconPlus className="size-3.5" />
          <span>Add Payout Method</span>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-1.5 pt-1">
      <div className="flex items-center justify-between text-xs">
        <div />
        <button
          type="button"
          onClick={onOpenAddMethod}
          className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
        >
          <IconPlus className="size-3" />
          <span>Add New</span>
        </button>
      </div>

      <div className="max-h-36 space-y-1.5 overflow-y-auto pr-0.5">
        {methods.map((m) => {
          const isSelected = selectedMethodId === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onSelectMethod(m.id)}
              className={cn(
                "flex w-full cursor-pointer items-center justify-between rounded-xl border p-2.5 text-left transition-all",
                isSelected
                  ? "border-primary bg-primary/10 shadow-xs ring-1 ring-primary/30"
                  : "border-border/60 bg-card hover:border-border hover:bg-muted/40",
              )}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <div
                  className={cn(
                    "flex size-7 shrink-0 items-center justify-center rounded-lg",
                    isSelected
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground",
                  )}
                >
                  {m.type === "upi" ? (
                    <IconReceipt2 className="size-3.5" />
                  ) : m.type === "bank" ? (
                    <IconBuildingBank className="size-3.5" />
                  ) : (
                    <IconDeviceMobile className="size-3.5" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate text-xs font-bold text-foreground">
                      {m.title}
                    </p>
                    {m.isDefault && (
                      <span className="rounded bg-muted px-1.5 py-0.2 text-[9px] font-medium text-muted-foreground">
                        Default
                      </span>
                    )}
                  </div>
                  <p className="truncate font-mono text-[11px] text-muted-foreground">
                    {m.type === "upi"
                      ? m.upiId
                      : m.type === "bank"
                        ? `${m.bankName || "Bank"} (A/C: ****${(m.accountNumber || "").slice(-4)})`
                        : m.phoneNumber}
                  </p>
                </div>
              </div>
              <div className="shrink-0 pl-2">
                <div
                  className={cn(
                    "flex size-5 items-center justify-center rounded-full border transition-colors",
                    isSelected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-muted-foreground/30 bg-muted/20",
                  )}
                >
                  {isSelected && <IconCheck className="size-3.5 stroke-[3]" />}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function WhatsAppSupportAction({
  whatsappHref,
  onClose,
}: {
  whatsappHref: string;
  onClose: () => void;
}) {
  return (
    <div className="flex flex-col gap-2 border-t border-border/40 pt-3 sm:flex-row sm:justify-end">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onClose}
        className="h-9 cursor-pointer border border-border"
      >
        Close
      </Button>
      {whatsappHref ? (
        <Button
          size="sm"
          nativeButton={false}
          className="h-9 cursor-pointer gap-1.5 border border-emerald-600 bg-emerald-600 font-semibold text-white hover:bg-emerald-700"
          render={
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
            />
          }
        >
          <IconBrandWhatsapp
            className="size-4"
            aria-hidden="true"
          />
          <span>WhatsApp Support</span>
        </Button>
      ) : (
        <Button
          type="button"
          size="sm"
          disabled
          className="h-9 gap-1.5"
        >
          <IconBrandWhatsapp
            className="size-4"
            aria-hidden="true"
          />
          <span>WhatsApp Unavailable</span>
        </Button>
      )}
    </div>
  );
}

function WithdrawalBlockedView({
  message,
  whatsappHref,
  onClose,
}: {
  message: string;
  whatsappHref: string;
  onClose: () => void;
}) {
  return (
    <div className="space-y-3.5">
      <div
        role="alert"
        className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs font-medium text-destructive"
      >
        <IconLock
          className="size-4 shrink-0"
          aria-hidden="true"
        />
        <span>{message}</span>
      </div>
      <WhatsAppSupportAction
        whatsappHref={whatsappHref}
        onClose={onClose}
      />
    </div>
  );
}

function WithdrawalEligibilityView({
  walletBalance,
  minWithdrawalRupees,
  hasDeposited,
  hasPlayedBet,
  withdrawalTimeWindow,
  isTimeWindowOpen,
  whatsappHref,
  onClose,
}: {
  walletBalance: number;
  minWithdrawalRupees: number;
  hasDeposited: boolean;
  hasPlayedBet: boolean;
  withdrawalTimeWindow: WithdrawalTimeWindow;
  isTimeWindowOpen: boolean;
  whatsappHref: string;
  onClose: () => void;
}) {
  const timeWindowLabel = `Request between ${formatWithdrawalTimeWindowLabel(withdrawalTimeWindow)}`;

  const conditions = [
    {
      id: "min-balance",
      met: walletBalance >= minWithdrawalRupees,
      label: `Wallet balance at least ₹${formatRupeesNumber(minWithdrawalRupees)}`,
    },
    {
      id: "deposit",
      met: hasDeposited,
      label: "At least 1 successful deposit",
    },
    {
      id: "bet",
      met: hasPlayedBet,
      label: "Play at least 1 bet (win or loss)",
    },
    {
      id: "time-window",
      met: isTimeWindowOpen,
      label: timeWindowLabel,
    },
  ];

  return (
    <div className="space-y-3.5">
      <ul className="space-y-2">
        {conditions.map((item) => (
          <li
            key={item.id}
            className={cn(
              "flex items-center justify-between gap-2.5 rounded-xl border p-2.5 text-xs",
              item.met
                ? "border-emerald-500/30 bg-emerald-500/10"
                : "border-rose-500/30 bg-rose-500/10",
            )}
          >
            <div className="flex min-w-0 items-center gap-2">
              <div
                className={cn(
                  "flex size-5 shrink-0 items-center justify-center rounded-full",
                  item.met
                    ? "bg-emerald-500 text-white"
                    : "bg-rose-500 text-white",
                )}
              >
                {item.met ? (
                  <IconCheck
                    className="size-3.5 stroke-[2.5]"
                    aria-hidden="true"
                  />
                ) : (
                  <IconX
                    className="size-3.5 stroke-[2.5]"
                    aria-hidden="true"
                  />
                )}
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-foreground">{item.label}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <WhatsAppSupportAction
        whatsappHref={whatsappHref}
        onClose={onClose}
      />
    </div>
  );
}

function WithdrawalModalBody({
  onClose,
  isAccountActive,
  isWithdrawalEnabled,
  hasDeposited,
  hasPlayedBet,
  walletBalance,
  settings,
  payoutMethods,
  onPayoutMethodAdded,
  onSuccess,
}: Omit<WithdrawalModalProps, "isOpen">) {
  const {
    minWithdrawalRupees,
    maxDailyWithdrawalRupees,
    maintenanceMode,
    withdrawalEnabled,
    withdrawalTimeWindow,
    whatsappLink,
    whatsappNumber,
  } = settings;

  const [amount, setAmount] = React.useState(minWithdrawalRupees);
  const [selectedMethodId, setSelectedMethodId] = React.useState<string | null>(
    null,
  );
  const [isAddOpen, setIsAddOpen] = React.useState(false);
  const [isSubmitted, setIsSubmitted] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const { executeAsync: executeWithdraw, isExecuting: isWithdrawing } =
    useAction(requestManualWithdrawalAction);

  const isLocked = !isAccountActive;
  const currentBalance = walletBalance ?? 0;
  const whatsappHref = buildWhatsAppHref(whatsappLink, whatsappNumber);
  const blockMessage = !withdrawalEnabled
    ? "Withdrawals are currently disabled across the website."
    : !isWithdrawalEnabled
      ? "Withdrawals are currently disabled for your account."
      : null;
  const isTimeWindowOpen = isWithinWithdrawalTimeWindow(withdrawalTimeWindow);
  const isEligibilityMet =
    currentBalance >= minWithdrawalRupees &&
    hasDeposited &&
    hasPlayedBet &&
    isTimeWindowOpen;
  const selectedMethod =
    payoutMethods.find((m) => m.id === selectedMethodId) ?? null;

  const handleWithdraw = async () => {
    setError(null);
    if (isLocked) {
      setError(
        "Your account is deactivated. Withdrawal requests are prohibited.",
      );
      return;
    }
    if (maintenanceMode) {
      setError(
        "This action is temporarily restricted during scheduled maintenance.",
      );
      return;
    }
    if (!isWithinWithdrawalTimeWindow(withdrawalTimeWindow)) {
      setError(
        `Withdrawals are only allowed between ${formatWithdrawalTimeWindowLabel(withdrawalTimeWindow)}.`,
      );
      return;
    }
    if (payoutMethods.length === 0) {
      setError("Please add a payout method to proceed.");
      return;
    }
    if (!selectedMethod) {
      setError("Please select a payout method to receive payment.");
      return;
    }
    if (!Number.isFinite(amount) || amount < minWithdrawalRupees) {
      setError(
        `Minimum withdrawal amount is ₹${formatRupeesNumber(minWithdrawalRupees)}`,
      );
      return;
    }
    if (amount > maxDailyWithdrawalRupees) {
      setError(
        `Maximum daily withdrawal limit is ₹${formatRupeesNumber(maxDailyWithdrawalRupees)}`,
      );
      return;
    }
    if (walletBalance !== undefined && amount > walletBalance) {
      setError(
        `Insufficient wallet balance (Available: ₹${formatRupeesNumber(walletBalance)})`,
      );
      return;
    }

    const res = await executeWithdraw({
      amount,
      payoutMethodId: selectedMethod.id,
    });

    if (res?.serverError?.message) {
      setError(res.serverError.message);
      return;
    }

    setIsSubmitted(true);
    onSuccess();
  };

  const canSubmit =
    !isLocked &&
    !maintenanceMode &&
    !isWithdrawing &&
    Boolean(selectedMethod) &&
    payoutMethods.length > 0;

  return (
    <>
      {isSubmitted ? (
        <WithdrawalSuccessView
          amount={amount}
          methodTitle={selectedMethod?.title}
          onClose={onClose}
        />
      ) : blockMessage ? (
        <WithdrawalBlockedView
          message={blockMessage}
          whatsappHref={whatsappHref}
          onClose={onClose}
        />
      ) : !isLocked && !maintenanceMode && !isEligibilityMet ? (
        <WithdrawalEligibilityView
          walletBalance={currentBalance}
          minWithdrawalRupees={minWithdrawalRupees}
          hasDeposited={hasDeposited}
          hasPlayedBet={hasPlayedBet}
          withdrawalTimeWindow={withdrawalTimeWindow}
          isTimeWindowOpen={isTimeWindowOpen}
          whatsappHref={whatsappHref}
          onClose={onClose}
        />
      ) : (
        <div className="space-y-3.5">
          {isLocked && (
            <div className="flex items-center gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-2.5 text-xs text-destructive">
              <IconLock className="size-4 shrink-0" />
              <span>
                Your account is deactivated and locked. Withdrawal requests are
                prohibited.
              </span>
            </div>
          )}

          {maintenanceMode && !isLocked && (
            <div className="flex items-center gap-2 rounded-lg border border-border/70 bg-muted/40 p-2.5 text-xs text-muted-foreground">
              <IconAlertTriangle className="size-4 shrink-0 text-amber-500" />
              <span>
                This action is temporarily restricted for scheduled system
                maintenance.
              </span>
            </div>
          )}

          <div className="space-y-1.5">
            <div className="relative">
              <span className="absolute top-1/2 left-3 -translate-y-1/2 text-sm font-bold text-muted-foreground">
                ₹
              </span>
              <Input
                type="number"
                min={minWithdrawalRupees}
                max={maxDailyWithdrawalRupees}
                value={amount || ""}
                onChange={(e) => {
                  setAmount(Number(e.target.value));
                  setError(null);
                }}
                disabled={isLocked}
                className="h-10 pl-7 font-mono text-sm font-bold"
              />
            </div>
            <div className="flex items-center justify-between px-0.5 text-[11px] text-muted-foreground">
              <span>
                Min:{" "}
                <strong className="text-foreground">
                  ₹{formatRupeesNumber(minWithdrawalRupees)}
                </strong>
              </span>
              <span>
                Max Limit:{" "}
                <strong className="text-foreground">
                  ₹{formatRupeesNumber(maxDailyWithdrawalRupees)}
                </strong>
              </span>
            </div>
            <AmountQuickChips
              amount={amount}
              onAmountChange={(val) => {
                setAmount(val);
                setError(null);
              }}
              maxAmount={maxDailyWithdrawalRupees}
            />
          </div>

          <WithdrawalMethodsSelector
            methods={payoutMethods}
            selectedMethodId={selectedMethodId}
            onSelectMethod={(id) => {
              setSelectedMethodId(id);
              setError(null);
            }}
            onOpenAddMethod={() => setIsAddOpen(true)}
          />

          {error && (
            <p className="text-xs font-medium text-destructive">{error}</p>
          )}

          <div className="flex justify-end gap-2 border-t border-border/40 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              className="border border-border"
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => void handleWithdraw()}
              disabled={!canSubmit}
              className="cursor-pointer border border-primary font-semibold"
            >
              {isLocked
                ? "Account Locked"
                : isWithdrawing
                  ? "Submitting..."
                  : !selectedMethod
                    ? "Select Payout Method"
                    : "Submit Withdrawal"}
            </Button>
          </div>
        </div>
      )}

      <AddPayoutMethodModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        isMaintenance={maintenanceMode}
        onSuccess={(created) => {
          onPayoutMethodAdded(created);
          setSelectedMethodId(created.id);
        }}
      />
    </>
  );
}

export function WithdrawalModal({
  isOpen,
  onClose,
  isAccountActive,
  isWithdrawalEnabled,
  hasDeposited,
  hasPlayedBet,
  walletBalance,
  settings,
  payoutMethods,
  onPayoutMethodAdded,
  onSuccess,
}: WithdrawalModalProps) {
  const isBlocked = !settings.withdrawalEnabled || !isWithdrawalEnabled;
  const isTimeWindowOpen = isOpen
    ? isWithinWithdrawalTimeWindow(settings.withdrawalTimeWindow)
    : true;
  const isEligibilityUnmet =
    isAccountActive &&
    !settings.maintenanceMode &&
    !isBlocked &&
    ((walletBalance ?? 0) < settings.minWithdrawalRupees ||
      !hasDeposited ||
      !hasPlayedBet ||
      !isTimeWindowOpen);

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isBlocked
              ? "Withdrawals Unavailable"
              : isEligibilityUnmet
                ? "Withdrawal Requirements"
                : "Withdraw Funds"}
          </DialogTitle>
        </DialogHeader>

        {isOpen && (
          <WithdrawalModalBody
            onClose={onClose}
            isAccountActive={isAccountActive}
            isWithdrawalEnabled={isWithdrawalEnabled}
            hasDeposited={hasDeposited}
            hasPlayedBet={hasPlayedBet}
            walletBalance={walletBalance}
            settings={settings}
            payoutMethods={payoutMethods}
            onPayoutMethodAdded={onPayoutMethodAdded}
            onSuccess={onSuccess}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

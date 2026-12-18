"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  IconAlertCircle,
  IconAlertTriangle,
  IconBolt,
  IconBrandWhatsapp,
  IconCheck,
  IconCircleCheckFilled,
  IconCopy,
  IconDeviceMobile,
  IconQrcode,
} from "@tabler/icons-react";
import { useAction } from "next-safe-action/hooks";
import type { UserFundsSettings } from "@repo/transactions/types";
import {
  buildWhatsAppHref,
  formatRupeesNumber,
} from "@repo/transactions/utils";
import { Button, buttonVariants } from "@repo/ui/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@repo/ui/components/ui/dialog";
import { Input } from "@repo/ui/components/ui/input";
import { cn } from "@repo/ui/lib/utils";
import { createDepositOrderAction } from "@/features/payments/actions/payments.actions";
import { requestManualDepositAction } from "../actions/funds.actions";
import { AmountQuickChips } from "./amount-quick-chips";

export type DepositMode = "automatic" | "manual";
type DepositStep = "amount" | "qr" | "success";

export interface DepositModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: UserFundsSettings;
  onSuccess: () => void;
}

function DepositSuccessStep({
  amount,
  onClose,
}: {
  amount: number;
  onClose: () => void;
}) {
  return (
    <div className="space-y-4 p-4 text-center sm:p-5">
      <div className="relative mx-auto flex size-16 items-center justify-center">
        <div className="absolute inset-0 animate-ping rounded-full bg-emerald-500/20 opacity-75" />
        <div className="relative flex size-14 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500 shadow-inner">
          <IconCheck className="size-8 stroke-[3]" />
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-center gap-1.5 text-emerald-500">
          <IconCircleCheckFilled className="size-4" />
          <span className="text-xs font-bold tracking-wider uppercase">
            Deposit Requested
          </span>
        </div>
        <h4 className="font-mono text-xl font-extrabold text-foreground">
          ₹{amount.toLocaleString("en-IN")} Requested
        </h4>
        <p className="mx-auto max-w-xs text-xs leading-relaxed text-muted-foreground">
          Your manual payment is submitted and pending admin verification.
        </p>
      </div>

      <Button
        type="button"
        size="sm"
        onClick={onClose}
        className="w-full cursor-pointer border border-primary bg-primary font-semibold hover:bg-primary/90"
      >
        Done Now
      </Button>
    </div>
  );
}

function DepositModalBody({
  onClose,
  settings,
  onSuccess,
}: Omit<DepositModalProps, "isOpen">) {
  const router = useRouter();
  const {
    minDepositRupees,
    maxDepositRupees,
    maintenanceMode,
    automaticDepositEnabled,
    manualDepositEnabled,
    whatsappLink,
    whatsappNumber,
  } = settings;

  const defaultMode: DepositMode = automaticDepositEnabled
    ? "automatic"
    : manualDepositEnabled
      ? "manual"
      : "automatic";

  const [step, setStep] = React.useState<DepositStep>("amount");
  const [amount, setAmount] = React.useState(minDepositRupees);
  const [mode, setMode] = React.useState<DepositMode>(defaultMode);
  const [disabledWarningMode, setDisabledWarningMode] =
    React.useState<DepositMode | null>(null);
  const [utr, setUtr] = React.useState("");
  const [copied, setCopied] = React.useState(false);
  const [failedQrUrl, setFailedQrUrl] = React.useState<string | null>(null);
  const [mobileHint, setMobileHint] = React.useState<string | null>(null);
  const [validationError, setValidationError] = React.useState<string | null>(
    null,
  );

  const { executeAsync: executeDeposit, isExecuting: isSubmittingManual } =
    useAction(requestManualDepositAction);
  const { executeAsync: executeCreateOrder, isExecuting: isSubmittingAuto } =
    useAction(createDepositOrderAction);

  const isSubmitting = isSubmittingManual || isSubmittingAuto;
  const whatsappHref = buildWhatsAppHref(whatsappLink, whatsappNumber);

  const isModeAllowed = (target: DepositMode) =>
    target === "automatic" ? automaticDepositEnabled : manualDepositEnabled;

  const upiId = settings.depositUpiId.trim();
  const payeeName = settings.depositUpiName.trim();

  const upiUri = React.useMemo(() => {
    if (!upiId) return "";
    const cleanPa = encodeURIComponent(upiId);
    const cleanPn = encodeURIComponent(payeeName);
    if (amount && amount > 0) {
      const formattedAmount = encodeURIComponent(amount.toFixed(2));
      const note = encodeURIComponent("Deposit");
      return `upi://pay?pa=${cleanPa}&pn=${cleanPn}&am=${formattedAmount}&cu=INR&tn=${note}`;
    }
    return `upi://pay?pa=${cleanPa}&pn=${cleanPn}&cu=INR`;
  }, [upiId, payeeName, amount]);

  const qrUrl = React.useMemo(() => {
    if (!upiUri) return "";
    return `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(upiUri)}`;
  }, [upiUri]);

  const handleSelectMode = (target: DepositMode) => {
    setValidationError(null);
    if (!isModeAllowed(target)) {
      setDisabledWarningMode(target);
      return;
    }
    setMode(target);
  };

  const handleContinue = async () => {
    setValidationError(null);
    if (maintenanceMode) {
      setValidationError(
        "This action is temporarily restricted during scheduled maintenance.",
      );
      return;
    }
    if (!isModeAllowed(mode)) {
      setDisabledWarningMode(mode);
      return;
    }
    if (!Number.isFinite(amount) || amount < minDepositRupees) {
      setValidationError(`Minimum deposit amount is ₹${minDepositRupees}`);
      return;
    }
    if (amount > maxDepositRupees) {
      setValidationError(`Maximum deposit amount is ₹${maxDepositRupees}`);
      return;
    }
    if (mode === "automatic") {
      const roundedAmount = Math.round(amount);
      const res = await executeCreateOrder({ amountRupees: roundedAmount });
      if (res?.serverError?.message) {
        setValidationError(res.serverError.message);
        return;
      }
      const transactionId = res?.data?.transactionId;
      if (!transactionId) {
        setValidationError("Failed to initiate automatic deposit payment.");
        return;
      }
      onSuccess();
      onClose();
      router.push(
        `/payments?id=${encodeURIComponent(transactionId)}&amount=${roundedAmount}`,
      );
      return;
    }
    if (!upiId) {
      setValidationError(
        "Manual UPI deposit is unavailable. Set Manual Deposit UPI ID in Admin Settings.",
      );
      return;
    }
    setStep("qr");
  };

  const handleCopy = async () => {
    if (!upiId) return;
    try {
      await navigator.clipboard.writeText(upiId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  const handle1TapPay = () => {
    if (!upiUri) return;
    setMobileHint(null);
    try {
      if (navigator?.clipboard?.writeText && upiId) {
        void navigator.clipboard.writeText(upiId).catch(() => {});
      }
    } catch {
      // Ignore
    }

    window.location.href = upiUri;

    window.setTimeout(() => {
      setMobileHint(
        "If your UPI app didn't open automatically, please scan the QR code or copy the UPI ID below.",
      );
    }, 3000);
  };

  const handleSubmitManual = async () => {
    setValidationError(null);
    const res = await executeDeposit({
      amount,
      utr: utr.trim() || undefined,
    });

    if (res?.serverError?.message) {
      setValidationError(res.serverError.message);
      return;
    }

    if (res?.validationErrors) {
      setValidationError("Enter a valid deposit amount and reference.");
      return;
    }

    setStep("success");
    onSuccess();
  };

  if (step === "success") {
    return (
      <DepositSuccessStep
        amount={amount}
        onClose={onClose}
      />
    );
  }

  if (step === "qr") {
    const isQrLoadFailed = Boolean(qrUrl) && failedQrUrl === qrUrl;
    return (
      <div className="space-y-3.5">
        {/* QR Code Container */}
        <div className="flex flex-col items-center justify-center space-y-2.5 rounded-xl border border-border/60 bg-muted/30 p-3.5 text-center">
          {qrUrl && !isQrLoadFailed ? (
            <div className="relative flex items-center justify-center rounded-2xl border border-border/50 bg-white p-2.5 shadow-xs">
              <Image
                src={qrUrl}
                alt="Dynamic UPI QR Code"
                width={176}
                height={176}
                unoptimized
                onError={() => setFailedQrUrl(qrUrl)}
                className="size-44 rounded-lg object-contain"
              />
            </div>
          ) : (
            <div className="flex w-full items-center justify-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs font-medium text-amber-600 dark:text-amber-400">
              <IconAlertTriangle className="size-4 shrink-0" />
              <span>
                {isQrLoadFailed
                  ? "Unable to load QR image. Please pay using the UPI ID below."
                  : "Manual Deposit UPI ID is not configured in Admin Settings."}
              </span>
            </div>
          )}

          <div className="space-y-0.5">
            <p className="text-xs font-bold text-foreground">
              Scan with GPay / PhonePe / Paytm / BHIM
            </p>
            <p className="text-[11px] text-muted-foreground">
              Pay exact amount:{" "}
              <span className="font-mono font-black text-emerald-600 dark:text-emerald-400">
                ₹{amount}
              </span>
            </p>
          </div>

          {upiUri ? (
            <button
              type="button"
              onClick={handle1TapPay}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-emerald-600 bg-emerald-600 px-3 py-2 text-xs font-bold text-white shadow-xs transition-all hover:bg-emerald-700 active:scale-[0.98]"
            >
              <IconDeviceMobile className="size-4" />
              <span>Pay ₹{amount} via UPI App (1-Tap)</span>
            </button>
          ) : null}

          {mobileHint && (
            <div className="flex items-center gap-1.5 rounded-lg border border-border/60 bg-muted/60 p-2 text-left text-[10px] text-muted-foreground">
              <IconAlertCircle className="size-3.5 shrink-0 text-amber-500" />
              <span>{mobileHint}</span>
            </div>
          )}

          {upiId ? (
            <div className="flex w-full items-center justify-between gap-1.5 rounded-lg border border-border/70 bg-background px-3 py-1.5 font-mono text-xs shadow-2xs">
              <div className="flex min-w-0 flex-col text-left">
                <span className="font-sans text-[9px] font-bold tracking-wider text-muted-foreground uppercase">
                  Pay to UPI ID
                </span>
                <span className="truncate font-semibold text-foreground select-all">
                  {upiId}
                </span>
              </div>
              <button
                type="button"
                onClick={() => void handleCopy()}
                title="Copy UPI ID"
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md border border-primary/30 bg-primary/10 px-2 py-1 text-[11px] font-bold text-primary transition-colors hover:bg-primary/20 hover:text-primary/80"
              >
                {copied ? (
                  <>
                    <IconCheck className="size-3.5 text-emerald-500" />
                    <span className="text-emerald-500">Copied</span>
                  </>
                ) : (
                  <>
                    <IconCopy className="size-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          ) : null}
        </div>

        {/* UTR Reference Input */}
        <div className="space-y-3">
          <label className="text-xs font-medium text-foreground">
            12-Digit UTR / Transaction Reference{" "}
          </label>
          <Input
            type="text"
            value={utr}
            onChange={(e) => setUtr(e.target.value)}
            maxLength={24}
            className="h-9 font-mono text-xs"
          />
        </div>

        {validationError && (
          <p className="text-xs font-medium text-destructive">
            {validationError}
          </p>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-between gap-2 border-t border-border/40 pt-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setStep("amount");
              setValidationError(null);
            }}
            disabled={isSubmitting}
            className="border border-border"
          >
            Back
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => void handleSubmitManual()}
            disabled={isSubmitting}
            className="cursor-pointer gap-1.5 border border-emerald-600 bg-emerald-600 font-semibold text-white hover:bg-emerald-700"
          >
            <IconQrcode className="size-3.5" />
            <span>
              {isSubmitting ? "Submitting..." : `I Have Paid ₹${amount}`}
            </span>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {maintenanceMode && (
        <div className="flex items-center gap-2 rounded-lg border border-border/70 bg-muted/40 p-2.5 text-xs text-muted-foreground">
          <IconAlertTriangle className="size-4 shrink-0 text-amber-500" />
          <span>
            This action is temporarily restricted for scheduled system
            maintenance.
          </span>
        </div>
      )}

      {/* Payment Method Switcher */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => handleSelectMode("automatic")}
          className={cn(
            "flex cursor-pointer items-center justify-center rounded-xl border p-2.5 transition-all",
            !automaticDepositEnabled
              ? "border-border/50 bg-muted/20 opacity-60"
              : mode === "automatic"
                ? "border-emerald-500 bg-emerald-500/10 shadow-xs"
                : "border-border/60 bg-muted/30 hover:border-border",
          )}
        >
          <div className="flex items-center gap-1.5 text-sm font-bold text-foreground">
            <IconBolt className="size-4 shrink-0 text-emerald-500" />
            <span>Instant UPI</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => handleSelectMode("manual")}
          className={cn(
            "flex cursor-pointer items-center justify-center rounded-xl border p-2.5 transition-all",
            !manualDepositEnabled
              ? "border-border/50 bg-muted/20 opacity-60"
              : mode === "manual"
                ? "border-primary bg-primary/10 shadow-xs"
                : "border-border/60 bg-muted/30 hover:border-border",
          )}
        >
          <div className="flex items-center gap-1.5 text-sm font-bold text-foreground">
            <IconQrcode className="size-4 shrink-0 text-primary" />
            <span>Manual UPI</span>
          </div>
        </button>
      </div>

      <div className="space-y-1.5">
        <div className="relative">
          <span className="absolute top-1/2 left-3 -translate-y-1/2 text-sm font-bold text-muted-foreground">
            ₹
          </span>
          <Input
            type="number"
            min={minDepositRupees}
            max={maxDepositRupees}
            value={amount || ""}
            onChange={(e) => {
              setAmount(Number(e.target.value));
              setValidationError(null);
            }}
            className="h-10 pl-7 font-mono text-sm font-bold"
          />
        </div>
        {validationError && (
          <p className="text-xs font-medium text-destructive">
            {validationError}
          </p>
        )}
      </div>

      <AmountQuickChips
        amount={amount}
        onAmountChange={(val) => {
          setAmount(val);
          setValidationError(null);
        }}
      />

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
          onClick={() => void handleContinue()}
          disabled={maintenanceMode || isSubmitting}
          className="cursor-pointer border border-primary font-semibold"
        >
          {isSubmitting
            ? "Opening..."
            : mode === "automatic"
              ? "Pay"
              : "Generate QR"}
        </Button>
      </div>

      <Dialog
        open={Boolean(disabledWarningMode)}
        onOpenChange={(open) => {
          if (!open) setDisabledWarningMode(null);
        }}
      >
        <DialogContent className="sm:max-w-xs">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
              <IconAlertTriangle className="size-5 shrink-0" />
              <span>
                {!automaticDepositEnabled && !manualDepositEnabled
                  ? "Deposits Unavailable"
                  : disabledWarningMode === "automatic"
                    ? "Instant UPI Disabled"
                    : "Manual UPI Disabled"}
              </span>
            </DialogTitle>
            <DialogDescription className="text-xs leading-relaxed">
              {!automaticDepositEnabled && !manualDepositEnabled
                ? "All deposit methods are currently disabled."
                : disabledWarningMode === "automatic"
                  ? "Instant UPI gateway deposits are currently disabled."
                  : "Manual UPI QR deposits are currently disabled."}
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-2 pt-1">
            {disabledWarningMode === "automatic" && manualDepositEnabled && (
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  setMode("manual");
                  setDisabledWarningMode(null);
                }}
                className="w-full cursor-pointer font-semibold"
              >
                Use Manual UPI
              </Button>
            )}
            {disabledWarningMode === "manual" && automaticDepositEnabled && (
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  setMode("automatic");
                  setDisabledWarningMode(null);
                }}
                className="w-full cursor-pointer font-semibold"
              >
                Use Instant UPI
              </Button>
            )}
            {whatsappHref && (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  "w-full gap-1.5 border-emerald-500/40 bg-emerald-500/10 font-semibold text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300",
                )}
              >
                <IconBrandWhatsapp className="size-4" />
                <span>Contact Support</span>
              </a>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setDisabledWarningMode(null)}
              className="w-full cursor-pointer border-border"
            >
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function DepositModal({
  isOpen,
  onClose,
  settings,
  onSuccess,
}: DepositModalProps) {
  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Add Funds</DialogTitle>
          <DialogDescription>
            <span className="text-xs text-muted-foreground">
              Min:{" "}
              <span className="font-mono font-semibold text-foreground mr-9">
                ₹{formatRupeesNumber(settings.minDepositRupees)}
              </span>{" "}
              Max:{" "}
              <span className="font-mono font-semibold text-foreground">
                ₹{formatRupeesNumber(settings.maxDepositRupees)}
              </span>
            </span>
          </DialogDescription>
        </DialogHeader>

        {isOpen && (
          <DepositModalBody
            onClose={onClose}
            settings={settings}
            onSuccess={onSuccess}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

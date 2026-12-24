"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  IconAlertCircle,
  IconArrowLeft,
  IconCheck,
  IconLoader2,
  IconX,
} from "@tabler/icons-react";
import { useApiAction as useAction } from "@/lib/api-client";
import { useAuthStore } from "@repo/auth/stores/auth-store";
import type {
  CreateDepositOrderResult,
  PaymentStatus,
  Transaction,
} from "@repo/transactions/types";
import {
  formatRupeesNumber,
  getPaymentEmbedUrl,
} from "@repo/transactions/utils";
import { Button, buttonVariants } from "@repo/ui/components/ui/button";
import { cn } from "@repo/ui/lib/utils";
import { getFundsSummaryAction } from "@/features/funds/actions/funds.actions";
import {
  checkPaymentStatusAction,
  createDepositOrderAction,
} from "../actions/payments.actions";

const POLL_INTERVAL_MS = 3000;
const TERMINAL_STATES: PaymentStatus[] = ["captured", "failed", "expired"];

function isAllowedGatewayMessage(
  event: MessageEvent,
  paymentUrl?: string | null,
): boolean {
  if (!paymentUrl) return false;
  try {
    const gatewayOrigin = new URL(paymentUrl).origin;
    const senderOrigin = event.origin;
    return (
      Boolean(senderOrigin) &&
      senderOrigin !== "null" &&
      gatewayOrigin !== "null" &&
      senderOrigin === gatewayOrigin
    );
  } catch {
    return false;
  }
}

export interface PaymentPageViewProps {
  transactionId: string | null;
  initialTransaction: Transaction | null;
  amountParam: number | null;
}

export function PaymentPageView({
  transactionId,
  initialTransaction,
  amountParam,
}: PaymentPageViewProps) {
  const router = useRouter();
  const [transaction] = React.useState<Transaction | null>(initialTransaction);
  const [order, setOrder] = React.useState<CreateDepositOrderResult | null>(
    null,
  );
  const [orderError, setOrderError] = React.useState<string | null>(null);
  const [isCreatingOrder, setIsCreatingOrder] = React.useState(
    Boolean(initialTransaction && initialTransaction.status === "pending"),
  );
  const [paymentStatus, setPaymentStatus] = React.useState<PaymentStatus>(
    initialTransaction?.status === "success"
      ? "captured"
      : initialTransaction?.status === "failed"
        ? "failed"
        : "pending",
  );
  const [isCancelling, setIsCancelling] = React.useState(false);
  const [iframeHeight, setIframeHeight] = React.useState<number | null>(null);
  const hasCelebratedRef = React.useRef(false);
  const redirectTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (redirectTimerRef.current !== null) {
        window.clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const { executeAsync: executeCreateOrder } = useAction(
    createDepositOrderAction,
  );
  const { executeAsync: executeCheckStatus } = useAction(
    checkPaymentStatusAction,
  );
  const { executeAsync: executeSummary } = useAction(getFundsSummaryAction);

  const amountRupees = Math.round(
    amountParam && amountParam > 0
      ? amountParam
      : Number(transaction?.amount ?? 0),
  );

  const handleCaptureSuccess = React.useCallback(() => {
    if (hasCelebratedRef.current) return;
    hasCelebratedRef.current = true;
    setPaymentStatus("captured");

    void executeSummary().then((res) => {
      const state = useAuthStore.getState();
      if (res?.data && state.user && state.token) {
        state.setSession({
          token: state.token,
          user: {
            ...state.user,
            balance: res.data.walletBalance,
            walletStatus: res.data.walletStatus,
            isWithdrawalEnabled: res.data.isWithdrawalEnabled,
            isActive: res.data.isAccountActive,
          },
        });
      }
    });

    if (redirectTimerRef.current !== null) {
      window.clearTimeout(redirectTimerRef.current);
    }
    redirectTimerRef.current = window.setTimeout(() => {
      redirectTimerRef.current = null;
      router.push("/funds?deposit=success");
    }, 1200);
  }, [executeSummary, router]);

  React.useEffect(() => {
    if (
      !transactionId ||
      !transaction ||
      transaction.status !== "pending" ||
      order
    ) {
      return;
    }

    let cancelled = false;

    void executeCreateOrder({
      transactionId,
      amountRupees: amountRupees > 0 ? amountRupees : undefined,
    }).then((res) => {
      if (cancelled) return;
      if (res?.serverError?.message) {
        setOrderError(res.serverError.message);
      } else if (res?.data) {
        setOrder(res.data);
      } else {
        setOrderError("Failed to load payment gateway.");
      }
      setIsCreatingOrder(false);
    });

    return () => {
      cancelled = true;
    };
  }, [amountRupees, executeCreateOrder, order, transaction, transactionId]);

  const pollStatus = React.useCallback(async () => {
    if (!order?.paymentId && !transactionId) return;
    const res = await executeCheckStatus({
      paymentId: order?.paymentId,
      transactionId: transactionId ?? undefined,
    });
    const nextStatus = res?.data?.status;
    if (!nextStatus) return;

    setPaymentStatus(nextStatus);
    if (nextStatus === "captured") {
      handleCaptureSuccess();
    }
  }, [
    executeCheckStatus,
    handleCaptureSuccess,
    order?.paymentId,
    transactionId,
  ]);

  React.useEffect(() => {
    if (!order?.paymentId || TERMINAL_STATES.includes(paymentStatus)) {
      return;
    }

    let cancelled = false;
    let timeoutId: number | null = null;
    let expiredCheckDone = false;
    const startedAt = Date.now();
    const expiresAtMs = order.expiresAt
      ? new Date(order.expiresAt).getTime()
      : null;

    const getNextDelayMs = (): number => {
      const elapsed = Date.now() - startedAt;
      if (elapsed < 30_000) return POLL_INTERVAL_MS;
      if (elapsed < 120_000) return 5000;
      return 8000;
    };

    const scheduleNext = () => {
      if (cancelled || expiredCheckDone) return;
      if (document.visibilityState === "hidden") return;
      timeoutId = window.setTimeout(() => {
        void runPoll();
      }, getNextDelayMs());
    };

    const runPoll = async () => {
      if (cancelled || expiredCheckDone) return;
      const isExpired =
        expiresAtMs !== null &&
        Number.isFinite(expiresAtMs) &&
        Date.now() >= expiresAtMs;
      if (isExpired) {
        expiredCheckDone = true;
      }
      await pollStatus();
      scheduleNext();
    };

    const handleVisibilityChange = () => {
      if (cancelled || expiredCheckDone) return;
      if (document.visibilityState === "hidden") {
        if (timeoutId !== null) {
          window.clearTimeout(timeoutId);
          timeoutId = null;
        }
      } else if (timeoutId === null) {
        void runPoll();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    scheduleNext();

    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      if (timeoutId !== null) {
        window.clearTimeout(timeoutId);
      }
    };
  }, [order?.expiresAt, order?.paymentId, paymentStatus, pollStatus]);

  React.useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!event.data || typeof event.data !== "object") return;
      if (!isAllowedGatewayMessage(event, order?.paymentUrl)) return;
      const payload = event.data as Record<string, unknown>;

      if (
        typeof payload.height === "number" &&
        Number.isFinite(payload.height) &&
        payload.height >= 400 &&
        payload.height <= 4000
      ) {
        setIframeHeight(Math.ceil(payload.height));
      }

      const isBlackpaySuccess =
        payload.source === "blackpay" &&
        (payload.status === "TXN_SUCCESS" || payload.status === "SUCCESS");
      const isMxpaySuccess = payload.type === "MXPAY_DEPOSIT_SUCCESS";

      if (isBlackpaySuccess || isMxpaySuccess) {
        void pollStatus();
      }
    };

    window.addEventListener("message", handleMessage);
    return () => {
      window.removeEventListener("message", handleMessage);
    };
  }, [order?.paymentUrl, pollStatus]);

  React.useEffect(() => {
    if (transaction?.status === "success") {
      handleCaptureSuccess();
    }
  }, [handleCaptureSuccess, transaction?.status]);

  const handleCancel = async () => {
    setIsCancelling(true);
    try {
      if (order?.paymentId || transactionId) {
        await executeCheckStatus({
          paymentId: order?.paymentId,
          transactionId: transactionId ?? undefined,
          action: "cancel",
        });
      }
    } finally {
      router.push("/funds");
    }
  };

  const embedUrl = order?.paymentUrl
    ? getPaymentEmbedUrl(order.paymentUrl)
    : "";

  if (paymentStatus === "captured" || transaction?.status === "success") {
    return (
      <div className="flex min-h-[360px] w-full flex-1 flex-col items-center justify-center space-y-3 p-6 text-center">
        <div className="flex size-16 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-500 shadow-xs">
          <IconCheck className="size-9 stroke-[2.5]" />
        </div>
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-foreground">
            Deposit Successful!
          </h2>
          <p className="text-xs text-muted-foreground">
            Redirecting to your funds...
          </p>
        </div>
        <IconLoader2 className="size-5 animate-spin text-emerald-500" />
      </div>
    );
  }

  if (isCreatingOrder) {
    return (
      <div className="flex min-h-[450px] w-full flex-1 flex-col items-center justify-center space-y-3">
        <IconLoader2 className="size-8 animate-spin text-primary" />
        <p className="text-xs font-medium text-muted-foreground">
          Loading payment gateway...
        </p>
      </div>
    );
  }

  if (
    !transactionId ||
    !transaction ||
    orderError ||
    paymentStatus === "failed" ||
    paymentStatus === "expired"
  ) {
    const title =
      paymentStatus === "expired"
        ? "Payment Expired"
        : paymentStatus === "failed"
          ? "Payment Failed"
          : orderError || "Payment Session Not Found";
    const description =
      paymentStatus === "expired"
        ? "This payment session expired before confirmation."
        : paymentStatus === "failed"
          ? "This payment was cancelled or declined."
          : "This payment link is invalid or may have expired.";

    return (
      <div className="flex min-h-[360px] w-full flex-1 flex-col items-center justify-center space-y-3 p-6 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <IconAlertCircle className="size-6" />
        </div>
        <div className="space-y-1">
          <p className="text-sm font-bold text-foreground">{title}</p>
          <p className="max-w-xs text-xs text-muted-foreground">
            {description}
          </p>
        </div>
        <Link
          href="/funds"
          className={cn(
            buttonVariants({ size: "sm" }),
            "cursor-pointer font-semibold",
          )}
        >
          Back to Funds
        </Link>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-1 flex-col gap-2">
      <div className="flex items-center justify-between gap-2 rounded-xl border border-border/70 bg-card px-3 py-2 shadow-xs">
        <div className="flex items-center gap-2">
          <Link
            href="/funds"
            className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            <IconArrowLeft className="size-3.5" />
            <span>Funds</span>
          </Link>
          <span className="text-border">|</span>
          <span className="font-mono text-sm font-bold text-foreground">
            ₹{formatRupeesNumber(amountRupees)}
          </span>
        </div>

        <Button
          type="button"
          variant="outline"
          size="xs"
          disabled={isCancelling}
          onClick={() => void handleCancel()}
          className="h-7 cursor-pointer gap-1 border-destructive/30 text-xs text-destructive hover:bg-destructive/10"
        >
          <IconX className="size-3" />
          <span>{isCancelling ? "Cancelling..." : "Cancel"}</span>
        </Button>
      </div>

      {embedUrl ? (
        <div className="flex w-full flex-col overflow-hidden">
          <iframe
            src={embedUrl}
            title="MXPay Payment Gateway"
            scrolling="no"
            style={iframeHeight ? { height: `${iframeHeight}px` } : undefined}
            className="block h-[1080px] w-full overflow-hidden border-0 sm:h-[960px]"
            allow="payment; clipboard-read; clipboard-write;"
          />
        </div>
      ) : null}
    </div>
  );
}

"use client";

import * as React from "react";
import Link from "next/link";
import {
  IconAlertCircle,
  IconArrowLeft,
  IconCheck,
  IconCopy,
  IconExternalLink,
  IconLoader2,
  IconRefresh,
} from "@tabler/icons-react";
import { useApiAction as useAction } from "@/lib/api-client";
import { PhoneLink } from "@repo/common/components/phone-link";
import type { AdminPaymentItem } from "@repo/transactions/types";
import { formatRupees } from "@repo/transactions/utils";
import { Button, buttonVariants } from "@repo/ui/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/ui/card";
import { cn } from "@repo/ui/lib/utils";
import {
  cancelPaymentAction,
  getPaymentDetailAction,
  verifyPaymentStatusAction,
} from "../actions/admin-payments.actions";
import { PaymentStatusBadge } from "./payment-status-badge";

const dateTimeFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

function formatIst(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "—" : dateTimeFormatter.format(d);
}

export interface PaymentDetailViewProps {
  paymentId: string;
  initialData: AdminPaymentItem | null;
}

export function PaymentDetailView({
  paymentId,
  initialData,
}: PaymentDetailViewProps) {
  const [payment, setPayment] = React.useState<AdminPaymentItem | null>(
    initialData,
  );
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);
  const [feedback, setFeedback] = React.useState<{
    type: "info" | "error";
    message: string;
  } | null>(null);

  const { executeAsync: executeDetail } = useAction(getPaymentDetailAction);
  const { executeAsync: executeVerify, isExecuting: isVerifying } = useAction(
    verifyPaymentStatusAction,
  );
  const { executeAsync: executeCancel, isExecuting: isCancelling } =
    useAction(cancelPaymentAction);

  const handleCopy = (text: string, key: string) => {
    void navigator.clipboard.writeText(text).catch(() => {});
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 2000);
  };

  const reloadDetail = async () => {
    const res = await executeDetail({ id: paymentId });
    if (res?.data) {
      setPayment(res.data);
    }
  };

  const handleVerify = async () => {
    setFeedback(null);
    const res = await executeVerify({ id: paymentId });
    if (res?.serverError?.message) {
      setFeedback({ type: "error", message: res.serverError.message });
      return;
    }
    if (res?.data) {
      setFeedback({
        type: "info",
        message: `Gateway status checked: ${res.data.status.toUpperCase()}`,
      });
      await reloadDetail();
    }
  };

  const handleCancel = async () => {
    setFeedback(null);
    const res = await executeCancel({ id: paymentId });
    if (res?.serverError?.message) {
      setFeedback({ type: "error", message: res.serverError.message });
      return;
    }
    if (res?.data) {
      setFeedback({
        type: "info",
        message: `Payment marked ${res.data.status.toUpperCase()}.`,
      });
      await reloadDetail();
    }
  };

  if (!payment) {
    return (
      <div className="space-y-4">
        <Link
          href="/payments"
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "h-8 gap-1.5 text-xs",
          )}
        >
          <IconArrowLeft className="size-3.5" />
          <span>Back to Payments</span>
        </Link>
        <div className="space-y-2 rounded-xl border border-destructive/20 bg-destructive/5 p-8 text-center">
          <IconAlertCircle className="mx-auto size-6 text-destructive" />
          <p className="text-sm font-semibold text-foreground">
            Payment record not found
          </p>
          <p className="text-xs text-muted-foreground">
            No payment found with ID {paymentId}
          </p>
        </div>
      </div>
    );
  }

  const isBusy = isVerifying || isCancelling;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 border-b border-border/40 pb-2">
        <div className="flex items-center gap-3">
          <Link
            href="/payments"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "h-8 gap-1.5 text-xs",
            )}
          >
            <IconArrowLeft className="size-3.5" />
            <span>Back</span>
          </Link>
          <div>
            <h1 className="font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              Payment Record
            </h1>
            <p className="font-mono text-xs text-muted-foreground">
              {payment.id}
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => handleCopy(payment.id, "id")}
          className="h-8 cursor-pointer gap-1.5 text-xs"
        >
          {copiedKey === "id" ? (
            <IconCheck className="size-3.5 text-emerald-500" />
          ) : (
            <IconCopy className="size-3.5" />
          )}
          <span className="hidden sm:inline">Copy ID</span>
        </Button>
      </div>

      <Card className="rounded-xl border border-border/70 bg-card">
        <CardContent className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <PaymentStatusBadge
              status={payment.status}
              className="px-3 py-1 text-xs"
            />
            <div>
              <span className="block text-xs font-semibold text-foreground uppercase">
                {payment.provider || "MXPay"} Gateway
              </span>
              <span className="block text-xs text-muted-foreground">
                {formatIst(payment.createdAt)}
              </span>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <span className="block text-xs text-muted-foreground">Amount</span>
            <span className="font-mono text-2xl font-bold text-foreground">
              {formatRupees(payment.amountRupees)}
            </span>
          </div>
        </CardContent>
      </Card>

      {payment.status === "pending" && (
        <Card className="rounded-xl border border-amber-500/40 bg-amber-500/5">
          <CardContent className="space-y-2 p-4 text-xs">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="space-y-0.5">
                <span className="font-semibold text-foreground">
                  Pending Payment Verification
                </span>
                <p className="text-[11px] text-muted-foreground">
                  Check live status with MXPay or mark this pending session
                  failed.
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  disabled={isBusy}
                  onClick={() => void handleVerify()}
                  className="h-8 cursor-pointer gap-1.5 bg-amber-500 text-xs font-semibold text-black hover:bg-amber-600"
                >
                  {isVerifying ? (
                    <IconLoader2 className="size-3.5 animate-spin" />
                  ) : (
                    <IconRefresh className="size-3.5" />
                  )}
                  <span>
                    {isVerifying ? "Checking..." : "Check Gateway Status"}
                  </span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isBusy}
                  onClick={() => void handleCancel()}
                  className="h-8 cursor-pointer border-destructive/30 text-xs text-destructive hover:bg-destructive/10"
                >
                  {isCancelling ? "Updating..." : "Mark Failed"}
                </Button>
              </div>
            </div>

            {feedback && (
              <p
                className={cn(
                  "text-xs font-medium",
                  feedback.type === "error"
                    ? "text-destructive"
                    : "text-foreground",
                )}
              >
                {feedback.message}
              </p>
            )}
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card className="rounded-xl border border-border/70 bg-card">
          <CardHeader className="border-b border-border/40 pb-2">
            <CardTitle className="text-sm font-semibold">
              Customer Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 pt-3 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">Player:</span>
              <Link
                href={`/user/detail?id=${encodeURIComponent(payment.authId)}`}
                className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
              >
                <span>{payment.user?.name || "Player"}</span>
                <IconExternalLink className="size-3" />
              </Link>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">Mobile:</span>
              <PhoneLink
                phone={
                  payment.user?.phone || payment.customerMobile || undefined
                }
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">User ID:</span>
              <button
                type="button"
                onClick={() => handleCopy(payment.authId, "auth")}
                className="inline-flex cursor-pointer items-center gap-1 font-mono text-xs text-muted-foreground hover:text-foreground"
              >
                <span>{payment.authId}</span>
                {copiedKey === "auth" ? (
                  <IconCheck className="size-3 text-emerald-500" />
                ) : (
                  <IconCopy className="size-3" />
                )}
              </button>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-xl border border-border/70 bg-card">
          <CardHeader className="border-b border-border/40 pb-2">
            <CardTitle className="text-sm font-semibold">
              Gateway Reference
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 pt-3 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">MXPay Order ID:</span>
              <span className="font-mono text-foreground">
                {payment.gatewayOrderId || "—"}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">MXPay Status:</span>
              <span className="font-mono text-foreground">
                {payment.mxpayStatus || "—"}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">UTR:</span>
              <span className="font-mono font-semibold text-foreground">
                {payment.utr || "—"}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">Gateway Txn ID:</span>
              <span className="font-mono text-foreground">
                {payment.gatewayTxnId || "—"}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">Captured Via:</span>
              <span className="font-mono text-foreground uppercase">
                {payment.capturedVia || "—"}
              </span>
            </div>
            {payment.transactionId && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Transaction Link:</span>
                <Link
                  href={`/transactions/detail?id=${encodeURIComponent(payment.transactionId)}`}
                  className="inline-flex items-center gap-1 font-mono text-primary hover:underline"
                >
                  <span>{payment.transactionId.slice(0, 10)}...</span>
                  <IconExternalLink className="size-3" />
                </Link>
              </div>
            )}
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">Paid At:</span>
              <span className="font-mono text-foreground">
                {formatIst(payment.paidAt)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">Expires At:</span>
              <span className="font-mono text-foreground">
                {formatIst(payment.expiresAt)}
              </span>
            </div>
            {(payment.errorCode || payment.errorDescription) && (
              <div className="flex items-center justify-between gap-2 text-destructive">
                <span>Error:</span>
                <span className="text-right font-mono">
                  {[payment.errorCode, payment.errorDescription]
                    .filter(Boolean)
                    .join(" — ")}
                </span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {payment.metadata && Object.keys(payment.metadata).length > 0 && (
        <Card className="rounded-xl border border-border/70 bg-card">
          <CardContent className="space-y-2 p-4 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-foreground">
                Financial Audit Logs & Metadata
              </h3>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() =>
                  handleCopy(JSON.stringify(payment.metadata, null, 2), "json")
                }
                className="h-7 cursor-pointer gap-1 text-xs"
              >
                {copiedKey === "json" ? (
                  <IconCheck className="size-3 text-emerald-500" />
                ) : (
                  <IconCopy className="size-3" />
                )}
                <span>Copy JSON</span>
              </Button>
            </div>
            <pre className="no-scrollbar max-h-64 overflow-x-auto rounded-lg border border-border/60 bg-muted/60 p-3 font-mono text-xs text-muted-foreground select-all">
              {JSON.stringify(payment.metadata, null, 2)}
            </pre>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  IconAlertCircle,
  IconArrowLeft,
  IconBrandWhatsapp,
  IconCalendar,
  IconCheck,
  IconClock,
  IconCopy,
  IconEdit,
  IconExternalLink,
  IconPhone,
  IconRefresh,
  IconTrash,
  IconX,
} from "@tabler/icons-react";
import { useAction } from "next-safe-action/hooks";
import { formatDisplayPhone } from "@repo/auth/schemas";
import type {
  Transaction,
  TransactionKind,
  TransactionStatus,
} from "@repo/transactions/types";
import { formatRupees } from "@repo/transactions/utils";
import { Badge } from "@repo/ui/components/ui/badge";
import { Button, buttonVariants } from "@repo/ui/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/ui/card";
import { cn } from "@repo/ui/lib/utils";
import {
  TransactionKindBadge,
  TransactionStatusBadge,
} from "@/features/transactions/components/transaction-badges";
import {
  deleteTransactionAction,
  getTransactionDetailAction,
  updateTransactionDetailsAction,
  updateTransactionStatusAction,
} from "../actions/admin-transactions.actions";
import {
  DeleteTransactionModal,
  EditTransactionModal,
  TransactionStatusModal,
} from "./transaction-modals";

const dateTimeFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

function formatDurationSince(isoDate: string): string {
  const diffMs = Math.max(0, Date.now() - new Date(isoDate).getTime());
  const minutes = Math.floor(diffMs / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min${minutes === 1 ? "" : "s"} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} day${days === 1 ? "" : "s"} ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} month${months === 1 ? "" : "s"} ago`;
  const years = Math.floor(months / 12);
  return `${years} year${years === 1 ? "" : "s"} ago`;
}

function formatRecordAge(isoDate: string): string {
  const diffMs = Math.max(0, Date.now() - new Date(isoDate).getTime());
  const hours = Math.floor(diffMs / 3_600_000);
  if (hours < 1) return "< 1 hour";
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"}`;
  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? "" : "s"}`;
}

export interface TransactionDetailViewProps {
  transactionId: string;
  initialData: Transaction | null;
}

export function TransactionDetailView({
  transactionId,
  initialData,
}: TransactionDetailViewProps) {
  const router = useRouter();
  const [tx, setTx] = React.useState<Transaction | null>(initialData);
  const [copied, setCopied] = React.useState(false);
  const [statusTarget, setStatusTarget] = React.useState<
    "success" | "failed" | null
  >(null);
  const [isEditOpen, setIsEditOpen] = React.useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = React.useState(false);

  const { executeAsync: executeDetail, isExecuting: isDetailExecuting } =
    useAction(getTransactionDetailAction);
  const statusAction = useAction(updateTransactionStatusAction);
  const updateAction = useAction(updateTransactionDetailsAction);
  const deleteAction = useAction(deleteTransactionAction);

  const refresh = React.useCallback(async () => {
    const res = await executeDetail({ id: transactionId });
    if (res?.data !== undefined) {
      setTx(res.data);
    }
  }, [executeDetail, transactionId]);

  const handleCopyId = () => {
    if (!tx) return;
    void navigator.clipboard.writeText(tx.id);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleConfirmStatus = async (
    id: string,
    target: "success" | "failed",
    note?: string,
  ) => {
    const res = await statusAction.executeAsync({ id, status: target, note });
    if (res?.serverError?.message) throw new Error(res.serverError.message);
    if (res?.data) setTx(res.data);
  };

  const handleConfirmEdit = async (input: {
    id: string;
    amount?: number;
    kind?: TransactionKind;
    status?: TransactionStatus;
    note?: string;
  }) => {
    const res = await updateAction.executeAsync(input);
    if (res?.serverError?.message) throw new Error(res.serverError.message);
    if (res?.data) setTx(res.data);
  };

  const handleConfirmDelete = async (id: string) => {
    const res = await deleteAction.executeAsync({ id });
    if (res?.serverError?.message) throw new Error(res.serverError.message);
    router.replace("/admin/transactions");
  };

  const clean10 = (tx?.user?.phone || "").replace(/\D/g, "").slice(-10);

  const titleColor =
    tx?.status === "success"
      ? "text-emerald-600 dark:text-emerald-400"
      : tx?.status === "pending"
        ? "text-amber-600 dark:text-amber-400"
        : tx?.status === "failed"
          ? "text-rose-600 dark:text-rose-400"
          : "text-foreground";

  return (
    <div className="min-w-0 space-y-5">
      {/* Top Bar: Back + first ID characters colored by status, and Refresh */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            className="h-8 shrink-0 gap-1.5 border border-border text-xs"
            nativeButton={false}
            render={<Link href="/admin/transactions" />}
          >
            <IconArrowLeft className="size-3.5" />
            <span>Back</span>
          </Button>

          <h1
            className={cn(
              "truncate font-mono text-base font-bold tracking-tight sm:text-xl",
              titleColor,
            )}
          >
            #{transactionId.slice(0, 8)}
          </h1>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void refresh()}
          disabled={isDetailExecuting}
          className="h-8 shrink-0 gap-1.5 border border-border/70 px-2.5 text-xs font-semibold shadow-2xs"
          aria-label="Refresh"
          title="Refresh"
        >
          <IconRefresh
            className={cn(
              "size-3.5",
              isDetailExecuting && "animate-spin text-primary",
            )}
          />
          <span className="hidden sm:inline">
            {isDetailExecuting ? "Refreshing..." : "Refresh"}
          </span>
        </Button>
      </div>

      {!tx ? (
        <Card className="border-border/80 shadow-xs">
          <CardContent className="flex min-h-[280px] flex-col items-center justify-center space-y-3 p-8 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <IconAlertCircle className="size-6" />
            </div>
            <h2 className="text-sm font-bold">Transaction Not Found</h2>
            <p className="max-w-md text-xs text-muted-foreground">
              No record found for ID #{transactionId}.
            </p>
            <Link
              href="/admin/transactions"
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "border border-border",
              )}
            >
              Back to Transactions
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Box 1: Transaction & User Info + Edit Controls */}
          <Card className="flex min-w-0 flex-col justify-between border-border/80 shadow-xs">
            <CardHeader className="border-b border-border/40 pb-3">
              <CardTitle className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                Transaction Details
              </CardTitle>
            </CardHeader>

            <CardContent className="flex flex-1 flex-col justify-between gap-4 pt-3.5 text-xs">
              <div className="space-y-4">
                <div className="min-w-0">
                  <span className="block text-[11px] font-semibold text-muted-foreground uppercase">
                    Transaction ID
                  </span>
                  <div className="mt-1 flex min-w-0 items-center gap-2">
                    <code className="min-w-0 flex-1 truncate rounded-md bg-muted px-2 py-1 font-mono text-xs font-semibold text-foreground">
                      {tx.id}
                    </code>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-xs"
                      onClick={handleCopyId}
                      className="shrink-0 border border-border"
                      title="Copy Transaction ID"
                    >
                      {copied ? (
                        <IconCheck className="size-3.5 text-emerald-500" />
                      ) : (
                        <IconCopy className="size-3.5" />
                      )}
                    </Button>
                  </div>
                </div>

                {/* User Info in First Box Only: Clickable Name & WhatsApp Before Phone */}
                <div className="grid grid-cols-1 gap-3 border-t border-border/40 pt-3 sm:grid-cols-2">
                  <div className="min-w-0">
                    <span className="block text-[11px] font-semibold text-muted-foreground uppercase">
                      User
                    </span>
                    <div className="mt-1 flex items-center">
                      <Link
                        href={`/admin/user/${tx.authId}`}
                        className="inline-flex min-w-0 items-center gap-1.5 font-semibold text-primary hover:underline"
                        title="Open User Profile"
                      >
                        <span className="truncate">
                          {tx.user?.name || "Unknown Player"}
                        </span>
                        <IconExternalLink className="size-3.5 shrink-0" />
                      </Link>
                    </div>
                  </div>

                  <div>
                    <span className="flex items-center gap-1 text-[11px] font-semibold text-muted-foreground uppercase">
                      <IconPhone className="size-3 text-primary" /> Mobile /
                      Phone
                    </span>
                    <div className="mt-1 flex items-center gap-1.5">
                      {clean10.length === 10 ? (
                        <a
                          href={`https://wa.me/91${clean10}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center rounded p-1 text-emerald-500 transition-colors hover:bg-emerald-500/10 hover:text-emerald-400"
                          title="Open WhatsApp"
                        >
                          <IconBrandWhatsapp className="size-3.5" />
                        </a>
                      ) : null}
                      <span className="font-mono font-bold text-foreground">
                        {tx.user?.phone
                          ? formatDisplayPhone(tx.user.phone)
                          : "-"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 border-t border-border/40 pt-3 sm:grid-cols-2">
                  <div>
                    <span className="block text-[11px] font-semibold text-muted-foreground uppercase">
                      Amount
                    </span>
                    <p className="mt-1 font-mono text-sm font-bold text-foreground">
                      {formatRupees(tx.amount)}
                    </p>
                  </div>

                  <div>
                    <span className="block text-[11px] font-semibold text-muted-foreground uppercase">
                      Type
                    </span>
                    <div className="mt-1">
                      <TransactionKindBadge kind={tx.kind} />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 border-t border-border/40 pt-3 sm:grid-cols-2">
                  <div>
                    <span className="block text-[11px] font-semibold text-muted-foreground uppercase">
                      Status
                    </span>
                    <div className="mt-1">
                      <TransactionStatusBadge status={tx.status} />
                    </div>
                  </div>

                  <div>
                    <span className="block text-[11px] font-semibold text-muted-foreground uppercase">
                      Method
                    </span>
                    <div className="mt-1">
                      <Badge
                        variant="outline"
                        className="text-[10px]"
                      >
                        {tx.isAutomatic ? "Automatic" : "Manual"}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="border-t border-border/40 pt-3">
                  <span className="block text-[11px] font-semibold text-muted-foreground uppercase">
                    User Note
                  </span>
                  <p className="mt-1 rounded-md border border-border/50 bg-muted/40 p-2 text-foreground select-all">
                    {tx.note || "—"}
                  </p>
                </div>

                <div className="border-t border-border/40 pt-3">
                  <span className="block text-[11px] font-semibold text-muted-foreground uppercase">
                    System Note
                  </span>
                  <p className="mt-1 rounded-md border border-border/50 bg-muted/40 p-2 font-mono text-[11px] text-foreground">
                    {tx.systemNote || "—"}
                  </p>
                </div>

                {tx.refId ? (
                  <div className="border-t border-border/40 pt-3">
                    <span className="block text-[11px] font-semibold text-muted-foreground uppercase">
                      Reference ID
                    </span>
                    <code className="mt-1 inline-block rounded bg-muted px-2 py-0.5 font-mono text-xs font-semibold text-foreground">
                      {tx.refId}
                    </code>
                  </div>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-border/40 pt-3">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsEditOpen(true)}
                  className="h-8 gap-1.5 border border-border text-xs font-semibold"
                >
                  <IconEdit className="size-3.5" />
                  <span>Edit</span>
                </Button>

                {tx.status === "pending" ? (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setStatusTarget("success")}
                      disabled={statusAction.isExecuting}
                      className="h-8 gap-1.5 border border-emerald-500/40 text-xs font-semibold text-emerald-500 hover:bg-emerald-500/10 hover:text-emerald-500"
                    >
                      <IconCheck className="size-3.5" />
                      <span>Approve</span>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setStatusTarget("failed")}
                      disabled={statusAction.isExecuting}
                      className="h-8 gap-1.5 border border-rose-500/40 text-xs font-semibold text-rose-500 hover:bg-rose-500/10 hover:text-rose-500"
                    >
                      <IconX className="size-3.5" />
                      <span>Decline</span>
                    </Button>
                  </>
                ) : null}
              </div>
            </CardContent>
          </Card>

          {/* Box 2: Timeline History & Delete Control */}
          <Card className="flex min-w-0 flex-col justify-between border-border/80 shadow-xs">
            <CardHeader className="border-b border-border/40 pb-3">
              <CardTitle className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                Timeline History
              </CardTitle>
            </CardHeader>

            <CardContent className="flex flex-1 flex-col justify-between gap-4 pt-3.5 text-xs">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 rounded-lg border border-border/50 bg-muted/40 p-2.5">
                  <span className="flex items-center gap-1.5 font-semibold text-foreground">
                    <IconCalendar className="size-3.5 shrink-0 text-muted-foreground" />
                    Created At
                  </span>
                  <div className="text-right">
                    <p className="font-mono font-semibold text-foreground">
                      {dateTimeFormatter.format(new Date(tx.createdAt))}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {formatDurationSince(tx.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 rounded-lg border border-border/50 bg-muted/40 p-2.5">
                  <span className="flex items-center gap-1.5 font-semibold text-foreground">
                    <IconClock className="size-3.5 shrink-0 text-muted-foreground" />
                    Last Updated
                  </span>
                  <div className="text-right">
                    <p className="font-mono font-semibold text-foreground">
                      {dateTimeFormatter.format(new Date(tx.updatedAt))}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {formatDurationSince(tx.updatedAt)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 rounded-lg border border-border/50 bg-muted/40 p-2.5">
                  <span className="font-semibold text-foreground">
                    Transaction Age
                  </span>
                  <span className="font-mono font-bold text-primary">
                    {formatRecordAge(tx.createdAt)}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-end border-t border-border/40 pt-3">
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => setIsDeleteOpen(true)}
                  className="h-8 gap-1.5 border border-destructive/40 text-xs font-semibold"
                >
                  <IconTrash className="size-3.5" />
                  <span>Delete</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <TransactionStatusModal
        isOpen={statusTarget !== null}
        onClose={() => setStatusTarget(null)}
        transaction={tx}
        targetStatus={statusTarget ?? "success"}
        onConfirm={handleConfirmStatus}
        isPending={statusAction.isExecuting}
      />

      <EditTransactionModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        transaction={tx}
        onConfirm={handleConfirmEdit}
        isPending={updateAction.isExecuting}
      />

      <DeleteTransactionModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        transaction={tx}
        onConfirm={handleConfirmDelete}
        isPending={deleteAction.isExecuting}
      />
    </div>
  );
}

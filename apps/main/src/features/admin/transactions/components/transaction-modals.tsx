"use client";

import * as React from "react";
import {
  IconAlertTriangle,
  IconCheck,
  IconLoader2,
  IconMinus,
  IconPlus,
  IconX,
} from "@tabler/icons-react";
import {
  transactionKindValues,
  transactionStatusValues,
  type Transaction,
  type TransactionKind,
  type TransactionStatus,
} from "@repo/transactions/types";
import {
  formatRupees,
  getTransactionKindLabel,
} from "@repo/transactions/utils";
import { Button } from "@repo/ui/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@repo/ui/components/ui/dialog";
import { Input } from "@repo/ui/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui/components/ui/select";
import { cn } from "@repo/ui/lib/utils";

const STATUS_LABELS: Record<TransactionStatus, string> = {
  pending: "Pending",
  success: "Success",
  failed: "Failed",
};

export interface TransactionStatusModalProps {
  isOpen: boolean;
  onClose: () => void;
  transaction: Transaction | null;
  targetStatus: "success" | "failed";
  onConfirm: (
    id: string,
    status: "success" | "failed",
    note?: string,
  ) => Promise<void>;
  isPending?: boolean;
}

function StatusModalForm({
  transaction,
  targetStatus,
  onConfirm,
  onClose,
  isPending,
}: {
  transaction: Transaction;
  targetStatus: "success" | "failed";
  onConfirm: (
    id: string,
    status: "success" | "failed",
    note?: string,
  ) => Promise<void>;
  onClose: () => void;
  isPending: boolean;
}) {
  const [note, setNote] = React.useState("");
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const isApprove = targetStatus === "success";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    try {
      await onConfirm(transaction.id, targetStatus, note.trim() || undefined);
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to update status",
      );
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4"
    >
      <div className="space-y-1.5 rounded-lg border border-border/60 bg-muted/40 p-3 text-xs">
        <div className="flex justify-between gap-2">
          <span className="text-muted-foreground">Player</span>
          <span className="font-semibold text-foreground">
            {transaction.user?.name || transaction.authId}
          </span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-muted-foreground">Amount</span>
          <span className="font-mono font-bold text-foreground">
            {formatRupees(transaction.amount)}
          </span>
        </div>
        {transaction.note && (
          <div className="border-t border-border/40 pt-1.5">
            <span className="text-[11px] font-medium text-muted-foreground">
              Details
            </span>
            <p className="mt-0.5 rounded border border-border/50 bg-card p-1.5 font-mono text-xs break-all select-all">
              {transaction.note}
            </p>
          </div>
        )}
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium text-foreground">
          {isApprove ? "Approval Note" : "Decline Reason"}
        </label>
        <Input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="h-9 text-xs"
        />
      </div>

      {errorMsg && (
        <p className="text-xs font-medium text-destructive">{errorMsg}</p>
      )}

      <DialogFooter className="grid grid-cols-2 gap-2 sm:grid-cols-2">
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
          type="submit"
          size="sm"
          disabled={isPending}
          variant={isApprove ? "default" : "destructive"}
          className={cn(
            "gap-1.5 border font-semibold",
            isApprove ? "border-primary" : "border-destructive/40",
          )}
        >
          {isPending ? (
            <IconLoader2 className="size-3.5 animate-spin" />
          ) : isApprove ? (
            <IconCheck className="size-3.5" />
          ) : (
            <IconX className="size-3.5" />
          )}
          <span>{isApprove ? "Approve" : "Decline"}</span>
        </Button>
      </DialogFooter>
    </form>
  );
}

export function TransactionStatusModal({
  isOpen,
  onClose,
  transaction,
  targetStatus,
  onConfirm,
  isPending = false,
}: TransactionStatusModalProps) {
  if (!transaction) return null;
  const isApprove = targetStatus === "success";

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
            {isApprove ? "Approve Transaction" : "Decline Transaction"}
          </DialogTitle>
          <DialogDescription>
            {getTransactionKindLabel(transaction.kind)} •{" "}
            {formatRupees(transaction.amount)}
          </DialogDescription>
        </DialogHeader>

        {isOpen && (
          <StatusModalForm
            key={`${transaction.id}-${targetStatus}`}
            transaction={transaction}
            targetStatus={targetStatus}
            onConfirm={onConfirm}
            onClose={onClose}
            isPending={isPending}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

export interface EditTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  transaction: Transaction | null;
  onConfirm: (input: {
    id: string;
    amount?: number;
    kind?: TransactionKind;
    status?: TransactionStatus;
    note?: string;
  }) => Promise<void>;
  isPending?: boolean;
}

function EditTransactionForm({
  transaction,
  onConfirm,
  onClose,
  isPending,
}: {
  transaction: Transaction;
  onConfirm: EditTransactionModalProps["onConfirm"];
  onClose: () => void;
  isPending: boolean;
}) {
  const [amount, setAmount] = React.useState<string>(
    String(transaction.amount),
  );
  const [kind, setKind] = React.useState<TransactionKind>(transaction.kind);
  const [status, setStatus] = React.useState<TransactionStatus>(
    transaction.status,
  );
  const [note, setNote] = React.useState(transaction.note ?? "");
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const parsedAmount = Number.parseInt(amount, 10);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setErrorMsg("Amount must be greater than ₹0");
      return;
    }

    try {
      await onConfirm({
        id: transaction.id,
        amount: parsedAmount,
        kind,
        status,
        note: note.trim(),
      });
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to update transaction",
      );
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3.5"
    >
      <div className="space-y-1">
        <label className="text-xs font-medium text-foreground">Amount</label>
        <Input
          type="number"
          min={1}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="h-9 font-mono text-xs"
        />
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div className="space-y-1">
          <label className="text-xs font-medium text-foreground">Type</label>
          <Select
            value={kind}
            onValueChange={(val) => setKind(val as TransactionKind)}
          >
            <SelectTrigger className="h-9 w-full text-xs">
              <SelectValue>{getTransactionKindLabel(kind)}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {transactionKindValues.map((k) => (
                  <SelectItem
                    key={k}
                    value={k}
                  >
                    {getTransactionKindLabel(k)}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium text-foreground">Status</label>
          <Select
            value={status}
            onValueChange={(val) => setStatus(val as TransactionStatus)}
          >
            <SelectTrigger className="h-9 w-full text-xs">
              <SelectValue>{STATUS_LABELS[status]}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {transactionStatusValues.map((st) => (
                  <SelectItem
                    key={st}
                    value={st}
                  >
                    {STATUS_LABELS[st]}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-1">
        <label className="text-xs font-medium text-foreground">Note</label>
        <Input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="h-9 text-xs"
        />
      </div>

      {errorMsg && (
        <p className="text-xs font-medium text-destructive">{errorMsg}</p>
      )}

      <DialogFooter className="grid grid-cols-2 gap-2 sm:grid-cols-2">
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
          type="submit"
          size="sm"
          disabled={isPending}
          className="border border-primary font-semibold"
        >
          {isPending && <IconLoader2 className="size-3.5 animate-spin" />}
          <span>Save</span>
        </Button>
      </DialogFooter>
    </form>
  );
}

export function EditTransactionModal({
  isOpen,
  onClose,
  transaction,
  onConfirm,
  isPending = false,
}: EditTransactionModalProps) {
  if (!transaction) return null;

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Transaction</DialogTitle>
          <DialogDescription>Update transaction fields.</DialogDescription>
        </DialogHeader>

        {isOpen && (
          <EditTransactionForm
            key={transaction.id}
            transaction={transaction}
            onConfirm={onConfirm}
            onClose={onClose}
            isPending={isPending}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

export interface DeleteTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  transaction: Transaction | null;
  onConfirm: (id: string) => Promise<void>;
  isPending?: boolean;
}

export function DeleteTransactionModal({
  isOpen,
  onClose,
  transaction,
  onConfirm,
  isPending = false,
}: DeleteTransactionModalProps) {
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  if (!transaction) return null;

  const handleDelete = async () => {
    setErrorMsg(null);
    try {
      await onConfirm(transaction.id);
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to delete transaction",
      );
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-destructive">
            <IconAlertTriangle className="size-4" />
            <span>Delete Transaction</span>
          </DialogTitle>
          <DialogDescription>
            Remove #{transaction.id.slice(0, 8)} (
            {formatRupees(transaction.amount)})?
          </DialogDescription>
        </DialogHeader>

        {errorMsg && (
          <p className="text-xs font-medium text-destructive">{errorMsg}</p>
        )}

        <DialogFooter className="grid grid-cols-2 gap-2 sm:grid-cols-2">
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
            variant="destructive"
            size="sm"
            disabled={isPending}
            onClick={() => void handleDelete()}
            className="border border-destructive/40 font-semibold"
          >
            {isPending && <IconLoader2 className="size-3.5 animate-spin" />}
            <span>Delete</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export interface AdminWalletFundsModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: "add" | "deduct" | null;
  userName: string;
  currentBalance: number;
  onConfirm: (data: {
    type: "add" | "deduct";
    amount: number;
    note?: string;
  }) => Promise<void>;
  isPending?: boolean;
}

function AdminWalletFundsForm({
  type,
  currentBalance,
  onConfirm,
  onClose,
  isPending,
}: {
  type: "add" | "deduct";
  currentBalance: number;
  onConfirm: (data: {
    type: "add" | "deduct";
    amount: number;
    note?: string;
  }) => Promise<void>;
  onClose: () => void;
  isPending: boolean;
}) {
  const [amountInput, setAmountInput] = React.useState("");
  const [note, setNote] = React.useState("");
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const isAdd = type === "add";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const parsedAmount = Number(amountInput);
    if (!Number.isInteger(parsedAmount) || parsedAmount <= 0) {
      setErrorMsg("Enter a valid positive whole amount");
      return;
    }
    if (!isAdd && parsedAmount > currentBalance) {
      setErrorMsg(
        `Insufficient balance. Available: ${formatRupees(currentBalance)}`,
      );
      return;
    }

    try {
      await onConfirm({
        type,
        amount: parsedAmount,
        note: note.trim() || undefined,
      });
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to update wallet funds",
      );
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3"
    >
      <div className="flex items-center justify-between rounded-lg border border-border/70 bg-muted/40 px-3 py-2 text-xs">
        <span className="text-muted-foreground">Current Balance</span>
        <span className="font-mono font-bold text-foreground tabular-nums">
          {formatRupees(currentBalance)}
        </span>
      </div>

      <div className="space-y-1">
        <label className="text-xs font-medium text-foreground">
          Amount (₹)
        </label>
        <Input
          type="number"
          min={1}
          max={!isAdd ? Math.max(1, currentBalance) : undefined}
          value={amountInput}
          onChange={(e) => {
            setAmountInput(e.target.value);
            setErrorMsg(null);
          }}
          className="h-9 font-mono text-xs font-semibold"
          autoFocus
        />
      </div>

      <div className="space-y-1">
        <label className="text-xs font-medium text-foreground">
          Note <span className="text-muted-foreground">(Optional)</span>
        </label>
        <Input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="h-9 text-xs"
        />
      </div>

      {errorMsg && (
        <p className="text-xs font-medium text-destructive">{errorMsg}</p>
      )}

      <DialogFooter className="grid grid-cols-2 gap-2 sm:grid-cols-2">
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
          type="submit"
          variant={isAdd ? "default" : "destructive"}
          size="sm"
          disabled={isPending}
          className={cn(
            "border font-semibold",
            isAdd
              ? "border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700"
              : "border-destructive/40",
          )}
        >
          {isPending && <IconLoader2 className="size-3.5 animate-spin" />}
          <span>{isAdd ? "Add Funds" : "Deduct Funds"}</span>
        </Button>
      </DialogFooter>
    </form>
  );
}

export function AdminWalletFundsModal({
  isOpen,
  onClose,
  type,
  userName,
  currentBalance,
  onConfirm,
  isPending = false,
}: AdminWalletFundsModalProps) {
  if (!type) return null;
  const isAdd = type === "add";

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle
            className={cn(
              "flex items-center gap-2",
              isAdd ? "text-emerald-600" : "text-destructive",
            )}
          >
            {isAdd ? (
              <IconPlus className="size-4" />
            ) : (
              <IconMinus className="size-4" />
            )}
            <span>{isAdd ? "Add Funds" : "Deduct Funds"}</span>
          </DialogTitle>
          <DialogDescription>
            {isAdd
              ? `Credit funds directly to ${userName}'s wallet (auto-approved).`
              : `Deduct funds directly from ${userName}'s wallet (auto-approved).`}
          </DialogDescription>
        </DialogHeader>

        {isOpen && (
          <AdminWalletFundsForm
            key={type}
            type={type}
            currentBalance={currentBalance}
            onConfirm={onConfirm}
            onClose={onClose}
            isPending={isPending}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

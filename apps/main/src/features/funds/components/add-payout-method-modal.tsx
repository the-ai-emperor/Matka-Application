"use client";

import * as React from "react";
import { IconAlertTriangle } from "@tabler/icons-react";
import { useAction } from "next-safe-action/hooks";
import type { PayoutMethod, PayoutMethodType } from "@repo/transactions/types";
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
import { createPayoutMethodAction } from "../actions/funds.actions";

export interface AddPayoutMethodModalProps {
  isOpen: boolean;
  onClose: () => void;
  isMaintenance?: boolean;
  onSuccess?: (created: PayoutMethod) => void;
}

function AddPayoutMethodForm({
  onClose,
  isMaintenance = false,
  onSuccess,
}: Omit<AddPayoutMethodModalProps, "isOpen">) {
  const [type, setType] = React.useState<PayoutMethodType>("upi");
  const [title, setTitle] = React.useState("");
  const [upiId, setUpiId] = React.useState("");
  const [bankName, setBankName] = React.useState("");
  const [accountNumber, setAccountNumber] = React.useState("");
  const [ifscCode, setIfscCode] = React.useState("");
  const [holderName, setHolderName] = React.useState("");
  const [phoneNumber, setPhoneNumber] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);

  const { executeAsync: executeCreate, isExecuting: isPending } = useAction(
    createPayoutMethodAction,
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isMaintenance) {
      setError(
        "This action is temporarily restricted during scheduled maintenance.",
      );
      return;
    }
    setError(null);
    if (type === "upi" && !upiId.trim()) {
      setError("Please enter a valid UPI ID");
      return;
    }
    if (
      type === "bank" &&
      (!bankName.trim() || !accountNumber.trim() || !ifscCode.trim())
    ) {
      setError("Please enter complete bank details");
      return;
    }
    if (type === "phone" && !phoneNumber.trim()) {
      setError("Please enter a valid 10-digit mobile number");
      return;
    }

    const res = await executeCreate({
      type,
      title:
        title.trim() ||
        (type === "upi"
          ? "UPI ID"
          : type === "bank"
            ? bankName.trim()
            : "Mobile Number"),
      upiId: type === "upi" ? upiId.trim() : undefined,
      bankName: type === "bank" ? bankName.trim() : undefined,
      accountNumber: type === "bank" ? accountNumber.trim() : undefined,
      ifscCode: type === "bank" ? ifscCode.trim().toUpperCase() : undefined,
      accountHolderName: type === "bank" ? holderName.trim() : undefined,
      phoneNumber: type === "phone" ? phoneNumber.trim() : undefined,
    });

    if (res?.serverError?.message) {
      setError(res.serverError.message);
      return;
    }

    if (res?.validationErrors) {
      setError("Enter valid payout details.");
      return;
    }

    if (res?.data) {
      onSuccess?.(res.data);
      onClose();
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3.5"
    >
      {isMaintenance && (
        <div className="flex items-center gap-2 rounded-lg border border-border/70 bg-muted/40 p-2.5 text-xs text-muted-foreground">
          <IconAlertTriangle className="size-4 shrink-0 text-amber-500" />
          <span>
            This action is temporarily restricted for scheduled system
            maintenance.
          </span>
        </div>
      )}

      <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-border/50 bg-muted/60 p-1 text-xs font-medium">
        {(["upi", "bank", "phone"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => {
              setType(t);
              setError(null);
            }}
            className={cn(
              "cursor-pointer rounded-lg border py-1.5 capitalize transition-all",
              type === t
                ? "border-border/60 bg-card font-bold text-foreground shadow-xs"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {t === "upi" ? "UPI ID" : t === "bank" ? "Bank A/C" : "Phone"}
          </button>
        ))}
      </div>

      {type === "upi" && (
        <div className="space-y-2">
          <div className="space-y-1">
            <label className="text-xs font-medium text-foreground">
              UPI Address / VPA
            </label>
            <Input
              type="text"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              required
              className="h-9 font-mono text-xs"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-foreground">
              Account Label (Optional)
            </label>
            <Input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="h-9 text-xs"
            />
          </div>
        </div>
      )}

      {type === "bank" && (
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-foreground">
                Bank Name
              </label>
              <Input
                type="text"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                required
                className="h-9 text-xs"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-foreground">
                Account Holder
              </label>
              <Input
                type="text"
                value={holderName}
                onChange={(e) => setHolderName(e.target.value)}
                required
                className="h-9 text-xs"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-foreground">
                Account Number
              </label>
              <Input
                type="text"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                required
                className="h-9 font-mono text-xs"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-foreground">
                IFSC Code
              </label>
              <Input
                type="text"
                value={ifscCode}
                onChange={(e) => setIfscCode(e.target.value)}
                required
                className="h-9 font-mono text-xs uppercase"
              />
            </div>
          </div>
        </div>
      )}

      {type === "phone" && (
        <div className="space-y-2">
          <div className="space-y-1">
            <label className="text-xs font-medium text-foreground">
              10-Digit Mobile Number
            </label>
            <Input
              type="tel"
              maxLength={10}
              value={phoneNumber}
              onChange={(e) =>
                setPhoneNumber(e.target.value.replace(/\D/g, ""))
              }
              required
              className="h-9 font-mono text-xs"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-foreground">
              Account Label (Optional)
            </label>
            <Input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="h-9 text-xs"
            />
          </div>
        </div>
      )}

      {error && <p className="text-xs font-medium text-destructive">{error}</p>}

      <div className="flex justify-end gap-2 border-t border-border/40 pt-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onClose}
          disabled={isPending}
          className="border border-border"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          size="sm"
          disabled={isMaintenance || isPending}
          className="border border-primary font-semibold"
        >
          {isPending ? "Saving..." : "Save Method"}
        </Button>
      </div>
    </form>
  );
}

export function AddPayoutMethodModal({
  isOpen,
  onClose,
  isMaintenance = false,
  onSuccess,
}: AddPayoutMethodModalProps) {
  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Payout Method</DialogTitle>
          <DialogDescription>
            Save account details to receive payouts.
          </DialogDescription>
        </DialogHeader>

        {isOpen && (
          <AddPayoutMethodForm
            onClose={onClose}
            isMaintenance={isMaintenance}
            onSuccess={onSuccess}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

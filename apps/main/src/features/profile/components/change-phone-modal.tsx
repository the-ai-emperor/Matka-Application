"use client";

import * as React from "react";
import { useApiAction as useAction } from "@/lib/api-client";
import { IconCheck, IconPhone } from "@tabler/icons-react";
import { AUTH_CONFIG, PHONE_REGEX } from "@repo/auth/schemas";
import { PhoneLink } from "@repo/common/components/phone-link";
import { useAuthStore } from "@repo/auth/stores/auth-store";
import { Button } from "@repo/ui/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@repo/ui/components/ui/dialog";
import { Input } from "@repo/ui/components/ui/input";
import { changeOwnPhoneAction } from "../actions/profile.actions";

export interface ChangePhoneModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPhone: string;
}

export function ChangePhoneModal({
  isOpen,
  onClose,
  currentPhone,
}: ChangePhoneModalProps) {
  const [newPhone, setNewPhone] = React.useState("");
  const [error, setError] = React.useState("");
  const [success, setSuccess] = React.useState(false);
  const setSession = useAuthStore((s) => s.setSession);
  const { executeAsync, isExecuting } = useAction(changeOwnPhoneAction);

  React.useEffect(() => {
    if (isOpen) {
      setNewPhone("");
      setError("");
      setSuccess(false);
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newPhone.trim();
    if (!PHONE_REGEX.test(trimmed)) {
      setError("Please enter a valid 10-digit mobile number");
      return;
    }

    if (trimmed === currentPhone) {
      setError(
        "New mobile number must be different from current mobile number",
      );
      return;
    }

    setError("");
    const res = await executeAsync({ newPhone: trimmed });
    if (res?.serverError?.message) {
      setError(res.serverError.message);
      return;
    }
    if (res?.validationErrors) {
      setError("Please enter a valid 10-digit mobile number");
      return;
    }
    if (res?.data) {
      setSession(res.data);
    }

    setSuccess(true);
    setTimeout(() => {
      onClose();
    }, 1200);
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Change Mobile Number</DialogTitle>
          <DialogDescription>
            Update the mobile number associated with your account.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit}
          className="space-y-4"
        >
          {error ? (
            <div className="rounded-md border border-destructive/20 bg-destructive/10 p-2.5 text-xs text-destructive">
              {error}
            </div>
          ) : null}

          {success ? (
            <div className="flex items-center gap-1.5 rounded-md border border-emerald-500/20 bg-emerald-500/10 p-2.5 text-xs text-emerald-600">
              <IconCheck className="size-4 shrink-0" />
              <span>Mobile number updated successfully!</span>
            </div>
          ) : null}

          <div className="space-y-1 rounded-lg border border-border/50 bg-muted/30 p-2.5 text-xs">
            <span className="block text-[11px] text-muted-foreground">
              Current Mobile:
            </span>
            <PhoneLink
              phone={currentPhone}
              textClassName="font-medium"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground">
              New Mobile Number
            </label>
            <div className="relative flex items-center">
              <div className="pointer-events-none absolute left-3 flex items-center gap-1 text-muted-foreground select-none">
                <IconPhone className="size-4 text-muted-foreground" />
                <span className="border-r border-border/80 pr-1.5 text-xs font-semibold tracking-wide text-foreground/80">
                  {AUTH_CONFIG.countryCode}
                </span>
              </div>
              <Input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={newPhone}
                onChange={(e) => {
                  setNewPhone(e.target.value.replace(/\D/g, "").slice(0, 10));
                  setError("");
                }}
                className="h-9 pl-[76px] font-mono text-xs"
                autoFocus
                disabled={isExecuting}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              disabled={isExecuting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isExecuting || newPhone.length < 10}
              className="gap-1.5"
            >
              <IconCheck className="size-4" />
              <span>{isExecuting ? "Updating..." : "Update Mobile"}</span>
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

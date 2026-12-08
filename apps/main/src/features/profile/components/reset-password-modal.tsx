"use client";

import * as React from "react";
import { useAction } from "next-safe-action/hooks";
import { IconCheck, IconKey, IconLock, IconSend } from "@tabler/icons-react";
import { PinInput } from "@repo/auth/components/pin-input";
import { AUTH_CONFIG } from "@repo/auth/schemas";
import { PhoneLink } from "@repo/common/components/phone-link";
import { Button } from "@repo/ui/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@repo/ui/components/ui/dialog";
import { Input } from "@repo/ui/components/ui/input";
import {
  requestOwnPinResetAction,
  resetOwnPinWithOtpAction,
} from "../actions/profile.actions";

export interface ResetPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  phone: string;
}

export function ResetPasswordModal({
  isOpen,
  onClose,
  phone,
}: ResetPasswordModalProps) {
  const [step, setStep] = React.useState<"send" | "verify">("send");
  const [otp, setOtp] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [error, setError] = React.useState("");
  const [success, setSuccess] = React.useState(false);

  const { executeAsync: execRequest, isExecuting: isRequesting } = useAction(
    requestOwnPinResetAction,
  );
  const { executeAsync: execReset, isExecuting: isResetting } = useAction(
    resetOwnPinWithOtpAction,
  );

  const isPending = isRequesting || isResetting;

  React.useEffect(() => {
    if (isOpen) {
      setStep("send");
      setOtp("");
      setNewPassword("");
      setError("");
      setSuccess(false);
    }
  }, [isOpen]);

  const handleSendOtp = async () => {
    setError("");
    const res = await execRequest();
    if (res?.serverError?.message) {
      setError(res.serverError.message);
      return;
    }
    setStep("verify");
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp.trim()) {
      setError("Please enter the verification OTP");
      return;
    }
    if (!/^\d{6}$/.test(newPassword)) {
      setError("Password must be a 6-digit number");
      return;
    }

    setError("");
    const res = await execReset({
      otp: otp.trim(),
      pin: newPassword,
    });

    if (res?.serverError?.message) {
      setError(res.serverError.message);
      return;
    }
    if (res?.validationErrors) {
      setError("Please check the OTP and 6-digit password.");
      return;
    }

    setSuccess(true);
    setTimeout(() => onClose(), 1200);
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
          <DialogTitle>Reset Password via OTP</DialogTitle>
          <DialogDescription>
            Send a verification code to <PhoneLink phone={phone} /> to set a new
            password.
          </DialogDescription>
        </DialogHeader>

        {error ? (
          <div className="rounded-md border border-destructive/20 bg-destructive/10 p-2 text-xs text-destructive">
            {error}
          </div>
        ) : null}

        {success ? (
          <div className="flex items-center gap-2 rounded-md border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs text-emerald-600">
            <IconCheck className="size-4 shrink-0" />
            <span>Password has been successfully reset!</span>
          </div>
        ) : step === "send" ? (
          <div className="space-y-4">
            <p className="text-xs text-muted-foreground">
              We will send a {AUTH_CONFIG.otpLength}-digit code to your
              registered mobile{" "}
              <PhoneLink
                phone={phone}
                textClassName="font-semibold"
              />
              .
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onClose}
                disabled={isPending}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={() => void handleSendOtp()}
                disabled={isPending}
                className="gap-1.5"
              >
                <IconSend className="size-4" />
                <span>{isPending ? "Sending OTP..." : "Send Reset Code"}</span>
              </Button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleResetSubmit}
            className="space-y-3"
          >
            <div className="space-y-1">
              <label className="text-xs font-medium text-foreground">
                Verification OTP
              </label>
              <div className="relative">
                <IconKey className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={otp}
                  onChange={(e) => {
                    setOtp(e.target.value);
                    setError("");
                  }}
                  className="h-9 pl-9 font-mono text-xs"
                  autoFocus
                  disabled={isPending}
                />
              </div>
            </div>
            <PinInput
              label="New Password"
              icon={<IconLock className="size-4" />}
              value={newPassword}
              onChange={(val) => {
                setNewPassword(val);
                setError("");
              }}
              disabled={isPending}
            />
            <div className="flex items-center justify-between pt-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => void handleSendOtp()}
                disabled={isPending}
                className="text-xs text-muted-foreground"
              >
                Resend OTP
              </Button>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onClose}
                  disabled={isPending}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={isPending || !otp.trim() || !newPassword}
                  className="gap-1.5"
                >
                  <IconCheck className="size-4" />
                  <span>{isPending ? "Resetting..." : "Confirm Reset"}</span>
                </Button>
              </div>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

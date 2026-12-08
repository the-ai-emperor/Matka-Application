"use client";

import * as React from "react";
import { useAction } from "next-safe-action/hooks";
import { IconCheck, IconEye, IconEyeOff, IconLock } from "@tabler/icons-react";
import { PinInput } from "@repo/auth/components/pin-input";
import { Button } from "@repo/ui/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@repo/ui/components/ui/dialog";
import { Input } from "@repo/ui/components/ui/input";
import { changeOwnPinAction } from "../actions/profile.actions";

export interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ChangePasswordModal({
  isOpen,
  onClose,
}: ChangePasswordModalProps) {
  const [currentPassword, setCurrentPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [error, setError] = React.useState("");
  const [success, setSuccess] = React.useState(false);
  const { executeAsync, isExecuting } = useAction(changeOwnPinAction);

  React.useEffect(() => {
    if (isOpen) {
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setShowPassword(false);
      setError("");
      setSuccess(false);
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword) {
      setError("Please enter your current password");
      return;
    }
    if (!/^\d{6}$/.test(newPassword)) {
      setError("New password must be a 6-digit number");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New password and confirm password do not match");
      return;
    }

    setError("");
    const res = await executeAsync({
      currentPin: currentPassword,
      newPin: newPassword,
      confirmPin: confirmPassword,
    });

    if (res?.serverError?.message) {
      setError(res.serverError.message);
      return;
    }
    if (res?.validationErrors) {
      setError("Please check your password inputs and try again.");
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
          <DialogTitle>Change Password</DialogTitle>
        </DialogHeader>

        <form
          onSubmit={handleSubmit}
          className="space-y-3"
        >
          {error ? (
            <div className="rounded-md border border-destructive/20 bg-destructive/10 p-2 text-xs text-destructive">
              {error}
            </div>
          ) : null}
          {success ? (
            <div className="flex items-center gap-1.5 rounded-md border border-emerald-500/20 bg-emerald-500/10 p-2.5 text-xs text-emerald-600">
              <IconCheck className="size-4 shrink-0" />
              <span>Password updated successfully!</span>
            </div>
          ) : null}

          <div className="space-y-1">
            <label className="text-xs font-medium text-foreground">
              Current Password
            </label>
            <div className="relative flex items-center">
              <IconLock className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type={showPassword ? "text" : "password"}
                value={currentPassword}
                onChange={(e) => {
                  setCurrentPassword(e.target.value);
                  setError("");
                }}
                className="h-9 pr-9 pl-9 text-xs"
                autoFocus
                disabled={isExecuting}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                tabIndex={-1}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2 text-muted-foreground hover:text-foreground"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <IconEyeOff /> : <IconEye />}
              </Button>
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
            disabled={isExecuting}
          />

          <PinInput
            label="Confirm New Password"
            icon={<IconLock className="size-4" />}
            value={confirmPassword}
            onChange={(val) => {
              setConfirmPassword(val);
              setError("");
            }}
            disabled={isExecuting}
          />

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
              disabled={isExecuting || !currentPassword || !newPassword}
              className="gap-1.5"
            >
              <IconCheck className="size-4" />
              <span>{isExecuting ? "Updating..." : "Update Password"}</span>
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

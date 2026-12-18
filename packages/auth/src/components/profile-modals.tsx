"use client";

import * as React from "react";
import {
  IconCheck,
  IconEye,
  IconEyeOff,
  IconKey,
  IconLock,
  IconSend,
  IconUser,
} from "@tabler/icons-react";
import { siteConfig } from "@repo/config";
import { Button } from "@repo/ui/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@repo/ui/components/ui/dialog";
import { Input } from "@repo/ui/components/ui/input";
import { type SafeActionOutcome } from "../lib/action-result";
import { AUTH_CONFIG, type ChangeOwnPinInput } from "../schemas";
import { useAuthStore } from "../stores/auth-store";
import type { AuthUser } from "../types";
import { PinInput } from "./pin-input";

export interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentName: string;
  onUpdateProfile: (input: {
    name: string;
  }) => Promise<SafeActionOutcome<AuthUser> | undefined>;
}

export function EditProfileModal({
  isOpen,
  onClose,
  currentName,
  onUpdateProfile,
}: EditProfileModalProps) {
  const [name, setName] = React.useState(currentName);
  const [error, setError] = React.useState("");
  const [isExecuting, setIsExecuting] = React.useState(false);
  const token = useAuthStore((s) => s.token);
  const setSession = useAuthStore((s) => s.setSession);

  React.useEffect(() => {
    if (isOpen) {
      setName(currentName);
      setError("");
    }
  }, [isOpen, currentName]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError("Please enter a valid display name");
      return;
    }

    setError("");
    setIsExecuting(true);
    try {
      const res = await onUpdateProfile({ name: trimmed });
      if (res?.serverError?.message) {
        setError(res.serverError.message);
        return;
      }
      if (res?.validationErrors) {
        setError("Please enter a valid display name");
        return;
      }
      if (res?.data) {
        setSession({ user: res.data, token: token ?? "" });
      }
      onClose();
    } finally {
      setIsExecuting(false);
    }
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
          <DialogTitle>Edit Profile</DialogTitle>
          <DialogDescription>
            Update your display name across {siteConfig.name}.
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

          <div className="flex flex-col gap-2">
            <label className="text-xs font-medium text-foreground">
              Full Name / Display Name
            </label>
            <div className="relative">
              <IconUser className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError("");
                }}
                className="h-9 pl-9 text-xs"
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
              disabled={isExecuting || !name.trim()}
              className="gap-1.5"
            >
              <IconCheck className="size-4" />
              <span>{isExecuting ? "Saving..." : "Save Changes"}</span>
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onChangePin: (
    input: ChangeOwnPinInput,
  ) => Promise<SafeActionOutcome<unknown> | undefined>;
}

export function ChangePasswordModal({
  isOpen,
  onClose,
  onChangePin,
}: ChangePasswordModalProps) {
  const [currentPassword, setCurrentPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [error, setError] = React.useState("");
  const [success, setSuccess] = React.useState(false);
  const [isExecuting, setIsExecuting] = React.useState(false);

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
    setIsExecuting(true);
    try {
      const res = await onChangePin({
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
    } finally {
      setIsExecuting(false);
    }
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

export interface ResetPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  phone: string;
  onRequestReset: () => Promise<SafeActionOutcome<unknown> | undefined>;
  onResetWithOtp: (input: {
    otp: string;
    pin: string;
  }) => Promise<SafeActionOutcome<unknown> | undefined>;
}

export function ResetPasswordModal({
  isOpen,
  onClose,
  phone,
  onRequestReset,
  onResetWithOtp,
}: ResetPasswordModalProps) {
  const [step, setStep] = React.useState<"send" | "verify">("send");
  const [otp, setOtp] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [error, setError] = React.useState("");
  const [success, setSuccess] = React.useState(false);
  const [isPending, setIsPending] = React.useState(false);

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
    setIsPending(true);
    try {
      const res = await onRequestReset();
      if (res?.serverError?.message) {
        setError(res.serverError.message);
        return;
      }
      setStep("verify");
    } finally {
      setIsPending(false);
    }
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
    setIsPending(true);
    try {
      const res = await onResetWithOtp({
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
    } finally {
      setIsPending(false);
    }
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
            Send a verification code to {phone} to set a new password.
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
              <span className="font-semibold text-foreground">{phone}</span>.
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

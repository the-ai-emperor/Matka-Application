"use client";

import * as React from "react";
import { useApiAction as useAction } from "@/lib/api-client";
import {
  IconAlertTriangle,
  IconArrowUpRight,
  IconKey,
  IconLoader2,
  IconLock,
  IconLockOpen,
  IconPhone,
  IconShieldCheck,
} from "@tabler/icons-react";
import { AuthInput } from "@repo/auth/components/auth-input";
import { PhoneInput } from "@repo/auth/components/phone-input";
import { PinInput } from "@repo/auth/components/pin-input";
import {
  AUTH_CONFIG,
  adminUpdateUserPinSchema,
  adminUpdateUserProfileSchema,
  type AdminUpdateUserProfileInput,
} from "@repo/auth/schemas";
import type { AdminAuthUser } from "@repo/auth/types";
import { Button } from "@repo/ui/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@repo/ui/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui/components/ui/select";
import {
  deleteUserAction,
  updateUserPinAction,
  updateUserProfileAction,
  updateUserStatusAction,
  updateUserWalletStatusAction,
  updateUserWithdrawalAction,
} from "../actions/admin-users.actions";

export function EditUserProfileDialog({
  isOpen,
  onClose,
  user,
  onUpdated,
}: {
  isOpen: boolean;
  onClose: () => void;
  user: AdminAuthUser;
  onUpdated: (updated: AdminAuthUser) => void;
}) {
  const [name, setName] = React.useState(user.name);
  const [phone, setPhone] = React.useState(user.phone);
  const [userType, setUserType] = React.useState<AdminAuthUser["userType"]>(
    user.userType,
  );
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const { executeAsync, isExecuting } = useAction(updateUserProfileAction);

  React.useEffect(() => {
    if (isOpen) {
      setName(user.name);
      setPhone(user.phone);
      setUserType(user.userType);
      setErrorMsg(null);
    }
  }, [isOpen, user.name, user.phone, user.userType]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const parsed = adminUpdateUserProfileSchema.safeParse({
      id: user.id,
      name,
      phone,
      userType,
    });

    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? "Invalid input");
      return;
    }

    const res = await executeAsync(parsed.data);
    if (res?.serverError?.message) {
      setErrorMsg(res.serverError.message);
      return;
    }
    if (res?.data) {
      onUpdated(res.data);
      onClose();
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => !open && onClose()}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Profile</DialogTitle>
          <DialogDescription>
            Update user name, mobile number, or role.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-3.5"
        >
          {errorMsg ? (
            <div className="rounded-md border border-destructive/20 bg-destructive/10 p-2.5 text-xs text-destructive">
              {errorMsg}
            </div>
          ) : null}

          <AuthInput
            label="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={isExecuting}
          />

          <PhoneInput
            label="Mobile Number"
            icon={<IconPhone className="size-3.5" />}
            value={phone}
            onChange={setPhone}
            disabled={isExecuting}
          />

          <div className="flex flex-col gap-1.5">
            <label className="block text-xs font-medium tracking-wider text-muted-foreground uppercase">
              User Type
            </label>
            <Select
              value={userType}
              onValueChange={(val) => {
                if (!val) return;
                setUserType(val as AdminUpdateUserProfileInput["userType"]);
              }}
              disabled={isExecuting}
            >
              <SelectTrigger className="h-10 w-full text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="user">User</SelectItem>
                  <SelectItem value="demo">Demo</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <DialogFooter className="pt-2">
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
              disabled={isExecuting}
            >
              {isExecuting ? (
                <IconLoader2
                  data-icon="inline-start"
                  className="animate-spin"
                />
              ) : null}
              <span>Save</span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ChangeUserPinDialog({
  isOpen,
  onClose,
  user,
  onUpdated,
}: {
  isOpen: boolean;
  onClose: () => void;
  user: AdminAuthUser;
  onUpdated: (updated: AdminAuthUser) => void;
}) {
  const [pin, setPin] = React.useState("");
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const { executeAsync, isExecuting } = useAction(updateUserPinAction);

  React.useEffect(() => {
    if (isOpen) {
      setPin(user.pin);
      setErrorMsg(null);
    }
  }, [isOpen, user.pin]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const parsed = adminUpdateUserPinSchema.safeParse({ id: user.id, pin });
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? "Invalid 6-digit PIN");
      return;
    }

    const res = await executeAsync(parsed.data);
    if (res?.serverError?.message) {
      setErrorMsg(res.serverError.message);
      return;
    }
    if (res?.data) {
      onUpdated(res.data);
      onClose();
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => !open && onClose()}
    >
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Change PIN</DialogTitle>
          <DialogDescription>
            Set a new 6-digit login PIN for {user.name}.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-4"
        >
          {errorMsg ? (
            <div className="rounded-md border border-destructive/20 bg-destructive/10 p-2.5 text-xs text-destructive">
              {errorMsg}
            </div>
          ) : null}

          <PinInput
            label="New 6-Digit PIN"
            icon={<IconKey className="size-3.5" />}
            value={pin}
            onChange={setPin}
            disabled={isExecuting}
          />

          <DialogFooter>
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
              disabled={isExecuting || pin.length < AUTH_CONFIG.pinLength}
            >
              {isExecuting ? (
                <IconLoader2
                  data-icon="inline-start"
                  className="animate-spin"
                />
              ) : null}
              <span>Update PIN</span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ChangeUserStatusDialog({
  isOpen,
  onClose,
  user,
  onUpdated,
}: {
  isOpen: boolean;
  onClose: () => void;
  user: AdminAuthUser;
  onUpdated: (updated: AdminAuthUser) => void;
}) {
  const [isActive, setIsActive] = React.useState(user.isActive);
  const [isVerified, setIsVerified] = React.useState(user.isVerified);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const { executeAsync, isExecuting } = useAction(updateUserStatusAction);

  React.useEffect(() => {
    if (isOpen) {
      setIsActive(user.isActive);
      setIsVerified(user.isVerified);
      setErrorMsg(null);
    }
  }, [isOpen, user.isActive, user.isVerified]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const res = await executeAsync({
      id: user.id,
      isActive,
      isVerified,
    });
    if (res?.serverError?.message) {
      setErrorMsg(res.serverError.message);
      return;
    }
    if (res?.data) {
      onUpdated(res.data);
      onClose();
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => !open && onClose()}
    >
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <IconShieldCheck className="size-4 text-primary" />
            <span>Change Status</span>
          </DialogTitle>
          <DialogDescription>
            Update account active and verification status.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-3.5"
        >
          {errorMsg ? (
            <div className="rounded-md border border-destructive/20 bg-destructive/10 p-2.5 text-xs text-destructive">
              {errorMsg}
            </div>
          ) : null}

          <div className="flex flex-col gap-1.5">
            <label className="block text-xs font-medium tracking-wider text-muted-foreground uppercase">
              Account Status
            </label>
            <Select
              value={isActive ? "active" : "inactive"}
              onValueChange={(val) => setIsActive(val === "active")}
              disabled={isExecuting}
            >
              <SelectTrigger className="h-10 w-full text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="block text-xs font-medium tracking-wider text-muted-foreground uppercase">
              Phone Verification
            </label>
            <Select
              value={isVerified ? "verified" : "unverified"}
              onValueChange={(val) => setIsVerified(val === "verified")}
              disabled={isExecuting}
            >
              <SelectTrigger className="h-10 w-full text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="verified">Verified</SelectItem>
                  <SelectItem value="unverified">Unverified</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <DialogFooter className="pt-2">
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
              disabled={isExecuting}
            >
              {isExecuting ? (
                <IconLoader2
                  data-icon="inline-start"
                  className="animate-spin"
                />
              ) : null}
              <span>Save Status</span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function DeleteUserAccountDialog({
  isOpen,
  onClose,
  user,
  onDeleted,
}: {
  isOpen: boolean;
  onClose: () => void;
  user: AdminAuthUser;
  onDeleted: () => void;
}) {
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const { executeAsync, isExecuting } = useAction(deleteUserAction);

  React.useEffect(() => {
    if (isOpen) setErrorMsg(null);
  }, [isOpen]);

  const handleDelete = async () => {
    setErrorMsg(null);
    const res = await executeAsync({ id: user.id });
    if (res?.serverError?.message) {
      setErrorMsg(res.serverError.message);
      return;
    }
    onClose();
    onDeleted();
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => !open && onClose()}
    >
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Delete Account</DialogTitle>
          <DialogDescription>This action cannot be undone.</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-3 text-xs">
          <div className="flex items-start gap-3 rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-destructive">
            <IconAlertTriangle className="mt-0.5 size-5 shrink-0" />
            <p className="leading-relaxed">
              Warning: All data for{" "}
              <strong className="font-semibold">{user.name}</strong> will be
              permanently deleted from the system.
            </p>
          </div>

          {errorMsg ? (
            <div className="rounded-md border border-destructive/20 bg-destructive/10 p-2.5 text-xs text-destructive">
              {errorMsg}
            </div>
          ) : null}
        </div>

        <DialogFooter>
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
            type="button"
            variant="destructive"
            size="sm"
            onClick={handleDelete}
            disabled={isExecuting}
          >
            {isExecuting ? (
              <IconLoader2
                data-icon="inline-start"
                className="animate-spin"
              />
            ) : null}
            <span>Continue & Delete</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function ChangeUserWalletStatusDialog({
  isOpen,
  onClose,
  user,
  onUpdated,
}: {
  isOpen: boolean;
  onClose: () => void;
  user: AdminAuthUser;
  onUpdated: (updated: AdminAuthUser) => void;
}) {
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const { executeAsync, isExecuting } = useAction(updateUserWalletStatusAction);

  const isCurrentlyFrozen = user.walletStatus !== "active";
  const nextStatus = isCurrentlyFrozen ? "active" : "frozen";

  const handleConfirm = async () => {
    setErrorMsg(null);
    const res = await executeAsync({
      id: user.id,
      status: nextStatus,
    });
    if (res?.serverError?.message) {
      setErrorMsg(res.serverError.message);
      return;
    }
    if (res?.data) {
      onUpdated(res.data);
      onClose();
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => !open && onClose()}
    >
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {isCurrentlyFrozen ? (
              <IconLockOpen className="size-4 text-emerald-500" />
            ) : (
              <IconLock className="size-4 text-rose-500" />
            )}
            <span>
              {isCurrentlyFrozen ? "Unfreeze Wallet" : "Freeze Wallet"}
            </span>
          </DialogTitle>
          <DialogDescription>
            {isCurrentlyFrozen
              ? "Restore active wallet access so transactions can resume."
              : "Block all deposits, withdrawals, and transactions from this wallet."}
          </DialogDescription>
        </DialogHeader>

        {errorMsg ? (
          <div className="rounded-md border border-destructive/20 bg-destructive/10 p-2.5 text-xs text-destructive">
            {errorMsg}
          </div>
        ) : null}

        <DialogFooter>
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
            type="button"
            variant={isCurrentlyFrozen ? "default" : "destructive"}
            size="sm"
            onClick={() => void handleConfirm()}
            disabled={isExecuting}
            className="border"
          >
            {isExecuting ? (
              <IconLoader2
                data-icon="inline-start"
                className="animate-spin"
              />
            ) : null}
            <span>{isCurrentlyFrozen ? "Unfreeze" : "Freeze Wallet"}</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function ChangeUserWithdrawalAccessDialog({
  isOpen,
  onClose,
  user,
  onUpdated,
}: {
  isOpen: boolean;
  onClose: () => void;
  user: AdminAuthUser;
  onUpdated: (updated: AdminAuthUser) => void;
}) {
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const { executeAsync, isExecuting } = useAction(updateUserWithdrawalAction);

  const isCurrentlyEnabled = user.isWithdrawalEnabled;
  const nextEnabled = !isCurrentlyEnabled;

  const handleConfirm = async () => {
    setErrorMsg(null);
    const res = await executeAsync({
      id: user.id,
      isWithdrawalEnabled: nextEnabled,
    });
    if (res?.serverError?.message) {
      setErrorMsg(res.serverError.message);
      return;
    }
    if (res?.data) {
      onUpdated(res.data);
      onClose();
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => !open && onClose()}
    >
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <IconArrowUpRight
              className={
                isCurrentlyEnabled
                  ? "size-4 text-rose-500"
                  : "size-4 text-emerald-500"
              }
            />
            <span>
              {isCurrentlyEnabled
                ? "Disable Withdrawals"
                : "Enable Withdrawals"}
            </span>
          </DialogTitle>
          <DialogDescription>
            {isCurrentlyEnabled
              ? "Prevent this user from requesting withdrawals while keeping deposits and betting active."
              : "Allow this user to request withdrawals when website rules and eligibility checks pass."}
          </DialogDescription>
        </DialogHeader>

        {errorMsg ? (
          <div className="rounded-md border border-destructive/20 bg-destructive/10 p-2.5 text-xs text-destructive">
            {errorMsg}
          </div>
        ) : null}

        <DialogFooter>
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
            type="button"
            variant={isCurrentlyEnabled ? "destructive" : "default"}
            size="sm"
            onClick={() => void handleConfirm()}
            disabled={isExecuting}
            className="border"
          >
            {isExecuting ? (
              <IconLoader2
                data-icon="inline-start"
                className="animate-spin"
              />
            ) : null}
            <span>{isCurrentlyEnabled ? "Disable" : "Enable"}</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

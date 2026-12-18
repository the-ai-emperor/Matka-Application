"use client";

import type { AdminAuthUser } from "@repo/auth/types";
import { PhoneLink } from "@repo/common/components/phone-link";
import { formatRupees } from "@repo/transactions/utils";
import { Badge } from "@repo/ui/components/ui/badge";
import { Button } from "@repo/ui/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/ui/card";
import {
  IconArrowUpRight,
  IconCalendar,
  IconCheck,
  IconClock,
  IconCopy,
  IconEdit,
  IconKey,
  IconLoader2,
  IconLock,
  IconLockOpen,
  IconRefresh,
  IconShieldCheck,
  IconTrash,
} from "@tabler/icons-react";
import * as React from "react";

const dateTimeFormatter = new Intl.DateTimeFormat("en-IN", {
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

function formatAccountAge(isoDate: string): string {
  const diffMs = Math.max(0, Date.now() - new Date(isoDate).getTime());
  const hours = Math.floor(diffMs / 3_600_000);
  if (hours < 1) return "< 1 hour";
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"}`;
  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? "" : "s"}`;
}

export function UserProfileTab({
  user,
  onOpenEdit,
  onOpenPin,
  onOpenStatus,
  onOpenWalletStatus,
  onOpenWithdrawalAccess,
  onOpenDelete,
  onToggleUserType,
  isUpdatingUserType = false,
}: {
  user: AdminAuthUser;
  onOpenEdit: () => void;
  onOpenPin: () => void;
  onOpenStatus: () => void;
  onOpenWalletStatus: () => void;
  onOpenWithdrawalAccess: () => void;
  onOpenDelete: () => void;
  onToggleUserType?: () => void;
  isUpdatingUserType?: boolean;
}) {
  const [copied, setCopied] = React.useState(false);
  const isWalletFrozen = user.walletStatus !== "active";
  const isWithdrawalEnabled = user.isWithdrawalEnabled;

  const handleCopyId = () => {
    void navigator.clipboard.writeText(user.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-2">
      <Card className="flex min-w-0 flex-col justify-between border-border/80 shadow-xs">
        <CardHeader className="border-b border-border/40 pb-3">
          <CardTitle className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
            Auth Profile Details
          </CardTitle>
        </CardHeader>

        <CardContent className="flex flex-1 flex-col justify-between gap-4 pt-3.5 text-xs">
          <div className="space-y-4">
            <div className="min-w-0">
              <span className="block text-[11px] font-semibold text-muted-foreground uppercase">
                User ID
              </span>
              <div className="mt-1 flex min-w-0 items-center gap-2">
                <code className="min-w-0 flex-1 truncate rounded-md bg-muted px-2 py-1 font-mono text-xs font-semibold text-foreground">
                  {user.id}
                </code>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  onClick={handleCopyId}
                  className="shrink-0"
                  title="Copy User ID"
                >
                  {copied ? (
                    <IconCheck className="size-3.5 text-emerald-500" />
                  ) : (
                    <IconCopy className="size-3.5" />
                  )}
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 border-t border-border/40 pt-3 sm:grid-cols-2">
              <div>
                <span className="block text-[11px] font-semibold text-muted-foreground uppercase">
                  Full Name
                </span>
                <p className="mt-1 font-semibold text-foreground">
                  {user.name}
                </p>
              </div>

              <div>
                <span className="flex items-center gap-1 text-[11px] font-semibold text-muted-foreground uppercase">
                  Mobile / Phone
                </span>
                <div className="mt-1">
                  <PhoneLink
                    phone={user.phone}
                    textClassName="font-bold"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 border-t border-border/40 pt-3 sm:grid-cols-2">
              <div>
                <span className="block text-[11px] font-semibold text-muted-foreground uppercase">
                  PIN
                </span>
                <p className="mt-1">
                  <code className="rounded bg-muted px-2 py-0.5 font-mono text-xs font-bold tracking-widest text-foreground">
                    {user.pin}
                  </code>
                </p>
              </div>

              <div>
                <span className="block text-[11px] font-semibold text-muted-foreground uppercase">
                  User Type
                </span>
                <div className="mt-1 flex items-center gap-2">
                  <Badge
                    variant="outline"
                    className={
                      user.userType === "demo"
                        ? "border-amber-500/30 bg-amber-500/10 text-[10px] text-amber-500"
                        : "border-blue-500/30 bg-blue-500/10 text-[10px] text-blue-500"
                    }
                  >
                    {user.userType === "demo" ? "Demo" : "Real User"}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 border-t border-border/40 pt-3 sm:grid-cols-2">
              <div>
                <span className="block text-[11px] font-semibold text-muted-foreground uppercase">
                  Active Status
                </span>
                <div className="mt-1">
                  <Badge
                    variant="outline"
                    className={
                      user.isActive
                        ? "border-emerald-500/30 bg-emerald-500/10 text-[10px] text-emerald-500"
                        : "border-rose-500/30 bg-rose-500/10 text-[10px] text-rose-500"
                    }
                  >
                    {user.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>
              </div>

              <div>
                <span className="block text-[11px] font-semibold text-muted-foreground uppercase">
                  Phone Verification
                </span>
                <div className="mt-1">
                  <Badge
                    variant="outline"
                    className={
                      user.isVerified
                        ? "border-sky-500/30 bg-sky-500/10 text-[10px] text-sky-400"
                        : "border-amber-500/30 bg-amber-500/10 text-[10px] text-amber-400"
                    }
                  >
                    {user.isVerified ? "Verified" : "Unverified"}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 border-t border-border/40 pt-3 sm:grid-cols-2">
              <div>
                <span className="block text-[11px] font-semibold text-muted-foreground uppercase">
                  Wallet Balance
                </span>
                <p className="mt-1 font-mono text-sm font-bold text-foreground">
                  {formatRupees(user.balance)}
                </p>
              </div>

              <div>
                <span className="block text-[11px] font-semibold text-muted-foreground uppercase">
                  Wallet Status
                </span>
                <div className="mt-1">
                  <Badge
                    variant="outline"
                    className={
                      isWalletFrozen
                        ? "border-rose-500/30 bg-rose-500/10 text-[10px] text-rose-500"
                        : "border-emerald-500/30 bg-emerald-500/10 text-[10px] text-emerald-500"
                    }
                  >
                    {isWalletFrozen ? "Frozen" : "Active"}
                  </Badge>
                </div>
              </div>

              <div>
                <span className="block text-[11px] font-semibold text-muted-foreground uppercase">
                  Withdrawals
                </span>
                <div className="mt-1">
                  <Badge
                    variant="outline"
                    className={
                      isWithdrawalEnabled
                        ? "border-emerald-500/30 bg-emerald-500/10 text-[10px] text-emerald-500"
                        : "border-rose-500/30 bg-rose-500/10 text-[10px] text-rose-500"
                    }
                  >
                    {isWithdrawalEnabled ? "Enabled" : "Disabled"}
                  </Badge>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-border/40 pt-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onOpenEdit}
              className="h-8 gap-1.5 border border-border text-xs font-semibold"
            >
              <IconEdit className="size-3.5" />
              <span>Edit Profile</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onOpenPin}
              className="h-8 gap-1.5 border border-border text-xs font-semibold"
            >
              <IconKey className="size-3.5" />
              <span>Change PIN</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onOpenStatus}
              className="h-8 gap-1.5 border border-border text-xs font-semibold"
            >
              <IconShieldCheck className="size-3.5" />
              <span>Change Status</span>
            </Button>

            {onToggleUserType ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onToggleUserType}
                disabled={isUpdatingUserType}
                className={
                  user.userType === "demo"
                    ? "h-8 gap-1.5 border border-blue-500/40 text-xs font-semibold text-blue-500 hover:bg-blue-500/10 hover:text-blue-500"
                    : "h-8 gap-1.5 border border-amber-500/40 text-xs font-semibold text-amber-500 hover:bg-amber-500/10 hover:text-amber-500"
                }
              >
                {isUpdatingUserType ? (
                  <IconLoader2 className="size-3.5 animate-spin" />
                ) : (
                  <IconRefresh className="size-3.5" />
                )}
                <span>
                  {user.userType === "demo"
                    ? "Convert to Real"
                    : "Convert to Demo"}
                </span>
              </Button>
            ) : null}

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onOpenWalletStatus}
              className={
                isWalletFrozen
                  ? "h-8 gap-1.5 border border-emerald-500/40 text-xs font-semibold text-emerald-500 hover:bg-emerald-500/10 hover:text-emerald-500"
                  : "h-8 gap-1.5 border border-rose-500/40 text-xs font-semibold text-rose-500 hover:bg-rose-500/10 hover:text-rose-500"
              }
            >
              {isWalletFrozen ? (
                <IconLockOpen className="size-3.5" />
              ) : (
                <IconLock className="size-3.5" />
              )}
              <span>
                {isWalletFrozen ? "Unfreeze Wallet" : "Freeze Wallet"}
              </span>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onOpenWithdrawalAccess}
              className={
                isWithdrawalEnabled
                  ? "h-8 gap-1.5 border border-rose-500/40 text-xs font-semibold text-rose-500 hover:bg-rose-500/10 hover:text-rose-500"
                  : "h-8 gap-1.5 border border-emerald-500/40 text-xs font-semibold text-emerald-500 hover:bg-emerald-500/10 hover:text-emerald-500"
              }
            >
              <IconArrowUpRight className="size-3.5" />
              <span>
                {isWithdrawalEnabled
                  ? "Disable Withdrawals"
                  : "Enable Withdrawals"}
              </span>
            </Button>
          </div>
        </CardContent>
      </Card>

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
                Registered At
              </span>
              <div className="text-right">
                <p className="font-mono font-semibold text-foreground">
                  {dateTimeFormatter.format(new Date(user.createdAt))}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {formatDurationSince(user.createdAt)}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-lg border border-border/50 bg-muted/40 p-2.5">
              <span className="flex items-center gap-1.5 font-semibold text-foreground">
                <IconClock className="size-3.5 shrink-0 text-muted-foreground" />
                Last Profile Update
              </span>
              <div className="text-right">
                <p className="font-mono font-semibold text-foreground">
                  {dateTimeFormatter.format(new Date(user.updatedAt))}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {formatDurationSince(user.updatedAt)}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-lg border border-border/50 bg-muted/40 p-2.5">
              <span className="font-semibold text-foreground">
                Total Account Age
              </span>
              <span className="font-mono font-bold text-primary">
                {formatAccountAge(user.createdAt)}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-end border-t border-border/40 pt-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onOpenDelete}
              className="h-8 gap-1.5 text-xs font-semibold text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <IconTrash className="size-3.5" />
              <span>Delete Account</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

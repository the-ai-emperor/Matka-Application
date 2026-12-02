"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useAction } from "next-safe-action/hooks";
import { useAuthStore } from "@repo/auth/stores/auth-store";
import type { UserReferralSummary } from "@repo/referrals/types";
import { Skeleton } from "@repo/ui/components/ui/skeleton";
import { logoutAction } from "@/features/auth/actions/auth.actions";
import { ChangePasswordModal } from "./change-password-modal";
import { ChangePhoneModal } from "./change-phone-modal";
import { EditProfileModal } from "./edit-profile-modal";
import { ProfileHeaderCard } from "./profile-header-card";
import { ProfileQuickLinks } from "./profile-quick-links";
import { ProfileReferralCard } from "./profile-referral-card";
import { ProfileSecurityCard } from "./profile-security-card";
import { ResetPasswordModal } from "./reset-password-modal";

function ProfilePageSkeleton() {
  return (
    <div className="w-full space-y-4">
      <div className="space-y-3.5 rounded-xl border border-border/60 bg-card/60 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Skeleton className="size-14 rounded-2xl" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-32 rounded" />
              <Skeleton className="h-3.5 w-24 rounded" />
            </div>
          </div>
          <Skeleton className="h-8 w-16 rounded-lg" />
        </div>
        <div className="grid grid-cols-2 gap-2 pt-2">
          <Skeleton className="h-12 rounded-xl" />
          <Skeleton className="h-12 rounded-xl" />
        </div>
      </div>
      <Skeleton className="h-36 w-full rounded-xl" />
      <Skeleton className="h-36 w-full rounded-xl" />
      <Skeleton className="h-48 w-full rounded-xl" />
    </div>
  );
}

export interface ProfileViewProps {
  initialReferralSummary?: UserReferralSummary | null;
  siteUrl?: string;
}

export function ProfileView({
  initialReferralSummary = null,
  siteUrl = "",
}: ProfileViewProps) {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const isInitialized = useAuthStore((s) => s.isInitialized);
  const clearSession = useAuthStore((s) => s.clearSession);

  const [isSigningOut, setIsSigningOut] = React.useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = React.useState(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = React.useState(false);
  const [isResetPasswordOpen, setIsResetPasswordOpen] = React.useState(false);
  const [isChangePhoneOpen, setIsChangePhoneOpen] = React.useState(false);

  const { executeAsync: execLogout } = useAction(logoutAction);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await execLogout();
      clearSession();
      router.replace("/login");
    } finally {
      setIsSigningOut(false);
    }
  };

  if (!isInitialized) {
    return <ProfilePageSkeleton />;
  }

  if (!user) {
    return (
      <div className="p-4 text-center text-xs text-muted-foreground">
        Please sign in to view your profile.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Main Profile Banner */}
      <ProfileHeaderCard
        user={user}
        onEditProfile={() => setIsEditProfileOpen(true)}
      />

      {/* Refer & Earn Settings */}
      <div className="space-y-1.5">
        <h3 className="px-1 text-xs font-bold tracking-wider text-muted-foreground uppercase">
          Refer &amp; Earn
        </h3>
        <ProfileReferralCard
          initialSummary={initialReferralSummary}
          siteUrl={siteUrl}
        />
      </div>

      {/* Security Settings */}
      <div className="space-y-1.5">
        <h3 className="px-1 text-xs font-bold tracking-wider text-muted-foreground uppercase">
          Security
        </h3>
        <ProfileSecurityCard
          onChangePassword={() => setIsChangePasswordOpen(true)}
          onResetPassword={() => setIsResetPasswordOpen(true)}
          onChangePhone={() => setIsChangePhoneOpen(true)}
        />
      </div>

      {/* Quick Links & Sign Out */}
      <div className="space-y-1.5">
        <h3 className="px-1 text-xs font-bold tracking-wider text-muted-foreground uppercase">
          Quick Links
        </h3>
        <ProfileQuickLinks
          onSignOut={() => void handleSignOut()}
          isSigningOut={isSigningOut}
        />
      </div>

      {/* Modals */}
      <EditProfileModal
        isOpen={isEditProfileOpen}
        onClose={() => setIsEditProfileOpen(false)}
        currentName={user.name || ""}
      />

      <ChangePasswordModal
        isOpen={isChangePasswordOpen}
        onClose={() => setIsChangePasswordOpen(false)}
      />

      <ResetPasswordModal
        isOpen={isResetPasswordOpen}
        onClose={() => setIsResetPasswordOpen(false)}
        phone={user.phone}
      />

      <ChangePhoneModal
        isOpen={isChangePhoneOpen}
        onClose={() => setIsChangePhoneOpen(false)}
        currentPhone={user.phone}
      />
    </div>
  );
}


"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useApiAction as useAction } from "@/lib/api-client";
import {
  IconCoins,
  IconGift,
  IconHeadset,
  IconReceipt2,
} from "@tabler/icons-react";
import {
  ChangePasswordModal,
  EditProfileModal,
  ResetPasswordModal,
} from "@repo/auth/components/profile-modals";
import { useAuthStore } from "@repo/auth/stores/auth-store";
import {
  ProfileHeaderCard,
  ProfileQuickLinks,
  ProfileReferralCard,
  ProfileSecurityCard,
  type ProfileQuickLinkItem,
} from "@repo/common/components/profile-cards";
import { ProfileNotificationsCard } from "@repo/common/components/profile-notifications-card";
import { siteConfig } from "@repo/config";
import type { UserReferralSummary } from "@repo/referrals/types";
import { Skeleton } from "@repo/ui/components/ui/skeleton";
import { logoutAction } from "@/features/auth/actions/auth.actions";
import { resetHomeOffersPopupSeen } from "@/features/bonuses/components/home-offers-popup";
import {
  changeOwnPinAction,
  getNotificationPreferencesApi,
  getUserReferralSummaryAction,
  requestOwnPinResetAction,
  resetOwnPinWithOtpAction,
  updateNotificationPreferencesApi,
  updateOwnProfileAction,
} from "../actions/profile.actions";

const MAIN_QUICK_LINKS: readonly ProfileQuickLinkItem[] = [
  { title: "Funds & Balance", href: "/funds", icon: IconCoins },
  { title: "My Bid History", href: "/bids", icon: IconReceipt2 },
  { title: "Referrals & Network", href: "/referrals", icon: IconGift },
  { title: "Help & Support", href: "/support", icon: IconHeadset },
];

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
  const authToken = useAuthStore((s) => s.token);
  const isInitialized = useAuthStore((s) => s.isInitialized);
  const clearSession = useAuthStore((s) => s.clearSession);

  const [isSigningOut, setIsSigningOut] = React.useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = React.useState(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = React.useState(false);
  const [isResetPasswordOpen, setIsResetPasswordOpen] = React.useState(false);

  const { executeAsync: execLogout } = useAction(logoutAction);
  const { executeAsync: execReferralSummary } = useAction(
    getUserReferralSummaryAction,
  );
  const { executeAsync: execUpdateProfile } = useAction(updateOwnProfileAction);
  const { executeAsync: execChangePin } = useAction(changeOwnPinAction);
  const { executeAsync: execRequestReset } = useAction(
    requestOwnPinResetAction,
  );
  const { executeAsync: execResetPin } = useAction(resetOwnPinWithOtpAction);

  const loadSummary = React.useCallback(async () => {
    const res = await execReferralSummary();
    return res?.data ?? null;
  }, [execReferralSummary]);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await execLogout();
      resetHomeOffersPopupSeen(user?.id);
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
      <ProfileHeaderCard
        user={user}
        onEditProfile={() => setIsEditProfileOpen(true)}
      />

      <div className="space-y-1.5">
        <h3 className="px-1 text-xs font-bold tracking-wider text-muted-foreground uppercase">
          Refer &amp; Earn
        </h3>
        <ProfileReferralCard
          initialSummary={initialReferralSummary}
          siteUrl={siteUrl}
          appName={siteConfig.name}
          loadSummary={loadSummary}
        />
      </div>

      <div className="space-y-1.5">
        <h3 className="px-1 text-xs font-bold tracking-wider text-muted-foreground uppercase">
          Notifications
        </h3>
        <ProfileNotificationsCard
          apiUrl={siteConfig.apps.apiUrl}
          authToken={authToken}
          loadPreferences={getNotificationPreferencesApi}
          savePreferences={updateNotificationPreferencesApi}
        />
      </div>

      <div className="space-y-1.5">
        <h3 className="px-1 text-xs font-bold tracking-wider text-muted-foreground uppercase">
          Security
        </h3>
        <ProfileSecurityCard
          onChangePassword={() => setIsChangePasswordOpen(true)}
          onResetPassword={() => setIsResetPasswordOpen(true)}
        />
      </div>

      <div className="space-y-1.5">
        <h3 className="px-1 text-xs font-bold tracking-wider text-muted-foreground uppercase">
          Quick Links
        </h3>
        <ProfileQuickLinks
          links={MAIN_QUICK_LINKS}
          onSignOut={() => void handleSignOut()}
          isSigningOut={isSigningOut}
        />
      </div>

      <EditProfileModal
        isOpen={isEditProfileOpen}
        onClose={() => setIsEditProfileOpen(false)}
        currentName={user.name || ""}
        onUpdateProfile={(input) => execUpdateProfile(input)}
      />

      <ChangePasswordModal
        isOpen={isChangePasswordOpen}
        onClose={() => setIsChangePasswordOpen(false)}
        onChangePin={(input) => execChangePin(input)}
      />

      <ResetPasswordModal
        isOpen={isResetPasswordOpen}
        onClose={() => setIsResetPasswordOpen(false)}
        phone={user.phone}
        onRequestReset={() => execRequestReset()}
        onResetWithOtp={(input) => execResetPin(input)}
      />
    </div>
  );
}

"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { IconGift, IconHeadset } from "@tabler/icons-react";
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
import { Skeleton } from "@repo/ui/components/ui/skeleton";
import {
  changeMobilePinApi,
  fetchMobileNotificationPreferencesApi,
  fetchMobileReferralsApi,
  mobileLogoutApi,
  requestMobilePinResetApi,
  resetMobilePinWithOtpApi,
  updateMobileNotificationPreferencesApi,
  updateMobileProfileApi,
} from "@/lib/mobile-api";

const MOBILE_PROFILE_LINKS: readonly ProfileQuickLinkItem[] = [
  { title: "Referrals & Network", href: "/referrals", icon: IconGift },
  { title: "Help & Support", href: "/support", icon: IconHeadset },
];

export function MobileProfileView() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const isInitialized = useAuthStore((s) => s.isInitialized);
  const clearSession = useAuthStore((s) => s.clearSession);

  const [isSigningOut, setIsSigningOut] = React.useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = React.useState(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = React.useState(false);
  const [isResetPasswordOpen, setIsResetPasswordOpen] = React.useState(false);

  const loadReferralSummary = React.useCallback(async () => {
    try {
      const data = await fetchMobileReferralsApi();
      return data.profile;
    } catch {
      return null;
    }
  }, []);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await mobileLogoutApi();
      clearSession();
      router.replace("/login");
    } finally {
      setIsSigningOut(false);
    }
  };

  if (!isInitialized) {
    return (
      <div className="w-full space-y-4">
        <Skeleton className="h-32 w-full rounded-xl" />
        <Skeleton className="h-36 w-full rounded-xl" />
        <Skeleton className="h-32 w-full rounded-xl" />
      </div>
    );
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
          Referral Network
        </h3>
        <ProfileReferralCard
          siteUrl={siteConfig.url}
          appName={siteConfig.name}
          mode="result-only"
          loadSummary={loadReferralSummary}
        />
      </div>

      <div className="space-y-1.5">
        <h3 className="px-1 text-xs font-bold tracking-wider text-muted-foreground uppercase">
          Notifications
        </h3>
        <ProfileNotificationsCard
          apiUrl={siteConfig.apps.apiUrl}
          authToken={useAuthStore.getState().token}
          loadPreferences={fetchMobileNotificationPreferencesApi}
          savePreferences={updateMobileNotificationPreferencesApi}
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
          links={MOBILE_PROFILE_LINKS}
          onSignOut={() => void handleSignOut()}
          isSigningOut={isSigningOut}
        />
      </div>

      <EditProfileModal
        isOpen={isEditProfileOpen}
        onClose={() => setIsEditProfileOpen(false)}
        currentName={user.name || ""}
        onUpdateProfile={updateMobileProfileApi}
      />

      <ChangePasswordModal
        isOpen={isChangePasswordOpen}
        onClose={() => setIsChangePasswordOpen(false)}
        onChangePin={changeMobilePinApi}
      />

      <ResetPasswordModal
        isOpen={isResetPasswordOpen}
        onClose={() => setIsResetPasswordOpen(false)}
        phone={user.phone}
        onRequestReset={requestMobilePinResetApi}
        onResetWithOtp={resetMobilePinWithOtpApi}
      />
    </div>
  );
}

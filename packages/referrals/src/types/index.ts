import {
  referralStatusValues,
  type ReferralStatus,
} from "@repo/database/enums/referral_status";

export { referralStatusValues, type ReferralStatus };

export interface ReferralUserInfo {
  id: string;
  name: string;
  phone: string;
  isActive: boolean;
}

export interface AdminReferralItem {
  id: string;
  referralCode: string;
  status: ReferralStatus;
  createdAt: string;
  referrer: ReferralUserInfo;
  referredUser: ReferralUserInfo;
}

export interface AdminReferralKPIs {
  totalReferrals: number;
  totalReferrers: number;
  topReferrer: {
    id: string;
    name: string;
    phone: string;
    count: number;
  } | null;
}

export interface AdminReferralsListResult {
  items: AdminReferralItem[];
  total: number;
  stats: AdminReferralKPIs;
}

export interface UserReferralSummary {
  authId: string;
  code: string;
  totalReferrals: number;
  totalEarningsRupees: number;
}

export interface UserReferrerInfo {
  isReferred: boolean;
  referrerName: string;
  referralCode: string;
  status: ReferralStatus;
}

export interface UserInvitedFriendItem {
  id: string;
  name: string;
  phone: string;
  status: ReferralStatus;
  createdAt: string;
}

export interface UserReferralsPageData {
  profile: UserReferralSummary;
  referrerInfo: UserReferrerInfo | null;
  referrals: UserInvitedFriendItem[];
}


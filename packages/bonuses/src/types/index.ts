import {
  bonusKindValues,
  type BonusKind,
} from "@repo/database/enums/bonus_kind";

export { bonusKindValues, type BonusKind };

export const BONUS_KINDS: readonly BonusKind[] = bonusKindValues;

export const BONUS_KIND_META: Record<
  BonusKind,
  {
    label: string;
    description: string;
    badgeColor: string;
    defaultNote: string;
  }
> = {
  welcome: {
    label: "Welcome Bonus",
    description:
      "Credited automatically to new users immediately upon account creation.",
    badgeColor: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    defaultNote: "Welcome Bonus: New user registration reward",
  },
  referral: {
    label: "Referrer Bonus",
    description:
      "Awarded to an existing player when an invited friend completes their first deposit.",
    badgeColor: "bg-purple-500/10 text-purple-400 border-purple-500/20",
    defaultNote: "Referral Bonus: Friend completed first deposit",
  },
  referred: {
    label: "Referred Friend Bonus",
    description:
      "Awarded to a newly joined player who signed up with an invite code upon first deposit.",
    badgeColor: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
    defaultNote: "Referred Bonus: Joined using friend's invite code",
  },
  first_bet: {
    label: "First Bet Bonus",
    description: "Credited after placing the user's very first game bet.",
    badgeColor: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    defaultNote: "First Bet Bonus: Placed your first game bet",
  },
  first_deposit: {
    label: "First Deposit Bonus",
    description:
      "Credited upon the player's initial successful wallet deposit.",
    badgeColor: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    defaultNote: "First Deposit Bonus: Rewarded on your first deposit",
  },
  min_bet_amount: {
    label: "Minimum Bet Bonus",
    description:
      "Awarded whenever a single bet meets or exceeds the minimum trigger amount.",
    badgeColor: "bg-rose-500/10 text-rose-400 border-rose-500/20",
    defaultNote: "High Roller Bonus: Placed qualifying high-value bet",
  },
  min_deposit_amount: {
    label: "Minimum Deposit Bonus",
    description:
      "Awarded whenever a wallet deposit meets or exceeds the minimum trigger amount.",
    badgeColor: "bg-teal-500/10 text-teal-400 border-teal-500/20",
    defaultNote: "Deposit Top-Up Bonus: Qualifying high-value deposit",
  },
};

export const COMMON_APP_ROUTES = [
  { path: "/", label: "Dashboard / Home" },
  { path: "/funds", label: "Wallet & Funds" },
  { path: "/bids", label: "My Bids" },
  { path: "/referrals", label: "Refer & Earn" },
  { path: "/game-rates", label: "Game Rates" },
] as const;

export interface BonusItem {
  id: string;
  kind: BonusKind;
  name: string;
  about: string;
  validFrom: string;
  validTill: string | null;
  isActive: boolean;
  isFeatured: boolean;
  isDeleted: boolean;
  bonusAmountRupees: number;
  minTriggerAmountRupees: number;
  showAt: string[];
  claimLimit: number | null;
  marketId: string | null;
  marketName: string | null;
  metadata: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface BonusClaimItem {
  id: string;
  bonusId: string;
  bonusKind: BonusKind;
  bonusName: string;
  authId: string;
  userName: string;
  userPhone: string;
  transactionId: string | null;
  amountRupees: number;
  refId: string;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface TopBonusStatItem {
  id: string;
  name: string;
  kind: BonusKind;
  isActive: boolean;
  bonusAmountRupees: number;
  totalDistributedRupees: number;
  claimsCount: number;
  distinctUsersCount: number;
}

export interface AdminBonusStats {
  totalActive: number;
  totalInactive: number;
  maxBonusRupees: number;
  totalClaimedRupees: number;
  totalClaimsCount: number;
  topBonuses: TopBonusStatItem[];
}

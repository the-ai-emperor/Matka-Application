import { authErrors } from "./schema/auth/auth/auth.errors";
import { authOtpsErrors } from "./schema/auth/auth_otps/auth_otps.errors";
import { walletErrors } from "./schema/auth/wallet/wallet.errors";
import { bonusClaimsErrors } from "./schema/bonuses/bonus_claims/bonus_claims.errors";
import { bonusesErrors } from "./schema/bonuses/bonuses/bonuses.errors";
import { gameRatesErrors } from "./schema/markets/game_rates/game_rates.errors";
import { marketBetsErrors } from "./schema/markets/market_bets/market_bets.errors";
import { marketHolidaysErrors } from "./schema/markets/market_holidays/market_holidays.errors";
import { marketResultsErrors } from "./schema/markets/market_results/market_results.errors";
import { marketsErrors } from "./schema/markets/markets/markets.errors";
import { referralsErrors } from "./schema/referrals/referrals/referrals.errors";
import { userReferralCodesErrors } from "./schema/referrals/user_referral_codes/user_referral_codes.errors";
import { appSettingsErrors } from "./schema/settings/app_settings/app_settings.errors";
import { payoutMethodsErrors } from "./schema/transactions/payout_methods/payout_methods.errors";
import { paymentsErrors } from "./schema/transactions/payments/payments.errors";
import { transactionsErrors } from "./schema/transactions/transactions/transactions.errors";

export interface DbErrorDefinition {
  readonly code: string;
  readonly kind: "conflict" | "validation" | "not_found" | "forbidden";
}

export interface DbErrorGroup {
  readonly constraints?: Record<string, DbErrorDefinition>;
  readonly raisedCodes?: Record<string, DbErrorDefinition>;
}

export interface ComposedDbErrors {
  readonly constraints: Record<string, DbErrorDefinition>;
  readonly raisedCodes: Record<string, DbErrorDefinition>;
}

/**
 * Composes `*.errors.ts` definitions and throws on duplicate constraint names
 * or raised SQL error messages/codes.
 */
export function composeDbErrors(
  groups: readonly DbErrorGroup[],
): ComposedDbErrors {
  const constraints: Record<string, DbErrorDefinition> = {};
  const raisedCodes: Record<string, DbErrorDefinition> = {};

  for (const group of groups) {
    if (group.constraints) {
      for (const [name, def] of Object.entries(group.constraints)) {
        if (Object.hasOwn(constraints, name)) {
          throw new Error(`Duplicate database constraint mapping: "${name}"`);
        }
        constraints[name] = def;
      }
    }

    if (group.raisedCodes) {
      for (const [code, def] of Object.entries(group.raisedCodes)) {
        if (Object.hasOwn(raisedCodes, code)) {
          throw new Error(`Duplicate raised database error mapping: "${code}"`);
        }
        raisedCodes[code] = def;
      }
    }
  }

  return { constraints, raisedCodes };
}

export const dbErrors = composeDbErrors([
  authErrors,
  authOtpsErrors,
  walletErrors,
  appSettingsErrors,
  userReferralCodesErrors,
  referralsErrors,
  marketsErrors,
  marketHolidaysErrors,
  gameRatesErrors,
  marketBetsErrors,
  marketResultsErrors,
  transactionsErrors,
  paymentsErrors,
  payoutMethodsErrors,
  bonusesErrors,
  bonusClaimsErrors,
]);

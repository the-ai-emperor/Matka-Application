import "server-only";
import { Err } from "@repo/core/errors";
import {
  formatWithdrawalTimeWindowLabel,
  isWithinWithdrawalTimeWindow,
  type WithdrawalTimeWindow,
} from "@repo/settings/withdrawal-time";
import { formatRupees } from "../../utils";

export interface WithdrawalEligibilityInput {
  readonly withdrawalEnabled: boolean;
  readonly isWithdrawalEnabled: boolean;
  readonly withdrawalTimeWindow: WithdrawalTimeWindow;
  readonly walletBalance: number;
  readonly minWithdrawalRupees: number;
  readonly depositTotal: number;
  readonly betTotal: number;
  readonly now?: Date | number;
}

/**
 * Enforces site-wide withdrawal availability, per-user wallet withdrawal
 * permission, minimum balance, prior deposit, prior bet, and daily IST
 * withdrawal time window requirements.
 */
export function assertWithdrawalEligibility(
  input: WithdrawalEligibilityInput,
): void {
  if (!input.withdrawalEnabled) {
    throw Err.forbidden(
      "Withdrawals are currently disabled across the website.",
    );
  }

  if (!input.isWithdrawalEnabled) {
    throw Err.forbidden("Withdrawals are currently disabled for your account.");
  }

  if (input.walletBalance < input.minWithdrawalRupees) {
    throw Err.validation(
      `Your wallet balance must be at least ${formatRupees(input.minWithdrawalRupees)} to request a withdrawal.`,
    );
  }

  if (input.depositTotal <= 0) {
    throw Err.validation(
      "At least one successful deposit is required before withdrawing.",
    );
  }

  if (input.betTotal <= 0) {
    throw Err.validation(
      "Please place at least one bet before requesting a withdrawal.",
    );
  }

  if (!isWithinWithdrawalTimeWindow(input.withdrawalTimeWindow, input.now)) {
    throw Err.validation(
      `Withdrawals are only allowed between ${formatWithdrawalTimeWindowLabel(input.withdrawalTimeWindow)}.`,
    );
  }
}

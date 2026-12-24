"use client";

import * as React from "react";
import { useApiAction as useAction } from "@/lib/api-client";
import { useAuthStore } from "@repo/auth/stores/auth-store";
import type { PlaceBetsInput } from "@repo/markets/schemas";
import type { PlaceBetsResult } from "@repo/markets/types";
import { placeMarketBetsAction } from "../actions/market-bets.actions";

export function usePlaceMarketBets() {
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const { executeAsync, isExecuting } = useAction(placeMarketBetsAction);

  const submitBets = React.useCallback(
    async (input: PlaceBetsInput): Promise<PlaceBetsResult | null> => {
      setErrorMessage(null);
      const res = await executeAsync(input);

      if (res?.serverError?.message) {
        setErrorMessage(res.serverError.message);
        return null;
      }

      if (res?.validationErrors) {
        setErrorMessage(
          "Please check your selected numbers and stake amounts.",
        );
        return null;
      }

      if (!res?.data) {
        setErrorMessage("Failed to place bets. Please try again.");
        return null;
      }

      // Sync wallet balance immediately in client store for real-time navbar/sidebar display
      const authState = useAuthStore.getState();
      if (authState.user && authState.token) {
        authState.setSession({
          token: authState.token,
          user: {
            ...authState.user,
            balance: res.data.newBalance,
          },
        });
      }

      return res.data;
    },
    [executeAsync],
  );

  const clearError = React.useCallback(() => {
    setErrorMessage(null);
  }, []);

  return {
    submitBets,
    isSubmitting: isExecuting,
    errorMessage,
    clearError,
  };
}

import type { SafeActionOutcome } from "@repo/auth/lib/action-result";
import type {
  ChangeOwnPhoneInput,
  ChangeOwnPinInput,
  UpdateOwnProfileInput,
} from "@repo/auth/schemas";
import type { AuthSession, AuthUser } from "@repo/auth/types";
import type { UserReferralSummary } from "@repo/referrals/types";
import { apiRequest, toActionOutcome } from "@/lib/api-client";

export function getUserReferralSummaryAction(): Promise<
  SafeActionOutcome<UserReferralSummary>
> {
  return toActionOutcome(() =>
    apiRequest<UserReferralSummary>("/api/v1/profile/referral-summary", {
      auth: true,
    }),
  );
}

export function updateOwnProfileAction(
  input: UpdateOwnProfileInput,
): Promise<SafeActionOutcome<AuthUser>> {
  return toActionOutcome(() =>
    apiRequest<AuthUser>("/api/v1/profile", {
      method: "PATCH",
      body: input,
      auth: true,
    }),
  );
}

export function changeOwnPinAction(
  input: ChangeOwnPinInput,
): Promise<SafeActionOutcome<{ readonly updated: true }>> {
  return toActionOutcome(() =>
    apiRequest<{ readonly updated: true }>("/api/v1/profile/change-pin", {
      method: "POST",
      body: input,
      auth: true,
    }),
  );
}

export function changeOwnPhoneAction(
  input: ChangeOwnPhoneInput,
): Promise<SafeActionOutcome<AuthSession>> {
  return toActionOutcome(() =>
    apiRequest<AuthSession>("/api/v1/profile/change-phone", {
      method: "POST",
      body: input,
      auth: true,
    }),
  );
}

export function requestOwnPinResetAction(): Promise<
  SafeActionOutcome<{ readonly sent: true }>
> {
  return toActionOutcome(() =>
    apiRequest<{ readonly sent: true }>("/api/v1/profile/request-pin-reset", {
      method: "POST",
      body: {},
      auth: true,
    }),
  );
}

export interface NotificationPreferencesDto {
  betWin: boolean;
  marketResult: boolean;
}

export function getNotificationPreferencesApi(): Promise<NotificationPreferencesDto> {
  return apiRequest<NotificationPreferencesDto>("/api/v1/profile/notifications", {
    auth: true,
  });
}

export function updateNotificationPreferencesApi(
  input: NotificationPreferencesDto,
): Promise<NotificationPreferencesDto> {
  return apiRequest<NotificationPreferencesDto>("/api/v1/profile/notifications", {
    method: "PATCH",
    body: input,
    auth: true,
  });
}

export function resetOwnPinWithOtpAction(input: {
  otp: string;
  pin: string;
}): Promise<SafeActionOutcome<{ readonly reset: true }>> {
  return toActionOutcome(() =>
    apiRequest<{ readonly reset: true }>("/api/v1/profile/reset-pin", {
      method: "POST",
      body: input,
      auth: true,
    }),
  );
}

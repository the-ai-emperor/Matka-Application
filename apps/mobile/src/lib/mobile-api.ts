import type { SessionHydrationData } from "@repo/auth/components/auth-bootstrap";
import type { SafeActionOutcome } from "@repo/auth/lib/action-result";
import type {
  ChangeOwnPinInput,
  ForgotPasswordRequestInput,
  ForgotPasswordResetInput,
  LoginInput,
  RegisterInput,
  ResendOtpInput,
  VerifyOtpInput,
} from "@repo/auth/schemas";
import { useAuthStore } from "@repo/auth/stores/auth-store";
import type {
  AuthSession,
  AuthUser,
  LoginResult,
  RegisterResult,
} from "@repo/auth/types";
import type { SupportConfig } from "@repo/common/components/support-view";
import { siteConfig } from "@repo/config";
import { parseApiResponse, sanitizeClientErrorMessage } from "@repo/core/http";
import type {
  GameRate,
  Market,
  MarketResult,
  UserMarketsData,
} from "@repo/markets/types";
import type { UserReferralsPageData } from "@repo/referrals/types";
import type { LiveUsersPrediction } from "@repo/settings/live-users";

function readStoredToken(): string | null {
  const storeToken = useAuthStore.getState().token;
  if (storeToken) return storeToken;

  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem("rk-auth-session");
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { state?: { token?: unknown } };
    return typeof parsed?.state?.token === "string" && parsed.state.token
      ? parsed.state.token
      : null;
  } catch {
    return null;
  }
}

async function requestJson<T>(
  path: string,
  options: {
    method?: "GET" | "POST" | "PATCH";
    body?: unknown;
    auth?: boolean;
    tokenOverride?: string | null;
    signal?: AbortSignal;
  } = {},
): Promise<T> {
  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (options.auth) {
    const token = options.tokenOverride ?? readStoredToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  try {
    const response = await fetch(`${siteConfig.apps.apiUrl}${path}`, {
      method: options.method ?? "GET",
      headers,
      body:
        options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: options.signal,
    });

    return await parseApiResponse<T>(response);
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw err;
    }
    throw new Error(sanitizeClientErrorMessage(err));
  }
}

async function toSafeActionOutcome<T>(
  fn: () => Promise<T>,
): Promise<SafeActionOutcome<T>> {
  try {
    const data = await fn();
    return { data };
  } catch (err) {
    return {
      serverError: {
        message: sanitizeClientErrorMessage(err),
      },
    };
  }
}

export function mobileLoginApi(
  input: LoginInput,
): Promise<SafeActionOutcome<LoginResult>> {
  return toSafeActionOutcome(() =>
    requestJson<LoginResult>("/api/v1/auth/login", {
      method: "POST",
      body: input,
    }),
  );
}

export function mobileRegisterApi(
  input: RegisterInput,
): Promise<SafeActionOutcome<RegisterResult>> {
  return toSafeActionOutcome(() =>
    requestJson<RegisterResult>("/api/v1/auth/register", {
      method: "POST",
      body: input,
    }),
  );
}

export function mobileVerifyOtpApi(
  input: VerifyOtpInput,
): Promise<SafeActionOutcome<AuthSession>> {
  return toSafeActionOutcome(() =>
    requestJson<AuthSession>("/api/v1/auth/verify-otp", {
      method: "POST",
      body: input,
    }),
  );
}

export function mobileResendOtpApi(
  input: ResendOtpInput,
): Promise<SafeActionOutcome<{ readonly sent: true }>> {
  return toSafeActionOutcome(() =>
    requestJson<{ readonly sent: true }>("/api/v1/auth/resend-otp", {
      method: "POST",
      body: input,
    }),
  );
}

export function mobileForgotPasswordRequestApi(
  input: ForgotPasswordRequestInput,
): Promise<SafeActionOutcome<{ readonly sent: true }>> {
  return toSafeActionOutcome(() =>
    requestJson<{ readonly sent: true }>("/api/v1/auth/forgot-password", {
      method: "POST",
      body: input,
    }),
  );
}

export function mobileResetPasswordApi(
  input: ForgotPasswordResetInput,
): Promise<SafeActionOutcome<{ readonly reset: true }>> {
  return toSafeActionOutcome(() =>
    requestJson<{ readonly reset: true }>("/api/v1/auth/reset-password", {
      method: "POST",
      body: input,
    }),
  );
}

export function mobileGetSessionApi(input?: {
  token?: string;
}): Promise<SafeActionOutcome<SessionHydrationData>> {
  return toSafeActionOutcome(() =>
    requestJson<SessionHydrationData>("/api/v1/auth/session", {
      method: "GET",
      auth: true,
      tokenOverride: input?.token ?? null,
    }),
  );
}

export function mobileLogoutApi(): Promise<
  SafeActionOutcome<{ readonly loggedOut: true }>
> {
  return toSafeActionOutcome(() =>
    requestJson<{ readonly loggedOut: true }>("/api/v1/auth/logout", {
      method: "POST",
      body: {},
    }),
  );
}

export function updateMobileProfileApi(input: {
  name: string;
}): Promise<SafeActionOutcome<AuthUser>> {
  return toSafeActionOutcome(() =>
    requestJson<AuthUser>("/api/v1/profile", {
      method: "PATCH",
      body: input,
      auth: true,
    }),
  );
}

export function changeMobilePinApi(
  input: ChangeOwnPinInput,
): Promise<SafeActionOutcome<{ readonly updated: true }>> {
  return toSafeActionOutcome(() =>
    requestJson<{ readonly updated: true }>("/api/v1/profile/change-pin", {
      method: "POST",
      body: input,
      auth: true,
    }),
  );
}

export function requestMobilePinResetApi(): Promise<
  SafeActionOutcome<{ readonly sent: true }>
> {
  return toSafeActionOutcome(() =>
    requestJson<{ readonly sent: true }>("/api/v1/profile/request-pin-reset", {
      method: "POST",
      body: {},
      auth: true,
    }),
  );
}

export function resetMobilePinWithOtpApi(input: {
  otp: string;
  pin: string;
}): Promise<SafeActionOutcome<{ readonly reset: true }>> {
  return toSafeActionOutcome(() =>
    requestJson<{ readonly reset: true }>("/api/v1/profile/reset-pin", {
      method: "POST",
      body: input,
      auth: true,
    }),
  );
}

export interface MobilePublicSettingsResponse {
  settings: Record<string, string | number | boolean | Record<string, unknown>>;
  support: SupportConfig;
  liveUsersPrediction?: LiveUsersPrediction | null;
  fetchedAt: number;
}

export function fetchMobilePublicSettingsApi(
  signal?: AbortSignal,
): Promise<MobilePublicSettingsResponse> {
  return requestJson<MobilePublicSettingsResponse>("/api/v1/settings", {
    signal,
  });
}

export function fetchMobileMarketsApi(
  signal?: AbortSignal,
): Promise<UserMarketsData> {
  return requestJson<UserMarketsData>("/api/v1/markets", { signal });
}

export interface MobileChartsResponse {
  markets: Market[];
  selectedMarketId: string | null;
  results: MarketResult[];
}

export function fetchMobileChartsApi(
  marketId?: string,
  signal?: AbortSignal,
): Promise<MobileChartsResponse> {
  const query = marketId ? `?id=${encodeURIComponent(marketId)}` : "";
  return requestJson<MobileChartsResponse>(`/api/v1/charts${query}`, {
    signal,
  });
}

export function fetchMobileDefaultGameRatesApi(
  signal?: AbortSignal,
): Promise<{ rates: GameRate[]; fetchedAt: number }> {
  return requestJson<{ rates: GameRate[]; fetchedAt: number }>(
    "/api/v1/game-rates",
    { signal },
  );
}

export function fetchMobileReferralsApi(
  signal?: AbortSignal,
): Promise<UserReferralsPageData> {
  return requestJson<UserReferralsPageData>("/api/v1/referrals", {
    auth: true,
    signal,
  });
}

export interface MobileNotificationPreferences {
  betWin: boolean;
  marketResult: boolean;
}

export function fetchMobileNotificationPreferencesApi(): Promise<MobileNotificationPreferences> {
  return requestJson<MobileNotificationPreferences>(
    "/api/v1/profile/notifications",
    { auth: true },
  );
}

export function updateMobileNotificationPreferencesApi(
  input: MobileNotificationPreferences,
): Promise<MobileNotificationPreferences> {
  return requestJson<MobileNotificationPreferences>(
    "/api/v1/profile/notifications",
    {
      method: "PATCH",
      body: input,
      auth: true,
    },
  );
}

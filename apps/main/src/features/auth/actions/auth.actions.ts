import type { SessionHydrationData } from "@repo/auth/components/auth-bootstrap";
import type { SafeActionOutcome } from "@repo/auth/lib/action-result";
import type {
  ForgotPasswordRequestInput,
  ForgotPasswordResetInput,
  LoginInput,
  RegisterInput,
  ResendOtpInput,
  VerifyOtpInput,
} from "@repo/auth/schemas";
import type { AuthSession, LoginResult, RegisterResult } from "@repo/auth/types";
import { apiRequest, toActionOutcome } from "@/lib/api-client";

export function loginAction(
  input: LoginInput,
): Promise<SafeActionOutcome<LoginResult>> {
  return toActionOutcome(() =>
    apiRequest<LoginResult>("/api/v1/auth/login", {
      method: "POST",
      body: input,
    }),
  );
}

export function registerAction(
  input: RegisterInput,
): Promise<SafeActionOutcome<RegisterResult>> {
  return toActionOutcome(() =>
    apiRequest<RegisterResult>("/api/v1/auth/register", {
      method: "POST",
      body: input,
    }),
  );
}

export function verifyOtpAction(
  input: VerifyOtpInput,
): Promise<SafeActionOutcome<AuthSession>> {
  return toActionOutcome(() =>
    apiRequest<AuthSession>("/api/v1/auth/verify-otp", {
      method: "POST",
      body: input,
    }),
  );
}

export function resendOtpAction(
  input: ResendOtpInput,
): Promise<SafeActionOutcome<{ readonly sent: true }>> {
  return toActionOutcome(() =>
    apiRequest<{ readonly sent: true }>("/api/v1/auth/resend-otp", {
      method: "POST",
      body: input,
    }),
  );
}

export function forgotPasswordRequestAction(
  input: ForgotPasswordRequestInput,
): Promise<SafeActionOutcome<{ readonly sent: true }>> {
  return toActionOutcome(() =>
    apiRequest<{ readonly sent: true }>("/api/v1/auth/forgot-password", {
      method: "POST",
      body: input,
    }),
  );
}

export function resetPasswordAction(
  input: ForgotPasswordResetInput,
): Promise<SafeActionOutcome<{ readonly reset: true }>> {
  return toActionOutcome(() =>
    apiRequest<{ readonly reset: true }>("/api/v1/auth/reset-password", {
      method: "POST",
      body: input,
    }),
  );
}

export function getSessionAction(input?: {
  token?: string;
}): Promise<SafeActionOutcome<SessionHydrationData>> {
  return toActionOutcome(() =>
    apiRequest<SessionHydrationData>("/api/v1/auth/session", {
      method: "GET",
      auth: true,
      tokenOverride: input?.token ?? null,
    }),
  );
}

export function logoutAction(): Promise<
  SafeActionOutcome<{ readonly loggedOut: true }>
> {
  return toActionOutcome(() =>
    apiRequest<{ readonly loggedOut: true }>("/api/v1/auth/logout", {
      method: "POST",
      body: {},
    }),
  );
}

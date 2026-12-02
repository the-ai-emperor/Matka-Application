"use client";

import * as React from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { IconLoader2, IconLock } from "@tabler/icons-react";
import { Button } from "@repo/ui/components/ui/button";
import {
  AUTH_CONFIG,
  loginSchema,
  type LoginInput,
  type ResendOtpInput,
  type VerifyOtpInput,
} from "../schemas";
import type { AuthActionResult, AuthSession, LoginResult } from "../types";
import { AuthCard } from "./auth-card";
import { DefaultAuthLink, type AuthLinkComponent } from "./auth-link";
import { OtpStep } from "./otp-step";
import { PhoneInput } from "./phone-input";
import { PinInput } from "./pin-input";
import { PENDING_REFERRAL_STORAGE_KEY } from "./register-form";

export interface LoginFormProps {
  onLogin: (input: LoginInput) => Promise<AuthActionResult<LoginResult>>;
  onVerifyOtp: (
    input: VerifyOtpInput,
  ) => Promise<AuthActionResult<AuthSession>>;
  onResendOtp: (
    input: ResendOtpInput,
  ) => Promise<AuthActionResult<{ readonly sent: true }>>;
  onSuccess?: (session: AuthSession) => void;
  registerHref?: string;
  forgotPasswordHref?: string;
  whatsappHref?: string;
  LinkComponent?: AuthLinkComponent;
}

export function LoginForm({
  onLogin,
  onVerifyOtp,
  onResendOtp,
  onSuccess,
  registerHref = "/register",
  forgotPasswordHref = "/forgot-password",
  whatsappHref,
  LinkComponent = DefaultAuthLink,
}: LoginFormProps) {
  const [step, setStep] = React.useState<"form" | "otp">("form");
  const [pendingPhone, setPendingPhone] = React.useState<string | null>(null);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);

  const {
    control,
    handleSubmit,
    setValue,
    clearErrors,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { phone: "", pin: "" },
  });

  const [phoneValue = "", pinValue = ""] = useWatch({
    control,
    name: ["phone", "pin"],
  });

  const handlePhoneChange = (val: string) => {
    if (val.length === 10) {
      setValue("phone", val, { shouldValidate: true });
    } else {
      setValue("phone", val, { shouldValidate: false });
      if (errors.phone) clearErrors("phone");
    }
  };

  const handlePinChange = (val: string) => {
    if (val.length === AUTH_CONFIG.pinLength) {
      setValue("pin", val, { shouldValidate: true });
    } else {
      setValue("pin", val, { shouldValidate: false });
      if (errors.pin) clearErrors("pin");
    }
  };

  const handleLoginSubmit = async (data: LoginInput) => {
    setIsLoading(true);
    setErrorMsg(null);
    const res = await onLogin(data);
    setIsLoading(false);

    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }

    if (res.data.status === "verification_required") {
      setPendingPhone(res.data.phone);
      setStep("otp");
      return;
    }

    onSuccess?.(res.data.session);
  };

  const handleVerifyOtp = async (otp: string) => {
    if (!pendingPhone) return;
    let referralCode: string | undefined;
    try {
      referralCode =
        localStorage.getItem(PENDING_REFERRAL_STORAGE_KEY)?.trim() || undefined;
    } catch {
      // Ignore storage errors
    }
    setIsLoading(true);
    setErrorMsg(null);
    const res = await onVerifyOtp({
      phone: pendingPhone,
      otp,
      purpose: "user_verification",
      referralCode: referralCode?.toUpperCase(),
    });
    setIsLoading(false);

    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }

    try {
      localStorage.removeItem(PENDING_REFERRAL_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }

    onSuccess?.(res.data);
  };

  const handleResend = async () => {
    if (!pendingPhone) return;
    setErrorMsg(null);
    const res = await onResendOtp({
      phone: pendingPhone,
      purpose: "user_verification",
    });
    if (!res.ok) {
      setErrorMsg(res.error);
    }
  };

  return (
    <AuthCard
      title={step === "otp" ? "Verify Mobile" : "Sign In"}
      errorMessage={errorMsg}
      whatsappHref={whatsappHref}
      footer={
        step === "form" ? (
          <div className="flex w-full flex-col gap-2 text-center">
            <p className="text-xs text-muted-foreground">
              Don&apos;t have an account?
            </p>
            <Button
              variant="outline"
              className="h-10 w-full font-medium"
              nativeButton={false}
              render={<LinkComponent href={registerHref} />}
            >
              Create Account
            </Button>
          </div>
        ) : null
      }
    >
      {step === "otp" && pendingPhone ? (
        <OtpStep
          phone={pendingPhone}
          submitLabel="Verify"
          backLabel="Back"
          isLoading={isLoading}
          onVerify={handleVerifyOtp}
          onResend={handleResend}
          onBack={() => {
            setStep("form");
            setErrorMsg(null);
          }}
        />
      ) : (
        <form
          onSubmit={handleSubmit(handleLoginSubmit)}
          className="flex flex-col gap-4"
        >
          <PhoneInput
            label="Mobile Number"
            value={phoneValue}
            onChange={handlePhoneChange}
            error={errors.phone?.message}
            disabled={isLoading}
          />

          <div className="flex flex-col gap-1">
            <PinInput
              label="PIN"
              icon={<IconLock className="size-3.5" />}
              value={pinValue}
              onChange={handlePinChange}
              error={errors.pin?.message}
              disabled={isLoading}
            />
            <div className="flex justify-end pt-1">
              <LinkComponent
                href={forgotPasswordHref}
                tabIndex={-1}
                className="text-xs text-muted-foreground transition-colors hover:text-primary"
              >
                Forgot PIN?
              </LinkComponent>
            </div>
          </div>

          <Button
            type="submit"
            disabled={isLoading}
            className="h-10 w-full font-medium"
          >
            {isLoading ? (
              <IconLoader2
                data-icon="inline-start"
                className="animate-spin"
              />
            ) : null}
            <span>Sign In</span>
          </Button>
        </form>
      )}
    </AuthCard>
  );
}

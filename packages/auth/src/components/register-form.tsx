"use client";

import * as React from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { IconGift, IconLoader2, IconLock } from "@tabler/icons-react";
import { Button } from "@repo/ui/components/ui/button";
import {
  AUTH_CONFIG,
  registerSchema,
  type RegisterInput,
  type ResendOtpInput,
  type VerifyOtpInput,
} from "../schemas";
import type { AuthActionResult, AuthSession, RegisterResult } from "../types";
import { AuthCard } from "./auth-card";
import { AuthInput } from "./auth-input";
import { DefaultAuthLink, type AuthLinkComponent } from "./auth-link";
import { OtpStep } from "./otp-step";
import { PhoneInput } from "./phone-input";
import { PinInput } from "./pin-input";

export const PENDING_REFERRAL_STORAGE_KEY = "royal_kalyan_pending_referral";

export interface RegisterFormProps {
  onRegister: (
    input: RegisterInput,
  ) => Promise<AuthActionResult<RegisterResult>>;
  onVerifyOtp: (
    input: VerifyOtpInput,
  ) => Promise<AuthActionResult<AuthSession>>;
  onResendOtp: (
    input: ResendOtpInput,
  ) => Promise<AuthActionResult<{ readonly sent: true }>>;
  onSuccess?: (session: AuthSession) => void;
  loginHref?: string;
  whatsappHref?: string;
  LinkComponent?: AuthLinkComponent;
}

export function RegisterForm({
  onRegister,
  onVerifyOtp,
  onResendOtp,
  onSuccess,
  loginHref = "/login",
  whatsappHref,
  LinkComponent = DefaultAuthLink,
}: RegisterFormProps) {
  const [step, setStep] = React.useState<"form" | "otp">("form");
  const [pendingPhone, setPendingPhone] = React.useState<string | null>(null);
  const [pendingReferralCode, setPendingReferralCode] = React.useState<
    string | undefined
  >(undefined);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    clearErrors,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", phone: "", pin: "", referralCode: "" },
  });

  React.useEffect(() => {
    try {
      const fromUrl = new URLSearchParams(window.location.search)
        .get("ref")
        ?.trim();
      const stored = localStorage
        .getItem(PENDING_REFERRAL_STORAGE_KEY)
        ?.trim();
      const code = (fromUrl || stored || "").toUpperCase();
      if (code) {
        setValue("referralCode", code);
        localStorage.setItem(PENDING_REFERRAL_STORAGE_KEY, code);
      }
    } catch {
      // Ignore storage errors
    }
  }, [setValue]);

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

  const handleRegisterSubmit = async (data: RegisterInput) => {
    const cleanCode = data.referralCode?.trim().toUpperCase() || undefined;
    setIsLoading(true);
    setErrorMsg(null);
    const res = await onRegister({ ...data, referralCode: cleanCode });
    setIsLoading(false);

    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }

    setPendingPhone(res.data.phone);
    setPendingReferralCode(cleanCode);
    setStep("otp");
  };

  const handleVerifyOtp = async (otp: string) => {
    if (!pendingPhone) return;
    let referralCode = pendingReferralCode;
    if (!referralCode) {
      try {
        referralCode =
          localStorage.getItem(PENDING_REFERRAL_STORAGE_KEY)?.trim() ||
          undefined;
      } catch {
        // Ignore storage errors
      }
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
      title={step === "form" ? "Create Account" : "Verify Mobile"}
      errorMessage={errorMsg}
      whatsappHref={whatsappHref}
      footer={
        <div className="flex w-full flex-col gap-2 text-center">
          <p className="text-xs text-muted-foreground">
            Already have an account?
          </p>
          <Button
            variant="outline"
            className="h-10 w-full font-medium"
            nativeButton={false}
            render={<LinkComponent href={loginHref} />}
          >
            Sign In
          </Button>
        </div>
      }
    >
      {step === "otp" && pendingPhone ? (
        <OtpStep
          phone={pendingPhone}
          submitLabel="Verify"
          backLabel="Edit details"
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
          onSubmit={handleSubmit(handleRegisterSubmit)}
          className="flex flex-col gap-4"
        >
          <AuthInput
            label="Full Name"
            error={errors.name?.message}
            disabled={isLoading}
            {...register("name")}
          />

          <PhoneInput
            label="Mobile Number"
            value={phoneValue}
            onChange={handlePhoneChange}
            error={errors.phone?.message}
            disabled={isLoading}
          />

          <PinInput
            label="PIN"
            icon={<IconLock className="size-3.5" />}
            value={pinValue}
            onChange={handlePinChange}
            error={errors.pin?.message}
            disabled={isLoading}
          />

          <AuthInput
            label="Referral Code (Optional)"
            type="text"
            icon={<IconGift className="size-4 text-primary" />}
            error={errors.referralCode?.message}
            disabled={isLoading}
            className="font-mono tracking-wider uppercase"
            {...register("referralCode")}
          />

          <Button
            type="submit"
            disabled={isLoading}
            className="mt-1 h-10 w-full font-medium"
          >
            {isLoading ? (
              <IconLoader2
                data-icon="inline-start"
                className="animate-spin"
              />
            ) : null}
            <span>Register</span>
          </Button>
        </form>
      )}
    </AuthCard>
  );
}

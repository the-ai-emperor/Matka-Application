"use client";

import * as React from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { IconArrowLeft, IconLoader2, IconLock } from "@tabler/icons-react";
import { Button } from "@repo/ui/components/ui/button";
import {
  AUTH_CONFIG,
  cleanPhoneDigits,
  forgotPasswordRequestSchema,
  forgotPasswordResetSchema,
  formatDisplayPhone,
  type ForgotPasswordRequestInput,
  type ForgotPasswordResetInput,
  type ResendOtpInput,
} from "../schemas";
import type { AuthActionResult } from "../types";
import { AuthCard } from "./auth-card";
import { DefaultAuthLink, type AuthLinkComponent } from "./auth-link";
import { OtpInput } from "./otp-input";
import { PhoneInput } from "./phone-input";
import { PinInput } from "./pin-input";

export interface ForgotPasswordFormProps {
  onRequestReset: (
    input: ForgotPasswordRequestInput,
  ) => Promise<AuthActionResult<{ readonly sent: true }>>;
  onResetPassword: (
    input: ForgotPasswordResetInput,
  ) => Promise<AuthActionResult<{ readonly reset: true }>>;
  onResendOtp: (
    input: ResendOtpInput,
  ) => Promise<AuthActionResult<{ readonly sent: true }>>;
  onComplete?: () => void;
  loginHref?: string;
  whatsappHref?: string;
  LinkComponent?: AuthLinkComponent;
}

export function ForgotPasswordForm({
  onRequestReset,
  onResetPassword,
  onResendOtp,
  onComplete,
  loginHref = "/login",
  whatsappHref,
  LinkComponent = DefaultAuthLink,
}: ForgotPasswordFormProps) {
  const [step, setStep] = React.useState<"phone" | "reset" | "done">("phone");
  const [phone, setPhone] = React.useState("");
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);

  const reqForm = useForm<ForgotPasswordRequestInput>({
    resolver: zodResolver(forgotPasswordRequestSchema),
    defaultValues: { phone: "" },
  });

  const resetForm = useForm<ForgotPasswordResetInput>({
    resolver: zodResolver(forgotPasswordResetSchema),
    defaultValues: { phone: "", otp: "", pin: "", confirmPin: "" },
  });

  const reqPhoneValue =
    useWatch({
      control: reqForm.control,
      name: "phone",
    }) ?? "";

  const [otpValue = "", pinValue = "", confirmPinValue = ""] = useWatch({
    control: resetForm.control,
    name: ["otp", "pin", "confirmPin"],
  });

  const handleReqPhoneChange = (val: string) => {
    if (val.length === 10) {
      reqForm.setValue("phone", val, { shouldValidate: true });
    } else {
      reqForm.setValue("phone", val, { shouldValidate: false });
      if (reqForm.formState.errors.phone) reqForm.clearErrors("phone");
    }
  };

  const handlePinChange = (field: "pin" | "confirmPin", val: string) => {
    if (val.length === AUTH_CONFIG.pinLength) {
      resetForm.setValue(field, val, { shouldValidate: true });
    } else {
      resetForm.setValue(field, val, { shouldValidate: false });
      if (resetForm.formState.errors[field]) resetForm.clearErrors(field);
    }
  };

  const handleRequestOtp = async (data: ForgotPasswordRequestInput) => {
    setIsLoading(true);
    setErrorMsg(null);
    const cleaned = cleanPhoneDigits(data.phone);
    const res = await onRequestReset({ phone: cleaned });
    setIsLoading(false);

    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }

    setPhone(cleaned);
    resetForm.setValue("phone", cleaned);
    setStep("reset");
  };

  const handleResetSubmit = async (data: ForgotPasswordResetInput) => {
    setIsLoading(true);
    setErrorMsg(null);
    const res = await onResetPassword(data);
    setIsLoading(false);

    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }

    setStep("done");
  };

  const handleResend = async () => {
    setErrorMsg(null);
    const res = await onResendOtp({ phone, purpose: "password_reset" });
    if (!res.ok) {
      setErrorMsg(res.error);
    }
  };

  return (
    <AuthCard
      title={step === "done" ? "PIN Updated" : "Reset PIN"}
      description={
        step === "done"
          ? "Your PIN has been updated"
          : step === "phone"
            ? undefined
            : `Enter the code sent to ${formatDisplayPhone(phone)}`
      }
      errorMessage={errorMsg}
      whatsappHref={whatsappHref}
      footer={
        <LinkComponent
          href={loginHref}
          className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
        >
          <IconArrowLeft className="size-4" />
          <span>Back to Sign In</span>
        </LinkComponent>
      }
    >
      {step === "phone" ? (
        <form
          onSubmit={reqForm.handleSubmit(handleRequestOtp)}
          className="flex flex-col gap-4"
        >
          <PhoneInput
            label="Mobile Number"
            value={reqPhoneValue}
            onChange={handleReqPhoneChange}
            error={reqForm.formState.errors.phone?.message}
            disabled={isLoading}
          />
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
            <span>Send Code</span>
          </Button>
        </form>
      ) : step === "reset" ? (
        <form
          onSubmit={resetForm.handleSubmit(handleResetSubmit)}
          className="flex flex-col gap-4"
        >
          <div className="flex flex-col gap-1.5">
            <label className="block text-xs font-medium tracking-wider text-muted-foreground uppercase">
              Verification Code
            </label>
            <OtpInput
              value={otpValue}
              onChange={(val) =>
                resetForm.setValue("otp", val, {
                  shouldValidate: val.length === AUTH_CONFIG.otpLength,
                })
              }
              onResend={handleResend}
              disabled={isLoading}
              error={resetForm.formState.errors.otp?.message}
            />
          </div>

          <PinInput
            label="New PIN"
            icon={<IconLock className="size-3.5" />}
            value={pinValue}
            onChange={(val) => handlePinChange("pin", val)}
            error={resetForm.formState.errors.pin?.message}
            disabled={isLoading}
          />

          <PinInput
            label="Confirm PIN"
            icon={<IconLock className="size-3.5" />}
            value={confirmPinValue}
            onChange={(val) => handlePinChange("confirmPin", val)}
            error={resetForm.formState.errors.confirmPin?.message}
            disabled={isLoading}
          />

          <Button
            type="submit"
            disabled={isLoading || otpValue.length < AUTH_CONFIG.otpLength}
            className="mt-1 h-10 w-full font-medium"
          >
            {isLoading ? (
              <IconLoader2
                data-icon="inline-start"
                className="animate-spin"
              />
            ) : null}
            <span>Reset PIN</span>
          </Button>
        </form>
      ) : (
        <div className="flex flex-col gap-4 text-center">
          <p className="text-sm text-muted-foreground">
            You can now sign in with your new 6-digit PIN.
          </p>
          {onComplete ? (
            <Button
              type="button"
              onClick={onComplete}
              className="h-10 w-full font-medium"
            >
              Sign In
            </Button>
          ) : (
            <Button
              className="h-10 w-full font-medium"
              nativeButton={false}
              render={<LinkComponent href={loginHref} />}
            >
              Sign In
            </Button>
          )}
        </div>
      )}
    </AuthCard>
  );
}

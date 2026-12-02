import { z } from "zod";
import { otpPurposeValues } from "@repo/database/enums/otp_purpose";

export const AUTH_CONFIG = {
  countryCode: "+91",
  pinLength: 6,
  otpLength: 6,
  otpResendSeconds: 30,
  cookieName: "rk_auth_token",
} as const;

export const PHONE_REGEX = /^[6-9]\d{9}$/;

export function cleanPhoneDigits(phone: string): string {
  if (!phone) return "";
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("91") && digits.length === 12) {
    digits = digits.slice(2);
  } else if (digits.startsWith("0") && digits.length === 11) {
    digits = digits.slice(1);
  }
  return digits;
}

export function formatDisplayPhone(phone?: string | null): string {
  if (!phone) return "—";
  const digits = cleanPhoneDigits(phone);
  if (digits.length === 10) {
    return `${AUTH_CONFIG.countryCode} ${digits}`;
  }
  return phone;
}

export const phoneSchema = z
  .string()
  .trim()
  .transform(cleanPhoneDigits)
  .pipe(z.string().regex(PHONE_REGEX, "Enter a valid 10-digit mobile number"));

export const pinSchema = z
  .string()
  .trim()
  .length(AUTH_CONFIG.pinLength, "PIN must be 6 digits")
  .regex(/^\d{6}$/, "PIN must contain only digits");

export const otpCodeSchema = z
  .string()
  .trim()
  .length(AUTH_CONFIG.otpLength, "OTP must be 6 digits")
  .regex(/^\d{6}$/, "OTP must contain only digits");

export const otpPurposeSchema = z.enum(otpPurposeValues);

export const loginSchema = z
  .object({
    phone: phoneSchema,
    pin: pinSchema,
  })
  .strict();

export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters")
      .max(100, "Name is too long"),
    phone: phoneSchema,
    pin: pinSchema,
  })
  .strict();

export type RegisterInput = z.infer<typeof registerSchema>;

export const verifyOtpSchema = z
  .object({
    phone: phoneSchema,
    otp: otpCodeSchema,
    purpose: otpPurposeSchema,
  })
  .strict();

export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;

export const resendOtpSchema = z
  .object({
    phone: phoneSchema,
    purpose: otpPurposeSchema,
  })
  .strict();

export type ResendOtpInput = z.infer<typeof resendOtpSchema>;

export const forgotPasswordRequestSchema = z
  .object({
    phone: phoneSchema,
  })
  .strict();

export type ForgotPasswordRequestInput = z.infer<
  typeof forgotPasswordRequestSchema
>;

export const forgotPasswordResetSchema = z
  .object({
    phone: phoneSchema,
    otp: otpCodeSchema,
    pin: pinSchema,
    confirmPin: pinSchema,
  })
  .strict()
  .refine((data) => data.pin === data.confirmPin, {
    message: "PINs do not match",
    path: ["confirmPin"],
  });

export type ForgotPasswordResetInput = z.infer<
  typeof forgotPasswordResetSchema
>;

import { z } from "zod";
import { otpPurposeValues } from "@repo/database/enums/otp_purpose";
import { userTypeValues } from "@repo/database/enums/user_type";
import { walletStatusValues } from "@repo/database/enums/wallet_status";

export const AUTH_CONFIG = {
  countryCode: "+91",
  pinLength: 6,
  otpLength: 6,
  otpResendSeconds: 30,
  cookieName: "rk_auth_token",
  mobileCookieName: "rk_mobile_auth_token",
  unlimitedCookieMaxAgeSeconds: 60 * 60 * 24 * 365 * 100,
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
    referralCode: z.string().trim().max(32).optional(),
  })
  .strict();

export type RegisterInput = z.infer<typeof registerSchema>;

export const verifyOtpSchema = z
  .object({
    phone: phoneSchema,
    otp: otpCodeSchema,
    purpose: otpPurposeSchema,
    referralCode: z.string().trim().max(32).optional(),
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

export const userTypeSchema = z.enum(userTypeValues);

export const adminCreateUserSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters")
      .max(100, "Name is too long"),
    phone: phoneSchema,
    pin: pinSchema,
    userType: userTypeSchema,
  })
  .strict();

export type AdminCreateUserInput = z.infer<typeof adminCreateUserSchema>;

export const adminListUsersSchema = z
  .object({
    search: z.string().trim().max(100).optional(),
    userType: z.enum(["all", ...userTypeValues]).default("all"),
    status: z.enum(["all", "active", "inactive"]).default("all"),
    sortBy: z
      .enum(["created_at", "name", "user_type", "is_active", "balance"])
      .default("created_at"),
    sortDirection: z.enum(["asc", "desc"]).default("desc"),
    page: z.number().int().min(1).default(1),
    limit: z.number().int().min(1).max(100).default(25),
  })
  .strict();

export type AdminListUsersInput = z.infer<typeof adminListUsersSchema>;

export const adminUserIdSchema = z
  .object({
    id: z.string().uuid("Invalid user ID"),
  })
  .strict();

export const adminUpdateUserProfileSchema = z
  .object({
    id: z.string().uuid("Invalid user ID"),
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters")
      .max(100, "Name is too long"),
    phone: phoneSchema,
    userType: userTypeSchema,
  })
  .strict();

export type AdminUpdateUserProfileInput = z.infer<
  typeof adminUpdateUserProfileSchema
>;

export const adminUpdateUserPinSchema = z
  .object({
    id: z.string().uuid("Invalid user ID"),
    pin: pinSchema,
  })
  .strict();

export type AdminUpdateUserPinInput = z.infer<typeof adminUpdateUserPinSchema>;

export const adminUpdateUserTypeSchema = z
  .object({
    id: z.string().uuid("Invalid user ID"),
    userType: userTypeSchema,
  })
  .strict();

export type AdminUpdateUserTypeInput = z.infer<
  typeof adminUpdateUserTypeSchema
>;

export const adminUpdateUserStatusSchema = z
  .object({
    id: z.string().uuid("Invalid user ID"),
    isActive: z.boolean(),
    isVerified: z.boolean(),
  })
  .strict();

export type AdminUpdateUserStatusInput = z.infer<
  typeof adminUpdateUserStatusSchema
>;

export const adminUpdateWalletStatusSchema = z
  .object({
    id: z.string().uuid("Invalid user ID"),
    status: z.enum(walletStatusValues),
  })
  .strict();

export type AdminUpdateWalletStatusInput = z.infer<
  typeof adminUpdateWalletStatusSchema
>;

export const adminUpdateWalletWithdrawalSchema = z
  .object({
    id: z.string().uuid("Invalid user ID"),
    isWithdrawalEnabled: z.boolean(),
  })
  .strict();

export type AdminUpdateWalletWithdrawalInput = z.infer<
  typeof adminUpdateWalletWithdrawalSchema
>;

export const updateOwnProfileSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters")
      .max(100, "Name is too long"),
  })
  .strict();

export type UpdateOwnProfileInput = z.infer<typeof updateOwnProfileSchema>;

export const changeOwnPinSchema = z
  .object({
    currentPin: z.string().min(1, "Please enter your current password"),
    newPin: pinSchema,
    confirmPin: pinSchema,
  })
  .strict()
  .refine((data) => data.newPin === data.confirmPin, {
    message: "New password and confirm password do not match",
    path: ["confirmPin"],
  })
  .refine((data) => data.currentPin !== data.newPin, {
    message: "New password must be different from current password",
    path: ["newPin"],
  });

export type ChangeOwnPinInput = z.infer<typeof changeOwnPinSchema>;

export const changeOwnPhoneSchema = z
  .object({
    newPhone: phoneSchema,
  })
  .strict();

export type ChangeOwnPhoneInput = z.infer<typeof changeOwnPhoneSchema>;

import * as t from "drizzle-orm/pg-core";

export const otpPurposeValues = [
  "user_verification",
  "password_reset",
] as const;

export type OtpPurpose = (typeof otpPurposeValues)[number];

export const otpPurposeEnum = t.pgEnum("otp_purpose", otpPurposeValues);

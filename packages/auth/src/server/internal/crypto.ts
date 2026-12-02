import "server-only";
import crypto from "node:crypto";

export function generateOtpCode(): string {
  return crypto.randomInt(100_000, 1_000_000).toString();
}

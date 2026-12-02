import "server-only";
import { and, desc, eq, gt, sql } from "drizzle-orm";
import { Err } from "@repo/core/errors";
import type { Database, DbTransaction } from "@repo/database/server";
import { authOtpsTable } from "@repo/database/schema/auth/auth_otps/auth_otps.table";
import type { OtpPurpose } from "../types";
import { generateOtpCode } from "./internal/crypto";

type DbExecutor = Database | DbTransaction;

async function dispatchOtp(
  phone: string,
  purpose: OtpPurpose,
  code: string,
): Promise<void> {
  // Temporary console output until SMS/WhatsApp provider is integrated.
  console.log(`[AUTH OTP] phone=${phone} purpose=${purpose} code=${code}`);
}

export async function issueOtp(
  executor: DbExecutor,
  phone: string,
  purpose: OtpPurpose,
): Promise<void> {
  const code = generateOtpCode();

  await executor
    .delete(authOtpsTable)
    .where(
      and(eq(authOtpsTable.phone, phone), eq(authOtpsTable.purpose, purpose)),
    );

  await executor.insert(authOtpsTable).values({
    phone,
    purpose,
    code_hash: code,
    expires_at: sql`now() + interval '15 minutes'`,
  });

  await dispatchOtp(phone, purpose, code);
}

export async function consumeOtp(
  executor: DbExecutor,
  phone: string,
  purpose: OtpPurpose,
  code: string,
): Promise<void> {
  const [record] = await executor
    .select({
      id: authOtpsTable.id,
      code_hash: authOtpsTable.code_hash,
    })
    .from(authOtpsTable)
    .where(
      and(
        eq(authOtpsTable.phone, phone),
        eq(authOtpsTable.purpose, purpose),
        gt(authOtpsTable.expires_at, sql`now()`),
      ),
    )
    .orderBy(desc(authOtpsTable.created_at))
    .limit(1);

  if (!record || record.code_hash !== code) {
    throw Err.unauthorized("Invalid or expired OTP");
  }

  await executor
    .delete(authOtpsTable)
    .where(
      and(eq(authOtpsTable.phone, phone), eq(authOtpsTable.purpose, purpose)),
    );
}

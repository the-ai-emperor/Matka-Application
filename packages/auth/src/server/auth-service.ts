import "server-only";
import { eq } from "drizzle-orm";
import { Err } from "@repo/core/errors";
import {
  db,
  mapDbError,
  withTransaction,
  type DbTransaction,
} from "@repo/database/server";
import { authTable } from "@repo/database/schema/auth/auth/auth.table";
import {
  walletTable,
  type WalletRow,
} from "@repo/database/schema/auth/wallet/wallet.table";
import {
  changeOwnPhoneSchema,
  changeOwnPinSchema,
  forgotPasswordRequestSchema,
  forgotPasswordResetSchema,
  loginSchema,
  registerSchema,
  resendOtpSchema,
  updateOwnProfileSchema,
  verifyOtpSchema,
  type ChangeOwnPhoneInput,
  type ChangeOwnPinInput,
  type ForgotPasswordRequestInput,
  type ForgotPasswordResetInput,
  type LoginInput,
  type RegisterInput,
  type ResendOtpInput,
  type UpdateOwnProfileInput,
} from "../schemas";
import type {
  AuthSession,
  AuthUser,
  LoginResult,
  RegisterResult,
} from "../types";
import { signAuthToken, verifyAuthToken } from "./internal/jwt";
import { normalizeDbUserType, toAuthUser } from "./internal/mapper";
import { consumeOtp, issueOtp } from "./otp";

async function ensureWallet(
  executor: DbTransaction | typeof db,
  authId: string,
): Promise<WalletRow | null> {
  await executor
    .insert(walletTable)
    .values({ auth_id: authId })
    .onConflictDoNothing({ target: walletTable.auth_id });

  const [wallet] = await executor
    .select()
    .from(walletTable)
    .where(eq(walletTable.auth_id, authId))
    .limit(1);

  return wallet ?? null;
}

async function getWalletByAuthId(authId: string): Promise<WalletRow | null> {
  const [wallet] = await db
    .select()
    .from(walletTable)
    .where(eq(walletTable.auth_id, authId))
    .limit(1);

  return wallet ?? null;
}

export async function registerUser(
  input: RegisterInput,
): Promise<RegisterResult> {
  const parsed = registerSchema.parse(input);

  try {
    await withTransaction(async (tx) => {
      const [existing] = await tx
        .select()
        .from(authTable)
        .where(eq(authTable.phone, parsed.phone))
        .limit(1);

      if (existing) {
        if (existing.is_verified) {
          throw Err.conflict(
            "An account with this mobile number already exists",
          );
        }

        await tx
          .update(authTable)
          .set({
            name: parsed.name,
            pin: parsed.pin,
          })
          .where(eq(authTable.id, existing.id));
      } else {
        const [inserted] = await tx
          .insert(authTable)
          .values({
            name: parsed.name,
            phone: parsed.phone,
            pin: parsed.pin,
            user_type: "user",
            is_active: true,
            is_verified: false,
          })
          .returning({ id: authTable.id });

        if (inserted) {
          await ensureWallet(tx, inserted.id);
        }
      }

      await issueOtp(tx, parsed.phone, "user_verification");
    });
  } catch (err) {
    const dbErr = mapDbError(err);
    if (dbErr.mapped && dbErr.code === "PHONE_ALREADY_EXISTS") {
      throw Err.conflict("An account with this mobile number already exists");
    }
    throw err;
  }

  return {
    phone: parsed.phone,
    requiresVerification: true,
  };
}

export async function loginWithPin(input: LoginInput): Promise<LoginResult> {
  const parsed = loginSchema.parse(input);

  const [user] = await db
    .select()
    .from(authTable)
    .where(eq(authTable.phone, parsed.phone))
    .limit(1);

  if (!user || user.pin !== parsed.pin) {
    throw Err.unauthorized("Invalid mobile number or PIN");
  }

  if (!user.is_active) {
    throw Err.forbidden("Your account is inactive. Please contact support.");
  }

  if (!user.is_verified) {
    await issueOtp(db, user.phone, "user_verification");
    return {
      status: "verification_required",
      phone: user.phone,
    };
  }

  const wallet = await ensureWallet(db, user.id);

  const token = await signAuthToken({
    sub: user.id,
    phone: user.phone,
    userType: normalizeDbUserType(user.user_type),
  });
  return {
    status: "authenticated",
    session: {
      user: toAuthUser(user, wallet),
      token,
    },
  };
}

export async function verifyRegistrationOtp(input: {
  phone: string;
  otp: string;
}): Promise<AuthSession> {
  const parsed = verifyOtpSchema.parse({
    phone: input.phone,
    otp: input.otp,
    purpose: "user_verification",
  });

  const user = await withTransaction(async (tx) => {
    await consumeOtp(tx, parsed.phone, "user_verification", parsed.otp);

    const [updated] = await tx
      .update(authTable)
      .set({ is_verified: true })
      .where(eq(authTable.phone, parsed.phone))
      .returning();

    if (!updated) {
      throw Err.notFound("Account");
    }

    if (!updated.is_active) {
      throw Err.forbidden("Your account is inactive. Please contact support.");
    }

    return updated;
  });

  const wallet = await ensureWallet(db, user.id);

  const token = await signAuthToken({
    sub: user.id,
    phone: user.phone,
    userType: normalizeDbUserType(user.user_type),
  });
  return {
    user: toAuthUser(user, wallet),
    token,
  };
}

export async function resendAuthOtp(
  input: ResendOtpInput,
): Promise<{ readonly sent: true }> {
  const parsed = resendOtpSchema.parse(input);

  const [user] = await db
    .select({
      id: authTable.id,
      phone: authTable.phone,
      is_active: authTable.is_active,
      is_verified: authTable.is_verified,
    })
    .from(authTable)
    .where(eq(authTable.phone, parsed.phone))
    .limit(1);

  if (!user) {
    throw Err.notFound("Account");
  }

  if (!user.is_active) {
    throw Err.forbidden("Your account is inactive. Please contact support.");
  }

  if (parsed.purpose === "user_verification" && user.is_verified) {
    throw Err.badRequest("Account is already verified");
  }

  await issueOtp(db, user.phone, parsed.purpose);
  return { sent: true };
}

export async function requestPasswordReset(
  input: ForgotPasswordRequestInput,
): Promise<{ readonly sent: true }> {
  const parsed = forgotPasswordRequestSchema.parse(input);

  const [user] = await db
    .select({
      id: authTable.id,
      phone: authTable.phone,
      is_active: authTable.is_active,
    })
    .from(authTable)
    .where(eq(authTable.phone, parsed.phone))
    .limit(1);

  if (!user) {
    throw Err.notFound("Account");
  }

  if (!user.is_active) {
    throw Err.forbidden("Your account is inactive. Please contact support.");
  }

  await issueOtp(db, user.phone, "password_reset");
  return { sent: true };
}

export async function resetPasswordWithOtp(
  input: ForgotPasswordResetInput,
): Promise<{ readonly reset: true }> {
  const parsed = forgotPasswordResetSchema.parse(input);

  await withTransaction(async (tx) => {
    await consumeOtp(tx, parsed.phone, "password_reset", parsed.otp);

    const [updated] = await tx
      .update(authTable)
      .set({
        pin: parsed.pin,
        is_verified: true,
      })
      .where(eq(authTable.phone, parsed.phone))
      .returning({
        id: authTable.id,
        is_active: authTable.is_active,
      });

    if (!updated) {
      throw Err.notFound("Account");
    }

    if (!updated.is_active) {
      throw Err.forbidden("Your account is inactive. Please contact support.");
    }
  });

  return { reset: true };
}

export async function getSessionFromToken(
  token: string,
): Promise<AuthSession | null> {
  const payload = await verifyAuthToken(token);
  if (!payload) return null;

  const [row] = await db
    .select({ auth: authTable, wallet: walletTable })
    .from(authTable)
    .leftJoin(walletTable, eq(authTable.id, walletTable.auth_id))
    .where(eq(authTable.id, payload.sub))
    .limit(1);

  const user = row?.auth;
  if (!user || !user.is_active || !user.is_verified) {
    return null;
  }

  return {
    user: toAuthUser(user, row.wallet),
    token,
  };
}

export async function resolveSessionFromTokens(params: {
  cookieToken: string | null;
  fallbackToken?: string | null;
}): Promise<{
  readonly session: AuthSession | null;
  readonly cookieRestored: boolean;
  readonly shouldClearCookie: boolean;
}> {
  if (params.cookieToken) {
    const session = await getSessionFromToken(params.cookieToken);
    if (session) {
      return { session, cookieRestored: false, shouldClearCookie: false };
    }
  }

  if (params.fallbackToken) {
    const session = await getSessionFromToken(params.fallbackToken);
    if (session) {
      return { session, cookieRestored: true, shouldClearCookie: false };
    }
  }

  return {
    session: null,
    cookieRestored: false,
    shouldClearCookie: Boolean(params.cookieToken),
  };
}

export async function getAuthUserById(id: string): Promise<AuthUser | null> {
  const [row] = await db
    .select({ auth: authTable, wallet: walletTable })
    .from(authTable)
    .leftJoin(walletTable, eq(authTable.id, walletTable.auth_id))
    .where(eq(authTable.id, id))
    .limit(1);

  return row?.auth ? toAuthUser(row.auth, row.wallet) : null;
}

export async function updateOwnProfile(
  caller: AuthUser,
  input: UpdateOwnProfileInput,
): Promise<AuthUser> {
  const parsed = updateOwnProfileSchema.parse(input);

  const [updated] = await db
    .update(authTable)
    .set({ name: parsed.name })
    .where(eq(authTable.id, caller.id))
    .returning();

  if (!updated) {
    throw Err.notFound("Account");
  }

  const wallet = await getWalletByAuthId(updated.id);
  return toAuthUser(updated, wallet);
}

export async function changeOwnPin(
  caller: AuthUser,
  input: ChangeOwnPinInput,
): Promise<{ readonly updated: true }> {
  const parsed = changeOwnPinSchema.parse(input);

  const [user] = await db
    .select({ id: authTable.id, pin: authTable.pin })
    .from(authTable)
    .where(eq(authTable.id, caller.id))
    .limit(1);

  if (!user) {
    throw Err.notFound("Account");
  }

  if (user.pin !== parsed.currentPin) {
    throw Err.unauthorized("Current password is incorrect");
  }

  await db
    .update(authTable)
    .set({ pin: parsed.newPin })
    .where(eq(authTable.id, caller.id));

  return { updated: true };
}

export async function changeOwnPhone(
  caller: AuthUser,
  input: ChangeOwnPhoneInput,
): Promise<AuthSession> {
  const parsed = changeOwnPhoneSchema.parse(input);

  if (parsed.newPhone === caller.phone) {
    throw Err.badRequest(
      "New mobile number must be different from current mobile number",
    );
  }

  try {
    const [updated] = await db
      .update(authTable)
      .set({ phone: parsed.newPhone })
      .where(eq(authTable.id, caller.id))
      .returning();

    if (!updated) {
      throw Err.notFound("Account");
    }

    const token = await signAuthToken({
      sub: updated.id,
      phone: updated.phone,
      userType: normalizeDbUserType(updated.user_type),
    });

    const wallet = await getWalletByAuthId(updated.id);

    return {
      user: toAuthUser(updated, wallet),
      token,
    };
  } catch (err) {
    const dbErr = mapDbError(err);
    if (dbErr.mapped && dbErr.code === "PHONE_ALREADY_EXISTS") {
      throw Err.conflict("An account with this mobile number already exists");
    }
    throw err;
  }
}

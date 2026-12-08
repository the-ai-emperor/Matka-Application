import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import type { AdminSession } from "@repo/auth/types";
import { getAdminEnvs } from "@repo/config/server";
import { Err } from "@repo/core/errors";

const ADMIN_COOKIE_NAME = "rk_admin_auth_token";
const TEN_YEARS_SECONDS = 60 * 60 * 24 * 365 * 10;

function safeEqualText(a: string, b: string): boolean {
  const hashA = crypto.createHash("sha256").update(a, "utf8").digest();
  const hashB = crypto.createHash("sha256").update(b, "utf8").digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function computePasswordFingerprint(password: string, secret: string): string {
  return crypto
    .createHmac("sha256", secret)
    .update(password, "utf8")
    .digest("hex");
}

function getJwtSecretBytes(secret: string): Uint8Array {
  return new TextEncoder().encode(secret);
}

function readAdminEnvsOrNull() {
  try {
    return getAdminEnvs();
  } catch {
    return null;
  }
}

export async function getAdminAuthCookie(): Promise<string | null> {
  const store = await cookies();
  return store.get(ADMIN_COOKIE_NAME)?.value ?? null;
}

export async function setAdminAuthCookie(token: string): Promise<void> {
  const store = await cookies();
  store.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: TEN_YEARS_SECONDS,
  });
}

export async function clearAdminAuthCookie(): Promise<void> {
  const store = await cookies();
  store.delete(ADMIN_COOKIE_NAME);
}

export async function loginAdminWithEnv(
  username: string,
  password: string,
): Promise<AdminSession> {
  const env = readAdminEnvsOrNull();
  if (!env) {
    throw Err.unauthorized("Invalid username or password");
  }

  const usernameMatches = safeEqualText(username, env.ADMIN_USERNAME);
  const passwordMatches = safeEqualText(password, env.ADMIN_PASSWORD);

  if (!usernameMatches || !passwordMatches) {
    throw Err.unauthorized("Invalid username or password");
  }

  const pwdHash = computePasswordFingerprint(
    env.ADMIN_PASSWORD,
    env.JWT_SECRET,
  );
  const token = await new SignJWT({
    username: env.ADMIN_USERNAME,
    role: "admin",
    pwdHash,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject("admin")
    .setIssuedAt()
    .sign(getJwtSecretBytes(env.JWT_SECRET));

  return {
    token,
    user: {
      id: "admin",
      username: env.ADMIN_USERNAME,
      userType: "admin",
    },
  };
}

export async function getCurrentAuth(): Promise<AdminSession | null> {
  const token = await getAdminAuthCookie();
  if (!token) return null;

  const env = readAdminEnvsOrNull();
  if (!env) return null;

  try {
    const { payload } = await jwtVerify(
      token,
      getJwtSecretBytes(env.JWT_SECRET),
      {
        algorithms: ["HS256"],
      },
    );

    if (
      payload.sub !== "admin" ||
      payload.role !== "admin" ||
      typeof payload.username !== "string" ||
      typeof payload.pwdHash !== "string"
    ) {
      return null;
    }

    const expectedPwdHash = computePasswordFingerprint(
      env.ADMIN_PASSWORD,
      env.JWT_SECRET,
    );

    if (
      !safeEqualText(payload.username, env.ADMIN_USERNAME) ||
      !safeEqualText(payload.pwdHash, expectedPwdHash)
    ) {
      return null;
    }

    return {
      token,
      user: {
        id: "admin",
        username: env.ADMIN_USERNAME,
        userType: "admin",
      },
    };
  } catch {
    return null;
  }
}

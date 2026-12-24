import { SignJWT, jwtVerify } from "jose";
import type { AdminSession } from "@repo/auth/types";
import { getAdminEnvs } from "@repo/config/server";
import { Err } from "@repo/core/errors";

const encoder = new TextEncoder();

let cachedAdminSecret: { raw: string; bytes: Uint8Array<ArrayBuffer> } | null =
  null;
let cachedPasswordFingerprint: {
  key: string;
  hash: string;
} | null = null;

function getSecretBytes(secret: string): Uint8Array<ArrayBuffer> {
  if (cachedAdminSecret?.raw === secret) {
    return cachedAdminSecret.bytes;
  }
  const bytes = encoder.encode(secret);
  cachedAdminSecret = { raw: secret, bytes };
  return bytes;
}

async function sha256Hex(value: string): Promise<Uint8Array> {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(value));
  return new Uint8Array(digest);
}

function timingSafeEqualBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= (a[i] ?? 0) ^ (b[i] ?? 0);
  }
  return diff === 0;
}

async function safeEqualText(a: string, b: string): Promise<boolean> {
  const [hashA, hashB] = await Promise.all([sha256Hex(a), sha256Hex(b)]);
  return timingSafeEqualBytes(hashA, hashB);
}

async function computePasswordFingerprint(
  password: string,
  secret: string,
): Promise<string> {
  const cacheKey = `${secret.length}:${secret}\0${password}`;
  if (cachedPasswordFingerprint?.key === cacheKey) {
    return cachedPasswordFingerprint.hash;
  }
  const key = await crypto.subtle.importKey(
    "raw",
    getSecretBytes(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(password));
  const hash = Array.from(new Uint8Array(sig), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
  cachedPasswordFingerprint = { key: cacheKey, hash };
  return hash;
}

function readAdminEnvsOrNull() {
  try {
    return getAdminEnvs();
  } catch {
    return null;
  }
}

export async function loginAdminWithEnv(
  username: string,
  password: string,
): Promise<AdminSession> {
  const env = readAdminEnvsOrNull();
  if (!env) {
    throw Err.unauthorized("Invalid username or password");
  }

  const [usernameMatches, passwordMatches] = await Promise.all([
    safeEqualText(username, env.ADMIN_USERNAME),
    safeEqualText(password, env.ADMIN_PASSWORD),
  ]);

  if (!usernameMatches || !passwordMatches) {
    throw Err.unauthorized("Invalid username or password");
  }

  const pwdHash = await computePasswordFingerprint(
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
    .sign(getSecretBytes(env.JWT_SECRET));

  return {
    token,
    user: {
      id: "admin",
      username: env.ADMIN_USERNAME,
      userType: "admin",
    },
  };
}

export async function verifyAdminToken(
  token: string,
): Promise<AdminSession | null> {
  if (!token) return null;

  const env = readAdminEnvsOrNull();
  if (!env) return null;

  try {
    const { payload } = await jwtVerify(token, getSecretBytes(env.JWT_SECRET), {
      algorithms: ["HS256"],
    });

    if (
      payload.sub !== "admin" ||
      payload.role !== "admin" ||
      typeof payload.username !== "string" ||
      typeof payload.pwdHash !== "string"
    ) {
      return null;
    }

    const expectedPwdHash = await computePasswordFingerprint(
      env.ADMIN_PASSWORD,
      env.JWT_SECRET,
    );

    const [usernameMatches, hashMatches] = await Promise.all([
      safeEqualText(payload.username, env.ADMIN_USERNAME),
      safeEqualText(payload.pwdHash, expectedPwdHash),
    ]);

    if (!usernameMatches || !hashMatches) {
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


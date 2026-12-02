import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { getServerEnvs } from "@repo/config/server";

export interface AuthTokenPayload {
  readonly sub: string;
  readonly phone: string;
}

function getJwtSecretBytes(): Uint8Array {
  return new TextEncoder().encode(getServerEnvs().JWT_SECRET);
}

export async function signAuthToken(
  payload: AuthTokenPayload,
): Promise<string> {
  return new SignJWT({ phone: payload.phone })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .sign(getJwtSecretBytes());
}

export async function verifyAuthToken(
  token: string,
): Promise<AuthTokenPayload | null> {
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getJwtSecretBytes(), {
      algorithms: ["HS256"],
    });

    if (typeof payload.sub !== "string" || typeof payload.phone !== "string") {
      return null;
    }

    return {
      sub: payload.sub,
      phone: payload.phone,
    };
  } catch {
    return null;
  }
}

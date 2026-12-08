import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { getServerEnvs } from "@repo/config/server";
import type { UserType } from "../../types";

export interface AuthTokenPayload {
  readonly sub: string;
  readonly phone: string;
  readonly userType: UserType;
}

function getJwtSecretBytes(): Uint8Array {
  return new TextEncoder().encode(getServerEnvs().JWT_SECRET);
}

export async function signAuthToken(
  payload: AuthTokenPayload,
): Promise<string> {
  return new SignJWT({ phone: payload.phone, userType: payload.userType })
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

    if (
      typeof payload.sub !== "string" ||
      typeof payload.phone !== "string" ||
      (payload.userType !== "user" &&
        payload.userType !== "demo" &&
        payload.userType !== "admin")
    ) {
      return null;
    }

    return {
      sub: payload.sub,
      phone: payload.phone,
      userType: payload.userType === "demo" ? "demo" : "user",
    };
  } catch {
    return null;
  }
}

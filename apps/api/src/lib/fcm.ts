import { logger } from "@repo/core/logger";

const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const FCM_SCOPE = "https://www.googleapis.com/auth/firebase.messaging";

let cachedAccessToken: { token: string; expiresAt: number } | null = null;

function base64url(input: Uint8Array | string): string {
  const bytes =
    typeof input === "string" ? new TextEncoder().encode(input) : input;
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]!);
  }
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

async function importPrivateKey(pem: string): Promise<CryptoKey> {
  const pemBody = pem
    .replace(/-----BEGIN PRIVATE KEY-----/g, "")
    .replace(/-----END PRIVATE KEY-----/g, "")
    .replace(/\s/g, "");

  const raw = atob(pemBody);
  const binaryDer = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) {
    binaryDer[i] = raw.charCodeAt(i);
  }

  return crypto.subtle.importKey(
    "pkcs8",
    binaryDer.buffer,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"],
  );
}

function getFirebaseServerConfig(): {
  projectId: string;
  clientEmail: string;
  privateKey: string;
} {
  const projectId =
    process.env.FIREBASE_PROJECT_ID?.trim() ||
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim() ||
    "";
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim() || "";
  const privateKey = (process.env.FIREBASE_PRIVATE_KEY ?? "").replace(
    /\\n/g,
    "\n",
  );

  if (!projectId || !clientEmail || !privateKey) {
    throw new Error(
      "Missing FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, or FIREBASE_PRIVATE_KEY",
    );
  }

  return { projectId, clientEmail, privateKey };
}

export function isFcmConfigured(): boolean {
  try {
    getFirebaseServerConfig();
    return true;
  } catch {
    return false;
  }
}

async function getAccessToken(): Promise<{
  token: string;
  projectId: string;
}> {
  const { projectId, clientEmail, privateKey } = getFirebaseServerConfig();
  const now = Date.now();
  if (cachedAccessToken && cachedAccessToken.expiresAt > now + 60_000) {
    return { token: cachedAccessToken.token, projectId };
  }

  const iat = Math.floor(now / 1000);
  const header = base64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const payload = base64url(
    JSON.stringify({
      iss: clientEmail,
      sub: clientEmail,
      aud: GOOGLE_TOKEN_URL,
      scope: FCM_SCOPE,
      iat,
      exp: iat + 3600,
    }),
  );
  const signingInput = `${header}.${payload}`;
  const key = await importPrivateKey(privateKey);
  const sig = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    key,
    new TextEncoder().encode(signingInput),
  );
  const assertion = `${signingInput}.${base64url(new Uint8Array(sig))}`;

  const res = await fetch(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
    signal: AbortSignal.timeout(10_000),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Google OAuth2 failed (${res.status}): ${text}`);
  }

  const data = (await res.json()) as {
    access_token: string;
    expires_in: number;
  };
  cachedAccessToken = {
    token: data.access_token,
    expiresAt: now + data.expires_in * 1000,
  };

  return { token: data.access_token, projectId };
}

export interface FcmNotificationPayload {
  title: string;
  body: string;
}

export interface FcmSendResult {
  ok: boolean;
  messageId?: string;
  error?: string;
}

export async function manageFcmTopicSubscription(
  token: string,
  topic: string,
  action: "subscribe" | "unsubscribe",
): Promise<boolean> {
  try {
    const { token: accessToken } = await getAccessToken();
    const endpoint =
      action === "subscribe"
        ? "https://iid.googleapis.com/iid/v1:batchAdd"
        : "https://iid.googleapis.com/iid/v1:batchRemove";

    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        access_token_auth: "true",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        to: `/topics/${topic}`,
        registration_tokens: [token],
      }),
      signal: AbortSignal.timeout(10_000),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      logger.warn("fcm.topic_manage_failed", {
        topic,
        action,
        status: res.status,
        errText,
      });
      return false;
    }

    return true;
  } catch (err) {
    logger.error("fcm.topic_manage_error", {
      topic,
      action,
      message: err instanceof Error ? err.message : String(err),
    });
    return false;
  }
}

export async function sendFcmToTopic(
  topic: string,
  notification: FcmNotificationPayload,
  data?: Record<string, string>,
): Promise<FcmSendResult> {
  try {
    const { token: accessToken, projectId } = await getAccessToken();
    const url = `https://fcm.googleapis.com/v1/projects/${projectId}/messages:send`;

    const message: Record<string, unknown> = {
      topic,
      notification,
      android: {
        priority: "high",
        notification: {
          channel_id: "royal_kalyan_notifications",
          sound: "default",
        },
      },
    };

    if (data) {
      message.data = data;
      if (data.link && /^https?:\/\//i.test(data.link)) {
        message.webpush = { fcm_options: { link: data.link } };
      }
    }

    const res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message }),
      signal: AbortSignal.timeout(10_000),
    });

    const json = (await res.json().catch(() => ({}))) as {
      name?: string;
      error?: { message?: string };
    };

    if (!res.ok) {
      const errMsg = json.error?.message || `FCM HTTP ${res.status}`;
      logger.warn("fcm.send_failed", { topic, status: res.status, errMsg });
      return { ok: false, error: errMsg };
    }

    return { ok: true, messageId: json.name };
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : String(err);
    logger.error("fcm.send_error", { errMsg });
    return { ok: false, error: errMsg };
  }
}

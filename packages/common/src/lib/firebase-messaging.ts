import type { FirebaseApp } from "firebase/app";
import type { Messaging } from "firebase/messaging";

export interface FirebasePublicConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  vapidKey: string;
}

export interface InAppNotificationPayload {
  id: string;
  title: string;
  body: string;
  link?: string;
}

let cachedApp: FirebaseApp | null = null;
let cachedMessaging: Messaging | null = null;

export function getMissingFirebaseWebKeys(
  config: FirebasePublicConfig,
): string[] {
  const missing: string[] = [];
  if (!config.apiKey) missing.push("NEXT_PUBLIC_FIREBASE_API_KEY");
  if (!config.projectId) missing.push("NEXT_PUBLIC_FIREBASE_PROJECT_ID");
  if (!config.messagingSenderId)
    missing.push("NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID");
  if (!config.appId) missing.push("NEXT_PUBLIC_FIREBASE_APP_ID");
  if (!config.vapidKey) missing.push("NEXT_PUBLIC_FIREBASE_VAPID_KEY");
  return missing;
}

export function hasFirebaseWebConfig(config: FirebasePublicConfig): boolean {
  return getMissingFirebaseWebKeys(config).length === 0;
}

async function getMessagingInstance(
  config: FirebasePublicConfig,
): Promise<Messaging | null> {
  if (typeof window === "undefined") return null;
  if (!hasFirebaseWebConfig(config)) {
    console.warn(
      "[FCM] Missing web config keys:",
      getMissingFirebaseWebKeys(config).join(", "),
    );
    return null;
  }
  const [{ getApps, initializeApp }, { getMessaging, isSupported }] =
    await Promise.all([import("firebase/app"), import("firebase/messaging")]);

  const supported = await isSupported().catch(() => false);
  if (!supported) {
    console.warn("[FCM] Firebase Messaging is not supported in this browser.");
    return null;
  }

  if (!cachedApp) {
    cachedApp =
      getApps()[0] ??
      initializeApp({
        apiKey: config.apiKey,
        authDomain: config.authDomain,
        projectId: config.projectId,
        storageBucket: config.storageBucket,
        messagingSenderId: config.messagingSenderId,
        appId: config.appId,
      });
  }

  if (!cachedMessaging) {
    cachedMessaging = getMessaging(cachedApp);
  }
  return cachedMessaging;
}

export function buildSwUrl(config: FirebasePublicConfig): string {
  const params = new URLSearchParams({
    apiKey: config.apiKey,
    authDomain: config.authDomain,
    projectId: config.projectId,
    storageBucket: config.storageBucket,
    messagingSenderId: config.messagingSenderId,
    appId: config.appId,
  });
  return `/firebase-messaging-sw.js?${params.toString()}`;
}

async function waitForActiveServiceWorker(
  registration: ServiceWorkerRegistration,
): Promise<ServiceWorkerRegistration> {
  if (registration.active) return registration;
  const worker = registration.installing ?? registration.waiting;
  if (!worker) {
    return navigator.serviceWorker.ready;
  }
  await new Promise<void>((resolve) => {
    const onStateChange = () => {
      if (worker.state === "activated" || worker.state === "redundant") {
        worker.removeEventListener("statechange", onStateChange);
        resolve();
      }
    };
    worker.addEventListener("statechange", onStateChange);
  });
  return navigator.serviceWorker.ready;
}

const CACHED_TOKEN_KEY = "rk-fcm-web-token";

export async function syncWebFcmPreferences(
  apiUrl: string,
  prefs: { betWin: boolean; marketResult: boolean },
  authToken?: string | null,
): Promise<void> {
  if (typeof window === "undefined") return;
  let token: string | null;
  try {
    token = window.localStorage.getItem(CACHED_TOKEN_KEY);
  } catch {
    return;
  }
  if (!token) return;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  await fetch(`${apiUrl}/api/v1/notifications/subscribe`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      token,
      marketResult: prefs.marketResult,
      betWin: prefs.betWin,
    }),
  }).catch(() => {});
}

export async function registerWebFcmToken(
  config: FirebasePublicConfig,
  options: {
    apiUrl: string;
    app: "main" | "mobile" | "landing";
    authToken?: string | null;
  },
): Promise<string | null> {
  if (typeof window === "undefined") return null;
  if (!("Notification" in window) || window.Notification.permission !== "granted") {
    return null;
  }
  if (!("serviceWorker" in navigator)) {
    console.warn("[FCM] Service workers are not supported in this browser.");
    return null;
  }
  const messaging = await getMessagingInstance(config);
  if (!messaging) return null;

  try {
    const { getToken } = await import("firebase/messaging");
    const initialReg = await navigator.serviceWorker.register(
      buildSwUrl(config),
    );
    const activeReg = await waitForActiveServiceWorker(initialReg);

    let token: string | null = null;
    try {
      token = await getToken(messaging, {
        vapidKey: config.vapidKey,
        serviceWorkerRegistration: activeReg,
      });
    } catch (firstErr) {
      // Recover once from a stale push subscription (e.g. rotated VAPID key)
      if (firstErr instanceof DOMException && firstErr.name === "AbortError") {
        const existingSub = await activeReg.pushManager
          .getSubscription()
          .catch(() => null);
        if (existingSub) {
          await existingSub.unsubscribe().catch(() => {});
          token = await getToken(messaging, {
            vapidKey: config.vapidKey,
            serviceWorkerRegistration: activeReg,
          });
        } else {
          throw firstErr;
        }
      } else {
        throw firstErr;
      }
    }
    if (!token) {
      console.warn("[FCM] getToken() returned an empty token.");
      return null;
    }

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (options.authToken) {
      headers.Authorization = `Bearer ${options.authToken}`;
    }

    try {
      window.localStorage.setItem(CACHED_TOKEN_KEY, token);
    } catch {
      // Ignore storage errors
    }

    const res = await fetch(`${options.apiUrl}/api/v1/notifications/subscribe`, {
      method: "POST",
      headers,
      body: JSON.stringify({ token }),
    });
    if (!res.ok) {
      console.error("[FCM] Failed to subscribe token to topics:", res.status);
      return null;
    }

    return token;
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      console.warn(
        "[FCM] Push service registration was aborted by the browser (check VAPID key match, Google push services in Brave/adblockers, or non-incognito window).",
        err.message,
      );
      return null;
    }
    console.error("[FCM] Token registration failed:", err);
    return null;
  }
}

export async function subscribeForegroundNotifications(
  config: FirebasePublicConfig,
  onReceive: (payload: InAppNotificationPayload) => void,
): Promise<(() => void) | null> {
  const messaging = await getMessagingInstance(config);
  if (!messaging) return null;

  const { onMessage } = await import("firebase/messaging");
  return onMessage(messaging, (payload) => {
    const title =
      payload.notification?.title || payload.data?.title || "Notification";
    const body = payload.notification?.body || payload.data?.body || "";
    const link = payload.data?.link || payload.fcmOptions?.link;

    onReceive({
      id: payload.messageId || String(Date.now()),
      title,
      body,
      link,
    });
  });
}

export interface NativeAndroidBridgeTransport {
  postMessage?: (message: string) => void;
  setProfileId?: (id: string) => void;
  clearProfileId?: () => void;
  from_play_store?: boolean | string | (() => boolean);
  fromPlayStore?: boolean | string | (() => boolean);
}

export interface NativeNotificationBridge {
  requestPermission?: () => void;
}

export interface AndroidWebViewWindow extends Window {
  AndroidBridge?: NativeAndroidBridgeTransport;
  androidbridge?: NativeAndroidBridgeTransport;
  AndroidNotification?: NativeNotificationBridge;
  ReactNativeWebView?: {
    postMessage?: (message: string) => void;
  };
}

export function getAndroidBridge(): NativeAndroidBridgeTransport | null {
  if (typeof window === "undefined") return null;
  const win = window as AndroidWebViewWindow;
  return win.AndroidBridge ?? win.androidbridge ?? null;
}

export function isAndroidWebView(): boolean {
  if (typeof window === "undefined") return false;
  const win = window as AndroidWebViewWindow;
  return Boolean(
    win.AndroidBridge ||
      win.androidbridge ||
      win.AndroidNotification ||
      win.ReactNativeWebView,
  );
}

export function syncAndroidBridgeUser(userId: string): void {
  const bridge = getAndroidBridge();
  if (!bridge || !userId) return;
  try {
    bridge.setProfileId?.(userId);
    bridge.postMessage?.(
      JSON.stringify({ type: "SET_PROFILE_ID", profileId: userId }),
    );
  } catch {
    // Ignore bridge errors on older WebView builds
  }
}

export function clearAndroidBridgeUser(): void {
  const bridge = getAndroidBridge();
  if (!bridge) return;
  try {
    bridge.clearProfileId?.();
    bridge.postMessage?.(JSON.stringify({ type: "CLEAR_PROFILE_ID" }));
  } catch {
    // Ignore bridge errors
  }
}

export function syncAndroidBridgeNotificationPrefs(prefs: {
  betWin: boolean;
  marketResult: boolean;
  userId?: string | null;
}): void {
  const bridge = getAndroidBridge();
  if (!bridge) return;
  try {
    bridge.postMessage?.(
      JSON.stringify({
        type: "NOTIFICATION_PREFS",
        userId: prefs.userId ?? null,
        betWin: prefs.betWin,
        marketResult: prefs.marketResult,
      }),
    );
  } catch {
    // Ignore bridge errors
  }
}

export function requestNativeNotificationPermission(): boolean {
  if (typeof window === "undefined") return false;
  const win = window as AndroidWebViewWindow;

  try {
    if (typeof win.AndroidNotification?.requestPermission === "function") {
      win.AndroidNotification.requestPermission();
      return true;
    }

    if (typeof win.ReactNativeWebView?.postMessage === "function") {
      win.ReactNativeWebView.postMessage(
        JSON.stringify({ type: "REQUEST_NOTIFICATION_PERMISSION" }),
      );
      return true;
    }

    const bridge = getAndroidBridge();
    if (typeof bridge?.postMessage === "function") {
      bridge.postMessage(
        JSON.stringify({ type: "REQUEST_NOTIFICATION_PERMISSION" }),
      );
      return true;
    }
  } catch {
    // Ignore bridge errors
  }

  return false;
}


/* eslint-disable no-undef */
importScripts(
  "https://www.gstatic.com/firebasejs/13.5.1/firebase-app-compat.js",
);
importScripts(
  "https://www.gstatic.com/firebasejs/13.5.1/firebase-messaging-compat.js",
);

const params = new URL(self.location.href).searchParams;
const firebaseConfig = {
  apiKey: params.get("apiKey") || "",
  authDomain: params.get("authDomain") || "",
  projectId: params.get("projectId") || "",
  storageBucket: params.get("storageBucket") || "",
  messagingSenderId: params.get("messagingSenderId") || "",
  appId: params.get("appId") || "",
};

if (firebaseConfig.apiKey && firebaseConfig.projectId) {
  firebase.initializeApp(firebaseConfig);
  const messaging = firebase.messaging();

  messaging.onBackgroundMessage((payload) => {
    const title = payload.notification?.title || payload.data?.title || "Update";
    const body = payload.notification?.body || payload.data?.body || "";
    const link = payload.data?.link || payload.fcmOptions?.link || "/";

    self.registration.showNotification(title, {
      body,
      data: { link },
    });
  });
}

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl =
    (event.notification.data && event.notification.data.link) || "/";

  event.waitUntil(
    clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((windowClients) => {
        for (const client of windowClients) {
          if ("focus" in client) {
            client.focus();
            if ("navigate" in client && targetUrl) {
              return client.navigate(targetUrl);
            }
            return client;
          }
        }
        return clients.openWindow(targetUrl);
      }),
  );
});


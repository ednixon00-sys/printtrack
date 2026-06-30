/* PrintTrack Service Worker — handles web push notifications */

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(clients.claim()));

self.addEventListener("push", (event) => {
  if (!event.data) return;

  let payload;
  try {
    payload = event.data.json();
  } catch {
    payload = { title: "PrintTrack", body: event.data.text() };
  }

  const { title = "PrintTrack", body = "", icon = "/favicon.svg", tag, data = {} } = payload;

  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon,
      badge: icon,
      tag: tag ?? "printtrack",
      data,
      vibrate: [200, 100, 200],
      requireInteraction: false,
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const jobId = event.notification.data?.jobId;
  const target = jobId ? `/jobs/${jobId}` : "/dashboard";

  event.waitUntil(
    clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((list) => {
        for (const c of list) {
          if ("focus" in c) {
            c.focus();
            c.navigate(target);
            return;
          }
        }
        if (clients.openWindow) return clients.openWindow(target);
      }),
  );
});

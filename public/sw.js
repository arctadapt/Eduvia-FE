/* global clients */
const CACHE = "eduvia-public-v1";
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) =>
        cache.addAll(["/offline.html", "/eduvia-mark.svg", "/icon-192.png"]),
      ),
  );
  self.skipWaiting();
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("eduvia-public-") && k !== CACHE)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => clients.claim()),
  );
});
self.addEventListener("fetch", (event) => {
  if (event.request.mode === "navigate")
    event.respondWith(
      fetch(event.request).catch(() => caches.match("/offline.html")),
    );
});
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then(async (windows) => {
        for (const win of windows) {
          if (new URL(win.url).origin === self.location.origin) {
            await win.navigate("/dashboard");
            return win.focus();
          }
        }
        return clients.openWindow("/dashboard");
      }),
  );
});

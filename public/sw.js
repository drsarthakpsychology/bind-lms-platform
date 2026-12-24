/* Shows VIBHA's notices in the phone's browser. It keeps no pages and touches no other request. */
self.addEventListener("push", (event) => {
  let n = {};
  try {
    n = event.data ? event.data.json() : {};
  } catch {
    /* Shown with the plain words below. */
  }
  event.waitUntil(
    self.registration.showNotification(n.title || "VIBHA", {
      body: n.body || "You have a new notice.",
      icon: "/brand/vibha-192.png",
      data: { url: n.url || "/notifications" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const to = new URL(event.notification.data?.url || "/notifications", self.location.origin);
  if (to.origin !== self.location.origin) return;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(async (open) => {
      const page = open[0];
      if (!page) return self.clients.openWindow(to.href);
      await page.focus();
      // A page this file does not control cannot be moved: open a new one.
      return page.navigate(to.href).catch(() => self.clients.openWindow(to.href));
    }),
  );
});

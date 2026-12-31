// Shows alerts from Lawyer Diary. It stores nothing and does not touch how pages load.
const pageOf = (link) => new URL(typeof link === "string" && /^\/(?![/\\])/.test(link) ? link : "/dashboard", self.location.origin).href;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let notice = {};
  try {
    notice = event.data ? event.data.json() : {};
  } catch {
    // A browser that shows nothing loses its permission, so the plain text below is used.
  }
  const lang = notice.lang === "ur" ? "ur" : "en";
  event.waitUntil(
    self.registration.showNotification(notice.title || "Lawyer Diary", {
      body: notice.body || "Open Lawyer Diary to see it.",
      icon: "/icons/icon-192.png",
      lang,
      dir: lang === "ur" ? "rtl" : "ltr",
      data: { link: notice.link },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const page = pageOf(event.notification.data && event.notification.data.link);
  event.waitUntil(
    (async () => {
      // An open tab may hold a half-written form, so it is never moved to another page.
      const open = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      const same = open.find((tab) => tab.url === page);
      return same ? same.focus() : self.clients.openWindow(page);
    })(),
  );
});

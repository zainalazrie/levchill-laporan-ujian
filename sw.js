/* Levchill service worker (v9.20): shows phone notifications from the Levchill Dashboard. It does not cache pages. */
self.addEventListener("install", e => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(String(d.title || "Levchill").slice(0, 80), {
    body: String(d.body || "Open Levchill for an update.").slice(0, 200),
    icon: "icon-192.png", badge: "icon-192.png", tag: d.tag ? String(d.tag).slice(0, 60) : undefined,
    data: { url: String(d.url || "dashboard.html") }
  }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const scope = self.registration.scope;
  let url = scope + "dashboard.html";
  try { const u = new URL((e.notification.data && e.notification.data.url) || "dashboard.html", scope); if (u.href.indexOf(scope) === 0) url = u.href; } catch (x) {}
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(ws => {
    for (const w of ws) if (w.url.indexOf(scope) === 0 && "focus" in w) { if ("navigate" in w) w.navigate(url).catch(() => {}); return w.focus(); }
    return self.clients.openWindow(url);
  }));
});

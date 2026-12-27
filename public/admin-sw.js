// Shows a phone notification for each customer message, and opens that chat when tapped.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json().data || {}; } catch {}
  e.waitUntil(self.registration.showNotification(d.title || 'New message', { body: d.body || '', icon: 'icon-192.png', badge: 'icon-192.png', tag: d.chat || 'chat', renotify: true, vibrate: [200, 100, 200], data: d.chat || '' }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const url = new URL('admin.html#chat-' + e.notification.data, self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async cs => { const c = cs.find(c => c.url.includes('admin')); if (c) { await c.focus(); return c.navigate(url); } return self.clients.openWindow(url); }));
});

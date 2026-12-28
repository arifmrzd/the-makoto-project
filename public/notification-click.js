// Loaded by the generated service worker (see workbox.importScripts in vite.config.ts).
self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  event.waitUntil(
    // Without includeUncontrolled, because that also returns tabs of other sites on the same host.
    self.clients
      .matchAll({ type: 'window' })
      .then(([open]) => (open ? open.focus() : self.clients.openWindow('./'))),
  )
})

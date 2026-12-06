// Service worker mínimo: permite instalar BodegaLat como app.
// No guarda páginas en caché (los datos los maneja Firestore con su propia caché local).
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});

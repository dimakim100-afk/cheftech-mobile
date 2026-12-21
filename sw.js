// Хранит само приложение (HTML, JS, значки), чтобы оно открывалось без интернета.
// Запросы к Syrve (другой адрес) не трогает: они всегда идут в сеть.
const CACHE = 'cheftech-shell-v1'

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['./', './index.html', './manifest.webmanifest',
    './apple-touch-icon.png', './icon-192.png', './icon-512.png'])).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()))
})

self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return
  // Сначала сеть (обновления приходят сами), без сети — сохранённая копия
  e.respondWith(fetch(req).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)) }
    return res
  }).catch(() => caches.match(req).then((r) => r || caches.match('./index.html'))))
})

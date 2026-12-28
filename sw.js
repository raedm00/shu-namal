// Keeps the app usable without the internet. Photos and fonts come from the phone once saved; everything else is asked for first.
const NAME = 'shunamal-59a2cf8b34';
const CORE = ["./","admin.js","app.css","app.js","countries.js","en.js","extra.js","food.js","gifts.js","intro.css","intro.js","legal.js","light.css","manifest.webmanifest","more.js","native.css","photos.js","pics.js","places.js","play.js","prayer.js","pwa.js","qr.js","quiz.js","ramadan.js","steps.js","weather.js","content.json","icon-180.png","photos/cover.jpg","photos/cover_d.jpg","kite.webp","fonts/almarai-arabic-400-normal.woff2","fonts/almarai-arabic-700-normal.woff2","fonts/almarai-latin-400-normal.woff2","fonts/almarai-latin-700-normal.woff2","fonts/baloo-bhaijaan-2-arabic-600-normal.woff2","fonts/baloo-bhaijaan-2-arabic-800-normal.woff2","fonts/baloo-bhaijaan-2-latin-600-normal.woff2","fonts/baloo-bhaijaan-2-latin-800-normal.woff2"];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('shunamal-') && k != NAME && k != 'shunamal-photos').map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method != 'GET' || u.origin != location.origin) return;
  if (/\/(photos|fonts|chars)\//.test(u.pathname)) {
    e.respondWith(caches.match(e.request).then(m => m || fetch(e.request).then(a => { if (a.ok) { const b = a.clone(); caches.open('shunamal-photos').then(c => c.put(e.request, b)); } return a; })));
    return;
  }
  e.respondWith(fetch(u.href, { cache: 'no-cache' }).then(a => { if (a.ok) { const b = a.clone(); caches.open(NAME).then(c => c.put(e.request, b)); } return a; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(m => m || (e.request.mode == 'navigate' ? caches.match('./') : Response.error()))));
});

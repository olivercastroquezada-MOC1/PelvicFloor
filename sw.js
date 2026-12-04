/* Service worker: modo sin conexión. Sube VERSION en cada publicación. */
const PREFIX = 'pelvicfloor-';
const VERSION = PREFIX + '2.0.2';
const CORE = [
  './', 'index.html', 'styles.css', 'app.js', 'manifest.webmanifest',
  'vendor/react.production.min.js', 'vendor/react-dom.production.min.js', 'vendor/htm.umd.js',
  'fonts/plus-jakarta-sans.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png'
];

const cleanRes = r => r && r.redirected
  ? new Response(r.body, { status: r.status, statusText: r.statusText, headers: r.headers })
  : r;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => Promise.all(CORE.map(u =>
    fetch(new Request(u, { cache: 'reload' })).then(res => {
      if (!res || !res.ok) throw new Error('Error al cachear ' + u);
      return c.put(u, cleanRes(res));
    })
  ))));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', e => { if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting(); });

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  const scopePath = new URL(self.registration.scope).pathname;
  if (!url.pathname.startsWith(scopePath)) return;
  /* Navegación: red primero con respaldo en caché y respuesta limpia para Safari WebKit */
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(cleanRes).catch(() => caches.match('./').then(r => r || caches.match('index.html')).then(cleanRes))
    );
    return;
  }
  /* Recursos: caché primero (la versión nueva llega al cambiar VERSION) */
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(r => r || fetch(req).then(res => {
      if (res && res.ok) { const clean = cleanRes(res); const cp = clean.clone(); caches.open(VERSION).then(c => c.put(req, cp)); return clean; }
      return res;
    }))
  );
});

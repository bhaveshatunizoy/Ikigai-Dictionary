// Offline support: keeps the app and all word files on the phone.
// When you change index.html, raise SHELL's number so phones pick up the new version.
const SHELL = 'dict-shell-3';
const DATA = 'dict-data-w1';   // must match "v" in meta.json
const SHELL_FILES = ['./', 'index.html', 'manifest.webmanifest', 'words.txt', 'meta.json',
  'icon-192.png', 'icon-512.png', 'icon-maskable.png', 'apple-touch-icon.png', 'ikigai-mark.png',
  'outfit-600.woff2', 'outfit-700.woff2', 'archivo-400.woff2', 'archivo-600.woff2'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(SHELL_FILES.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== SHELL && k !== DATA).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const url = new URL(r.url);
  if (url.origin !== location.origin) return;
  if (r.mode === 'navigate') {
    e.respondWith(caches.match('index.html').then(m => m || fetch(r)).catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(m => m || fetch(r).then(res => {
    if (res.ok && !url.search && /\/w\d+-\d+\.json$/.test(url.pathname)) {
      const copy = res.clone();
      caches.open(DATA).then(c => c.put(r, copy));
    }
    return res;
  })));
});

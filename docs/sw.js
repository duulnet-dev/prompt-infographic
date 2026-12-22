/* 인터넷이 없어도 열리게 한다. 앱 파일을 고치면 VERSION을 올린다. */
const VERSION = 'pi-1.4.0', FONTS = 'pi-fonts-1';
const SHELL = ['./', 'manifest.webmanifest', 'css/app.css', 'fonts/ui.css', 'fonts/art.css', 'icons/icon.svg', 'icons/icon-192.png', ...['theme', 'app', 'uses', 'looks', 'detail', 'looks-more', 'grounds', 'en', 'en-names', 'sketch', 'prompt', 'store', 'merge', 'sync'].map((x) => `js/${x}.js`)];
self.addEventListener('install', (e) => e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('pi-') && x !== VERSION && x !== FONTS).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.endsWith('.woff2')) { e.respondWith(caches.open(FONTS).then(async (c) => (await c.match(e.request)) || fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; }))); return; }
  // 한 판의 파일끼리만 함께 쓰이게 저장본을 먼저 준다. 새 판은 sw.js가 바뀔 때 통째로 받는다
  e.respondWith(caches.open(VERSION).then((c) => c.match(e.request, { ignoreSearch: true })).then((r) => r || fetch(e.request).catch(() => (e.request.mode === 'navigate' ? caches.match('./') : Response.error()))));
});

/* Service Worker：離線使用
 * - 自己的頁面、樣式、程式、教材：先連網取最新版，連不上才用快取。
 *   所以改完教材推上 GitHub 就會更新，不必改版本號。
 * - 3D 函式庫與圖示：很少變動，先用快取。更換這些檔案時，把 VERSION 加一。
 */
const VERSION = 'v1';
const PREFIX = 'built-for-freedom-'; // 同一個 github.io 網域下可能有別的專案，只清自己的快取
const CACHE = PREFIX + VERSION;
const TIMEOUT = 5000;

const SHELL = [
  './', './index.html', './manifest.webmanifest',
  './css/style.css',
  './js/app.js', './js/scene.js', './js/data.js', './js/pwa.js',
  './vendor/three/three.bundle.min.js',
  './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const { request } = e;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  e.respondWith(/\/(vendor|icons)\//.test(new URL(request.url).pathname) ? cacheFirst(request) : networkFirst(e));
});

async function cacheFirst(request) {
  const cache = await caches.open(CACHE), hit = await cache.match(request, { ignoreSearch: true });
  if (hit) return hit;
  const res = await fetch(request);
  if (res.ok) await cache.put(request, res.clone());
  return res;
}

async function networkFirst(e) {
  const { request } = e, page = request.mode === 'navigate', cache = await caches.open(CACHE);
  const cached = async () => await cache.match(request, { ignoreSearch: true }) || (page ? await cache.match('./index.html') : undefined);
  // no-cache：向伺服器確認有沒有新版，沒變就不重新下載
  const network = fetch(page ? request.url : request, { cache: 'no-cache' }).then(async res => {
    if (!res.ok) return res;
    if (!new URL(request.url).search) await cache.put(request, res.clone());
    // GitHub Pages 會標示可快取 10 分鐘，瀏覽器可能因此跳過這裡而沿用舊教材，所以改成每次都要確認
    const headers = new Headers(res.headers); headers.set('Cache-Control', 'no-cache');
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
  });
  e.waitUntil(network.catch(() => { }));
  try {
    return await Promise.race([network, new Promise((_, no) => setTimeout(no, TIMEOUT, new Error('timeout')))]);
  } catch {
    return await cached() || network;
  }
}

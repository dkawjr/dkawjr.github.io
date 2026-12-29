// Only public archive files belong here. Contributions go to a separate origin.
const home = self.registration.scope;
const cacheName = 'our-roots-public-v1';
const path = name => new URL(name, home).href;
const core = ['Joel-Simmons.html', 'install.js', 'app.js', 'manifest.webmanifest', 'river.webp',
              'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'maskable-512.png'];
async function getFresh(url) {
  const res = await fetch(url, {cache: 'no-store', redirect: 'error'});
  if (!res.ok) throw new Error('Archive unavailable');
  return res;
}
// Keep the last working document until its matching tree is available.
async function savePage(res) {
  const html = await res.text();
  const file = html.match(/src="(archive\.js\?v=\d+)"/)?.[1];
  if (!file) throw new Error('Missing archive version');
  const cache = await caches.open(cacheName);
  if (!(await cache.match(path(file)))) {
    const script = await getFresh(path(file));
    if (!/javascript/i.test(script.headers.get('content-type'))) throw new Error('Missing archive');
    await cache.put(path(file), script);
  }
  await cache.put(home, new Response(html, {headers:{'Content-Type':'text/html; charset=utf-8'}}));
}
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(cacheName);
  await cache.addAll(core.map(name => new Request(path(name), {cache:'reload'})));
  await savePage(await getFresh(home));
  await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(home) || req.headers.has('range')) return;
  const url = new URL(req.url);
  const file = url.pathname.slice(new URL(home).pathname.length);
  const page = req.mode === 'navigate' && (file === '' || file === 'index.html');
  const tree = file === 'archive.js' && /^\?v=\d+$/.test(url.search);
  if (!page && !tree && (url.search || !(core.includes(file) || /^[\w-]+\.(jpg|png|webp)$/.test(file)))) return;
  const key = page ? home : req.url;
  const fresh = getFresh(req);
  event.waitUntil(fresh.then(res => page ? savePage(res.clone()) :
    caches.open(cacheName).then(cache => cache.put(key,res.clone()))).catch(() => {}));
  event.respondWith(fresh.catch(async () => {
    const saved = await (await caches.open(cacheName)).match(key);
    if (saved) return saved;
    if (req.destination === 'image') {
      return new Response('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 190"><rect width="100%" height="100%" fill="#faf6ea"/><text x="160" y="100" text-anchor="middle" fill="#123e39" font-family="sans-serif">Go online to see this image</text></svg>', {headers:{'Content-Type':'image/svg+xml'}});
    }
    return Response.error();
  }));
});

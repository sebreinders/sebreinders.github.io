// Réserve hors ligne. La page est toujours demandée au réseau d'abord, pour ne jamais rester bloqué sur une vieille version.
const BOX = 'voies-stellaires', FONTS = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//;
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(BOX), r = await fetch('./', { cache: 'no-cache' }), t = await r.clone().text(); await c.put('./', r);
  await c.addAll([...t.matchAll(/(?:src|href)="([\w./]+\?v=\d+)"/g)].map(m => m[1])); await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
async function keep(req, res) {
  const c = await caches.open(BOX), u = new URL(req.url); await c.put(req, res);
  if (u.searchParams.has('v')) for (const k of await c.keys()) { const o = new URL(k.url); if (o.pathname === u.pathname && o.search !== u.search) await c.delete(k); }
}
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url), font = FONTS.test(q.url); if (q.method !== 'GET' || (u.origin !== location.origin && !font) || u.searchParams.has('t')) return;
  e.respondWith((async () => {
    const c = await caches.open(BOX);
    if (q.mode === 'navigate') try { const r = await fetch(q.url, { cache: 'no-cache' }); if (r.ok) e.waitUntil(c.put('./', r.clone())); return r; } catch { return await c.match('./') || Response.error(); }
    if (font || u.searchParams.has('v')) { const m = await c.match(q); if (m) return m; }
    try { const r = await fetch(q); if (r.ok || r.type === 'opaque') e.waitUntil(keep(q, r.clone())); return r; } catch { return await c.match(q) || Response.error(); }
  })());
});

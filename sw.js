self.__PRECACHE__ = ["/assets/main-DA_mkE4M.js","/assets/rolldown-runtime-B7jIjNVB.js","/assets/modulepreload-polyfill-iJ-6Fn-a.js","/assets/core--I8tWZmT.js","/assets/core--0aT5S2N.css","/assets/briefs-D4HCej21.js","/assets/icons-Cua17pV4.js","/assets/workspace-common-nL-IgZHm.js","/assets/sync-time-CusEnK0w.js","/assets/doc-BlPsCIgF.js","/assets/store-4ySOd1Vb.js","/assets/thumbnails-Ci1xSKE9.js","/assets/test-plan-muxXGrR8.js","/assets/decisions-DwsbWm_Z.js","/assets/claim-limits-raHubnM0.js","/assets/labs-model-pKDM9z9O.js","/assets/AdLabel-BgoBcPQi.js","/assets/results-tabs-RnBpb_XD.js","/assets/brand-setup-CFveu0Gr.js","/assets/library-tags-Dw9PAbpQ.js","/assets/first-run-BIH8xFn7.js","/assets/AdLabel-CJIHZ_dU.css","/assets/briefs-DVyWCH3i.css"];
// Folio's service worker (speed). scripts/build-pages.mjs copies this to the site root as sw.js and fills in PRECACHE.
// It does one thing: keeps the site's code and style files (/assets/…) on the device, so opening Home or Briefs again doesn't
// download them again. Those file names change whenever their content changes, so a kept copy is never out of date.
// Pages (HTML), sign-in and all data (Supabase) always come from the network: they never pass through here.
// To switch it off, publish a sw.js that only calls self.registration.unregister().
const PRECACHE = self.__PRECACHE__ || [];
const CACHE = 'folio-assets-v1';
const ASSETS = new URL('assets/', self.registration.scope).pathname;

self.addEventListener('install', (event) => {
  self.skipWaiting();
  // Home's and Briefs' opening files; if one fails to download it simply isn't kept.
  event.waitUntil(caches.open(CACHE).then((cache) => Promise.all(PRECACHE.map((url) => cache.add(url).catch(() => undefined)))).catch(() => undefined));
});

self.addEventListener('activate', (event) => {
  // A new version of the site is out: drop files the new Home and Briefs no longer open with (other screens re-fill on use).
  event.waitUntil((async () => {
    try {
      const keep = new Set(PRECACHE.map((url) => new URL(url, self.registration.scope).href));
      for (const name of await caches.keys()) if (name !== CACHE) await caches.delete(name);
      const cache = await caches.open(CACHE);
      for (const request of await cache.keys()) if (!keep.has(request.url)) await cache.delete(request);
    } catch { /* storage unavailable: nothing to tidy */ }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request, url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || !url.pathname.startsWith(ASSETS)) return;
  event.respondWith((async () => {
    try {
      const cache = await caches.open(CACHE);
      const kept = await cache.match(request, { ignoreVary: true });
      if (kept) return kept;
      const response = await fetch(request);
      if (response.ok && response.type === 'basic') event.waitUntil(cache.put(request, response.clone()).catch(() => undefined));
      return response;
    } catch {
      return fetch(request);
    }
  })());
});

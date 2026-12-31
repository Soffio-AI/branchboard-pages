self.__PRECACHE__ = ["/assets/main-C2Yukm2d.js","/assets/rolldown-runtime-B7jIjNVB.js","/assets/modulepreload-polyfill-iJ-6Fn-a.js","/assets/core-6Yk_ccC7.js","/assets/core-FEeHuce1.css","/assets/briefs-B8NaQkE-.js","/assets/icons-lmxcDMNc.js","/assets/workspace-common-Bzj856mI.js","/assets/sitesBackend-5GCvgpvv.js","/assets/backend-Bd8Y2EYl.js","/assets/doc-Bd5WmpGC.js","/assets/FeedbackHost-u8mKpN2B.js","/assets/boardsView-BdUUIV7M.js","/assets/money-mH-kdqiQ.js","/assets/outcomes-DVgoWl8j.js","/assets/ResultChip-BKMfE4KB.js","/assets/thumbnails-BiYjMQpl.js","/assets/claim-limits-BJVegs2q.js","/assets/part-labels-RtlAGeT1.js","/assets/labs-model-DIj1xHA3.js","/assets/fade-model-BhGMw22F.js","/assets/library-tags-Dw9PAbpQ.js","/assets/first-run-D8XggaBB.js","/assets/briefs-C0KE4znD.css"];
// Soffio's service worker (speed). scripts/build-pages.mjs copies this to the site root as sw.js and fills in PRECACHE.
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

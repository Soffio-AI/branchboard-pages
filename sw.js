self.__PRECACHE__ = ["/assets/main-CUvkOxn1.js","/assets/rolldown-runtime-B7jIjNVB.js","/assets/modulepreload-polyfill-iJ-6Fn-a.js","/assets/core-BYe6xeAA.js","/assets/core-Bo2auxrw.css","/assets/briefs-CVt84AaN.js","/assets/icons-Ci7Z58Av.js","/assets/workspace-common-BR6O7HnY.js","/assets/sitesBackend-CeI83Jd7.js","/assets/backend-zUE84m4P.js","/assets/doc-Bd5WmpGC.js","/assets/FeedbackHost-DSSY6TUk.js","/assets/boardsView-deBg33SV.js","/assets/money-mH-kdqiQ.js","/assets/outcomes-DpRSxdXr.js","/assets/ResultChip-CVjuZMVW.js","/assets/thumbnails-AHvDzUKG.js","/assets/claim-limits-BoIXREh2.js","/assets/part-labels-RtlAGeT1.js","/assets/labs-model-2jHb7bD0.js","/assets/fade-model-_UtnuZPT.js","/assets/library-tags-Dw9PAbpQ.js","/assets/first-run-DOFX6xgR.js","/assets/briefs-xfM_4lGn.css"];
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

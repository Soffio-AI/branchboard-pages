self.__PRECACHE__ = ["/assets/main-Dwc0Q9W_.js","/assets/rolldown-runtime-B7jIjNVB.js","/assets/modulepreload-polyfill-iJ-6Fn-a.js","/assets/core-axZVdtvh.js","/assets/core-BJ7j3lI8.css","/assets/briefs-BShqL09m.js","/assets/icons-BdpdfTKH.js","/assets/workspace-common-Bck8_Ci-.js","/assets/sitesBackend-fEKvxmmw.js","/assets/backend-iccaSLWp.js","/assets/doc-Bd5WmpGC.js","/assets/FeedbackHost-Csfu467q.js","/assets/boardsView-DbEcnvz0.js","/assets/money-mH-kdqiQ.js","/assets/outcomes-BlmUEHyE.js","/assets/ResultChip-CJLRUmEt.js","/assets/thumbnails-BS3s_QF6.js","/assets/claim-limits-DCJJpYBJ.js","/assets/part-labels-RtlAGeT1.js","/assets/labs-model-lCYFw8E4.js","/assets/fade-model-8mG-lUZR.js","/assets/library-tags-BWKgm3FS.js","/assets/first-run-oPvGzi8c.js","/assets/briefs-BqJnLJQo.css"];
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

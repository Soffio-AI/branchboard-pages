self.__PRECACHE__ = ["/assets/main-CYTY--x5.js","/assets/rolldown-runtime-B7jIjNVB.js","/assets/modulepreload-polyfill-iJ-6Fn-a.js","/assets/core-Be17P9_a.js","/assets/core-BRSkcc_X.css","/assets/briefs-D8NfyIef.js","/assets/icons-_5G9iyDo.js","/assets/workspace-common-hNvXfGmb.js","/assets/sitesBackend-DsZFAKTS.js","/assets/backend-D_tvDGwG.js","/assets/doc-Bd5WmpGC.js","/assets/FeedbackHost-CxRbiIKA.js","/assets/boardsView-CctXfWsZ.js","/assets/money-mH-kdqiQ.js","/assets/outcomes-DyHUTzjq.js","/assets/ResultChip-Dtya3XCb.js","/assets/thumbnails-CvX1Ue_x.js","/assets/claim-limits-CP9PbYz3.js","/assets/part-labels-RtlAGeT1.js","/assets/labs-model-Du2n7G4u.js","/assets/fade-model-lCN2avu0.js","/assets/library-tags-BWKgm3FS.js","/assets/first-run-BO07g0UJ.js","/assets/briefs-CP1seydp.css"];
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

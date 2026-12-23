self.__PRECACHE__ = ["/assets/main-BOsboY-5.js","/assets/rolldown-runtime-B7jIjNVB.js","/assets/modulepreload-polyfill-iJ-6Fn-a.js","/assets/core-BEMEf-Cm.js","/assets/core-ILK6jb3L.css","/assets/briefs-BPvVPF6Z.js","/assets/icons-PPdJKmg5.js","/assets/workspace-common-CBDFTYaS.js","/assets/sync-time-DstVP-U5.js","/assets/doc-BlPsCIgF.js","/assets/store-BFDxqtE3.js","/assets/thumbnails-kqcnS77-.js","/assets/test-plan-D6jAD1RO.js","/assets/decisions-BBJ335je.js","/assets/claim-limits-C478MDlm.js","/assets/labs-model-CyHYAtcS.js","/assets/labs-zpQC1msc.js","/assets/results-tabs-B49q_naq.js","/assets/AdLabel-D_Caxpog.js","/assets/brand-setup-DY6sM_LR.js","/assets/library-tags-BWKgm3FS.js","/assets/first-run-CU67VbgJ.js","/assets/AdLabel-CJIHZ_dU.css","/assets/briefs-HHeOnvef.css"];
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

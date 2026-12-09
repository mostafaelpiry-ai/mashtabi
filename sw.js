/* محاسبي — service worker: بيجيب الأحدث من الشبكة، ولو مفيش نت بيشتغل من الكاش */
const CACHE = "mashtabi-v11";
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./data-cma1.js",
  "./data-cma2.js",
  "./data-khab.js",
  "./data-gov.js",
  "./data-tax.js",
  "./data-corp.js",
  "./data-fin.js",
  "./data-cost.js",
  "./data-inv.js",
  "./data-econ.js",
  "./data-lead.js",
  "./data-egy.js",
  "./data.js",
  "./manifest.webmanifest",
  "./icon.svg"
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return c.addAll(ASSETS);
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

/* شبكة أولاً: أي تحديث بيوصل أول ما يفتح، والكاش للطوارئ وقت انقطاع النت */
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  var url = new URL(e.request.url);
  if (url.origin !== location.origin) return;

  e.respondWith(
    fetch(e.request, { cache: "no-store" }).then(function (res) {
      if (res && res.status === 200) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(e.request).then(function (hit) {
        return hit || caches.match("./index.html") || caches.match("./");
      });
    })
  );
});


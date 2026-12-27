/* Network first, so updates show at once; the cache is only used when offline. */
var CACHE = 'hn-invoice-1';
var CDN = ['https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js', 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js', 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js'];
var PAGES = [self.HN_BASE + 'invoice-generator', self.HN_BASE + 'my-invoices'];
function keep(cache, url) { return fetch(url).then(function (r) { if (r.ok) return cache.put(url, r); }).catch(function () {}); }
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    // Cache each page and the scripts and styles it names, so the version numbers never go stale here.
    return Promise.all(PAGES.map(function (page) {
      return fetch(page).then(function (r) {
        return r.clone().text().then(function (html) {
          var files = (html.match(/(?:src|href)="\/(?:free-tools|hn-)[^"]*\.(?:js|css|png)(?:\?[^"]*)?"/g) || []).map(function (m) { return m.slice(m.indexOf('"') + 1, -1); });
          return Promise.all([c.put(page, r)].concat(files.map(function (f) { return keep(c, f); })));
        });
      }).catch(function () {});
    }).concat(CDN.map(function (u) { return keep(c, u); })));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  var req = e.request, url = new URL(req.url);
  var ours = url.origin === self.location.origin || CDN.indexOf(req.url) >= 0 || /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (req.method !== 'GET' || !ours) return; // sign-in, saving and payments always go straight to the network
  var key = req.mode === 'navigate' ? url.pathname.replace(/\.html$/, '') : req;
  e.respondWith(fetch(req).then(function (res) {
    if (res.ok || res.type === 'opaque') { var copy = res.clone(); e.waitUntil(caches.open(CACHE).then(function (c) { return c.put(key, copy); })); }
    return res;
  }).catch(function () {
    return caches.match(key).then(function (hit) {
      if (hit) return hit;
      if (req.mode === 'navigate') return caches.match(self.HN_BASE + 'invoice-generator').then(function (p) { return p || Response.error(); });
      return Response.error();
    });
  }));
});

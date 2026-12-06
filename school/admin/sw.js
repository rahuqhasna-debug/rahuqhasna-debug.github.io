/* تطبيق الإدارة: بيحمّل من النت لو فيه، ولو مفيش نت بيفتح من المحفوظ (عشان تقدر تطلّع رقم سري من غير نت).
   اسم المحفوظ لازم يبدأ بـ shell- عشان التطبيق الأخضر ما يمسحوش. */
var C = 'shell-admin-v1';
var FILES = ['./', 'admin.js', 'admin.css', '../app.css', 'manifest.json', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(C).then(function (c) {
    return Promise.all(FILES.map(function (f) {
      var u = new URL(f, self.registration.scope).href;
      return fetch(u, { cache: 'no-store' }).then(function (r) { if (r.ok) return c.put(u, r); }).catch(function () {});
    }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  var req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(fetch(req).then(function (r) {
    if (r.ok) { var copy = r.clone(); caches.open(C).then(function (c) { c.put(url.origin + url.pathname, copy); }); }
    return r;
  }).catch(function () {
    return caches.open(C).then(function (c) {
      return c.match(url.origin + url.pathname).then(function (r) {
        return r || (req.mode === 'navigate' ? c.match(self.registration.scope) : undefined) || Response.error();
      });
    });
  }));
});

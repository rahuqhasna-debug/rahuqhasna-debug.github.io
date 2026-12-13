/* © 2026 مستر شريف حشيش — جميع الحقوق محفوظة. ممنوع النسخ أو التعديل أو إعادة الاستخدام أو النشر بدون إذن كتابي من مستر شريف حشيش. */
/* «برنامج الطلاب»: النت الأول، ولو مفيش نت يفتح من المحفوظ.
   اسم المحفوظ لازم يبدأ بـ shell- عشان التطبيق الأخضر ما يمسحوش. */
var C = 'shell-teacher-v1';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  var req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  var key = url.origin + url.pathname;
  e.respondWith(fetch(url.href, { cache: 'no-cache' }).then(function (r) {
    if (r.ok) { var copy = r.clone(); caches.open(C).then(function (c) { c.put(key, copy); }); }
    return r;
  }).catch(function () {
    return caches.open(C).then(function (c) { return c.match(key).then(function (r) { return r || Response.error(); }); });
  }));
});

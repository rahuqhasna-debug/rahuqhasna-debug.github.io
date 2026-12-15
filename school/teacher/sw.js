/* © 2026 مستر شريف حشيش — جميع الحقوق محفوظة. ممنوع النسخ أو التعديل أو إعادة الاستخدام أو النشر بدون إذن كتابي من مستر شريف حشيش. */
/* «برنامج الطلاب»: النت الأول، ولو مفيش نت يفتح من المحفوظ.
   أول ما يتفتح بالنت بيحفظ البرنامج ودروس كل الصفوف، عشان «الدروس» و«ابدأ الحصة» يشتغلوا من غير نت.
   اسم المحفوظ لازم يبدأ بـ shell- عشان التطبيق الأخضر ما يمسحوش. زوّد رقم v مع كل تعديل في الملف ده. */
var C = 'shell-teacher-v2';
var FILES = ['./', 'essay.js', 'maker.js', 'manifest.json', 'icon-192.png', '../version.js',
  'bank/g4.json', 'bank/g5.json', 'bank/g6.json', 'bank/m1.json', 'bank/m2.json', 'bank/m3.json', 'bank/s1.json'];
self.addEventListener('install', function (e) {
  var base = self.registration.scope;
  e.waitUntil(caches.open(C).then(function (c) {
    return Promise.all(FILES.map(function (f) {
      var u = new URL(f, base);
      return fetch(u.href, { cache: 'no-store' }).then(function (r) { if (r.ok) return c.put(u.origin + u.pathname, r); }).catch(function () {});
    }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf('shell-teacher-') === 0 && k !== C; }).map(function (k) { return caches['delete'](k); }));
  }).then(function () { return self.clients.claim(); }));
});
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

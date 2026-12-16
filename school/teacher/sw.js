/* © 2026 مستر شريف حشيش — جميع الحقوق محفوظة. ممنوع النسخ أو التعديل أو إعادة الاستخدام أو النشر بدون إذن كتابي من مستر شريف حشيش. */
/* «برنامج الطلاب»: النت الأول، ولو مفيش نت يفتح من المحفوظ.
   أول ما يتفتح بالنت بيحفظ البرنامج ودروس كل الصفوف، عشان «الدروس» و«ابدأ الحصة» يشتغلوا من غير نت.
   اسم المحفوظ لازم يبدأ بـ shell- عشان التطبيق الأخضر ما يمسحوش. زوّد رقم v مع كل تعديل في الملف ده. */
var C = 'shell-teacher-v6';
var FILES = ['./', 'essay.js', 'maker.js', 'manifest.json', 'icon-192.png', '../version.js', '../paper27.js', '../g4/qbank.json', '../g5/qbank.json', '../g6/qbank.json', '../m1/qbank.json', '../m2/qbank.json', '../m3/qbank.json', 'maps/egypt.svg', 'maps/arab.svg', 'maps/world.svg', 'maps/africa.svg', 'maps/asiaeu.svg', 'maps/america.svg',
  'bank/g4.json', 'bank/g5.json', 'bank/g6.json', 'bank/m1.json', 'bank/m2.json', 'bank/m3.json', 'bank/s1.json',
  'em/1f195.svg', 'em/1f30d.svg', 'em/1f310.svg', 'em/1f31f.svg', 'em/1f337.svg', 'em/1f389.svg', 'em/1f393.svg', 'em/1f3a1.svg', 'em/1f3ae.svg', 'em/1f3af.svg', 'em/1f3db.svg', 'em/1f3f7.svg', 'em/1f440.svg', 'em/1f441.svg', 'em/1f44d.svg', 'em/1f44f.svg', 'em/1f464.svg', 'em/1f468-200d-1f393.svg', 'em/1f468-200d-1f469-200d-1f466.svg', 'em/1f4a1.svg', 'em/1f4ac.svg', 'em/1f4c4.svg', 'em/1f4c5.svg', 'em/1f4ca.svg', 'em/1f4cb.svg', 'em/1f4cc.svg', 'em/1f4ce.svg', 'em/1f4d0.svg', 'em/1f4d6.svg', 'em/1f4d7.svg', 'em/1f4d8.svg', 'em/1f4da.svg', 'em/1f4dd.svg', 'em/1f4de.svg', 'em/1f4e3.svg', 'em/1f4e4.svg', 'em/1f4e5.svg', 'em/1f4e9.svg', 'em/1f4f0.svg', 'em/1f4f1.svg', 'em/1f4f2.svg', 'em/1f4fa.svg', 'em/1f500.svg', 'em/1f501.svg', 'em/1f504.svg', 'em/1f50d.svg', 'em/1f50e.svg', 'em/1f511.svg', 'em/1f512.svg', 'em/1f513.svg', 'em/1f514.svg', 'em/1f517.svg', 'em/1f535.svg', 'em/1f5a5.svg', 'em/1f5a8.svg', 'em/1f5bc.svg', 'em/1f5c2.svg', 'em/1f5d1.svg', 'em/1f5d3.svg', 'em/1f5fa.svg', 'em/1f615.svg', 'em/1f648.svg', 'em/1f7e2.svg', 'em/1f916.svg', 'em/1f9e0.svg', 'em/1f9fe.svg', 'em/23f0.svg', 'em/23f1.svg', 'em/23f3.svg', 'em/2696.svg', 'em/26a0.svg', 'em/26a1.svg', 'em/26d4.svg', 'em/2705.svg', 'em/2708.svg', 'em/2709.svg', 'em/270b.svg', 'em/270d.svg', 'em/2728.svg', 'em/274c.svg', 'em/2753.svg', 'em/2764.svg', 'em/2795.svg', 'em/2b50.svg'];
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

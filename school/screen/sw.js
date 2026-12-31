/* © 2026 مستر شريف حشيش — جميع الحقوق محفوظة. ممنوع النسخ أو التعديل أو إعادة الاستخدام أو النشر بدون إذن كتابي من مستر شريف حشيش. */
/* «شاشة الحصة»: تشتغل من غير نت.
   أول مرة تتفتح بالنت بتتحفظ، وبعد كده لو مفيش نت تفتح من المحفوظ.
   اسم المحفوظ لازم يبدأ بـ shell- عشان التطبيق الأخضر ما يمسحوش. زوّد رقم v مع كل تعديل في الملف ده. */
var C = 'shell-screen-v11';
var SCOPE = self.registration.scope;                 // .../school/screen/
var FONTS = 'https://fonts.googleapis.com/css2?family=Cairo:wght@700;800;900&family=Lalezar&family=Aref+Ruqaa:wght@700&display=swap';

function keyOf(url) {
  var u = new URL(url);
  if (u.origin !== location.origin) return u.href;
  var p = u.origin + u.pathname;
  if (p === SCOPE + 'index.html') p = SCOPE;           // الصفحة نفسها بأي اسم = حاجة واحدة
  return p;
}
function save(c, url, r) { if (r && (r.ok || r.type === 'opaque')) return c.put(keyOf(url), r); }

// الخطوط: نحفظ ملف الخطوط والخطوط اللي جواه
function getFonts(c) {
  return fetch(FONTS, { mode: 'cors' }).then(function (r) {
    if (!r.ok) return;
    return r.clone().text().then(function (css) {
      var urls = css.match(/https:\/\/fonts\.gstatic\.com\/[^)'"\s]+/g) || [];
      return save(c, FONTS, r).then(function () {
        return Promise.all(urls.map(function (u) {
          return fetch(u, { mode: 'cors' }).then(function (f) { return save(c, u, f); }).catch(function () {});
        }));
      });
    });
  }).catch(function () {});
}

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(C).then(function (c) {
    return Promise.all([
      fetch(SCOPE, { cache: 'no-store' }).then(function (r) { return save(c, SCOPE, r); }).catch(function () {}),
      getFonts(c)
    ].concat(['../paper27.js', '../mapidx.json', '../atlas/geo.json', '../atlas/reg.json', '../teacher/maps/egypt.svg', '../teacher/maps/arab.svg', '../teacher/maps/world.svg', '../teacher/maps/africa.svg', '../teacher/maps/asiaeu.svg', '../teacher/maps/america.svg'].map(function (f) {
      // مراجعة بطريقة الامتحان: ورقة الامتحان والخرايط تشتغل من غير نت
      var u = new URL(f, SCOPE).href;
      return fetch(u, { cache: 'no-store' }).then(function (r) { return save(c, u, r); }).catch(function () {});
    })));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf('shell-screen-') === 0 && k !== C; }).map(function (k) { return caches['delete'](k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);

  // الخطوط: من المحفوظ الأول
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(C).then(function (c) {
      return c.match(keyOf(url.href)).then(function (hit) {
        return hit || fetch(req).then(function (r) { save(c, url.href, r.clone()); return r; });
      });
    }));
    return;
  }
  if (url.origin !== location.origin) return;            // أي حاجة برّه الموقع (زي كشف الطلاب من النت) تمشي عادي

  // ملفات الشاشة: النت الأول (عشان التحديثات)، ولو النت مش موجود أو بطيء أكتر من ١٢ ثانية: المحفوظ
  e.respondWith(caches.open(C).then(function (c) {
    var key = keyOf(url.href);
    return new Promise(function (ok) {
      var done = false;
      function fromCache() {
        if (done) return;
        c.match(key).then(function (hit) {
          if (done) return;
          if (hit) { done = true; ok(hit); }
        });
      }
      var t = setTimeout(fromCache, 12000);
      fetch(req.url, { cache: 'no-cache' }).then(function (r) {
        if (r.ok) save(c, url.href, r.clone());
        if (!done) { done = true; clearTimeout(t); ok(r); }
      }).catch(function () {
        clearTimeout(t);
        c.match(key).then(function (hit) {
          if (done) return;
          done = true;
          ok(hit || Response.error());
        });
      });
    });
  }));
});

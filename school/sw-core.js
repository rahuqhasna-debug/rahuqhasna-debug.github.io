/* © 2026 مستر شريف حشيش — جميع الحقوق محفوظة. ممنوع النسخ أو التعديل أو إعادة الاستخدام أو النشر بدون إذن كتابي من مستر شريف حشيش. */
/* Service worker مشترك — كل صف بيستدعيه من sw.js بتاعه بـ importScripts('../sw-core.js') */
var SCOPE = self.registration.scope;                       // .../school/g4/
var GRADE = SCOPE.replace(/\/$/, '').split('/').pop();     // g4
var SHELL = 'shell-' + GRADE + '-v1';
var LESSONS = 'lessons-' + GRADE;
var FILES = ['./', 'manifest.json', 'icon-192.png', 'icon-512.png', 'qa.json', 'qbank.json', '../app.js', '../qb.js', '../app.css', '../logo.webp', '../theme.css', '../theme.js', '../sum.js', '../teacher/essay.js', '../paper27.js', '../extra.js', '../home.js', '../img/home/lessons.webp', '../img/home/qb.webp', '../img/home/ask.webp', '../img/home/parent.webp', '../img/home/update.webp', '../img/home/trophy.webp', '../img/home/star.webp', '../img/home/bulb.webp', '../img/home/pyramids.webp', '../img/home/hand.webp', '../img/home/chart.webp', '../img/home/camera.webp', '../lx.js', '../version.js', 'app-192.png', '../guard.js', '../moe-st.js', '../maprev.js'];
// «من الوزارة»: ملفات الصف وأسئلتها بإجاباتها (عشان تشتغل من غير نت)
if (['g4', 'g5', 'g6', 'm1', 'm3', 's1'].indexOf(GRADE) >= 0) FILES.push('../moe/student-' + GRADE + '.json', '../moe/ans-' + GRADE + '.json');
if (GRADE === 'g4' || GRADE === 'g5' || GRADE === 'g6' || GRADE === 'm3' || GRADE === 'm2' || GRADE === 's1' || GRADE === 'm1') FILES.push('gov.json');
// خرايط سؤال الخريطة في امتحان ولي الأمر (زي ورقة الامتحان)
// «أطلس الخرائط» لإعدادي: خرايط منهج الصف تتحفظ من الأول، والباقي بيتحفظ أول ما يتفتح
if (/^m[123]$/.test(GRADE)) FILES = FILES.concat(['../atlas/atlas.js'], ({ m1: ['africa'], m2: ['asia', 'europe'], m3: ['americas', 'oceania'] }[GRADE]).reduce(function (a, m) { return a.concat(['../atlas/maps/' + m + '-pol.json', '../atlas/maps/' + m + '-phy.json']); }, []));
FILES = FILES.concat(({ g4: ['egypt', 'world'], g5: ['egypt'], g6: ['arab', 'egypt'], m1: ['africa', 'egypt'], m2: ['asiaeu'], m3: ['america', 'egypt'] }[GRADE] || []).map(function (m) { return '../teacher/maps/' + m + '.svg'; }));

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(SHELL).then(function (c) {
    return Promise.all(FILES.map(function (f) {
      var u = new URL(f, SCOPE).href;
      return fetch(u, { cache: 'no-store' }).then(function (r) { if (r.ok) return c.put(u, r); }).catch(function () {});
    }));
  }).then(function () { return self.skipWaiting(); }));
});

// الضغط على إشعار مستر شريف يفتح التطبيق
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) if (cs[i].url.indexOf(SCOPE) === 0 && 'focus' in cs[i]) return cs[i].focus();
    if (self.clients.openWindow) return self.clients.openWindow(SCOPE);
  }));
});

self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open('fonts-v1').then(function (c) {
      return c.match(url.href).then(function (hit) {
        return hit || fetch(req).then(function (r) { if (r.ok || r.type === 'opaque') c.put(url.href, r.clone()); return r; });
      });
    }));
    return;
  }
  if (url.origin !== location.origin) return;
  if (/devices\.json$/.test(url.pathname)) return; // قائمة الأرقام السرية: من النت دايمًا، مش من المحفوظ

  // طلب التحديث (?v=...) لازم يروح للنت، مش للنسخة المحفوظة (وإلا الدرس المتعدّل مايتحدّثش أبدًا)
  if (url.searchParams.has('v')) return;

  // الدروس: من المحفوظ على الموبايل أولًا (بدون نت)
  if (url.href.indexOf(SCOPE + 'lessons/') === 0) {
    e.respondWith(caches.open(LESSONS).then(function (c) {
      return c.match(url.origin + url.pathname).then(function (r) { return r || fetch(req); });
    }));
    return;
  }

  // ملفات التطبيق: من النت لو موجود (عشان التحديثات)، وإلا من المحفوظ
  // no-cache: يسأل السيرفر كل مرة لو الملف اتغيّر، عشان التحديث يوصل على طول مش بعد ١٠ دقايق
  var nreq = req;
  if (req.mode !== 'navigate') { try { nreq = new Request(req, { cache: 'no-cache' }); } catch (x) { nreq = req; } }
  e.respondWith(fetch(nreq).then(function (r) {
    if (r.ok) { var copy = r.clone(); caches.open(SHELL).then(function (c) { c.put(url.origin + url.pathname, copy); }); }
    return r;
  }).catch(function () {
    return caches.open(SHELL).then(function (c) {
      return c.match(url.origin + url.pathname).then(function (r) {
        return r || (req.mode === 'navigate' ? c.match(SCOPE) : undefined) || Response.error();
      });
    });
  }));
});

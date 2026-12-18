/* © 2026 مستر شريف حشيش — جميع الحقوق محفوظة. ممنوع النسخ أو التعديل أو إعادة الاستخدام أو النشر بدون إذن كتابي من مستر شريف حشيش. */
/* «📘 من الوزارة» في تطبيق الطالب (بيتفتح من كارت الواجهة):
   - ملفات المادة (تقييمات/أداءات) لصف الطالب — من ../moe/student-<الصف>.json
   - أسئلة كل ملف بإجاباتها من كتب التطبيق — من ../moe/ans-<الصف>.json (اتراجعت ٣ مرات، واللي مش متأكدين منها r:1 باللون الأحمر)
   وكمان في تاب الدروس: الوحدات بس، ولما تدوس على الوحدة تظهر دروسها، وفي الآخر «🏛️ المحافظات».
   ES5 عشان الموبايلات القديمة */
(function () {
  'use strict';
  var G = window.GRADE || (location.pathname.match(/\/school\/(\w+)\//) || [])[1];
  if (!G || window.__moeSt) return;
  window.__moeSt = 1;
  var SEEN = 'school-' + G + '-moe-seen', D = null, A = null, aWait = [], TT = null;
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function btn(cls, text, fn) { var b = el('button', cls, text); b.type = 'button'; b.onclick = fn; return b; }
  function seen() { try { return +localStorage.getItem(SEEN) || 0; } catch (e) { return 0; } }
  function fresh() { var s = seen(); return D ? D.items.filter(function (x) { return (x.t || 0) > s; }).length : 0; }
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return String.fromCharCode(0x0660 + (+d)); }); }
  function get(url, cb) {
    var x = new XMLHttpRequest();
    x.open('GET', url, true); x.timeout = 45000;
    x.onload = function () { var j = null; if (x.status >= 200 && x.status < 300) { try { j = JSON.parse(x.responseText); } catch (e) {} } cb(j); };
    x.onerror = x.ontimeout = function () { cb(null); };
    x.send();
  }

  var css = el('style');
  css.textContent =
    '.moeNew{display:inline-block;background:#ff3b5c;color:#fff;border-radius:12px;padding:0 9px;font-size:13px;font-weight:900;margin-right:6px}' +
    '#moeOv{position:fixed;top:0;left:0;right:0;bottom:0;z-index:45;background:#f4eefc;overflow:auto;-webkit-overflow-scrolling:touch}' +
    '#moeOv .bar{position:-webkit-sticky;position:sticky;top:0;z-index:2;background:#1e3a8a;color:#fff;padding:10px 12px;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center}' +
    '#moeOv .bar b{-webkit-box-flex:1;-webkit-flex:1;flex:1;font-size:17px;padding:0 8px}#moeOv .bar button{font:inherit;font-weight:800;border:0;border-radius:10px;padding:7px 12px;background:#fff;color:#1e3a8a}' +
    '#moeOv .mb{max-width:680px;margin:0 auto;padding:4px 0 30px}' +
    '#moeOv .it{background:#fff;border-radius:16px;padding:12px 14px;margin:12px;box-shadow:0 1px 3px rgba(0,0,0,.08);border-right:6px solid #93c5fd}#moeOv .it.n{border-right-color:#ff3b5c}' +
    '#moeOv .it b{font-size:17px;color:#0f172a}#moeOv .it small{display:block;color:#64748b;margin:4px 0 8px}' +
    '#moeOv .it a,#moeOv .mbtn{display:inline-block;font:inherit;font-weight:800;text-decoration:none;border:0;background:#1e3a8a;color:#fff;border-radius:12px;padding:9px 16px;margin:4px 0 0 6px;cursor:pointer}' +
    '#moeOv .mbtn.g{background:#0f766e}#moeOv .mbtn.l{background:#fff;color:#1e3a8a;border:2px solid #1e3a8a}' +
    '#moeOv .info{background:#eef6ff;border:2px solid #bfdbfe;border-radius:14px;padding:10px 12px;margin:12px;color:#1e3a8a;font-weight:700;line-height:1.7}' +
    '#moeOv .info i{font-style:normal;color:#b91c1c}' +
    '#moeOv .chips{margin:6px 12px}#moeOv .chip{font:inherit;font-size:14px;font-weight:800;padding:6px 12px;margin:0 0 6px 6px;border-radius:20px;border:2px solid #bfdbfe;background:#fff;color:#1e3a8a;cursor:pointer}' +
    '#moeOv .chip.on{background:#1e3a8a;border-color:#1e3a8a;color:#fff}#moeOv .chip.red{border-color:#fca5a5;color:#b91c1c}#moeOv .chip.red.on{background:#b91c1c;border-color:#b91c1c;color:#fff}' +
    '#moeOv .lh{margin:16px 12px 6px;padding:8px 12px;border-radius:12px;background:linear-gradient(135deg,#7b2ff7,#e6399b);color:#fff;font-weight:900}' +
    '#moeOv .q{background:#fff;border-radius:14px;padding:10px 12px;margin:8px 12px;border:2px solid #e2e8f0;line-height:1.7}' +
    '#moeOv .q .qt{font-weight:800;color:#0f172a}#moeOv .q .pg{float:left;font-size:12px;color:#64748b;background:#f1f5f9;border-radius:8px;padding:0 6px;margin-right:6px}' +
    '#moeOv .q ol{margin:6px 0;padding-right:22px}#moeOv .q li{margin:2px 0;padding:1px 6px;border-radius:8px}#moeOv .q.show li.ok{background:#dcfce7;color:#166534;font-weight:800}' +
    '#moeOv .q .an{display:none;margin-top:6px;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;padding:6px 10px;color:#14532d;font-weight:700;white-space:pre-line}' +
    '#moeOv .q.show .an{display:block}#moeOv .q .sh{font:inherit;font-size:14px;font-weight:800;border:0;background:#e0e7ff;color:#3730a3;border-radius:10px;padding:5px 12px;margin-top:6px;cursor:pointer}' +
    '#moeOv .q.show .sh{display:none}' +
    '#moeOv .q.r{border-color:#ef4444;background:#fff5f5}#moeOv .q.r .an{background:#fff;border-color:#fecaca;color:#7f1d1d}' +
    '#moeOv .q .wr{display:block;margin-top:6px;color:#b91c1c;font-weight:900}' +
    '#moeOv .q.act{border-style:dashed;border-color:#a78bfa}#moeOv .q .ac{display:block;margin-top:6px;color:#6d28d9;font-weight:800}' +
    /* الخريطة ثابتة فوق أسئلتها */
    '#moeOv .mpg{margin:10px 0 14px;border-top:3px dashed #5eead4;border-bottom:3px dashed #5eead4;padding-bottom:4px}' +
    '#moeOv .mpin{position:-webkit-sticky;position:sticky;z-index:1;background:#f0fdfa;border-bottom:2px solid #99f6e4;box-shadow:0 4px 8px rgba(15,118,110,.18);padding:6px 10px 8px;text-align:center}' +
    '#moeOv .mpin b{display:block;font-size:14px;color:#0f766e;margin-bottom:4px}#moeOv .mpin img{display:block;margin:0 auto;max-width:100%;max-height:38vh;border-radius:8px;background:#fff;cursor:zoom-in}' +
    '#moeOv .mpin button{font:inherit;font-size:13px;font-weight:800;border:0;border-radius:9px;background:#0f766e;color:#fff;padding:3px 10px;margin-top:5px;cursor:pointer}' +
    '#moeZ{position:fixed;top:0;left:0;right:0;bottom:0;z-index:60;background:rgba(15,23,42,.92);overflow:auto;-webkit-overflow-scrolling:touch;text-align:center}' +
    '#moeZ img{display:block;width:100%;height:auto;margin:50px auto 20px;background:#fff}#moeZ.big img{width:220%;max-width:none}' +
    '#moeZ button{position:fixed;top:8px;right:8px;z-index:1;font:inherit;font-weight:900;border:0;border-radius:10px;padding:7px 14px;background:#fff;color:#0f172a}' +
    '#moeZ p{position:fixed;bottom:6px;left:0;right:0;color:#fff;font-weight:800;margin:0;font-size:14px}' +
    '#moeOv .emp{text-align:center;color:#64748b;font-weight:800;padding:30px 16px}' +
    /* الدروس: الوحدات بس */
    '#lessons .unit.uh{cursor:pointer;position:relative;padding-left:40px;-webkit-user-select:none;user-select:none}' +
    '#lessons .unit.uh:after{content:"▾";position:absolute;left:14px;top:50%;margin-top:-.6em;line-height:1.2;-webkit-transition:-webkit-transform .2s;transition:transform .2s;-webkit-transform:rotate(90deg);transform:rotate(90deg)}' +
    '#lessons .unit.uh.open:after{-webkit-transform:none;transform:none}#lessons .unit.uh small{display:block;font-size:13px;font-weight:700;opacity:.9}' +
    '#lessons .ugrp{display:none;padding:0 0 6px}#lessons .ugrp.open{display:block}' +
    '#lessons .sumb.gov{background:#dbeafe;border-color:#1d4ed8;color:#1e3a8a;margin-top:4px}';
  document.head.appendChild(css);

  /* ---------- الشاشة ---------- */
  var ov = null, body = null;
  function sheet(title, back) {
    if (!ov) { ov = el('div'); ov.id = 'moeOv'; document.body.appendChild(ov); }
    ov.innerHTML = '';
    var bar = el('div', 'bar');
    bar.appendChild(btn('sbar-back', '→ رجوع', back || close)); bar.appendChild(el('b', null, title)); ov.appendChild(bar);
    body = el('div', 'mb'); ov.appendChild(body);
    ov.scrollTop = 0;
    return body;
  }
  function close() { if (ov && ov.parentNode) ov.parentNode.removeChild(ov); ov = null; rib(); }

  function loadAns(cb) {
    if (A) return cb(A);
    aWait.push(cb);
    if (aWait.length > 1) return;
    get('../moe/ans-' + G + '.json', function (j) {
      A = j && j.items ? j : null;
      var w = aWait; aWait = []; w.forEach(function (f) { f(A || { items: [] }); });
    });
  }
  function titles(cb) {
    if (TT) return cb(TT);
    get('qbank.json', function (j) {
      TT = {};
      ((j && j.L) || []).forEach(function (l) { var m = String(l.t).match(/^(\d+\.\d+)\s*(.*)$/); if (m) TT[m[1]] = m[2]; });
      cb(TT);
    });
  }
  function ofFile(f) { return A ? A.items.filter(function (x) { return x.f === f; }) : []; }

  function open() {
    var s = seen(), mx = s, b = sheet('📘 من الوزارة');
    if (!D || !D.items || !D.items.length) { b.appendChild(el('div', 'emp', 'لسه مفيش ملفات من الوزارة لصفك. أول ما تنزل هتلاقيها هنا.')); return; }
    var info = el('div', 'info'); b.appendChild(info);
    info.innerHTML = 'أسئلة كتب الوزارة متجاوبة من كتب التطبيق، وكل إجابة اتراجعت ٣ مرات. <i>السؤال اللي باللون الأحمر ابقى راجعه مع مستر شريف.</i>';
    D.items.forEach(function (x) {
      var n = (x.t || 0) > s; if ((x.t || 0) > mx) mx = x.t;
      var it = el('div', 'it' + (n ? ' n' : ''));
      if (n) it.appendChild(el('span', 'moeNew', 'جديد'));
      it.appendChild(el('b', null, x.title));
      it.appendChild(el('small', null, (x.term || '') + (x.date ? ' • ' + x.date : '') + (x.pages ? ' • ' + ar(x.pages) + ' صفحة' : '')));
      var qb = btn('mbtn g', '❓ الأسئلة وإجاباتها', function () { answers(x); });
      it.appendChild(qb);
      var a = el('a', null, '📄 افتح الملف'); a.target = '_blank'; a.rel = 'noopener'; a.href = '../moe/' + x.fileUrl;
      it.appendChild(a);
      b.appendChild(it);
      loadAns(function () {
        if (!A) return; // من غير نت لسه: الزرار يفضل ويقول للطالب يفتح النت
        var L = ofFile(x.id), r = L.filter(function (q) { return q.r; }).length;
        if (!L.length) { qb.style.display = 'none'; return; }
        qb.textContent = '❓ الأسئلة وإجاباتها (' + ar(L.length) + ')' + (r ? ' • ' + ar(r) + ' للمراجعة' : '');
      });
    });
    try { localStorage.setItem(SEEN, String(mx)); } catch (e) {}
    rib();
  }

  var NAMES = ['', 'الأول', 'التاني', 'التالت', 'الرابع', 'الخامس', 'السادس', 'السابع', 'التامن', 'التاسع', 'العاشر'];
  var UN = ['', 'الأولى', 'التانية', 'التالتة', 'الرابعة', 'الخامسة', 'السادسة'];
  function lesName(l) {
    var m = String(l || '').split('.'), u = +m[0], n = +m[1];
    return u && n ? 'الوحدة ' + (UN[u] || ar(u)) + ' • الدرس ' + (NAMES[n] || ar(n)) : '';
  }
  function answers(x) {
    var b = sheet('❓ ' + x.title, open);
    b.appendChild(el('div', 'emp', '⏳ بجهّز الأسئلة…'));
    loadAns(function () {
      titles(function () {
        var L = ofFile(x.id);
        b.innerHTML = '';
        if (!L.length) { b.appendChild(el('div', 'emp', 'الأسئلة لسه ما نزلتش على موبايلك. افتح النت مرة وارجع هنا.')); return; }
        var red = L.filter(function (q) { return q.r; }).length, F = { red: false, all: false }, n = 0, list = null, more = null, last = null, grp = null;
        var info = el('div', 'info');
        info.innerHTML = ar(L.length) + ' سؤال بالترتيب زي الكتاب. جاوب لوحدك الأول، وبعدين دوس «اظهر الإجابة».' + (red ? ' <i>' + ar(red) + ' سؤال باللون الأحمر: ابقى راجعهم مع مستر شريف.</i>' : '');
        b.appendChild(info);
        var chips = el('div', 'chips'); b.appendChild(chips);
        var box = el('div'); b.appendChild(box);
        function drawChips() {
          chips.innerHTML = '';
          chips.appendChild(btn('chip' + (!F.red ? ' on' : ''), 'كل الأسئلة (' + ar(L.length) + ')', function () { F.red = false; draw(); }));
          if (red) chips.appendChild(btn('chip red' + (F.red ? ' on' : ''), '⚠️ للمراجعة مع مستر شريف (' + ar(red) + ')', function () { F.red = true; draw(); }));
          chips.appendChild(btn('chip' + (F.all ? ' on' : ''), F.all ? '🙈 اخفي الإجابات' : '👁 اظهر كل الإجابات', function () { F.all = !F.all; draw(); }));
        }
        function draw() {
          drawChips();
          list = F.red ? L.filter(function (q) { return q.r; }) : L;
          box.innerHTML = ''; n = 0; last = null; grp = null;
          page();
        }
        function page() {
          if (more && more.parentNode) more.parentNode.removeChild(more);
          list.slice(n, n + 40).forEach(function (q) {
            if (q.l !== last) {
              last = q.l;
              var nm = lesName(q.l), t = TT[q.l];
              if (nm || t) box.appendChild(el('div', 'lh', (nm || '') + (t ? ': ' + t : '')));
              grp = null;
            }
            // أسئلة على خريطة أو صورة: الخريطة تفضل ثابتة فوق وهو بيحل أسئلتها، وتمشي لما أسئلتها تخلص
            if (!q.mp) grp = null;
            else if (!grp || grp.mp !== q.mp) grp = mapGroup(box, q);
            (grp ? grp.el : box).appendChild(qCard(q, F.all));
          });
          n += 40;
          if (n < list.length) { more = btn('mbtn l', '⬇ اعرض أسئلة تانية (فاضل ' + ar(list.length - n) + ')', page); more.style.margin = '10px 12px'; box.appendChild(more); }
        }
        draw();
      });
    });
  }
  function mapUrl(mp) { return '../moe/maps/' + G + '/' + mp + '.webp'; }
  function mapGroup(box, q) {
    var g = el('div', 'mpg'), pin = el('div', 'mpin'), isMap = /خريط|خرائط/.test(q.q), src = mapUrl(q.mp);
    var bar = ov && ov.querySelector('.bar');
    pin.style.top = ((bar && bar.offsetHeight) || 52) + 'px';
    pin.appendChild(el('b', null, isMap ? '🗺️ الخريطة اللي هتجاوب عليها (ثابتة لحد ما أسئلتها تخلص)' : '🖼️ الصورة اللي هتجاوب عليها'));
    var im = el('img'); im.alt = isMap ? 'الخريطة' : 'الصورة'; im.src = src;
    im.onerror = function () { pin.replaceChild(el('div', 'emp', 'الصورة لسه ما نزلتش. افتح النت مرة وهتظهر.'), im); };
    im.onclick = function () { zoom(src); };
    pin.appendChild(im);
    pin.appendChild(btn(null, '🔍 كبّر', function () { zoom(src); }));
    g.appendChild(pin); box.appendChild(g);
    return { el: g, mp: q.mp };
  }
  function zoom(src) {
    var z = el('div'); z.id = 'moeZ';
    var im = el('img'); im.src = src; im.onclick = function () { z.className = z.className ? '' : 'big'; };
    z.appendChild(btn(null, '✖ اقفل', function () { if (z.parentNode) z.parentNode.removeChild(z); }));
    z.appendChild(im); z.appendChild(el('p', null, 'دوس على الصورة عشان تكبّرها أكتر'));
    document.body.appendChild(z);
  }
  // الخرايط تنزل على الموبايل بدري عشان تشتغل من غير نت
  function preMaps() {
    if (!A || navigator.onLine === false) return;
    var seen = {}, all = [];
    A.items.forEach(function (x) { if (x.mp && !seen[x.mp]) { seen[x.mp] = 1; all.push(x.mp); } });
    var i = 0;
    (function nx() { if (i >= all.length) return; var im = new Image(); im.onload = im.onerror = function () { setTimeout(nx, 150); }; im.src = mapUrl(all[i++]); })();
  }
  function qCard(q, show) {
    var c = el('div', 'q' + (q.r ? ' r' : '') + (q.k === 'act' ? ' act' : '') + (show ? ' show' : ''));
    if (q.p) c.appendChild(el('span', 'pg', 'ص ' + ar(q.p)));
    c.appendChild(el('div', 'qt', q.q));
    if (q.k === 'm' && q.o && q.o.length) {
      var ol = el('ol');
      q.o.forEach(function (o) { ol.appendChild(el('li', o === q.a ? 'ok' : null, o)); });
      c.appendChild(ol);
    }
    if (q.k === 'act') {
      c.appendChild(el('span', 'ac', '✋ نشاط عملي تعمله بنفسك' + (q.a ? ': ' + q.a : '')));
    } else if (q.a) {
      c.appendChild(el('div', 'an', (q.r ? 'إجابة مقترحة: ' : '✅ ') + q.a));
      c.appendChild(btn('sh', '👁 اظهر الإجابة', function () { c.className += ' show'; }));
    }
    if (q.r) c.appendChild(el('span', 'wr', '⚠️ ابقى راجع السؤال ده مع مستر شريف'));
    return c;
  }

  /* ---------- كارت الواجهة: شارة «جديد» ---------- */
  function rib() { var r = $('moeRib'); if (r) r.className = fresh() ? '' : 'hide'; }
  window.MOEST = { open: open, fresh: fresh, rib: rib };

  function load() {
    get('../moe/student-' + G + '.json', function (j) { if (j && j.items) { D = j; rib(); } });
  }
  load();
  setInterval(load, 3600000);
  // الإجابات تتحمّل بدري عشان تتحفظ على الموبايل وتشتغل من غير نت
  setTimeout(function () { loadAns(function () { setTimeout(preMaps, 15000); }); }, 8000);

  /* ---------- تاب الدروس: الوحدات بس + «🏛️ المحافظات» في الآخر ---------- */
  var OPEN = {};
  function has(e, c) { return !!e.className && typeof e.className === 'string' && new RegExp('(^|\\s)' + c + '(\\s|$)').test(e.className); }
  function units() {
    var box = $('lessons'); if (!box) return;
    var kids = [], i, c, todo = false;
    for (i = 0; i < box.childNodes.length; i++) { c = box.childNodes[i]; kids.push(c); if (has(c, 'lesson')) todo = true; }
    // زرار «تحديث الدروس» اتشال من الواجهة: الدروس بتنزل لوحدها أول ما يكون فيه نت
    if (kids.length === 1 && has(kids[0], 'empty') && /تحديث الدروس/.test(kids[0].textContent)) kids[0].textContent = 'لسه الدروس ما نزلتش على موبايلك. افتح النت، وهتنزل لوحدها.';
    if (todo) {
      var grp = null, cnt = 0, head = null;
      var fin = function () { if (head) head.appendChild(el('small', null, ar(cnt) + ' ' + (cnt > 2 && cnt < 11 ? 'دروس' : 'درس') + ' • دوس عشان تشوفهم')); };
      kids.forEach(function (k) {
        if (has(k, 'unit')) {
          fin();
          head = k; cnt = 0; grp = el('div', 'ugrp');
          var key = k.textContent;
          k.className = 'unit uh' + (OPEN[key] ? ' open' : ''); if (OPEN[key]) grp.className = 'ugrp open';
          (function (h, g, kk) { h.onclick = function () { var o = !has(g, 'open'); OPEN[kk] = o; g.className = 'ugrp' + (o ? ' open' : ''); h.className = 'unit uh' + (o ? ' open' : ''); }; })(k, grp, key);
          box.insertBefore(grp, k.nextSibling);
          return;
        }
        if (!grp || has(k, 'all') || has(k, 'gov')) return;
        if (has(k, 'lesson')) cnt++;
        grp.appendChild(k);
      });
      fin();
    }
    govBtn(box);
  }
  var govN = -1;
  function govBtn(box) {
    if (!window.QBGOV || !box.querySelector('.uh')) return;
    var g = box.querySelector('.sumb.gov');
    if (!g) {
      g = el('div', 'sumb gov', '🏛️ المحافظات');
      g.onclick = govOpen;
      g.style.display = govN > 0 ? '' : 'none';
      if (govN < 0) window.QBGOV.list(function (L) { govN = L ? L.length : 0; var x = $('lessons') && $('lessons').querySelector('.sumb.gov'); if (x && govN > 0) x.style.display = ''; });
    }
    if (g !== box.lastChild) box.appendChild(g);
  }
  function govOpen() {
    var b = sheet('🏛️ المحافظات');
    b.appendChild(el('div', 'emp', '⏳ بجهّز امتحانات المحافظات…'));
    window.QBGOV.list(function (L) {
      b.innerHTML = '';
      if (!L || !L.length) { b.appendChild(el('div', 'emp', 'لسه مفيش امتحانات محافظات متسجّلة لصفك. أول ما تنزل هتلاقيها هنا.')); return; }
      b.appendChild(el('div', 'info', 'كل محافظة امتحانها كامل لوحده من الكتب. اختار محافظة وحل امتحانها سؤال سؤال، وفي الآخر هتشوف نتيجتك.'));
      L.forEach(function (g, gi) {
        var it = el('div', 'it');
        it.appendChild(el('b', null, '📍 ' + g.g));
        it.appendChild(el('small', null, ar(g.n) + ' سؤال' + (g.ms.length > 1 ? ' • ' + ar(g.ms.length) + ' امتحانات' : '')));
        it.appendChild(btn('mbtn', '▶️ حل الامتحان كامل', function () { close(); window.QBGOV.run(gi); }));
        if (g.ms.length > 1) g.ms.forEach(function (m, mi) {
          it.appendChild(btn('mbtn l', m.m + ' (' + ar(m.n) + ')', function () { close(); window.QBGOV.run(gi, mi); }));
        });
        b.appendChild(it);
      });
    });
  }
  var ut = 0;
  function watch() {
    var box = $('lessons');
    if (!box) { if (++ut < 50) setTimeout(watch, 300); return; }
    if (window.MutationObserver) { var t = 0; new MutationObserver(function () { clearTimeout(t); t = setTimeout(units, 30); }).observe(box, { childList: true }); }
    units();
    setTimeout(units, 2500); setTimeout(units, 8000);
  }
  watch();
})();

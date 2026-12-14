/* © 2026 مستر شريف حشيش — جميع الحقوق محفوظة. ممنوع النسخ أو التعديل أو إعادة الاستخدام أو النشر بدون إذن كتابي من مستر شريف حشيش. */
/* «📘 من الوزارة» في تطبيق الطالب: ملفات المادة (تقييمات/أداءات) لصف الطالب بس — من ../moe/student-<الصف>.json
   (المعلومات العامة زي المواصفات والجداول والأخبار بتفضل عند المعلم بس). ES5 عشان الموبايلات القديمة */
(function () {
  'use strict';
  var G = window.GRADE || (location.pathname.match(/\/school\/(\w+)\//) || [])[1];
  if (!G || window.__moeSt) return;
  window.__moeSt = 1;
  var SEEN = 'school-' + G + '-moe-seen', D = null;
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function seen() { try { return +localStorage.getItem(SEEN) || 0; } catch (e) { return 0; } }
  function fresh() { var s = seen(); return D ? D.items.filter(function (x) { return (x.t || 0) > s; }).length : 0; }
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return String.fromCharCode(0x0660 + (+d)); }); }

  var css = el('style');
  css.textContent =
    '#moeCard{display:block;width:100%;font:inherit;text-align:right;background:linear-gradient(135deg,#1e3a8a,#0e7490);color:#fff;border:0;border-radius:18px;padding:12px 14px;margin:0 0 12px;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.15)}' +
    '#moeCard b{font-size:18px}#moeCard small{display:block;opacity:.85;margin-top:2px;font-size:13px}' +
    '.moeNew{display:inline-block;background:#ff3b5c;color:#fff;border-radius:12px;padding:0 9px;font-size:13px;font-weight:900;margin-right:6px}' +
    '#moeOv{position:fixed;top:0;left:0;right:0;bottom:0;z-index:45;background:#f4eefc;overflow:auto;-webkit-overflow-scrolling:touch}' +
    '#moeOv .bar{position:-webkit-sticky;position:sticky;top:0;background:#1e3a8a;color:#fff;padding:10px 12px;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center}' +
    '#moeOv .bar b{-webkit-box-flex:1;-webkit-flex:1;flex:1;font-size:17px;padding:0 8px}#moeOv .bar button{font:inherit;font-weight:800;border:0;border-radius:10px;padding:7px 12px;background:#fff;color:#1e3a8a}' +
    '#moeOv .it{background:#fff;border-radius:16px;padding:12px 14px;margin:12px;box-shadow:0 1px 3px rgba(0,0,0,.08);border-right:6px solid #93c5fd}#moeOv .it.n{border-right-color:#ff3b5c}' +
    '#moeOv .it b{font-size:17px;color:#0f172a}#moeOv .it small{display:block;color:#64748b;margin:4px 0 8px}' +
    '#moeOv .it a{display:inline-block;font-weight:800;text-decoration:none;background:#1e3a8a;color:#fff;border-radius:12px;padding:9px 16px}';
  document.head.appendChild(css);

  function card() {
    var c = $('moeCard') || el('button'); c.id = 'moeCard'; c.type = 'button';
    var n = fresh();
    c.innerHTML = '<b>📘 من الوزارة</b>' + (n ? '<span class="moeNew">' + ar(n) + ' جديد</span>' : '') +
      '<small>ملفات التقييمات والأداءات الرسمية لصفك — ' + ar(D.items.length) + ' ملف</small>';
    c.onclick = open;
    return c;
  }
  function place() {
    if (!D || !D.items.length) return;
    var h = $('secL'); if (!h) return;
    var c = card();
    if (h.firstChild !== c) h.insertBefore(c, h.firstChild);
  }
  function open() {
    var s = seen(), mx = s;
    var ov = el('div'); ov.id = 'moeOv';
    var bar = el('div', 'bar'), back = el('button', null, '→ رجوع');
    back.type = 'button'; back.className = 'sbar-back';
    back.onclick = function () { if (ov.parentNode) ov.parentNode.removeChild(ov); place(); };
    bar.appendChild(back); bar.appendChild(el('b', null, '📘 من الوزارة')); ov.appendChild(bar);
    D.items.forEach(function (x) {
      var n = (x.t || 0) > s; if ((x.t || 0) > mx) mx = x.t;
      var it = el('div', 'it' + (n ? ' n' : ''));
      it.innerHTML = (n ? '<span class="moeNew">جديد</span>' : '') + '<b></b><small></small><a target="_blank" rel="noopener">📄 افتح الملف</a>';
      it.querySelector('b').textContent = x.title;
      it.querySelector('small').textContent = (x.term || '') + (x.date ? ' • ' + x.date : '') + (x.pages ? ' • ' + ar(x.pages) + ' صفحة' : '');
      it.querySelector('a').href = '../moe/' + x.fileUrl;
      ov.appendChild(it);
    });
    document.body.appendChild(ov);
    try { localStorage.setItem(SEEN, String(mx)); } catch (e) {}
  }
  function load() {
    var x = new XMLHttpRequest();
    x.open('GET', '../moe/student-' + G + '.json?v=' + Math.floor(new Date().getTime() / 600000), true);
    x.timeout = 30000;
    x.onload = function () { try { D = JSON.parse(x.responseText); } catch (e) { D = null; } if (D && D.items) place(); };
    x.send();
  }
  load();
  setInterval(load, 3600000);
  if (window.MutationObserver) {
    var t = 0;
    new MutationObserver(function () { clearTimeout(t); t = setTimeout(place, 50); }).observe(document.body, { childList: true, subtree: true });
  }
})();

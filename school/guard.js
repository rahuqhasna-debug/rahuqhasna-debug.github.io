/* © 2026 مستر شريف حشيش — جميع الحقوق محفوظة. ممنوع النسخ أو إعادة الاستخدام أو النشر بدون إذن كتابي.
   حماية تطبيق الطالب: يمنع الكليك اليمين والتحديد والنسخ والسحب واختصارات الحفظ/الطباعة/عرض الكود
   (جوه التطبيق وجوه الدروس). الخانات اللي بيكتب فيها الطالب شغالة عادي. */
(function () {
  var COPY = '© 2026 مستر شريف حشيش — جميع الحقوق محفوظة';
  function typing(t) {
    for (; t && t.nodeType === 1; t = t.parentNode) {
      var n = t.nodeName;
      if (n === 'INPUT' || n === 'TEXTAREA' || n === 'SELECT' || t.isContentEditable) return true;
    }
    return false;
  }
  function guard(doc) {
    if (!doc || doc.__guard) return;
    doc.__guard = 1;
    function stop(e) { if (!typing(e.target)) { e.preventDefault(); return false; } }
    ['contextmenu', 'selectstart', 'copy', 'cut', 'dragstart'].forEach(function (ev) { doc.addEventListener(ev, stop, true); });
    doc.addEventListener('keydown', function (e) {
      var k = String(e.key || '').toLowerCase(), c = e.ctrlKey || e.metaKey;
      if (e.keyCode === 123 || (c && (k === 's' || k === 'u' || k === 'p')) || (c && e.shiftKey && (k === 'i' || k === 'j' || k === 'c'))) { e.preventDefault(); e.stopPropagation(); return false; }
      if (c && (k === 'c' || k === 'x' || k === 'a') && !typing(e.target)) { e.preventDefault(); return false; }
    }, true);
    var st = doc.createElement('style');
    st.textContent = 'body{-webkit-user-select:none;-moz-user-select:none;-ms-user-select:none;user-select:none;-webkit-touch-callout:none}input,textarea,select,[contenteditable]{-webkit-user-select:text;user-select:text;-webkit-touch-callout:default}img{-webkit-user-drag:none}';
    (doc.head || doc.documentElement).appendChild(st);
  }
  function stamp(doc) {
    if (!doc.body || doc.getElementById('gcopy')) return;
    var d = doc.createElement('div');
    d.id = 'gcopy';
    d.setAttribute('dir', 'rtl');
    d.style.cssText = 'text-align:center;font:11px Tahoma,Arial,sans-serif;opacity:.5;padding:10px 0 14px;pointer-events:none';
    d.appendChild(doc.createTextNode(COPY));
    doc.body.appendChild(d);
  }
  window.GUARD = guard;
  guard(document);
  // الدروس جوه التطبيق
  function hook() {
    var f = document.getElementById('frame');
    if (!f) return setTimeout(hook, 500);
    f.addEventListener('load', function () { try { guard(f.contentDocument); stamp(f.contentDocument); } catch (e) {} });
    try { if (f.contentDocument && f.contentDocument.body) { guard(f.contentDocument); stamp(f.contentDocument); } } catch (e) {}
  }
  hook();
})();

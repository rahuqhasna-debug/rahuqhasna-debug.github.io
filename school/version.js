/* رقم الإصدار — مكان واحد لكل التطبيقات (تطبيق الطالب، برنامج الطلاب، طلابي).
   غيّره مع كل رفع: السنة.الشهر.اليوم — ولو رفعت أكتر من مرة في نفس اليوم زوّد .2 / .3  */
window.APP_VERSION = '2026.12.20.1';

(function () {
  var TXT = '© 2026 مستر شريف حشيش — جميع الحقوق محفوظة • الإصدار ' + window.APP_VERSION;
  function host() { return document.getElementById('secL') || document.getElementById('m') || document.getElementById('view'); }
  function put(h) {
    var l = h.lastChild;
    if (l && l.className === 'appver') return;
    var old = h.querySelector ? h.querySelector('.appver') : null;
    if (old) old.parentNode.removeChild(old);
    var d = document.createElement('div');
    d.className = 'appver';
    d.setAttribute('dir', 'rtl');
    d.style.cssText = 'text-align:center;font-size:11px;opacity:.45;margin:14px 0 6px;pointer-events:none;user-select:none';
    d.appendChild(document.createTextNode(TXT));
    h.appendChild(d);
  }
  function start() {
    var h = host();
    if (!h) return setTimeout(start, 500);
    put(h);
    if (window.MutationObserver) new MutationObserver(function () { put(h); }).observe(h, { childList: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* تطبيق الطالب: لو فيه إصدار جديد اترفع، التطبيق يتحدّث لوحده أول ما الطالب يرجع للواجهة (من غير ما يقفل ويفتح) */
(function () {
  if (!window.GRADE || !window.XMLHttpRequest) return;
  var last = 0, busy = false;
  function idle() {
    if (!/(^|\s)onhome(\s|$)/.test(document.body.className)) return false;
    var ids = ['viewer', 'exam', 'hmp', 'qbov', 'moeOv', 'mrOv', 'atOv', 'sumv', 'vxov', 'lock', 'gate'];
    for (var i = 0; i < ids.length; i++) { var e = document.getElementById(ids[i]); if (e && !/(^|\s)hide(\s|$)/.test(e.className) && e.style.display !== 'none') return false; }
    return true;
  }
  function check() {
    var now = Date.now();
    if (busy || now - last < 60000 || document.hidden || !navigator.onLine) return;
    last = now; busy = true;
    var x = new XMLHttpRequest();
    x.open('GET', '../version.js?v=' + now, true);
    x.onload = function () {
      busy = false;
      var m = /APP_VERSION = '2026.12.20.1']+)'/.exec(x.responseText || '');
      if (!m || m[1] === window.APP_VERSION) return;
      var k = 'school-reloaded-' + m[1];
      try { if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, '1'); } catch (e) {}
      (function wait() { if (idle()) location.reload(); else setTimeout(wait, 5000); })();
    };
    x.onerror = function () { busy = false; };
    x.send();
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); });
  window.addEventListener('focus', check);
  setInterval(check, 10 * 60000);
  setTimeout(check, 15000);
})();

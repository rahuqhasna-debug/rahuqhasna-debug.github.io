/* رقم الإصدار — مكان واحد لكل التطبيقات (تطبيق الطالب، برنامج الطلاب، طلابي).
   غيّره مع كل رفع: السنة.الشهر.اليوم — ولو رفعت أكتر من مرة في نفس اليوم زوّد .2 / .3  */
window.APP_VERSION = '2026.12.14.12';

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

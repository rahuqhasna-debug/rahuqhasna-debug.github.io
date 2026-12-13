/* © 2026 مستر شريف حشيش — جميع الحقوق محفوظة. ممنوع النسخ أو التعديل أو إعادة الاستخدام أو النشر بدون إذن كتابي من مستر شريف حشيش. */
/* بيلوّن ويظلّل الكلام المهم من غير ما يغيّر حرف واحد: التواريخ والأرقام، الأسماء بين «»،
   أسباب «لأن/بسبب»، صيغ التفضيل، والعنوان اللي قبل النقطتين. */
(function () {
  if (!window.MutationObserver) return;
  var AR = 'ء-ي';
  var RE = new RegExp(
    '(«[^»\\n]{2,45}»)' +                                                     // 1 بين قوسين
    '|((?:[0-9٠-٩]+(?:[.,٫٬/][0-9٠-٩]+)*)(?:\\s?(?:%|٪|ق\\.\\s?م|م\\.?|كم²|كم|متر|مليون|مليار|سنة|عام)(?![' + AR + ']))?)' + // 2 أرقام
    '|(^|[\\s(،.؛])([وف]?(?:لأن[' + AR + ']{0,4}|بسبب|لذلك|مما|نتيجة|يترتب|أدى إلى|أدت إلى))(?![' + AR + '])' + // 3،4 السبب
    '|(^|[\\s(،.؛])([وف]?(?:أكبر|أطول|أقدم|أعلى|أصغر|أهم|أول|أشهر|أعظم|أوسع|أقصر|أكثر|أهمية))(?![' + AR + '])', 'g'); // 5،6
  var BOXES = '.bx,.card,.ans,.fb,.im-card,.q';
  var SKIP = /^(B|BUTTON|SCRIPT|STYLE|INPUT|TEXTAREA|SELECT|svg)$/i;
  function allowed(n, root) {
    for (var e = n.parentNode; e && e !== root.parentNode; e = e.parentNode) {
      if (SKIP.test(e.nodeName)) return false;
      var c = typeof e.className === 'string' ? e.className : '';
      if (/(^| )(sh-\w|hl|chip|slot|opt|mc|bird|gm)( |$)/.test(c)) return false;
    }
    return true;
  }
  function span(cls, text) { var s = document.createElement('span'); s.className = cls; s.textContent = text; return s; }
  function paint(node) {
    var t = node.nodeValue, f = document.createDocumentFragment(), last = 0, m, hit = false;
    function put(at, text, cls) {
      if (at > last) f.appendChild(document.createTextNode(t.slice(last, at)));
      f.appendChild(span(cls, text)); last = at + text.length; hit = true;
    }
    var head = t.match(/^(\s*)([^:\n«»0-9]{3,32}:)/);
    if (head) put(head[1].length, head[2], 'sh-t');
    RE.lastIndex = last;
    while ((m = RE.exec(t))) {
      if (m[1]) put(m.index, m[1], 'sh-q');
      else if (m[2]) put(m.index, m[2], 'sh-n');
      else if (m[4]) put(m.index + m[3].length, m[4], 'sh-r');
      else if (m[6]) put(m.index + m[5].length, m[6], 'sh-k');
    }
    if (!hit) return;
    if (last < t.length) f.appendChild(document.createTextNode(t.slice(last)));
    node.parentNode.replaceChild(f, node);
  }
  function run() {
    var boxes = document.querySelectorAll(BOXES);
    [].forEach.call(boxes, function (box) {
      var w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT, null, false), list = [], n;
      while ((n = w.nextNode())) if (n.nodeValue.length > 1 && allowed(n, box)) list.push(n);
      list.forEach(paint);
    });
  }
  var obs = new MutationObserver(function () { again(); });
  function watch() { obs.observe(document.body, { childList: true, subtree: true }); }
  var waiting = false;
  function again() {
    if (waiting) return;
    waiting = true;
    setTimeout(function () { waiting = false; obs.disconnect(); try { run(); } catch (e) {} watch(); }, 30);
  }
  watch();
  again();
})();

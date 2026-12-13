/* © 2026 مستر شريف حشيش — جميع الحقوق محفوظة. ممنوع النسخ أو التعديل أو إعادة الاستخدام أو النشر بدون إذن كتابي من مستر شريف حشيش. */
/* تلخيص الدرس / الوحدة / المنهج في تطبيق الطالب — نفس تلخيص تطبيق المعلم بالظبط (../teacher/essay.js وبنك أسئلة الصف).
   كل درس: شرح الدرس، التدريبات، التلخيص. ES5 عشان الموبايلات القديمة */
(function () {
  'use strict';
  var GN = (document.title.split('—')[1] || '').replace(/^\s+|\s+$/g, '');
  var css = document.createElement('style');
  css.textContent =
    '.lesson .lx{-webkit-flex-basis:100%;flex-basis:100%;display:-webkit-flex;display:flex;margin:10px 0 0}' +
    '.lesson .lx span{-webkit-flex:1;flex:1;margin:0 3px;padding:8px 2px;border-radius:12px;background:#fff;border:2px solid rgba(0,0,0,.15);font-size:14px;font-weight:800;text-align:center;color:#2a1650;cursor:pointer}' +
    '.sumb{display:block;width:100%;box-sizing:border-box;text-align:center;font-size:18px;font-weight:900;color:#78350f;background:#fef3c7;border:3px solid #f59e0b;border-radius:14px;padding:12px;margin:0 0 14px;cursor:pointer;box-shadow:0 4px 0 rgba(0,0,0,.1)}' +
    '.sumb.all{color:#fff;background:#b45309;border-color:#78350f;margin-top:18px}' +
    '#sumv{position:fixed;top:0;left:0;right:0;bottom:0;z-index:30;background:#fff;display:-webkit-flex;display:flex;-webkit-flex-direction:column;flex-direction:column}' +
    '#sumv .sbar{display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center;padding:8px;background:#1e1b4b;color:#fff}' +
    '#sumv .sbar button{font:inherit;font-weight:800;border:0;border-radius:10px;padding:7px 12px;background:#fff;color:#1e1b4b;margin-left:8px}' +
    '#sumv .sbar b{-webkit-flex:1;flex:1;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-size:15px}' +
    '#sumv .sf{padding:6px;background:#f5f3ff;text-align:center;border-bottom:2px solid #e8d9ff}' +
    '#sumv .sf button{font:inherit;font-size:14px;font-weight:800;border:2px solid #d9c2fb;background:#fff;color:#2a1650;border-radius:20px;padding:5px 11px;margin:3px}' +
    '#sumv .sf button.on{background:#7b2ff7;border-color:#7b2ff7;color:#fff}' +
    '#sumv iframe{-webkit-flex:1;flex:1;width:100%;border:0}';
  document.head.appendChild(css);

  var waits = [];
  function need(cb) {
    if (window.ESSAY) return cb();
    waits.push(cb);
    if (waits.length > 1) return;
    var s = document.createElement('script');
    s.src = '../teacher/essay.js';
    s.onload = s.onerror = function () { var w = waits; waits = []; w.forEach(function (f) { f(); }); };
    document.body.appendChild(s);
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function num(name) { return (String(name).match(/^\d+\.\d+/) || [''])[0]; }
  function nameOf(name) { return String(name).replace(/\.html?$/i, ''); }
  function uOf(name) { return parseInt(name, 10) || 0; }
  var REV = /مراجعة|ليلة الامتحان|أسئلة الكتاب المدرسي/;

  // مصادر السؤال (للفلتر)
  var EXT = /الأضواء|سلاح التلميذ|كتاب الامتحان|امتحانات المحافظات|تراكمي/;
  var SCH = /التقييمات|الكتاب المدرسي|اختبر نفسك|التقييم الأسبوعي|اختبار الدرس|أنشطة الدرس/;
  // ٣ اختيارات بس: الكل (فيه أسئلة الكتب الخارجية كمان)، كتاب التقييمات، المدرسة والأسئلة المهمة
  var FIL = [['', '📋 الكل'], ['t', '📘 كتاب التقييمات'], ['i', '🏫 المدرسة والأسئلة المهمة']];
  function has(x, re) { for (var i = 0; i < x.src.length; i++) if (re.test(x.src[i])) return true; return false; }
  function ok(x, f) { return !f || (f === 't' ? x.taq : (x.imp || x.book || has(x, SCH))); }

  // sc = {title, nums} أو {title, full:true}؛ filter = لو فيه فلتر المصادر
  var view = null;
  function open(sc) {
    close(true);
    view = el('div'); view.id = 'sumv';
    var bar = el('div', 'sbar'), back = el('button', null, '➡ رجوع'), t = el('b', null, '⏳ بجهّز التلخيص…');
    back.type = 'button';
    back.onclick = function () { if (history.state && history.state.sum) history.back(); else close(); };
    bar.appendChild(back); bar.appendChild(t); view.appendChild(bar);
    // PDF جاهز للتحميل (لوجو علامة مائية + ترويسة وتذييل + أرقام الصفحات)
    var pb = el('button', null, '📄 PDF'), cur = null; pb.type = 'button'; pb.style.display = 'none';
    pb.onclick = function () {
      if (!cur || !cur.list.length || pb.disabled) return;
      pb.disabled = true; pb.textContent = '⏳ PDF';
      window.ESSAY.pdf(cur.title, cur.sub, cur.list, function (b) {
        pb.disabled = false; pb.textContent = '📄 PDF';
        if (!b) { alert('ما قدرتش أعمل PDF على الجهاز ده. دوس «🖨️ اطبع / PDF» واختار «حفظ كـ PDF».'); return; }
        try {
          if (window.navigator.msSaveBlob) return window.navigator.msSaveBlob(b, cur.title + '.pdf');
          var u = URL.createObjectURL(b), a = document.createElement('a');
          a.href = u; a.download = cur.title + '.pdf'; document.body.appendChild(a); a.click();
          setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(u); }, 5000);
        } catch (e) { alert('ما قدرتش أنزّل الملف. دوس «🖨️ اطبع / PDF».'); }
      }, cur.info);
    };
    bar.appendChild(pb);
    var fb = null;
    if (sc.filter) {
      fb = el('div', 'sf');
      FIL.forEach(function (p) {
        var b = el('button', p[0] === (sc.f || '') ? 'on' : '', p[1]); b.type = 'button';
        b.onclick = function () { sc.f = p[0]; var bs = fb.querySelectorAll('button'); for (var i = 0; i < bs.length; i++) bs[i].className = bs[i] === b ? 'on' : ''; draw(); };
        fb.appendChild(b);
      });
      view.appendChild(fb);
    }
    var fr = el('iframe'); view.appendChild(fr);
    document.body.appendChild(view);
    var all = null;
    function draw() {
      var list = all.filter(function (x) { return ok(x, sc.f); });
      var fl = sc.f ? ' • ' + FIL.filter(function (p) { return p[0] === sc.f; })[0][1].replace(/^\S+\s/, '') : '';
      t.textContent = sc.title + ' (' + list.length + ' سؤال)';
      cur = { title: sc.title, sub: (sc.sub || GN) + fl, list: list, info: sc.info };
      pb.style.display = list.length && window.ESSAY.pdf ? '' : 'none';
      var d = fr.contentWindow.document;
      d.open();
      d.write(window.ESSAY.doc(sc.title, (sc.sub || GN) + fl, list, sc.info));
      d.close();
    }
    need(function () {
      var E = window.ESSAY;
      if (!E) { t.textContent = 'ما قدرتش أجهّز التلخيص. افتح النت مرة وارجع.'; return; }
      E.load(window.GRADE, function (d) {
        if (!view || !view.parentNode) return;
        if (!d) { t.textContent = 'بنك الأسئلة لسه ما نزلش. افتح النت مرة وارجع.'; return; }
        all = sc.full ? E.pick(E.essential(d.lib), null) : E.pick(d.lib, sc.nums);
        if (fb) { var bs = fb.querySelectorAll('button'); FIL.forEach(function (p, i) { if (p[0] && !all.filter(function (x) { return ok(x, p[0]); }).length) bs[i].style.display = 'none'; }); }
        // ملخص الدرس: «أهم المعلومات» من ملف الدرس نفسه (المحفوظ على الموبايل)
        if (sc.file && E.lessonInfo && sc.info === undefined) {
          sc.info = [];
          try {
            var x = new XMLHttpRequest(); x.open('GET', 'lessons/' + encodeURIComponent(sc.file), true);
            x.onload = function () { if (x.status === 200) sc.info = E.lessonInfo(x.responseText); if (view && view.parentNode) draw(); };
            x.onerror = function () { if (view && view.parentNode) draw(); };
            x.send(); return;
          } catch (e) {}
        }
        draw();
      });
    });
  }
  function close(quiet) { if (view && view.parentNode) view.parentNode.removeChild(view); view = null; }

  function unitSc(u, uname, list) {
    var nums = {};
    list.forEach(function (l) { var n = nameOf(l.name); if (uOf(n) === u && !REV.test(n) && num(n)) nums[num(n)] = 1; });
    return { title: 'تلخيص ' + String(uname).replace(/^[^؀-ۿ]+/, ''), nums: nums, filter: true };
  }
  function fullSc() { return { title: 'تلخيص المنهج بالكامل', sub: GN + ' • أهم الأسئلة المقالية وإجاباتها النموذجية', full: true, filter: true }; }
  var LIST = [];
  window.SUMX = {
    // الـ ٣ مداخل جوه كارت الدرس
    row: function (l, go) {
      var r = el('span', 'lx'), n = nameOf(l.name);
      [['p', '📖 شرح الدرس'], ['g', '🎮 التدريبات'], ['s', '📝 التلخيص']].forEach(function (p) {
        var b = el('span', null, p[1]);
        b.onclick = function (e) {
          if (e) { e.stopPropagation(); e.preventDefault(); }
          if (p[0] !== 's') return go(p[0]);
          if (/مراجعة الكتاب|ليلة الامتحان|أسئلة الكتاب المدرسي/.test(n)) return open(fullSc());
          if (/مراجعة الوحدة/.test(n)) return open(unitSc(uOf(n), 'الوحدة ' + uOf(n), LIST));
          var o = {}; o[num(n)] = 1;
          open({ title: 'تلخيص الدرس: ' + n.replace(/^[\d.]+\s*/, ''), nums: o, filter: true, file: l.name });
        };
        r.appendChild(b);
      });
      return r;
    },
    unitBtn: function (u, uname, list) {
      LIST = list;
      var b = el('div', 'sumb', '📝 تلخيص ' + String(uname).replace(/^[^؀-ۿ]+/, '').split(':')[0]);
      b.onclick = function () { open(unitSc(u, uname, list)); };
      return b;
    },
    fullBtn: function () {
      var b = el('div', 'sumb all', '📚 تلخيص المنهج بالكامل');
      b.onclick = function () { open(fullSc()); };
      return b;
    }
  };
  need(function () {});
  if (window.SCHOOL_RENDER) window.SCHOOL_RENDER();
})();

/* © 2026 مستر شريف حشيش — جميع الحقوق محفوظة. ممنوع النسخ أو التعديل أو إعادة الاستخدام أو النشر بدون إذن كتابي من مستر شريف حشيش. */
/* ورقة امتحان بمواصفات ٢٠٢٧ (الدراسات الاجتماعية • رابعة وخامسة وسادسة ابتدائي • الترم الأول).
   ٣٠ درجة • ساعة ونصف • ٤ أسئلة إجبارية (٧ + ٨ + ٧ + ٨) • كل سؤال: (أ) موضوعي و(ب) مقالي • فيها قراءة خريطة.
   الأسئلة من بنك الصف (qbank.json)، وأسئلة كتاب التقييمات الأول، ومن غير أسئلة الأرقام والتواريخ والإحصائيات (مش أهداف اختبارية).
   بيستخدمه: برنامج الطلاب (ملف الطالب / الشاشة) وتطبيق الطالب (امتحان ولي الأمر). ES5 */
(function () {
  'use strict';
  // درجات كل وحدة من جدول المواصفات
  var SPEC = {
    g4: { n: 'الرابع', u: [9, 10, 11] },
    g5: { n: 'الخامس', u: [12, 10, 8] },
    g6: { n: 'السادس', u: [11, 10, 9] }
  };
  // أجزاء الورقة: السؤال، الجزء، نوع الأسئلة، عددها، درجة كل واحد
  var PARTS = [
    { n: 1, p: 'أ', c: 'mc1', k: 4, m: 1, h: 'اختر الإجابة الصحيحة مما بين القوسين:' },
    { n: 1, p: 'ب', c: 'rem', k: 3, m: 1, h: 'أجب عما يأتي:' },
    { n: 2, p: 'أ', c: 'tf', k: 4, m: 1, h: 'ضع علامة (✓) أمام العبارة الصحيحة، وعلامة (✗) أمام العبارة الخطأ مع تصويب الخطأ:' },
    { n: 2, p: 'ب', c: 'why', k: 2, m: 2, h: 'أجب عما يأتي:' },
    { n: 3, p: 'أ', c: 'map', k: 4, m: 1, h: 'من خلال دراستك للخريطة أجب:' },
    { n: 3, p: 'ب', c: 'app', k: 3, m: 1, h: 'أجب عما يأتي:' },
    { n: 4, p: 'أ', c: 'mc2', k: 4, m: 1, h: 'اختر الإجابة الصحيحة مما بين القوسين:' },
    { n: 4, p: 'ب', c: 'hi', k: 2, m: 2, h: 'أجب عما يأتي:' }
  ];
  // لو النوع ده خلص: نجيب من اللي بعده
  var FALL = {
    mc1: ['mc1', 'mc2', 'map'], mc2: ['mc2', 'mc1', 'map'], tf: ['tf', 'tfm'],
    map: ['map', 'mapx', 'mc1', 'mc2'],
    rem: ['rem', 'why', 'app', 'hi'], why: ['why', 'app', 'rem', 'hi'], app: ['app', 'why', 'hi', 'rem'], hi: ['hi', 'app', 'why', 'rem']
  };
  var QN = ['', 'الأول', 'الثاني', 'الثالث', 'الرابع'];
  var MIN = /التقييم الأسبوعي|امتحانات المحافظات|الكتاب المدرسي|اختبار الدرس|اختبر نفسك|أنشطة الدرس|اختبار تراكمي/;

  function dg(x) { return String(x == null ? '' : x).replace(/[٠-٩]/g, function (c) { return String(c.charCodeAt(0) - 1632); }); }
  function norm(s) { return String(s).replace(/[ً-ْٰـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[^ء-ي0-9a-z]+/g, ''); }
  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  function shuf(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  // أسئلة الأرقام والتواريخ والإحصائيات: المواصفات بتقول مش أهداف اختبارية
  function numQ(k, t, a) {
    t = dg(t); a = dg(a);
    if (/(في|فى) (اي|أي|اى|أى) (سنة|سنه|عام|قرن)|(سنة|سنه|عام) كام|(^|[^ء-ي])(متى|متي)([^ء-ي]|$)|كم (عدد|سنة|سنه|عاما|عامًا|يبلغ|تبلغ|مساحة|طول|نسبة|درجة)|ما (تاريخ|سنة|عام) |بلغ عدد|بلغت نسبة|يبلغ عدد|تبلغ مساحة/.test(t)) return true;
    if (/[%٪]|مليون|مليار|ألف (نسمة|كم|طن|فدان|متر)/.test(t + ' ' + a)) return true;
    if (k === 't') return /(عام|سنة|سنه)\s*\d{3,4}|\d{3,4}\s*(م|ق\s?\.?\s?م|هـ)(?![ء-ي])|\d{2,}/.test(t) || /\d{2,}/.test(a);
    if (k === 'm') return /\d/.test(a) && a.replace(/[\d\s.,،()\-–]|عام|سنة|سنه|ق\.?\s?م|هـ|م(?![ء-ي])|كم|درجة|°/g, '').length < 6;
    if (k === 'e') return /\d/.test(a) && a.replace(/[\d\s.,،()\-–]|عام|سنة|ق\.?\s?م|هـ|م(?![ء-ي])/g, '').length < 8;
    return false;
  }
  // أسئلة محتاجة صورة أو شكل الطالب مش شايفه
  function picQ(t) { return /^\s*لغز|الصورة|صورة|الشكل|الرسم البياني|الجدول المقابل|المقابل|صماء|التي أمامك|الموضح/.test(t); }
  function isMap(t) { if (/خريط[ةه] (ذهني|مفاهيم)/.test(t)) return false; return /^\s*خريط/.test(t) || /على الخريطة|الخريطة (المرسومة|التي)|خريطة (مصر|الوطن|العالم|إفريقيا|افريقيا|قارة)/.test(t); }

  function essayCls(t) {
    var h = t.replace(/^[\s\-–•.0-9()«»"]+/, '');
    if (/قارن|الفرق بين|ما الفرق|وجه الشبه|أوجه الشبه|وجه الاختلاف|أوجه الاختلاف|التشابه والاختلاف|رأيك|اقترح|مقترح|واجبك|واجبنا|كيف يمكن|كيف تساعد|كيف تحافظ|أثبت صحة|أيد|أيّد|الدروس المستفادة|ماذا لو|حدد مدى|تقييمك|قيّم/.test(h)) return 'hi';
    if (/النتائج|يترتب|ماذا يحدث|ما أثر|الأثر|العلاقة|استنتج|توقع/.test(h)) return 'app';
    if (/بم تفسر|بمَ تفسر|بما تفسر|علل|علّل|(^|\s)فسر|فسّر|لماذا|ما أسباب|ما السبب|دلل|دلّل|برهن/.test(h)) return 'why';
    return 'rem';
  }

  // كل أسئلة الصف بشكل واحد
  function pool(qb, g) {
    var out = [], seen = {}, B = (qb && qb.B) || [], ev = B.indexOf('كتاب التقييمات');
    ((qb && qb.L) || []).forEach(function (l) {
      var les = (String(l.t).match(/^\d+\.\d+/) || [''])[0];
      if (!les) return;
      var u = +les.split('.')[0];
      (l.q || []).forEach(function (q) {
        var k = q[0], t = String(q[2] || '').replace(/^\s+|\s+$/g, '');
        if (!t || (k !== 'm' && k !== 't' && k !== 'e')) return;
        var src = [].concat(q[1]), srcT = src.map(function (i) { return B[i] || ''; }).join(' • ');
        var ans = k === 'm' ? (q[3] || [])[0] : k === 't' ? (q[4] || '') : [].concat(q[4] || []).join(' ');
        if (k === 'm' && (!q[3] || q[3].length < 2)) return;
        if (k === 'e' && !String(ans).replace(/\s/g, '')) return;
        if (numQ(k, t, ans) || picQ(t)) return;
        var mp = isMap(t), cls;
        if (k === 'm') cls = mp ? 'map' : t.length < 70 ? 'mc1' : 'mc2';
        else if (k === 't') cls = mp ? 'tfm' : 'tf';
        else cls = essayCls(t);
        var key = les + '|' + k + '|' + hash(norm(t));
        var st = ev >= 0 && src.indexOf(ev) >= 0;
        var d = seen[key];
        if (d) { if (st) d.st = true; d.ns++; return; }
        var it = { key: key, les: les, u: u, k: k, cls: cls, mp: mp && k !== 'e', t: t, st: st, min: MIN.test(srcT), ns: src.length, len: t.length };
        if (k === 'm') it.o = q[3].slice();
        else if (k === 't') { it.a = q[3] ? 1 : 0; it.c = q[4] || ''; }
        else it.p = [].concat(q[4] || []);
        seen[key] = it; out.push(it);
      });
    });
    out.forEach(function (it) { if (it.k === 't' && it.cls === 'tfm') it.cls = 'mapx'; if (it.k === 'm' && it.cls === 'map') { /* map */ } });
    return out;
  }

  // ورقة امتحان: opt.les = أرقام الدروس (["1.1","1.2"]) أو فاضي = المنهج كله، opt.avoid = أسئلة نزلت قبل كده
  function make(qb, g, opt) {
    opt = opt || {};
    var P = pool(qb, g), avoid = opt.avoid || {}, used = {}, full = !(opt.les && opt.les.length);
    if (!full) P = P.filter(function (it) { return opt.les.indexOf(it.les) >= 0; });
    if (!P.length) return null;
    var spec = SPEC[g] || { u: [10, 10, 10] }, units = [1, 2, 3];
    var have = {}; P.forEach(function (it) { have[it.u] = 1; });
    var left = {}, tot = 0;
    units.forEach(function (u, i) { if (have[u]) { left[u] = spec.u[i] || 0; tot += left[u]; } });
    var lesN = {};
    function score(it, c) {
      var s = (it.st ? 100 : 0) + (it.min ? 30 : 0) + Math.min(it.ns, 4) * 4 + Math.random() * 25;
      if (avoid[it.key]) s -= 1000;
      if (c === 'mc1') s -= it.len / 15;
      if (c === 'mc2' || c === 'hi') s += it.len / 25;
      s -= (lesN[it.les] || 0) * 12;
      return s;
    }
    var strict = true;
    function cands(cls, u) {
      return P.filter(function (it) { return !used[it.key] && !(strict && avoid[it.key]) && (it.cls === cls || (cls === 'map' && it.mp && it.k === 'm') || (cls === 'mapx' && it.mp)) && (!u || it.u === u); });
    }
    function pickOne(part) {
      var fl = FALL[part.c], i, u, c, best = null;
      for (i = 0; i < fl.length && !best; i++) {
        c = fl[i];
        if (full) {
          // الوحدة اللي لسه ليها درجات أكتر الأول
          var us = units.filter(function (x) { return left[x] != null; }).sort(function (a, b) { return (left[b] - left[a]) || (Math.random() - 0.5); });
          for (var j = 0; j < us.length && !best; j++) {
            u = us[j];
            if (left[u] < part.m && j < us.length - 1 && left[us[j + 1]] >= part.m) continue;
            var a = cands(c, u);
            if (a.length) best = top(a, c);
          }
        } else {
          var a2 = cands(c, 0);
          if (a2.length) best = top(a2, c);
        }
      }
      if (!best && strict) { strict = false; best = pickOne(part); strict = true; return best; }
      if (!best) return null;
      used[best.key] = 1;
      lesN[best.les] = (lesN[best.les] || 0) + 1;
      if (full && left[best.u] != null) left[best.u] -= part.m;
      return best;
    }
    function top(a, c) { var b = null, bs = -1e9; a.forEach(function (it) { var s = score(it, c); if (s > bs) { bs = s; b = it; } }); return b; }
    // الأجزاء الأصعب الأول عشان تلاقي أسئلتها (الخريطة والمقالي)، وبعدين الترتيب بتاع الورقة
    var order = [4, 7, 3, 5, 1, 0, 2, 6], got = [];
    order.forEach(function (pi) {
      var part = PARTS[pi], arr = [];
      for (var n = 0; n < part.k; n++) { var it = pickOne(part); if (it) arr.push(it); }
      got[pi] = arr;
    });
    var parts = [], keys = [], ev = 0, all = 0, mapN = 0;
    PARTS.forEach(function (part, pi) {
      // من السهل للصعب جوه كل جزء
      var arr = got[pi].slice().sort(function (a, b) { return a.len - b.len; });
      var isMapP = part.c === 'map' && arr.length && arr.every(function (x) { return x.mp; });
      var items = arr.map(function (it) {
        keys.push(it.key); all++; if (it.st) ev++; if (it.mp) mapN++;
        var o = { k: it.k, t: it.t, st: it.st ? 1 : 0, les: it.les, key: it.key, m: part.m };
        if (it.k === 'm') { var ok = it.o[0], sh = shuf(it.o); o.o = sh; o.ci = sh.indexOf(ok); }
        else if (it.k === 't') { o.a = it.a; o.c = it.c; }
        else o.p = it.p;
        return o;
      });
      parts.push({ n: part.n, p: part.p, h: part.c === 'map' && !isMapP ? 'اختر الإجابة الصحيحة مما بين القوسين:' : part.h, m: part.m, it: items });
    });
    var qs = [];
    [1, 2, 3, 4].forEach(function (n) {
      var ps = parts.filter(function (x) { return x.n === n; }), mk = 0;
      ps.forEach(function (x) { mk += x.m * x.it.length; });
      qs.push({ n: n, t: 'السؤال ' + QN[n], m: mk, parts: ps });
    });
    var total = 0; qs.forEach(function (q) { total += q.m; });
    return { g: g, full: full, les: full ? [] : opt.les.slice(), qs: qs, total: total, keys: keys, ev: ev, all: all, map: mapN,
      grade: SPEC[g] ? 'الصف ' + SPEC[g].n + ' الابتدائي' : '' };
  }

  // ورقتين أو أكتر من غير تكرار بينهم، ومن غير اللي نزل في المرات اللي فاتت (لحد ما الأسئلة تخلص)
  function makeMany(qb, g, list, hist) {
    var avoid = {}, out = [];
    (hist || []).forEach(function (k) { avoid[k] = 1; });
    list.forEach(function (o) {
      var p = make(qb, g, { les: o.les, avoid: avoid });
      if (p) { p.title = o.title || ''; p.keys.forEach(function (k) { avoid[k] = 1; }); }
      out.push(p);
    });
    return out;
  }

  window.PAPER27 = {
    SPEC: SPEC,
    has: function (g) { return !!SPEC[g]; },
    make: make,
    makeMany: makeMany,
    pool: pool,
    QN: QN,
    head: 'الزمن: ساعة ونصف • الدرجة: ٣٠ • أجب عن الأسئلة الأربعة'
  };
})();

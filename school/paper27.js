/* © 2026 مستر شريف حشيش — جميع الحقوق محفوظة. ممنوع النسخ أو التعديل أو إعادة الاستخدام أو النشر بدون إذن كتابي من مستر شريف حشيش. */
/* ورقة امتحان بمواصفات ٢٠٢٦/٢٠٢٧ (الدراسات الاجتماعية • الترم الأول).
   ابتدائي (رابعة وخامسة وسادسة): ٣٠ درجة • ساعة ونصف • ٤ أسئلة إجبارية (٧ + ٨ + ٧ + ٨) • كل سؤال: (أ) موضوعي و(ب) مقالي • فيها قراءة خريطة.
   إعدادي (بوكليت): ٣٠% اختيار من متعدد (أوله ٣ على الخريطة) و٧٠% مقال قصير • ساعتان • أولى وتانية ٣٠ درجة، وتالتة ٤٠ وتقسم على ٢ (زي النموذج الاسترشادي: ٢٨ سؤال).
   الأسئلة من بنك الصف (qbank.json)، وأسئلة كتاب التقييمات الأول، ومن غير أسئلة الأرقام والتواريخ والإحصائيات (مش أهداف اختبارية).
   بيستخدمه: برنامج الطلاب (ملف الطالب / الشاشة) وتطبيق الطالب (امتحان ولي الأمر). ES5 */
(function () {
  'use strict';
  // درجات كل وحدة من جدول المواصفات
  var SPEC = {
    g4: { n: 'الرابع', u: [9, 10, 11] },
    g5: { n: 'الخامس', u: [12, 10, 8] },
    g6: { n: 'السادس', u: [11, 10, 9] },
    m1: { n: 'الأول', st: 'الإعدادي', u: [8, 7, 10, 5], L: 'P30' },
    m2: { n: 'الثاني', st: 'الإعدادي', u: [6, 11, 8, 5], L: 'P30' },
    m3: { n: 'الثالث', st: 'الإعدادي', u: [10, 10, 10, 10], L: 'P40' }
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
  // الإعدادي (بوكليت): أنواع المقال القصير زي النموذج الاسترشادي بالظبط
  var A1 = 'اختر الإجابة الصحيحة مما بين أ، ب، ج، د:', AJ = 'أجب عما يأتي (مقال قصير):';
  var LAY = {
    P30: [
      { n: 1, p: 'أ', c: 'map', k: 4, m: 1, h: 'اختر الإجابة الصحيحة في ضوء قراءة الخريطة:' },
      { n: 1, p: 'ب', cs: ['why'], m: 2, h: AJ },
      { n: 1, p: 'ج', cs: ['what'], m: 1, h: 'أجب عما يأتي:' },
      { n: 2, p: 'أ', c: 'mc1', k: 3, m: 1, h: A1 },
      { n: 2, p: 'ب', cs: ['dll', 'res'], m: 2, h: AJ },
      { n: 2, p: 'ج', cs: ['def'], m: 1, h: 'أجب عما يأتي:' },
      { n: 3, p: 'أ', c: 'mc2', k: 3, m: 1, h: A1 },
      { n: 3, p: 'ب', cs: ['sug', 'rel'], m: 2, h: AJ },
      { n: 4, p: 'أ', cs: ['why', 'role', 'opn'], m: 2, h: AJ },
      { n: 4, p: 'ب', cs: ['cmp', 'lesson'], m: 1, h: 'أجب عما يأتي:' }
    ],
    P40: [
      { n: 1, p: 'أ', c: 'map', k: 4, m: 1, h: 'اختر الإجابة الصحيحة في ضوء قراءة الخريطة:' },
      { n: 1, p: 'ب', cs: ['why', 'what', 'res'], m: 2, h: AJ },
      { n: 2, p: 'أ', c: 'mc1', k: 3, m: 1, h: A1 },
      { n: 2, p: 'ب', cs: ['dll', 'role', 'res'], m: 2, h: AJ },
      { n: 2, p: 'ج', cs: ['lesson'], m: 1, h: 'أجب عما يأتي:' },
      { n: 3, p: 'أ', c: 'mc2', k: 3, m: 1, h: A1 },
      { n: 3, p: 'ب', cs: ['sug', 'what', 'rel'], m: 2, h: AJ },
      { n: 3, p: 'ج', cs: ['def'], m: 1, h: 'أجب عما يأتي:' },
      { n: 4, p: 'أ', c: 'mc1', k: 3, m: 1, h: A1 },
      { n: 4, p: 'ب', cs: ['why', 'role', 'opn'], m: 2, h: AJ },
      { n: 4, p: 'ج', cs: ['cmp'], m: 1, h: 'أجب عما يأتي:' }
    ]
  };
  // لو النوع ده خلص: نجيب من اللي بعده
  var FALL = {
    dll: ['dll', 'why', 'res', 'rem'], what: ['what', 'res', 'rel', 'why'], res: ['res', 'what', 'rel', 'why'],
    rel: ['rel', 'res', 'cmp', 'why'], cmp: ['cmp', 'rel', 'def', 'rem'], role: ['role', 'lesson', 'sug', 'opn', 'rem'], lesson: ['lesson', 'role', 'opn', 'def', 'rem'],
    sug: ['sug', 'opn', 'role', 'rem'], opn: ['opn', 'sug', 'role', 'rem'], def: ['def', 'rem', 'cmp'],
    mc1: ['mc1', 'mc2', 'map'], mc2: ['mc2', 'mc1', 'map'], tf: ['tf', 'tfm'],
    map: ['map', 'mapx', 'mc1', 'mc2'],
    rem: ['rem', 'why', 'app', 'hi'], why: ['why', 'app', 'dll', 'res', 'rem', 'hi'], app: ['app', 'why', 'hi', 'rem'], hi: ['hi', 'app', 'why', 'rem']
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

  function prepCls(t) {
    var h = t.replace(/^[\s\-–•.0-9()«»"]+/, '');
    if (/^\s*(أكمل|اكمل)|\.{4,}|…/.test(h)) return 'fill'; // أكمل مش مقال قصير: آخر حاجة
    if (/ما المقصود|المقصود ب|عرّف|عرف |ما معنى|مفهوم/.test(h)) return 'def';
    if (/ماذا يحدث|ماذا لو|ماذا يترتب (لو|إذا)/.test(h)) return 'what';
    if (/العلاقة بين|ما العلاقة|وضح العلاقة/.test(h)) return 'rel';
    if (/قارن|الفرق بين|ما الفرق|وجه الشبه|أوجه الشبه|وجه الاختلاف|أوجه الاختلاف|التشابه/.test(h)) return 'cmp';
    if (/المستفاد|الدروس المستفادة|العبرة|الدرس الذي نتعلمه/.test(h)) return 'lesson';
    if (/الدور الإيجابي|الدور الايجابي|حدد دور|ما دور|وضح دور|الدور الذي/.test(h)) return 'role';
    if (/اقترح|مقترح|كيف يمكن|كيف تحافظ|كيف تساعد|واجبك|واجبنا|حلول/.test(h)) return 'sug';
    if (/رأيك|عبر عن|عبّر عن|أيد|أيّد|تقييمك|قيّم|ما موقفك/.test(h)) return 'opn';
    if (/^\s*(دلل|دلّل)|برهن|أثبت صحة|ما الدليل/.test(h)) return 'dll';
    if (/النتائج|يترتب|ما أثر|الأثر|آثار|ما نتيجة/.test(h)) return 'res';
    if (/بم تفسر|بمَ تفسر|بما تفسر|علل|علّل|(^|\s)فسر|فسّر|لماذا|ما أسباب|ما السبب|ما سبب/.test(h)) return 'why';
    return 'rem';
  }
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
        else cls = /^m/.test(g) ? prepCls(t) : essayCls(t);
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
    if (/^m/.test(g)) out = out.concat(tfMc(out));
    return out;
  }
  // الإعدادي مفيهوش صح وغلط، وأسئلة الاختيار في البنك قليلة: من عبارات الصح والغلط بتاعة نفس الدرس
  // بيتعمل «أي العبارات الآتية صحيحة؟» (عبارة صح + ٣ غلط) و«أي العبارات الآتية خطأ؟» (عبارة غلط + ٣ صح)،
  // وبيتستخدموا بعد أسئلة الاختيار الأصلية
  function tfMc(P) {
    var by = {}, add = [];
    P.forEach(function (it) { if (it.k === 't' && it.cls === 'tf' && it.t.length < 150) { var b = by[it.les] || (by[it.les] = { T: [], F: [] }); (it.a ? b.T : b.F).push(it); } });
    function three(a, not) { var c = a.filter(function (x) { return x !== not; }), o = []; while (o.length < 3 && c.length) o.push(c.splice(Math.floor(Math.random() * c.length), 1)[0].t); return o; }
    Object.keys(by).forEach(function (l) {
      var b = by[l];
      [[b.T, b.F, 'صحيحة', 'gt'], [b.F, b.T, 'خطأ', 'gf']].forEach(function (z) {
        if (z[1].length < 3) return;
        z[0].forEach(function (it) {
          add.push({ key: l + '|' + z[3] + '|' + hash(norm(it.t)), les: l, u: it.u, k: 'm', cls: 'mc2', mp: false, gen: 1,
            t: 'أي العبارات الآتية ' + z[2] + '؟', o: [it.t].concat(three(z[1])), st: it.st, min: it.min, ns: it.ns, len: 90 });
        });
      });
    });
    return add;
  }

  /* ---------- سؤال الخريطة: خريطة مرسومة عليها أرقام (الخرايط من teacher/maps، Natural Earth ملكية عامة) ---------- */
  var MB = {
    egypt: { b: [24, 37.5, 21.5, 32.2], t: 'مصر' },
    arab: { b: [-18, 60, -2, 38.5], t: 'الوطن العربي' },
    world: { b: [-180, 180, -58, 82], t: 'العالم' },
    africa: { b: [-19, 53, -36, 38], t: 'قارة إفريقيا' },
    asiaeu: { b: [-25, 150, -11, 75], t: 'آسيا وأوروبا' },
    america: { b: [-168, -30, -56, 75], t: 'الأمريكتين' }
  };
  // [الاسم، خط الطول، دائرة العرض، كلمات البحث، نص القطر بالدرجات (للأماكن الكبيرة)، المجموعة]
  // المجموعة: w مسطحات مائية • l تضاريس • c مدن ومحافظات وآثار • n دول • k قارات
  var PL = {
    egypt: [
      ['نهر النيل', 30.95, 28.0, 'النيل', 0, 'w'], ['البحر المتوسط', 28.5, 31.85, 'المتوسط', 1.5, 'w'], ['البحر الأحمر', 35.6, 25.0, 'البحر الاحمر', 1.5, 'w'],
      ['قناة السويس', 32.35, 30.55, 'قناه السويس', 0, 'w'], ['خليج السويس', 32.95, 29.2, 'خليج السويس', 0, 'w'], ['خليج العقبة', 34.72, 28.75, 'خليج العقبه', 0, 'w'],
      ['بحيرة ناصر', 32.6, 22.95, 'بحيره ناصر', 0.6, 'w'], ['بحيرة المنزلة', 32.0, 31.25, 'المنزله', 0, 'w'], ['بحيرة البردويل', 33.2, 31.12, 'البردويل', 0, 'w'],
      ['شبه جزيرة سيناء', 33.8, 29.9, 'سيناء', 1.7, 'l'], ['منخفض القطارة', 27.4, 29.6, 'القطاره', 1, 'l'], ['واحة سيوة', 25.5, 29.2, 'سيوه', 0, 'l'],
      ['الواحات الخارجة', 30.55, 25.4, 'الخارجه', 0, 'l'], ['الواحات الداخلة', 29.0, 25.55, 'الداخله', 0, 'l'], ['واحة الفرافرة', 27.95, 27.05, 'الفرافره', 0, 'l'],
      ['الواحات البحرية', 28.9, 28.3, 'الواحات البحريه', 0, 'l'], ['منخفض الفيوم', 30.7, 29.35, 'الفيوم|قارون', 0, 'l'], ['دلتا النيل', 31.0, 30.85, 'الدلتا', 0.9, 'l'],
      ['جبل سانت كاترين', 33.95, 28.5, 'كاترين', 0, 'l'], ['هضبة الجلف الكبير', 25.7, 23.3, 'الجلف', 0.8, 'l'], ['الصحراء الغربية', 27.0, 26.0, 'الصحراء الغربيه', 3.5, 'l'],
      ['الصحراء الشرقية', 33.3, 26.8, 'الصحراء الشرقيه', 1.6, 'l'], ['جزيرة شدوان', 33.98, 27.5, 'شدوان', 0, 'l'],
      ['القاهرة', 31.24, 30.05, 'القاهره', 0, 'c'], ['الإسكندرية', 29.9, 31.2, 'الاسكندريه', 0, 'c'], ['أسوان', 32.9, 24.1, 'اسوان', 0, 'c'],
      ['الأقصر', 32.64, 25.7, 'الاقصر|طيبه', 0, 'c'], ['بورسعيد', 32.3, 31.26, 'بورسعيد|بور سعيد', 0, 'c'], ['التل الكبير', 31.95, 30.53, 'التل الكبير', 0, 'c'], ['دمياط', 31.81, 31.42, 'دمياط', 0, 'c'], ['كفر الدوار', 30.13, 31.13, 'كفر الدوار', 0, 'c'], ['السويس', 32.55, 29.97, 'مدينه السويس|محافظه السويس', 0, 'c'],
      ['محافظة مطروح', 27.2, 30.9, 'مطروح', 0, 'c'], ['محافظة الوادي الجديد', 28.3, 24.2, 'الوادي الجديد', 0, 'c'], ['أبو سمبل', 31.6, 22.35, 'ابو سمبل', 0, 'c'],
      ['السد العالي', 32.88, 23.97, 'السد العالي', 0, 'c'], ['منف', 31.25, 29.85, 'منف', 0, 'c'], ['رشيد', 30.42, 31.4, 'رشيد', 0, 'c'],
      ['السودان', 30.5, 21.9, 'السودان', 1, 'n'], ['ليبيا', 24.6, 27.0, 'ليبيا', 1, 'n'], ['فلسطين', 34.75, 31.15, 'فلسطين|غزه', 0, 'n'], ['السعودية', 36.8, 27.6, 'السعوديه', 1, 'n']
    ],
    arab: [
      ['الخليج العربي', 51.3, 27.0, 'الخليج العربي', 1.5, 'w'], ['البحر الأحمر', 38.6, 20.2, 'البحر الاحمر', 2, 'w'], ['البحر المتوسط', 18.0, 34.0, 'المتوسط', 5, 'w'],
      ['المحيط الأطلنطي', -13.5, 31.5, 'الاطلنطي|الاطلسي', 4, 'w'], ['المحيط الهندي', 57.0, 5.0, 'الهندي', 5, 'w'], ['بحر العرب', 59.0, 15.5, 'بحر العرب', 2, 'w'],
      ['خليج عدن', 48.0, 12.4, 'خليج عدن', 1, 'w'], ['مضيق باب المندب', 43.4, 12.6, 'باب المندب', 0, 'w'], ['مضيق هرمز', 56.5, 26.6, 'هرمز', 0, 'w'],
      ['مضيق جبل طارق', -5.6, 35.95, 'جبل طارق', 0, 'w'], ['قناة السويس', 32.35, 30.6, 'قناه السويس', 0, 'w'], ['نهر النيل', 32.6, 25.3, 'النيل', 0, 'w'],
      ['نهر دجلة', 43.2, 36.2, 'دجله', 0, 'w'], ['نهر الفرات', 40.3, 35.2, 'الفرات', 0, 'w'],
      ['جبال أطلس', 2.5, 34.3, 'اطلس', 3, 'l'], ['صحراء الربع الخالي', 50.0, 19.8, 'الربع الخالي', 3, 'l'], ['الصحراء الكبرى', 11.0, 24.0, 'الصحراء الكبري', 9, 'l'],
      ['شبه الجزيرة العربية', 44.0, 24.5, 'شبه الجزيره العربيه', 9, 'l'],
      ['مكة المكرمة', 39.83, 21.42, 'مكه', 0, 'c'], ['المدينة المنورة', 39.6, 24.47, 'المدينه المنوره|يثرب', 0, 'c'], ['بغداد', 44.36, 33.31, 'بغداد', 0, 'c'],
      ['دمشق', 36.3, 33.5, 'دمشق', 0, 'c'], ['القدس', 35.23, 31.78, 'القدس|بيت المقدس', 0, 'c'], ['القاهرة', 31.24, 30.05, 'القاهره', 0, 'c'],
      ['القيروان', 10.1, 35.68, 'القيروان', 0, 'c'], ['الكوفة', 44.4, 32.0, 'الكوفه', 0, 'c'], ['البصرة', 47.8, 30.5, 'البصره', 0, 'c'], ['الطائف', 40.4, 21.27, 'الطائف', 0, 'c'],
      ['مصر', 28.5, 26.5, 'مصر', 5, 'n'], ['السودان', 30.0, 15.0, 'السودان', 6, 'n'], ['ليبيا', 17.0, 27.5, 'ليبيا', 6, 'n'],
      ['الجزائر', 2.0, 28.0, 'الجزائر', 7, 'n'], ['المغرب', -7.0, 31.0, 'المغرب', 3, 'n'], ['موريتانيا', -10.5, 20.0, 'موريتانيا', 4, 'n'], ['الصومال', 46.0, 6.5, 'الصومال', 4, 'n'],
      ['اليمن', 47.0, 15.8, 'اليمن', 3, 'n'], ['عمان', 56.5, 21.0, 'عمان', 3, 'n'], ['العراق', 43.5, 32.5, 'العراق', 3.5, 'n'], ['فلسطين', 35.0, 31.3, 'فلسطين', 0.6, 'n'],
      ['تونس', 9.5, 34.0, 'تونس', 1.5, 'n'], ['السعودية', 45.0, 24.0, 'السعوديه', 7, 'n']
    ],
    world: [
      ['قارة أستراليا', 134.0, -25.0, 'استراليا', 15, 'k'], ['قارة أمريكا الشمالية', -100.0, 45.0, 'امريكا الشماليه', 30, 'k'], ['قارة أمريكا الجنوبية', -60.0, -15.0, 'امريكا الجنوبيه', 20, 'k'],
      ['قارة إفريقيا', 20.0, 5.0, 'افريقيا', 30, 'k'], ['قارة آسيا', 90.0, 50.0, 'اسيا', 35, 'k'], ['قارة أوروبا', 15.0, 50.0, 'اوروبا', 12, 'k'], ['قارة أنتاركتيكا', 0.0, -55.0, 'انتاركتيكا|القطبيه الجنوبيه', 10, 'k'],
      ['المحيط الهادي', -150.0, 0.0, 'الهادي|الهادئ', 30, 'w'], ['المحيط الأطلنطي', -35.0, 20.0, 'الاطلنطي|الاطلسي', 20, 'w'], ['المحيط الهندي', 80.0, -20.0, 'الهندي', 20, 'w'],
      ['المحيط المتجمد الشمالي', 0.0, 78.0, 'المتجمد', 10, 'w'], ['قناة بنما', -79.7, 9.1, 'بنما', 0, 'w'], ['قناة السويس', 32.35, 30.6, 'قناه السويس', 0, 'w'],
      ['مصر', 29.0, 26.5, 'مصر', 5, 'n']
    ],
    africa: [
      ['نهر النيل', 31.0, 27.5, 'النيل', 0, 'w'], ['نهر الكونغو', 22.0, 1.6, 'الكونغو', 0, 'w'], ['نهر النيجر', -2.5, 16.6, 'النيجر', 0, 'w'],
      ['نهر الزمبيزي', 28.5, -16.6, 'الزمبيزي', 0, 'w'], ['نهر الأورانج', 20.0, -28.6, 'الاورانج', 0, 'w'], ['بحيرة فيكتوريا', 33.0, -1.0, 'فيكتوريا', 1.5, 'w'],
      ['بحيرة تنجانيقا', 29.7, -6.3, 'تنجانيقا', 0, 'w'], ['بحيرة تشاد', 14.0, 13.2, 'بحيره تشاد', 0, 'w'], ['بحيرة تانا', 37.3, 12.0, 'تانا', 0, 'w'],
      ['البحر المتوسط', 18.0, 34.5, 'المتوسط', 4, 'w'], ['البحر الأحمر', 38.5, 20.0, 'البحر الاحمر', 2, 'w'], ['المحيط الأطلنطي', -12.0, -5.0, 'الاطلنطي|الاطلسي', 6, 'w'],
      ['المحيط الهندي', 50.0, -8.0, 'الهندي', 6, 'w'], ['قناة موزمبيق', 41.0, -18.0, 'موزمبيق', 2, 'w'], ['خليج غينيا', 3.0, 2.0, 'خليج غينيا', 2, 'w'],
      ['مضيق جبل طارق', -5.6, 35.95, 'جبل طارق', 0, 'w'], ['مضيق باب المندب', 43.4, 12.6, 'باب المندب', 0, 'w'], ['قناة السويس', 32.35, 30.6, 'قناه السويس', 0, 'w'],
      ['جبل كليمنجارو', 37.35, -3.07, 'كليمنجارو', 0, 'l'], ['هضبة الحبشة', 39.0, 9.0, 'الحبشه', 2.5, 'l'], ['جبال أطلس', -5.0, 32.0, 'اطلس', 3, 'l'],
      ['جبال دراكنزبرج', 29.5, -29.5, 'دراكنزبرج', 1.5, 'l'], ['الصحراء الكبرى', 10.0, 23.5, 'الصحراء الكبري', 10, 'l'], ['صحراء كلهاري', 22.0, -23.0, 'كلهاري', 3, 'l'],
      ['صحراء ناميب', 15.0, -22.5, 'ناميب', 0, 'l'], ['جزيرة مدغشقر', 46.8, -19.5, 'مدغشقر', 2, 'l'], ['رأس الرجاء الصالح', 18.5, -34.3, 'الرجاء الصالح', 0, 'l'],
      ['هضبة البحيرات الاستوائية', 31.5, 1.5, 'البحيرات الاستوائيه|هضبه البحيرات', 2, 'l'], ['حوض الكونغو', 21.0, -1.5, 'حوض الكونغو', 3, 'l'],
      ['مصر', 29.0, 26.5, 'مصر', 4, 'n'], ['السودان', 30.0, 15.0, 'السودان|النوبه|كوش', 5, 'n'], ['إثيوبيا', 39.5, 8.0, 'اثيوبيا|اكسوم', 3, 'n'],
      ['ليبيا', 17.0, 27.0, 'ليبيا', 5, 'n'], ['تونس', 9.5, 34.0, 'تونس|قرطاج', 1, 'n'], ['المغرب', -7.0, 31.5, 'المغرب', 2.5, 'n'],
      ['مالي', -2.0, 17.5, 'مالي|تمبكتو', 4, 'n'], ['غانا', -1.0, 7.9, 'غانا', 1.5, 'n'], ['نيجيريا', 8.0, 9.5, 'نيجيريا', 3, 'n'],
      ['الصومال', 46.0, 6.0, 'الصومال|بلاد بونت|بونت', 3, 'n'], ['جنوب إفريقيا', 23.5, -32.0, 'جنوب افريقيا', 4, 'n'], ['الكونغو الديمقراطية', 24.0, -3.0, 'الكونغو الديمقراطيه', 4, 'n']
    ],
    asiaeu: [
      ['جبال الهيمالايا', 84.0, 28.6, 'الهيمالايا', 3, 'l'], ['جبال الأورال', 59.5, 58.0, 'الاورال', 3, 'l'], ['جبال الألب', 10.0, 46.3, 'الالب', 1.5, 'l'],
      ['هضبة التبت', 88.0, 33.0, 'التبت', 3, 'l'], ['صحراء جوبي', 105.0, 43.0, 'جوبي', 3, 'l'], ['هضبة الدكن', 77.5, 17.0, 'الدكن', 2, 'l'],
      ['شبه جزيرة اسكندنافيا', 15.0, 64.0, 'اسكندناف', 4, 'l'], ['شبه الجزيرة الإيطالية', 14.0, 42.3, 'ايطالي', 1.5, 'l'], ['شبه الجزيرة العربية', 45.0, 23.0, 'شبه الجزيره العربيه', 6, 'l'],
      ['سهول سيبيريا', 95.0, 63.0, 'سيبيريا', 10, 'l'], ['صحراء الربع الخالي', 50.0, 19.8, 'الربع الخالي', 3, 'l'],
      ['نهر الفولجا', 45.5, 50.0, 'الفولجا', 0, 'w'], ['نهر الدانوب', 22.0, 44.0, 'الدانوب', 0, 'w'], ['نهر اليانجتسي', 112.0, 30.3, 'اليانجتسي|يانجتسي', 0, 'w'],
      ['نهر هوانجهو', 108.0, 36.5, 'هوانجهو|هوانج هو|النهر الاصفر', 0, 'w'], ['نهر الجانج', 86.5, 25.3, 'الجانج', 0, 'w'], ['نهر السند', 69.0, 27.0, 'السند', 0, 'w'],
      ['نهر دجلة', 44.0, 35.0, 'دجله', 0, 'w'], ['نهر الفرات', 40.0, 35.5, 'الفرات', 0, 'w'], ['نهر الأوب', 67.0, 62.0, 'الاوب', 0, 'w'],
      ['بحر قزوين', 50.5, 42.0, 'قزوين', 2, 'w'], ['البحر الأسود', 34.0, 43.3, 'البحر الاسود', 2, 'w'], ['البحر المتوسط', 18.0, 35.0, 'المتوسط', 4, 'w'],
      ['بحر العرب', 64.0, 15.0, 'بحر العرب', 3, 'w'], ['خليج البنغال', 89.0, 15.0, 'البنغال', 3, 'w'], ['الخليج العربي', 51.3, 27.0, 'الخليج العربي', 1.5, 'w'],
      ['البحر الأحمر', 38.6, 20.2, 'البحر الاحمر', 2, 'w'], ['المحيط الهادي', 145.0, 20.0, 'الهادي|الهادئ', 8, 'w'], ['المحيط الهندي', 80.0, 0.0, 'الهندي', 8, 'w'],
      ['المحيط المتجمد الشمالي', 75.0, 74.0, 'المتجمد', 8, 'w'], ['المحيط الأطلنطي', -18.0, 45.0, 'الاطلنطي|الاطلسي', 5, 'w'], ['بحر البلطيق', 19.5, 57.0, 'البلطيق', 1.5, 'w'],
      ['بحر الشمال', 3.0, 56.0, 'بحر الشمال', 1.5, 'w'], ['بحيرة بيكال', 108.0, 53.5, 'بيكال|بايكال', 0, 'w'],
      ['الصين', 104.0, 33.0, 'الصين', 8, 'n'], ['الهند', 78.5, 22.5, 'الهند', 5, 'n'], ['اليابان', 138.5, 36.5, 'اليابان', 2, 'n'], ['اليونان', 22.0, 39.5, 'اليونان|الاغريق|اثينا|اسبرطه', 1.5, 'n'],
      ['إيطاليا', 12.5, 42.5, 'ايطاليا|روما|الرومان', 1.5, 'n'], ['العراق', 43.5, 33.0, 'العراق|بلاد الرافدين|بابل|سومر|اشور', 2.5, 'n'], ['اليمن', 47.0, 15.8, 'اليمن|سبا|معين|حمير|مارب', 2, 'n'],
      ['بلاد الشام', 37.0, 34.0, 'الشام|الفينيقي|فينيقيا', 1.5, 'n'], ['إيران', 54.0, 32.5, 'ايران|الفرس|فارس', 4, 'n'], ['روسيا', 90.0, 62.0, 'روسيا', 12, 'n'],
      ['فرنسا', 2.5, 46.5, 'فرنسا', 2, 'n'], ['إسبانيا', -4.0, 40.0, 'اسبانيا|الاندلس', 2, 'n'], ['السعودية', 45.0, 24.0, 'السعوديه|الحجاز', 5, 'n']
    ],
    america: [
      ['نهر المسيسبي', -91.1, 33.0, 'المسيسبي', 0, 'w'], ['نهر الأمازون', -60.0, -3.2, 'الامازون', 0, 'w'], ['نهر بارانا', -59.0, -30.0, 'بارانا|لابلاتا', 0, 'w'],
      ['نهر سانت لورانس', -71.5, 47.0, 'لورانس', 0, 'w'], ['البحيرات العظمى', -84.0, 45.0, 'البحيرات العظمي', 3, 'w'], ['خليج المكسيك', -90.0, 25.0, 'خليج المكسيك', 4, 'w'],
      ['البحر الكاريبي', -75.0, 15.0, 'الكاريبي', 4, 'w'], ['خليج هدسون', -85.0, 59.5, 'هدسون', 4, 'w'], ['قناة بنما', -79.7, 9.1, 'بنما', 0, 'w'],
      ['مضيق ماجلان', -70.5, -53.3, 'ماجلان', 0, 'w'], ['المحيط الأطلنطي', -40.0, 25.0, 'الاطلنطي|الاطلسي', 10, 'w'], ['المحيط الهادي', -125.0, 10.0, 'الهادي|الهادئ', 10, 'w'],
      ['المحيط المتجمد الشمالي', -150.0, 73.0, 'المتجمد', 8, 'w'],
      ['جبال روكي', -112.0, 45.0, 'روكي', 4, 'l'], ['جبال الأنديز', -70.5, -32.0, 'الانديز', 4, 'l'], ['جبال الأبلاش', -80.0, 38.0, 'الابلاش', 2, 'l'],
      ['هضبة البرازيل', -46.0, -14.0, 'هضبه البرازيل', 5, 'l'], ['السهول الوسطى', -99.0, 41.0, 'السهول الوسطي|البراري', 5, 'l'], ['صحراء أتاكاما', -69.5, -23.5, 'اتاكاما', 1.5, 'l'],
      ['حشائش البامبا', -62.5, -36.0, 'البامبا', 3, 'l'], ['جزيرة جرينلاند', -42.0, 72.0, 'جرينلاند', 8, 'l'], ['شبه جزيرة فلوريدا', -81.5, 28.0, 'فلوريدا', 1, 'l'],
      ['شبه جزيرة ألاسكا', -152.0, 64.0, 'الاسكا', 5, 'l'], ['شبه جزيرة يوكاتان', -89.0, 19.5, 'يوكاتان|المايا', 1.5, 'l'], ['جزر الهند الغربية', -77.0, 21.5, 'الهند الغربيه|البهاما|كوبا', 2, 'l'],
      ['حوض الأمازون', -62.0, -6.5, 'حوض الامازون|غابات الامازون', 6, 'l'], ['صحراء موهافي', -116.0, 35.0, 'موهافي|موجافي', 0, 'l'],
      ['المكسيك', -102.0, 23.5, 'المكسيك|الازتك', 4, 'n'], ['بيرو', -75.0, -10.0, 'بيرو|الانكا', 3, 'n'], ['كندا', -105.0, 58.0, 'كندا', 10, 'n'],
      ['الولايات المتحدة', -100.0, 37.5, 'الولايات المتحده', 8, 'n'], ['البرازيل', -52.0, -10.0, 'البرازيل', 8, 'n'], ['الأرجنتين', -65.0, -35.0, 'الارجنتين', 5, 'n'], ['تشيلي', -71.0, -30.0, 'تشيلي|شيلي', 1, 'n']
    ]
  };
  // شكل الخريطة: الكاملة أو جزء مكبّر منها عشان الخرايط تتنوع
  var VAR = {
    g4: [['egypt', 'full', 3], ['egypt', 'north', 1], ['egypt', 'south', 1], ['world', 'full', 2]],
    g5: [['egypt', 'full', 3], ['egypt', 'north', 2], ['egypt', 'south', 2]],
    g6: [['arab', 'full', 3], ['arab', 'east', 2], ['arab', 'west', 2], ['egypt', 'full', 1]],
    m1: [['africa', 'full', 3], ['africa', 'north', 2], ['africa', 'south', 2], ['egypt', 'full', 1]],
    m2: [['asiaeu', 'full', 3], ['asiaeu', 'east', 2], ['asiaeu', 'west', 2]],
    m3: [['america', 'full', 3], ['america', 'north', 2], ['america', 'south', 2], ['egypt', 'full', 2]]
  };
  var CROP = {
    egypt: { full: null, north: [28.4, 35.4, 28.2, 32.0], south: [29.4, 35.9, 21.6, 27.8] },
    arab: { full: null, east: [29.0, 60.0, 10.5, 38.5], west: [-18.0, 34.0, 13.0, 38.5] },
    world: { full: null },
    africa: { full: null, north: [-19, 53, 0, 38], south: [5, 53, -36, 6] },
    asiaeu: { full: null, east: [55, 150, -11, 75], west: [-25, 75, 8, 72] },
    america: { full: null, north: [-168, -50, 10, 75], south: [-95, -30, -56, 15] }
  };
  // أسماء زيادة للاختيارات لو مفيش من نفس النوع على الخريطة
  var XN = { n: ['ليبيا', 'السودان', 'السعودية', 'الجزائر', 'العراق', 'الأردن'], k: ['قارة آسيا', 'قارة أوروبا', 'قارة أستراليا', 'قارة إفريقيا'] };
  var NUMC = ['#dc2626', '#1d4ed8', '#15803d', '#7e22ce'];

  function mproj(m, lon, lat) {
    var b = MB[m].b, k = Math.cos((b[2] + b[3]) / 2 * Math.PI / 180), sx = 1000 / ((b[1] - b[0]) * k);
    return [(lon - b[0]) * k * sx, (b[3] - lat) * sx, (b[3] - b[2]) * sx];
  }
  function viewBox(m, v) {
    var H = mproj(m, 0, 0)[2], c = CROP[m][v];
    if (!c) return [0, 0, 1000, Math.round(H)];
    var a = mproj(m, c[0], c[3]), z = mproj(m, c[1], c[2]);
    return [Math.round(Math.max(0, a[0])), Math.round(Math.max(0, a[1])), Math.round(Math.min(1000, z[0]) - Math.max(0, a[0])), Math.round(Math.min(H, z[1]) - Math.max(0, a[1]))];
  }
  function inside(vb, x, y, pad) { return x > vb[0] + pad && x < vb[0] + vb[2] - pad && y > vb[1] + pad && y < vb[1] + vb[3] - pad; }
  function dd(a, b) { var dx = a[1] - b[1], dy = a[2] - b[2]; return Math.sqrt(dx * dx + dy * dy); }
  function nw(s) { return String(s).replace(/[ً-ْٰـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي'); }
  function rx(p) { return new RegExp('(^|[^ء-ي])[وفبكل]{0,2}(' + nw(p[3]) + ')'); }

  // كام مرة كل مكان اتذكر في كل درس (من نص الأسئلة والإجابات)
  var HITS = {};
  function hits(qb, g) {
    var key = g + ':' + ((qb && qb.L) || []).length;
    if (HITS[key]) return HITS[key];
    var txt = {};
    ((qb && qb.L) || []).forEach(function (l) {
      var les = (String(l.t).match(/^\d+\.\d+/) || [''])[0];
      txt[les] = ' ' + nw(JSON.stringify(l.q)).replace(/[^ء-ي\s]+/g, ' ').replace(/\s+/g, ' ') + ' ';
    });
    var out = {};
    Object.keys(PL).forEach(function (m) {
      out[m] = PL[m].map(function (p) {
        var re = rx(p), h = {};
        Object.keys(txt).forEach(function (les) { var n = (txt[les].match(new RegExp(re.source, 'g')) || []).length; if (n) h[les] = n; });
        return h;
      });
    });
    return (HITS[key] = out);
  }

  // يختار خريطة و٤ أماكن عليها، ويعمل سؤال لكل رقم
  function mapPick(qb, g, les, avoid, maps, N) {
    if (!VAR[g]) return null;
    N = N || 4;
    var H = hits(qb, g), full = !(les && les.length), units = {};
    function rel(h) { var n = 0; Object.keys(h).forEach(function (l) { if (full || les.indexOf(l) >= 0) n += h[l]; }); return n; }
    // كل شكل خريطة: الأماكن اللي عليه وليها علاقة بالدروس
    var opts = VAR[g].filter(function (v) { return !maps || maps[v[0]]; }).map(function (v) {
      var m = v[0], vb = viewBox(m, v[1]), pad = vb[2] * 0.03, c = [];
      PL[m].forEach(function (p, i) {
        var xy = mproj(m, p[1], p[2]);
        if (!inside(vb, xy[0], xy[1], pad)) return;
        var r = rel(H[m][i]), all = 0; Object.keys(H[m][i]).forEach(function (l) { all += H[m][i][l]; });
        if (!all) return; // مش في المنهج خالص
        c.push({ p: p, i: i, x: xy[0], y: xy[1], r: r, h: H[m][i], key: 'map|' + m + '|' + p[0] });
      });
      var good = c.filter(function (z) { return z.r > 0; }).length;
      return { m: m, v: v[1], w: v[2], vb: vb, c: c, good: good };
    }).filter(function (o) { return o.c.length >= N; });
    if (!opts.length) return null;
    // الشكل اللي فيه ٤ أماكن من الدروس دي، ومن غير ما يتكرر آخر شكل
    var ok = opts.filter(function (o) { return o.good >= N; });
    if (!ok.length) { var mx = 0; opts.forEach(function (o) { if (o.good > mx) mx = o.good; }); ok = opts.filter(function (o) { return o.good === mx; }); }
    var fresh = ok.filter(function (o) { return !avoid['mapv|' + o.m + '|' + o.v]; });
    if (fresh.length) ok = fresh;
    // في ورقة الدروس: الخريطة اللي عليها أماكن أكتر من الدروس دي فرصتها أكبر
    ok.forEach(function (o) { o.ww = full ? o.w : o.w * o.good; });
    var tot = 0; ok.forEach(function (o) { tot += o.ww; });
    var pick = Math.random() * tot, O = ok[0];
    for (var a = 0; a < ok.length; a++) { pick -= ok[a].ww; if (pick <= 0) { O = ok[a]; break; } }
    // ٤ أماكن: من الدروس الأول، ومن وحدات مختلفة، ومش قريبين من بعض، ومش زي المرة اللي فاتت
    var minD = O.vb[2] * 0.11, sel = [], seenU = {};
    function unitsOf(z) { var u = {}; Object.keys(z.h).forEach(function (l) { if (full || les.indexOf(l) >= 0) u[l.split('.')[0]] = 1; }); return u; }
    function score(z) {
      var s = (z.r > 0 ? 100 : 0) + Math.min(z.r, 8) * 3 + Math.random() * 30;
      if (avoid[z.key]) s -= 80;
      sel.forEach(function (q) { if (q.p[5] === z.p[5]) s -= 22; });
      if (full) { var u = unitsOf(z), nw = 0; Object.keys(u).forEach(function (k) { if (!seenU[k]) nw++; }); s += nw * 15; }
      return s;
    }
    while (sel.length < N) {
      var best = null, bs = -1e9;
      O.c.forEach(function (z) {
        if (sel.indexOf(z) >= 0) return;
        if (!sel.every(function (q) { return Math.abs(q.x - z.x) + Math.abs(q.y - z.y) > minD; })) return;
        var s = score(z); if (s > bs) { bs = s; best = z; }
      });
      if (!best) break;
      sel.push(best); var u2 = unitsOf(best); Object.keys(u2).forEach(function (k) { seenU[k] = 1; });
    }
    if (sel.length < N) return null;
    // ترتيب الأرقام: من الشمال للجنوب
    sel.sort(function (a, b) { return a.y - b.y; });
    var all = PL[O.m], items = sel.map(function (z, n) {
      var p = z.p, grp = p[5];
      // اختيارات غلط: من نفس النوع، ومش قريبة من المكان ولا بتحتويه
      var cand = all.filter(function (q) { return q !== p && q[5] === grp && dd(q, p) > Math.max(q[4], p[4]) + 0.8; });
      cand = shuf(cand).sort(function (a, b) { return (H[O.m][all.indexOf(b)] ? 1 : 0) - (H[O.m][all.indexOf(a)] ? 1 : 0); });
      var ds = cand.slice(0, 3).map(function (q) { return q[0]; });
      if (ds.length < 3 && XN[grp]) shuf(XN[grp]).forEach(function (t) { if (ds.length < 3 && t !== p[0] && ds.indexOf(t) < 0) ds.push(t); });
      if (ds.length < 3) shuf(all.filter(function (q) { return q !== p && q[5] !== grp && q[5] !== 'n' && q[5] !== 'k' && p[5] !== 'n' && p[5] !== 'k' && dd(q, p) > Math.max(q[4], p[4]) + 1.5; })).forEach(function (q) { if (ds.length < 3 && ds.indexOf(q[0]) < 0) ds.push(q[0]); });
      var o = [p[0]].concat(ds), lsn = '', bn = 0;
      Object.keys(z.h).forEach(function (l) { if ((full || les.indexOf(l) >= 0) && z.h[l] > bn) { bn = z.h[l]; lsn = l; } });
      if (!lsn) Object.keys(z.h).forEach(function (l) { if (z.h[l] > bn) { bn = z.h[l]; lsn = l; } });
      return { k: 'm', mp: 1, t: /^m/.test(g) ? 'أي مما يلي يشير إلى رقم (' + ar(n + 1) + ')؟' : 'الرقم (' + ar(n + 1) + ') على الخريطة يدل على:', o: o, st: 0, les: lsn, key: z.key, m: 1, len: 0 };
    });
    return { m: O.m, v: O.v, vb: O.vb, pts: sel.map(function (z) { return [Math.round(z.x), Math.round(z.y)]; }), items: items, keys: ['mapv|' + O.m + '|' + O.v] };
  }
  function ar(n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.charAt(+d); }); }

  // الرسم فوق الخريطة: مدار السرطان، وسهم الشمال، والأرقام
  function overlay(map) {
    var vb = map.vb, w = vb[2], h = vb[3], s = '', u = w / 1000;
    var tc = mproj(map.m, 0, 23.44)[1];
    if (tc > vb[1] + h * 0.04 && tc < vb[1] + h * 0.96) {
      s += '<line x1="' + vb[0] + '" y1="' + Math.round(tc) + '" x2="' + (vb[0] + w) + '" y2="' + Math.round(tc) + '" stroke="#b91c1c" stroke-width="' + (3 * u).toFixed(1) + '" stroke-dasharray="' + (18 * u).toFixed(1) + ',' + (12 * u).toFixed(1) + '" opacity=".75"/>' +
        '<text x="' + (vb[0] + w - 14 * u).toFixed(1) + '" y="' + (tc - 10 * u).toFixed(1) + '" text-anchor="end" font-size="' + (24 * u).toFixed(1) + '" font-family="Tahoma,Arial,sans-serif" font-weight="bold" fill="#b91c1c" stroke="#fff" stroke-width="' + (5 * u).toFixed(1) + '" stroke-linejoin="round" paint-order="stroke">مدار السرطان</text>';
    }
    // سهم الشمال فوق على الشمال
    var cx = vb[0] + 52 * u, cy = vb[1] + 84 * u, L = 40 * u;
    s += '<g><circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + (34 * u).toFixed(1) + '" fill="#fff" fill-opacity=".85" stroke="#1e1b4b" stroke-width="' + (2.5 * u).toFixed(1) + '"/>' +
      '<path d="M' + cx.toFixed(1) + ' ' + (cy - L * 0.75).toFixed(1) + 'L' + (cx + L * 0.3).toFixed(1) + ' ' + (cy + L * 0.45).toFixed(1) + 'L' + cx.toFixed(1) + ' ' + (cy + L * 0.2).toFixed(1) + 'L' + (cx - L * 0.3).toFixed(1) + ' ' + (cy + L * 0.45).toFixed(1) + 'Z" fill="#1e1b4b"/>' +
      '<text x="' + cx.toFixed(1) + '" y="' + (cy - L * 0.95).toFixed(1) + '" text-anchor="middle" font-size="' + (26 * u).toFixed(1) + '" font-weight="bold" font-family="Tahoma,Arial,sans-serif" fill="#1e1b4b">ش</text></g>';
    // الأرقام: نقطة على المكان بالظبط، والرقم في دايرة ملونة جنبها بخط واصل
    // الأرقام كبيرة وواضحة: على الموبايل أكبر، وفي الورقة المطبوعة أكبر شوية من الأول
    var Z = window.GRADE ? 1.75 : 1.3;
    var r = 26 * u * Z, f = 34 * u * Z, d = r * 2.1, put = [], P = map.pts, DIR = [[0.7, -0.7], [-0.7, -0.7], [0.7, 0.7], [-0.7, 0.7], [0, -1], [0, 1], [1, 0], [-1, 0]], mk = '';
    P.forEach(function (p, i) {
      var best = null;
      for (var k = 0; k < DIR.length && !best; k++) {
        var c = [p[0] + DIR[k][0] * d, p[1] + DIR[k][1] * d];
        if (!inside(vb, c[0], c[1], r + 4 * u)) continue;
        var ok = put.every(function (q) { return Math.abs(q[0] - c[0]) + Math.abs(q[1] - c[1]) > r * 2.8; }) &&
          P.every(function (q, n) { return n === i || Math.abs(q[0] - c[0]) + Math.abs(q[1] - c[1]) > r * 1.6; });
        if (ok) best = c;
      }
      if (!best) best = [Math.max(vb[0] + r + 4, Math.min(vb[0] + w - r - 4, p[0] + d * 0.7)), Math.max(vb[1] + r + 4, Math.min(vb[1] + h - r - 4, p[1] - d * 0.7))];
      put.push(best);
      var col = NUMC[i % NUMC.length];
      mk += '<line x1="' + p[0] + '" y1="' + p[1] + '" x2="' + best[0].toFixed(1) + '" y2="' + best[1].toFixed(1) + '" stroke="#111" stroke-width="' + (3.5 * u * Z).toFixed(1) + '"/>' +
        '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (9 * u * Z).toFixed(1) + '" fill="' + col + '" stroke="#fff" stroke-width="' + (3 * u * Z).toFixed(1) + '"/>' +
        '<circle cx="' + best[0].toFixed(1) + '" cy="' + best[1].toFixed(1) + '" r="' + (r + 3 * u * Z).toFixed(1) + '" fill="#111"/>' +
        '<circle cx="' + best[0].toFixed(1) + '" cy="' + best[1].toFixed(1) + '" r="' + r.toFixed(1) + '" fill="' + col + '" stroke="#fff" stroke-width="' + (4 * u * Z).toFixed(1) + '"/>' +
        '<text x="' + best[0].toFixed(1) + '" y="' + (best[1] + f * 0.36).toFixed(1) + '" text-anchor="middle" font-size="' + f.toFixed(1) + '" font-weight="bold" font-family="Tahoma,Arial,sans-serif" fill="#fff" stroke="#111" stroke-width="' + (2 * u * Z).toFixed(1) + '" paint-order="stroke">' + ar(i + 1) + '</text>';
    });
    return s + mk;
  }
  // الخريطة الأصلية بألوان أوضح: البحر أزرق، والدولة المطلوبة لون فاتح، والأنهار أعرض
  function mapBase(svg) {
    var body = String(svg || '').replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
    if (!body) return '';
    return body.replace(/fill="#e3edf5"/g, 'fill="#9fd3f5"').replace(/fill="#d6d6d6"/g, 'fill="#e7e2d6"').replace(/fill="#fff"/g, 'fill="#fff3c4"')
      .replace(/stroke="#1a4d8f" stroke-width="([\d.]+)"/g, function (a, w) { return 'stroke="#0b57d0" stroke-width="' + (+w * 1.8).toFixed(1) + '"'; });
  }
  function mapSvg(base, map, cssW) {
    if (!base || !map) return '';
    var vb = map.vb;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb.join(' ') + '" width="' + vb[2] + '" height="' + vb[3] + '" preserveAspectRatio="xMidYMid meet" style="display:block;width:100%;max-width:' + (cssW || 760) + 'px;height:auto;margin:0 auto;border:3px solid #1e1b4b;border-radius:10px;background:#9fd3f5">' + base + (map.over || overlay(map)) + '</svg>';
  }

  // ورقة امتحان: opt.les = أرقام الدروس (["1.1","1.2"]) أو فاضي = المنهج كله، opt.avoid = أسئلة نزلت قبل كده
  function make(qb, g, opt) {
    opt = opt || {};
    var P = pool(qb, g), avoid = opt.avoid || {}, used = {}, full = !(opt.les && opt.les.length);
    if (!full) P = P.filter(function (it) { return opt.les.indexOf(it.les) >= 0; });
    if (!P.length) return null;
    var spec = SPEC[g] || { u: [10, 10, 10] }, units = spec.u.map(function (x, i) { return i + 1; });
    // أجزاء الورقة: كل جزء فيه قايمة أنواع (cs) واحد لكل سؤال
    var PS = (LAY[spec.L] || PARTS).map(function (x) { var o = {}; for (var k in x) o[k] = x[k]; if (!o.cs) { o.cs = []; for (var n = 0; n < x.k; n++) o.cs.push(x.c); } o.k = o.cs.length; if (!o.c) o.c = o.cs[0]; return o; });
    var mapI = -1; PS.forEach(function (x, i) { if (x.c === 'map' && mapI < 0) mapI = i; });
    var MP = opt.noMap || mapI < 0 ? null : mapPick(qb, g, full ? null : opt.les, avoid, opt.maps, PS[mapI].k);
    var have = {}; P.forEach(function (it) { have[it.u] = 1; });
    var left = {}, tot = 0;
    units.forEach(function (u, i) { if (have[u]) { left[u] = spec.u[i] || 0; tot += left[u]; } });
    var lesN = {};
    function score(it, c) {
      // الأهم الأول: كتاب التقييمات، والسؤال المتكرر في كتب كتير، وكتب الوزارة
      var s = (it.st ? 100 : 0) + (it.min ? 30 : 0) + Math.min(it.ns - 1, 5) * 14 + Math.random() * 22;
      if (avoid[it.key]) s -= 1000 + avoid[it.key];
      if (it.gen) s -= 150;
      if (c === 'mc1') s -= it.len / 15;
      if (c === 'mc2' || c === 'hi') s += it.len / 25;
      s -= (lesN[it.les] || 0) * 12;
      return s;
    }
    var strict = true;
    function cands(cls, u) {
      return P.filter(function (it) { return !used[it.key] && !(strict && avoid[it.key]) && (it.cls === cls || (cls === 'map' && it.mp && it.k === 'm') || (cls === 'mapx' && it.mp)) && (!u || it.u === u); });
    }
    function pickOne(part, cl) {
      var fl = (FALL[cl] || [cl]).concat(/^m/.test(g) && part.c !== 'map' && !/^mc/.test(cl) ? ['why', 'res', 'rem', 'def', 'cmp', 'rel', 'what', 'dll', 'role', 'lesson', 'sug', 'opn', 'fill'] : []), i, u, c, best = null;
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
      if (!best && strict) { strict = false; best = pickOne(part, cl); strict = true; return best; }
      if (!best) return null;
      used[best.key] = 1;
      lesN[best.les] = (lesN[best.les] || 0) + 1;
      if (full && left[best.u] != null) left[best.u] -= part.m;
      return best;
    }
    function top(a, c) { var b = null, bs = -1e9; a.forEach(function (it) { var s = score(it, c); if (s > bs) { bs = s; b = it; } }); return b; }
    // الأجزاء الأصعب الأول عشان تلاقي أسئلتها (الخريطة والمقالي)، وبعدين الترتيب بتاع الورقة
    var order = [], got = [];
    PS.forEach(function (x, i) { if (x.c === 'map') order.push(i); });
    PS.forEach(function (x, i) { if (x.c !== 'map' && !/^(mc|tf)/.test(x.c) && (x.m > 1 || /^m/.test(g))) order.push(i); });
    PS.forEach(function (x, i) { if (order.indexOf(i) < 0) order.push(i); });
    order.forEach(function (pi) {
      var part = PS[pi], arr = [];
      if (pi === mapI && MP) { got[pi] = MP.items; return; }
      for (var n = 0; n < part.k; n++) { var it = pickOne(part, part.cs[n]); if (it) arr.push(it); }
      got[pi] = arr;
    });
    var parts = [], keys = [], ev = 0, all = 0, mapN = 0;
    PS.forEach(function (part, pi) {
      // من السهل للصعب جوه كل جزء (المقال في الإعدادي بترتيب النموذج)
      var arr = (pi === mapI && MP) || (/^m/.test(g) && part.c !== 'map' && !/^mc/.test(part.c)) ? got[pi].slice() : got[pi].slice().sort(function (a, b) { return a.len - b.len; });
      var isMapP = part.c === 'map' && arr.length && arr.every(function (x) { return x.mp; });
      var items = arr.map(function (it) {
        keys.push(it.key); all++; if (it.st) ev++; if (it.mp) mapN++;
        var o = { k: it.k, t: it.t, st: it.st ? 1 : 0, les: it.les, key: it.key, m: part.m };
        if (it.k === 'm') { var ok = it.o[0], sh = shuf(it.o); o.o = sh; o.ci = sh.indexOf(ok); }
        else if (it.k === 't') { o.a = it.a; o.c = it.c; }
        else o.p = it.p;
        return o;
      });
      var pp = { n: part.n, p: part.p, h: part.c === 'map' && !isMapP ? 'اختر الإجابة الصحيحة مما بين القوسين:' : part.h, m: part.m, it: items };
      if (pi === mapI && MP) { pp.h = /^m/.test(g) ? 'اختر الإجابة الصحيحة مما بين أ، ب، ج، د في ضوء قراءة الخريطة:' : 'من خلال دراستك للخريطة التي أمامك، اختر ما يدل عليه كل رقم:'; pp.map = { m: MP.m, vb: MP.vb, pts: MP.pts, over: overlay(MP) }; }
      parts.push(pp);
    });
    var qs = [];
    [1, 2, 3, 4].forEach(function (n) {
      var ps = parts.filter(function (x) { return x.n === n; }), mk = 0;
      ps.forEach(function (x) { mk += x.m * x.it.length; });
      qs.push({ n: n, t: 'السؤال ' + QN[n], m: mk, parts: ps });
    });
    var total = 0; qs.forEach(function (q) { total += q.m; });
    if (MP) keys = keys.concat(MP.keys);
    var prep = /^m/.test(g);
    return { g: g, full: full, les: full ? [] : opt.les.slice(), qs: qs, total: total, keys: keys, ev: ev, all: all, map: mapN,
      grade: SPEC[g] ? 'الصف ' + SPEC[g].n + ' ' + (spec.st || 'الابتدائي') : '',
      time: prep ? 'ساعتان' : 'ساعة ونصف', note: total === 40 ? 'تقسم على ٢' : '' };
  }

  // «التدريبات»: الأسئلة المتوقعة من الدروس دي بمواصفات ورقة الامتحان (نفس أنواع أسئلة الورقة بس)،
  // أهمها الأول (كتاب التقييمات والمتكرر في الكتب)، ومعاها سؤال خريطة على الدروس دي
  function drill(qb, g, opt) {
    opt = opt || {};
    var les = opt.les || [], avoid = opt.avoid || {}, prep = /^m/.test(g), spec = SPEC[g] || {};
    var P = pool(qb, g).filter(function (it) { return !les.length || les.indexOf(it.les) >= 0; });
    if (!P.length) return null;
    var ok = {}; (LAY[spec.L] || PARTS).forEach(function (x) { (x.cs || [x.c]).forEach(function (c) { if (c !== 'map') ok[c] = 1; }); });
    if (prep) ok.mc1 = ok.mc2 = 1;
    function sc(it) { return (it.st ? 100 : 0) + (it.min ? 30 : 0) + Math.min(it.ns - 1, 5) * 14 + Math.random() * 22 - (avoid[it.key] ? 1000 + avoid[it.key] : 0) - (it.gen ? 150 : 0); }
    function best(f, n) {
      var a = P.filter(function (it) { return !it.mp && ok[it.cls] && f(it); }).map(function (it) { return [sc(it), it]; });
      a.sort(function (x, y) { return y[0] - x[0]; });
      return a.slice(0, n).map(function (x) { return x[1]; });
    }
    var n = Math.max(1, les.length), cap = Math.min(4 + n * 4, 16);
    var MC = best(function (it) { return it.k === 'm'; }, cap);
    var TF = prep ? [] : best(function (it) { return it.k === 't'; }, Math.min(3 + n * 3, 12));
    var ES = best(function (it) { return it.k === 'e'; }, cap);
    var MP = opt.noMap ? null : mapPick(qb, g, les.length ? les : null, avoid, opt.maps, 5);
    var keys = [], ev = 0, all = 0;
    function out(arr, m) {
      return arr.map(function (it) {
        keys.push(it.key); all++; if (it.st) ev++;
        var mm = m || (prep ? (/^(def|cmp|lesson)$/.test(it.cls) ? 1 : 2) : (/^(why|hi)$/.test(it.cls) ? 2 : 1));
        var o = { k: it.k, t: it.t, st: it.st ? 1 : 0, les: it.les, key: it.key, m: mm };
        if (it.k === 'm') { var a = it.o[0], sh = shuf(it.o); o.o = sh; o.ci = sh.indexOf(a); }
        else if (it.k === 't') { o.a = it.a; o.c = it.c; }
        else o.p = it.p;
        return o;
      });
    }
    var parts = [];
    if (MP) parts.push({ n: 1, p: 'أ', m: 1, it: out(MP.items, 1), map: { m: MP.m, vb: MP.vb, pts: MP.pts, over: overlay(MP) },
      h: prep ? 'اختر الإجابة الصحيحة مما بين أ، ب، ج، د في ضوء قراءة الخريطة:' : 'من خلال دراستك للخريطة التي أمامك، اختر ما يدل عليه كل رقم:' });
    if (MC.length) parts.push({ n: 2, p: 'أ', m: 1, it: out(MC, 1), h: prep ? A1 : 'اختر الإجابة الصحيحة مما بين القوسين:' });
    if (TF.length) parts.push({ n: 3, p: 'أ', m: 1, it: out(TF, 1), h: 'ضع علامة (✓) أمام العبارة الصحيحة، وعلامة (✗) أمام العبارة الخطأ مع تصويب الخطأ:' });
    if (ES.length) parts.push({ n: 4, p: 'أ', m: 2, it: out(ES), h: prep ? AJ : 'أجب عما يأتي:' });
    if (MP) keys = keys.concat(MP.keys);
    var qs = [], total = 0;
    parts.forEach(function (x) {
      x.n = qs.length + 1; var mk = 0; x.it.forEach(function (o) { mk += o.m; });
      qs.push({ n: x.n, t: '', m: mk, parts: [x] }); total += mk;
    });
    // عناوين الأقسام بالترتيب اللي طلع
    var nm = ['أولًا', 'ثانيًا', 'ثالثًا', 'رابعًا'];
    qs.forEach(function (q, i) { var x = q.parts[0]; q.t = nm[i] + ': ' + (x.map ? 'سؤال الخريطة' : x.it[0].k === 'm' ? 'الاختيار من متعدد' : x.it[0].k === 't' ? 'الصح والغلط' : prep ? 'المقال القصير' : 'الأسئلة المقالية'); });
    return { g: g, drill: 1, full: false, les: les.slice(), qs: qs, total: total, keys: keys, ev: ev, all: all, map: MP ? MP.items.length : 0,
      grade: SPEC[g] ? 'الصف ' + SPEC[g].n + ' ' + (spec.st || 'الابتدائي') : '', time: '', note: '' };
  }

  // ورقتين أو أكتر من غير تكرار بينهم، ومن غير اللي نزل في المرات اللي فاتت (لحد ما الأسئلة تخلص)
  // maps = {egypt: 1, ...} الخرايط اللي اتحمّلت (لو فاضي = من غير رسم)
  function makeMany(qb, g, list, hist, maps) {
    // avoid[k] = رقم بيكبر كل ما السؤال نزل قريب: لو الأسئلة الجديدة خلصت، ياخد الأقدم الأول
    var avoid = {}, out = [], n = 0;
    (hist || []).forEach(function (k) { avoid[k] = ++n; });
    // الامتحانات الأول، وبعدين «التدريبات» من غير أسئلة الامتحانات دي، وأسئلة التدريبات ما بتتحسبش
    // على الامتحانات الجاية (عشان امتحانات كل حصة تفضل جديدة لأطول وقت)
    list.forEach(function (o, i) {
      if (o.drill) return;
      var p = make(qb, g, { les: o.les, avoid: avoid, maps: maps });
      if (p) { p.title = o.title || ''; p.keys.forEach(function (k) { avoid[k] = ++n; }); }
      out[i] = p;
    });
    list.forEach(function (o, i) {
      if (!o.drill) return;
      var p = drill(qb, g, { les: o.les, avoid: avoid, maps: maps });
      if (p) { p.title = o.title || ''; p.keys = []; }
      out[i] = p;
    });
    return out;
  }

  window.PAPER27 = {
    SPEC: SPEC,
    has: function (g) { return !!SPEC[g]; },
    make: make,
    makeMany: makeMany,
    drill: drill,
    pool: pool,
    mapBase: mapBase,
    mapSvg: mapSvg,
    mapPick: mapPick,
    overlay: overlay,
    MB: MB,
    MAPS: { g4: ['egypt', 'world'], g5: ['egypt'], g6: ['arab', 'egypt'], m1: ['africa', 'egypt'], m2: ['asiaeu'], m3: ['america', 'egypt'] },
    QN: QN,
    head: 'الزمن: ساعة ونصف • الدرجة: ٣٠ • أجب عن الأسئلة الأربعة'
  };
})();

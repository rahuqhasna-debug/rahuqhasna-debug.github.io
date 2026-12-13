/* © 2026 مستر شريف حشيش — جميع الحقوق محفوظة. ممنوع النسخ أو التعديل أو إعادة الاستخدام أو النشر بدون إذن كتابي من مستر شريف حشيش. */
/* صانع الامتحانات: ورقة واحدة من ٢٠، نموذجين بالإجابات، طباعة PDF أو إرسال للطلاب. ES5 */
(function () {
  'use strict';
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return String.fromCharCode(0x0660 + (+d)); }); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function norm(s) { return String(s).replace(/[ً-ْٰـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي'); }
  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var SLOTS = [
    { k: 'map', n: 4, s: 1, p: 'أ', h: 'اكتب ما تدل عليه الأرقام على الخريطة:' },
    { k: 'dll', n: 2, s: 1, p: 'ب', h: 'دلّل على ما يأتي:' },
    { k: 'mc', n: 5, s: 2, p: 'أ', h: 'اختر الإجابة الصحيحة مما بين القوسين:' },
    { k: 'rel', n: 2, s: 2, p: 'ب', h: 'أجب عما يأتي:' },
    { k: 'tf', n: 4, s: 3, p: 'أ', h: 'ضع علامة (✓) أمام العبارة الصحيحة وعلامة (✗) أمام العبارة الخطأ مع تصويب الخطأ:' },
    { k: 'mix', n: 3, s: 3, p: 'ب', h: 'أجب عما يأتي:' }
  ];
  var SECM = { 1: 6, 2: 7, 3: 7 };
  var LEVELS = [['low', 'ضعيف'], ['mid', 'متوسط'], ['high', 'فوق المتوسط'], ['grad', 'متدرج']];
  var GEO = /(^|\s)(ال)?(بحر|نهر|محيط|مضيق|قناة|جبل|جبال|صحراء|هضبة|خليج|بحيرة|جزيرة|جزر|مدار|وادي|واحة|سهل|سهول|منخفض|حوض|ميناء|منابع|مصب|دلتا|سد|مدينة|عاصمة)(\s|$)/;

  /* ---------- الخرايط الجاهزة (Natural Earth، ملكية عامة) ---------- */
  var MAPS = {
    egypt: { t: 'مصر', b: [24, 37.5, 21.5, 32.2] },
    arab: { t: 'الوطن العربي', b: [-18, 60, -2, 38.5] },
    africa: { t: 'قارة إفريقيا', b: [-19, 53, -36, 38] },
    asiaeu: { t: 'آسيا وأوروبا', b: [-25, 150, -11, 75] },
    america: { t: 'الأمريكتين', b: [-168, -30, -56, 75] },
    world: { t: 'العالم', b: [-180, 180, -58, 82] }
  };
  var DEFMAP = { g4: 'egypt', g5: 'egypt', g6: 'arab', m1: 'africa', m2: 'asiaeu', m3: 'america' };
  // [الاسم، خط الطول، دائرة العرض، كلمات البحث في الدروس]
  var PL = {
    egypt: [
      ['نهر النيل', 30.95, 28.0, 'النيل'], ['البحر المتوسط', 28.5, 31.85, 'المتوسط'], ['البحر الأحمر', 35.6, 25.0, 'البحر الاحمر'],
      ['قناة السويس', 32.35, 30.55, 'قناه السويس'], ['خليج السويس', 32.95, 29.2, 'خليج السويس'], ['خليج العقبة', 34.72, 28.75, 'خليج العقبه'],
      ['شبه جزيرة سيناء', 33.8, 29.9, 'سيناء'], ['بحيرة ناصر', 32.6, 22.95, 'بحيره ناصر|السد العالي'], ['منخفض القطارة', 27.4, 29.6, 'القطاره'],
      ['واحة سيوة', 25.5, 29.2, 'سيوه'], ['الواحات الخارجة', 30.55, 25.4, 'الخارجه'], ['الواحات الداخلة', 29.0, 25.55, 'الداخله'],
      ['واحة الفرافرة', 27.95, 27.05, 'الفرافره'], ['الواحات البحرية', 28.9, 28.3, 'الواحات البحريه'], ['منخفض الفيوم', 30.7, 29.35, 'الفيوم|قارون'],
      ['دلتا النيل', 31.0, 30.85, 'الدلتا'], ['القاهرة', 31.24, 30.05, 'القاهره'], ['الإسكندرية', 29.9, 31.2, 'الاسكندريه'],
      ['أسوان', 32.9, 24.1, 'اسوان'], ['الأقصر', 32.64, 25.7, 'الاقصر|طيبه'], ['جبل سانت كاترين', 33.95, 28.5, 'كاترين'],
      ['هضبة الجلف الكبير', 25.7, 23.3, 'الجلف'], ['الصحراء الغربية', 27.0, 26.0, 'الصحراء الغربيه'], ['الصحراء الشرقية', 33.3, 26.8, 'الصحراء الشرقيه'],
      ['جزيرة شدوان', 33.98, 27.5, 'شدوان'], ['بحيرة المنزلة', 32.0, 31.25, 'المنزله'], ['بحيرة البردويل', 33.2, 31.12, 'البردويل'], ['بورسعيد', 32.3, 31.26, 'بورسعيد|بور سعيد'],
      ['السودان', 27.5, 21.75, 'السودان'], ['ليبيا', 24.6, 27.0, 'ليبيا']
    ],
    arab: [
      ['الخليج العربي', 51.3, 27.0, 'الخليج العربي'], ['البحر الأحمر', 38.6, 20.2, 'البحر الاحمر'], ['البحر المتوسط', 18.0, 34.0, 'المتوسط'],
      ['المحيط الأطلنطي', -14.5, 26.0, 'الاطلنطي|الاطلسي'], ['المحيط الهندي', 57.0, 5.0, 'الهندي'], ['بحر العرب', 59.0, 15.5, 'بحر العرب'],
      ['خليج عدن', 48.0, 12.4, 'خليج عدن'], ['مضيق باب المندب', 43.4, 12.6, 'باب المندب'], ['مضيق هرمز', 56.5, 26.6, 'هرمز'],
      ['مضيق جبل طارق', -5.6, 35.95, 'جبل طارق'], ['قناة السويس', 32.35, 30.6, 'قناه السويس'], ['نهر النيل', 32.6, 25.3, 'النيل'],
      ['نهر دجلة', 43.2, 36.2, 'دجله'], ['نهر الفرات', 40.3, 35.2, 'الفرات'], ['جبال أطلس', 2.5, 34.3, 'اطلس'],
      ['صحراء الربع الخالي', 50.0, 19.8, 'الربع الخالي'], ['الصحراء الكبرى', 11.0, 24.0, 'الصحراء الكبري'], ['شبه الجزيرة العربية', 44.0, 24.5, 'شبه الجزيره العربيه'],
      ['مكة المكرمة', 39.83, 21.42, 'مكه'], ['المدينة المنورة', 39.6, 24.47, 'المدينه المنوره|يثرب'], ['بغداد', 44.36, 33.31, 'بغداد'],
      ['دمشق', 36.3, 33.5, 'دمشق'], ['مصر', 28.5, 26.5, 'مصر'], ['السودان', 30.0, 15.0, 'السودان'], ['ليبيا', 17.0, 27.5, 'ليبيا'],
      ['الجزائر', 2.0, 28.0, 'الجزائر'], ['المغرب', -7.0, 31.0, 'المغرب'], ['موريتانيا', -10.5, 20.0, 'موريتانيا'], ['الصومال', 46.0, 6.5, 'الصومال'],
      ['اليمن', 47.0, 15.8, 'اليمن'], ['عمان', 56.5, 21.0, 'عمان'], ['العراق', 43.5, 32.5, 'العراق'], ['فلسطين', 35.0, 31.5, 'فلسطين|القدس'],
      ['تونس', 9.5, 34.0, 'تونس']
    ],
    africa: [
      ['نهر النيل', 31.0, 27.5, 'النيل'], ['نهر الكونغو', 22.0, 1.6, 'الكونغو'], ['نهر النيجر', -2.5, 16.6, 'النيجر'],
      ['نهر الزمبيزي', 28.5, -16.6, 'الزمبيزي'], ['نهر الأورانج', 20.0, -28.6, 'الاورانج'], ['بحيرة فيكتوريا', 33.0, -1.0, 'فيكتوريا'],
      ['بحيرة تنجانيقا', 29.7, -6.3, 'تنجانيقا'], ['بحيرة تشاد', 14.0, 13.2, 'تشاد'], ['بحيرة تانا', 37.3, 12.0, 'تانا'],
      ['جبل كليمنجارو', 37.35, -3.07, 'كليمنجارو'], ['هضبة الحبشة', 39.0, 9.0, 'الحبشه|اثيوبيا'], ['جبال أطلس', -5.0, 32.0, 'اطلس'],
      ['جبال دراكنزبرج', 29.5, -29.5, 'دراكنزبرج'], ['الصحراء الكبرى', 10.0, 23.5, 'الصحراء الكبري'], ['صحراء كلهاري', 22.0, -23.0, 'كلهاري'],
      ['جزيرة مدغشقر', 46.8, -19.5, 'مدغشقر'], ['خليج غينيا', 3.0, 2.0, 'غينيا'], ['رأس الرجاء الصالح', 18.5, -34.3, 'الرجاء الصالح'],
      ['البحر المتوسط', 18.0, 35.0, 'المتوسط'], ['البحر الأحمر', 38.5, 20.0, 'البحر الاحمر'], ['المحيط الأطلنطي', -12.0, 0.0, 'الاطلنطي|الاطلسي'],
      ['المحيط الهندي', 50.0, -8.0, 'الهندي'], ['قناة موزمبيق', 41.0, -18.0, 'موزمبيق'], ['مضيق جبل طارق', -5.6, 35.95, 'جبل طارق'],
      ['مضيق باب المندب', 43.4, 12.6, 'باب المندب'], ['قناة السويس', 32.35, 30.6, 'قناه السويس'], ['هضبة البحيرات الاستوائية', 31.5, 2.5, 'البحيرات'],
      ['منابع النيل', 33.0, -1.0, 'منابع'], ['مصب النيل', 31.0, 31.3, 'مصب']
    ],
    asiaeu: [
      ['جبال الهيمالايا', 84.0, 28.6, 'الهيمالايا'], ['جبال الأورال', 59.5, 58.0, 'الاورال'], ['جبال الألب', 10.0, 46.3, 'الالب'],
      ['هضبة التبت', 88.0, 33.0, 'التبت'], ['صحراء جوبي', 105.0, 43.0, 'جوبي'], ['هضبة الدكن', 77.5, 17.0, 'الدكن'],
      ['نهر الفولجا', 45.5, 50.0, 'الفولجا'], ['نهر الدانوب', 22.0, 44.0, 'الدانوب'], ['نهر اليانجتسي', 112.0, 30.3, 'اليانجتسي|يانجتسي'],
      ['نهر هوانجهو', 108.0, 36.5, 'هوانجهو|هوانج هو|الاصفر'], ['نهر الجانج', 86.5, 25.3, 'الجانج'], ['نهر السند', 69.0, 27.0, 'السند'],
      ['نهر دجلة', 44.0, 35.0, 'دجله'], ['نهر الفرات', 40.0, 35.5, 'الفرات'], ['نهر الأوب', 67.0, 62.0, 'الاوب'], ['نهر لينا', 127.0, 66.0, 'لينا'],
      ['بحر قزوين', 50.5, 42.0, 'قزوين'], ['البحر الأسود', 34.0, 43.3, 'البحر الاسود'], ['البحر المتوسط', 18.0, 35.0, 'المتوسط'],
      ['بحر العرب', 64.0, 15.0, 'بحر العرب'], ['خليج البنغال', 89.0, 15.0, 'البنغال'], ['الخليج العربي', 51.3, 27.0, 'الخليج العربي'],
      ['البحر الأحمر', 38.6, 20.2, 'البحر الاحمر'], ['المحيط الهادي', 145.0, 20.0, 'الهادي|الهادئ'], ['المحيط الهندي', 80.0, 0.0, 'الهندي'],
      ['المحيط المتجمد الشمالي', 75.0, 74.0, 'المتجمد'], ['المحيط الأطلنطي', -18.0, 45.0, 'الاطلنطي|الاطلسي'], ['بحر البلطيق', 19.5, 57.0, 'البلطيق'],
      ['بحر الشمال', 3.0, 56.0, 'بحر الشمال'], ['بحيرة بيكال', 108.0, 53.5, 'بيكال|بايكال'], ['شبه جزيرة اسكندنافيا', 15.0, 64.0, 'اسكندناف'],
      ['شبه الجزيرة الإيطالية', 14.0, 42.3, 'ايطالي'], ['شبه الجزيرة العربية', 45.0, 23.0, 'شبه الجزيره العربيه'], ['اليابان', 138.5, 36.5, 'اليابان'],
      ['الصين', 102.0, 30.0, 'الصين'], ['الهند', 78.5, 22.5, 'الهند'], ['اليونان', 22.0, 39.5, 'اليونان|الاغريق'], ['روما', 12.5, 41.9, 'روما|الرومان'],
      ['اليمن', 47.0, 15.8, 'اليمن']
    ],
    america: [
      ['نهر المسيسبي', -91.1, 33.0, 'المسيسبي'], ['نهر الأمازون', -60.0, -3.2, 'الامازون'], ['نهر بارانا', -59.0, -30.0, 'بارانا|لابلاتا'],
      ['نهر سانت لورانس', -71.5, 47.0, 'لورانس'], ['البحيرات العظمى', -84.0, 45.0, 'البحيرات العظمي'], ['جبال روكي', -112.0, 45.0, 'روكي'],
      ['جبال الأنديز', -70.5, -32.0, 'الانديز'], ['جبال الأبلاش', -80.0, 38.0, 'الابلاش'], ['هضبة البرازيل', -46.0, -14.0, 'البرازيل'],
      ['السهول الوسطى', -99.0, 41.0, 'السهول الوسطي|البراري'], ['صحراء أتاكاما', -69.5, -23.5, 'اتاكاما'], ['حشائش البامبا', -62.5, -36.0, 'البامبا'],
      ['خليج المكسيك', -90.0, 25.0, 'خليج المكسيك'], ['البحر الكاريبي', -75.0, 15.0, 'الكاريبي'], ['خليج هدسون', -85.0, 59.5, 'هدسون'],
      ['قناة بنما', -79.7, 9.1, 'بنما'], ['مضيق ماجلان', -70.5, -53.3, 'ماجلان'], ['المحيط الأطلنطي', -40.0, 25.0, 'الاطلنطي|الاطلسي'],
      ['المحيط الهادي', -125.0, 10.0, 'الهادي|الهادئ'], ['المحيط المتجمد الشمالي', -150.0, 73.0, 'المتجمد'], ['جزيرة جرينلاند', -42.0, 72.0, 'جرينلاند'],
      ['شبه جزيرة فلوريدا', -81.5, 28.0, 'فلوريدا'], ['شبه جزيرة ألاسكا', -152.0, 64.0, 'الاسكا'], ['المكسيك', -102.0, 23.5, 'المكسيك|الازتك'],
      ['شبه جزيرة يوكاتان', -89.0, 19.5, 'يوكاتان|المايا'], ['بيرو', -75.0, -10.0, 'بيرو|الانكا'], ['كندا', -105.0, 58.0, 'كندا'],
      ['الولايات المتحدة', -100.0, 37.5, 'الولايات المتحده'], ['جزر الهند الغربية', -77.0, 21.5, 'الهند الغربيه']
    ],
    world: [
      ['قارة أستراليا', 134.0, -25.0, 'استراليا'], ['أمريكا الشمالية', -100.0, 45.0, 'امريكا الشماليه'], ['أمريكا الجنوبية', -60.0, -15.0, 'امريكا الجنوبيه'],
      ['قارة إفريقيا', 20.0, 5.0, 'افريقيا'], ['قارة آسيا', 90.0, 50.0, 'اسيا'], ['قارة أوروبا', 15.0, 50.0, 'اوروبا'], ['قارة أنتاركتيكا', 0.0, -55.0, 'انتاركتيكا|القطبيه الجنوبيه'],
      ['المحيط الهادي', -150.0, 0.0, 'الهادي|الهادئ'], ['المحيط الأطلنطي', -35.0, 20.0, 'الاطلنطي|الاطلسي'], ['المحيط الهندي', 80.0, -20.0, 'الهندي'],
      ['المحيط المتجمد الشمالي', 0.0, 78.0, 'المتجمد'], ['قناة بنما', -79.7, 9.1, 'بنما'], ['قناة السويس', 32.35, 30.6, 'قناه السويس'],
      ['رأس الرجاء الصالح', 18.5, -34.3, 'الرجاء الصالح'], ['مضيق ماجلان', -70.5, -53.3, 'ماجلان'], ['مصر', 29.0, 26.5, 'مصر'],
      ['نيوزيلندا', 172.0, -41.5, 'نيوزيلندا'], ['جزيرة جرينلاند', -42.0, 72.0, 'جرينلاند']
    ]
  };
  // نوع المكان اللي بيتكتب للطالب جنب الرقم: «مدينة: ......»
  var CITY = /^(القاهرة|الإسكندرية|أسوان|الأقصر|بورسعيد|مكة المكرمة|المدينة المنورة|بغداد|دمشق|روما)$/;
  var KINDS = [[/^نهر /, 'نهر'], [/^(البحر|بحر) /, 'بحر'], [/^المحيط /, 'محيط'], [/^(الخليج|خليج) /, 'خليج'], [/^قناة /, 'قناة'], [/^مضيق /, 'مضيق'],
    [/^هضبة /, 'هضبة'], [/^(بحيرة|البحيرات) /, 'بحيرة'], [/^جبل /, 'جبل'], [/^جبال /, 'سلسلة جبال'], [/^(صحراء|الصحراء) /, 'صحراء'], [/^منخفض /, 'منخفض'],
    [/^(واحة|الواحات) /, 'واحة'], [/^شبه (جزيرة|الجزيرة) /, 'شبه جزيرة'], [/^(جزيرة|جزر) /, 'جزيرة'], [/^دلتا /, 'منطقة زراعية'], [/^(قارة|أمريكا) /, 'قارة'],
    [/^رأس /, 'رأس'], [/^حشائش /, 'إقليم حشائش'], [/^السهول /, 'سهول'], [/^منابع /, 'منابع نهر'], [/^مصب /, 'مصب نهر']];
  function placeKind(n) {
    n = String(n || '');
    if (CITY.test(n)) return 'مدينة';
    for (var i = 0; i < KINDS.length; i++) if (KINDS[i][0].test(n)) return KINDS[i][1];
    return 'دولة';
  }
  function proj(m, lon, lat) {
    var b = MAPS[m].b, k = Math.cos((b[2] + b[3]) / 2 * Math.PI / 180), sx = 1000 / ((b[1] - b[0]) * k);
    return [Math.round((lon - b[0]) * k * sx), Math.round((b[3] - lat) * sx), Math.round((b[3] - b[2]) * sx)];
  }

  var C = null, D = null, ST = null, POOL = null, view = 'a', g = '', SVG = {};

  function diff(o) {
    var d = o.k === 'm' ? 1 : o.k === 't' ? (o.v ? 1 : 2) : ({ n: 1, d: 2, l: 2, r: 3 }[o.code] || 2);
    var len = o.k === 'e' ? o.a.join(' ').length : 0;
    if (len > 130) d += 1;
    return d;
  }
  function parse(j) {
    var star = -1;
    j.B.forEach(function (b, i) { if (b.indexOf('التقييمات') >= 0) star = i; });
    j.L.forEach(function (l) {
      var seen = {};
      l.qs = [];
      l.q.forEach(function (x) {
        var o = { k: x[0], b: x[1] || [], q: x[2] };
        if (o.k === 'm') { o.c = x[3][0]; o.o = x[3]; o.x = x[4] || ''; }
        else if (o.k === 't') { o.v = x[3]; o.x = x[4] || ''; }
        else { o.code = x[3]; o.a = x[4] || []; }
        o.id = o.k + hash(norm(o.q).replace(/[^\u0621-\u064A]/g, ''));
        if (seen[o.id]) return; seen[o.id] = 1;
        o.len = o.q.length + (o.k === 'm' ? o.o.join('').length : 0);
        o.ev = star >= 0 && o.b.indexOf(star) >= 0;
        o.d = diff(o);
        l.qs.push(o);
      });
    });
    j.star = star;
    return j;
  }
  function kindOf(o, k) {
    var t = norm(o.q);
    if (k === 'mc') return o.k === 'm' ? 0 : -1;
    if (k === 'tf') return o.k === 't' ? 0 : -1;
    if (o.k !== 'e') return -1;
    var dll = /دلل/.test(t), rel = /العلاقه|نتائج|ترتب علي|نتيجه/.test(t), wh = /ماذا يحدث|ماذا يترتب/.test(t);
    if (k === 'dll') return dll ? 0 : o.code === 'r' ? 1 : -1;
    if (k === 'rel') return rel ? 0 : o.code === 'r' ? 1 : -1;
    if (k === 'mix') return rel || dll || wh ? 0 : o.code === 'r' ? 1 : -1;
    return -1;
  }
  function mapName() { return ST.map === 'img' ? (DEFMAP[g] || 'world') : ST.map; }
  function hdr(s) { return s.k === 'map' && ST.map === 'img' ? 'عيّن على الخريطة المرفقة ما يأتي:' : s.h; }
  function words(t) { var o = {}; norm(t).replace(/[^\u0621-\u064A\s]/g, ' ').split(/\s+/).forEach(function (w) { if (w.length > 2) o[w] = 1; }); return o; }
  function sim(a, b) { var n = 0, u = 0, k; for (k in a) { u++; if (b[k]) n++; } for (k in b) if (!a[k]) u++; return u ? n / u : 0; }
  function places() {
    var all = '', ev = '';
    ST.ls.forEach(function (li) {
      D.L[li].qs.forEach(function (o) {
        var t = ' ' + norm(o.q + ' ' + (o.k === 'm' ? o.o.join(' ') : o.k === 'e' ? o.a.join(' ') : o.x || '')) + ' ';
        all += t; if (o.ev) ev += t;
      });
    });
    var m = mapName();
    return PL[m].map(function (p) {
      var re = new RegExp('(^|[^\u0621-\u064A])[وفبكل]{0,2}(' + norm(p[3]) + ')');
      var hit = re.test(ev) ? 0 : re.test(all) ? 1 : 2;
      var xy = proj(m, p[1], p[2]);
      return { k: 'map', id: 'p' + hash(m + p[0]), q: p[0], ans: p[0], ev: true, d: 1, r: hit, x: xy[0], y: xy[1], m: m };
    }).sort(function (a, b) { return a.r - b.r; });
  }
  function buildPool() {
    POOL = {};
    SLOTS.forEach(function (s) {
      if (s.k === 'map') { POOL.map = places(); return; }
      var arr = [];
      ST.ls.forEach(function (li) {
        D.L[li].qs.forEach(function (o) {
          var r = kindOf(o, s.k);
          if (r < 0) return;
          if (!o.ev && !ST.other) return;
          arr.push({ o: o, r: r + (o.ev ? 0 : 2) });
        });
      });
      POOL[s.k] = arr;
    });
  }
  function target(i, n) {
    if (ST.lvl === 'low') return 1;
    if (ST.lvl === 'mid') return 2;
    if (ST.lvl === 'high') return 3.2;
    return n > 1 ? 1 + 2.2 * i / (n - 1) : 2;
  }
  function itemOf(s, o) {
    if (s.k === 'map') return { k: 'map', id: o.id, q: o.q, ans: o.ans, ev: true, x: o.x, y: o.y, m: o.m };
    var it = { k: s.k, id: o.id, ev: o.ev, d: o.d, t: o.k };
    if (o.k === 'm') { it.q = o.q; it.c = o.c; it.o = shuffle(o.o); }
    else if (o.k === 't') { it.q = o.q; it.v = o.v; it.x = o.x; }
    else { it.q = s.k === 'dll' ? o.q.replace(/^\s*دلّ?ل\s*(\S*يًّ?ا|\S*يا)?\s*[:：]?\s*(على\s*)?((أن|ان)\s*)?[:：]?\s*/, '') : o.q; it.a = o.a; }
    return it;
  }
  function pickOne(s, used, i, n, sib) {
    var list = POOL[s.k] || [];
    if (s.k === 'map') {
      // أماكن جت في الدروس الأول، ومش لازقة في بعض على الخريطة
      var far = function (o) { return !(sib || []).some(function (q) { return q && q.m === o.m && Math.abs(q.x - o.x) + Math.abs(q.y - o.y) < 110; }); };
      var free = list.filter(function (o) { return !used[o.id] && far(o); });
      if (!free.length) free = list.filter(function (o) { return !used[o.id]; });
      if (!free.length) return null;
      // نوّع: مدينة، دولة، نهر، هضبة… مش نوعين زي بعض لو ينفع
      var kinds = (sib || []).map(function (q) { return q ? placeKind(q.ans) : ''; });
      var diff = free.filter(function (o) { return kinds.indexOf(placeKind(o.q)) < 0; });
      if (diff.length) free = diff;
      var top = free.filter(function (o) { return o.r === free[0].r; });
      return itemOf(s, top[Math.floor(Math.random() * top.length)]);
    }
    var tg = target(i, n), best = null, bs = 1e9;
    var sw = (sib || []).map(function (q) { return q ? words(q.q) : null; });
    list.forEach(function (c) {
      if (used[c.o.id]) return;
      // ما نحطش سؤالين شبه بعض في نفس الورقة
      if (sw.some(function (w) { return w && sim(w, words(c.o.q)) > 0.55; })) return;
      var sc = c.r * 3 + Math.abs(c.o.d - tg) + Math.random() * 1.2 + (c.o.len > 120 ? 1.5 : 0) + (c.o.len > 170 ? 2 : 0);
      if (sc < bs) { bs = sc; best = c.o; }
    });
    if (!best && sw.length) return pickOne(s, used, i, n, null);
    return best ? itemOf(s, best) : null;
  }
  function makeModel(used) {
    var md = {};
    SLOTS.forEach(function (s) {
      var arr = [];
      for (var i = 0; i < s.n; i++) {
        var it = ST.mode === 'me' ? null : pickOne(s, used, i, s.n, arr);
        if (it) used[it.id] = 1;
        arr.push(it);
      }
      if (ST.lvl === 'grad') arr.sort(function (a, b) { return (a ? a.d || 1 : 9) - (b ? b.d || 1 : 9); });
      md[s.k] = arr;
    });
    return md;
  }
  function allUsed() {
    var u = {};
    ['a', 'b'].forEach(function (m) { if (!ST[m]) return; SLOTS.forEach(function (s) { ST[m][s.k].forEach(function (it) { if (it) u[it.id] = 1; }); }); });
    return u;
  }
  function generate() {
    buildPool();
    var used = {};
    ST.a = makeModel(used);
    var usedB = {};
    for (var k in used) usedB[k] = 1;
    ST.b = makeModel(usedB);
    // لو الأسئلة خلصت في النموذج التاني، كمّل من نفس الأسئلة
    SLOTS.forEach(function (s) {
      var own = {};
      ST.b[s.k].forEach(function (it) { if (it) own[it.id] = 1; });
      ST.b[s.k] = ST.b[s.k].map(function (it, i) { if (it || ST.mode === 'me') return it; var n2 = pickOne(s, own, i, s.n, ST.b[s.k]); if (n2) own[n2.id] = 1; return n2; });
    });
    saveST();
  }
  function saveST() {
    var c = {}; for (var k in ST) if (k !== 'img') c[k] = ST[k];
    lsSet('school-mk-' + g, c);
    try { if (ST.img) localStorage.setItem('school-mkimg-' + g, ST.img); else localStorage.removeItem('school-mkimg-' + g); } catch (e) {}
  }
  function lessonNames() {
    return ST.ls.map(function (li) { return D.L[li].t.replace(/^[0-9.]+\s*/, ''); }).join('، ');
  }
  function examTitle() { return 'امتحان دراسات على (' + lessonNames() + ')'; }

  /* ---------- الشاشات ---------- */
  function start(ctx) {
    C = ctx; g = ctx.grade;
    ST = lsGet('school-mk-' + g, null) || { ls: [], lvl: 'grad', other: 0, mode: 'auto', a: null, b: null };
    try { ST.img = localStorage.getItem('school-mkimg-' + g) || ''; } catch (e) { ST.img = ''; }
    if (!ST.map || (ST.map !== 'img' && !MAPS[ST.map])) ST.map = DEFMAP[g] || 'world';
    C.m.innerHTML = '<button id="mkb">➡ رجوع</button><div class="msg">⏳ بجهّز أسئلة الصف…</div>';
    document.getElementById('mkb').onclick = C.back;
    if (C.cache[g]) { D = C.cache[g]; setup(); return; }
    var x = new XMLHttpRequest();
    x.open('GET', '../' + g + '/qbank.json', true);
    x.onload = function () {
      var j = null; try { j = JSON.parse(x.responseText); } catch (e) {}
      if (!j || !j.L) { C.m.innerHTML = '<button id="mkb">➡ رجوع</button><div class="msg">مفيش بنك أسئلة للصف ده لسه.</div>'; document.getElementById('mkb').onclick = C.back; return; }
      D = C.cache[g] = parse(j);
      setup();
    };
    x.onerror = function () { C.m.innerHTML = '<button id="mkb">➡ رجوع</button><div class="msg">مفيش نت دلوقتي.</div>'; document.getElementById('mkb').onclick = C.back; };
    x.send();
  }
  function $(id) { return document.getElementById(id); }
  function each(sel, fn) { [].forEach.call(C.m.querySelectorAll(sel), fn); }

  function setup() {
    var lastU = null, html = '';
    D.L.forEach(function (l, i) {
      if (l.u !== lastU) { lastU = l.u; html += '<div class="w" style="font-weight:800;color:#c0198a">' + esc(l.u) + ' <button data-u="' + esc(l.u) + '" style="font-size:14px;padding:2px 10px">اختار الوحدة كلها</button></div>'; }
      html += '<label class="w" style="display:block"><input type="checkbox" data-l="' + i + '"' + (ST.ls.indexOf(i) >= 0 ? ' checked' : '') + ' style="flex:none;min-width:0;width:22px;height:22px;vertical-align:middle"> ' + esc(l.t) + '</label>';
    });
    C.m.innerHTML = '<button id="mkb">➡ رجوع</button>' +
      '<div class="card"><h3>🧾 صانع الامتحانات</h3><div class="small">ورقة واحدة من ٢٠ • نموذجين بالإجابات • من كتاب التقييمات</div></div>' +
      '<div class="card"><h3>١) اختار الدروس</h3><div style="max-height:320px;overflow:auto">' + html + '</div></div>' +
      '<div class="card"><h3>٢) مستوى الامتحان</h3><div class="row">' + LEVELS.map(function (l) { return '<button data-lv="' + l[0] + '"' + (ST.lvl === l[0] ? ' class="on"' : '') + '>' + l[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="card"><h3>٣) مين يختار الأسئلة؟</h3><div class="row"><button data-md="auto"' + (ST.mode !== 'me' ? ' class="on"' : '') + '>🤖 البرنامج يعمل الامتحان</button><button data-md="me"' + (ST.mode === 'me' ? ' class="on"' : '') + '>✋ أنا أختار الأسئلة</button></div></div>' +
      '<div class="card"><h3>٤) الأسئلة منين؟</h3><div class="w">⭐ من <b>كتاب التقييمات</b> بس (ده الأساس)</div>' +
      '<label class="w" style="display:block"><input type="checkbox" id="oth"' + (ST.other ? ' checked' : '') + ' style="flex:none;min-width:0;width:22px;height:22px;vertical-align:middle"> استخدم كتب تانية كمان لو أسئلة التقييمات مش كفاية</label>' +
      '<div id="othw" class="pill y" style="display:' + (ST.other ? 'block' : 'none') + '">⚠️ تنبيه: فيه أسئلة ممكن تيجي من كتب غير كتاب التقييمات، وهتلاقي جنبها علامة ⚠️</div></div>' +
      '<button id="mkgo" class="big">✨ اعمل الامتحان</button>' + (ST.a ? '<button id="mklast" class="big" style="background:#1faa59">📄 افتح آخر امتحان عملته</button>' : '');
    window.scrollTo(0, 0);
    $('mkb').onclick = C.back;
    each('[data-l]', function (c) { c.onchange = function () { var i = +c.getAttribute('data-l'); ST.ls = ST.ls.filter(function (x) { return x !== i; }); if (c.checked) ST.ls.push(i); ST.ls.sort(function (a, b) { return a - b; }); }; });
    each('[data-u]', function (b) { b.onclick = function () { var u = b.getAttribute('data-u'); D.L.forEach(function (l, i) { if (l.u === u && ST.ls.indexOf(i) < 0) ST.ls.push(i); }); ST.ls.sort(function (a, b2) { return a - b2; }); saveST(); setup(); }; });
    each('[data-lv]', function (b) { b.onclick = function () { ST.lvl = b.getAttribute('data-lv'); each('[data-lv]', function (x) { x.className = x === b ? 'on' : ''; }); }; });
    each('[data-md]', function (b) { b.onclick = function () { ST.mode = b.getAttribute('data-md'); each('[data-md]', function (x) { x.className = x === b ? 'on' : ''; }); }; });
    $('oth').onchange = function () { ST.other = $('oth').checked ? 1 : 0; $('othw').style.display = ST.other ? 'block' : 'none'; };
    $('mkgo').onclick = function () {
      if (!ST.ls.length) { alert('اختار درس واحد على الأقل.'); return; }
      generate(); view = 'a'; preview();
    };
    if ($('mklast')) $('mklast').onclick = function () { buildPool(); view = 'a'; preview(); };
  }

  function slotTotal(s) { return s.n; }
  function itemLine(it) {
    if (!it) return '<span style="color:#b3122f">— لسه ما اخترتش سؤال —</span>';
    var t = esc(it.q);
    if (it.k === 'mc') t += ' <span class="small">(' + it.o.map(esc).join(' – ') + ')</span>';
    return t;
  }
  function ansLine(it) {
    if (!it) return '';
    if (it.k === 'map') return placeKind(it.ans) + ': ' + it.ans;
    if (it.k === 'mc') return it.c;
    if (it.k === 'tf') return it.v ? '✓' : '✗ ' + (it.x ? '(' + it.x + ')' : '');
    return (it.a || []).join(' – ');
  }
  function loadMap(m, cb) {
    if (m === 'img' || SVG[m]) { cb(); return; }
    var x = new XMLHttpRequest();
    x.open('GET', 'maps/' + m + '.svg', true);
    x.onload = function () { if (x.status < 400 && /<svg/.test(x.responseText)) SVG[m] = x.responseText; cb(); };
    x.onerror = function () { cb(); };
    x.send();
  }
  // الخريطة بالأرقام عليها
  function mapSvg(arr, mw, mh) {
    var m = ST.map, t = SVG[m];
    if (!t) return '<div class="mp0">الخريطة</div>';
    var H = proj(m, 0, 0)[2], sc = Math.min(mw / 1000, mh / H), w = Math.round(1000 * sc), h = Math.round(H * sc), r = Math.round(15 / sc), f = Math.round(21 / sc), mk = '';
    // نقطة سودا على المكان بالظبط، والرقم في دايرة جنبها بخط واصل، عشان الرقم ما يغطيش المكان
    var dots = [], put = [], DIR = [[0.7, -0.7], [-0.7, -0.7], [0.7, 0.7], [-0.7, 0.7], [0, -1], [0, 1], [1, 0], [-1, 0]], d = r * 2.3, lw = Math.round(2.2 / sc);
    (arr || []).forEach(function (it) { if (it && it.m === m) dots.push([Math.max(8, Math.min(992, it.x)), Math.max(8, Math.min(H - 8, it.y))]); else dots.push(null); });
    dots.forEach(function (p, i) {
      if (!p) return;
      var best = null;
      for (var k = 0; k < DIR.length && !best; k++) {
        var c = [p[0] + DIR[k][0] * d, p[1] + DIR[k][1] * d];
        if (c[0] < r + 4 || c[0] > 1000 - r - 4 || c[1] < r + 4 || c[1] > H - r - 4) continue;
        var ok = put.every(function (q) { return Math.abs(q[0] - c[0]) + Math.abs(q[1] - c[1]) > r * 2.6; }) &&
          dots.every(function (q, n) { return !q || n === i || Math.abs(q[0] - c[0]) + Math.abs(q[1] - c[1]) > r * 1.4; });
        if (ok) best = c;
      }
      if (!best) best = [Math.max(r + 4, Math.min(1000 - r - 4, p[0] + d * 0.7)), Math.max(r + 4, Math.min(H - r - 4, p[1] - d * 0.7))];
      put.push(best);
      mk += '<line x1="' + p[0] + '" y1="' + p[1] + '" x2="' + Math.round(best[0]) + '" y2="' + Math.round(best[1]) + '" stroke="#000" stroke-width="' + lw + '"/>' +
        '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + Math.round(4.5 / sc) + '" fill="#000"/>' +
        '<circle cx="' + Math.round(best[0]) + '" cy="' + Math.round(best[1]) + '" r="' + r + '" fill="#fff" stroke="#000" stroke-width="' + Math.round(2.5 / sc) + '"/>' +
        '<text x="' + Math.round(best[0]) + '" y="' + Math.round(best[1] + f * 0.36) + '" text-anchor="middle" font-size="' + f + '" font-weight="bold" font-family="Tahoma,Arial,sans-serif" fill="#000">' + ar(i + 1) + '</text>';
    });
    return t.replace(/<svg[^>]*>/, '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 ' + H + '" width="' + w + '" height="' + h + '" style="display:block;margin:0 auto">').replace(/<\/svg>\s*$/, mk + '</svg>');
  }
  // لو الامتحان معمول قبل الخرايط الجديدة، نحط أماكن الخريطة من جديد
  function fixMap() {
    if (ST.map === 'img' || ST.mode === 'me') return;
    var bad = ['a', 'b'].some(function (v) { return ST[v] && ST[v].map.some(function (it) { return it && it.m !== ST.map; }); });
    if (!bad) return;
    buildPool();
    var used = {};
    ['a', 'b'].forEach(function (v) {
      if (!ST[v]) return;
      var arr = [];
      for (var i = 0; i < 4; i++) { var it = pickOne(SLOTS[0], used, i, 4, arr); if (it) used[it.id] = 1; arr.push(it); }
      ST[v].map = arr;
    });
    saveST();
  }
  function preview() {
    if (ST.map !== 'img' && !SVG[ST.map]) { C.m.innerHTML = '<div class="msg">⏳ بجهّز الخريطة…</div>'; loadMap(ST.map, function () { if (!SVG[ST.map]) ST.map = 'img'; preview(); }); return; }
    fixMap();
    var md = ST[view], short = 0, warn = 0;
    var html = '<button id="mkb">➡ رجوع للاختيارات</button>' +
      '<div class="card"><h3>' + esc(examTitle()) + '</h3><div class="row"><button data-v="a"' + (view === 'a' ? ' class="on"' : '') + '>📄 نموذج (أ)</button><button data-v="b"' + (view === 'b' ? ' class="on"' : '') + '>📄 نموذج (ب)</button></div>' +
      '<div class="small">تقدر تعدّل كلام أي سؤال بالضغط عليه. «🔄 بدّل» بيجيب سؤال تاني من نفس النوع، و«📋 اختار» تختار بنفسك.</div></div>';
    var lastS = 0;
    SLOTS.forEach(function (s) {
      if (s.s !== lastS) { if (lastS) html += '</div>'; lastS = s.s; html += '<div class="card"><h3>السؤال ' + ['', 'الأول', 'التاني', 'التالت'][s.s] + ' (' + ar(SECM[s.s]) + ' درجات)</h3>'; }
      html += '<div style="font-weight:800;margin-top:6px">' + s.p + ') ' + esc(hdr(s)) + '</div>';
      if (s.k === 'map') {
        html += '<div class="row">🗺️ الخريطة: <select id="msel" style="font-size:16px;padding:4px">' + Object.keys(MAPS).map(function (k) { return '<option value="' + k + '"' + (ST.map === k ? ' selected' : '') + '>خريطة ' + MAPS[k].t + '</option>'; }).join('') + '<option value="img"' + (ST.map === 'img' ? ' selected' : '') + '>صورة خريطة من عندي</option></select></div>';
        if (ST.map === 'img') html += '<div class="row"><label class="pill b" style="cursor:pointer">🖼️ ' + (ST.img ? 'غيّر صورة الخريطة' : 'حط صورة الخريطة') + '<input type="file" id="mimg" accept="image/*" style="display:none"></label>' + (ST.img ? '<button id="mimgx">✖ شيل الصورة</button>' : '') + '</div>' + (ST.img ? '<img src="' + ST.img + '" style="max-width:100%;max-height:160px;display:block;margin:4px auto">' : '');
        else html += '<div style="max-width:420px;margin:4px auto">' + mapSvg(md.map, 400, 260) + '</div>';
      }
      md[s.k].forEach(function (it, i) {
        if (!it) short++;
        if (it && !it.ev) warn++;
        html += '<div class="w"><b>' + ar(i + 1) + '-</b> ' + (it && !it.ev ? '<span class="pill y">⚠️ مش من التقييمات</span> ' : '') +
          '<span data-ed="' + s.k + '_' + i + '"' + (it ? ' contenteditable="true" style="border-bottom:1px dotted #b98af0"' : '') + '>' + itemLine(it) + '</span>' +
          (it ? '<div class="small">✅ ' + esc(ansLine(it)) + '</div>' : '') +
          '<div class="row"><button data-sw="' + s.k + '_' + i + '" style="font-size:14px;padding:3px 10px">🔄 بدّل</button><button data-pk="' + s.k + '_' + i + '" style="font-size:14px;padding:3px 10px">📋 اختار</button></div></div>';
      });
    });
    html += '</div>';
    if (short) html += '<div class="card"><span class="pill r">فيه ' + ar(short) + ' مكان فاضي.</span> <span class="small">' + (ST.other ? 'مفيش أسئلة كفاية في الدروس دي. اختار دروس أكتر.' : 'أسئلة كتاب التقييمات مش كفاية للدروس دي. اختار دروس أكتر، أو ارجع وعلّم على «استخدم كتب تانية».') + '</span></div>';
    if (warn) html += '<div class="card"><span class="pill y">⚠️ فيه ' + ar(warn) + ' سؤال من كتب غير كتاب التقييمات.</span></div>';
    html += '<button id="pdf" class="big" style="background:#b91c1c">⬇ نزّل الامتحان PDF (النموذجين والإجابات)</button>' +
      '<button id="pa" class="big">👀 افتح نموذج (' + (view === 'a' ? 'أ' : 'ب') + ') عشان تطبعه</button>' +
      '<button id="pk" class="big" style="background:#334155">👀 افتح الإجابات (النموذجين)</button>' +
      '<button id="dl" class="big" style="background:#1faa59">👀 افتح الكل: النموذجين والإجابات</button>' +
      '<div class="small" style="text-align:center">الامتحان بيفتح في صفحة لوحده. بصّ عليه وبعدين اضغط Ctrl+P واطبع.</div>' +
      '<button id="sd" class="big" style="background:#ea580c">📤 ابعته للطلاب يحلّوه على التطبيق</button>' +
      '<div class="small" style="text-align:center">الطلاب بيحلّوا من غير سؤال الخريطة. الاختيار والصح والغلط بيتصححوا لوحدهم، والمقالي بتعتمده انت من «الامتحانات والواجب».</div>';
    C.m.innerHTML = html;
    $('mkb').onclick = setup;
    each('[data-v]', function (b) { b.onclick = function () { view = b.getAttribute('data-v'); preview(); }; });
    each('[data-ed]', function (sp) {
      sp.oninput = function () {
        var p = sp.getAttribute('data-ed').split('_'), it = ST[view][p[0]][+p[1]];
        if (!it) return;
        var tx = sp.textContent;
        if (it.k === 'mc') tx = tx.replace(/\s*\([^()]*\)\s*$/, '');
        it.q = tx.trim(); saveST();
      };
    });
    each('[data-sw]', function (b) {
      b.onclick = function () {
        var p = b.getAttribute('data-sw').split('_'), s = SLOTS.filter(function (x) { return x.k === p[0]; })[0];
        var sib = ST[view][p[0]].filter(function (x, n) { return n !== +p[1]; });
        var it = pickOne(s, allUsed(), +p[1], s.n, sib);
        if (!it) { alert('مفيش سؤال تاني من النوع ده في الدروس اللي اخترتها.'); return; }
        ST[view][p[0]][+p[1]] = it; saveST(); preview();
      };
    });
    each('[data-pk]', function (b) { b.onclick = function () { var p = b.getAttribute('data-pk').split('_'); chooser(p[0], +p[1]); }; });
    if ($('mimg')) $('mimg').onchange = function () {
      var f = $('mimg').files[0]; if (!f) return;
      var r = new FileReader();
      r.onload = function () { shrink(r.result, function (u) { ST.img = u; saveST(); preview(); }); };
      r.readAsDataURL(f);
    };
    if ($('mimgx')) $('mimgx').onclick = function () { ST.img = ''; saveST(); preview(); };
    $('msel').onchange = function () { ST.map = $('msel').value; saveST(); preview(); };
    $('pdf').onclick = function () { makePdf([paper(ST.a, 'a', false), paper(ST.b, 'b', false), paper(ST.a, 'a', true), paper(ST.b, 'b', true)]); };
    $('pa').onclick = function () { openDoc([paper(ST[view], view, false)]); };
    $('pk').onclick = function () { openDoc([paper(ST.a, 'a', true), paper(ST.b, 'b', true)]); };
    $('dl').onclick = function () { openDoc([paper(ST.a, 'a', false), paper(ST.b, 'b', false), paper(ST.a, 'a', true), paper(ST.b, 'b', true)]); };
    $('sd').onclick = send;
  }
  function shrink(url, done) {
    var im = new Image();
    im.onload = function () {
      var w = im.width, h = im.height, mx = 1100;
      if (w > mx) { h = Math.round(h * mx / w); w = mx; }
      try { var cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').drawImage(im, 0, 0, w, h); done(cv.toDataURL('image/jpeg', 0.8)); } catch (e) { done(url); }
    };
    im.onerror = function () { done(url); };
    im.src = url;
  }
  function chooser(k, i) {
    var s = SLOTS.filter(function (x) { return x.k === k; })[0], list = POOL[k] || [], used = allUsed();
    var rows = list.map(function (c, n) {
      var o = s.k === 'map' ? c : c.o;
      if (used[o.id]) return '';
      return '<label class="w" style="display:block;cursor:pointer"><input type="radio" name="ch" value="' + n + '" style="flex:none;min-width:0;width:20px;height:20px;vertical-align:middle"> ' + (s.k === 'map' ? (o.r === 0 ? '⭐ ' : o.r === 1 ? '📘 ' : '') : o.ev ? '⭐ ' : '⚠️ ') + esc(o.q) + '</label>';
    }).join('');
    C.m.innerHTML = '<button id="mkb">➡ رجوع</button><div class="card"><h3>📋 اختار سؤال: ' + esc(hdr(s)) + '</h3>' + (s.k === 'map' ? '<div class="small">⭐ مذكور في التقييمات • 📘 مذكور في كتاب تاني</div>' : '<div class="small">⭐ من كتاب التقييمات • ⚠️ من كتاب تاني</div>') +
      (rows || '<div class="msg">مفيش أسئلة تانية من النوع ده.</div>') + '</div><button id="chok" class="big">✔ حط السؤال ده</button>';
    window.scrollTo(0, 0);
    $('mkb').onclick = preview;
    $('chok').onclick = function () {
      var r = C.m.querySelector('input[name=ch]:checked');
      if (!r) { alert('اختار سؤال.'); return; }
      var c = list[+r.value];
      ST[view][k][i] = itemOf(s, s.k === 'map' ? c : c.o); saveST(); preview();
    };
  }

  /* ---------- الورقة ---------- */
  var PCSS = '@page{size:A4;margin:9mm}' +
    '.pp{font-family:"Segoe UI",Tahoma,Arial,sans-serif;direction:rtl;color:#000;font-size:12pt;font-weight:700;line-height:1.42;background:#fff}.pp *{color:#000}' +
    '.pp table.hd{width:100%;border-collapse:collapse;border:2px solid #000;margin-bottom:6px}.pp table.hd td{border:1px solid #000;padding:4px 8px;vertical-align:middle;text-align:center}' +
    '.pp .tt{font-size:14.5pt;font-weight:800}.pp .gr{font-size:15pt;font-weight:800;white-space:nowrap}' +
    '.pp .q{font-weight:800;margin:7px 0 2px;font-size:13pt;border-bottom:1px solid #000}.pp .q span{float:left;font-weight:700}' +
    '.pp .p{font-weight:800;margin:3px 0 1px}.pp ol{margin:0;padding-right:22px}.pp li{margin:1px 0}' +
    '.pp .mp{border:1px dashed #000;height:4.3cm;text-align:center;color:#777;margin:3px 0}.pp .mp img{max-width:100%;max-height:4.2cm}' +
    '.pp ol{list-style-type:arabic-indic}.pp .mapl,.pp .mapl2{list-style:none;padding:0}.pp .mapl li{display:inline-block;width:22%;vertical-align:top;margin-left:2%}.pp table.mt{width:100%;border-collapse:collapse;margin:2px 0;table-layout:fixed}.pp table.mt td{vertical-align:top;padding:0 4px}.pp td.mtm{padding:0}.pp td.mtm svg{max-width:none}.pp .mapl2 li{display:inline-block;width:46%;margin:6px 2% 6px 0}.pp .ln{display:block;white-space:nowrap;overflow:hidden;color:#555!important;font-weight:400}.pp svg{max-width:100%}.pp .ft{text-align:center;font-weight:800;margin-top:8px;font-size:13pt}' +
    '.pp .an{color:#0d5d2a!important;font-weight:700}.pp .ln{color:#555!important}';
  // لو الورقة أطول من صفحة A4 بتتصغّر لوحدها عشان تيجي في صفحة واحدة
  function fit() { var ps = document.querySelectorAll('.pp'), mx = 1040; for (var i = 0; i < ps.length; i++) { ps[i].style.zoom = 1; var h = ps[i].scrollHeight; if (h > mx) ps[i].style.zoom = (mx / h).toFixed(3); } }
  var FIT = fit.toString();
  function slotHtml(s, md, withAns) {
    var h = '<div class="p">' + s.p + ') ' + esc(hdr(s)) + '</div>';
    if (s.k === 'map' && !withAns) h += '<div class="mp">' + (ST.img ? '<img src="' + ST.img + '">' : '<br>الخريطة') + '</div>';
    h += '<ol' + (s.k === 'map' ? ' class="mapl"' : '') + '>';
    md[s.k].forEach(function (it, i) {
      if (!it) { h += '<li>..........................................</li>'; return; }
      var line = (s.k === 'map' ? ar(i + 1) + '- ' : '') + esc(it.q);
      if (it.k === 'mc') line += ' (' + it.o.map(esc).join(' – ') + ')';
      if (it.k === 'tf') line += ' (&nbsp;&nbsp;&nbsp;&nbsp;)';
      if (withAns) line += '<br><span class="an">◄ ' + esc(ansLine(it)) + '</span>';
      else if (it.k === 'dll' || it.k === 'rel' || it.k === 'mix') line += '<span class="ln">' + new Array(160).join('.') + '</span>';
      h += '<li>' + line + '</li>';
    });
    return h + '</ol>';
  }
  function paper(md, which, withAns) {
    var gname = C.gname || '';
    var h = '<div class="pp">' +
      '<table class="hd"><tr><td style="width:24%"><b>مستر شريف حشيش</b><br>' + esc(gname) + '</td><td><div class="tt">' + esc(examTitle()) + '</div>نموذج (' + (which === 'a' ? 'أ' : 'ب') + ')' + (withAns ? ' • <b>نموذج الإجابة</b>' : '') + '</td>' +
      '<td style="width:20%" class="gr">' + (withAns ? '٢٠ درجة' : 'الدرجة:<br>....... / ٢٠') + '</td></tr>' +
      (withAns ? '' : '<tr><td colspan="3" style="text-align:right">اسم الطالب: ......................................................................</td></tr>') + '</table>';
    var lastS = 0, skip = {};
    var svgOk = ST.map !== 'img' && SVG[ST.map], tall = svgOk && proj(ST.map, 0, 0)[2] >= 700;
    SLOTS.forEach(function (s) {
      if (skip[s.k]) return;
      if (s.s !== lastS) { lastS = s.s; h += '<div class="q">السؤال ' + ['', 'الأول', 'الثاني', 'الثالث'][s.s] + ':<span>(' + ar(SECM[s.s]) + ' درجات)</span></div>'; }
      if (s.k === 'map' && svgOk) {
        var lis = '';
        md.map.forEach(function (it, i) { lis += '<li>' + ar(i + 1) + '- ' + (it ? placeKind(it.ans) + ': ' : '') + (withAns ? (it ? '<span class="an">' + esc(it.ans) + '</span>' : '') : '.......................') + '</li>'; });
        h += '<div class="p">' + s.p + ') ' + esc(hdr(s)) + '</div>';
        // الخريطة يمين، والأرقام وسؤال (ب) جنبها عشان الورقة تيجي في صفحة
        skip.dll = 1;
        var mw = tall ? 330 : 410, mh = tall ? 300 : 260, sv = mapSvg(md.map, mw, mh), ww = +(sv.match(/width="(\d+)"/) || [0, mw])[1];
        h += '<table class="mt"><tr><td class="mtm" style="width:' + (ww + 6) + 'px">' + sv + '</td><td class="mtl"><ol class="mapl2">' + lis + '</ol>' + slotHtml(SLOTS[1], md, withAns) + '</td></tr></table>';
        return;
      }
      h += slotHtml(s, md, withAns);
    });
    h += '<div class="ft">مع تمنياتي بالنجاح ❤️</div></div>';
    return h;
  }
  function printHtml(body) {
    var box = document.getElementById('mkprint');
    if (!box) {
      box = document.createElement('div'); box.id = 'mkprint';
      var st = document.createElement('style');
      st.textContent = '#mkprint{display:none}@media print{body.mkp>*{display:none!important}body.mkp>#mkprint{display:block!important}body.mkp{background:#fff}}' + PCSS;
      document.head.appendChild(st);
      document.body.appendChild(box);
    }
    box.innerHTML = body;
    box.style.cssText = 'display:block;position:absolute;left:-9999px;top:0;width:718px';
    fit();
    box.style.cssText = '';
    document.body.className += ' mkp';
    setTimeout(function () {
      window.print();
      setTimeout(function () { document.body.className = document.body.className.replace(/\s*mkp/g, ''); }, 800);
    }, 150);
  }
  /* ---------- ملف PDF: كل ورقة بتترسم صورة واضحة (ضعف المقاس) وتتحط في صفحة A4 ---------- */
  function makePdf(pages) {
    var btn = $('pdf'), old = btn.textContent;
    btn.disabled = true; btn.textContent = '⏳ بعمل ملف PDF…';
    var box = document.createElement('div');
    box.style.cssText = 'position:absolute;left:-99999px;top:0;width:726px;background:#fff';
    var st = '<style>' + PCSS + '</style>';
    box.innerHTML = st + pages.join('');
    document.body.appendChild(box);
    var ps = box.querySelectorAll('.pp'), mx = 1040, imgs = [], i;
    for (i = 0; i < ps.length; i++) { var h = ps[i].scrollHeight; if (h > mx) ps[i].style.zoom = (mx / h).toFixed(3); }
    var xs = new XMLSerializer(), parts = [];
    for (i = 0; i < ps.length; i++) parts.push(xs.serializeToString(ps[i]));
    var css = xs.serializeToString(box.querySelector('style'));
    box.parentNode.removeChild(box);
    var W = 794, H = 1123, S = 2;
    function one(k) {
      if (k >= parts.length) { done(); return; }
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W * S + '" height="' + H * S + '" viewBox="0 0 ' + W + ' ' + H + '"><foreignObject x="0" y="0" width="' + W + '" height="' + H + '">' +
        '<div xmlns="http://www.w3.org/1999/xhtml" style="width:' + W + 'px;height:' + H + 'px;background:#fff;box-sizing:border-box;padding:34px">' + css + parts[k] + '</div></foreignObject></svg>';
      var im = new Image();
      im.onload = function () {
        try {
          var cv = document.createElement('canvas'); cv.width = W * S; cv.height = H * S;
          var cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(im, 0, 0, cv.width, cv.height);
          imgs.push({ w: cv.width, h: cv.height, d: cv.toDataURL('image/jpeg', 0.9) });
        } catch (e) { fail(); return; }
        one(k + 1);
      };
      im.onerror = fail;
      im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    }
    function fail() { btn.disabled = false; btn.textContent = old; alert('ما عرفتش أعمل الـ PDF. استخدم «افتح الكل» واضغط Ctrl+P واختار «حفظ كـ PDF».'); }
    function done() {
      var blob = pdfBlob(imgs), name = 'امتحان دراسات - ' + lessonNames().slice(0, 60).replace(/[\\\/:*?"<>|]/g, '') + '.pdf';
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.parentNode.removeChild(a); }, 4000);
      btn.disabled = false; btn.textContent = '✅ نزل الملف PDF، دوس تاني لو عايز نسخة تانية';
    }
    one(0);
  }
  // ملف PDF بسيط: كل صفحة فيها صورة JPEG مالية صفحة A4
  function pdfBlob(imgs) {
    var chunks = [], len = 0, offs = [], n = 2 + imgs.length * 3;
    function add(x) { if (typeof x === 'string') { var u = new Uint8Array(x.length); for (var i = 0; i < x.length; i++) u[i] = x.charCodeAt(i) & 255; x = u; } chunks.push(x); len += x.length; }
    function obj(id, body, bin) { offs[id] = len; add(id + ' 0 obj\n' + body); if (bin) { add(bin); add('\nendstream'); } add('\nendobj\n'); }
    add('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
    var kids = [];
    for (var i = 0; i < imgs.length; i++) kids.push((3 + i * 3) + ' 0 R');
    obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
    obj(2, '<< /Type /Pages /Kids [' + kids.join(' ') + '] /Count ' + imgs.length + ' >>');
    imgs.forEach(function (im, i) {
      var p = 3 + i * 3, b64 = im.d.split(',')[1], raw = atob(b64), bin = new Uint8Array(raw.length);
      for (var j = 0; j < raw.length; j++) bin[j] = raw.charCodeAt(j);
      var cs = 'q 595.28 0 0 841.89 0 0 cm /Im' + i + ' Do Q';
      obj(p, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im' + i + ' ' + (p + 2) + ' 0 R >> >> /Contents ' + (p + 1) + ' 0 R >>');
      obj(p + 1, '<< /Length ' + cs.length + ' >>\nstream\n', cs);
      obj(p + 2, '<< /Type /XObject /Subtype /Image /Width ' + im.w + ' /Height ' + im.h + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + bin.length + ' >>\nstream\n', bin);
    });
    var x = len, t = 'xref\n0 ' + (n + 1) + '\n0000000000 65535 f \n';
    for (var k = 1; k <= n; k++) t += ('0000000000' + offs[k]).slice(-10) + ' 00000 n \n';
    add(t + 'trailer\n<< /Size ' + (n + 1) + ' /Root 1 0 R >>\nstartxref\n' + x + '\n%%EOF');
    return new Blob(chunks, { type: 'application/pdf' });
  }
  // بيفتح الامتحان في صفحة لوحده عشان تشوفه وتطبعه بـ Ctrl+P
  function openDoc(pages) {
    var doc = '<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>' + esc(examTitle()) + '</title><style>' +
      'body{margin:0;background:#9aa3ad;font-family:"Segoe UI",Tahoma,Arial,sans-serif}' + PCSS +
      '.pg{width:192mm;padding:9mm;margin:12px auto;background:#fff;box-shadow:0 2px 10px rgba(0,0,0,.35)}' +
      '.bar{position:sticky;top:0;background:#3b0764;color:#fff;text-align:center;padding:10px;font-size:18px;font-weight:700;direction:rtl;z-index:9}' +
      '.bar button{font-size:18px;font-weight:700;padding:6px 18px;margin:0 8px;border:0;border-radius:8px;background:#facc15;color:#000;cursor:pointer}' +
      '@media print{body{background:#fff}.bar{display:none}.pg{width:auto;padding:0;margin:0;box-shadow:none;page-break-after:always}.pg:last-child{page-break-after:auto}}</style></head><body>' +
      '<div class="bar">اضغط <b>Ctrl+P</b> عشان تطبع <button onclick="window.print()">🖨️ اطبع</button></div>' +
      pages.map(function (p) { return '<div class="pg">' + p + '</div>'; }).join('') +
      '<scr' + 'ipt>' + FIT + ';fit();</scr' + 'ipt></body></html>';
    var w = null;
    try { w = window.open('', '_blank'); } catch (e) {}
    if (!w) { printHtml(pages.join('<div style="page-break-before:always"></div>')); return; }
    w.document.open(); w.document.write(doc); w.document.close();
    try { w.focus(); } catch (e) {}
  }
  function send() {
    var md = ST[view], qs = [];
    SLOTS.forEach(function (s) {
      if (s.k === 'map') return;
      md[s.k].forEach(function (it) {
        if (!it) return;
        if (it.k === 'mc') qs.push({ t: 'c', q: it.q, o: it.o, a: it.o.indexOf(it.c), m: 1 });
        else if (it.k === 'tf') qs.push({ t: 't', q: it.q, a: !!it.v, fix: it.x || '', m: 1 });
        else qs.push({ t: 'e', q: (it.k === 'dll' ? 'دلّل: ' : '') + it.q, pts: it.a || [], m: 1 });
      });
    });
    if (!qs.length) { alert('مفيش أسئلة.'); return; }
    var name = examTitle();
    if (!confirm('تبعت «' + name + '» نموذج (' + (view === 'a' ? 'أ' : 'ب') + ') لكل طلاب الصف؟ (' + ar(qs.length) + ' سؤال من غير الخريطة)')) return;
    $('sd').disabled = true;
    C.call({ a: 'make', x: { g: g, title: name, kind: 'exam', to: [], qs: qs } }, function (j) {
      if (j && j.ok) { alert('✅ اتبعت للطلاب'); C.back(); }
      else { $('sd').disabled = false; alert(j && j.e === 'big' ? 'الأسئلة كتير قوي.' : 'ما اتبعتش. اتأكد من النت.'); }
    });
  }

  window.MAKER = start;
})();

/* © 2026 مستر شريف حشيش — جميع الحقوق محفوظة. ممنوع النسخ أو التعديل أو إعادة الاستخدام أو النشر بدون إذن كتابي من مستر شريف حشيش. */
/* مكتبة الأسئلة المقالية + التلخيص (HTML و PDF). ES5 عشان كروم القديم.
   كل الأسئلة والإجابات من بنك أسئلة الصف (qbank.json) زي ما هي: من الكتاب المدرسي وكتاب التقييمات والتدريبات،
   من غير أي إضافة من برّه. السؤال المتكرر بيتجمع مرة واحدة ومعاه كل مصادره. */
(function () {
  var E = {};
  var ORD = ['', 'الأولى', 'الثانية', 'الثالثة', 'الرابعة', 'الخامسة', 'السادسة', 'السابعة', 'الثامنة'];
  E.num = function (t) { return (String(t).match(/^\d+\.\d+/) || [''])[0]; };
  E.unitOf = function (t) {
    if (/مراجعة الكتاب|ليلة الامتحان|أسئلة الكتاب المدرسي/.test(t)) return 'المراجعة العامة';
    var n = parseInt(t, 10);
    return n ? 'الوحدة ' + (ORD[n] || n) : 'دروس أخرى';
  };
  // قايمة دروس ← وحدات بنفس الترتيب: [{u:'الوحدة الأولى', ix:[0,1,2]}]
  E.units = function (titles) {
    var out = [], at = {};
    titles.forEach(function (t, i) { var u = E.unitOf(t); if (!(u in at)) { at[u] = out.length; out.push({ u: u, ix: [] }); } out[at[u]].ix.push(i); });
    return out;
  };
  // درس مراجعة؟ (مراجعة وحدة ← تلخيص الوحدة، مراجعة الكتاب/ليلة الامتحان ← المنهج كله)
  E.reviewOf = function (t) {
    if (/مراجعة الكتاب|ليلة الامتحان|أسئلة الكتاب المدرسي/.test(t)) return 'all';
    if (/مراجعة الوحدة/.test(t)) return 'unit';
    return '';
  };

  // ---------- أنواع الأسئلة (بالترتيب اللي بيظهر في التلخيص) ----------
  var T = [
    ['mq', 'ما المقصود؟', '📖', '#4338ca'],
    ['al', 'ما العلاقة؟', '🔗', '#0e7490'],
    ['dl', 'دلّل', '🧾', '#7c3aed'],
    ['tf', 'بمَ تفسر؟ (علّل)', '💡', '#c2410c'],
    ['nt', 'ما النتائج؟', '🎯', '#15803d'],
    ['yh', 'ماذا يحدث لو…؟', '⚡', '#b91c1c'],
    ['qr', 'قارن', '⚖️', '#1d4ed8'],
    ['sh', 'أوجه الشبه والاختلاف', '🔀', '#0f766e'],
    ['st', 'استنتج', '🧠', '#9333ea'],
    ['zk', 'اذكر', '📝', '#a16207'],
    ['wd', 'وضّح', '🔍', '#0369a1'],
    ['ah', 'ما أهمية / ما دور؟', '⭐', '#be185d'],
    ['ms', 'المصطلحات والشخصيات', '🏷️', '#475569'],
    ['sn', 'صنّف ورتّب', '🗂️', '#4d7c0f'],
    ['ry', 'رأيك ومقترحاتك', '💬', '#6d28d9'],
    ['ot', 'أسئلة متنوعة', '❓', '#334155']
  ];
  E.TYPES = T;
  var TI = {};
  T.forEach(function (t, i) { TI[t[0]] = i; });
  function nz(s) {
    return String(s || '').replace(/[ً-ْٰـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/[٠-٩]/g, function (c) { return String(c.charCodeAt(0) - 0x0660); });
  }
  E.nz = nz;
  // نوع السؤال من كلامه. null = مش سؤال مقالي للتلخيص (أكمل، صوّب، خريطة أو صورة)
  E.kind = function (text) {
    var s = nz(text).replace(/^[\s«"(\-–•.0-9]+/, '');
    if (/\.{4,}|…|_{3,}/.test(s)) return null;
    if (/^(اكمل|صوب|ضع|تخير|اختر)|خريطه|خريطة|الصوره|صوره|الشكل|الرسم|لاحظ|الجدول التالي|مستوي القمه/.test(s)) return null;
    if (/المقصود|ما مدلول|اشرح مدلول|ما مفهوم|ما معني|^عرف/.test(s)) return 'mq';
    if (/قارن/.test(s)) return 'qr';
    if (/اوجه الشبه|وجه الشبه|اوجه الاختلاف|وجه الاختلاف|الفرق بين|ما الفرق|حدد المختلف|حدد وجه|حدد اوجه|ما اوجه/.test(s)) return 'sh';
    if (/العلاقه|العلاقة/.test(s)) return 'al';
    if (/^(دلل|برهن)|دلل علي صحه|دلل علي صحة|^(اثبت|ثبت|ايد|اكد) صح|^اثبت|^حدد مدي صحه|^حدد مدي صحة|اثبت مدي صحه|اثبت مدي صحة|اثبت صحه|اثبت صحة/.test(s)) return 'dl';
    if (/^(بم|بما|بماذا) تفسر|^فسر|^علل|^لماذا|^لم /.test(s)) return 'tf';
    if (/ماذا يحدث|ماذا يترتب|ماذا لو|ماذا كان سيحدث|ماذا كان يحدث|ماذا سيحدث/.test(s)) return 'yh';
    if (/النتائج|نتائج|نتيجه|نتيجة|ترتب علي|المترتبه|المترتبة|الاثر|^ما اثر|^حدد اثر|وضح اثر/.test(s)) return 'nt';
    if (/استنتج|استخلص|علام يدل|ما مدلول/.test(s)) return 'st';
    if (/اهميه|اهمية|^ما دور|^وضح دور|^اذكر دور/.test(s)) return 'ah';
    if (/^(اذكر|عدد|اكتب (اثنين|ثلاث|هدفين|احد|مثال|اسباب|بعض)|حدد|ما اهم|ما اسباب|ما مظاهر|ما خصائص|ما مميزات|ما العوامل|ما الجهود|ما مراحل|ما صفات|ما اجراءات|ما الحدود|ما اشكال|ما انواع|ما مصادر|ما طرق|ما وسائل)|اذكر مثال/.test(s)) return 'zk';
    if (/^(وضح|اشرح|بين|كيف|لخص|صف)/.test(s)) return 'wd';
    if (/^(اكتب المصطلح|اكتب المفهوم|اكتب ما|ما اسم|من هو|من هي|لمن (تنسب|ينسب)|ما الاسم)/.test(s)) return 'ms';
    if (/^(صنف|رتب)/.test(s)) return 'sn';
    if (/رايك|مقترح|توقع|لو كنت|^اقترح|اكتب فقره|اكتب فقرة/.test(s)) return 'ry';
    return 'ot';
  };
  function key(text) { return nz(text).replace(/[^ء-ي0-9a-z]+/gi, ''); }

  // ---------- المكتبة من بنك الأسئلة ----------
  // كل سؤال: {q, a:[نقط], k, ln:'1.1', lt, u, src:[أسماء المصادر], taq, book, n:مرات ظهوره}
  var BOOK = /الكتاب المدرسي|اختبر نفسك/;
  E.lib = function (qb) {
    var B = (qb && qb.B) || [], st = B.indexOf('كتاب التقييمات'), out = [];
    ((qb && qb.L) || []).forEach(function (l) {
      var ln = E.num(l.t), at = {}, u = l.u || E.unitOf(l.t);
      (l.q || []).forEach(function (q) {
        if (q[0] !== 'e') return;
        var k = E.kind(q[2]);
        if (!k) return;
        var pts = [].concat(q[4] || []).filter(function (x) { return String(x).replace(/\s+/g, ''); });
        if (!pts.length) return;
        var kk = key(q[2]), src = [].concat(q[1] || []), x = at[kk];
        if (!x) { x = at[kk] = { q: String(q[2]).replace(/^\s+|\s+$/g, ''), a: pts, k: k, ln: ln, lt: l.t, u: u, src: [], taq: false, book: false, n: 0, key: kk }; out.push(x); }
        x.n++;
        var isT = st >= 0 && src.indexOf(st) >= 0;
        // الإجابة: بتاعة كتاب التقييمات الأول، وبعدين الأكمل
        if (isT && !x.taq) x.a = pts;
        else if (!x.taq && pts.join(' ').length > x.a.join(' ').length) x.a = pts;
        src.forEach(function (i) { var nm = B[i]; if (nm && x.src.indexOf(nm) < 0) x.src.push(nm); });
        if (isT) x.taq = true;
        if (src.some(function (i) { return BOOK.test(B[i] || ''); })) x.book = true;
      });
    });
    out.forEach(function (x) { x.rep = Math.max(x.src.length, x.n); x.imp = x.taq || x.book || x.rep >= 2; });
    return out;
  };
  // أسئلة دروس معينة (nums = {'1.1':1} أو null للكل)، من غير تكرار حتى لو السؤال في أكتر من درس
  E.pick = function (lib, nums, onlyImp) {
    var seen = {}, out = [];
    lib.forEach(function (x) {
      if (nums && !nums[x.ln]) return;
      if (onlyImp && !x.imp) return;
      var s = seen[x.key];
      if (s) { // نفس السؤال في درس تاني: يتجمع مع الأول
        x.src.forEach(function (n) { if (s.src.indexOf(n) < 0) s.src.push(n); });
        s.n += x.n; s.rep = Math.max(s.src.length, s.n); s.taq = s.taq || x.taq; s.book = s.book || x.book; s.imp = true;
        return;
      }
      var c = {}; for (var p in x) c[p] = x[p];
      c.src = x.src.slice();
      seen[x.key] = c; out.push(c);
    });
    return out;
  };
  // «أهم الأسئلة» لتلخيص المنهج: كل المهم (تقييمات، كتاب، متكرر)، ولو الدرس أسئلته المهمة قليلة
  // يتكمّل لحد min سؤال من باقي أسئلة الدرس، بالتبادل بين الأنواع
  E.essential = function (lib, min) {
    min = min || 25;
    var by = {}, order = [], out = [];
    lib.forEach(function (x) { if (!by[x.ln]) { by[x.ln] = []; order.push(x.ln); } by[x.ln].push(x); });
    order.forEach(function (ln) {
      var a = by[ln], got = a.filter(function (x) { return x.imp; }), rest = {}, ks = [];
      a.forEach(function (x) { if (x.imp) return; if (!rest[x.k]) { rest[x.k] = []; ks.push(x.k); } rest[x.k].push(x); });
      ks.sort(function (p, q) { return TI[p] - TI[q]; });
      var more = true;
      while (got.length < min && more) { more = false; ks.forEach(function (k) { if (got.length < min && rest[k].length) { got.push(rest[k].shift()); more = true; } }); }
      a.forEach(function (x) { if (got.indexOf(x) >= 0) out.push(x); });
    });
    return out;
  };
  function rank(x) { return (x.taq ? 0 : x.book ? 1 : 2) * 1000 - Math.min(x.rep, 999); }
  // [{k,label,icon,color,items}] بترتيب الأنواع؛ جوه كل نوع: التقييمات، الكتاب، الأكتر تكرار
  E.group = function (list) {
    var by = {};
    list.forEach(function (x, i) { x._i = i; (by[x.k] = by[x.k] || []).push(x); });
    var out = [];
    T.forEach(function (t) {
      var a = by[t[0]];
      if (!a) return;
      a.sort(function (p, q) { return rank(p) - rank(q) || p._i - q._i; });
      out.push({ k: t[0], label: t[1], icon: t[2], color: t[3], items: a });
    });
    return out;
  };
  // وحدات ← أنواع (للتلخيص اللي فيه أكتر من وحدة)
  E.byUnit = function (list) {
    var us = [], at = {};
    list.forEach(function (x) { if (!(x.u in at)) { at[x.u] = us.length; us.push({ u: x.u, list: [] }); } us[at[x.u]].list.push(x); });
    return us.map(function (u) { return { u: u.u, groups: E.group(u.list), count: u.list.length }; });
  };

  // ---------- الشكل ----------
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  E.CSS =
    '.es{direction:rtl;font-family:"Segoe UI",Tahoma,Arial,sans-serif;color:#1e1b4b;line-height:1.75}' +
    '.es-hd{background:#312e81;background:linear-gradient(135deg,#312e81,#7c3aed 60%,#db2777);color:#fff;border-radius:18px;padding:16px 18px;margin:0 0 14px;text-align:center}' +
    '.es-hd h1{margin:0;font-size:26px;line-height:1.5}.es-hd .es-sub{font-size:15px;opacity:.95;margin-top:4px}' +
    '.es-hd .es-tch{display:inline-block;margin-top:8px;background:rgba(255,255,255,.18);border-radius:20px;padding:2px 14px;font-weight:bold;font-size:15px}' +
    '.es-key{font-size:13px;color:#475569;text-align:center;margin:-4px 0 12px}.es-key span{display:inline-block;margin:2px 4px}' +
    '.es-un{margin:18px 0 10px;padding:10px 14px;border-radius:14px;background:#fef3c7;border:3px solid #f59e0b;color:#78350f;font-size:22px;font-weight:bold;text-align:center}' +
    '.es-ty{margin:14px 0 8px;padding:8px 14px;border-radius:12px;color:#fff;font-size:20px;font-weight:bold}' +
    '.es-ty small{font-weight:normal;font-size:14px;opacity:.9;margin-right:6px}' +
    '.es-q{background:#fff;border:2px solid #e2e8f0;border-right:7px solid #7c3aed;border-radius:12px;padding:9px 12px;margin:0 0 9px;page-break-inside:avoid}' +
    '.es-q.es-imp{background:#faf7ff;border-color:#d8c8fb;box-shadow:inset 0 0 0 1px #efe7ff}' +
    '.es-ib{display:inline-block;font-size:12px;font-weight:bold;line-height:1.6;color:#4c1d95;background:#f1e8ff;border:1px solid #b99cf0;border-radius:10px;padding:0 8px;margin-right:6px;vertical-align:middle;white-space:nowrap}' +
    '.es-qt{font-size:18px;font-weight:bold;color:#1e1b4b}.es-qt .es-n{display:inline-block;min-width:26px;height:26px;line-height:26px;border-radius:13px;background:#1e1b4b;color:#fff;text-align:center;font-size:14px;margin-left:6px;padding:0 4px}' +
    '.es-a{margin-top:6px;background:#ecfdf5;border-radius:10px;padding:6px 10px;font-size:17px;color:#14532d}' +
    '.es-a b.es-al{color:#15803d}.es-a ul{margin:2px 0 0;padding:0 20px 0 0}.es-a li{margin:1px 0}' +
    '.es-bd{margin-top:5px}.es-bd span{display:inline-block;font-size:12px;border-radius:10px;padding:1px 8px;margin:0 0 0 5px;font-weight:bold}' +
    '.es-t{background:#fde68a;color:#78350f}.es-b{background:#dbeafe;color:#1e3a8a}.es-r{background:#fce7f3;color:#9d174d}.es-l{background:#e0f2fe;color:#075985}' +
    'mark.es-m{background:#fef08a;color:inherit;padding:0 2px;border-radius:3px}' +
    '.es-ft{text-align:center;color:#64748b;font-size:13px;margin-top:16px}';
  // ---------- عرض الإجابة: مقارنة = جدول ملون (بالطول مربعات تحت بعض)، نقط = ① ② ③ ملونة ----------
  var CN = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳', KC = ['#7c3aed', '#2563eb', '#0d9488', '#ea580c', '#db2777', '#16a34a'], KB = ['#f5f3ff', '#eff6ff', '#f0fdfa', '#fff7ed', '#fdf2f8', '#f0fdf4'];
  var ACSS = '.es-ol{list-style:none;margin:4px 0 0;padding:0}.es-ol li{position:relative;margin:4px 0;padding:4px 36px 4px 8px;border-radius:9px;border-right:4px solid #7c3aed;background:#fff;line-height:1.7}' +
    '.es-cn{position:absolute;right:8px;top:3px;font-size:1.2em;font-weight:bold;line-height:1.5}.es-lb{font-weight:bold}' +
    '.es-cmp{width:100%;border-collapse:separate;border-spacing:5px 0;margin:6px 0 2px;table-layout:fixed}.es-cmp th{color:#fff;padding:6px 8px;border-radius:10px 10px 0 0;font-size:1.05em;text-align:center}' +
    '.es-cmp td{vertical-align:top;padding:0;border:2px solid #7c3aed;border-top:0;border-radius:0 0 10px 10px}.es-cv{padding:6px 9px}.es-cmp .es-ol li{background:transparent;border-right-width:3px}' +
    '.es-cmp th,.es-cmp td,.es-cmp td:before,.es-ol li{-webkit-print-color-adjust:exact;print-color-adjust:exact}.es-ax{margin-top:6px}' +
    '@media (orientation:portrait) and (max-width:700px){.es-cmp,.es-cmp tbody,.es-cmp tr,.es-cmp td{display:block;width:auto}.es-cmp thead{display:none}.es-cmp{border-spacing:0}' +
    '.es-cmp td{border-top-width:2px;border-top-style:solid;border-radius:12px;margin:0 0 8px;overflow:hidden}.es-cmp td:before{content:attr(data-l);display:block;color:#fff;font-weight:bold;padding:5px 12px;font-size:1.05em}}';
  for (var ki = 0; ki < 6; ki++) ACSS += '.es-k' + ki + ',td.es-k' + ki + ',li.es-k' + ki + '{border-color:' + KC[ki] + '}li.es-k' + ki + ',td.es-k' + ki + '{background:' + KB[ki] + '}.es-k' + ki + ' .es-cn{color:' + KC[ki] + '}th.es-k' + ki + ',td.es-k' + ki + ':before{background:' + KC[ki] + '}';
  E.CSS += ACSS;
  function trm(s) { return String(s).replace(/^\s+|\s+$/g, ''); }
  function flat(a) {
    var out = [];
    [].concat(a == null ? [] : a).forEach(function (p) { String(p).split(/\s+•\s+|\s*\n+\s*/).forEach(function (s) { s = trm(s); if (s) out.push(s); }); });
    return out;
  }
  // «آسيا: ... أوروبا: ...» → [{l,t}] أو null
  var LB = /(^|[.؛!]\s+|\s+[–—-]\s+)([^\s.:،؛()«»"\-–0-9٠-٩][^.:،؛«»"]{0,30}?)\s*:\s+/g;
  var NL = /^(و?(مثل|منها|مثال|مثلا|مثلًا|أي|وهي|هي|هو|وهو|يليه|يليها|أهمها|أبرزها|عددها|ومنها|منهم|ذلك|أشهرها)|نحو)$/;
  function sides(s) {
    var r = [], m, last = null;
    LB.lastIndex = 0;
    while ((m = LB.exec(s))) {
      if (trm(m[2]).split(/\s+/).length > 5 || NL.test(trm(m[2]))) { if (!last) return null; continue; }
      if (!last && m.index !== 0) return null;
      if (last) last.t = s.slice(last.e, m.index + (/^[.؛!]/.test(m[1]) ? 1 : 0));
      last = { l: trm(m[2]), e: m.index + m[0].length }; r.push(last);
    }
    if (!last) return null;
    last.t = s.slice(last.e);
    return r.map(function (x) { return { l: x.l, t: trm(x.t).replace(/؛$/, '') }; });
  }
  function cn(i) { return i < 20 ? CN.charAt(i) : '(' + (i + 1) + ')'; }
  function lab(s) {
    var m = s.match(/^([^.:،؛()«»"\-–0-9٠-٩][^.:،؛«»"]{0,30}?)\s*:\s+([\s\S]+)$/);
    if (!m || trm(m[1]).split(/\s+/).length > 5) return esc(s);
    return '<span class="es-lb">' + esc(trm(m[1])) + ':</span> ' + esc(m[2]);
  }
  function olHtml(pts, k) {
    return '<ol class="es-ol">' + pts.map(function (s, i) {
      s = s.replace(/^(?:[-–•▪*]|[0-9٠-٩]{1,2}\s*[-–.)])\s*/, '');
      return '<li class="es-k' + (k == null ? i % 6 : k) + '"><span class="es-cn">' + cn(i) + '</span>' + lab(s) + '</li>';
    }).join('') + '</ol>';
  }
  function css() {
    if (css.d || typeof document === 'undefined' || !document.head) return;
    css.d = 1; var s = document.createElement('style'); s.textContent = ACSS; document.head.appendChild(s);
  }
  // الإجابة (مصفوفة نقط أو نص) → HTML. q = نص السؤال (اختياري) عشان يعرف إنه سؤال مقارنة
  E.ans = function (a, q) {
    css();
    var pts = flat(a);
    if (!pts.length) return '';
    var isC = q == null ? null : /قارن|اوجه الشبه|وجه الشبه|الاختلاف|الفرق بين|ما الفرق|التشابه/.test(nz(q)), by = {}, ord = [], seq = [], ok = true, cur = null;
    pts.forEach(function (p) {
      if (!ok) return;
      var sd = sides(p);
      if (!sd) { if (!cur) { ok = false; return; } by[cur].push(p); seq.push(p); return; }
      sd.forEach(function (x) { if (!x.t) return; cur = x.l; seq.push(x.l + ': ' + x.t); if (!by[x.l]) { by[x.l] = []; ord.push(x.l); } by[x.l].push(x.t); });
    });
    if (ok && ord.length >= 2 && isC !== false && ord.length <= (isC ? 6 : 4)) {
      return '<table class="es-cmp"><thead><tr>' + ord.map(function (l, i) { return '<th class="es-k' + i % 6 + '">' + esc(l) + '</th>'; }).join('') +
        '</tr></thead><tbody><tr>' + ord.map(function (l, i) {
          var p = by[l];
          return '<td class="es-k' + i % 6 + '" data-l="' + esc(l) + '"><div class="es-cv">' + (p.length > 1 ? olHtml(p, i % 6) : esc(p[0])) + '</div></td>';
        }).join('') + '</tr></tbody></table>';
    }
    if (ok && seq.length >= 2) pts = seq;
    if (pts.length === 1) return lab(pts[0]);
    return olHtml(pts);
  };
  // عنصر جاهز للصفحات اللي بتبني DOM (تطبيق الطالب)
  E.ansEl = function (label, a, q) {
    var d = document.createElement('div'); d.className = 'es-ax';
    d.innerHTML = '<b>' + esc(label) + '</b> ' + E.ans(a, q);
    return d;
  };
  // تظليل أول كلمة/كلمتين من السؤال (نوعه) عشان تبان
  function qHtml(q) {
    var m = String(q).match(/^(\s*(?:ما المقصود|ما العلاقة بين|ما العلاقة|بمَ تفسر|بم تفسر|بما تفسر|دلّل على|دلل على|دلّل|دلل|ما النتائج المترتبة على|ما النتائج|ماذا يحدث إذا|ماذا يحدث لو|ماذا يحدث|قارن بين|استنتج|اذكر|وضّح|وضح|علل|فسّر|فسر|ما أهمية|ما دور)[\s:،]*)/);
    if (!m) return esc(q);
    return '<mark class="es-m">' + esc(m[1]) + '</mark>' + esc(q.slice(m[1].length));
  }
  function aHtml(a, q) {
    return '<div class="es-a"><b class="es-al">الإجابة: </b>' + E.ans(a, q) + '</div>';
  }
  // قطع HTML منفصلة (عشان تتقسم على صفحات الـ PDF): [{h:'...', t:'u'|'ty'|'q'}]
  E.blocks = function (list, opts) {
    opts = opts || {};
    var out = [], n = 0, multiU = false, u0 = null;
    list.forEach(function (x) { if (u0 === null) u0 = x.u; else if (x.u !== u0) multiU = true; });
    var multiL = {}; list.forEach(function (x) { multiL[x.ln] = 1; });
    var showL = Object.keys(multiL).length > 1;
    function grp(groups) {
      groups.forEach(function (g) {
        out.push({ t: 'ty', h: '<div class="es-ty" style="background:' + g.color + '">' + g.icon + ' ' + esc(g.label) + '<small>(' + g.items.length + ')</small></div>' });
        g.items.forEach(function (x) {
          var bd = (x.taq ? '<span class="es-t">📘 كتاب التقييمات</span>' : '') + (x.book ? '<span class="es-b">📗 الكتاب المدرسي</span>' : '') +
            (x.rep >= 2 ? '<span class="es-r">🔁 متكرر ' + x.rep + ' مرات</span>' : '') + (showL ? '<span class="es-l">درس ' + esc(x.ln) + '</span>' : '');
          out.push({ t: 'q', h: '<div class="es-q' + (x.imp ? ' es-imp' : '') + '" style="border-right-color:' + g.color + '"><div class="es-qt"><span class="es-n">' + (++n) + '</span>' + qHtml(x.q) + (x.imp ? '<span class="es-ib">⭐ مهم</span>' : '') + '</div>' + aHtml(x.a, x.q) + (bd ? '<div class="es-bd">' + bd + '</div>' : '') + '</div>' });
        });
      });
    }
    if (multiU) E.byUnit(list).forEach(function (u) { out.push({ t: 'u', h: '<div class="es-un">📚 ' + esc(u.u) + ' <small style="font-size:15px">(' + u.count + ' سؤال)</small></div>' }); grp(u.groups); });
    else grp(E.group(list));
    return out;
  };
  E.head = function (title, sub, count) {
    return '<div class="es-hd"><h1>📝 ' + esc(title) + '</h1>' + (sub ? '<div class="es-sub">' + esc(sub) + '</div>' : '') +
      '<div class="es-tch">مستر شريف حشيش • ' + count + ' سؤال بإجابته</div></div>' +
      '<div class="es-key"><span>📘 من كتاب التقييمات</span><span>📗 من الكتاب المدرسي</span><span>🔁 متكرر</span><span><span class="es-ib">⭐ مهم</span> = سؤال مهم</span></div>';
  };
  // جسم التلخيص (من غير <html>) — بيتحط في ملف الشاشة أو في الصفحة
  E.body = function (title, sub, list) {
    return '<div class="es">' + E.head(title, sub, list.length) + E.blocks(list).map(function (b) { return b.h; }).join('') +
      '<div class="es-ft">الأسئلة والإجابات من الكتاب المدرسي وكتاب التقييمات وتدريبات الدروس • مستر شريف حشيش</div></div>';
  };
  // ملف HTML كامل لوحده (بيشتغل من غير نت وبيتطبع)
  // الطباعة: اللوجو علامة مائية + ترويسة وتذييل في كل صفحة + رقم الصفحة
  E.COPY = '© 2026 مستر شريف حشيش — جميع الحقوق محفوظة، ممنوع النسخ أو إعادة النشر بدون إذن';
E.PHONE = '01013093208'; // نفس رقم واتساب مستر شريف اللي في تطبيق الطالب
  E.LOGO = '';
  try { var CS = document.currentScript && document.currentScript.src; if (CS) E.LOGO = CS.replace(/teacher\/essay\.js.*$/, 'logo.webp'); } catch (e) {}
  E.PCSS =
    '.pt,.pt>thead,.pt>tbody,.pt>tfoot,.pt tr,.pt td{display:block;width:auto}.phd,.pft,.wm{display:none}' +
    '.es-q{position:relative}.es-tg{float:left;font:bold 13px Tahoma,Arial,sans-serif;border:1.5px solid #c9b0f5;background:#fff;color:#4c1d95;border-radius:10px;padding:2px 9px;margin:0 8px 4px 0;cursor:pointer}' +
    '.es-q.hd .es-a{display:none}body.ha .es-q.sh .es-a{visibility:visible}' +
    '@page{size:A4;margin:12mm 11mm 13mm;@bottom-left{content:"صفحة " counter(page) " من " counter(pages);font:11px Tahoma,Arial,sans-serif;color:#444}}' +
    '@media print{.es-tg{display:none}.pt{display:table;width:100%;border-collapse:collapse}.pt>thead{display:table-header-group}.pt>tfoot{display:table-footer-group}.pt>tbody{display:table-row-group}.pt tr{display:table-row}.pt td{display:table-cell;padding:0}' +
    '.phd,.pft{display:block;font:12px Tahoma,Arial,sans-serif;color:#222}.phd{border-bottom:1.5px solid #333;padding:0 0 4px;margin:0 0 8px;overflow:hidden}.phd img{height:30px;float:right;margin-left:8px}.phd b{font-size:14px}.phd .r{float:left;text-align:left;line-height:30px}.phd .m{line-height:30px}' +
    '.pft{border-top:1px solid #555;padding:4px 0 0;margin-top:8px;text-align:center;font-size:11px}' +
    '.wm{display:block;position:fixed;top:50%;left:50%;width:120mm;height:120mm;margin:-60mm 0 0 -60mm;opacity:.15;z-index:99;pointer-events:none;object-fit:contain}' +
    '.es-hd{background:#fff!important;color:#111!important;border:2px solid #333;padding:8px 10px}.es-hd .es-tch{background:none!important;border:1px solid #555}' +
    '.es-ty{background:#fff!important;color:#111!important;border:1.5px solid #555;border-right:8px solid #555;padding:4px 10px;page-break-after:avoid}.es-un{background:#fff!important;border:2px solid #333;color:#111}' +
    '.es-q{border-color:#999;page-break-inside:avoid}.es-q.es-imp{border:2px solid #444;border-right-width:7px}.es-a{background:#fff!important;border:1px dashed #999}.es-ib{border-color:#444;color:#111;background:#fff}mark.es-m{background:none;font-weight:bold;text-decoration:underline}}';
  E.printFrame = function (title) {
    var L = E.LOGO ? '<img src="' + esc(E.LOGO) + '" alt="">' : '';
    return {
      top: (window.SH_NOWM ? '' : '<img class="wm" src="' + esc(E.LOGO) + '" alt="">') + '<table class="pt"><thead><tr><td><div class="phd">' + L + '<span class="r">📞 واتساب: ' + E.PHONE + '</span><div class="m"><b>مستر شريف حشيش</b> • الدراسات أسهل • ' + esc(title) + '</div></div></td></tr></thead><tbody><tr><td>',
      end: '</td></tr></tbody><tfoot><tr><td><div class="pft">مستر شريف حشيش • الدراسات أسهل • للتواصل والواتساب: ' + E.PHONE + '<br><small>' + E.COPY + '</small></div></td></tr></tfoot></table>'
    };
  };
  E.doc = function (title, sub, list) {
    var js = 'function t(c,b){var e=document.body;e.className=(" "+e.className+" ").indexOf(" "+c+" ")>=0?(" "+e.className+" ").replace(" "+c+" "," ").replace(/^\\s+|\\s+$/g,""):(e.className+" "+c);b.className=b.className.indexOf("on")>=0?"":"on";' +
      'if(c==="ha"){var q=document.querySelectorAll(".es-q");for(var i=0;i<q.length;i++)q[i].className=q[i].className.replace(/ (sh|hd)\\b/g,"");}}' +
      'function tg(){var q=this.parentNode,k=/(^| )ha( |$)/.test(document.body.className)?"sh":"hd",c=" "+q.className+" ";q.className=(c.indexOf(" "+k+" ")>=0?c.replace(" "+k+" "," "):c+k).replace(/^\\s+|\\s+$/g,"");}' +
      '(function(){var q=document.querySelectorAll(".es-q");for(var i=0;i<q.length;i++){var b=document.createElement("button");b.type="button";b.className="es-tg";b.textContent="👁️ الإجابة";b.title="اظهر / خبّي إجابة السؤال ده";b.onclick=tg;q[i].insertBefore(b,q[i].firstChild);}})();';
    var PF = E.printFrame(title);
    return '<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>' + esc(title) + '</title><style>' +
      'body{margin:0;background:#f5f3ff}.wrap{max-width:900px;margin:0 auto;padding:12px}' + E.CSS +
      '.tb{position:sticky;top:0;z-index:5;background:#1e1b4b;padding:6px;text-align:center}.tb button{font:bold 15px Tahoma,Arial,sans-serif;border:0;border-radius:10px;padding:7px 12px;margin:3px;background:#fff;color:#1e1b4b;cursor:pointer}.tb button.on{background:#facc15}' +
      'body.ha .es-a{visibility:hidden}body.ha .es-q:hover .es-a,body.ha .es-q:active .es-a{visibility:visible}body.oi .es-q{display:none}body.oi .es-q.es-imp{display:block}' +
      '@media print{.tb{display:none}body{background:#fff}.wrap{padding:0}.es-ty,.es-un,.es-hd{-webkit-print-color-adjust:exact;print-color-adjust:exact}.es-q{-webkit-print-color-adjust:exact;print-color-adjust:exact}}' +
      '@media (max-width:600px){.es-hd h1{font-size:20px}.es-qt{font-size:16px}.es-a{font-size:15px}.es-ty{font-size:17px}.es-un{font-size:18px}}' + E.PCSS +
      '</style></head><body><div class="tb"><button onclick="t(\'oi\',this)">⭐ المهم بس</button><button onclick="t(\'ha\',this)">🙈 خبّي الإجابات</button><button onclick="window.print()">🖨️ اطبع / PDF</button></div>' + PF.top + '<div class="wrap">' +
      E.body(title, sub, list) + '</div>' + PF.end + '<script>' + js + '<\/script></body></html>';
  };

  // ---------- PDF: صفحات A4، كل صفحة صورة واضحة (زي صانع الامتحانات) ----------
  // اللوجو كـ data: عشان يبان جوه صفحات الـ PDF (العلامة المائية والترويسة)
  E.logoData = function (cb) {
    if (E.LOGOD !== undefined || !E.LOGO) return cb(E.LOGOD || '');
    try {
      var x = new XMLHttpRequest(); x.open('GET', E.LOGO, true); x.responseType = 'blob';
      x.onload = function () { if (x.status !== 200) { E.LOGOD = ''; return cb(''); } var r = new FileReader(); r.onload = function () { E.LOGOD = r.result; cb(E.LOGOD); }; r.onerror = function () { E.LOGOD = ''; cb(''); }; r.readAsDataURL(x.response); };
      x.onerror = function () { E.LOGOD = ''; cb(''); };
      x.send();
    } catch (e) { E.LOGOD = ''; cb(''); }
  };
  E.pdf = function (title, sub, list, cb) {
    if (E.LOGOD === undefined && E.LOGO) return E.logoData(function () { E.pdf(title, sub, list, cb); });
    var W = 794, H = 1123, PAD = 30, HD = 36, S = 1.4, CW = W - PAD * 2, MAXH = H - PAD * 2 - 30 - HD;
    var blocks = [{ t: 'h', h: E.head(title, sub, list.length) }].concat(E.blocks(list));
    var PC = '.es{line-height:1.6}.es-qt{font-size:15.5px}.es-qt .es-n{min-width:22px;height:22px;line-height:22px;font-size:12px}.es-a{font-size:14.5px;padding:4px 9px;margin-top:4px}.es-q{padding:6px 10px}.es-bd{margin-top:3px}.es-ty{font-size:18px;padding:6px 12px}';
    var box = document.createElement('div');
    box.style.cssText = 'position:absolute;left:-99999px;top:0;width:' + CW + 'px;background:#fff';
    var MG = '.es-q{margin:0 0 6px}.es-ty{margin:6px 0 8px}.es-un{margin:6px 0 10px}.es-hd{margin:0 0 12px}.es-w{overflow:hidden}';
    box.innerHTML = '<style>' + E.CSS + PC + MG + '</style><div class="es" id="esM"></div>';
    document.body.appendChild(box);
    var host = box.querySelector('#esM'), hs = [];
    blocks.forEach(function (b) { var d = document.createElement('div'); d.className = 'es-w'; d.innerHTML = b.h; host.appendChild(d); hs.push(d.offsetHeight); });
    var xs = new XMLSerializer();
    var css = '<style xmlns="http://www.w3.org/1999/xhtml">' + (E.CSS + PC + MG).replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</style>';
    var nodes = host.childNodes, pages = [], cur = [], h = 0;
    for (var i = 0; i < blocks.length; i++) {
      var bh = hs[i];
      // العنوان ما يفضلش لوحده في آخر الصفحة
      var need = bh + ((blocks[i].t === 'ty' || blocks[i].t === 'u') && i + 1 < blocks.length ? hs[i + 1] : 0);
      if (cur.length && h + need > MAXH) { pages.push(cur); cur = []; h = 0; }
      var s = xs.serializeToString(nodes[i]);
      if (bh > MAXH) s = '<div xmlns="http://www.w3.org/1999/xhtml" style="zoom:' + (MAXH / bh).toFixed(3) + '">' + s + '</div>', bh = MAXH;
      cur.push(s); h += bh;
    }
    if (cur.length) pages.push(cur);
    box.parentNode.removeChild(box);
    var imgs = [];
    function one(k) {
      if (k >= pages.length) { cb(pdfBlob(imgs)); return; }
      var foot = '<div xmlns="http://www.w3.org/1999/xhtml" style="position:absolute;left:' + PAD + 'px;right:' + PAD + 'px;bottom:14px;text-align:center;font:13px Tahoma,Arial,sans-serif;color:#64748b;direction:rtl">' +
        'مستر شريف حشيش • الدراسات أسهل • واتساب ' + E.PHONE + ' • صفحة ' + (k + 1) + ' من ' + pages.length + '<br>' + E.COPY + '</div>';
      var LD = E.LOGOD || '';
      var hd = '<div xmlns="http://www.w3.org/1999/xhtml" style="position:absolute;left:' + PAD + 'px;right:' + PAD + 'px;top:' + (PAD - 14) + 'px;height:' + (HD - 6) + 'px;border-bottom:1.5px solid #334155;font:13px Tahoma,Arial,sans-serif;color:#1e293b;direction:rtl;line-height:' + (HD - 8) + 'px;overflow:hidden">' +
        (LD ? '<img src="' + LD + '" style="height:' + (HD - 10) + 'px;float:right;margin:1px 0 0 8px"/>' : '') +
        '<span style="float:left;direction:ltr">📞 ' + E.PHONE + '</span><b>مستر شريف حشيش</b> • الدراسات أسهل • ' + esc(title) + '</div>';
      var wm = LD && !window.SH_NOWM ? '<div xmlns="http://www.w3.org/1999/xhtml" style="position:absolute;left:0;top:' + (H / 2 - 230) + 'px;width:' + W + 'px;height:460px;text-align:center;direction:ltr;opacity:.15;z-index:99;pointer-events:none"><img src="' + LD + '" style="width:460px;height:460px;display:inline-block"/></div>' : '';
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + Math.round(W * S) + '" height="' + Math.round(H * S) + '" viewBox="0 0 ' + W + ' ' + H + '"><foreignObject x="0" y="0" width="' + W + '" height="' + H + '">' +
        '<div xmlns="http://www.w3.org/1999/xhtml" style="position:relative;width:' + W + 'px;height:' + H + 'px;background:#fff;box-sizing:border-box;padding:' + (PAD + HD) + 'px ' + PAD + 'px ' + PAD + 'px">' + css + hd +
        '<div class="es">' + pages[k].join('') + '</div>' + foot + wm + '</div></foreignObject></svg>';
      var im = new Image();
      im.onload = function () {
        try {
          var cv = document.createElement('canvas'); cv.width = Math.round(W * S); cv.height = Math.round(H * S);
          var cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(im, 0, 0, cv.width, cv.height);
          imgs.push({ w: cv.width, h: cv.height, d: cv.toDataURL('image/jpeg', 0.8) });
        } catch (e) { cb(null); return; }
        setTimeout(function () { one(k + 1); }, 0);
      };
      im.onerror = function () { cb(null); };
      im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    }
    one(0);
  };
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
      var p = 3 + i * 3, raw = atob(im.d.split(',')[1]), bin = new Uint8Array(raw.length);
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

  /* ================= التصميم المعتمد لملخصات «سؤال وجواب» (كحلي ودهبي) =================
     شاشة + طباعة + PDF، لكل الملخصات (درس، وحدة، منهج). E.docOld / E.pdfOld = الشكل القديم. */
  E.docOld = E.doc; E.pdfOld = E.pdf;
  E.NCSS =
    '.nx{direction:rtl;color:#13234f;font-family:Cairo,Tahoma,Arial,sans-serif}' +
    '.nx .hd{position:relative;height:150px}.nx .hd svg.wave{position:absolute;top:0;left:0;width:100%;height:120px}' +
    '.nx .pill{position:absolute;top:18px;left:50%;width:270px;margin-left:-135px;background:#13234f;border:4px solid #e8b84a;border-radius:60px;text-align:center;padding:4px 10px 6px;box-shadow:0 4px 0 rgba(0,0,0,.12)}' +
    '.nx .pill b{display:block;color:#fff;font-size:30px;font-weight:900;line-height:1.35}.nx .pill i{display:block;font-style:normal;color:#f2c14e;font-size:17px;font-weight:800;line-height:1.2}' +
    '.nx .art{position:absolute;left:22px;top:26px;font-size:44px;line-height:1}.nx .mt{position:absolute;right:20px;top:30px;text-align:center;font-family:"Aref Ruqaa",Cairo,serif;color:#fff;font-size:24px;line-height:1.2}.nx .mt svg{display:block;width:120px;height:14px;margin:0 auto}' +
    '.nx .ct{padding:4px 26px 10px;position:relative;z-index:1}' +
    '.nx .title{background:#fdf3dc;border:4px solid #e8b84a;border-radius:50px;text-align:center;font-size:25px;font-weight:900;padding:8px 18px;margin:2px auto 6px;max-width:92%;line-height:1.5}' +
    '.nx .sub{text-align:center;font-size:15px;font-weight:700;color:#475569;margin:0 0 14px}' +
    '.nx .un{background:#13234f;color:#fff;border:3px solid #e8b84a;border-radius:16px;text-align:center;font-size:21px;font-weight:900;padding:6px 14px;margin:18px 0 14px}.nx .un small{color:#f2c14e;font-size:14px}' +
    '.nx .tab{display:inline-block;background:#13234f;color:#fff;font-weight:900;font-size:19px;padding:5px 18px 5px 22px;border-radius:14px 14px 0 0;margin:6px 16px 0 0;position:relative;top:3px}' +
    '.nx .tab .ic{display:inline-block;width:28px;height:28px;line-height:28px;text-align:center;border-radius:50%;background:#f2c14e;color:#13234f;margin-left:8px;font-size:16px}.nx .tab small{color:#f2c14e;font-size:14px;margin-right:6px}' +
    '.nx .tabl{border-top:3px solid #13234f;margin:0 0 12px}' +
    '.nx .box{background:#fdf3dc;border:3px solid #e8b84a;border-radius:18px;padding:8px 16px;margin-bottom:20px}.nx .box ul{list-style:none;margin:0;padding:0}' +
    '.nx .box li{position:relative;padding:7px 22px 7px 0;border-bottom:2px dotted #d9b465;font-size:17px;font-weight:700;line-height:1.8}.nx .box li:last-child{border-bottom:0}' +
    '.nx .box li:before{content:"";position:absolute;right:2px;top:17px;width:11px;height:11px;border-radius:50%;background:#e8b84a;border:2px solid #13234f}.nx .box li b{font-weight:900}' +
    '.nx .qa{margin:0 0 16px;page-break-inside:avoid;break-inside:avoid}' +
    '.nx .rib{display:inline-block;background:#f2c14e;color:#13234f;font-weight:900;font-size:14px;border-radius:20px;padding:1px 14px;margin:0 10px 4px 0;border:2px solid #13234f}' +
    '.nx .bar{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:stretch;-webkit-align-items:stretch;align-items:stretch;border-radius:16px;overflow:hidden;border:2.5px solid #13234f;margin-bottom:6px}' +
    '.nx .bar .lb{-webkit-box-flex:0;-webkit-flex:none;flex:none;background:#13234f;color:#fff;font-weight:900;font-size:15px;width:92px;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;-webkit-box-pack:center;-webkit-justify-content:center;justify-content:center;text-align:center}' +
    '.nx .bar .lb s{text-decoration:none;display:inline-block;width:22px;height:22px;line-height:22px;border-radius:50%;background:#f2c14e;color:#13234f;margin-left:5px;font-size:14px}' +
    '.nx .bar .tx{-webkit-box-flex:1;-webkit-flex:1;flex:1;min-width:0;padding:7px 14px;font-size:17px;font-weight:800;line-height:1.85}' +
    '.nx .qb{background:#dce8fb}.nx .qa.imp .qb{background:#fdf3dc;border-color:#e8b84a}.nx .ab{background:#fdf3dc;border-color:#e8b84a}.nx .ab .tx{font-weight:700;color:#14213d}' +
    '.nx .src{font-size:12.5px;color:#64748b;margin:-2px 8px 0 0}.nx mark.es-m{background:#fde9b0;color:inherit;border-radius:4px;padding:0 2px}' +
    '.nx .es-ol li{background:transparent}.nx .es-cmp{margin:2px 0}' +
    '.nx .ft{position:relative;height:84px;margin-top:14px;clear:both}.nx .ft svg{position:absolute;bottom:0;left:0;width:100%;height:84px}' +
    '.nx .ft .row{position:absolute;bottom:12px;left:0;right:0;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-pack:center;-webkit-justify-content:center;justify-content:center;-webkit-box-align:center;-webkit-align-items:center;align-items:center;color:#fdf3dc;font-weight:800;font-size:16px;line-height:1.4;white-space:nowrap}' +
    '.nx .ft .row span{padding:0 16px}.nx .ft .row .sep{width:3px;height:22px;background:#e8b84a;padding:0}.nx .ft .gd{color:#f2c14e;font-weight:900;font-size:18px}.nx .ft .wa{direction:ltr;display:inline-block}' +
    '.nx .pgn{position:absolute;bottom:0;left:0;right:0;text-align:center;color:#f2c14e;font-size:11px;font-weight:700}' +
    '@media (max-width:440px){.nx .mt{display:none!important}}' +
    '@media (max-width:600px){.nx .ct{padding:4px 10px 10px}.nx .hd{height:132px}.nx .pill{width:210px;margin-left:-105px}.nx .pill b{font-size:23px}.nx .pill i{font-size:14px}.nx .art{font-size:30px;left:8px}.nx .mt{font-size:17px;right:6px}.nx .mt svg{width:80px}' +
    '.nx .title{font-size:19px}.nx .un{font-size:17px}.nx .tab{font-size:16px}.nx .bar .lb{width:62px;font-size:13px}.nx .bar .lb s{display:none}.nx .bar .tx{font-size:15.5px;padding:6px 10px}.nx .box li{font-size:15.5px}.nx .ft .row{font-size:12px}.nx .ft .row span{padding:0 7px}.nx .ft .gd{font-size:13px}}' + ACSS;

  E.NCSS +=
    '.nx .tabl{display:none}' +
    '.nx .tab{font-size:17px;padding:2px 14px 2px 18px;margin:2px 12px 0 0;top:3px;border-radius:12px 12px 0 0}.nx .tab .ic{width:24px;height:24px;line-height:24px;font-size:14px}' +
    '.nx .box{padding:4px 14px;margin-bottom:8px;border-radius:14px}.nx .box li{padding:3px 22px 3px 0;border-bottom:0;font-size:16px;line-height:1.7}.nx .box li:before{top:12px}' +
    '.nx .un{margin:8px 0 6px;font-size:20px;padding:4px 14px}' +
    '.nx .lh{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;background:#fdf3dc;border:3px solid #e8b84a;border-right:12px solid #13234f;border-radius:14px;padding:2px 12px;margin:8px 0 6px;font-size:19px;font-weight:900;color:#13234f;line-height:1.6}' +
    '.nx .lh s{text-decoration:none;background:#13234f;color:#f2c14e;border-radius:10px;padding:0 10px;margin-left:10px;font-size:16px}.nx .lh small{margin-right:auto;font-size:13px;color:#475569;font-weight:800}' +
    '.nx .sub{margin:0 0 6px}.nx .title{margin:0 auto 4px;padding:5px 18px}' +
    '.nx .qa{margin:0 0 7px;border:2.5px solid #13234f;border-radius:14px;overflow:hidden}.nx .qa.imp{border-color:#c99a2e}' +
    '.nx .qa .sp{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;background:#13234f;color:#fff;padding:1px 8px;font-size:14px;font-weight:900;line-height:1.7}' +
    '.nx .sp .no{display:inline-block;background:#f2c14e;color:#13234f;border-radius:11px;min-width:22px;height:22px;line-height:22px;text-align:center;font-size:13px;margin-left:8px;padding:0 4px;box-sizing:border-box}' +
    '.nx .sp .kd{white-space:nowrap}.nx .sp .im{display:inline-block;background:#f2c14e;color:#13234f;border-radius:12px;padding:0 10px;margin-right:10px;font-size:13px;white-space:nowrap}' +
    '.nx .sp .sc{margin-right:auto;font-size:11px;color:#f2c14e;font-weight:700;padding-right:8px}' +
    '.nx .qa .bar{border:0;border-radius:0;margin:0}.nx .qa .ab{border-top:2px solid #cdbb8a}.nx .qa .bar .lb{width:66px;font-size:14px}.nx .qa .bar .tx{padding:4px 12px;line-height:1.7}' +
    '.nx .ct{padding:2px 18px 6px}.nx .mh{height:30px;background:#13234f;border-bottom:4px solid #e8b84a;color:#fff;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;-webkit-box-pack:justify;-webkit-justify-content:space-between;justify-content:space-between;padding:0 18px;font-size:14px;font-weight:800;box-sizing:border-box;white-space:nowrap;overflow:hidden}.nx .mh i{font-style:normal;color:#f2c14e}';
  E.NCSS +=
    '.nx .qa .qb{background:#dce8fb}.nx .qa.imp .qb{background:#c9dcff;border-color:#13234f}.nx .qa .ab{background:#fff3d6}.nx .qa.imp .ab{background:#ffe9b0}' +
    '.nx .qa.imp{border-color:#e08a00;border-width:3px}.nx .qa.imp .qb .tx{font-size:18px;font-weight:900}.nx .qa.imp .ab .tx{font-weight:800}' +
    '.nx .sp .im{background:#ff9f1c;font-weight:900;font-size:14px}' +
    '.nx .box li b,.nx .ab .tx b{color:#b3261e;font-weight:900;font-size:1.08em}' +
    '.nx mark.es-m{background:#ffd54a;color:#13234f;font-weight:900;border-radius:4px;padding:0 3px}' +
    '@media print{.nx .qa,.nx .lh,.nx .box{break-inside:avoid;page-break-inside:avoid}.nx .un,.nx .lh,.nx .tab{break-after:avoid;page-break-after:avoid}}';
  E.NCSS +=
    '.nx .un{background:#e8b84a;color:#13234f;border:4px solid #13234f;border-radius:18px;font-size:27px;font-weight:900;padding:6px 16px;margin:12px 0 8px}.nx .un small{color:#13234f;font-size:16px}' +
    '.nx .lh{background:#0f4c5c;color:#fff;border:3px solid #e8b84a;border-right:14px solid #e8b84a;font-size:22px;font-weight:900;padding:4px 14px;margin:10px 0 6px}.nx .lh s{background:#e8b84a;color:#13234f;font-size:19px;padding:0 12px}.nx .lh small{color:#f2c14e;font-size:14px}';
  E.NCSS +=
    '.nx .qa .bar .lb{width:92px;font-size:15px;padding:0 6px;box-sizing:border-box;white-space:nowrap}.nx .qa .bar .lb s{margin-left:6px;margin-right:2px;flex:none}';
  var WAVE_T = '<svg xmlns="http://www.w3.org/2000/svg" class="wave" viewBox="0 0 800 120" preserveAspectRatio="none"><path d="M0 0H800V78C640 118 520 70 400 92C270 116 140 70 0 98Z" fill="#13234f"/><path d="M0 104C140 76 270 122 400 98C520 76 640 124 800 84" fill="none" stroke="#e8b84a" stroke-width="5"/></svg>';
  var WAVE_B = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 84" preserveAspectRatio="none"><path d="M0 30C150 6 270 40 400 22C540 4 650 36 800 16V84H0Z" fill="#0f4c5c"/><path d="M0 22C150 -2 270 32 400 14C540 -4 650 28 800 8" fill="none" stroke="#e8b84a" stroke-width="4"/><path d="M0 34C150 12 270 44 400 28C540 12 650 40 800 22" fill="none" stroke="#fdf3dc" stroke-width="1.5" opacity=".7"/></svg>';
  E.nHead = function () {
    return '<div class="hd">' + WAVE_T + '<div class="mt">معاً نحو التميّز<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 14"><path d="M4 10C40 2 80 2 116 8" fill="none" stroke="#e8b84a" stroke-width="3.5" stroke-linecap="round"/></svg></div>' +
      '<div class="pill"><b>الدراسات أسهل</b><i>مع مستر شريف</i></div><div class="art">📚🌍</div></div>';
  };
  E.nFoot = function (pg) {
    return '<div class="ft">' + WAVE_B + '<div class="row"><span>👤 مستر شريف حشيش</span><i class="sep"></i><span class="gd">الدراسات أسهل</span><i class="sep"></i><span><span class="wa">🟢 ' + E.PHONE + '</span></span></div>' + (pg ? '<div class="pgn">' + pg + '</div>' : '') + '<div style="text-align:center;font-size:9px;opacity:.75;margin-top:2px">' + E.COPY + '</div></div>';
  };
  function nTab(ic, label, n) { return '<div class="tab"><span class="ic">' + ic + '</span>' + esc(label) + (n != null ? '<small>(' + n + ')</small>' : '') + '</div><div class="tabl"></div>'; }
  // قطع منفصلة (عشان صفحات الـ PDF): الوحدة ← الدرس ← ملخص الدرس ← أسئلة الدرس (من غير خلط بين الدروس)
  // info = مصفوفة نقط (درس واحد) أو {رقم الدرس: نقط} (E.infoFor)
  var ORDM = ['', 'الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر'];
  E.nblocks = function (title, sub, list, info) {
    var out = [{ t: 'h', h: '<div class="title">ملخص ' + esc(String(title).replace(/^تلخيص\s*/, '')) + '</div>' + (sub ? '<div class="sub">' + esc(sub) + ' • ' + list.length + ' سؤال بإجابته</div>' : '') }];
    var ls = [], at = {}, us = {}, nu = 0;
    list.forEach(function (x) {
      if (!(x.ln in at)) { at[x.ln] = ls.length; ls.push({ ln: x.ln, lt: x.lt, u: x.u, list: [] }); }
      ls[at[x.ln]].list.push(x);
      if (!us[x.u]) { us[x.u] = 0; nu++; } us[x.u]++;
    });
    var single = ls.length === 1, isArr = Object.prototype.toString.call(info) === '[object Array]';
    if (!list.length) { out.push({ t: 'q', h: '<div class="box" style="text-align:center">مفيش أسئلة مقالية هنا في بنك الأسئلة.</div>' }); return out; }
    var lastU = null;
    ls.forEach(function (L) {
      if (nu > 1 && L.u !== lastU) { lastU = L.u; out.push({ t: 'u', h: '<div class="un">📚 ' + esc(L.u) + ' <small>(' + us[L.u] + ' سؤال)</small></div>' }); }
      if (!single) out.push({ t: 'l', h: '<div class="lh"><s>' + esc(L.ln) + '</s>' + esc(String(L.lt).replace(/^\d+\.\d+\s*/, '')) + '<small style="white-space:nowrap;font-size:15px">الدرس ' + (ORDM[parseInt(String(L.ln).split('.')[1], 10)] || String(L.ln).split('.')[1]) + ' من ' + esc(String(L.u).split(/[:：]/)[0]) + ' • ' + L.list.length + ' سؤال</small></div>' });
      var inf = isArr ? (single ? info : []) : ((info && info[L.ln]) || []);
      if (inf.length) {
        out.push({ t: 'ty', h: nTab('💡', 'ملخص الدرس') });
        for (var i = 0; i < inf.length; i += 5) out.push({ t: 'i', h: '<div class="box"><ul>' + inf.slice(i, i + 5).map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul></div>' });
      }
      var n = 0;
      E.group(L.list).forEach(function (g) {
        g.items.forEach(function (x) {
          var src = [];
          if (x.taq) src.push('📘 كتاب التقييمات'); if (x.book) src.push('📗 الكتاب المدرسي'); if (x.rep >= 2) src.push('🔁 متكرر ' + x.rep + ' مرات');
          out.push({ t: 'q', h: '<div class="qa' + (x.imp ? ' imp' : '') + (x.taq ? ' taq' : '') + '"><div class="sp"><span class="no">' + (++n) + '</span><span class="kd">' + g.icon + ' ' + esc(g.label) + '</span>' +
            (x.imp ? '<span class="im">سؤال مهم ⭐</span>' : '') + (src.length ? '<span class="sc">' + src.join(' • ') + '</span>' : '') + '</div>' +
            '<div class="bar qb"><span class="lb"><s>؟</s>السؤال</span><div class="tx">' + qHtml(x.q) + '</div></div>' +
            '<div class="bar ab"><div class="tx">' + E.ans(x.a, x.q) + '</div><span class="lb"><s>✓</s>الإجابة</span></div></div>' });
        });
      });
    });
    return out;
  };
  E.mHead = function (title) { return '<div class="mh"><span>' + esc(String(title).replace(/^تلخيص\s*/, '')) + '</span><i>مستر شريف حشيش • الدراسات أسهل</i></div>'; };
  // ملخص كل درس (أهم المعلومات) من ملف الدرس، لكل الدروس الموجودة في القايمة. base = مسار مجلد الدروس
  E.INFO = {};
  E.infoFor = function (g, list, base, cb) {
    var ls = [], seen = {}, map = {};
    list.forEach(function (x) { if (!seen[x.ln]) { seen[x.ln] = 1; ls.push(x); } });
    var left = ls.length;
    if (!left) return cb(map);
    ls.forEach(function (x) {
      var k = g + '/' + x.lt;
      function fin(a) { map[x.ln] = a; if (!--left) cb(map); }
      if (E.INFO[k]) return fin(E.INFO[k]);
      try {
        var r = new XMLHttpRequest(); r.open('GET', base + encodeURIComponent(x.lt + '.html'), true);
        r.onload = function () { var a = []; try { if (r.status === 200) a = E.lessonInfo(r.responseText); } catch (e) {} if (a.length) E.INFO[k] = a; fin(a); };
        r.onerror = function () { fin([]); };
        r.send();
      } catch (e) { fin([]); }
    });
  };
  E.doc = function (title, sub, list, info) {
    var js = 'var B=document.body;function cl(c,on){B.className=(" "+B.className+" ").replace(" "+c+" "," ").replace(/^\\s+|\\s+$/g,"")+(on?" "+c:"");}function has(c){return(" "+B.className+" ").indexOf(" "+c+" ")>=0;}' +
      'function t(c,b){var on=!has(c);cl(c,on);b.className=on?"on":"";if(c==="ha"){b.textContent=on?"👀 اظهر الإجابات":"🙈 خبّي الإجابات";var q=document.querySelectorAll(".qa");for(var i=0;i<q.length;i++)q[i].className=q[i].className.replace(/ (sh|hd)\\b/g,"");}}' +
      'function tg(){var q=this.parentNode.parentNode,k=has("ha")?"sh":"hd";q.className=(" "+q.className+" ").indexOf(" "+k+" ")>=0?q.className.replace(" "+k,""):q.className+" "+k;}' +
      '(function(){var q=document.querySelectorAll(".qb");for(var i=0;i<q.length;i++){var b=document.createElement("button");b.type="button";b.className="eye";b.textContent="👁";b.title="اظهر / خبّي إجابة السؤال ده";b.onclick=tg;q[i].appendChild(b);}})();';
    var css =
      'html,body{margin:0;background:#e9edf5}.tb{position:-webkit-sticky;position:sticky;top:0;z-index:20;background:#13234f;padding:6px;text-align:center;border-bottom:3px solid #e8b84a}' +
      '.tb button{font:800 14px Cairo,Tahoma,sans-serif;border:2px solid #e8b84a;background:#fff;color:#13234f;border-radius:20px;padding:4px 12px;margin:3px;cursor:pointer}.tb button.on{background:#f2c14e}' +
      '.sheet{max-width:820px;margin:12px auto;background:#fff;box-shadow:0 4px 18px rgba(19,35,79,.18);position:relative;overflow:hidden}.pt{width:100%;border-collapse:collapse}.pt td{padding:0}' +
      '.eye{-webkit-box-flex:0;-webkit-flex:none;flex:none;-webkit-align-self:center;align-self:center;font:800 13px Cairo,Tahoma,sans-serif;border:2px solid #13234f;background:#fff;color:#13234f;border-radius:12px;padding:1px 8px;margin:0 8px;cursor:pointer}' +
      '.qa.hd .ab{display:none}body.ha .qa .ab{display:none}body.ha .qa.sh .ab{display:-webkit-box;display:-webkit-flex;display:flex}body.oi .qa{display:none}body.oi .qa.imp{display:block}' +
      '.wm{position:fixed;top:50%;left:50%;width:440px;max-width:80vw;-webkit-transform:translate(-50%,-50%);transform:translate(-50%,-50%);opacity:.15;z-index:99;pointer-events:none}' +
      '@page{size:A4;margin:6mm 6mm 7mm;@bottom-center{content:"صفحة " counter(page) " من " counter(pages);font:10px Cairo,Tahoma,sans-serif;color:#13234f}}' +
      '@media print{html,body{background:#fff}.tb,.eye{display:none!important}.sheet{margin:0;max-width:none;box-shadow:none;overflow:visible}.pt thead{display:table-header-group}.pt tfoot{display:table-footer-group}' +
      '.nx .hd{height:118px}.nx .hd svg.wave{height:96px}.nx .pill{top:10px}.nx .ft{height:62px;margin-top:6px}.nx .ft svg{height:48px}.nx .ft .row{bottom:14px}.nx .ft .row,.nx .ft .gd{font-size:14px}' +
      '.wm{width:120mm;height:120mm;margin:-60mm 0 0 -60mm;-webkit-transform:none;transform:none;object-fit:contain}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
      'body.ha .qa .ab,.qa.hd .ab{display:-webkit-box;display:-webkit-flex;display:flex}}';
    return '<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>' + esc(title) + '</title>' +
      '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo:wght@600;700;800;900&family=Aref+Ruqaa:wght@700&display=swap"><style>' + css + E.NCSS + '</style></head><body>' +
      '<div class="tb"><button onclick="t(\'oi\',this)">⭐ المهم بس</button><button onclick="t(\'ha\',this)">🙈 خبّي الإجابات</button><button onclick="window.print()">🖨️ اطبع / PDF</button></div>' +
      '<div class="sheet nx">' + (E.LOGO && !window.SH_NOWM ? '<img class="wm" src="' + esc(E.LOGO) + '" alt="">' : '') +
      '<table class="pt"><tfoot><tr><td>' + E.nFoot() + '</td></tr></tfoot><tbody><tr><td>' + E.nHead() + '<div class="ct">' +
      E.nblocks(title, sub, list, info).map(function (b) { return b.h; }).join('') + '</div></td></tr></tbody></table></div><script>' + js + '<\/script></body></html>';
  };
  // PDF بنفس التصميم: صفحات A4 (كل صفحة صورة)، الترويسة والتذييل ورقم الصفحة واللوجو في كل صفحة
  E.pdf = function (title, sub, list, cb, info) {
    if (E.LOGOD === undefined && E.LOGO) return E.logoData(function () { E.pdf(title, sub, list, cb, info); });
    if (E.FONTD === undefined) return E.fontData(function () { E.pdf(title, sub, list, cb, info); });
    // نفس الخط اللي هيترسم بيه الـ PDF لازم يكون جاهز قبل القياس (علشان مفيش كلام يدخل تحت التذييل)
    var W = 794, H = 1123, HH = 118, HM = 30, FH = 64, S = 1.4, CW = W, MAX1 = H - HH - FH - 14, MAX2 = H - HM - FH - 14, MAXH = MAX2;
    var blocks = E.nblocks(title, sub, list, info);
    var PC = '.nx .hd{height:' + HH + 'px}.nx .hd svg.wave{height:96px}.nx .pill{top:10px}.nx .ft{height:' + FH + 'px;margin:0}.nx .ft svg{height:' + (FH - 14) + 'px}.nx .ft .row{bottom:16px}.nx .ft .row,.nx .ft .gd{font-size:14px}.nx .ct{padding:0 18px}.nx .w{overflow:hidden}' + (E.FONTD ? '' : '.nx,.nx *{font-family:Tahoma,Arial,sans-serif!important}');
    // القياس جوه iframe نضيف بنفس الخط والتنسيق اللي هيترسم بيهم الصفحة بالظبط
    var fr = document.createElement('iframe');
    fr.style.cssText = 'position:absolute;left:-99999px;top:0;width:' + CW + 'px;height:400px;border:0';
    document.body.appendChild(fr);
    var fd = fr.contentWindow.document;
    fd.open(); fd.write('<!DOCTYPE html><html dir="rtl"><head><meta charset="utf-8"><style>' + E.FONTD + E.NCSS + PC + 'html,body{margin:0;background:#fff}</style></head><body><div class="nx"><div class="ct" id="nxM"></div></div></body></html>'); fd.close();
    var host = fd.getElementById('nxM');
    blocks.forEach(function (b) { var d = fd.createElement('div'); d.className = 'w'; d.innerHTML = b.h; host.appendChild(d); });
    var measured = false; host.offsetHeight;
    function measure() {
      if (measured) return; measured = true;
      var hs = [], nodes = host.childNodes, xs = new XMLSerializer(), pages = [], cur = [], h = 0;
      for (var i = 0; i < nodes.length; i++) hs.push(nodes[i].getBoundingClientRect().height);
      function isH(t) { return t === 'ty' || t === 'u' || t === 'l'; }
      for (i = 0; i < blocks.length; i++) {
        var bh = Math.ceil(hs[i]) + 1, nd = bh, j = i, cap = pages.length ? MAX2 : MAX1;
        while (isH(blocks[j].t) && j + 1 < blocks.length) { j++; nd += Math.ceil(hs[j]) + 1; }
        if (cur.length && h + nd > cap) { pages.push(cur); cur = []; h = 0; cap = MAX2; }
        var s = xs.serializeToString(nodes[i]);
        if (bh > cap) s = '<div xmlns="http://www.w3.org/1999/xhtml" style="zoom:' + (cap / bh).toFixed(3) + '">' + s + '</div>', bh = cap;
        cur.push(s); h += bh;
      }
      if (cur.length) pages.push(cur);
      fr.parentNode.removeChild(fr);
      draw(pages);
    }
    if (E.FONTD && fd.fonts && fd.fonts.ready) { fd.fonts.ready.then(function () { setTimeout(measure, 60); }, measure); setTimeout(measure, 4000); }
    else setTimeout(measure, 60);
    function draw(pages) {
    var css = '<style xmlns="http://www.w3.org/1999/xhtml">' + (E.FONTD + E.NCSS + PC).replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</style>';
    var LD = E.LOGOD || '', imgs = [];
    function one(k) {
      if (k >= pages.length) { cb(pdfBlob(imgs)); return; }
      var wm = LD && !window.SH_NOWM ? '<div xmlns="http://www.w3.org/1999/xhtml" style="position:absolute;left:0;top:' + (H / 2 - 240) + 'px;width:' + W + 'px;height:480px;text-align:center;direction:ltr;opacity:.17;z-index:99;pointer-events:none"><img src="' + LD + '" style="width:480px;height:480px;display:inline-block"/></div>' : '';
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + Math.round(W * S) + '" height="' + Math.round(H * S) + '" viewBox="0 0 ' + W + ' ' + H + '"><foreignObject x="0" y="0" width="' + W + '" height="' + H + '">' +
        '<div xmlns="http://www.w3.org/1999/xhtml" class="nx" style="position:relative;width:' + W + 'px;height:' + H + 'px;background:#fff;overflow:hidden">' + css + '<div style="position:absolute;left:0;top:0;width:' + W + 'px;height:' + (k ? HM : HH) + 'px">' + (k ? E.mHead(title) : E.nHead()) + '</div>' +
        '<div class="ct" style="position:absolute;left:0;top:' + ((k ? HM : HH) + 6) + 'px;width:' + W + 'px;height:' + (H - (k ? HM : HH) - FH - 12) + 'px;overflow:hidden;box-sizing:border-box">' + pages[k].join('') + '</div><div style="position:absolute;left:0;bottom:0;width:' + W + 'px;height:' + FH + 'px;background:#fff">' + E.nFoot('صفحة ' + (k + 1) + ' من ' + pages.length) + '</div>' + wm + '</div></foreignObject></svg>';
      var im = new Image();
      im.onload = function () {
        try {
          var cv = document.createElement('canvas'); cv.width = Math.round(W * S); cv.height = Math.round(H * S);
          var cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(im, 0, 0, cv.width, cv.height);
          imgs.push({ w: cv.width, h: cv.height, d: cv.toDataURL('image/jpeg', 0.82) });
        } catch (e) { cb(null); return; }
        setTimeout(function () { one(k + 1); }, 0);
      };
      im.onerror = function () { cb(null); };
      im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    }
    one(0);
    }
  };
  E.fontData = function (cb) {
    var done = function (s) { E.FONTD = s || ''; cb(); };
    try {
      var x = new XMLHttpRequest(); x.open('GET', 'https://fonts.googleapis.com/css2?family=Cairo:wght@600;700;800;900&display=swap', true);
      x.onload = function () {
        var css = x.status === 200 ? x.responseText : '', urls = css.match(/url\([^)]+\)/g) || [], left = urls.length, map = {};
        if (!left) return done('');
        urls.forEach(function (w) {
          var src = w.slice(4, -1).replace(/["']/g, ''), r = new XMLHttpRequest();
          r.open('GET', src, true); r.responseType = 'arraybuffer';
          r.onload = r.onerror = function () {
            try { if (r.status === 200) { var b = new Uint8Array(r.response), s = ''; for (var i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192)); map[w] = 'url(data:font/woff2;base64,' + btoa(s) + ')'; } } catch (e) {}
            if (--left) return;
            var ok = true; urls.forEach(function (u) { if (!map[u]) ok = false; else css = css.split(u).join(map[u]); });
            done(ok ? css.replace(/\/\*[^*]*\*\//g, '') : '');
          };
          r.send();
        });
      };
      x.onerror = function () { done(''); };
      x.send();
    } catch (e) { done(''); }
  };
  // «أهم المعلومات» من ملف الدرس (ملخص كل جزء) — نص HTML بسيط
  E.lessonInfo = function (html) {
    var i = String(html).indexOf('window.LESSON='); if (i < 0) return [];
    var j = html.indexOf('{', i), d = 0, k = j, ins = false, es = false, ch;
    for (; k < html.length; k++) { ch = html.charAt(k); if (ins) { if (es) es = false; else if (ch === '\\') es = true; else if (ch === '"') ins = false; continue; } if (ch === '"') ins = true; else if (ch === '{') d++; else if (ch === '}') { d--; if (!d) break; } }
    var L; try { L = JSON.parse(html.slice(j, k + 1)); } catch (e) { return []; }
    var out = [];
    (L.parts || []).forEach(function (p) { (p.summary || []).forEach(function (s) { var t = typeof s === 'string' ? s : s && (s.note || s.why); if (t && out.indexOf(t) < 0) out.push(String(t).replace(/<(?!\/?b>)[^>]*>/g, '')); }); });
    return out;
  };

  // بنك الأسئلة بتاع كل صف (بيتحمّل مرة واحدة)
  var QB = {};
  E.load = function (g, cb) {
    if (QB[g]) return cb(QB[g]);
    var x = new XMLHttpRequest();
    x.open('GET', '../' + g + '/qbank.json', true);
    x.onload = function () { var j = null; try { if (x.status === 200) j = JSON.parse(x.responseText); } catch (e) {} if (j) QB[g] = { qb: j, lib: E.lib(j) }; cb(QB[g] || null); };
    x.onerror = function () { cb(null); };
    x.send();
  };
  if (typeof window !== 'undefined') window.ESSAY = E;
  if (typeof module !== 'undefined') module.exports = E;
})();

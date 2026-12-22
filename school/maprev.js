/* © 2026 مستر شريف حشيش — جميع الحقوق محفوظة. ممنوع النسخ أو التعديل أو إعادة الاستخدام أو النشر بدون إذن كتابي من مستر شريف حشيش. */
/* «🗺️ راجع الخرائط» في تطبيق الطالب (رابعة ابتدائي لتالتة إعدادي):
   خرايط مرسومة (من teacher/maps — Natural Earth ملكية عامة) بنفس رسم ورقة الامتحان (paper27.js)،
   كل خريطة عليها ٥ أرقام، ومتقسمة على الدروس: «خرائط الدرس الأول»، «خرائط الدرس التاني»…
   الإجابة الصح بتشجّع الطالب، والغلط بيخليه يحاول تاني. ES5 عشان الموبايلات القديمة */
(function () {
  'use strict';
  var G = window.GRADE || (location.pathname.match(/\/school\/(\w+)\//) || [])[1];
  if (!G || window.MAPREV) return;
  var LS = 'school-' + G + '-maprev', QB = null, BASE = {}, SETS = null, ov = null;
  var OK = ['برافو عليك! 👏', 'ممتاز يا بطل 🌟', 'إجابة صح، شاطر 💯', 'عاش! كمّل كده 🔥', 'الله ينوّر عليك ✨', 'صح! إنت فاهم الخريطة كويس 🗺️'];
  var NO = ['قربت! حاول تاني 💪', 'مش مشكلة، بص على الرقم كويس وجرّب تاني 👀', 'ولا يهمك، جرّب اختيار تاني 💪', 'فكّر تاني، إنت تقدر 🌟'];
  var NAMES = ['', 'الأول', 'التاني', 'التالت', 'الرابع', 'الخامس', 'السادس', 'السابع', 'التامن', 'التاسع', 'العاشر'];
  var UN = ['', 'الأولى', 'التانية', 'التالتة', 'الرابعة', 'الخامسة', 'السادسة'];
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function btn(cls, text, fn) { var b = el('button', cls, text); b.type = 'button'; b.onclick = fn; return b; }
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return String.fromCharCode(0x0660 + (+d)); }); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuf(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function load() { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(LS, JSON.stringify(o)); } catch (e) {} }

  /* ---------- الحفظ (مفتاح تاني جديد، والقديم LS ما بيتلمسش): الخرايط اللي اتولّدت + إجابات الطالب + آخر نقطة + سجل التقرير التراكمي ---------- */
  var PK = 'school-' + G + '-maprev2', LED = {}, LAST = null;
  function pload() { try { return JSON.parse(localStorage.getItem(PK)) || {}; } catch (e) { return {}; } }
  function psave() {
    if (!SETS) return;
    try {
      localStorage.setItem(PK, JSON.stringify({ v: 1, led: LED, last: LAST, sets: SETS.map(function (S) { return { code: S.code, u: S.u, n: S.n, t: S.t, maps: S.maps, st: S.st || null }; }) }));
    } catch (e) {}
  }
  function sigOf(S, mp) { return S.code + '|' + mp.m + '|' + mp.v + '|' + mp.items.map(function (it) { return it.key; }).join(','); }

  /* ---------- صيغ الأسئلة: «المحيط ........» «دولة ........» «هضبة ........» «جبال ........» ---------- */
  var PW = ['شبه الجزيرة', 'شبه جزيرة', 'المحيط', 'البحيرات', 'بحيرة', 'خليج', 'مضيق', 'قناة', 'نهر', 'جبال', 'جبل', 'هضبة', 'الصحراء', 'صحراء', 'حوض', 'جزيرة', 'جزر', 'منخفض', 'الواحات', 'واحة', 'دلتا', 'رأس', 'السهول', 'سهول', 'حشائش', 'قارة', 'محافظة', 'السد', 'بلاد', 'البحر', 'بحر'];
  var GP = { n: 'دولة', c: 'مدينة', k: 'قارة', w: '', l: '' }, SPC = { 'أبو سمبل': 'معبد', 'منف': 'عاصمة' };
  function pword(name) {
    for (var i = 0; i < PW.length; i++) if (name.indexOf(PW[i] + ' ') === 0) return PW[i];
    return '';
  }
  function plOf(m, name) { var L = (window.PAPER27.PL || {})[m] || []; for (var i = 0; i < L.length; i++) if (L[i][0] === name) return L[i]; return null; }
  // نوع المكان وسؤال «نوع ........»: بنختار اختيارات من نفس النوع (نفس الكلمة) عشان تبقى منطقية
  function kindOf(mp, it) {
    var name = it.o[0], p = plOf(mp.m, name), grp = p ? p[5] : '', w = pword(name), taken = {};
    mp.items.forEach(function (x) { taken[x.o[0]] = 1; });
    if (w) {
      var ds = [];
      shuf((window.PAPER27.PL || {})[mp.m] || []).forEach(function (q) {
        if (ds.length >= 3 || q[0] === name || taken[q[0]] || pword(q[0]) !== w) return;
        if (p && Math.sqrt(Math.pow(q[1] - p[1], 2) + Math.pow(q[2] - p[2], 2)) <= Math.max(q[4], p[4]) + 0.8) return;
        ds.push(q[0]);
      });
      // لو مفيش ٣ من نفس النوع (زي المحيطات): نكمّل بأسماء كاملة من اختيارات الخريطة الأصلية
      if (ds.length) {
        it.o.forEach(function (x) { if (ds.length < 3 && x !== name && ds.indexOf(x) < 0) ds.push(x); });
        return { pre: w, strip: true, o: [name].concat(ds) };
      }
      return { pre: '', strip: false, o: it.o.slice() };
    }
    return { pre: SPC[name] || GP[grp] || '', strip: false, o: it.o.slice() };
  }
  function lbl(S0, it, v) { return it.strip && v.indexOf(it.pre + ' ') === 0 ? v.slice(it.pre.length + 1) : v; }
  function mkSt(mp) {
    var md = [], ord = [], pool = shuf([0, 1, 2, 3, 4]).slice(0, mp.items.length);
    mp.items.forEach(function (it, n) {
      var loc = pool.indexOf(n) < 2; // سؤالين «حدد الموقع على الخريطة» وباقي الأسئلة «نوع ........»
      md.push(loc ? 'l' : 'n');
      if (loc) { ord.push(mp.items.map(function (x, k) { return 'n' + k; })); return; }
      var kd = kindOf(mp, it); it.pre = kd.pre; it.strip = kd.strip; it.o2 = kd.o;
      ord.push(shuf(kd.o));
    });
    return { md: md, ord: ord, wr: mp.items.map(function () { return []; }), ok: mp.items.map(function () { return false; }) };
  }
  // الخريطة كاملة جوه الشاشة (من غير قص ولا تمرير): العرض = الأصغر من عرض الصفحة وطول الشاشة × نسبة الخريطة
  function fitAll() {
    var a = document.querySelectorAll ? document.querySelectorAll('#mrOv .mp svg[data-ar]') : [], i;
    for (i = 0; i < a.length; i++) {
      var bx = a[i].parentNode, W = Math.max(200, bx.clientWidth - 14), ar0 = +a[i].getAttribute('data-ar'), stk = /(^| )stk( |$)/.test(bx.className), wide = (window.innerWidth || 0) >= 900,
        H = Math.max(stk && !wide ? 150 : 260, (window.innerHeight || 700) * (stk ? (wide ? 0.78 : 0.34) : 0.7));
      a[i].style.width = Math.min(W, 760, H * ar0) + 'px';
    }
  }
  window.addEventListener && window.addEventListener('resize', fitAll);
  function mapBox(parent, svgHtml, vb, sticky) {
    var box = el('div', 'mp' + (sticky ? ' stk' : '')); box.innerHTML = svgHtml; parent.appendChild(box);
    if (sticky) { var br = ov && ov.querySelector('.bar'), tb = ov && ov.querySelector('.tabs'); box.style.top = ((br ? br.offsetHeight : 46) + (tb ? tb.offsetHeight : 0)) + 'px'; }
    var sv = box.querySelector('svg'); if (sv) { sv.setAttribute('data-ar', (vb[2] / vb[3]).toFixed(4)); sv.style.maxWidth = '100%'; }
    fitAll(); return box;
  }

  var css = el('style');
  css.textContent =
    '#mrOv{position:fixed;top:0;left:0;right:0;bottom:0;z-index:45;background:#f4eefc;overflow:auto;-webkit-overflow-scrolling:touch}' +
    '#mrOv .bar{position:-webkit-sticky;position:sticky;top:0;z-index:2;background:linear-gradient(100deg,#0f766e,#0e7490);color:#fff;padding:10px 12px;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center}' +
    '#mrOv .bar b{-webkit-box-flex:1;-webkit-flex:1;flex:1;font-size:17px;padding:0 8px}#mrOv .bar button{font:inherit;font-weight:800;border:0;border-radius:10px;padding:7px 12px;background:#fff;color:#0f766e}' +
    '#mrOv .mb{max-width:760px;margin:0 auto;padding:4px 0 40px}' +
    '#mrOv .info{background:#ecfeff;border:2px solid #a5f3fc;border-radius:14px;padding:10px 12px;margin:12px;color:#155e75;font-weight:700;line-height:1.7}' +
    '#mrOv .uh{margin:16px 12px 6px;padding:8px 12px;border-radius:12px;background:linear-gradient(135deg,#7b2ff7,#e6399b);color:#fff;font-weight:900}' +
    '#mrOv .ls{display:block;width:calc(100% - 24px);box-sizing:border-box;margin:8px 12px;text-align:right;font:inherit;background:#fff;border:2px solid #99f6e4;border-radius:16px;padding:12px 14px;cursor:pointer;box-shadow:0 3px 0 rgba(15,118,110,.15)}' +
    '#mrOv .ls b{display:block;font-size:17px;color:#0f766e}#mrOv .ls span{display:block;color:#334155;font-weight:700}#mrOv .ls small{display:block;color:#64748b;margin-top:2px}#mrOv .ls em{font-style:normal;color:#b45309;font-weight:800}' +
    '#mrOv .ls.all{border-color:#0e7490;background:#f0fdfa}' +
    '#mrOv .hd{margin:10px 12px 4px;font-weight:900;color:#0f172a;font-size:17px}#mrOv .hd small{display:block;color:#64748b;font-size:13px}' +
    '#mrOv .prog{height:9px;background:#e2e8f0;border-radius:9px;margin:4px 12px 8px;overflow:hidden}#mrOv .prog i{display:block;height:100%;background:linear-gradient(90deg,#14b8a6,#22c55e);border-radius:9px}' +
    '#mrOv .mp{background:#fff;border-radius:14px;padding:6px;margin:8px 12px}' +
    '#mrOv .q{background:#fff;border-radius:14px;padding:10px 12px;margin:8px 12px;border:2px solid #e2e8f0}#mrOv .q.ok{border-color:#22c55e;background:#f0fdf4}' +
    '#mrOv .qt{font-weight:900;color:#0f172a;margin-bottom:6px}#mrOv .qt i{display:inline-block;font-style:normal;color:#fff;border-radius:50%;width:1.7em;height:1.7em;line-height:1.7em;text-align:center;margin-left:6px}' +
    '#mrOv .op{display:inline-block;font:inherit;font-weight:800;font-size:15px;border:2px solid #cbd5e1;background:#fff;color:#0f172a;border-radius:12px;padding:7px 12px;margin:0 0 6px 6px;cursor:pointer}' +
    '#mrOv .op.ok{background:#22c55e;border-color:#16a34a;color:#fff}#mrOv .op.no{background:#fee2e2;border-color:#fca5a5;color:#b91c1c;text-decoration:line-through}' +
    '#mrOv .msg{font-weight:900;margin-top:2px}#mrOv .msg.ok{color:#15803d}#mrOv .msg.no{color:#c2410c}' +
    '#mrOv .big{display:block;width:calc(100% - 24px);margin:10px 12px;font:inherit;font-size:17px;font-weight:900;border:0;border-radius:14px;padding:12px;background:#0f766e;color:#fff;cursor:pointer}#mrOv .big.l{background:#fff;color:#0f766e;border:2px solid #0f766e}' +
    '#mrOv .done{text-align:center;background:#fff;border-radius:16px;margin:12px;padding:16px;border:3px solid #fde68a}#mrOv .done b{display:block;font-size:22px;color:#0f766e}#mrOv .done span{display:block;font-size:17px;font-weight:800;color:#334155;margin-top:6px}' +
    '#mrOv .tabs{position:-webkit-sticky;position:sticky;top:46px;z-index:1;background:#f4eefc;padding:6px 8px;white-space:nowrap;overflow-x:auto;-webkit-overflow-scrolling:touch}' +
    '#mrOv .tab{display:inline-block;font:inherit;font-size:15px;font-weight:900;border:2px solid #99f6e4;background:#fff;color:#0f766e;border-radius:20px;padding:6px 14px;margin:0 0 0 6px;cursor:pointer}' +
    '#mrOv .tab.half{border-color:#fbbf24}#mrOv .tab.ok{border-color:#22c55e;color:#15803d}#mrOv .tab.on{background:#0f766e;border-color:#0f766e;color:#fff}#mrOv .tab.sh{border-color:#c4b5fd;color:#6d28d9}#mrOv .tab.sh.on{background:#6d28d9;border-color:#6d28d9;color:#fff}' +
    '#mrOv .hd2{margin:8px 12px 2px;font-weight:900;color:#0f766e}' +
    '#mrOv .imfr{display:block;width:calc(100% - 24px);height:72vh;margin:8px 12px;border:3px solid #99f6e4;border-radius:14px;background:#fff}' +
    '#mrOv .leg{margin:4px 12px;font-size:13px;font-weight:800;color:#334155}#mrOv .leg span{display:inline-block;margin:0 0 4px 10px}#mrOv .leg i{display:inline-block;width:14px;height:14px;border-radius:4px;vertical-align:middle;margin-left:4px;border:1px solid #cbd5e1}' +
    '#mrOv .pl{background:#fff;border-radius:12px;padding:8px 12px;margin:6px 12px;border-right:5px solid #c4b5fd;line-height:1.6}#mrOv .pl b{display:block;color:#4b1590}#mrOv .pl em{display:block;font-style:normal;color:#b45309;font-weight:800}#mrOv .pl span{color:#334155;font-weight:700}' +
    '#mrOv .emp{text-align:center;color:#64748b;font-weight:800;padding:30px 16px}' +
    /* الخريطة كاملة جوه الشاشة: العرض بيتضبط بالـ JS (fitAll) عشان الطول ما يعدّيش الشاشة من غير قص */
    '#mrOv .mp{text-align:center}#mrOv .mp svg{max-width:100%}' +
    '#mrOv .qp{font-weight:900;color:#0f172a;font-size:18px;margin:2px 0 8px;line-height:1.9}#mrOv .qp u{display:inline-block;min-width:4.5em;border-bottom:3px dotted #64748b;text-decoration:none;margin:0 4px}' +
    '#mrOv .qp i{display:inline-block;font-style:normal;color:#fff;border-radius:50%;width:1.7em;height:1.7em;line-height:1.7em;text-align:center;margin-left:6px}' +
    '#mrOv .qh{font-size:13px;font-weight:700;color:#64748b;margin:-4px 0 6px}' +
    '#mrOv .q.act{border-color:#0e7490;box-shadow:0 0 0 3px #a5f3fc}' +
    '#mrOv .nb{display:inline-block;font:inherit;font-weight:900;font-size:18px;border:3px solid #fff;color:#fff;border-radius:50%;width:2.3em;height:2.3em;line-height:1.9em;text-align:center;margin:0 0 6px 8px;padding:0;cursor:pointer;box-shadow:0 2px 0 rgba(0,0,0,.25)}' +
    '#mrOv .nb.no{opacity:.35;text-decoration:line-through}#mrOv .nb.ok{box-shadow:0 0 0 4px #22c55e}' +
    '#mrOv .resume{display:block;width:calc(100% - 24px);box-sizing:border-box;margin:10px 12px;text-align:right;font:inherit;border:0;border-radius:16px;padding:12px 14px;background:linear-gradient(100deg,#0f766e,#0e7490);color:#fff;cursor:pointer;box-shadow:0 4px 0 rgba(0,0,0,.15)}' +
    '#mrOv .resume b{display:block;font-size:18px}#mrOv .resume span{display:block;font-weight:700;opacity:.95}' +
    '#mrOv .big.s{font-size:15px;padding:9px}' +
    '#mrOv .gr{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-flex-wrap:wrap;flex-wrap:wrap;margin:6px 8px}#mrOv .gr div{-webkit-box-flex:1;-webkit-flex:1 1 40%;flex:1 1 40%;background:#fff;border:2px solid #99f6e4;border-radius:14px;margin:4px;padding:8px 6px;text-align:center}' +
    '#mrOv .gr b{display:block;font-size:24px;color:#0f766e}#mrOv .gr span{display:block;font-size:13px;font-weight:800;color:#475569}#mrOv .gr .bad b{color:#c2410c}#mrOv .gr .good b{color:#15803d}' +
    '#mrOv .rt{width:calc(100% - 24px);margin:8px 12px;border-collapse:collapse;background:#fff;border-radius:12px;overflow:hidden;font-size:14px}#mrOv .rt th{background:#0f766e;color:#fff;padding:6px 4px}#mrOv .rt td{padding:6px 4px;text-align:center;border-top:1px solid #e2e8f0;font-weight:700;color:#334155}#mrOv .rt td:first-child{text-align:right}' +
    '#mrOv .nx{margin:4px 12px;font-weight:800;color:#334155;line-height:1.8}' +
    /* الخريطة ثابتة (sticky) والأسئلة بس هي اللي بتتحرك: موبايل = الخريطة فوق، كمبيوتر = عمودين */
    '#mrOv .mp.stk{position:-webkit-sticky;position:sticky;z-index:1;margin:6px 12px;box-shadow:0 4px 10px rgba(30,27,75,.18)}' +
    '@media (min-width:900px){#mrOv .mb.wd{max-width:1180px}#mrOv .lay{display:-webkit-flex;display:flex;-webkit-align-items:flex-start;align-items:flex-start}#mrOv .lay .mp.stk{-webkit-flex:0 0 48%;flex:0 0 48%;box-sizing:border-box;margin:8px 12px}#mrOv .lay .qcol{-webkit-flex:1;flex:1;min-width:0}}';
  document.head.appendChild(css);

  function sheet(title, back) {
    if (!ov) { ov = el('div'); ov.id = 'mrOv'; document.body.appendChild(ov); }
    ov.innerHTML = '';
    var bar = el('div', 'bar');
    bar.appendChild(btn('sbar-back', '→ رجوع', back || close)); bar.appendChild(el('b', null, title)); ov.appendChild(bar);
    var b = el('div', 'mb'); ov.appendChild(b); ov.scrollTop = 0;
    return b;
  }
  function close() { if (ov && ov.parentNode) ov.parentNode.removeChild(ov); ov = null; }

  /* ---------- التحميل: paper27 + بنك الأسئلة + الخرايط ---------- */
  function need(ok, fail) {
    function maps() {
      var ms = ((window.PAPER27.MAPS || {})[G] || []).filter(function (m) { return !BASE[m]; }), n = ms.length;
      if (!n) return Object.keys(BASE).length ? ok() : fail();
      ms.forEach(function (m) {
        var x = new XMLHttpRequest();
        x.open('GET', '../teacher/maps/' + m + '.svg', true);
        x.onload = function () { if (x.status >= 200 && x.status < 300) { var b = window.PAPER27.mapBase(x.responseText); if (b) BASE[m] = b; } if (!--n) { if (Object.keys(BASE).length) ok(); else fail(); } };
        x.onerror = function () { if (!--n) { if (Object.keys(BASE).length) ok(); else fail(); } };
        x.send();
      });
    }
    function qb() {
      if (QB) return maps();
      var x = new XMLHttpRequest();
      x.open('GET', 'qbank.json', true);
      x.onload = function () { try { QB = JSON.parse(x.responseText); } catch (e) { QB = null; } if (QB && QB.L) maps(); else fail(); };
      x.onerror = fail;
      x.send();
    }
    if (window.PAPER27 && window.PAPER27.mapPick) return qb();
    var s = document.createElement('script'); s.src = '../paper27.js';
    s.onload = function () { if (window.PAPER27 && window.PAPER27.mapPick) qb(); else fail(); };
    s.onerror = fail;
    document.head.appendChild(s);
  }

  /* ---------- الخرايط لكل درس: لحد ٤ خرايط × ٥ أرقام من أماكن الدرس ---------- */
  function setFor(les, max) {
    var out = [], avoid = {}, P = window.PAPER27;
    for (var k = 0; k < max; k++) {
      var mp = null;
      try { mp = P.mapPick(QB, G, les ? [les] : null, avoid, BASE, 5); } catch (e) { mp = null; }
      if (!mp || !mp.items || mp.items.length < 5) break;
      var rel = les ? mp.items.filter(function (it) { return it.les === les; }).length : 5;
      var nw = mp.items.filter(function (it) { return !avoid[it.key]; }).length;
      if (rel < 3 || (k && nw < 3)) break;
      mp.items.forEach(function (it) { avoid[it.key] = 1; });
      (mp.keys || []).forEach(function (kk) { avoid[kk] = 1; });
      out.push(mp);
    }
    return out;
  }
  function build() {
    SETS = [];
    (QB.L || []).forEach(function (l) {
      var m = String(l.t).match(/^(\d+)\.(\d+)\s*(.*)$/); if (!m) return;
      var code = m[1] + '.' + m[2], maps = setFor(code, 4);
      if (maps.length) SETS.push({ code: code, u: +m[1], n: +m[2], t: m[3], maps: maps });
    });
    var all = setFor(null, 5);
    if (all.length) SETS.push({ code: 'all', u: 0, n: 0, t: 'خرايط متنوعة على المنهج كله', maps: all });
  }
  function name(S) { return S.code === 'all' ? '🌍 خرائط المنهج كله' : 'خرائط الدرس ' + (NAMES[S.n] || ar(S.n)); }

  /* ---------- القايمة ---------- */
  function home() {
    var b = sheet('🗺️ راجع الخرائط');
    if (!SETS.length) { b.appendChild(el('div', 'emp', 'مفيش خرايط لصفك لسه.')); return; }
    var tot = 0; SETS.forEach(function (S) { tot += S.maps.length; });
    b.appendChild(el('div', 'info', ar(tot) + ' خريطة مرسومة، وكل خريطة عليها ٥ أرقام. اختار الدرس، وكمّل الجملة بالاسم الصح أو حدد موقع الاسم على الخريطة. لو غلطت جرّب تاني لحد ما تعرفه 💪'));
    // كمّل من آخر نقطة وصلها الطالب (من غير رجوع للبداية)
    var rs = resume();
    if (rs) {
      var rb = btn('resume', null, function () { go(rs.si, rs.mi, rs.qi); });
      rb.appendChild(el('b', null, '▶ كمّل من حيث وقفت'));
      rb.appendChild(el('span', null, name(SETS[rs.si]) + ' • التدريب رقم ' + ar(rs.mi + 1) + ' (خريطة ' + ar(rs.mi + 1) + ')' + (rs.qi > 0 ? ' • السؤال ' + ar(rs.qi + 1) + ' من ' + ar(SETS[rs.si].maps[rs.mi].items.length) : '')));
      b.appendChild(rb);
    }
    if (nDone()) b.appendChild(btn('big l s', '📊 تقريري التراكمي', report));
    var best = load(), lastU = -1;
    SETS.forEach(function (S, i) {
      if (S.u !== lastU && S.u) { lastU = S.u; b.appendChild(el('div', 'uh', 'الوحدة ' + (UN[S.u] || ar(S.u)))); }
      var c = btn('ls' + (S.code === 'all' ? ' all' : ''), null, function () { lesson(i); });
      c.appendChild(el('b', null, '🗺️ ' + name(S)));
      c.appendChild(el('span', null, S.t));
      var sm = el('small', null, ar(S.maps.length) + ' ' + (S.maps.length > 2 ? 'خرايط' : 'خريطة') + ' • ' + ar(S.maps.length * 5) + ' سؤال');
      var dn = 0; S.maps.forEach(function (m, k) { if (S.st && solved(S, k)) dn++; });
      if (dn) { sm.appendChild(document.createTextNode(' • ')); sm.appendChild(el('em', null, '✓ خلصت ' + ar(dn) + ' من ' + ar(S.maps.length) + ' تدريبات')); }
      var bs = best[S.code];
      if (bs) { sm.appendChild(document.createTextNode(' • ')); sm.appendChild(el('em', null, '⭐ آخر نتيجة ' + ar(bs[0]) + ' من ' + ar(bs[1]))); }
      c.appendChild(sm);
      b.appendChild(c);
    });
    b.appendChild(btn('big l', '🔄 هات خرايط جديدة', function () {
      var any = SETS.some(function (S) { return S.st && S.st.some(function (x) { return x && !solved(S, S.st.indexOf(x)); }); });
      if (any && !confirm('فيه تدريبات لسه ما خلصتهاش، لو جبت خرايط جديدة هتبدأ من أول. (تقريرك التراكمي هيفضل محفوظ). تكمّل؟')) return;
      build(); LAST = null; psave(); home();
    }));
  }

  /* ---------- آخر نقطة + الباقي من التدريبات + التقرير التراكمي ---------- */
  function nDone() { var n = 0, k; for (k in LED) if (LED.hasOwnProperty(k)) n++; return n; }
  function firstOpen(S) { for (var k = 0; k < S.maps.length; k++) if (!(S.st && solved(S, k))) return k; return -1; }
  function openQ(S, mi) { var st = S.st && S.st[mi]; if (!st) return 0; for (var n = 0; n < st.ok.length; n++) if (!st.ok[n]) return n; return 0; }
  // أول تدريب لسه ما خلصش: من آخر نقطة محفوظة وبعدها، وبعدين من الأول
  function resume() {
    if (!SETS || !SETS.length) return null;
    var si = 0, mi = 0, i, found = false;
    if (LAST) for (i = 0; i < SETS.length; i++) if (SETS[i].code === LAST.c && SETS[i].maps[LAST.mi]) { si = i; mi = LAST.mi; found = true; }
    var seq = [];
    SETS.forEach(function (S, a) { S.maps.forEach(function (m, k) { seq.push([a, k]); }); });
    var at = 0; seq.forEach(function (x, j) { if (x[0] === si && x[1] === mi) at = j; });
    for (i = 0; i < seq.length; i++) {
      var p = seq[(at + i) % seq.length], S2 = SETS[p[0]];
      if (!(S2.st && solved(S2, p[1]))) {
        var started = !!(S2.st && S2.st[p[1]]);
        // لو مفيش حاجة اتحلّت خالص (وماحدش بدأ) مفيش «كمّل»
        if (!found && !started && !nDone()) return null;
        return { si: p[0], mi: p[1], qi: started ? openQ(S2, p[1]) : 0 };
      }
    }
    return null;
  }
  function go(si, mi, qi) {
    var S = SETS[si]; if (!S.st) fresh(S);
    shrLoad(S, function () { view(si, mi, false, qi); });
  }
  function sums() {
    var q = 0, c = 0, w = 0, t = 0, k;
    for (k in LED) if (LED.hasOwnProperty(k)) { q += LED[k].q; c += LED[k].c; w += LED[k].q - LED[k].c; t++; }
    return { q: q, c: c, w: w, t: t, p: q ? Math.round(c * 100 / q) : 0 };
  }
  function report() {
    var b = sheet('📊 تقريري التراكمي', home), s = sums(), tot = 0;
    SETS.forEach(function (S) { tot += S.maps.length; });
    b.appendChild(el('div', 'info', 'تقرير واحد بيجمع كل تدريبات الخرايط اللي خلصتها. الصح = جاوبت صح من أول مرة، والخطأ = احتجت تحاول تاني.'));
    var g = el('div', 'gr');
    [[ar(s.q), 'إجمالي الأسئلة', ''], [ar(s.c), 'الصحيح', 'good'], [ar(s.w), 'الخطأ', 'bad'], [ar(s.t) + ' من ' + ar(Math.max(tot, s.t)), 'التدريبات المكتملة', ''], [ar(s.p) + '٪', 'نسبة الأداء', s.p >= 70 ? 'good' : 'bad']].forEach(function (x) {
      var d = el('div', x[2]); d.appendChild(el('b', null, x[0])); d.appendChild(el('span', null, x[1])); g.appendChild(d);
    });
    b.appendChild(g);
    b.appendChild(el('div', 'nx', s.q ? (s.p >= 90 ? 'إنت بطل الخرايط 🏆' : s.p >= 70 ? 'شغل حلو جدًا 🌟 كمّل وهتوصل ١٠٠٪' : s.p >= 50 ? 'كويس 👍 عيد التدريبات اللي غلطت فيها' : 'ولا يهمك 💪 كرّر التدريبات وهتحفظ الأماكن') : 'لسه ما خلصتش أي تدريب. ابدأ وهتلاقي نتيجتك هنا.'));
    var rows = [];
    SETS.forEach(function (S) {
      var q = 0, c = 0, t = 0, k;
      for (k in LED) if (LED.hasOwnProperty(k) && LED[k].code === S.code) { q += LED[k].q; c += LED[k].c; t++; }
      if (t) rows.push('<tr><td>' + esc(name(S)) + '</td><td>' + ar(t) + '</td><td>' + ar(c) + '</td><td>' + ar(q - c) + '</td><td>' + ar(Math.round(c * 100 / q)) + '٪</td></tr>');
    });
    if (rows.length) { var tb = el('table', 'rt'); tb.innerHTML = '<tr><th>الدرس</th><th>تدريبات</th><th>صح</th><th>خطأ</th><th>الأداء</th></tr>' + rows.join(''); b.appendChild(tb); }
    var rs = resume();
    if (rs) b.appendChild(btn('big', '▶ كمّل التدريبات', function () { go(rs.si, rs.mi, rs.qi); }));
    b.appendChild(btn('big l', '📋 كل الدروس', home));
  }

  /* ---------- خريطة الشرح: خريطة الدرس نفسه (LESSON.imap) ولو مش موجودة خريطة مرسومة عليها أسماء أماكن الدرس ---------- */
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function plain(t) { return String(t || '').replace(/<[^>]*>/g, ''); }
  function lesFile(code) {
    var l = []; try { l = JSON.parse(localStorage.getItem('school-' + G + '-list')) || []; } catch (e) {}
    for (var i = 0; i < l.length; i++) if (String(l[i].name).indexOf(code + ' ') === 0) return l[i].name;
    return '';
  }
  function shrLoad(S, cb) {
    if (S.shr !== undefined) return cb(S.shr);
    var drawn = function () { S.shr = drawnShr(S.code); cb(S.shr); };
    var f = S.code === 'all' ? '' : lesFile(S.code);
    if (!f) return drawn();
    var x = new XMLHttpRequest();
    x.open('GET', 'lessons/' + encodeURIComponent(f), true); x.timeout = 30000;
    x.onload = function () {
      var M = null;
      try {
        var t = x.responseText, i = t.indexOf('window.LESSON='), j = t.indexOf(';\n(function(){', i);
        if (i >= 0 && j > i) { var L = JSON.parse(t.slice(i + 14, j)); if (L && L.imap && L.imap.img) M = L.imap; }
      } catch (e) { M = null; }
      if (M) { S.shr = { im: M, f: f }; cb(S.shr); } else mapOnly();
    };
    // دروس بمحرك مختلف (تالتة إعدادي): خريطة الشرح التفاعلية في ملف خريطة لكل درس جوه maps/
    var mapOnly = function () {
      var y = new XMLHttpRequest();
      y.open('GET', 'maps/' + encodeURIComponent(S.code) + '.html', true); y.timeout = 30000;
      y.onload = function () {
        var M2 = null;
        try {
          var t2 = y.responseText, a = t2.indexOf('window.LESSON='), b = t2.indexOf(';\n(function(){', a);
          if (y.status === 200 && a >= 0 && b > a) { var L2 = JSON.parse(t2.slice(a + 14, b)); if (L2 && L2.imap && L2.imap.img) M2 = L2.imap; }
        } catch (e) { M2 = null; }
        if (M2) { S.shr = { im: M2, f: f, src: 'maps/' + encodeURIComponent(S.code) + '.html' }; cb(S.shr); } else drawn();
      };
      y.onerror = y.ontimeout = drawn;
      y.send();
    };
    x.onerror = x.ontimeout = drawn;
    x.send();
  }
  function drawnShr(code) {
    if (code === 'all') return null;
    for (var n = 9; n >= 4; n--) {
      var mp = null;
      try { mp = window.PAPER27.mapPick(QB, G, [code], {}, BASE, n); } catch (e) { mp = null; }
      if (mp && mp.items.filter(function (it) { return it.les === code; }).length >= 3) return { mp: mp };
    }
    return null;
  }
  function imSvg(M) {
    var fs = Math.round(M.w / 22), h = '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ' + M.w + ' ' + M.h + '" style="display:block;width:100%;height:auto;direction:ltr">' +
      '<image x="0" y="0" width="' + M.w + '" height="' + M.h + '" href="' + M.img + '" xlink:href="' + M.img + '"/>';
    function tx(x, y, t, f, c, an) { return '<text x="' + x + '" y="' + y + '" text-anchor="' + (an || 'middle') + '" font-size="' + f + '" font-weight="900" font-family="Cairo,Tahoma,Arial,sans-serif" fill="' + c + '" stroke="#fff" stroke-width="' + (f / 4).toFixed(1) + '" stroke-linejoin="round" paint-order="stroke">' + esc(t) + '</text>'; }
    (M.rivers || []).forEach(function (r) { h += '<path d="' + esc(r.d) + '" fill="none" stroke="#1565e0" stroke-width="' + (fs / 4).toFixed(1) + '" stroke-linecap="round" stroke-linejoin="round"/>'; });
    (M.seas || []).forEach(function (q) { h += tx(q.x, q.y, q.n, Math.round(fs * 0.8), '#0b4a9e'); });
    var pl = places(M).map(function (p, i) { return p.all ? null : { x: p.x, y: p.y, t: ar(i + 1) + ' ' + (p.n || '').replace(/^[^\u0600-\u06FF(]+/, '') }; });
    var fixed = (M.seas || []).map(function (q) { return { x: q.x, y: q.y, t: q.n, f: Math.round(fs * 0.8) }; });
    var lp = layLabels(pl.filter(Boolean), fs, [0, 0, M.w, M.h], fixed), li = 0;
    pl.forEach(function (p) {
      if (!p) return;
      var L = lp[li++];
      h += '<circle cx="' + p.x + '" cy="' + p.y + '" r="' + (fs * 0.32).toFixed(1) + '" fill="#e11d48" stroke="#fff" stroke-width="' + (fs / 8).toFixed(1) + '"/>' +
        tx(L.x, L.y, p.t, fs, '#4b1590', L.a);
    });
    return h + '</svg>';
  }
  // توزيع أسماء الأماكن من غير ما تتداخل (مع بعض ولا مع النقط ولا مع أسماء البحار): أحسن مكان من كذا اتجاه حوالين النقطة
  function layLabels(pts, fs, vb, fixed) {
    var boxes = [], out = [], WF = 0.46, r = fs * 0.45;
    function rect(a, x, y, t, f) { var w = String(t).length * f * WF, hh = f * 1.15, l = a === 'middle' ? x - w / 2 : a === 'start' ? x : x - w; return [l, y - f * 0.85, l + w, y - f * 0.85 + hh]; }
    function hit(A, B) { return A[0] < B[2] && B[0] < A[2] && A[1] < B[3] && B[1] < A[3]; }
    (fixed || []).forEach(function (q) { boxes.push(rect('middle', q.x, q.y, q.t, q.f || fs)); });
    pts.forEach(function (p) {
      var c = [['middle', p.x, p.y - r - fs * 0.25], ['middle', p.x, p.y + r + fs * 1.05], ['start', p.x + r + fs * 0.3, p.y + fs * 0.35], ['end', p.x - r - fs * 0.3, p.y + fs * 0.35],
        ['middle', p.x, p.y - r - fs * 1.5], ['middle', p.x, p.y + r + fs * 2.3], ['start', p.x + r + fs * 0.3, p.y - fs * 0.9], ['end', p.x - r - fs * 0.3, p.y - fs * 0.9],
        ['start', p.x + r + fs * 0.3, p.y + fs * 1.6], ['end', p.x - r - fs * 0.3, p.y + fs * 1.6], ['middle', p.x, p.y - r - fs * 2.8], ['middle', p.x, p.y + r + fs * 3.6]];
      var best = null, bs = 1e9;
      for (var i = 0; i < c.length && bs > 0; i++) {
        var bx = rect(c[i][0], c[i][1], c[i][2], p.t, fs), pen = 0;
        if (bx[0] < vb[0] || bx[2] > vb[0] + vb[2] || bx[1] < vb[1] || bx[3] > vb[1] + vb[3]) pen += 50;
        boxes.forEach(function (B) { if (hit(bx, B)) pen += 10; });
        pts.forEach(function (q) { if (hit(bx, [q.x - r, q.y - r, q.x + r, q.y + r])) pen += 10; });
        pen += i * 0.01;
        if (pen < bs) { bs = pen; best = { a: c[i][0], x: c[i][1], y: c[i][2], b: bx }; }
      }
      boxes.push(best.b); out.push(best);
    });
    return out;
  }
  function places(M) {
    var L = M.places && M.places.length ? M.places : M.tour && M.tour.length ? M.tour : (M.preview || []);
    var seen = {};
    return L.filter(function (p) { var k = p.n; if (seen[k]) return false; seen[k] = 1; return true; });
  }
  function drawnSvg(mp) {
    var vb = mp.vb, u = vb[2] / 1000, f = 44 * u, over = '';
    var lp = layLabels(mp.pts.map(function (pt, i) { return { x: pt[0], y: pt[1], t: mp.items[i].o[0] }; }), f, vb, null);
    mp.pts.forEach(function (pt, i) {
      var nm = mp.items[i].o[0], L = lp[i];
      over += '<circle cx="' + pt[0] + '" cy="' + pt[1] + '" r="' + (14 * u).toFixed(1) + '" fill="#e11d48" stroke="#fff" stroke-width="' + (4 * u).toFixed(1) + '"/>' +
        '<text x="' + L.x.toFixed(1) + '" y="' + L.y.toFixed(1) + '" text-anchor="' + L.a + '" font-size="' + f.toFixed(1) + '" font-weight="900" font-family="Cairo,Tahoma,Arial,sans-serif" fill="#4b1590" stroke="#fff" stroke-width="' + (9 * u).toFixed(1) + '" stroke-linejoin="round" paint-order="stroke">' + esc(nm) + '</text>';
    });
    return window.PAPER27.mapSvg(BASE[mp.m], { m: mp.m, vb: vb, pts: mp.pts, over: over }, 760);
  }

  /* ---------- الدرس: أزرار فوق (خريطة الشرح، خريطة ١، ٢…) والطالب يتنقل براحته ---------- */
  function fresh(S) { S.st = S.maps.map(function () { return null; }); }
  function lesson(si) {
    var S = SETS[si];
    if (!S.st) fresh(S);
    var began = S.st.some(function (x) { return !!x; }), fo = firstOpen(S);
    // لو الطالب بدأ الدرس قبل كده: يكمّل من أول تدريب ناقص على طول (من غير سؤال «تبدأ بإيه؟» ولا رجوع للأول)
    if (began) return go(si, fo < 0 ? 0 : fo, fo < 0 ? 0 : openQ(S, fo));
    shrLoad(S, function () { view(si, S.shr ? -1 : 0, true); });
  }
  function solved(S, mi) { var st = S.st[mi]; return !!st && st.ok.every(function (x) { return x; }); }
  function view(si, mi, start, qi) {
    var S = SETS[si], P = window.PAPER27, b = sheet('🗺️ ' + name(S), home);
    b.appendChild(el('div', 'hd', S.t));
    var tabs = el('div', 'tabs');
    if (S.shr) tabs.appendChild(btn('tab sh' + (mi < 0 ? ' on' : ''), '📖 خريطة الشرح', function () { view(si, -1); }));
    S.maps.forEach(function (m, k) {
      var st = S.st[k], ok = solved(S, k);
      tabs.appendChild(btn('tab' + (k === mi ? ' on' : '') + (ok ? ' ok' : st ? ' half' : ''), (ok ? '✓ ' : '') + 'خريطة ' + ar(k + 1), function () { view(si, k); }));
    });
    b.appendChild(tabs);
    if (mi < 0) return shrView(b, si, start);
    var mp = S.maps[mi], st = S.st[mi];
    if (!st || !st.md) st = S.st[mi] = mkSt(mp);
    LAST = { c: S.code, mi: mi }; psave();
    b.appendChild(el('div', 'hd2', 'خريطة ' + ar(mi + 1) + ' من ' + ar(S.maps.length) + (P.MB && P.MB[mp.m] ? ': ' + P.MB[mp.m].t : '')));
    b.className += ' wd'; var lay = el('div', 'lay'); b.appendChild(lay); var box = mapBox(lay, P.mapSvg(BASE[mp.m], mp, 760), mp.vb, true), qcol = el('div', 'qcol'); lay.appendChild(qcol);
    var anyLoc = st.md.indexOf('l') >= 0, anyNm = st.md.indexOf('n') >= 0;
    qcol.appendChild(el('div', 'info', (anyNm ? 'كمّل الجملة بالاسم الصح للرقم اللي على الخريطة' : '') + (anyNm && anyLoc ? '، و' : '') + (anyLoc ? (anyNm ? 'حدد' : 'حدد') + ' الموقع الصح على الخريطة (اضغط الرقم على الخريطة أو من تحت)' : '') + ':'));
    var COL = ['#dc2626', '#1d4ed8', '#15803d', '#7e22ce'], tail = el('div'), cards = [];
    // أول سؤال «حدد الموقع» لسه ما اتجاوبش: هو اللي بتجاوبه بالضغط على الخريطة
    function active() { for (var n = 0; n < st.md.length; n++) if (st.md[n] === 'l' && !st.ok[n]) return n; return -1; }
    function mark() { var a = active(); cards.forEach(function (c, n) { c.q.className = 'q' + (st.ok[n] ? ' ok' : '') + (n === a ? ' act' : ''); }); }
    function answer(n, v) {
      var c = cards[n], right = st.md[n] === 'l' ? 'n' + n : mp.items[n].o[0];
      if (st.ok[n] || st.wr[n].indexOf(v) >= 0) return;
      if (v === right) {
        st.ok[n] = true; c.btns[v].className = (st.md[n] === 'l' ? 'nb ok' : 'op ok');
        c.msg.className = 'msg ok'; c.msg.textContent = st.wr[n].length ? 'أيوه كده! عرفتها 👍' : pick(OK);
      } else {
        st.wr[n].push(v); c.btns[v].className = (st.md[n] === 'l' ? 'nb no' : 'op no');
        c.msg.className = 'msg no'; c.msg.textContent = pick(NO);
      }
      LAST = { c: S.code, mi: mi }; psave(); mark();
      if (st.ok[n] && solved(S, mi)) fin();
    }
    mp.items.forEach(function (it, n) {
      var q = el('div', 'q'), loc = st.md[n] === 'l', c = { q: q, btns: {}, msg: el('div', 'msg') }, right = loc ? 'n' + n : it.o[0];
      var pr = el('div', 'qp'), num = el('i', null, ar(n + 1)); num.style.background = COL[n % COL.length];
      if (loc) {
        // «المحيط الهندي ........»: الطالب يحدد رقمه الصح على الخريطة
        pr.appendChild(document.createTextNode(it.o[0] + ' '));
        pr.appendChild(el('u', null, ' '));
        q.appendChild(pr); q.appendChild(el('div', 'qh', 'ده رقم كام على الخريطة؟'));
      } else {
        pr.appendChild(num);
        pr.appendChild(document.createTextNode('الرقم (' + ar(n + 1) + ') على الخريطة: ' + (it.pre ? it.pre + ' ' : '')));
        pr.appendChild(el('u', null, ' '));
        q.appendChild(pr);
        if (!it.pre) q.appendChild(el('div', 'qh', 'اختار الاسم الصح'));
      }
      st.ord[n].forEach(function (o) {
        var cl, ob;
        if (loc) {
          var k = +o.slice(1);
          cl = 'nb' + (st.ok[n] && o === right ? ' ok' : st.wr[n].indexOf(o) >= 0 ? ' no' : '');
          ob = btn(cl, ar(k + 1), function () { answer(n, o); }); ob.style.background = COL[k % COL.length];
        } else {
          cl = st.ok[n] && o === right ? 'op ok' : st.wr[n].indexOf(o) >= 0 ? 'op no' : 'op';
          ob = btn(cl, lbl(null, it, o), function () { answer(n, o); });
        }
        c.btns[o] = ob; q.appendChild(ob);
      });
      q.appendChild(c.msg);
      cards.push(c); qcol.appendChild(q);
    });
    // الضغط على رقم في الخريطة نفسها = إجابة سؤال «حدد الموقع» الحالي
    box.onclick = function (e) {
      var t = e && e.target, a = active();
      while (t && t !== box) { if (t.getAttribute && t.getAttribute('data-n') != null) { if (a >= 0) answer(a, 'n' + (+t.getAttribute('data-n'))); return; } t = t.parentNode; }
    };
    mark();
    qcol.appendChild(tail);
    if (solved(S, mi)) fin(true);
    // رجوع لنفس السؤال اللي وقف عنده الطالب
    if (qi > 0 && cards[qi]) setTimeout(function () { try { cards[qi].q.scrollIntoView({ block: 'center' }); } catch (e) {} }, 120);
    function score(k) { var s = S.st[k], g = 0; s.ok.forEach(function (x, n) { if (x && !s.wr[n].length) g++; }); return g; }
    function fin(again) {
      tail.innerHTML = '';
      // تحديث الأزرار اللي فوق
      var tb = tabs.childNodes[mi + (S.shr ? 1 : 0)]; if (tb) { tb.className = 'tab on ok'; tb.textContent = '✓ خريطة ' + ar(mi + 1); }
      var d = el('div', 'done'), next = -1, k;
      for (k = 1; k <= S.maps.length; k++) { var c = (mi + k) % S.maps.length; if (!solved(S, c)) { next = c; break; } }
      // سجل التقرير التراكمي: كل تدريب بيتسجّل مرة واحدة (بنفس بصمته) وبيفضل حتى لو الطالب جاب خرايط جديدة
      var sg = sigOf(S, mp);
      if (!LED[sg]) { LED[sg] = { code: S.code, q: mp.items.length, c: score(mi), t: new Date().getTime() }; psave(); }
      var dn = 0; S.maps.forEach(function (m2, k2) { if (solved(S, k2)) dn++; });
      d.appendChild(el('b', null, next < 0 ? '🎉 خلصت ' + name(S) : '✅ خلصت التدريب رقم ' + ar(mi + 1) + ' (خريطة ' + ar(mi + 1) + ')'));
      d.appendChild(el('span', null, 'جاوبت صح من أول مرة: ' + ar(score(mi)) + ' من ' + ar(mp.items.length)));
      d.appendChild(el('span', null, 'خلصت ' + ar(dn) + ' من ' + ar(S.maps.length) + ' تدريبات في ' + name(S)));
      if (next >= 0) {
        var left = []; S.maps.forEach(function (m2, k2) { if (!solved(S, k2)) left.push(k2); });
        d.appendChild(el('span', null, 'التدريب الجاي: رقم ' + ar(next + 1) + ' • المتبقي في الدرس: ' + left.map(function (k2) { return ar(k2 + 1); }).join(' و')));
        tail.appendChild(d);
        tail.appendChild(el('div', 'hd', 'تحب تكمّل إيه؟'));
        tail.appendChild(btn('big', '▶ كمّل التدريب رقم ' + ar(next + 1), function () { view(si, next); }));
        left.forEach(function (k2) { if (k2 !== next) tail.appendChild(btn('big l s', 'التدريب رقم ' + ar(k2 + 1), function () { view(si, k2); })); });
        if (si + 1 < SETS.length) tail.appendChild(btn('big l s', '⬅ ' + name(SETS[si + 1]), function () { lesson(si + 1); }));
        tail.appendChild(btn('big l s', '📊 تقريري التراكمي', report));
        tail.appendChild(btn('big l s', '📋 كل الدروس', home));
      } else {
        tail.appendChild(d);
        var g = 0, t = 0; S.maps.forEach(function (m, k2) { g += score(k2); t += m.items.length; });
        var r = t ? g / t : 0;
        d.appendChild(el('span', null, 'الدرس كله: ' + ar(g) + ' من ' + ar(t) + ' من أول مرة'));
        d.appendChild(el('span', null, r >= 0.9 ? 'إنت بطل الخرايط 🏆 كمّل كده!' : r >= 0.7 ? 'شغل حلو جدًا 🌟 شوية تدريب وتبقى ١٠٠٪' : r >= 0.5 ? 'كويس 👍 عيد الخرايط دي تاني وهتلاقي نفسك أحسن' : 'ولا يهمك 💪 عيد الخرايط دي مرة كمان وهتحفظ الأماكن'));
        if (!again) { var best = load(); best[S.code] = [g, t]; save(best); }
        tail.appendChild(btn('big', '🔁 حل خرايط جديدة للدرس ده', function () { var nm = setFor(S.code === 'all' ? null : S.code, S.code === 'all' ? 5 : 4); if (nm.length) S.maps = nm; fresh(S); view(si, 0); }));
        // اسأله يكمّل إيه: الدروس اللي فيها تدريبات لسه ما خلصتش (من غير ما يرجع للشاشة الرئيسية)
        var more = [];
        SETS.forEach(function (S3, j) { if (j !== si && firstOpen(S3) >= 0) more.push(j); });
        if (more.length) tail.appendChild(el('div', 'hd', 'تحب تكمّل إيه؟'));
        more.slice(0, 4).forEach(function (j, x) {
          var S3 = SETS[j], left3 = 0; S3.maps.forEach(function (m3, k3) { if (!(S3.st && solved(S3, k3))) left3++; });
          tail.appendChild(btn('big' + (x ? ' l s' : ''), '⬅ ' + name(S3) + ' (' + ar(left3) + ' ' + (left3 > 2 ? 'تدريبات' : 'تدريب') + ' متبقي)', function () { lesson(j); }));
        });
        tail.appendChild(btn('big l s', '📊 تقريري التراكمي', report));
        tail.appendChild(btn('big l s', '📋 كل الدروس', home));
      }
      if (!again) setTimeout(function () { d.scrollIntoView && d.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 150);
    }
  }
  // خريطة الشرح التفاعلية نفسها اللي في شرح الدرس: «التالي» تعرّف الأماكن واحد واحد، وبعدها «فين المكان؟»
  function live(b, si, X) {
    var fr = el('iframe', 'imfr'); fr.title = 'خريطة الشرح';
    var tries = 0;
    // كود الدرس جوه دالة مقفولة، فبنفتح خريطته بنفس الطريقة اللي الدرس بيفتحها بيها: دوسة على عنصر data-imap
    function open1(d) {
      var t = d.createElement('span'); t.setAttribute('data-imap', 'true'); t.style.display = 'none';
      d.body.appendChild(t); try { t.click(); } catch (e) {} if (t.parentNode) t.parentNode.removeChild(t);
      return !!d.querySelector('.im');
    }
    function go() {
      var d = null;
      try { d = fr.contentDocument; } catch (e) { return; }
      if (!d || !d.body || !(fr.contentWindow && fr.contentWindow.LESSON) || !(d.querySelector('.im') || open1(d))) { if (++tries < 40) setTimeout(go, 250); return; }
      // لو الطالب قفل الخريطة (✖) تفتح تاني، عشان الشرح نفسه ما يظهرش هنا
      var watch = setInterval(function () {
        if (!fr.parentNode) return clearInterval(watch);
        try { var dd = fr.contentDocument; if (dd && dd.body && !dd.querySelector('.im')) open1(dd); } catch (e) { clearInterval(watch); }
      }, 700);
    }
    fr.onload = function () { tries = 0; go(); };
    fr.src = X.src || ('lessons/' + encodeURIComponent(X.f));
    b.appendChild(el('div', 'hd2', '📖 خريطة الشرح: دوس «التالي» واتعرّف على الأماكن، وبعدها العب «فين المكان؟»'));
    b.appendChild(fr);
    b.appendChild(btn('big', '✍️ يلا نحل: خريطة ١', function () { view(si, 0); }));
    return true;
  }
  function shrView(b, si, start) {
    var S = SETS[si], X = S.shr;
    if (start) {
      var ch = el('div', 'done');
      ch.appendChild(el('b', null, 'تحب تبدأ بإيه؟'));
      ch.appendChild(el('span', null, 'تقدر تشوف خريطة الشرح الأول وتعرف الأماكن، أو تبدأ تحل على طول.'));
      ch.appendChild(btn('big', '✍️ ابدأ حل على طول', function () { view(si, 0); }));
      b.appendChild(ch);
    }
    if (X.im && X.f && live(b, si, X)) return;
    b.appendChild(el('div', 'hd2', '📖 خريطة الشرح: بص على الأماكن كويس، وبعدين ابدأ حل'));
    mapBox(b, X.im ? imSvg(X.im) : drawnSvg(X.mp), X.im ? [0, 0, X.im.w, X.im.h] : X.mp.vb);
    if (X.im && X.im.legend && X.im.legend.length) {
      var lg = el('div', 'leg');
      X.im.legend.forEach(function (a) { var s2 = el('span'), i2 = el('i'); i2.style.background = a[0]; s2.appendChild(i2); s2.appendChild(document.createTextNode(a[1])); lg.appendChild(s2); });
      b.appendChild(lg);
    }
    var list = X.im ? places(X.im) : X.mp.items.map(function (it) { return { n: it.o[0] }; });
    list.forEach(function (p, i) {
      var c = el('div', 'pl');
      c.appendChild(el('b', null, (p.all ? '' : ar(i + 1) + ' ') + (p.e ? p.e + ' ' : '') + plain(p.n)));
      if (p.big) c.appendChild(el('em', null, plain(p.big)));
      if (p.t) c.appendChild(el('span', null, plain(p.t)));
      b.appendChild(c);
    });
    b.appendChild(btn('big', '✍️ يلا نحل: خريطة ١', function () { view(si, 0); }));
  }

  function open() {
    var b = sheet('🗺️ راجع الخرائط');
    b.appendChild(el('div', 'emp', '⏳ بجهّز الخرايط…'));
    need(function () {
      var p = pload(); LED = p.led || {}; LAST = p.last || null;
      // الخرايط والإجابات المحفوظة: الطالب يكمّل من نفس النقطة بنفس الاختيارات
      if (!SETS && p.sets && p.sets.length && p.sets.every(function (S) { return S && S.maps && S.maps.length && S.maps.every(function (m) { return BASE[m.m] && m.items && m.items.length && m.pts; }); })) SETS = p.sets;
      if (!SETS) build();
      home();
    }, function () {
      b.innerHTML = '';
      b.appendChild(el('div', 'emp', 'الخرايط لسه ما نزلتش على موبايلك. افتح النت مرة وارجع هنا.'));
      b.appendChild(btn('big', '🔄 جرّب تاني', open));
    });
  }
  window.MAPREV = { open: open };
})();

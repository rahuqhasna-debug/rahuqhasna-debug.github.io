/* © 2026 مستر شريف حشيش — جميع الحقوق محفوظة. ممنوع النسخ أو التعديل أو إعادة الاستخدام أو النشر بدون إذن كتابي من مستر شريف حشيش. */
/* «🌍 أطلس الخرائط» في تطبيق الطالب (أولى وتانية وتالتة إعدادي):
   خرايط سياسية وطبيعية مرسومة من بيانات Natural Earth 5.2 (حدود بوجهة النظر المصرية)، متجهة (SVG) وبتشتغل من غير نت.
   تكبير وتحريك، ضغط على أي دولة أو معلم يطلع معلوماته، طبقات، بحث، واختبار على الخريطة الصامتة بتصحيح فوري.
   الخرايط بتتبني بـ /mnt/project-files/tullabi/atlas-build/build.js. ES5 عشان الموبايلات القديمة */
(function () {
  'use strict';
  var G = window.GRADE || (location.pathname.match(/\/school\/(\w+)\//) || [])[1];
  if (!G || window.ATLAS) return;
  var LS = 'school-' + G + '-atlas', NS = 'http://www.w3.org/2000/svg';
  var BASE = (document.currentScript && document.currentScript.src) ? document.currentScript.src.replace(/[^\/]*$/, '') : '../atlas/';
  var REG = {
    africa: { t: 'إفريقيا', e: '🌍' }, arab: { t: 'الوطن العربي', e: '🕌' }, europe: { t: 'أوروبا', e: '🏰' },
    asia: { t: 'آسيا', e: '🏯' }, americas: { t: 'الأمريكتان', e: '🌎' }, oceania: { t: 'أستراليا والجزر', e: '🦘' }
  };
  var GR = { m1: ['africa'], m2: ['asia', 'europe'], m3: ['americas', 'oceania'] };
  var GRN = { m1: 'أولى إعدادي', m2: 'تانية إعدادي', m3: 'تالتة إعدادي' };
  var CL = { cty: 'دولة', oth: 'دولة', cap: 'عاصمة', ocean: 'محيط', sea: 'بحر', gulf: 'خليج', strait: 'مضيق', range: 'جبال', plat: 'هضبة', des: 'صحراء',
    plain: 'سهل', basin: 'حوض', valley: 'أخدود', delta: 'دلتا', pen: 'شبه جزيرة', isl: 'جزيرة', dep: 'منخفض', pdep: 'منخفض', peak: 'قمة جبلية', river: 'نهر', lake: 'بحيرة' };
  // ألوان الخريطة الطبيعية (نفسها في مفتاح الخريطة)
  var PF = { range: '#a0522d', plat: '#f59e0b', des: '#fcd34d', plain: '#4ade80', basin: '#86efac', valley: '#78716c', delta: '#22c55e', dep: '#2dd4bf', pen: 'none', isl: 'none' };
  var PO = { range: 0.5, plat: 0.4, des: 0.55, plain: 0.4, basin: 0.4, valley: 0.45, delta: 0.6, dep: 0.45 };
  var PAL = ['#fde68a', '#bbf7d0', '#bfdbfe', '#fbcfe8', '#fed7aa', '#ddd6fe', '#a5f3fc'];
  var LAYERS = {
    pol: [['b', 'الدول والحدود', ['cty', 'oth']], ['c', 'العواصم', ['cap']], ['w', 'المحيطات والبحار', ['ocean', 'sea', 'gulf', 'strait']], ['g', 'خطوط الطول والعرض', []]],
    phy: [['m', 'الجبال والهضاب', ['range', 'plat', 'valley']], ['d', 'الصحاري والسهول', ['des', 'plain', 'basin', 'delta', 'dep', 'pen', 'isl']], ['r', 'الأنهار والبحيرات', ['river', 'lake']],
      ['w', 'المحيطات والبحار', ['ocean', 'sea', 'gulf', 'strait']], ['p', 'القمم والمنخفضات', ['peak', 'pdep']], ['b', 'حدود الدول', ['cty', 'oth']], ['g', 'خطوط الطول والعرض', []]]
  };
  var OK = ['برافو عليك! 👏', 'ممتاز يا بطل 🌟', 'إجابة صح، شاطر 💯', 'عاش! كمّل كده 🔥', 'صح! إنت فاهم الخريطة كويس 🗺️'];
  var NO = ['قربت! حاول تاني 💪', 'مش مشكلة، بص على الخريطة كويس وجرّب تاني 👀', 'فكّر تاني، إنت تقدر 🌟'];

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function sv(tag, at) { var e = document.createElementNS(NS, tag); for (var k in at) if (at[k] != null) e.setAttribute(k, at[k]); return e; }
  function btn(cls, text, fn) { var b = el('button', cls, text); b.type = 'button'; b.onclick = fn; return b; }
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return String.fromCharCode(0x0660 + (+d)); }); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuf(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function load() { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(LS, JSON.stringify(o)); } catch (e) {} }

  var css = el('style');
  css.textContent =
    '#atOv{position:fixed;top:0;left:0;right:0;bottom:0;z-index:45;background:#f4eefc;display:-webkit-flex;display:flex;-webkit-flex-direction:column;flex-direction:column;direction:rtl}' +
    '#atOv .bar{background:linear-gradient(100deg,#3730a3,#0e7490);color:#fff;padding:9px 10px;display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center;-webkit-flex:0 0 auto;flex:0 0 auto}' +
    '#atOv .bar b{-webkit-flex:1;flex:1;font-size:16px;padding:0 8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#atOv .bar button{font:inherit;font-weight:800;border:0;border-radius:10px;padding:7px 12px;background:#fff;color:#3730a3}' +
    '#atOv .sc{-webkit-flex:1;flex:1;overflow:auto;-webkit-overflow-scrolling:touch}#atOv .mb{max-width:760px;margin:0 auto;padding:4px 0 40px}' +
    '#atOv .info{background:#eef2ff;border:2px solid #c7d2fe;border-radius:14px;padding:10px 12px;margin:12px;color:#3730a3;font-weight:700;line-height:1.7}' +
    '#atOv .uh{margin:16px 12px 6px;padding:8px 12px;border-radius:12px;background:linear-gradient(135deg,#7b2ff7,#e6399b);color:#fff;font-weight:900}' +
    '#atOv .rg{background:#fff;border:2px solid #c7d2fe;border-radius:16px;margin:8px 12px;padding:10px 12px;box-shadow:0 3px 0 rgba(55,48,163,.12)}' +
    '#atOv .rg b{display:block;font-size:17px;color:#3730a3;margin-bottom:6px}#atOv .rg .two{display:-webkit-flex;display:flex;gap:8px}' +
    '#atOv .rg .two button{-webkit-flex:1;flex:1;font:inherit;font-weight:800;border:2px solid #a5b4fc;border-radius:12px;padding:9px 6px;background:#eef2ff;color:#312e81;cursor:pointer}' +
    '#atOv .rg small{display:block;color:#64748b;margin-top:6px;font-weight:700}' +
    '#atOv .tb{-webkit-flex:0 0 auto;flex:0 0 auto;background:#fff;border-bottom:1px solid #e2e8f0;padding:5px 6px;white-space:nowrap;overflow-x:auto;-webkit-overflow-scrolling:touch}' +
    '#atOv .tb button{font:inherit;font-size:13px;font-weight:800;border:2px solid #c7d2fe;background:#fff;color:#3730a3;border-radius:999px;padding:4px 10px;margin:2px 3px;cursor:pointer}' +
    '#atOv .tb button.on{background:#3730a3;color:#fff;border-color:#3730a3}#atOv .tb button.off{background:#f1f5f9;color:#94a3b8;border-color:#e2e8f0;text-decoration:line-through}' +
    '#atOv .tb .sep{display:inline-block;width:1px;height:20px;background:#cbd5e1;vertical-align:middle;margin:0 4px}' +
    '#atOv .mw{-webkit-flex:1;flex:1;position:relative;overflow:hidden;background:#cfe6f5;touch-action:none;-ms-touch-action:none}' +
    '#atOv .mw svg.map{position:absolute;top:0;left:0;width:100%;height:100%;display:block;-webkit-user-select:none;user-select:none;cursor:grab}' +
    '#atOv .zb{position:absolute;left:8px;top:8px;display:-webkit-flex;display:flex;-webkit-flex-direction:column;flex-direction:column}' +
    '#atOv .zb button{width:38px;height:38px;margin-bottom:6px;border:0;border-radius:10px;background:rgba(255,255,255,.95);box-shadow:0 1px 4px rgba(0,0,0,.25);font:inherit;font-size:20px;font-weight:900;color:#1e293b;cursor:pointer}' +
    '#atOv .na{position:absolute;right:8px;top:8px;width:34px;height:46px;pointer-events:none}' +
    '#atOv .sb{position:absolute;left:8px;bottom:8px;background:rgba(255,255,255,.85);border-radius:6px;padding:2px 6px 3px;font-size:11px;font-weight:800;color:#1e293b;pointer-events:none;direction:rtl}' +
    '#atOv .sb i{display:block;height:5px;border:2px solid #1e293b;border-top:0;margin-top:2px}' +
    '#atOv .lgb{position:absolute;right:8px;bottom:8px;border:0;border-radius:10px;background:rgba(255,255,255,.95);box-shadow:0 1px 4px rgba(0,0,0,.25);font:inherit;font-size:13px;font-weight:800;padding:7px 10px;color:#3730a3;cursor:pointer}' +
    '#atOv .lg{position:absolute;right:8px;bottom:48px;max-height:60%;overflow:auto;background:#fff;border-radius:12px;box-shadow:0 2px 10px rgba(0,0,0,.25);padding:8px 10px;font-size:12px;font-weight:700;color:#1e293b;min-width:150px}' +
    '#atOv .lg div{margin:3px 0;white-space:nowrap}#atOv .lg svg{vertical-align:middle;margin-left:6px}#atOv .lg small{display:block;color:#64748b;font-size:10.5px;margin-top:6px;white-space:normal;max-width:220px}' +
    '#atOv .bt{-webkit-flex:0 0 auto;flex:0 0 auto;background:#fff}#atOv .sh{background:#fff;border-top:3px solid #c7d2fe;padding:8px 12px 10px;max-height:36vh;overflow:auto;-webkit-overflow-scrolling:touch}' +
    '#atOv .sh h3{margin:0 0 2px;font-size:18px;color:#312e81}#atOv .sh .k{color:#64748b;font-weight:800;font-size:13px}' +
    '#atOv .sh p{margin:5px 0;font-weight:700;color:#1e293b;line-height:1.7}#atOv .sh .ch{display:inline-block;font:inherit;font-size:13px;font-weight:800;border:2px solid #fcd34d;background:#fffbeb;color:#92400e;border-radius:999px;padding:2px 9px;margin:2px;cursor:pointer}' +
    '#atOv .sh .x{float:left;border:0;background:#f1f5f9;border-radius:8px;font:inherit;font-weight:900;padding:2px 9px;cursor:pointer}' +
    '#atOv .qz{-webkit-flex:0 0 auto;flex:0 0 auto;background:#fff;border-top:3px solid #c7d2fe;padding:8px 12px 10px}' +
    '#atOv .qz .qq{font-weight:900;font-size:17px;color:#0f172a}#atOv .qz .qq em{font-style:normal;color:#7c3aed}' +
    '#atOv .qz .fb{min-height:22px;font-weight:800;margin-top:3px}#atOv .qz .fb.ok{color:#15803d}#atOv .qz .fb.no{color:#b91c1c}' +
    '#atOv .qz .op{display:-webkit-flex;display:flex;-webkit-flex-wrap:wrap;flex-wrap:wrap;gap:6px;margin-top:6px}#atOv .qz .op button{-webkit-flex:1 1 45%;flex:1 1 45%;font:inherit;font-weight:800;border:2px solid #c7d2fe;background:#eef2ff;border-radius:12px;padding:8px 6px;cursor:pointer;color:#1e1b4b}' +
    '#atOv .qz .op button.ok{background:#dcfce7;border-color:#22c55e}#atOv .qz .op button.no{background:#fee2e2;border-color:#ef4444}' +
    '#atOv .qz .pr{height:8px;background:#e2e8f0;border-radius:8px;overflow:hidden;margin-top:6px}#atOv .qz .pr i{display:block;height:100%;background:linear-gradient(90deg,#14b8a6,#22c55e)}' +
    '#atOv .qz .row{display:-webkit-flex;display:flex;gap:6px;margin-top:6px}#atOv .qz .row button{-webkit-flex:1;flex:1;font:inherit;font-weight:900;border:0;border-radius:12px;padding:9px;background:#3730a3;color:#fff;cursor:pointer}' +
    '#atOv .qz .row button.l{background:#eef2ff;color:#3730a3}' +
    '#atOv .srch{width:100%;box-sizing:border-box;font:inherit;font-weight:700;border:2px solid #c7d2fe;border-radius:12px;padding:8px 10px;margin:4px 0}' +
    '#atOv .res button{display:block;width:100%;text-align:right;font:inherit;font-weight:800;border:0;border-bottom:1px solid #eef2ff;background:none;padding:7px 4px;cursor:pointer;color:#1e293b}#atOv .res button small{color:#64748b;margin-right:6px}' +
    // عناصر الخريطة
    '#atOv .map path,#atOv .map circle,#atOv .map polygon{vector-effect:non-scaling-stroke}' +
    '#atOv .map .mar{fill:#cfe6f5;stroke:none}#atOv .map .mar.hl{fill:#93c5fd}' +
    '#atOv .map .ct{stroke:#475569;stroke-width:.8;stroke-linejoin:round}#atOv .map .ct.oth{fill:#e5e7eb;stroke:#94a3b8}#atOv .map .ct.dis{stroke-dasharray:3 2}' +
    '#atOv .map.phy .ct{fill:#f3ecdc;stroke:#a8a29e;stroke-width:.6}#atOv .map.phy .ct.oth{fill:#ece7da}' +
    '#atOv .map .ct.hl,#atOv .map .ar.hl{fill:#ef4444!important;fill-opacity:.85!important;stroke:#7f1d1d;stroke-width:1.6}#atOv .map .ct.nb{fill:#fb923c!important}' +
    '#atOv .map .ct.ok,#atOv .map .ar.ok,#atOv .map .mar.ok{fill:#22c55e!important;fill-opacity:.85!important}#atOv .map .ct.no,#atOv .map .ar.no,#atOv .map .mar.no{fill:#f87171!important;fill-opacity:.85!important}' +
    '#atOv .map .ar{stroke:none}#atOv .map .ar.pen,#atOv .map .ar.isl{fill:none;stroke:#7c2d12;stroke-width:1;stroke-dasharray:4 3}' +
    '#atOv .map .rv{fill:none;stroke:#1d4ed8;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}#atOv .map .rv.hl{stroke:#ef4444;stroke-width:4}#atOv .map .rv.ok{stroke:#16a34a;stroke-width:4}#atOv .map .rv.no{stroke:#f87171;stroke-width:4}' +
    '#atOv .map .rh{fill:none;stroke:transparent;stroke-width:14;stroke-linecap:round}' +
    '#atOv .map .lk{fill:#60a5fa;stroke:#1d4ed8;stroke-width:.6}#atOv .map .lk.hl{fill:#ef4444}#atOv .map .lk.ok{fill:#22c55e}' +
    '#atOv .map .gr{fill:none;stroke:#64748b;stroke-opacity:.35;stroke-width:.6}#atOv .map .sl{fill:none;stroke:#dc2626;stroke-width:1;stroke-dasharray:6 4;stroke-opacity:.8}#atOv .map .sl.v{stroke:#7c3aed}' +
    '#atOv .map text{font-family:inherit;font-weight:800;paint-order:stroke;stroke:#fff;stroke-linejoin:round;pointer-events:none;text-anchor:middle}' +
    '#atOv .map .hide{display:none}#atOv .map .mk{stroke:#fff}#atOv .map .sy.hl{fill:#ef4444}#atOv .map .sy.ok{fill:#16a34a}#atOv .map .sy.no{fill:#f87171}#atOv .map .sy.nb{fill:#fb923c}' +
    '#atOv .qz{max-height:42vh;overflow:auto}';
  document.head.appendChild(css);

  var ov = null, CACHE = {};
  function close() { if (ov && ov.parentNode) ov.parentNode.removeChild(ov); ov = null; document.removeEventListener('keydown', onKey); }
  function onKey(e) { if (e.keyCode === 27) close(); }
  function shell(title, back) {
    if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
    ov = el('div'); ov.id = 'atOv';
    var bar = el('div', 'bar');
    bar.appendChild(btn('', '→ رجوع', back || close));
    bar.appendChild(el('b', null, title));
    ov.appendChild(bar);
    document.body.appendChild(ov);
    document.addEventListener('keydown', onKey);
    return ov;
  }
  function get(id, ok, bad) {
    if (CACHE[id]) return ok(CACHE[id]);
    var x = new XMLHttpRequest();
    x.open('GET', BASE + 'maps/' + id + '.json');
    x.onload = function () { var d = null; try { d = JSON.parse(x.responseText); } catch (e) {} if (x.status < 300 && d) { CACHE[id] = d; ok(d); } else bad(); };
    x.onerror = bad; x.send();
  }

  /* ---------- الشاشة الأولى: الخرايط ---------- */
  function home() {
    shell('🌍 أطلس الخرائط');
    var sc = el('div', 'sc'), mb = el('div', 'mb'); sc.appendChild(mb); ov.appendChild(sc);
    mb.appendChild(el('div', 'info', 'خرايط سياسية وطبيعية دقيقة من بيانات جغرافية موثوقة. كبّر بصباعين أو بالزراير، دوس على أي مكان تعرف معلوماته، وجرّب «اختبر نفسك» على الخريطة الصامتة.'));
    var mine = GR[G] || [], rest = [], st = load();
    for (var k in REG) if (mine.indexOf(k) < 0) rest.push(k);
    function row(id) {
      var R = REG[id], c = el('div', 'rg');
      c.appendChild(el('b', null, R.e + ' ' + R.t));
      var two = el('div', 'two');
      two.appendChild(btn('', '🗺️ الخريطة السياسية', function () { openMap(id + '-pol'); }));
      two.appendChild(btn('', '⛰️ الخريطة الطبيعية', function () { openMap(id + '-phy'); }));
      c.appendChild(two);
      var b1 = st[id + '-pol'], b2 = st[id + '-phy'];
      if (b1 || b2) c.appendChild(el('small', null, 'أحسن نتيجة: ' + (b1 ? 'السياسية ' + ar(b1) + '/١٠' : '') + (b1 && b2 ? ' — ' : '') + (b2 ? 'الطبيعية ' + ar(b2) + '/١٠' : '')));
      return c;
    }
    if (mine.length) { mb.appendChild(el('div', 'uh', '📚 خرائط منهج ' + GRN[G])); mine.forEach(function (id) { mb.appendChild(row(id)); }); }
    mb.appendChild(el('div', 'uh', '🧭 خرائط تانية'));
    rest.forEach(function (id) { mb.appendChild(row(id)); });
  }

  /* ---------- شاشة الخريطة ---------- */
  function openMap(id) {
    shell('⏳ بجهّز الخريطة…', home);
    get(id, function (M) { view(M); }, function () {
      var sc = el('div', 'sc'); ov.appendChild(sc);
      sc.appendChild(el('div', 'info', 'الخريطة دي لسه ما نزلتش على موبايلك. افتح النت مرة وارجع هنا، وبعد كده هتشتغل من غير نت.'));
      sc.appendChild(btn('', '🔄 جرّب تاني', function () { openMap(id); }));
    });
  }

  function view(M) {
    shell(M.t, home);
    var phy = M.k === 'phy';
    var byI = {}, i, f;
    for (i = 0; i < M.f.length; i++) { f = M.f[i]; f.ix = i; byI[f.i] = f; }
    // ألوان الدول: جارتين ما ياخدوش نفس اللون
    if (!phy) M.f.forEach(function (f) {
      if (f.c !== 'cty') return;
      var used = {}; (f.x.nb || []).forEach(function (n) { if (byI[n] && byI[n].col != null) used[byI[n].col] = 1; });
      for (var c = 0; c < PAL.length; c++) if (!used[c]) { f.col = c; break; }
      if (f.col == null) f.col = 0;
    });

    var tb = el('div', 'tb'); ov.appendChild(tb);
    var mw = el('div', 'mw'); ov.appendChild(mw);
    var bottom = el('div', 'bt'); ov.appendChild(bottom);
    var svg = sv('svg', { 'class': 'map' + (phy ? ' phy' : ''), viewBox: '0 0 ' + M.W + ' ' + M.H, preserveAspectRatio: 'xMidYMid meet' });
    mw.appendChild(svg);
    var vp = sv('g'); svg.appendChild(vp);
    vp.appendChild(sv('rect', { x: 0, y: 0, width: M.W, height: M.H, fill: '#cfe6f5' }));
    var gMar = sv('g'), gCt = sv('g'), gAr = sv('g'), gGr = sv('g'), gLk = sv('g'), gRv = sv('g'), gPt = sv('g'), gLb = sv('g');
    [gMar, gCt, gAr, gGr, gLk, gRv, gPt, gLb].forEach(function (g) { vp.appendChild(g); });
    gGr.appendChild(sv('path', { 'class': 'gr', d: M.grat }));
    var slLabels = [];
    M.sl.forEach(function (s) { gGr.appendChild(sv('path', { 'class': 'sl' + (s.v ? ' v' : ''), d: s.d })); if (s.l) slLabels.push(s); });

    var nodes = [], labels = [], pts = [];
    function lab(f, txt, x, y, fs, color, pr, cls) {
      var t = sv('text', { x: x, y: y, fill: color });
      t.textContent = txt; gLb.appendChild(t);
      labels.push({ t: t, f: f, x: x, y: y, fs: fs, pr: pr, w: txt.length * 0.55 + 0.6, cls: cls });
      return t;
    }
    // ترتيب الرسم: الأكبر الأول عشان الصغير يبقى فوق ويتداس عليه
    var order = M.f.slice().sort(function (a, b) { return (b.a || 0) - (a.a || 0); });
    order.forEach(function (f) {
      var c = f.c, n = null;
      if (c === 'ocean' || c === 'sea' || c === 'gulf' || c === 'strait') {
        if (f.d) { n = sv('path', { 'class': 'mar', d: f.d }); gMar.appendChild(n); }
      } else if (c === 'cty' || c === 'oth') {
        n = sv('path', { 'class': 'ct ' + c + (f.x.dis ? ' dis' : ''), d: f.d });
        if (!phy && c === 'cty') n.setAttribute('fill', PAL[f.col]);
        gCt.appendChild(n);
      } else if (c === 'river') {
        n = sv('g'); n.appendChild(sv('path', { 'class': 'rh', d: f.d })); n.appendChild(sv('path', { 'class': 'rv', d: f.d })); gRv.appendChild(n);
      } else if (c === 'lake') {
        if (f.d) { n = sv('path', { 'class': 'lk', d: f.d }); gLk.appendChild(n); }
      } else if (f.d) {
        n = sv('path', { 'class': 'ar ' + c, d: f.d, fill: PF[c] || '#ddd', 'fill-opacity': PO[c] || 0.4 }); gAr.appendChild(n);
      }
      if (n) { n.setAttribute('data-i', f.ix); f.node = n; }
    });
    // رموز النقط والعلامات (حجمها ثابت على الشاشة)
    M.f.forEach(function (f) {
      var p = f.p || f.m; if (!p) return;
      var g = sv('g', { 'data-i': f.ix }), c = f.c;
      g.appendChild(sv('circle', { r: 11, fill: 'transparent' }));
      if (c === 'cap') { g.appendChild(sv('circle', { r: 4.2, fill: '#fff', stroke: '#b91c1c', 'stroke-width': 1.6, 'class': 'sy' })); g.appendChild(sv('circle', { r: 1.9, fill: '#b91c1c' })); }
      else if (c === 'peak') g.appendChild(sv('polygon', { points: '0,-6 5.5,4 -5.5,4', fill: '#7c2d12', 'class': 'mk sy' }));
      else if (c === 'pdep') g.appendChild(sv('polygon', { points: '0,6 5.5,-4 -5.5,-4', fill: '#0f766e', 'class': 'mk sy' }));
      else if (c === 'strait') g.appendChild(sv('circle', { r: 4, fill: '#1d4ed8', 'class': 'mk sy' }));
      else g.appendChild(sv('circle', { r: 4, fill: c === 'cty' && !phy ? '#7c3aed' : '#64748b', 'class': 'mk sy' }));
      gPt.appendChild(g);
      pts.push({ g: g, x: p[0], y: p[1], f: f });
      if (f.p) f.node = g; else f.mk = g;
    });
    // الكتابة
    M.f.forEach(function (f) {
      var c = f.c, l = f.l || f.p; if (!l || !f.n) return;
      var name = f.n;
      if (c === 'peak' && f.x.h != null) name += ' ' + ar(f.x.h) + ' م';
      if (c === 'pdep' && f.x.h != null) name += ' ' + ar(f.x.h).replace('-', '−') + ' م';
      var dy = f.p ? -8 : 0;
      var S = {
        ocean: [15, '#1e3a8a', 100], sea: [11.5, '#1d4ed8', 70], gulf: [10.5, '#1d4ed8', 55], strait: [10, '#1e40af', 50],
        cty: [phy ? 10 : 12, phy ? '#57534e' : '#111827', phy ? 30 : 90], oth: [10, '#6b7280', 20], cap: [10, '#7f1d1d', 60],
        range: [11, '#7c2d12', 80], plat: [11, '#9a3412', 78], des: [11, '#854d0e', 76], plain: [10.5, '#166534', 70], basin: [10.5, '#166534', 68],
        valley: [10.5, '#44403c', 66], delta: [10, '#15803d', 60], pen: [10.5, '#7c2d12', 62], isl: [10, '#7c2d12', 58], dep: [10, '#0f766e', 62],
        pdep: [9.5, '#0f766e', 64], peak: [9.5, '#7c2d12', 64], river: [10.5, '#1e40af', 80], lake: [9.5, '#1e40af', 62]
      }[c] || [10, '#333', 10];
      var pr = S[2] + Math.min(25, Math.log(1 + (f.a || f.len || 1)) * 1.6);
      f.lb = lab(f, name, l[0], l[1] + dy, S[0], S[1], pr, c);
    });
    slLabels.forEach(function (s) { lab(null, s.n, s.l[0], s.l[1] - 4, 9.5, s.v ? '#6d28d9' : '#b91c1c', 40, 'sl'); });
    M.deg.forEach(function (d) {
      var x = d[1] === 'l' ? 14 : d[1] === 'r' ? M.W - 14 : d[0], y = d[1] === 't' ? 9 : d[1] === 'b' ? M.H - 4 : d[0] + 3;
      var t = lab(null, d[2], x, y, 9, '#475569', 35, 'deg'); t.edge = d[1];
    });
    labels.sort(function (a, b) { return b.pr - a.pr; });

    /* --- التكبير والتحريك --- */
    var s = 1, tx = 0, ty = 0, k = 1, hideLabels = false, layerOff = {};
    function fitK() { var r = mw.getBoundingClientRect(); k = Math.min(r.width / M.W, r.height / M.H) || 1; }
    function ext() { var r = mw.getBoundingClientRect(); return [(r.width / k - M.W) / 2, (r.height / k - M.H) / 2, r.width / k, r.height / k]; }
    function clamp() { // الخريطة ما تتسحبش بعيد عن الشاشة
      var e = ext();
      if (s * M.W <= e[2]) tx = (M.W - M.W * s) / 2; else tx = Math.max(M.W + e[0] - s * M.W, Math.min(-e[0], tx));
      if (s * M.H <= e[3]) ty = (M.H - M.H * s) / 2; else ty = Math.max(M.H + e[1] - s * M.H, Math.min(-e[1], ty));
    }
    function apply(full) {
      clamp();
      vp.setAttribute('transform', 'translate(' + tx.toFixed(2) + ',' + ty.toFixed(2) + ') scale(' + s.toFixed(4) + ')');
      if (full !== false) relabel();
      scaleBar();
    }
    var lastRel = 0, relT = null;
    function relabel() {
      var u = 1 / (k * s); // وحدة الخريطة لكل بكسل على الشاشة
      pts.forEach(function (p) { p.g.setAttribute('transform', 'translate(' + p.x + ',' + p.y + ') scale(' + (u * 1.05).toFixed(4) + ')'); });
      var e = ext(), placed = [];
      var x0 = (-e[0] - tx) / s, y0 = (-e[1] - ty) / s, x1 = (M.W + e[0] - tx) / s, y1 = (M.H + e[1] - ty) / s;
      labels.forEach(function (L) {
        var t = L.t, f = L.f;
        var hide = hideLabels && L.cls !== 'deg' && L.cls !== 'sl';
        if (f && f.hidden) hide = true;
        if (L.cls === 'deg' || L.cls === 'sl') { if (layerOff.g) hide = true; }
        if (hide) { t.setAttribute('class', 'hide'); return; }
        var fs = L.fs * u, x = L.x, y = L.y;
        if (L.cls === 'deg') { // أرقام الطول والعرض تفضل على طرف الشاشة
          if (t.edge === 'l') x = x0 + 14 * u; else if (t.edge === 'r') x = x1 - 14 * u; else if (t.edge === 't') y = y0 + 10 * u; else if (t.edge === 'b') y = y1 - 4 * u;
          if (x < x0 || x > x1 || y < y0 || y > y1) { t.setAttribute('class', 'hide'); return; }
          t.setAttribute('x', x); t.setAttribute('y', y);
        }
        var w = L.w * L.fs * u, h = fs * 1.15;
        var bx = [x - w / 2, y - h * 0.85, x + w / 2, y + h * 0.3];
        if (bx[2] < x0 || bx[0] > x1 || bx[3] < y0 || bx[1] > y1) { t.setAttribute('class', 'hide'); return; }
        // الدول الصغيرة قوي (ومش دول المنهج) ما تتكتبش غير لما تكبّر
        if (f && (f.c === 'oth') && f.a != null && f.a * s * s * k * k < 900) { t.setAttribute('class', 'hide'); return; }
        if (f && f.c === 'cty' && f.a != null && f.a * s * s * k * k < 120 && !f.m) { t.setAttribute('class', 'hide'); return; }
        for (var j = 0; j < placed.length; j++) { var q = placed[j]; if (bx[0] < q[2] && bx[2] > q[0] && bx[1] < q[3] && bx[3] > q[1]) { t.setAttribute('class', 'hide'); return; } }
        placed.push(bx);
        t.setAttribute('class', '');
        t.setAttribute('font-size', fs.toFixed(3));
        t.setAttribute('stroke-width', (2.6 * u).toFixed(3));
      });
    }
    function scaleBar() {
      var kmpx = M.km / (k * s); // كيلومتر لكل بكسل على الشاشة
      var target = 90 * kmpx, p10 = Math.pow(10, Math.floor(Math.log(target) / Math.LN10)), nice = p10;
      [1, 2, 5, 10].forEach(function (m) { if (m * p10 <= target) nice = m * p10; });
      sb.innerHTML = '';
      sb.appendChild(document.createTextNode(ar(nice) + ' كم'));
      var bar = el('i'); bar.style.width = Math.round(nice / kmpx) + 'px'; sb.appendChild(bar);
    }
    function zoomAt(f2, cx, cy) { // cx,cy بكسل جوه الخريطة
      var ns = Math.max(1, Math.min(10, s * f2)); f2 = ns / s;
      var ux = cx / k, uy = cy / k; // نقطة الشاشة بوحدات الـ viewBox بعد إزاحة meet
      var r = mw.getBoundingClientRect(), offx = (r.width / k - M.W) / 2, offy = (r.height / k - M.H) / 2;
      ux -= offx; uy -= offy;
      tx = ux - (ux - tx) * f2; ty = uy - (uy - ty) * f2; s = ns; apply();
    }
    function zoomTo(node, maxS) {
      var b; try { b = node.getBBox(); } catch (e) { return; }
      if (!b || (!b.width && !b.height)) { b = { x: b.x - 20, y: b.y - 20, width: 40, height: 40 }; }
      var r = mw.getBoundingClientRect(), vw = r.width / k, vh = r.height / k;
      var ns = Math.min(maxS || 5, Math.max(1, Math.min(vw / (b.width * 1.8 + 30), vh / (b.height * 1.8 + 30))));
      if (ns < s && ns > s * 0.7) ns = s;
      s = ns;
      var offx = (vw - M.W) / 2, offy = (vh - M.H) / 2;
      tx = vw / 2 - offx - (b.x + b.width / 2) * s; ty = vh / 2 - offy - (b.y + b.height / 2) * s;
      apply();
    }

    // أزرار التكبير والشمال والمقياس والمفتاح
    var zb = el('div', 'zb'); mw.appendChild(zb);
    zb.appendChild(btn('', '+', function () { var r = mw.getBoundingClientRect(); zoomAt(1.6, r.width / 2, r.height / 2); }));
    zb.appendChild(btn('', '−', function () { var r = mw.getBoundingClientRect(); zoomAt(1 / 1.6, r.width / 2, r.height / 2); }));
    zb.appendChild(btn('', '⟲', function () { s = 1; tx = 0; ty = 0; apply(); }));
    var na = el('div', 'na'); mw.appendChild(na);
    na.innerHTML = '<svg viewBox="0 0 34 46" width="34" height="46"><polygon points="17,4 26,30 17,24 8,30" fill="#1e293b"/><polygon points="17,4 8,30 17,24" fill="#64748b"/><text x="17" y="43" font-size="13" font-weight="900" text-anchor="middle" fill="#1e293b">ش</text></svg>';
    na.title = 'الشمال (فوق) — صحيح عند خط وسط الخريطة';
    var sb = el('div', 'sb'); mw.appendChild(sb);
    var lgOpen = false, lg = null;
    mw.appendChild(btn('lgb', '🔑 مفتاح الخريطة', function () {
      if (lgOpen) { lg.parentNode.removeChild(lg); lgOpen = false; return; }
      lg = legend(); mw.appendChild(lg); lgOpen = true;
    }));
    function legend() {
      var d = el('div', 'lg'), seen = {};
      function rowSym(svgStr, txt) { var r = el('div'); r.innerHTML = svgStr; r.appendChild(document.createTextNode(txt)); d.appendChild(r); }
      function sw(fill, op, stroke, dash) { return '<svg width="22" height="14"><rect x="1" y="1" width="20" height="12" rx="2" fill="' + fill + '" fill-opacity="' + (op == null ? 1 : op) + '" stroke="' + (stroke || '#64748b') + '"' + (dash ? ' stroke-dasharray="3 2"' : '') + '/></svg>'; }
      M.f.forEach(function (f) { seen[f.c] = 1; });
      if (!phy) { rowSym(sw(PAL[0]) , 'دولة (كل دولة بلون غير جارتها)'); rowSym(sw('#e5e7eb'), 'دولة أو إقليم خارج القارة/التابع'); }
      else rowSym(sw('#f3ecdc', 1, '#a8a29e'), 'يابس (وخطوط حدود الدول)');
      if (seen.cty || seen.oth) rowSym('<svg width="22" height="14"><path d="M1 7h20" stroke="#475569" stroke-width="1.4" stroke-dasharray="3 2"/></svg>', 'حدود منطقة متنازع عليها');
      if (seen.cap) rowSym('<svg width="22" height="14"><circle cx="11" cy="7" r="4.2" fill="#fff" stroke="#b91c1c" stroke-width="1.6"/><circle cx="11" cy="7" r="1.9" fill="#b91c1c"/></svg>', 'عاصمة');
      rowSym(sw('#cfe6f5', 1, '#93c5fd'), 'محيط / بحر / خليج');
      if (seen.strait) rowSym('<svg width="22" height="14"><circle cx="11" cy="7" r="4" fill="#1d4ed8"/></svg>', 'مضيق');
      ['range', 'plat', 'des', 'plain', 'basin', 'valley', 'delta', 'dep'].forEach(function (c) { if (seen[c]) rowSym(sw(PF[c], PO[c], 'none'), { range: 'جبال', plat: 'هضبة', des: 'صحراء', plain: 'سهل', basin: 'حوض', valley: 'أخدود', delta: 'دلتا', dep: 'منخفض' }[c]); });
      if (seen.pen || seen.isl) rowSym(sw('none', 1, '#7c2d12', 1), 'شبه جزيرة / جزيرة (حدودها)');
      if (seen.river) rowSym('<svg width="22" height="14"><path d="M1 9c5-6 9 2 20-4" stroke="#1d4ed8" stroke-width="2" fill="none"/></svg>', 'نهر');
      if (seen.lake) rowSym(sw('#60a5fa', 1, '#1d4ed8'), 'بحيرة');
      if (seen.peak) rowSym('<svg width="22" height="14"><polygon points="11,1 17,12 5,12" fill="#7c2d12"/></svg>', 'قمة جبلية (الارتفاع بالمتر)');
      if (seen.pdep) rowSym('<svg width="22" height="14"><polygon points="11,13 17,2 5,2" fill="#0f766e"/></svg>', 'منخفض تحت مستوى سطح البحر');
      rowSym('<svg width="22" height="14"><path d="M1 7h20" stroke="#dc2626" stroke-width="1.4" stroke-dasharray="5 3"/></svg>', 'الاستواء والمدارين والدائرتين القطبيتين');
      rowSym('<svg width="22" height="14"><path d="M1 7h20" stroke="#64748b" stroke-opacity=".5" stroke-width="1"/></svg>', 'خطوط الطول والعرض كل ١٠°');
      d.appendChild(el('small', null, 'المصدر: ' + M.src + '. مساحات الجبال والصحاري والهضاب مرسومة بحدودها التقريبية زي ما في المصدر. المقياس صحيح عند وسط الخريطة (مسقط متساوي المساحات).'));
      return d;
    }

    // اللمس والماوس
    var ptrs = {}, start = null, moved = false, pinch = null;
    function pos(e) { var r = mw.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    function down(id, p) { ptrs[id] = p; var ids = Object.keys(ptrs); if (ids.length === 1) { start = { p: p, tx: tx, ty: ty }; moved = false; } else if (ids.length === 2) { var a = ptrs[ids[0]], b = ptrs[ids[1]]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, s: s, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], tx: tx, ty: ty }; moved = true; } }
    function move(id, p) {
      if (!ptrs[id]) return; ptrs[id] = p; var ids = Object.keys(ptrs);
      if (ids.length >= 2 && pinch) {
        var a = ptrs[ids[0]], b = ptrs[ids[1]], d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1;
        var ns = Math.max(1, Math.min(10, pinch.s * d / pinch.d)), c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        var r = mw.getBoundingClientRect(), offx = (r.width / k - M.W) / 2, offy = (r.height / k - M.H) / 2;
        var ux = pinch.c[0] / k - offx, uy = pinch.c[1] / k - offy;
        var f2 = ns / pinch.s;
        tx = ux - (ux - pinch.tx) * f2 + (c[0] - pinch.c[0]) / k; ty = uy - (uy - pinch.ty) * f2 + (c[1] - pinch.c[1]) / k; s = ns;
        apply(false); later();
      } else if (start) {
        var dx = p[0] - start.p[0], dy = p[1] - start.p[1];
        if (!moved && Math.abs(dx) + Math.abs(dy) > 7) moved = true;
        if (moved) { tx = start.tx + dx / k; ty = start.ty + dy / k; apply(false); later(); }
      }
    }
    function up(id, e) {
      var wasTap = ptrs[id] && !moved && Object.keys(ptrs).length === 1;
      delete ptrs[id];
      if (Object.keys(ptrs).length < 2) pinch = null;
      if (!Object.keys(ptrs).length) start = null;
      if (wasTap) tap(e);
    }
    function later() { clearTimeout(relT); relT = setTimeout(function () { relabel(); }, 120); }
    if (window.PointerEvent) {
      mw.addEventListener('pointerdown', function (e) { if (e.target.closest && e.target.closest('button,.lg')) return; try { mw.setPointerCapture(e.pointerId); } catch (x) {} down(e.pointerId, pos(e)); });
      mw.addEventListener('pointermove', function (e) { move(e.pointerId, pos(e)); });
      mw.addEventListener('pointerup', function (e) { up(e.pointerId, e); });
      mw.addEventListener('pointercancel', function (e) { delete ptrs[e.pointerId]; pinch = null; start = null; });
    } else {
      mw.addEventListener('touchstart', function (e) { if (e.target.closest && e.target.closest('button,.lg')) return; for (var j = 0; j < e.changedTouches.length; j++) { var t = e.changedTouches[j]; down(t.identifier, pos(t)); } e.preventDefault(); }, { passive: false });
      mw.addEventListener('touchmove', function (e) { for (var j = 0; j < e.changedTouches.length; j++) { var t = e.changedTouches[j]; move(t.identifier, pos(t)); } e.preventDefault(); }, { passive: false });
      mw.addEventListener('touchend', function (e) { for (var j = 0; j < e.changedTouches.length; j++) { var t = e.changedTouches[j]; up(t.identifier, { clientX: t.clientX, clientY: t.clientY, target: document.elementFromPoint(t.clientX, t.clientY) }); } });
      mw.addEventListener('mousedown', function (e) { if (e.target.closest && e.target.closest('button,.lg')) return; down('m', pos(e)); });
      window.addEventListener('mousemove', function (e) { move('m', pos(e)); });
      window.addEventListener('mouseup', function (e) { if (ptrs.m) up('m', e); });
    }
    mw.addEventListener('wheel', function (e) { e.preventDefault(); var p = pos(e); zoomAt(e.deltaY < 0 ? 1.25 : 0.8, p[0], p[1]); }, { passive: false });

    function featsAt(e) { // كل المعالم اللي تحت الصباع (عشان الحاجة الكبيرة اللي تحت الصغيرة تتحسب برضه)
      var list = [], els = document.elementsFromPoint ? document.elementsFromPoint(e.clientX, e.clientY) : [e.target];
      for (var j = 0; j < els.length; j++) {
        var n = els[j];
        while (n && n !== svg && !(n.getAttribute && n.getAttribute('data-i') != null)) n = n.parentNode;
        if (n && n !== svg) { var f = M.f[+n.getAttribute('data-i')]; if (f && list.indexOf(f) < 0 && !hiddenF(f)) list.push(f); }
      }
      return list;
    }
    function hiddenF(f) { var g = layerOf(f.c); return g && layerOff[g]; }
    function layerOf(c) { var L = LAYERS[M.k]; for (var j = 0; j < L.length; j++) if (L[j][2].indexOf(c) >= 0) return L[j][0]; return null; }
    function tap(e) {
      var list = featsAt(e);
      if (Q) return Q.tap(list);
      // الأولوية: النقطة، بعدين النهر، بعدين المعلم الطبيعي، بعدين الدولة، بعدين البحر
      var rank = { cap: 1, peak: 1, pdep: 1, strait: 1, river: 2, lake: 2, cty: 5, oth: 6, ocean: 9, sea: 7, gulf: 7 };
      list.sort(function (a, b) { return (rank[a.c] || 3) - (rank[b.c] || 3) || (a.a || 0) - (b.a || 0); });
      if (list.length) select(list[0]); else unselect();
    }

    /* --- التحديد ومعلومات المكان --- */
    var selF = null, nbF = [];
    function cl(n, cls, on) { var c = (' ' + (n.getAttribute('class') || '') + ' ').replace(' ' + cls + ' ', ' '); n.setAttribute('class', (on ? c + cls : c).replace(/^\s+|\s+$/g, '')); }
    function mark(f, cls, on) {
      [f.node, f.mk].forEach(function (n) {
        if (!n) return;
        if (n.tagName === 'g') n = f.c === 'river' && n === f.node ? n.lastChild : n.querySelector('.sy');
        if (n) cl(n, cls, on);
      });
    }
    function unselect() {
      if (selF) mark(selF, 'hl', false); nbF.forEach(function (f) { mark(f, 'nb', false); }); selF = null; nbF = [];
      if (!Q) bottom.innerHTML = '';
    }
    function nameOf(code) { var f = byI[code]; return f ? f.n : null; }
    function select(f) {
      unselect(); selF = f; mark(f, 'hl', true);
      var x = f.x || {}, sh = el('div', 'sh');
      sh.appendChild(btn('x', '✕', unselect));
      sh.appendChild(el('h3', null, f.n));
      var kind = CL[f.c] || '';
      if (f.c === 'cty' || f.c === 'oth') kind = x.dis ? 'منطقة متنازع عليها' : x.dep ? 'إقليم تابع لـ ' + x.dep : 'دولة';
      sh.appendChild(el('div', 'k', kind));
      if (x.cap) sh.appendChild(el('p', null, '⭐ العاصمة: ' + x.cap));
      if (x.of) sh.appendChild(el('p', null, 'عاصمة ' + (nameOf(x.of) || '')));
      if (x.h != null) sh.appendChild(el('p', null, x.h < 0 ? '⬇️ ' + ar(-x.h) + ' متر تحت مستوى سطح البحر' : '⛰️ الارتفاع: ' + ar(x.h) + ' متر فوق مستوى سطح البحر'));
      if (x.cs && x.cs.length) {
        var nm = x.cs.map(nameOf).filter(Boolean);
        if (nm.length) sh.appendChild(el('p', null, (f.c === 'river' ? '🌊 بيجري في: ' : '📍 بتطل عليها: ') + nm.join('، ')));
      }
      if (x.nb && x.nb.length) {
        var p = el('p', null, '🤝 الدول المجاورة (بحدود برية): ');
        x.nb.forEach(function (c) { var g = byI[c]; if (!g) return; nbF.push(g); mark(g, 'nb', true); p.appendChild(btn('ch', g.n, function () { select(g); })); });
        sh.appendChild(p);
      } else if (f.c === 'cty') sh.appendChild(el('p', null, '🏝️ مالهاش حدود برية مع دول تانية'));
      bottom.innerHTML = ''; bottom.appendChild(sh);
    }

    /* --- شريط الأدوات: استكشاف / اختبر نفسك / بحث / طبقات --- */
    var mode = 'ex', Q = null;
    function toolbar() {
      tb.innerHTML = '';
      tb.appendChild(btn(mode === 'ex' ? 'on' : '', '🔎 استكشاف', function () { stopQuiz(); mode = 'ex'; toolbar(); }));
      tb.appendChild(btn(mode === 'qf' ? 'on' : '', '🎯 فين المكان؟', function () { startQuiz('qf'); }));
      tb.appendChild(btn(mode === 'qn' ? 'on' : '', '❓ إيه اسم المكان ده؟', function () { startQuiz('qn'); }));
      if (mode === 'ex') {
        tb.appendChild(btn('', '🔍 بحث', search));
        tb.appendChild(el('span', 'sep'));
        LAYERS[M.k].forEach(function (L) {
          tb.appendChild(btn(layerOff[L[0]] ? 'off' : '', L[1], function () { layerOff[L[0]] = !layerOff[L[0]]; layers(); toolbar(); }));
        });
      }
    }
    function layers() {
      M.f.forEach(function (f) {
        var g = layerOf(f.c), off = g && layerOff[g];
        f.hidden = !!off;
        [f.node, f.mk].forEach(function (n) {
          if (!n) return;
          if (f.c === 'cty' || f.c === 'oth') { n.style.display = ''; n.style.strokeOpacity = off ? 0 : ''; if (!phy) n.style.fillOpacity = off ? 0.25 : ''; return; }
          n.style.display = off ? 'none' : '';
        });
      });
      gGr.style.display = layerOff.g ? 'none' : '';
      relabel();
    }
    function search() {
      unselect();
      var sh = el('div', 'sh'), inp = el('input', 'srch'), res = el('div', 'res');
      inp.placeholder = 'اكتب اسم دولة أو عاصمة أو نهر أو جبل…'; inp.type = 'search';
      sh.appendChild(btn('x', '✕', function () { bottom.innerHTML = ''; }));
      sh.appendChild(inp); sh.appendChild(res);
      function norm(t) { return String(t).replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[\u064B-\u0652]/g, ''); }
      inp.oninput = function () {
        res.innerHTML = ''; var q = norm(inp.value.trim()); if (!q) return;
        M.f.filter(function (f) { return f.n && norm(f.n).indexOf(q) >= 0; }).slice(0, 12).forEach(function (f) {
          var b = btn('', f.n, function () { select(f); zoomTo(f.node || f.mk, 4); });
          b.appendChild(el('small', null, CL[f.c] || '')); res.appendChild(b);
        });
      };
      bottom.innerHTML = ''; bottom.appendChild(sh); setTimeout(function () { try { inp.focus(); } catch (e) {} }, 50);
    }

    /* --- الاختبار على الخريطة الصامتة --- */
    function pool() {
      return M.f.filter(function (f) { return f.q && (f.node || f.mk) && !(phy && (f.c === 'cty' || f.c === 'oth')); });
    }
    function stopQuiz() {
      if (!Q) return; Q.clear(); Q = null; hideLabels = false; bottom.innerHTML = ''; relabel();
    }
    function startQuiz(m) {
      stopQuiz(); unselect(); mode = m; toolbar();
      var P = pool(); if (P.length < 4) { bottom.appendChild(el('div', 'qz', 'مفيش أماكن كفاية للاختبار في الخريطة دي.')); return; }
      // نوزّع الأسئلة على الأنواع (دول / عواصم / بحار / جبال …)
      var groups = {}; P.forEach(function (f) { var g = grp(f.c); (groups[g] = groups[g] || []).push(f); });
      var keys = Object.keys(groups), qs = [], guard = 0;
      while (qs.length < 10 && guard++ < 200) { var g = keys[qs.length % keys.length], c = pick(groups[g]); if (qs.indexOf(c) < 0) qs.push(c); }
      hideLabels = true; relabel();
      var n = 0, score = 0, tries = 0, marked = [], box = el('div', 'qz');
      bottom.innerHTML = ''; bottom.appendChild(box);
      function grp(c) { return c === 'cty' ? 'cty' : c === 'cap' ? 'cap' : (c === 'ocean' || c === 'sea' || c === 'gulf' || c === 'strait') ? 'w' : (c === 'river' || c === 'lake') ? 'r' : (c === 'peak' || c === 'pdep') ? 'p' : 'l'; }
      function clearMarks() { marked.forEach(function (a) { mark(a[0], a[1], false); }); marked = []; }
      function mk(f, cls) { mark(f, cls, true); marked.push([f, cls]); }
      function ask() {
        clearMarks(); tries = 0; box.innerHTML = '';
        if (n >= qs.length) return finish();
        var f = qs[n], kind = CL[f.c] || '';
        if (f.c === 'cty') kind = 'دولة';
        var pr = el('div', 'pr'), bar = el('i'); bar.style.width = (n * 10) + '%'; pr.appendChild(bar);
        var qq = el('div', 'qq'); box.appendChild(qq);
        var fb = el('div', 'fb'); box.appendChild(fb);
        if (m === 'qf') {
          qq.appendChild(document.createTextNode(ar(n + 1) + ') دوس على مكان ' + kind + ': '));
          qq.appendChild(el('em', null, f.n));
          Q.tap = function (list) {
            if (list.indexOf(f) >= 0) {
              mk(f, 'ok'); if (!tries) score++; fb.className = 'fb ok'; fb.textContent = pick(OK) + ' ده فعلًا ' + f.n;
              Q.tap = function () {}; setTimeout(function () { n++; ask(); }, 1300);
            } else {
              tries++;
              var wrong = list.filter(function (a) { return grp(a.c) === grp(f.c); })[0] || list[0];
              if (wrong) { mk(wrong, 'no'); setTimeout(function () { mark(wrong, 'no', false); }, 900); }
              fb.className = 'fb no';
              if (tries >= 2) {
                fb.textContent = (wrong ? 'ده ' + wrong.n + '. ' : '') + 'المكان الصح باللون الأخضر 👇';
                mk(f, 'ok'); zoomTo(f.node || f.mk, 3); Q.tap = function () {};
                box.appendChild(row([['التالي ←', function () { n++; ask(); }]]));
              } else fb.textContent = (wrong ? 'ده ' + wrong.n + ' — ' : '') + pick(NO);
            }
          };
        } else {
          qq.appendChild(document.createTextNode(ar(n + 1) + ') ' + (f.c === 'cty' ? 'إيه اسم الدولة' : f.c === 'cap' ? 'إيه اسم العاصمة' : 'إيه اسم المكان') + ' اللي باللون الأحمر؟'));
          mk(f, 'hl'); zoomTo(f.node || f.mk, (f.c === 'cty' || f.c === 'oth') ? 3 : 2.5);
          var same = P.filter(function (a) { return a !== f && grp(a.c) === grp(f.c) && a.n !== f.n; });
          if (same.length < 3) same = P.filter(function (a) { return a !== f && a.n !== f.n; });
          var opts = shuf([f].concat(shuf(same).slice(0, 3))), op = el('div', 'op');
          opts.forEach(function (o) {
            var b = btn('', o.n, function () {
              if (b.disabled) return;
              if (o === f) {
                b.className = 'ok'; if (!tries) score++; fb.className = 'fb ok'; fb.textContent = pick(OK);
                [].forEach.call(op.children, function (x) { x.disabled = true; });
                setTimeout(function () { n++; ask(); }, 1200);
              } else { tries++; b.className = 'no'; b.disabled = true; fb.className = 'fb no'; fb.textContent = pick(NO); }
            });
            op.appendChild(b);
          });
          box.appendChild(op);
          Q.tap = function () {};
        }
        box.appendChild(pr);
      }
      function row(list) { var r = el('div', 'row'); list.forEach(function (a) { r.appendChild(btn(a[2] || '', a[0], a[1])); }); return r; }
      function finish() {
        clearMarks(); hideLabels = false; relabel(); s = 1; tx = 0; ty = 0; apply();
        var st = load(); if (!st[M.id] || score > st[M.id]) { st[M.id] = score; save(st); }
        box.innerHTML = '';
        box.appendChild(el('div', 'qq', (score >= 8 ? '🏆 ' : score >= 5 ? '👏 ' : '💪 ') + 'نتيجتك: ' + ar(score) + ' من ١٠'));
        box.appendChild(el('div', 'fb ' + (score >= 5 ? 'ok' : 'no'), score >= 8 ? 'ممتاز! إنت حافظ الخريطة كويس.' : score >= 5 ? 'كويس! راجع الأماكن اللي غلطت فيها وجرّب تاني.' : 'ولا يهمك، استكشف الخريطة شوية وارجع جرّب تاني.'));
        box.appendChild(row([['🔁 اختبار جديد', function () { startQuiz(m); }], ['🔎 رجوع للاستكشاف', function () { stopQuiz(); mode = 'ex'; toolbar(); }, 'l']]));
      }
      Q = { tap: function () {}, clear: function () { clearMarks(); } };
      ask();
    }

    toolbar();
    fitK(); s = 1; apply(); layers();
    var ro = function () { if (!ov || !mw.parentNode) { window.removeEventListener('resize', ro); return; } fitK(); apply(); };
    window.addEventListener('resize', ro);
    if (window.ResizeObserver) new ResizeObserver(function () { if (mw.parentNode) { fitK(); apply(); } }).observe(mw);
    // أول ما الخريطة تتفتح: لوحة صغيرة بتشرح
    bottom.appendChild((function () { var d = el('div', 'sh'); d.appendChild(btn('x', '✕', function () { bottom.innerHTML = ''; fitK(); apply(); }));
      d.appendChild(el('p', null, '👆 دوس على أي مكان تعرف اسمه ومعلوماته. كبّر بصباعين أو بزرار +، واسحب الخريطة بصباع واحد.'));
      d.appendChild(el('p', null, '🎯 جرّب «فين المكان؟» و«إيه اسم المكان ده؟» تختبر نفسك على الخريطة الصامتة.')); return d; })());
    setTimeout(function () { fitK(); apply(); }, 30);
  }

  function open() { home(); }
  window.ATLAS = { open: open };
})();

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
    { k: 'map', n: 4, s: 1, p: 'أ', h: 'عيّن على الخريطة المرفقة ما يأتي:' },
    { k: 'dll', n: 2, s: 1, p: 'ب', h: 'دلّل على ما يأتي:' },
    { k: 'mc', n: 5, s: 2, p: 'أ', h: 'اختر الإجابة الصحيحة مما بين القوسين:' },
    { k: 'rel', n: 2, s: 2, p: 'ب', h: 'أجب عما يأتي:' },
    { k: 'tf', n: 4, s: 3, p: 'أ', h: 'ضع علامة (✓) أمام العبارة الصحيحة وعلامة (✗) أمام العبارة الخطأ مع تصويب الخطأ:' },
    { k: 'mix', n: 3, s: 3, p: 'ب', h: 'أجب عما يأتي:' }
  ];
  var SECM = { 1: 6, 2: 7, 3: 7 };
  var LEVELS = [['low', 'ضعيف'], ['mid', 'متوسط'], ['high', 'فوق المتوسط'], ['grad', 'متدرج']];
  var GEO = /(^|\s)(ال)?(بحر|نهر|محيط|مضيق|قناة|جبل|جبال|صحراء|هضبة|خليج|بحيرة|جزيرة|جزر|مدار|وادي|واحة|سهل|سهول|منخفض|حوض|ميناء|منابع|مصب|دلتا|سد|مدينة|عاصمة)(\s|$)/;

  var C = null, D = null, ST = null, POOL = null, view = 'a', g = '';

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
  function places() {
    var out = [], seen = {};
    function add(p, o) {
      p = String(p || '').replace(/\s*\([^()]*\)\s*/g, ' ').replace(/[.。،,]+$/, '').replace(/^(في|من|إلى|الى|مثل)\s+/, '').trim();
      if (!p || p.split(/\s+/).length > 4 || /تتميز|يتميز|نتيجة|بسبب/.test(p) || !GEO.test(p) || /[0-9٠-٩:؛]/.test(p)) return;
      var key = norm(p).replace(/\s+/g, '');
      if (seen[key]) return; seen[key] = 1;
      out.push({ k: 'map', id: 'p' + hash(key), q: p, ans: p, ev: o.ev, d: 1, isMap: /خريط/.test(o.q) ? 0 : 1 });
    }
    ST.ls.forEach(function (li) {
      D.L[li].qs.forEach(function (o) {
        if (o.k === 'm') add(o.c, o);
        else if (o.k === 'e' && (o.code === 'n' || o.code === 'l')) o.a.join(' – ').split(/\s+[–-]\s+|،\s*|\sو(?=ال)/).forEach(function (p) { add(p, o); });
      });
    });
    out.sort(function (a, b) { return a.isMap - b.isMap; });
    return out;
  }
  function buildPool() {
    POOL = {};
    SLOTS.forEach(function (s) {
      if (s.k === 'map') { POOL.map = places().filter(function (o) { return ST.other || o.ev; }); return; }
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
    if (s.k === 'map') return { k: 'map', id: o.id, q: o.q, ans: o.ans, ev: o.ev };
    var it = { k: s.k, id: o.id, ev: o.ev, d: o.d, t: o.k };
    if (o.k === 'm') { it.q = o.q; it.c = o.c; it.o = shuffle(o.o); }
    else if (o.k === 't') { it.q = o.q; it.v = o.v; it.x = o.x; }
    else { it.q = s.k === 'dll' ? o.q.replace(/^\s*دلّ?ل\s*(\S*يًّ?ا|\S*يا)?\s*[:：]?\s*(على\s*)?((أن|ان)\s*)?[:：]?\s*/, '') : o.q; it.a = o.a; }
    return it;
  }
  function pickOne(s, used, i, n) {
    var list = POOL[s.k] || [];
    if (s.k === 'map') {
      var free = list.filter(function (o) { return !used[o.id]; });
      return free.length ? itemOf(s, free[Math.floor(Math.random() * Math.min(free.length, 8))]) : null;
    }
    var tg = target(i, n), best = null, bs = 1e9;
    list.forEach(function (c) {
      if (used[c.o.id]) return;
      var sc = c.r * 3 + Math.abs(c.o.d - tg) + Math.random() * 1.2 + (c.o.len > 120 ? 1.5 : 0) + (c.o.len > 170 ? 2 : 0);
      if (sc < bs) { bs = sc; best = c.o; }
    });
    return best ? itemOf(s, best) : null;
  }
  function makeModel(used) {
    var md = {};
    SLOTS.forEach(function (s) {
      var arr = [];
      for (var i = 0; i < s.n; i++) {
        var it = ST.mode === 'me' ? null : pickOne(s, used, i, s.n);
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
      ST.b[s.k] = ST.b[s.k].map(function (it, i) { if (it || ST.mode === 'me') return it; var n2 = pickOne(s, own, i, s.n); if (n2) own[n2.id] = 1; return n2; });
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
    if (it.k === 'map') return it.ans;
    if (it.k === 'mc') return it.c;
    if (it.k === 'tf') return it.v ? '✓' : '✗ ' + (it.x ? '(' + it.x + ')' : '');
    return (it.a || []).join(' – ');
  }
  function preview() {
    var md = ST[view], short = 0, warn = 0;
    var html = '<button id="mkb">➡ رجوع للاختيارات</button>' +
      '<div class="card"><h3>' + esc(examTitle()) + '</h3><div class="row"><button data-v="a"' + (view === 'a' ? ' class="on"' : '') + '>📄 نموذج (أ)</button><button data-v="b"' + (view === 'b' ? ' class="on"' : '') + '>📄 نموذج (ب)</button></div>' +
      '<div class="small">تقدر تعدّل كلام أي سؤال بالضغط عليه. «🔄 بدّل» بيجيب سؤال تاني من نفس النوع، و«📋 اختار» تختار بنفسك.</div></div>';
    var lastS = 0;
    SLOTS.forEach(function (s) {
      if (s.s !== lastS) { if (lastS) html += '</div>'; lastS = s.s; html += '<div class="card"><h3>السؤال ' + ['', 'الأول', 'التاني', 'التالت'][s.s] + ' (' + ar(SECM[s.s]) + ' درجات)</h3>'; }
      html += '<div style="font-weight:800;margin-top:6px">' + s.p + ') ' + esc(s.h) + '</div>';
      if (s.k === 'map') html += '<div class="row"><label class="pill b" style="cursor:pointer">🗺️ ' + (ST.img ? 'غيّر صورة الخريطة' : 'حط صورة الخريطة') + '<input type="file" id="mimg" accept="image/*" style="display:none"></label>' + (ST.img ? '<button id="mimgx">✖ شيل الصورة</button>' : '') + '</div>' + (ST.img ? '<img src="' + ST.img + '" style="max-width:100%;max-height:160px;display:block;margin:4px auto">' : '');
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
    html += '<button id="pa" class="big">🖨️ اطبع / PDF: نموذج (' + (view === 'a' ? 'أ' : 'ب') + ')</button>' +
      '<button id="pk" class="big" style="background:#334155">🖨️ اطبع الإجابات (النموذجين)</button>' +
      '<button id="dl" class="big" style="background:#1faa59">⬇ نزّل النموذجين والإجابات في ملف</button>' +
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
        var it = pickOne(s, allUsed(), +p[1], s.n);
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
    $('pa').onclick = function () { printHtml(paper(ST[view], view, false)); };
    $('pk').onclick = function () { printHtml(paper(ST.a, 'a', true) + '<div style="page-break-before:always"></div>' + paper(ST.b, 'b', true)); };
    $('dl').onclick = download;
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
      return '<label class="w" style="display:block;cursor:pointer"><input type="radio" name="ch" value="' + n + '" style="flex:none;min-width:0;width:20px;height:20px;vertical-align:middle"> ' + (o.ev ? '⭐ ' : '⚠️ ') + esc(o.q) + '</label>';
    }).join('');
    C.m.innerHTML = '<button id="mkb">➡ رجوع</button><div class="card"><h3>📋 اختار سؤال: ' + esc(s.h) + '</h3><div class="small">⭐ من كتاب التقييمات • ⚠️ من كتاب تاني</div>' +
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
    '.pp{font-family:"Segoe UI",Tahoma,Arial,sans-serif;direction:rtl;color:#000;font-size:11.5pt;line-height:1.42;background:#fff}.pp *{color:#000}' +
    '.pp table.hd{width:100%;border-collapse:collapse;border:2px solid #000;margin-bottom:6px}.pp table.hd td{border:1px solid #000;padding:4px 8px;vertical-align:middle;text-align:center}' +
    '.pp .tt{font-size:14.5pt;font-weight:800}.pp .gr{font-size:15pt;font-weight:800;white-space:nowrap}' +
    '.pp .q{font-weight:800;margin:7px 0 2px;font-size:13pt;border-bottom:1px solid #000}.pp .q span{float:left;font-weight:700}' +
    '.pp .p{font-weight:800;margin:3px 0 1px}.pp ol{margin:0;padding-right:22px}.pp li{margin:1px 0}' +
    '.pp .mp{border:1px dashed #000;height:4.3cm;text-align:center;color:#777;margin:3px 0}.pp .mp img{max-width:100%;max-height:4.2cm}' +
    '.pp .mapl li{display:inline-block;width:46%;vertical-align:top;margin-left:3%}.pp .ft{text-align:center;font-weight:800;margin-top:8px;font-size:13pt}' +
    '.pp .an{color:#0d5d2a!important;font-weight:700}.pp .ln{color:#555!important}';
  // لو الورقة أطول من صفحة A4 بتتصغّر لوحدها عشان تيجي في صفحة واحدة
  function fit() { var ps = document.querySelectorAll('.pp'), mx = 1040; for (var i = 0; i < ps.length; i++) { ps[i].style.zoom = 1; var h = ps[i].scrollHeight; if (h > mx) ps[i].style.zoom = (mx / h).toFixed(3); } }
  var FIT = fit.toString();
  function paper(md, which, withAns) {
    var gname = C.gname || '';
    var h = '<div class="pp">' +
      '<table class="hd"><tr><td style="width:24%"><b>مستر شريف حشيش</b><br>' + esc(gname) + '</td><td><div class="tt">' + esc(examTitle()) + '</div>نموذج (' + (which === 'a' ? 'أ' : 'ب') + ')' + (withAns ? ' • <b>نموذج الإجابة</b>' : '') + '</td>' +
      '<td style="width:20%" class="gr">' + (withAns ? '٢٠ درجة' : 'الدرجة:<br>....... / ٢٠') + '</td></tr>' +
      (withAns ? '' : '<tr><td colspan="3" style="text-align:right">اسم الطالب: ......................................................................</td></tr>') + '</table>';
    var lastS = 0;
    SLOTS.forEach(function (s) {
      if (s.s !== lastS) { lastS = s.s; h += '<div class="q">السؤال ' + ['', 'الأول', 'الثاني', 'الثالث'][s.s] + ':<span>(' + ar(SECM[s.s]) + ' درجات)</span></div>'; }
      h += '<div class="p">' + s.p + ') ' + esc(s.h) + '</div>';
      if (s.k === 'map' && !withAns) h += '<div class="mp">' + (ST.img ? '<img src="' + ST.img + '">' : '<br>الخريطة') + '</div>';
      h += '<ol' + (s.k === 'map' ? ' class="mapl"' : '') + '>';
      md[s.k].forEach(function (it) {
        if (!it) { h += '<li>..........................................</li>'; return; }
        var line = esc(it.q);
        if (it.k === 'mc') line += ' (' + it.o.map(esc).join(' – ') + ')';
        if (it.k === 'tf') line += ' (&nbsp;&nbsp;&nbsp;&nbsp;)';
        if (withAns) line += '<br><span class="an">◄ ' + esc(ansLine(it)) + '</span>';
        else if (it.k === 'dll' || it.k === 'rel' || it.k === 'mix') line += '<br><span class="ln">...............................................................................................</span>';
        h += '<li>' + line + '</li>';
      });
      h += '</ol>';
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
  function download() {
    var doc = '<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>' + esc(examTitle()) + '</title><style>body{margin:0;background:#fff}' + PCSS + '.pg{page-break-after:always}</style></head><body>' +
      '<div class="pg">' + paper(ST.a, 'a', false) + '</div><div class="pg">' + paper(ST.b, 'b', false) + '</div><div class="pg">' + paper(ST.a, 'a', true) + '</div><div>' + paper(ST.b, 'b', true) + '</div><scr' + 'ipt>' + FIT + ';document.body.style.width="718px";fit();document.body.style.width="";</scr' + 'ipt></body></html>';
    var name = 'امتحان دراسات - ' + lessonNames().slice(0, 60) + '.html';
    try {
      var blob = new Blob([doc], { type: 'text/html;charset=utf-8' });
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.parentNode.removeChild(a); }, 3000);
    } catch (e) { alert('ما نزلش. جرّب «اطبع / PDF».'); }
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

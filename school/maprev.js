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
    '#mrOv .emp{text-align:center;color:#64748b;font-weight:800;padding:30px 16px}';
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
    b.appendChild(el('div', 'info', ar(tot) + ' خريطة مرسومة، وكل خريطة عليها ٥ أرقام. اختار الدرس وحدد اسم كل رقم على الخريطة. لو غلطت جرّب تاني لحد ما تعرفه 💪'));
    var best = load(), lastU = -1;
    SETS.forEach(function (S, i) {
      if (S.u !== lastU && S.u) { lastU = S.u; b.appendChild(el('div', 'uh', 'الوحدة ' + (UN[S.u] || ar(S.u)))); }
      var c = btn('ls' + (S.code === 'all' ? ' all' : ''), null, function () { lesson(i); });
      c.appendChild(el('b', null, '🗺️ ' + name(S)));
      c.appendChild(el('span', null, S.t));
      var sm = el('small', null, ar(S.maps.length) + ' ' + (S.maps.length > 2 ? 'خرايط' : 'خريطة') + ' • ' + ar(S.maps.length * 5) + ' سؤال');
      var bs = best[S.code];
      if (bs) { sm.appendChild(document.createTextNode(' • ')); sm.appendChild(el('em', null, '⭐ آخر نتيجة ' + ar(bs[0]) + ' من ' + ar(bs[1]))); }
      c.appendChild(sm);
      b.appendChild(c);
    });
    b.appendChild(btn('big l', '🔄 هات خرايط جديدة', function () { build(); home(); }));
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
    function tx(x, y, t, f, c) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + f + '" font-weight="900" font-family="Cairo,Tahoma,Arial,sans-serif" fill="' + c + '" stroke="#fff" stroke-width="' + (f / 4).toFixed(1) + '" stroke-linejoin="round" paint-order="stroke">' + esc(t) + '</text>'; }
    (M.rivers || []).forEach(function (r) { h += '<path d="' + esc(r.d) + '" fill="none" stroke="#1565e0" stroke-width="' + (fs / 4).toFixed(1) + '" stroke-linecap="round" stroke-linejoin="round"/>'; });
    (M.seas || []).forEach(function (q) { h += tx(q.x, q.y, q.n, Math.round(fs * 0.8), '#0b4a9e'); });
    places(M).forEach(function (p, i) {
      if (p.all) return;
      h += '<circle cx="' + p.x + '" cy="' + p.y + '" r="' + (fs * 0.32).toFixed(1) + '" fill="#e11d48" stroke="#fff" stroke-width="' + (fs / 8).toFixed(1) + '"/>' +
        tx(p.x, Math.max(fs, p.y - fs * 0.55), ar(i + 1) + ' ' + (p.n || '').replace(/^[^\u0600-\u06FF(]+/, ''), fs, '#4b1590');
    });
    return h + '</svg>';
  }
  function places(M) {
    var L = M.places && M.places.length ? M.places : M.tour && M.tour.length ? M.tour : (M.preview || []);
    var seen = {};
    return L.filter(function (p) { var k = p.n; if (seen[k]) return false; seen[k] = 1; return true; });
  }
  function drawnSvg(mp) {
    var vb = mp.vb, u = vb[2] / 1000, f = 44 * u, over = '';
    mp.pts.forEach(function (pt, i) {
      var nm = mp.items[i].o[0], y = pt[1] - 22 * u < vb[1] + f ? pt[1] + f * 1.3 : pt[1] - 22 * u;
      over += '<circle cx="' + pt[0] + '" cy="' + pt[1] + '" r="' + (14 * u).toFixed(1) + '" fill="#e11d48" stroke="#fff" stroke-width="' + (4 * u).toFixed(1) + '"/>' +
        '<text x="' + pt[0] + '" y="' + y.toFixed(1) + '" text-anchor="middle" font-size="' + f.toFixed(1) + '" font-weight="900" font-family="Cairo,Tahoma,Arial,sans-serif" fill="#4b1590" stroke="#fff" stroke-width="' + (9 * u).toFixed(1) + '" stroke-linejoin="round" paint-order="stroke">' + esc(nm) + '</text>';
    });
    return window.PAPER27.mapSvg(BASE[mp.m], { m: mp.m, vb: vb, pts: mp.pts, over: over }, 760);
  }

  /* ---------- الدرس: أزرار فوق (خريطة الشرح، خريطة ١، ٢…) والطالب يتنقل براحته ---------- */
  function fresh(S) { S.st = S.maps.map(function () { return null; }); }
  function lesson(si) {
    var S = SETS[si];
    if (!S.st) fresh(S);
    shrLoad(S, function () { view(si, S.shr ? -1 : 0, true); });
  }
  function solved(S, mi) { var st = S.st[mi]; return !!st && st.ok.every(function (x) { return x; }); }
  function view(si, mi, start) {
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
    if (!st) st = S.st[mi] = { ord: mp.items.map(function (it) { return shuf(it.o); }), wr: mp.items.map(function () { return []; }), ok: mp.items.map(function () { return false; }) };
    b.appendChild(el('div', 'hd2', 'خريطة ' + ar(mi + 1) + ' من ' + ar(S.maps.length) + (P.MB && P.MB[mp.m] ? ': ' + P.MB[mp.m].t : '')));
    var box = el('div', 'mp'); box.innerHTML = P.mapSvg(BASE[mp.m], mp, 760); b.appendChild(box);
    b.appendChild(el('div', 'info', 'حدد اسم كل رقم من الأرقام اللي على الخريطة:'));
    var COL = ['#dc2626', '#1d4ed8', '#15803d', '#7e22ce'], tail = el('div');
    mp.items.forEach(function (it, n) {
      var q = el('div', 'q' + (st.ok[n] ? ' ok' : '')), right = it.o[0];
      var qt = el('div', 'qt'), num = el('i', null, ar(n + 1)); num.style.background = COL[n % COL.length];
      qt.appendChild(num); qt.appendChild(document.createTextNode('الرقم (' + ar(n + 1) + ') على الخريطة يدل على:'));
      q.appendChild(qt);
      var msg = el('div', 'msg');
      st.ord[n].forEach(function (o) {
        var cl = st.ok[n] && o === right ? 'op ok' : st.wr[n].indexOf(o) >= 0 ? 'op no' : 'op';
        var ob = btn(cl, o, function () {
          if (st.ok[n] || st.wr[n].indexOf(o) >= 0) return;
          if (o === right) {
            st.ok[n] = true; ob.className = 'op ok'; q.className = 'q ok';
            msg.className = 'msg ok'; msg.textContent = st.wr[n].length ? 'أيوه كده! عرفتها 👍' : pick(OK);
            if (solved(S, mi)) fin();
          } else {
            st.wr[n].push(o); ob.className = 'op no';
            msg.className = 'msg no'; msg.textContent = pick(NO);
          }
        });
        q.appendChild(ob);
      });
      q.appendChild(msg);
      b.appendChild(q);
    });
    b.appendChild(tail);
    if (solved(S, mi)) fin(true);
    function score(k) { var s = S.st[k], g = 0; s.ok.forEach(function (x, n) { if (x && !s.wr[n].length) g++; }); return g; }
    function fin(again) {
      tail.innerHTML = '';
      // تحديث الأزرار اللي فوق
      var tb = tabs.childNodes[mi + (S.shr ? 1 : 0)]; if (tb) { tb.className = 'tab on ok'; tb.textContent = '✓ خريطة ' + ar(mi + 1); }
      var d = el('div', 'done'), next = -1, k;
      for (k = 1; k <= S.maps.length; k++) { var c = (mi + k) % S.maps.length; if (!solved(S, c)) { next = c; break; } }
      d.appendChild(el('b', null, next < 0 ? '🎉 خلصت ' + name(S) : '✅ خلصت الخريطة ' + ar(mi + 1)));
      d.appendChild(el('span', null, 'جاوبت صح من أول مرة: ' + ar(score(mi)) + ' من ٥'));
      tail.appendChild(d);
      if (next >= 0) {
        tail.appendChild(btn('big', '⬅ خريطة ' + ar(next + 1), function () { view(si, next); }));
      } else {
        var g = 0, t = 0; S.maps.forEach(function (m, k2) { g += score(k2); t += m.items.length; });
        var r = t ? g / t : 0;
        d.appendChild(el('span', null, 'الدرس كله: ' + ar(g) + ' من ' + ar(t) + ' من أول مرة'));
        d.appendChild(el('span', null, r >= 0.9 ? 'إنت بطل الخرايط 🏆 كمّل كده!' : r >= 0.7 ? 'شغل حلو جدًا 🌟 شوية تدريب وتبقى ١٠٠٪' : r >= 0.5 ? 'كويس 👍 عيد الخرايط دي تاني وهتلاقي نفسك أحسن' : 'ولا يهمك 💪 عيد الخرايط دي مرة كمان وهتحفظ الأماكن'));
        if (!again) { var best = load(); best[S.code] = [g, t]; save(best); }
        tail.appendChild(btn('big', '🔁 حل خرايط جديدة للدرس ده', function () { var nm = setFor(S.code === 'all' ? null : S.code, S.code === 'all' ? 5 : 4); if (nm.length) S.maps = nm; fresh(S); view(si, 0); }));
        if (si + 1 < SETS.length) tail.appendChild(btn('big l', '⬅ ' + name(SETS[si + 1]), function () { lesson(si + 1); }));
        tail.appendChild(btn('big l', '📋 كل الدروس', home));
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
    var box = el('div', 'mp');
    box.innerHTML = X.im ? imSvg(X.im) : drawnSvg(X.mp);
    b.appendChild(box);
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
    need(function () { if (!SETS) build(); home(); }, function () {
      b.innerHTML = '';
      b.appendChild(el('div', 'emp', 'الخرايط لسه ما نزلتش على موبايلك. افتح النت مرة وارجع هنا.'));
      b.appendChild(btn('big', '🔄 جرّب تاني', open));
    });
  }
  window.MAPREV = { open: open };
})();

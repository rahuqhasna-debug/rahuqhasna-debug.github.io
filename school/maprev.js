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
      var c = btn('ls' + (S.code === 'all' ? ' all' : ''), null, function () { run(i, 0, { got: 0, all: 0 }); });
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

  /* ---------- حل خريطة ---------- */
  function run(si, mi, sc) {
    var S = SETS[si], mp = S.maps[mi], P = window.PAPER27;
    var b = sheet('🗺️ ' + name(S), home);
    var hd = el('div', 'hd', 'خريطة ' + ar(mi + 1) + ' من ' + ar(S.maps.length) + (P.MB && P.MB[mp.m] ? ': ' + P.MB[mp.m].t : ''));
    hd.appendChild(el('small', null, S.t));
    b.appendChild(hd);
    var pr = el('div', 'prog'), fill = el('i'); fill.style.width = Math.round(mi * 100 / S.maps.length) + '%'; pr.appendChild(fill); b.appendChild(pr);
    var box = el('div', 'mp'); box.innerHTML = P.mapSvg(BASE[mp.m], mp, 760); b.appendChild(box);
    b.appendChild(el('div', 'info', 'حدد اسم كل رقم من الأرقام اللي على الخريطة:'));
    var left = mp.items.length, COL = ['#dc2626', '#1d4ed8', '#15803d', '#7e22ce'];
    mp.items.forEach(function (it, n) {
      var q = el('div', 'q'), tries = 0, done = false, right = it.o[0];
      var qt = el('div', 'qt'), num = el('i', null, ar(n + 1)); num.style.background = COL[n % COL.length];
      qt.appendChild(num); qt.appendChild(document.createTextNode('الرقم (' + ar(n + 1) + ') على الخريطة يدل على:'));
      q.appendChild(qt);
      var msg = el('div', 'msg');
      shuf(it.o).forEach(function (o) {
        var ob = btn('op', o, function () {
          if (done || /(^|\s)no(\s|$)/.test(ob.className)) return;
          if (o === right) {
            done = true; ob.className = 'op ok'; q.className = 'q ok';
            if (!tries) sc.got++;
            sc.all++;
            msg.className = 'msg ok'; msg.textContent = tries ? 'أيوه كده! عرفتها 👍' : pick(OK);
            if (!--left) fin();
          } else {
            tries++; ob.className = 'op no';
            msg.className = 'msg no'; msg.textContent = pick(NO);
          }
        });
        q.appendChild(ob);
      });
      q.appendChild(msg);
      b.appendChild(q);
    });
    function fin() {
      var last = mi + 1 >= S.maps.length;
      var d = el('div', 'done');
      d.appendChild(el('b', null, last ? '🎉 خلصت ' + name(S) : '✅ خلصت الخريطة'));
      d.appendChild(el('span', null, 'جاوبت صح من أول مرة: ' + ar(sc.got) + ' من ' + ar(sc.all)));
      b.appendChild(d);
      if (!last) { b.appendChild(btn('big', '⬅ الخريطة اللي بعدها', function () { run(si, mi + 1, sc); })); setTimeout(function () { d.scrollIntoView && d.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 150); return; }
      var r = sc.all ? sc.got / sc.all : 0;
      d.appendChild(el('span', null, r >= 0.9 ? 'إنت بطل الخرايط 🏆 كمّل كده!' : r >= 0.7 ? 'شغل حلو جدًا 🌟 شوية تدريب وتبقى ١٠٠٪' : r >= 0.5 ? 'كويس 👍 عيد الخرايط دي تاني وهتلاقي نفسك أحسن' : 'ولا يهمك 💪 عيد الخرايط دي مرة كمان وهتحفظ الأماكن'));
      var best = load(); best[S.code] = [sc.got, sc.all]; save(best);
      b.appendChild(btn('big', '🔁 حل خرايط جديدة للدرس ده', function () { var nm = setFor(S.code === 'all' ? null : S.code, S.code === 'all' ? 5 : 4); if (nm.length) S.maps = nm; run(si, 0, { got: 0, all: 0 }); }));
      if (si + 1 < SETS.length) b.appendChild(btn('big l', '⬅ ' + name(SETS[si + 1]), function () { run(si + 1, 0, { got: 0, all: 0 }); }));
      b.appendChild(btn('big l', '📋 كل الدروس', home));
      setTimeout(function () { d.scrollIntoView && d.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 150);
    }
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

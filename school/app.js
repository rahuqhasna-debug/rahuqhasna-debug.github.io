/* تطبيق دروس مستر شريف حشيش — كود واحد لكل الصفوف.
   كل صف فولدر (g4, g5, ...) فيه index.html بيحدد window.GRADE وبيحمّل الملف ده. */
(function () {
  'use strict';

  var OWNER = 'rahuqhasna-debug';
  var REPO = 'rahuqhasna-debug.github.io';
  var ROOT = 'school';
  var TEACHER_WA = '201013093208'; // واتساب مستر شريف (الطالب بيبعتله كود الجهاز)
  var API = 'https://api.github.com/repos/' + OWNER + '/' + REPO + '/contents/';
  var TRACK_URL = 'https://script.google.com/macros/s/AKfycbyPa7ruyFQzxySODbd3O2CE7EGuzHk--TmAZmOgCKT1YWx-nrVHRXeO4QyA_zkbb2U/exec'; // مخزن نتائج الطلاب

  var GRADES = {
    g4: ['الصف الرابع الابتدائي', '#0d9488'],
    g5: ['الصف الخامس الابتدائي', '#2563eb'],
    g6: ['الصف السادس الابتدائي', '#7c3aed'],
    m1: ['الصف الأول الإعدادي', '#db2777'],
    m2: ['الصف الثاني الإعدادي', '#ea580c'],
    m3: ['الصف الثالث الإعدادي', '#b45309'],
    s1: ['الصف الأول الثانوي', '#475569']
  };

  var G = window.GRADE || 'g4';
  var info = GRADES[G] || ['دروس مستر شريف', '#0d9488'];
  var LS = 'school-' + G + '-';
  var CACHE = 'lessons-' + G;

  function load(k, d) { try { var v = localStorage.getItem(LS + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(LS + k, JSON.stringify(v)); } catch (e) {} }
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  var list = load('list', []); // [{name, sha, size, ok}]
  var busy = false;

  document.documentElement.style.setProperty('--c', info[1]);
  document.title = 'مستر شريف — ' + info[0];

  document.body.innerHTML =
    '<header><img class="hlogo" src="../logo.webp" alt=""><div class="h1">مستر شريف حشيش</div><div class="h2" id="gname"></div></header>' +
    '<nav><button id="tabL" class="on">📚 الدروس</button><button id="tabA">💬 اسأل مستر شريف</button></nav>' +
    '<main>' +
      '<section id="secL">' +
        '<div id="nameCard" class="card hide"><b>✍️ اكتب اسمك الثلاثي</b><p>عشان مستر شريف يعرف مذاكرتك ودرجاتك.</p><input id="nm" maxlength="60" placeholder="اسمك الثلاثي" style="width:100%;font:inherit;padding:10px;border-radius:10px;border:2px solid #ccc;margin-bottom:8px"><button id="nmBtn" class="btn">حفظ</button></div>' +
        '<div id="install" class="card hide"><b>📲 ثبّت التطبيق على جهازك</b><p id="installTxt"></p><button id="installBtn" class="btn hide">تثبيت</button></div>' +
        '<div id="todo"></div>' +
        '<div id="news"></div>' +
        '<div id="exams"></div>' +
        '<div id="feed"></div>' +
        '<button id="parentBtn" class="exbtn par"><b>👨‍👩‍👦 ولي الأمر: امتحن ابنك</b><span>اختار الدروس، وشوف نتيجته بنفسك</span></button>' +
        '<button id="upd" class="btn">🔄 تحديث الدروس</button>' +
        '<div id="status" class="status"></div>' +
        '<div id="lessons"></div>' +
      '</section>' +
      '<section id="secA" class="hide">' +
        '<div class="card"><b>اكتب سؤالك من المنهج</b>' +
          '<textarea id="q" rows="2" placeholder="مثال: ما أهمية نهر النيل؟"></textarea>' +
          '<button id="askBtn" class="btn">اسأل</button></div>' +
        '<div id="ans"></div>' +
      '</section>' +
    '</main>' +
    '<img id="wm" src="../logo.webp" alt="">' +
    '<div id="viewer" class="hide"><div class="vbar"><button id="back">➡ رجوع</button><span id="vtitle"></span></div><iframe id="frame" title="الدرس"></iframe></div>' +
    '<div id="exam" class="hide"></div>' +
    '<div id="lock" class="hide"><div class="lockbox">' +
      '<img class="llogo" src="../logo.webp" alt=""><div class="lh1">🔒 مستر شريف حشيش</div><div class="lh2" id="lgname"></div>' +
      '<p>عشان تفتح التطبيق محتاج <b>كود</b> من مستر شريف. اكتب اسمك واطلب الكود على واتساب.</p>' +
      '<input id="sname" placeholder="اكتب اسمك ثلاثي">' +
      '<a id="waBtn" class="btn wa" target="_blank" rel="noopener">📲 اطلب الكود من مستر شريف</a>' +
      '<div class="lbl">الكود (انسخه من الرسالة والصقه هنا)</div>' +
      '<input id="code" dir="ltr" maxlength="20" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="الكود">' +
      '<button type="button" id="pasteBtn" class="btn">📋 الصق الكود</button>' +
      '<button id="actBtn" class="btn">🔓 فتح التطبيق</button>' +
      '<div id="lockMsg" class="status"></div>' +
    '</div></div>';

  var css = document.createElement('style');
  css.textContent = '.exbtn{display:block;width:100%;text-align:right;font:inherit;border:3px solid #7b2ff7;border-radius:18px;background:#f1e6ff;color:#2a1650;padding:12px 14px;margin:0 0 12px;cursor:pointer}.exbtn b{display:block;font-size:19px}.exbtn.new{background:#fff3c4;border-color:#ff7a1a}' +
    '#exam{position:fixed;top:0;left:0;right:0;bottom:0;z-index:30;background:#f4eefc;color:#2a1650;overflow:auto;-webkit-overflow-scrolling:touch}#exam.hide{display:none}.exbody{max-width:700px;margin:0 auto;padding:12px 12px 40px}#exam .card b{display:block;font-size:19px;line-height:1.7}' +
    '#exam textarea{width:100%;box-sizing:border-box;font:inherit;border:3px solid #b98af0;border-radius:14px;padding:10px;margin-top:8px}.exopt{display:block;width:100%;text-align:right;font:inherit;background:#fff;color:#2a1650;border:3px solid #d9c2fb;border-radius:14px;padding:10px 12px;margin-top:8px;cursor:pointer}.exopt.on{background:#7b2ff7;border-color:#7b2ff7;color:#fff;font-weight:700}' +
    '.exscore{font-size:22px;font-weight:800;text-align:center}.exgood,.exbad,.exwait{display:inline-block;border-radius:10px;padding:2px 12px;font-weight:700}.exgood{background:#d7f9e0;color:#0d7a35}.exbad{background:#ffe0e5;color:#b3122f}.exwait{background:#fff3c4;color:#8a5a00}' +
    '.exbtn.par{background:#e3fbef;border-color:#12a866}.news{background:#ffe3f3;border:3px solid #e6399b;border-radius:18px;color:#2a1650;padding:12px 14px;margin:0 0 12px}.news b{display:block;font-size:19px;color:#b0126e}' +
    '#exam input.pin{width:100%;box-sizing:border-box;font:inherit;font-size:24px;text-align:center;border:3px solid #b98af0;border-radius:14px;padding:10px;margin-top:8px}.chk{display:block;padding:8px 2px;border-bottom:2px dashed #e5d5fb}.chk input{width:22px;height:22px;vertical-align:middle;margin:0 0 0 8px}#exam summary{font-weight:700;padding:8px 0;cursor:pointer}' +
    '.todo{background:#ff3b5c;color:#fff;border-radius:16px;padding:10px 14px;margin:0 0 10px;font-size:19px;font-weight:800}.todo i{font-style:normal;display:inline-block;min-width:28px;text-align:center;background:#fff;color:#ff3b5c;border-radius:14px;margin-inline-start:8px;padding:0 6px}' +
    '.exbtn.fd{background:#e6f4ff;border-color:#1c7ed6}.fdrow{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.fdc{border-radius:10px;padding:3px 9px;font-weight:700;font-size:15px;color:#2a1650;border:2px solid rgba(0,0,0,.08)}' +
    '.fdses{background:#fff;border-radius:14px;padding:10px 12px;margin-top:8px;border-inline-start:8px solid #ccc}.fdses small{display:block;color:#6b5a8a}.fdm{display:flex;justify-content:space-between;background:#fff;border-radius:12px;padding:8px 12px;margin-top:6px;font-weight:700}';
  document.head.appendChild(css);
  $('gname').textContent = info[0];
  $('lgname').textContent = info[0];

  /* ---------- التبويبات ---------- */
  function tab(a) {
    $('secL').classList.toggle('hide', a);
    $('secA').classList.toggle('hide', !a);
    $('tabL').classList.toggle('on', !a);
    $('tabA').classList.toggle('on', a);
  }
  $('tabL').onclick = function () { tab(false); };
  $('tabA').onclick = function () { tab(true); };

  /* ---------- الدروس ---------- */
  function title(name) {
    return name.replace(/\.html?$/i, '').replace(/^\d+[\s._\-]*/, '').replace(/_/g, ' ').trim() || name;
  }
  function lessonUrl(name) {
    return new URL('lessons/' + encodeURIComponent(name), location.href).href;
  }
  var UNITS_ALL = {
    g4: { 1: '🧭 الوحدة الأولى: اتجاهاتنا ترسم خطواتنا', 2: '🏙️ الوحدة الثانية: مدينتنا وحياتنا اليومية', 3: '🇪🇬 الوحدة الثالثة: مصر وطننا' },
    g6: { 1: '🌍 الوحدة الأولى: وطننا العربي (خصائص وتحديات)', 2: '🕌 الوحدة الثانية: الدولة الإسلامية من النشأة إلى العالمية', 3: '💰 الوحدة الثالثة: وطننا العربي والتنمية الاقتصادية' }
    ,
    g5: { 1: '🗺️ الوحدة الأولى: مصر موقع متميز وطبيعة متنوعة', 2: '🔺 الوحدة الثانية: الحضارة المصرية القديمة', 3: '💎 الوحدة الثالثة: كنوز مصر' },
    m1: { 1: '🌍 الوحدة الأولى: الملامح الطبيعية لقارة إفريقيا وحضاراتها القديمة', 2: '🔺 الوحدة الثانية: الحضارة المصرية القديمة وعلاقتها بحضارات إفريقيا', 3: '🌴 الوحدة الثالثة: النظم البيئية في قارة إفريقيا', 4: '🕌 الوحدة الرابعة: علاقة مصر بإفريقيا خلال العصور الوسطى' },
    m2: { 1: '🏔️ الوحدة الأولى: الملامح الطبيعية لقارتي آسيا وأوروبا', 2: '🏯 الوحدة الثانية: الحضارات القديمة في قارة آسيا وعلاقتها بمصر', 3: '🌲 الوحدة الثالثة: النظم البيئية في قارتي آسيا وأوروبا', 4: '🏛️ الوحدة الرابعة: الحضارات القديمة في قارة أوروبا وعلاقتها بمصر' },
    s1: { 1: '🏛️ الوحدة الأولى: مدخل لدراسة حضارة مصر والعالم القديم', 2: '🔺 الوحدة الثانية: حضارة مصر القديمة (الفرعونية)' }
  };
  var UNITS = UNITS_ALL[G] || UNITS_ALL.g4;
  // اسم الملف: «١.٢ عنوان الدرس.html» ← رقم الوحدة ثم رقم الدرس
  function parseName(name) {
    var m = name.match(/^(\d+)\.(\d+)\s+(.+?)\.html?$/i);
    return m ? { u: +m[1], n: +m[2], t: m[3].replace(/_/g, ' ') } : null;
  }
  function setStatus(t) { $('status').textContent = t || ''; }

  function render() {
    var box = $('lessons');
    box.innerHTML = '';
    if (!list.length) {
      box.appendChild(el('div', 'empty', 'لسه مفيش دروس. دوس «تحديث الدروس» وإنت معاك نت.'));
      return;
    }
    var lastU = null;
    list.forEach(function (l, i) {
      var pr = parseName(l.name), gu = pr ? pr.u : 0;
      if (gu !== lastU) {
        lastU = gu;
        box.appendChild(el('div', 'unit', gu ? (UNITS[gu] || ('الوحدة ' + gu)) : '📚 دروس تانية'));
      }
      var b = el('button', 'lesson' + (l.ok ? '' : ' wait'));
      b.appendChild(el('span', 'num', pr ? String(pr.n) : String(i + 1)));
      b.appendChild(el('span', 'lt', pr ? pr.t : title(l.name)));
      b.appendChild(el('span', 'tag', l.ok ? '✔ جاهز بدون نت' : '⬇ لسه ماتنزلش'));
      b.onclick = function () { openLesson(l); };
      box.appendChild(b);
    });
  }

  // replace بدل src: عشان تحميل الدرس ما يضيفش خطوة في سجل المتصفح (وإلا زرار «رجوع» في الموبايل يلخبط)
  function frameGo(url) {
    var f = $('frame');
    try { f.contentWindow.location.replace(url); } catch (e) { f.src = url; }
  }
  var viewing = false;
  var LOGO = new URL('../logo.webp', location.href).href;
  var FONT = 'https://fonts.googleapis.com/css2?family=Cairo:wght@600;700;800;900&display=swap';
  function addCss(d, href) { var l = d.createElement('link'); l.rel = 'stylesheet'; l.href = href; d.head.appendChild(l); }
  addCss(document, FONT);
  function brand() {
    var d;
    try { d = $('frame').contentDocument; } catch (e) { return; }
    if (!d || !d.body || d.location.href === 'about:blank' || d.getElementById('shwm')) return;
    var st = d.createElement('style');
    st.textContent = '#shlogo{display:block;width:88px;height:88px;margin:4px auto}' +
      '#shwm{position:fixed;top:50%;left:50%;width:72vmin;height:72vmin;margin:-36vmin 0 0 -36vmin;opacity:.05;pointer-events:none;z-index:2147483000}' +
      '@media print{#shwm{opacity:.13;-webkit-print-color-adjust:exact;print-color-adjust:exact}}';
    d.head.appendChild(st);
    addCss(d, FONT);
    addCss(d, new URL('../theme.css', location.href).href);
    var js = d.createElement('script');
    js.src = new URL('../theme.js', location.href).href;
    d.head.appendChild(js);
    function img(id) { var i = d.createElement('img'); i.id = id; i.src = LOGO; i.alt = ''; return i; }
    d.body.insertBefore(img('shlogo'), d.body.firstChild);
    d.body.appendChild(img('shwm'));
  }
  $('frame').addEventListener('load', brand);
  function openLesson(l) {
    if (!myName()) { askName(); return; }
    if (!l.ok && !navigator.onLine) { setStatus('الدرس ده لسه ماتنزلش. افتح النت ودوس «تحديث الدروس».'); return; }
    var pn = parseName(l.name); $('vtitle').textContent = pn ? pn.t : title(l.name);
    frameGo(lessonUrl(l.name));
    $('viewer').classList.remove('hide');
    if (!viewing) { viewing = true; history.pushState({ lesson: 1 }, ''); }
  }
  function closeLesson() {
    viewing = false;
    $('viewer').classList.add('hide');
    frameGo('about:blank');
    setTimeout(flush, 500);
  }
  $('back').onclick = function () {
    if (viewing && history.state && history.state.lesson) history.back(); else closeLesson();
  };
  window.addEventListener('popstate', closeLesson);

  /* قائمة الدروس = الملفات اللي في فولدر lessons على GitHub (من غير أي ملف فهرس) */
  function fetchList() {
    var dir = ROOT + '/' + G + '/lessons';
    var isLesson = function (n) { return /\.html?$/i.test(n); };
    return fetch('https://api.github.com/repos/' + OWNER + '/' + REPO + '/contents/' + dir + '?ref=main&t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) {
        if (r.status === 404) return [];
        if (!r.ok) throw new Error('api');
        return r.json().then(function (j) {
          return j.filter(function (f) { return f.type === 'file' && isLesson(f.name); })
            .map(function (f) { return { name: f.name, sha: f.sha, size: f.size }; });
        });
      })
      .catch(function () {
        // احتياطي لو GitHub رفض (زحمة طلبات): قائمة الملفات من jsDelivr
        return fetch('https://data.jsdelivr.com/v1/packages/gh/' + OWNER + '/' + REPO + '@main?structure=flat', { cache: 'no-store' })
          .then(function (r) { if (!r.ok) throw new Error('cdn'); return r.json(); })
          .then(function (j) {
            var pre = '/' + dir + '/';
            return (j.files || []).filter(function (f) {
              return f.name.indexOf(pre) === 0 && f.name.indexOf('/', pre.length) < 0 && isLesson(f.name);
            }).map(function (f) { return { name: f.name.slice(pre.length), sha: f.hash, size: f.size }; });
          });
      });
  }

  function update(manual) {
    if (busy || !window.caches) return Promise.resolve();
    busy = true;
    $('upd').disabled = true;
    setStatus('جاري البحث عن دروس جديدة…');
    var cache, remote, old = {};
    list.forEach(function (l) { old[l.name] = l; });
    return Promise.all([fetchList(), caches.open(CACHE)]).then(function (res) {
      remote = res[0]; cache = res[1];
      remote.sort(function (a, b) {
        var pa = parseName(a.name), pb = parseName(b.name);
        if (pa && pb) return pa.u - pb.u || pa.n - pb.n;
        if (pa) return -1; if (pb) return 1;
        return a.name.localeCompare(b.name, 'ar', { numeric: true });
      });
      var todo = [], fail = 0, done = 0;
      // نتأكد إن الدرس لسه محفوظ فعلًا (برامج تانية على نفس الموقع ممكن تمسح المحفوظ)
      return Promise.all(remote.map(function (r) {
        return cache.match(lessonUrl(r.name)).then(function (m) { r.has = !!m; });
      })).then(function () {
      remote.forEach(function (r) {
        var o = old[r.name];
        r.ok = !!(o && o.ok && o.sha === r.sha && r.has);
        if (!r.ok) todo.push(r);
      });
      var chain = Promise.resolve();
      todo.forEach(function (r, i) {
        chain = chain.then(function () {
          setStatus('جاري تنزيل الدرس ' + (i + 1) + ' من ' + todo.length + '…');
          var u = lessonUrl(r.name);
          return fetch(u + '?v=' + encodeURIComponent(r.sha), { cache: 'no-store' }).then(function (resp) {
            if (!resp.ok) throw new Error('dl');
            return cache.put(u, resp);
          }).then(function () { r.ok = true; done++; }, function () { fail++; });
        });
      });
      return chain.then(function () {
        var keep = {};
        remote.forEach(function (r) { keep[r.name] = 1; });
        return Promise.all(list.filter(function (l) { return !keep[l.name]; })
          .map(function (l) { return cache.delete(lessonUrl(l.name)); }));
      }).then(function () {
        list = remote;
        save('list', list);
        render();
        if (fail) setStatus('نزل ' + done + ' درس، وفيه ' + fail + ' لسه بيتجهز. جرّب «تحديث» تاني بعد دقيقتين.');
        else if (done) setStatus('✔ تم تنزيل ' + done + ' درس جديد. كل الدروس شغالة بدون نت.');
        else setStatus(list.length ? '✔ كل الدروس محدّثة وشغالة بدون نت.' : '');
      });
      });
    }).catch(function () {
      setStatus(manual ? 'مفيش نت دلوقتي. الدروس اللي نزلت قبل كده شغالة عادي.' : '');
    }).then(function () {
      busy = false;
      $('upd').disabled = false;
    });
  }
  $('upd').onclick = function () { update(true); inbox(); };

  /* ---------- اسأل مستر شريف (بنك أسئلة محفوظ في qa.json) ---------- */
  var qa = [];
  var STOP = {};
  'ما ماذا من هو هي في على عن الي الى هل كم لماذا كيف متي اين ان او ثم التي الذي هذا هذه ذلك بم علل اذكر وضح عرف اكتب ماهي ماهو يعني ايه ازاي ليه هي هو كان يكون به بها له لها مع بين عند علي اللي لما فين كام مين اسم ده دي دول انا احنا هما بتاع بتاعه كده عايز اعرف قولي لو سمحت'.split(' ')
    .forEach(function (w) { STOP[w] = 1; });

  function norm(s) {
    return String(s).replace(/[ً-ْٰـ]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
      .replace(/[^ء-ي٠-٩0-9a-zA-Z]+/g, ' ').toLowerCase().trim();
  }
  function toks(s) {
    var out = [];
    norm(s).split(' ').forEach(function (w) {
      if (w.length > 4 && (w.indexOf('ال') === 0)) w = w.slice(2);
      else if (w.length > 4 && /^(بال|لل|وال|كال|فال)/.test(w)) w = w.replace(/^(بال|وال|كال|فال|لل)/, '');
      if (w.length > 5 && /(ات|ين|ون)$/.test(w)) w = w.slice(0, -2);   // جمع: محافظات ← محافظ
      else if (w.length > 4 && /ه$/.test(w)) w = w.slice(0, -1);        // مفرد مؤنث: محافظه ← محافظ
      if (w.length > 1 && !STOP[w] && out.indexOf(w) < 0) out.push(w);
    });
    return out;
  }
  function same(w, e) {
    if (e === w) return 1;
    if (w.length >= 3 && e.length >= 3 && (e.indexOf(w) === 0 || w.indexOf(e) === 0)) return 0.7;
    return 0;
  }
  // نسبة كلمات سؤال الطالب اللي لقيناها فعلًا في السؤال المحفوظ (عشان ما نرجّعش إجابة سؤال تاني)
  function cover(qt, et) {
    if (!qt.length) return 0;
    var hit = 0;
    qt.forEach(function (w) {
      var w2 = (w.length > 3 && w.charAt(0) === 'و') ? w.slice(1) : null;
      for (var i = 0; i < et.length; i++) {
        if (same(w, et[i]) || (w2 && same(w2, et[i]))) { hit++; break; }
      }
    });
    return hit / qt.length;
  }
  // n = عدد كلمات نص السؤال نفسه (الكلمات المساعدة k لا تُنقص الدرجة)
  function score(qt, et, n) {
    if (!qt.length || !et.length) return 0;
    var sum = 0;
    qt.forEach(function (w) {
      var best = 0, w2 = (w.length > 3 && w.charAt(0) === 'و') ? w.slice(1) : null;
      for (var i = 0; i < et.length && best < 1; i++) {
        var e = et[i];
        best = Math.max(best, same(w, e));
        if (w2) best = Math.max(best, same(w2, e));
        if (e.length > 3 && e.charAt(0) === 'و') best = Math.max(best, same(w, e.slice(1)));
      }
      sum += best;
    });
    return 0.7 * sum / qt.length + 0.3 * Math.min(1, sum / (n || et.length));
  }

  function showAnswer(x, box) {
    var c = el('div', 'card answer');
    c.appendChild(el('div', 'aq', x.q));
    c.appendChild(el('div', 'aa', x.a));
    if (x.ref) c.appendChild(el('div', 'ar', '📖 ' + x.ref));
    box.appendChild(c);
  }

  function ask() {
    var box = $('ans');
    box.innerHTML = '';
    var text = $('q').value.trim();
    if (!text) return;
    if (!qa.length) { box.appendChild(el('div', 'empty', 'بنك أسئلة الصف ده لسه بيتجهز. لو الصف ده فيه أسئلة وماظهرتش، افتح التطبيق مرة وإنت معاك نت.')); return; }
    var qt = toks(text);
    var r = qa.map(function (x) { return { x: x, s: score(qt, x.t, x.n), c: cover(qt, x.t) }; })
      .filter(function (o) { return o.s >= 0.25; })
      .sort(function (a, b) { return b.s - a.s; }).slice(0, 5);
    if (!r.length) {
      box.appendChild(el('div', 'empty', 'ملقتش السؤال ده في المنهج. جرّب تكتبه بكلمات تانية أو بكلمة أساسية واحدة (مثال: النيل).'));
      return;
    }
    var rest = r;
    var sure = r[0].s >= 0.45 && r[0].c >= 0.74;
    if (sure) {
      showAnswer(r[0].x, box);
      // الأسئلة القريبة: بس اللي فعلًا قريبة (مش أي كلمة مشتركة)
      rest = r.slice(1).filter(function (o) { return o.s >= 0.5 && o.c >= 0.5; }).slice(0, 3);
    }
    if (rest.length) {
      box.appendChild(el('div', 'more', sure ? 'أسئلة قريبة:' : 'مش لاقي نفس السؤال بالظبط. تقصد سؤال من دول؟'));
      rest.forEach(function (o) {
        var b = el('button', 'sug', o.x.q);
        b.onclick = function () { box.innerHTML = ''; showAnswer(o.x, box); $('q').value = o.x.q; };
        box.appendChild(b);
      });
    }
  }
  $('askBtn').onclick = ask;

  fetch('qa.json').then(function (r) { return r.ok ? r.json() : []; }).then(function (j) {
    qa = (j || []).map(function (x) {
      return { q: x.q, a: x.a, ref: x.ref || '', t: toks(x.q + ' ' + (x.k || '')), n: toks(x.q).length };
    });
  }).catch(function () {});

  /* ---------- التثبيت ---------- */
  var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone;
  var deferred = null;
  var UA = navigator.userAgent;
  // الآيباد الجديد بيقول عن نفسه إنه ماك، فبنعرفه من اللمس
  var ios = /iphone|ipad|ipod/i.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1);
  var android = /android/i.test(UA);
  // متصفح جوه فيسبوك أو ماسنجر وأمثالهم: مينفعش يثبّت منه
  var inApp = /FBAN|FBAV|FB_IAB|Instagram|Line\/|Snapchat|TikTok|; wv\)/i.test(UA);
  var born = Date.now();
  function install(then) {
    if (!deferred) return false;
    deferred.prompt();
    if (deferred.userChoice) deferred.userChoice.then(function (c) {
      if (c && c.outcome === 'accepted') { if (then) then(); } else showHow();
    });
    deferred = null;
    return true;
  }
  function steps(a) { return '<ol>' + a.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ol>'; }
  function openChrome() {
    return '<a class="gbtn" href="intent://' + location.host + location.pathname + '#Intent;scheme=https;package=com.android.chrome;end">🌐 افتح في جوجل كروم</a>';
  }
  // الطريقة التانية، على حسب الجهاز
  function how() {
    var last = 'افتح التطبيق من <b>الأيقونة</b> واكتب الكود هناك';
    if (inApp) return '<p class="gwarn">إنت فاتح اللينك من جوه تطبيق تاني، ومن هنا مينفعش يتثبّت.</p>' +
      (ios ? steps(['دوس على <b>⋯</b> فوق أو تحت', 'اختار <b>«فتح في Safari»</b>', 'ودوس هناك على «ثبّت التطبيق»'])
        : (android ? openChrome() : '') + steps(['دوس على <b>⋮</b> أو <b>⋯</b> فوق', 'اختار <b>«فتح في المتصفح»</b>', 'ودوس هناك على «ثبّت التطبيق»']));
    if (ios) return '<p>الآيفون والآيباد بيتثبّتوا بالطريقة دي:</p>' +
      steps(['افتح اللينك من <b>Safari</b>', 'دوس على زرار المشاركة <b>⬆️</b>', 'اختار <b>«إضافة إلى الشاشة الرئيسية»</b>', 'دوس <b>«إضافة»</b>', last]);
    var p = '<p>لو الزرار ما ثبّتش، اعمل كده:</p>';
    if (/SamsungBrowser/i.test(UA)) return p + steps(['دوس على <b>≡</b> تحت', 'اختار <b>«إضافة الصفحة إلى»</b> وبعدها <b>«الشاشة الرئيسية»</b>', last]);
    if (/Firefox/i.test(UA)) return p + (android
      ? steps(['دوس على <b>⋮</b>', 'اختار <b>«تثبيت»</b> أو <b>«إضافة إلى الشاشة الرئيسية»</b>', last])
      : steps(['افتح اللينك من <b>Chrome</b> أو <b>Edge</b>', 'ودوس هناك على «ثبّت التطبيق»']));
    if (android) return p + steps(['دوس على الـ٣ نقط <b>⋮</b> فوق', 'اختار <b>«تثبيت التطبيق»</b> أو <b>«إضافة إلى الشاشة الرئيسية»</b>', 'دوس <b>«تثبيت»</b>', last]);
    if (/Edg\//.test(UA)) return p + steps(['دوس على <b>⋯</b> فوق', 'اختار <b>«التطبيقات»</b> وبعدها <b>«تثبيت هذا الموقع كتطبيق»</b>', last]);
    if (/Macintosh/.test(UA) && !/Chrome/.test(UA)) return p + steps(['من قائمة <b>«ملف»</b> فوق', 'اختار <b>«إضافة إلى Dock»</b>', last]);
    return p + steps(['دوس على علامة التثبيت في <b>آخر شريط العنوان</b> فوق', 'أو دوس <b>⋮</b> وابحث عن <b>«تثبيت»</b>', last]);
  }
  function showHow() {
    var h = $('gateHow');
    if (!h) return;
    h.innerHTML = how();
    h.className = 'gflash';
    if (h.scrollIntoView) h.scrollIntoView();
  }
  function tryInstall() {
    if (install(installed)) return;
    // المتصفح ممكن يتأخر كام ثانية لحد ما يجهّز التثبيت
    if (!ios && !inApp && !/Firefox/i.test(UA) && Date.now() - born < 6000) {
      var h = $('gateHow');
      h.className = 'gflash';
      h.innerHTML = '<p>⏳ ثواني، بجهّز التثبيت…</p>';
      setTimeout(function () {
        if (deferred) h.innerHTML = '<p><b>✅ جاهز، دوس «ثبّت التطبيق» تاني.</b></p>';
        else showHow();
      }, 6000 - (Date.now() - born));
      return;
    }
    showHow();
  }
  function installed() {
    var g = $('gate');
    if (!g) return;
    g.innerHTML = '<div class="gbox"><div class="gok">✅</div><h2>التطبيق اتثبّت</h2><p>اقفل الصفحة دي، ودوّر على الأيقونة دي في جهازك وافتح منها:</p><img src="app-192.png" alt=""><p><b>' + info[0] + '</b></p></div>';
  }
  function showGate() {
    if ($('gate')) return;
    var g = el('div');
    g.id = 'gate';
    g.innerHTML = '<div class="gbox"><img src="app-512.png" alt=""><h2>ثبّت التطبيق على جهازك</h2><p><b>' + info[0] + '</b></p>' +
      '<button class="gbtn" id="gateBtn">📲 ثبّت التطبيق</button><div id="gateHow"></div>' +
      '<button class="gskip" id="gateSkip">التطبيق متثبّت عندي أو مش عايز أثبّت ← كمّل</button></div>';
    document.body.appendChild(g);
    $('gateSkip').onclick = function () { g.parentNode.removeChild(g); };
    $('gateBtn').onclick = tryInstall;
  }
  if (!standalone) {
    $('installTxt').textContent = 'دوس على الزرار، ولو ما ثبّتش هيظهر لك طريقة تانية.';
    $('installBtn').textContent = '📲 ثبّت التطبيق';
    $('installBtn').classList.remove('hide');
    $('install').classList.remove('hide');
    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault();
      deferred = e;
    });
    $('installBtn').onclick = function () {
      if (install(installed)) return;
      showGate();
      tryInstall();
    };
    window.addEventListener('appinstalled', function () { $('install').classList.add('hide'); installed(); });
  }

  /* ---------- القفل: كود من مستر شريف، شهر، موبايل واحد. الخادم هو اللي بيتأكد ---------- */
  function deviceId() {
    var d = null;
    try { d = localStorage.getItem('school-device'); } catch (e) {}
    if (!d) {
      var A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', r = new Uint8Array(8), s = '';
      crypto.getRandomValues(r);
      for (var i = 0; i < 8; i++) { s += A.charAt(r[i] % A.length); if (i === 3) s += '-'; }
      d = s;
      try { localStorage.setItem('school-device', d); } catch (e) {}
    }
    return d;
  }
  var DEV = deviceId();
  var act = load('act', null);
  if (act && (act.d !== DEV || !act.c)) act = null;   // تفعيل بالنظام القديم أو لجهاز تاني
  // اللي لسه ما دخلش الكود يشوف شرح التثبيت الأول
  if (!standalone && !act) showGate();
  var WHY = {
    bad: 'الكود ده مش صحيح. انسخه من رسالة مستر شريف زي ما هو (الحروف الكبيرة والصغيرة بتفرق).',
    off: 'مستر شريف قفل التطبيق على الكود ده. كلّمه.',
    taken: 'الكود ده شغال على موبايل تاني. اطلب من مستر شريف كود جديد.',
    old: 'الشهر خلص ⏰ اطلب من مستر شريف كود جديد.'
  };
  // شغال لو الشهر ما خلصش وتاريخ الموبايل ما اترجعش لورا
  function valid() { return !!act && Date.now() < act.until && Date.now() > act.seen - 2 * 86400000; }
  function lockMsg(t) { $('lockMsg').textContent = t || ''; }
  function digits(s) {
    return String(s).replace(/[٠-٩]/g, function (c) { return String(c.charCodeAt(0) - 0x0660); })
      .replace(/[۰-۹]/g, function (c) { return String(c.charCodeAt(0) - 0x06F0); }).replace(/\D/g, '');
  }
  function setWa() {
    var name = $('sname').value.trim();
    var txt = 'السلام عليكم يا مستر شريف' + (name ? '، أنا ' + name : '') + '\nعايز كود لتطبيق ' + info[0];
    $('waBtn').href = 'https://wa.me/' + TEACHER_WA + '?text=' + encodeURIComponent(txt);
  }
  function showLock(msg) {
    if (!$('sname').value) $('sname').value = myName();
    setWa();
    $('lock').classList.remove('hide');
    lockMsg(msg);
  }
  function unlock() {
    $('lock').classList.add('hide');
    if (act && act.n) setName(act.n);
    if (!myName()) askName();
    flush();
    renderNews();
    renderExams();
    renderFeed();
    inbox();
    if (navigator.onLine) update(false);
  }
  function relock(why) {
    act = null;
    save('act', null);
    closeLesson();
    showLock(why);
  }
  function keep(c, j) {
    act = { d: DEV, c: c, n: j.n, until: Date.now() + j.left, seen: Date.now() };
    save('act', act);
    setName(j.n);
  }
  $('sname').oninput = setWa;
  // بيطلّع الكود من أي كلام ملصوق، حتى لو الطالب نسخ الرسالة كلها
  function findCode(text) {
    var w = String(text || '').split(/\s+/);
    for (var i = 0; i < w.length; i++) {
      var c = w[i].replace(/[\u200e\u200f\u2066-\u2069]/g, '');
      if (/^[A-Za-z2-9#$%&*?!]{10}$/.test(c) && /[A-Z]/.test(c) && /[a-z]/.test(c) && /[2-9]/.test(c) && /[#$%&*?!]/.test(c)) return c;
    }
    return '';
  }
  $('code').addEventListener('paste', function (e) {
    var c = findCode(e.clipboardData && e.clipboardData.getData('text'));
    if (c) { e.preventDefault(); $('code').value = c; lockMsg(''); }
  });
  $('pasteBtn').onclick = function () {
    var no = function () { lockMsg('دوس ضغطة طويلة على الخانة واختار «لصق».'); $('code').focus(); };
    if (!navigator.clipboard || !navigator.clipboard.readText) { no(); return; }
    navigator.clipboard.readText().then(function (text) {
      var c = findCode(text);
      if (c) { $('code').value = c; lockMsg('✅ اتلصق. دوس على الزرار اللي تحت.'); }
      else lockMsg('مفيش كود منسوخ. انسخه من رسالة مستر شريف الأول.');
    }, no);
  };
  $('actBtn').onclick = function () {
    var c = $('code').value.replace(/\s/g, '');
    if (c.length < 8) { lockMsg('اكتب الكود كله زي ما مستر شريف بعته.'); return; }
    $('actBtn').disabled = true;
    lockMsg('جاري التأكد من الكود…');
    post({ a: 'use', g: G, d: DEV, c: c }, function (j) {
      $('actBtn').disabled = false;
      if (j && j.ok) { keep(c, j); $('code').value = ''; lockMsg(''); unlock(); }
      else lockMsg((j && WHY[j.e]) || 'مفيش اتصال دلوقتي. افتح النت وجرّب تاني.');
    });
  };
  // كل ما التطبيق يتفتح بالنت بيتأكد إن الكود لسه شغال
  function recheck() {
    if (!act || !navigator.onLine) return;
    var c = act.c;
    post({ a: 'use', g: G, d: DEV, c: c }, function (j) {
      if (!act || act.c !== c) return;
      if (j && j.ok) { keep(c, j); $('lock').classList.add('hide'); }
      else if (j && WHY[j.e]) relock(WHY[j.e]);
    });
  }
  setInterval(function () {
    if (!act) return;
    if (!valid()) relock(WHY.old);
    else if (Date.now() > act.seen) { act.seen = Date.now(); save('act', act); }
  }, 60000);
  /* ---------- اسم الطالب ومتابعة مذاكرته ---------- */
  function myName() { try { return localStorage.getItem('school-name') || ''; } catch (e) { return 'x'; } }
  function setName(n) { try { localStorage.setItem('school-name', String(n).trim().slice(0, 60)); } catch (e) {} }
  function askName() { $('nameCard').classList.remove('hide'); window.scrollTo(0, 0); }
  $('nmBtn').onclick = function () {
    if ($('nm').value.trim().length < 3) { $('nm').focus(); return; }
    setName($('nm').value);
    $('nameCard').classList.add('hide');
  };
  // يبعت اللي اتذاكر من غير نت أول ما النت يرجع (كل درس سطر صغير واحد)
  var sending = false;
  function flush() {
    if (sending || !TRACK_URL || navigator.onLine === false) return;
    var keys = [], i;
    try { for (i = 0; i < localStorage.length; i++) if (/^trk[qp]:/.test(localStorage.key(i))) keys.push(localStorage.key(i)); } catch (e) { return; }
    sending = true;
    (function next() {
      var k = keys.shift();
      if (!k) { sending = false; return; }
      var s = localStorage.getItem(k), r;
      try { r = JSON.parse(s); } catch (e) { localStorage.removeItem(k); return next(); }
      r.n = myName() || r.n;
      var x = new XMLHttpRequest();
      x.open('POST', TRACK_URL, true);
      x.setRequestHeader('Content-Type', 'text/plain;charset=utf-8');
      x.timeout = 30000;
      x.onload = function () {
        try { if (JSON.parse(x.responseText).ok && localStorage.getItem(k) === s) localStorage.removeItem(k); } catch (e) {}
        next();
      };
      x.onerror = x.ontimeout = function () { sending = false; };
      x.send(JSON.stringify({ a: k.indexOf('trkp:') === 0 ? 'parent' : 'save', r: r }));
    })();
  }
  window.addEventListener('online', flush);

  /* ---------- امتحانات وواجب من مستر شريف ---------- */
  var exams = load('exams', []);
  var asking = false;
  function post(body, done) {
    var x = new XMLHttpRequest();
    x.open('POST', TRACK_URL, true);
    x.setRequestHeader('Content-Type', 'text/plain;charset=utf-8');
    x.timeout = 40000;
    x.onload = function () { var j = null; try { j = JSON.parse(x.responseText); } catch (e) {} done(j); };
    x.onerror = x.ontimeout = function () { done(null); };
    x.send(JSON.stringify(body));
  }
  function exName(x) { return (x.kind === 'hw' ? '📚 واجب: ' : '📝 امتحان: ') + x.title; }
  function findExam(id) { return exams.filter(function (x) { return x.id === id; })[0]; }
  function renderExams() {
    var box = $('exams');
    box.innerHTML = '';
    exams.slice().sort(function (a, b) { return b.at - a.at; }).forEach(function (x) {
      var fresh = !x.res && !x.send;
      var b = el('button', 'exbtn' + (fresh ? ' new' : ''));
      b.appendChild(el('b', null, exName(x)));
      b.appendChild(el('span', null, x.res ? 'درجتك ' + x.res.score + ' من ' + x.res.max + (x.res.pending ? ' (والمقالي لسه بيتصحح)' : '')
        : x.send ? '⏳ اتحفظ، وهيتبعت أول ما النت يرجع' : '👈 مستر شريف باعتلك ' + x.n + ' سؤال — دوس وحل'));
      b.onclick = function () { openExam(x.id); };
      box.appendChild(b);
    });
    renderTodo();
  }
  // «📌 مطلوب منك»: الامتحانات اللي لسه ما اتحلتش + مراجعة الحصة الجاية
  function renderTodo() {
    var box = $('todo'), n = exams.filter(function (x) { return !x.res && !x.send; }).length, nw = load('news', null);
    if (nw && Date.now() - nw.at <= 14 * 86400000 && (nw.lessons || []).length + (nw.note ? 1 : 0)) n++;
    box.innerHTML = '';
    if (!n) return;
    var t = el('div', 'todo', '📌 مطلوب منك');
    t.appendChild(el('i', null, ar(n)));
    box.appendChild(t);
  }

  /* ---------- اللي مستر شريف سجّله لابنك: الحصص والغياب والواجب والامتحانات والفلوس ---------- */
  var MON = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var WD = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  function ar(n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.charAt(+d); }); }
  function dayName(d) { var x = new Date(d + 'T12:00:00'); return WD[x.getDay()] + ' ' + ar(x.getDate()) + ' ' + MON[x.getMonth()]; }
  function monName(m) { return MON[+m.slice(5, 7) - 1] + ' ' + ar(m.slice(0, 4)); }
  function feedMonths(f) {
    var out = [], paid = Object.keys(f.pays || {}).sort(), m = f.from;
    if (!m || !f.to) return paid;
    if (paid[0] && paid[0] < m) m = paid[0];
    while (m <= f.to && out.length < 24) {
      out.push(m);
      var y = +m.slice(0, 4), k = +m.slice(5, 7) + 1;
      if (k > 12) { k = 1; y++; }
      m = y + '-' + (k < 10 ? '0' : '') + k;
    }
    return out;
  }
  function attOf(x) { return x.k ? x.k.a : x.c ? 'p' : ''; }
  function chip(x) {
    var a = attOf(x), t = a === 'a' ? '❌ غياب' : a === 'e' ? '🙏 بعذر' : x.k ? x.k.n.split(' + ')[0] : x.c || '';
    var c = el('span', 'fdc', ar(dayName(x.d).split(' ').slice(1).join(' ')) + ': ' + t);
    c.style.background = x.k && x.k.c ? x.k.c : '#eee';
    return c;
  }
  function renderFeed() {
    var box = $('feed'), f = load('feed', null);
    box.innerHTML = '';
    if (!f || !f.ses) return;
    var b = el('button', 'exbtn fd');
    b.appendChild(el('b', null, '📊 متابعة مستر شريف: الحصص والغياب والفلوس'));
    var row = el('div', 'fdrow');
    f.ses.filter(function (x) { return x.c; }).slice(0, 4).forEach(function (x) { row.appendChild(chip(x)); });
    b.appendChild(row);
    b.onclick = openFeed;
    box.appendChild(b);
  }
  function openFeed() {
    var f = load('feed', null);
    if (!f) return;
    var body = sheet('📊 متابعة ' + f.n);
    var card = el('div', 'card');
    var mk = new Date().toISOString().slice(0, 7), here = 0, gone = 0;
    f.ses.forEach(function (x) { if (x.d.slice(0, 7) !== mk || !x.c) return; var a = attOf(x); if (a === 'a' || a === 'e') gone++; else here++; });
    card.appendChild(el('b', null, '👤 ' + f.n + '، ' + f.gn));
    card.appendChild(el('div', null, '📅 الشهر ده: حضر ' + ar(here) + ' حصة، وغاب ' + ar(gone)));
    var hw = f.ses.filter(function (x) { return x.hw; })[0];
    if (hw) card.appendChild(el('div', null, '📝 آخر واجب (' + dayName(hw.d) + '): ' + hw.hw));
    if (f.at) card.appendChild(el('small', null, 'آخر تحديث من مستر شريف: ' + dayName(new Date(f.at).toISOString().slice(0, 10))));
    body.appendChild(card);

    var mo = feedMonths(f);
    if (mo.length && f.fee) {
      var c2 = el('div', 'card');
      c2.appendChild(el('b', null, '💰 الاشتراك (' + ar(f.fee) + ' جنيه في الشهر)'));
      mo.slice().reverse().forEach(function (m) {
        var paid = (f.pays || {})[m] || 0, r = el('div', 'fdm');
        r.appendChild(el('span', null, monName(m)));
        r.appendChild(el('span', null, (f.ex || {})[m] ? '🎁 معفي' : paid >= f.fee ? '✅ مدفوع' : paid ? '🟡 مدفوع ' + ar(paid) + ' من ' + ar(f.fee) : '⏳ لسه'));
        c2.appendChild(r);
      });
      body.appendChild(c2);
    }

    var c3 = el('div', 'card');
    c3.appendChild(el('b', null, '📚 الحصص'));
    f.ses.forEach(function (x) {
      if (!x.c && !x.hw && !x.l && !x.q && !x.sc) return;
      var s = el('div', 'fdses');
      if (x.k && x.k.c) s.style.borderInlineStartColor = x.k.c;
      s.appendChild(el('b', null, dayName(x.d)));
      var a = attOf(x);
      s.appendChild(el('div', null, a === 'a' ? '❌ غايب' : a === 'e' ? '🙏 غايب بعذر' : x.k ? '✅ ' + x.k.n : x.c ? '✅ ' + x.c : '⚪ مش متسجل'));
      if (x.late) s.appendChild(el('div', null, '⏰ اتأخر'));
      if (x.l) s.appendChild(el('small', null, '📖 الدرس: ' + x.l));
      if (x.q) s.appendChild(el('div', null, '🎯 أسئلة الشاشة: ' + ar(x.q[0]) + ' صح من ' + ar(x.q[1])));
      if (x.sc) s.appendChild(el('div', null, '📝 درجة الامتحان: ' + ar(x.sc[0]) + ' من ' + ar(x.sc[1])));
      if (x.hw) s.appendChild(el('small', null, '🏠 الواجب: ' + x.hw));
      c3.appendChild(s);
    });
    body.appendChild(c3);
  }
  // طلب صغير: بينزل أسئلة الامتحان مرة واحدة بس
  function inbox() {
    if (!TRACK_URL || !act || asking || navigator.onLine === false) return;
    asking = true;
    sendAnswers(function () {
      post({ a: 'inbox', g: G, d: DEV, have: exams.filter(function (x) { return x.qs; }).map(function (x) { return x.id; }) }, function (j) {
        asking = false;
        if (!j || !j.ok) return;
        if (j.news !== undefined) { save('news', j.news); renderNews(); }
        if (j.feed) { save('feed', j.feed); renderFeed(); }
        exams = j.exams.map(function (n) {
          var o = findExam(n.id);
          if (o && !n.res) { n.qs = n.qs || o.qs; n.draft = o.draft; n.send = o.send; }
          return n;
        });
        save('exams', exams);
        renderExams();
      });
    });
  }
  function sendAnswers(done) {
    var wait = exams.filter(function (x) { return x.send && !x.res; });
    (function next() {
      var x = wait.shift();
      if (!x) return done();
      post({ a: 'submit', g: G, d: DEV, id: x.id, n: myName(), ans: x.draft }, function (j) {
        if (j && j.ok) { x.res = j.res; delete x.send; delete x.qs; delete x.draft; }
        else if (j && j.e === 'gone') exams.splice(exams.indexOf(x), 1);
        save('exams', exams);
        renderExams();
        if (!$('exam').classList.contains('hide') && $('exam').getAttribute('data-id') === x.id && x.res) openExam(x.id);
        next();
      });
    })();
  }
  function closeExam() { $('exam').classList.add('hide'); renderExams(); }
  function openExam(id) {
    if (!myName()) { askName(); return; }
    var x = findExam(id);
    if (!x) return;
    var o = $('exam'), body = el('div', 'exbody');
    o.setAttribute('data-id', id);
    o.innerHTML = '';
    var bar = el('div', 'vbar'), back = el('button', null, '➡ رجوع');
    back.onclick = closeExam;
    bar.appendChild(back);
    bar.appendChild(el('span', null, exName(x)));
    o.appendChild(bar);
    o.appendChild(body);
    if (x.res) showResult(x, body);
    else if (x.send) body.appendChild(el('div', 'card', '✅ إجاباتك محفوظة، وهتتبعت لمستر شريف أول ما النت يرجع.'));
    else if (x.qs) showQuestions(x, body);
    else body.appendChild(el('div', 'card', 'افتح النت ودوس «تحديث الدروس» عشان الأسئلة تنزل.'));
    o.classList.remove('hide');
    o.scrollTop = 0;
  }
  function showQuestions(x, body) {
    x.draft = x.draft || [];
    var keep = function () { save('exams', exams); };
    body.appendChild(el('div', 'card', 'جاوب براحتك، وإجاباتك بتتحفظ وإنت بتكتب. لما تخلص دوس «سلّم» — وليك محاولة واحدة بس.'));
    x.qs.forEach(function (q, i) {
      var c = el('div', 'card');
      c.appendChild(el('b', null, (i + 1) + '. ' + q.q));
      if (q.t === 'e') {
        var t = el('textarea');
        t.rows = 4;
        t.maxLength = 1500;
        t.placeholder = 'اكتب إجابتك بأسلوبك…';
        t.value = x.draft[i] || '';
        t.oninput = function () { x.draft[i] = t.value; keep(); };
        t.onpaste = t.ondrop = function (e) { e.preventDefault(); };
        c.appendChild(t);
      } else {
        var opts = q.t === 'c' ? q.o.map(function (s, k) { return [s, k]; }) : [['صواب', true], ['خطأ', false]];
        var btns = opts.map(function (op) {
          var b = el('button', 'exopt' + (x.draft[i] === op[1] ? ' on' : ''), op[0]);
          b.onclick = function () {
            x.draft[i] = op[1];
            keep();
            btns.forEach(function (z) { z.className = 'exopt'; });
            b.className = 'exopt on';
          };
          c.appendChild(b);
          return b;
        });
      }
      body.appendChild(c);
    });
    var go = el('button', 'btn', '✅ سلّم لمستر شريف');
    go.onclick = function () {
      var empty = x.qs.filter(function (q, i) { var a = x.draft[i]; return a === undefined || a === null || a === ''; }).length;
      if (!confirm(empty ? 'فيه ' + empty + ' سؤال لسه ما جاوبتوش. تسلّم برضه؟' : 'متأكد إنك خلصت وعايز تسلّم؟')) return;
      for (var i = 0; i < x.qs.length; i++) if (x.draft[i] === undefined) x.draft[i] = null;
      x.send = 1;
      keep();
      openExam(x.id);
      if (TRACK_URL && navigator.onLine !== false) sendAnswers(function () {});
    };
    body.appendChild(go);
  }
  function showResult(x, body) {
    var r = x.res;
    body.appendChild(el('div', 'card exscore', '🏆 درجتك ' + r.score + ' من ' + r.max + (r.pending ? ' — والمقالي لسه بيتصحح، افتح تاني بعدين.' : '')));
    r.items.forEach(function (q, i) {
      var c = el('div', 'card'), mine = q.ans;
      c.appendChild(el('b', null, (i + 1) + '. ' + q.q));
      if (q.t === 'c') mine = mine === null ? 'ما جاوبتش' : q.o[mine];
      if (q.t === 't') mine = mine === null ? 'ما جاوبتش' : mine ? 'صواب' : 'خطأ';
      c.appendChild(el('p', null, 'إجابتك: ' + (mine === '' || mine === null ? 'ما جاوبتش' : mine)));
      if (q.s === undefined) c.appendChild(el('div', 'exwait', '⏳ مستني التصحيح'));
      else c.appendChild(el('div', q.s >= q.m ? 'exgood' : 'exbad', (q.s >= q.m ? '✔ ' : q.s ? '◐ ' : '✖ ') + q.s + ' من ' + q.m));
      if (q.t === 'c' && !q.s) c.appendChild(el('p', null, 'الإجابة الصحيحة: ' + q.o[q.right]));
      if (q.t === 't' && !q.s) c.appendChild(el('p', null, 'الإجابة الصحيحة: ' + (q.right ? 'صواب' : 'خطأ') + (!q.right && q.fix ? ' — ' + q.fix : '')));
      if (q.note) c.appendChild(el('p', null, '💬 مستر شريف: ' + q.note));
      if (q.pts && q.pts.length) c.appendChild(el('p', null, (q.s ? '💡 معلومة زيادة تعرفها: ' : '📖 الإجابة النموذجية: ') + q.pts.join(' • ')));
      body.appendChild(c);
    });
  }
  window.addEventListener('online', inbox);

  /* ---------- إعلان مراجعة الحصة الجاية ---------- */
  function renderNews() {
    var box = $('news'), n = load('news', null);
    box.innerHTML = '';
    // الإعلان القديم (أكتر من أسبوعين) بيختفي لوحده
    if (!n || Date.now() - n.at > 14 * 86400000) return;
    var c = el('div', 'news');
    c.appendChild(el('b', null, '📣 مراجعة الحصة الجاية'));
    (n.lessons || []).forEach(function (name) {
      var l = list.filter(function (x) { return x.name.replace(/\.html?$/i, '') === name; })[0];
      if (!l) { c.appendChild(el('div', null, '📌 ' + name)); return; }
      var b = el('button', 'exopt', '📌 ' + name);
      b.onclick = function () { openLesson(l); };
      c.appendChild(b);
    });
    if (n.note) c.appendChild(el('div', null, n.note));
    box.appendChild(c);
    renderTodo();
  }

  /* ---------- امتحان ولي الأمر ---------- */
  var bank = null;
  var KIND = { c: 'اختيار', t: 'صواب وخطأ', e: 'مقالي' };
  function sheet(titleText) {
    var o = $('exam'), body = el('div', 'exbody'), bar = el('div', 'vbar'), back = el('button', null, '➡ رجوع');
    o.setAttribute('data-id', 'parent');
    o.innerHTML = '';
    back.onclick = closeExam;
    bar.appendChild(back);
    bar.appendChild(el('span', null, titleText));
    o.appendChild(bar);
    o.appendChild(body);
    o.classList.remove('hide');
    o.scrollTop = 0;
    return body;
  }
  function button(body, text, fn, cls) { var b = el('button', cls || 'btn', text); b.onclick = fn; body.appendChild(b); return b; }
  function pinBox(c, hint) {
    var i = el('input', 'pin');
    i.type = 'password';
    i.setAttribute('inputmode', 'numeric');
    i.maxLength = 4;
    i.placeholder = hint;
    c.appendChild(i);
    return i;
  }
  function pin() { try { return localStorage.getItem('school-ppin') || ''; } catch (e) { return ''; } }
  // يتأكد إنه ولي الأمر قبل ما يكمل
  function askPin(why, next) {
    var body = sheet('👨‍👩‍👦 ولي الأمر'), c = el('div', 'card'), msg = el('div', 'status');
    body.appendChild(c);
    if (!pin()) {
      c.appendChild(el('b', null, 'اعمل رقم سري لولي الأمر (٤ أرقام)'));
      c.appendChild(el('p', null, 'عشان ابنك ما يشوفش الإجابات. ما تقولوش لحد.'));
      var a = pinBox(c, 'الرقم'), b = pinBox(c, 'اكتبه تاني');
      c.appendChild(msg);
      button(c, 'حفظ', function () {
        var v = digits(a.value);
        if (v.length !== 4 || v !== digits(b.value)) { msg.textContent = 'اكتب ٤ أرقام، ونفس الرقم في الخانتين.'; return; }
        try { localStorage.setItem('school-ppin', v); } catch (e) {}
        next();
      });
      return;
    }
    c.appendChild(el('b', null, why));
    var p = pinBox(c, 'رقم ولي الأمر');
    c.appendChild(msg);
    button(c, 'دخول', function () {
      if (digits(p.value) === pin()) next(); else msg.textContent = 'الرقم غلط.';
    });
    button(c, 'نسيت الرقم؟', function () {
      var code = prompt('اطلب من مستر شريف كود جديد للطالب، واكتبه هنا:');
      if (!code) return;
      code = code.replace(/\s/g, '');
      if (act && code === act.c) { msg.textContent = 'ده الكود القديم. اطلب من مستر شريف كود جديد.'; return; }
      msg.textContent = 'جاري التأكد…';
      post({ a: 'use', g: G, d: DEV, c: code }, function (j) {
        if (!j || !j.ok) { msg.textContent = (j && WHY[j.e]) || 'مفيش اتصال دلوقتي.'; return; }
        keep(code, j);
        try { localStorage.removeItem('school-ppin'); } catch (e) {}
        askPin(why, next);
      });
    }, 'exopt');
  }
  function openParent() {
    if (!myName()) { askName(); return; }
    var cur = load('pex', null);
    if (!cur) { askPin('اكتب رقم ولي الأمر', setupParent); return; }
    if (cur.done) { askPin('ابنك خلّص. اكتب رقم ولي الأمر عشان تصحح', function () { gradeParent(cur); }); return; }
    var body = sheet('👨‍👩‍👦 امتحان ولي الأمر');
    body.appendChild(el('div', 'card', 'فيه امتحان لسه ما خلصش.'));
    button(body, '✍️ كمّل الحل', function () { solveParent(cur); });
    button(body, '🗑️ إلغاء الامتحان (ولي الأمر)', function () {
      askPin('اكتب رقم ولي الأمر عشان تلغي', function () { save('pex', null); setupParent(); });
    }, 'exopt');
  }
  $('parentBtn').onclick = openParent;

  function setupParent() {
    var body = sheet('👨‍👩‍👦 امتحان جديد');
    if (bank) { chooseParent(body); return; }
    body.appendChild(el('div', 'card', '⏳ بجيب الأسئلة…'));
    fetch('../teacher/bank/' + G + '.json').then(function (r) { if (!r.ok) throw new Error('bank'); return r.json(); }).then(function (j) {
      bank = j;
      if ($('exam').getAttribute('data-id') === 'parent' && !$('exam').classList.contains('hide')) chooseParent(sheet('👨‍👩‍👦 امتحان جديد'));
    }).catch(function () {
      body.innerHTML = '';
      body.appendChild(el('div', 'card', 'افتح النت أول مرة عشان الأسئلة تنزل.'));
    });
  }
  function radio(box, name, items, value, change) {
    var btns = items.map(function (it) {
      var b = el('button', 'exopt' + (it[0] === value ? ' on' : ''), it[1]);
      b.onclick = function () { btns.forEach(function (z) { z.className = 'exopt'; }); b.className = 'exopt on'; change(it[0]); };
      box.appendChild(b);
      return b;
    });
  }
  function check(box, text, on, change) {
    var l = el('label', 'chk'), i = el('input');
    i.type = 'checkbox';
    i.checked = on;
    i.onchange = function () { change(i.checked); };
    l.appendChild(i);
    l.appendChild(document.createTextNode(' ' + text));
    box.appendChild(l);
  }
  function chooseParent(body) {
    var s = { scope: 'l', lessons: {}, unit: 0, way: 'auto', n: 10, picked: {} };
    var c1 = el('div', 'card'), scopeBox = el('div'), c2 = el('div', 'card'), wayBox = el('div'), msg = el('div', 'status');
    c1.appendChild(el('b', null, '١) هتمتحنه في إيه؟'));
    radio(c1, 'scope', [['l', 'دروس أختارها'], ['u', 'وحدة كاملة'], ['a', 'المنهج كله']], s.scope, function (v) { s.scope = v; s.picked = {}; drawScope(); });
    c1.appendChild(scopeBox);
    c2.appendChild(el('b', null, '٢) الأسئلة'));
    radio(c2, 'way', [['auto', 'التطبيق يختار'], ['me', 'أختار الأسئلة بنفسي']], s.way, function (v) { s.way = v; drawWay(); });
    c2.appendChild(wayBox);
    body.appendChild(c1);
    body.appendChild(c2);
    body.appendChild(msg);
    function unitOf(l) { return +String(l.t).split('.')[0] || 0; }
    function chosen() {
      return bank.filter(function (l, i) { return s.scope === 'a' || (s.scope === 'u' ? unitOf(l) === s.unit : !!s.lessons[i]); });
    }
    function drawScope() {
      scopeBox.innerHTML = '';
      if (s.scope === 'l') bank.forEach(function (l, i) {
        check(scopeBox, l.t, !!s.lessons[i], function (v) { if (v) s.lessons[i] = 1; else delete s.lessons[i]; drawWay(); });
      });
      if (s.scope === 'u') {
        var units = [];
        bank.forEach(function (l) { if (units.indexOf(unitOf(l)) < 0) units.push(unitOf(l)); });
        radio(scopeBox, 'unit', units.map(function (u) { return [u, UNITS[u] || ('الوحدة ' + u)]; }), s.unit, function (v) { s.unit = v; drawWay(); });
      }
      drawWay();
    }
    function drawWay() {
      wayBox.innerHTML = '';
      if (s.way === 'auto') {
        wayBox.appendChild(el('p', null, 'كام سؤال؟'));
        radio(wayBox, 'n', [[5, '٥ أسئلة'], [10, '١٠ أسئلة'], [20, '٢٠ سؤال']], s.n, function (v) { s.n = v; });
        return;
      }
      var ls = chosen();
      if (!ls.length) { wayBox.appendChild(el('p', null, 'اختار الدروس الأول.')); return; }
      ls.forEach(function (l) {
        var d = el('details'), made = false;
        d.appendChild(el('summary', null, '📂 ' + l.t));
        // الأسئلة بتترسم لما الدرس يتفتح بس (عشان الموبايلات الضعيفة)
        var draw = function () {
          if (made) return;
          made = true;
          l.q.forEach(function (q, k) {
            var key = l.t + '|' + k;
            check(d, '(' + KIND[q[0]] + ') ' + q[1], !!s.picked[key], function (v) { if (v) s.picked[key] = q; else delete s.picked[key]; });
          });
        };
        d.firstChild.onclick = draw;
        d.ontoggle = draw;
        wayBox.appendChild(d);
      });
    }
    drawScope();
    button(body, '▶ ابدأ، وادّي التليفون لابنك', function () {
      var ls = chosen(), qs = [];
      if (!ls.length) { msg.textContent = 'اختار الدروس أو الوحدة الأول.'; return; }
      if (s.way === 'me') qs = Object.keys(s.picked).filter(function (k) {
        return ls.some(function (l) { return k.indexOf(l.t + '|') === 0; });
      }).map(function (k) { return s.picked[k]; });
      else qs = pickAuto(ls, s.n);
      if (!qs.length) { msg.textContent = 'اختار أسئلة الأول.'; return; }
      var cur = {
        id: Date.now().toString(36),
        title: s.scope === 'a' ? 'المنهج كله' : s.scope === 'u' ? (UNITS[s.unit] || 'الوحدة ' + s.unit) : ls.length === 1 ? ls[0].t : ls.length + ' دروس',
        qs: qs, ans: []
      };
      save('pex', cur);
      solveParent(cur);
    });
  }
  function mix(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; }
    return a;
  }
  // تقريبًا ٤ اختيار و٣ صواب وخطأ و٣ مقالي من كل ١٠
  function pickAuto(ls, n) {
    var all = { c: [], t: [], e: [] };
    ls.forEach(function (l) { l.q.forEach(function (q) { all[q[0]].push(q); }); });
    var c = mix(all.c), tf = mix(all.t), e = mix(all.e);
    var res = c.splice(0, Math.round(n * 0.4)).concat(tf.splice(0, Math.round(n * 0.3)));
    res = res.concat(e.splice(0, n - res.length));
    return res.concat(mix(c.concat(tf, e)).slice(0, n - res.length));
  }
  function solveParent(cur) {
    var body = sheet('✍️ حل الأسئلة');
    var keep = function () { save('pex', cur); };
    body.appendChild(el('div', 'card', 'جاوب لوحدك من غير ما تبص في الدرس. ولما تخلص دوس «خلصت».'));
    cur.qs.forEach(function (q, i) {
      var c = el('div', 'card');
      c.appendChild(el('b', null, (i + 1) + '. ' + q[1]));
      if (q[0] === 'e') {
        var ta = el('textarea');
        ta.rows = 4;
        ta.maxLength = 1500;
        ta.placeholder = 'اكتب إجابتك بأسلوبك…';
        ta.value = cur.ans[i] || '';
        ta.oninput = function () { cur.ans[i] = ta.value; keep(); };
        ta.onpaste = ta.ondrop = function (e) { e.preventDefault(); };
        c.appendChild(ta);
      } else {
        var opts = q[0] === 'c' ? q[2].map(function (x, k) { return [k, x]; }) : [[true, 'صواب'], [false, 'خطأ']];
        radio(c, 'a' + i, opts, cur.ans[i], function (v) { cur.ans[i] = v; keep(); });
      }
      body.appendChild(c);
    });
    button(body, '✅ خلصت', function () {
      if (!confirm('متأكد إنك خلصت؟ مش هتعرف تغيّر بعدها.')) return;
      cur.done = 1;
      keep();
      askPin('برافو! سلّم التليفون لولي الأمر', function () { gradeParent(cur); });
    });
  }
  function said(q, a) {
    if (a === undefined || a === null || a === '') return 'ما جاوبش';
    return q[0] === 'c' ? q[2][a] : q[0] === 't' ? (a ? 'صواب' : 'خطأ') : a;
  }
  function gradeParent(cur) {
    var body = sheet('✔ تصحيح ولي الأمر'), marks = [], msg = el('div', 'status');
    body.appendChild(el('div', 'card', 'الاختياري والصواب والخطأ اتصححوا لوحدهم. المقالي صححه إنت: لو كتب المعنى صح ولو بأسلوبه تبقى كاملة، ولو الإجابة ٣ نقط أو أكتر تكفي نقطتين.'));
    cur.qs.forEach(function (q, i) {
      var c = el('div', 'card');
      c.appendChild(el('b', null, (i + 1) + '. ' + q[1]));
      c.appendChild(el('p', null, 'إجابته: ' + said(q, cur.ans[i])));
      if (q[0] === 'e') {
        c.appendChild(el('p', null, '📖 الإجابة النموذجية: ' + q[2].join(' • ')));
        if (!cur.ans[i] || !String(cur.ans[i]).trim()) marks[i] = 0;
        else radio(c, 'm' + i, [[2, '✔ كاملة (٢)'], [1, '◐ نصف (١)'], [0, '✖ صفر']], undefined, function (v) { marks[i] = v; });
      } else {
        var right = q[0] === 'c' ? cur.ans[i] === q[3] : cur.ans[i] === q[2];
        marks[i] = right ? 1 : 0;
        c.appendChild(el('div', right ? 'exgood' : 'exbad', right ? '✔ صح' : '✖ غلط'));
        if (!right) c.appendChild(el('p', null, 'الصح: ' + (q[0] === 'c' ? q[2][q[3]] : (q[2] ? 'صواب' : 'خطأ' + (q[3] ? ' — ' + q[3] : '')))));
      }
      body.appendChild(c);
    });
    body.appendChild(msg);
    button(body, '🏆 اعتمد النتيجة', function () {
      var score = 0, max = 0;
      for (var i = 0; i < cur.qs.length; i++) {
        if (marks[i] === undefined) { msg.textContent = 'صحح السؤال رقم ' + (i + 1) + ' الأول.'; return; }
        score += marks[i];
        max += cur.qs[i][0] === 'e' ? 2 : 1;
      }
      var r = { id: cur.id, g: G, d: DEV, n: myName(), title: cur.title, score: score, max: max, at: Date.now() };
      try { localStorage.setItem('trkp:' + cur.id, JSON.stringify(r)); } catch (e) {}
      save('pex', null);
      flush();
      var end = sheet('🏆 النتيجة');
      end.appendChild(el('div', 'card exscore', 'النتيجة: ' + score + ' من ' + max));
      end.appendChild(el('div', 'card', (score >= max * 0.85 ? '🌟 ممتاز! شجّعه.' : score >= max * 0.6 ? '👍 كويس، راجعوا الأسئلة اللي غلط فيها.' : '💪 محتاج يذاكر الجزء ده تاني، وهيبقى أحسن.') + ' النتيجة هتوصل لمستر شريف.'));
      button(end, 'تمام', closeExam);
    });
  }

  /* ---------- تشغيل ---------- */
  render();
  if (window.caches && list.length) {
    caches.open(CACHE).then(function (c) {
      return Promise.all(list.map(function (l) {
        return c.match(lessonUrl(l.name)).then(function (m) { if (!m) l.ok = false; });
      }));
    }).then(render).catch(function () {});
  }
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }
  if (valid()) { unlock(); recheck(); } else if (act) { showLock(WHY.old); recheck(); } else showLock();
})();

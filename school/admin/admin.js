/* تطبيق المالك — مستر شريف حشيش
   - إصدار رقم سري لكل جهاز طالب (بيتحسب في لحظتها من غير نت ومن غير مفتاح GitHub)
   - ربط مع «طلابي»: أسماء وأرقام الطلبة بتتقرا من نفس الموبايل (نفس الموقع) ← بعت لينك التطبيق والرقم بضغطة
   - رفع/حذف الدروس وإلغاء رقم: بمفتاح GitHub الخاص بمستر شريف (محفوظ على موبايله بس)
   بيانات الطلبة (الأسماء) محفوظة على موبايل مستر شريف بس، ومفيش أسماء بتترفع على GitHub. */
(function () {
  'use strict';

  var OWNER = 'rahuqhasna-debug';
  var REPO = 'rahuqhasna-debug.github.io';
  var ROOT = 'school';
  var SITE = 'https://' + OWNER + '.github.io/' + ROOT + '/';
  var API = 'https://api.github.com/repos/' + OWNER + '/' + REPO;
  var SECRET = '98ccb47d862b6330ee502f321e9002fe';   // لازم يطابق اللي في app.js
  var TOKEN_URL = 'https://github.com/settings/personal-access-tokens/new?name=' + encodeURIComponent('مستر شريف') +
    '&target_name=' + OWNER + '&expires_in=365&contents=write';

  var GRADES = [
    ['g4', 'الصف الرابع', 'رابعة'],
    ['g5', 'الصف الخامس', 'خامسة'],
    ['g6', 'الصف السادس', 'سادسة'],
    ['m1', 'الأول الإعدادي', 'أولى إعدادي'],
    ['m2', 'الثاني الإعدادي', 'تانية إعدادي'],
    ['m3', 'الثالث الإعدادي', 'تالتة إعدادي'],
    ['s1', 'الأول الثانوي', 'أولى ثانوي']
  ];

  var KEY = 'school-admin';
  var st = (function () { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })();
  st.students = st.students || [];
  st.inv = st.inv || {};
  st.g = st.g || 'g4';
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function gInfo(g) { for (var i = 0; i < GRADES.length; i++) if (GRADES[i][0] === g) return GRADES[i]; return GRADES[0]; }
  function isGrade(g) { return GRADES.some(function (x) { return x[0] === g; }); }
  function msg(id, t, bad) { var m = $(id); m.textContent = t || ''; m.className = 'status' + (bad ? ' bad' : ''); }
  function fmtDate(t) { var d = new Date(t); return d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear(); }

  /* ---------- حسابات الرقم السري ---------- */
  function sha(text) {
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)).then(function (b) {
      return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('').slice(0, 32);
    });
  }
  function hmacCode(g, dev) {
    var enc = new TextEncoder();
    return crypto.subtle.importKey('raw', enc.encode(SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
      .then(function (k) { return crypto.subtle.sign('HMAC', k, enc.encode(g + ':' + dev)); })
      .then(function (sig) { return String(100000 + new DataView(sig).getUint32(0) % 900000); });
  }
  function normDev(s) {
    var t = String(s).toUpperCase().replace(/[^A-Z0-9]/g, '');
    return t.length === 8 ? t.slice(0, 4) + '-' + t.slice(4) : null;
  }

  /* ---------- GitHub (للدروس وللإلغاء بس) ---------- */
  function encPath(p) { return p.split('/').map(encodeURIComponent).join('/'); }
  function gh(method, path, body) {
    return fetch(API + '/contents/' + encPath(path) + (method === 'GET' ? '?ref=main&t=' + Date.now() : ''), {
      method: method,
      cache: 'no-store',
      headers: { Authorization: 'Bearer ' + st.token, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined
    }).then(function (r) {
      if (r.status === 404 && method === 'GET') return null;
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok) { var e = new Error(j.message || ('HTTP ' + r.status)); e.status = r.status; throw e; }
        return j;
      });
    });
  }
  function b64(u8) {
    var s = '', CH = 0x8000;
    for (var i = 0; i < u8.length; i += CH) s += String.fromCharCode.apply(null, u8.subarray(i, i + CH));
    return btoa(s);
  }
  function unb64(s) {
    var bin = atob(String(s).replace(/\s/g, '')), u = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return u;
  }
  function errText(e) {
    if (!navigator.onLine) return 'مفيش نت.';
    if (e && e.status === 401) return 'المفتاح ماتقبلش. غالبًا اتنسخ ناقص أو منتهي. لازم يبدأ بـ github_pat_ ويبقى طويل. اعمل واحد جديد من «الإعدادات».';
    if (e && e.status === 403) return 'المفتاح صلاحياته ناقصة. لازم Contents: Read and write على الريبو rahuqhasna-debug.github.io.';
    if (e && e.status === 409) return 'حصل تعارض، جرّب تاني.';
    return 'حصلت مشكلة: ' + ((e && e.message) || 'غير معروفة');
  }
  function needToken(why) {
    if (st.token) return false;
    showTab('set');
    msg('setMsg', (why || 'ده') + ' محتاج مفتاح GitHub. اعمله مرة واحدة من الزرار اللي تحت.', true);
    return true;
  }

  /* devices.json: {"revoked": [بصمة جهاز, ...]} — نقرا ونعدّل ونحفظ، ولو حصل تعارض نعيد */
  function editRevoked(g, fn, tries) {
    var path = ROOT + '/' + g + '/devices.json';
    return gh('GET', path).then(function (f) {
      var data = {};
      if (f && f.content) { try { data = JSON.parse(new TextDecoder().decode(unb64(f.content))) || {}; } catch (e) {} }
      data.revoked = data.revoked || [];
      fn(data);
      var body = { message: 'إلغاء/إرجاع جهاز ' + g, content: b64(new TextEncoder().encode(JSON.stringify(data) + '\n')), branch: 'main' };
      if (f && f.sha) body.sha = f.sha;
      return gh('PUT', path, body);
    }).catch(function (e) {
      if ((tries || 0) < 2 && (e.status === 409 || e.status === 422)) return editRevoked(g, fn, (tries || 0) + 1);
      throw e;
    });
  }

  /* ---------- «طلابي»: نفس الموقع ← نفس تخزين الموبايل ---------- */
  function nz(s) {
    return String(s || '').replace(/[٠-٩]/g, function (c) { return String(c.charCodeAt(0) - 0x0660); })
      .replace(/[ً-ْـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/\s+/g, ' ').trim().toLowerCase();
  }
  function gradeOfGroup(g) {
    var n = nz(g.name);
    if (/اعداد/.test(n) || g.stage === 'm') {
      if (/اول|\b1\b/.test(n)) return 'm1';
      if (/تاني|ثاني|\b2\b/.test(n)) return 'm2';
      if (/تالت|ثالث|\b3\b/.test(n)) return 'm3';
      return '';
    }
    if (/ثانو|تانو/.test(n) || g.stage === 's') return /اول|\b1\b/.test(n) ? 's1' : '';
    if (/رابع|\b4\b/.test(n)) return 'g4';
    if (/خامس|\b5\b/.test(n)) return 'g5';
    if (/سادس|\b6\b/.test(n)) return 'g6';
    return '';
  }
  var tl = null;
  function tlaby(fresh) {
    if (tl && !fresh) return tl;
    var d = null;
    try { d = JSON.parse(localStorage.getItem('tlaby-db-v1') || 'null'); } catch (e) {}
    var out = [];
    if (d && Array.isArray(d.students)) {
      var gm = {};
      (d.groups || []).forEach(function (g) { gm[g.id] = g; });
      d.students.forEach(function (s) {
        var g = gm[s.gid];
        out.push({ id: s.id, name: s.name || '', n: nz(s.name), phone: /^\d{10,15}$/.test(s.phone || '') ? s.phone : '', gname: g ? g.name : '', g: g ? gradeOfGroup(g) : '' });
      });
    }
    tl = out;
    return out;
  }
  function waTo(phone, text) { return 'https://wa.me/' + (phone || '') + '?text=' + encodeURIComponent(text); }

  /* ---------- الواجهة ---------- */
  document.body.innerHTML =
    '<header><div class="h1">🛠 إدارة مستر شريف</div><div class="h2">التحكم في تطبيقات الطلبة</div></header>' +
    '<div class="grades" id="grades"></div>' +
    '<nav><button data-t="stu">🔑 الطلبة</button><button data-t="les">📚 الدروس</button><button data-t="set">⚙️ الإعدادات</button></nav>' +
    '<main>' +
    '<section id="t-stu">' +
      '<div class="card"><b>طالب جديد</b>' +
        '<p class="hint">الطالب بيبعتلك «كود جهازه» من التطبيق على واتساب (ومعاه لينك: افتحه وهيطلعلك الرقم). أو اكتب الاسم والكود هنا.</p>' +
        '<input id="nName" placeholder="اسم الطالب (أول حرفين وهتلاقيه من طلابي)" autocomplete="off">' +
        '<div id="nSug"></div>' +
        '<input id="nDev" class="ltr" placeholder="كود الجهاز مثل: AB3K-7QXM" autocomplete="off">' +
        '<button id="nBtn" class="btn">إصدار رقم سري</button>' +
        '<div id="nMsg" class="status"></div><div id="nOut"></div></div>' +
      '<div class="card" id="tlCard"><div class="row"><b id="tlHead">طلاب طلابي</b></div>' +
        '<p class="hint" id="tlHint"></p>' +
        '<input id="tlFind" placeholder="🔎 دوّر في طلاب الصف ده">' +
        '<div id="tlList"></div></div>' +
      '<div class="row"><b>الأجهزة اللي واخدة رقم</b></div>' +
      '<input id="sFind" placeholder="🔎 دوّر على طالب">' +
      '<div id="sList"></div>' +
    '</section>' +
    '<section id="t-les" class="hide">' +
      '<div class="card"><b>رابط التطبيق للطلبة</b><div id="appLink" class="link ltr"></div>' +
        '<button id="copyLink" class="btn ghost">📋 نسخ الرابط</button></div>' +
      '<div class="card"><b>رفع درس</b>' +
        '<p class="hint">اختار ملف الدرس (HTML). اسم الدرس = اسم الملف، وللترتيب ابدأه برقم (مثال: 01 النشاط الزراعي).</p>' +
        '<input id="lFile" type="file" accept=".html,.htm,text/html" multiple>' +
        '<input id="lName" placeholder="اسم الدرس (اختياري — لو فاضي ياخد اسم الملف)">' +
        '<button id="lBtn" class="btn">⬆️ رفع</button><div id="lMsg" class="status"></div></div>' +
      '<div class="row"><b>الدروس المرفوعة</b><button id="lRef" class="mini">🔄</button></div>' +
      '<div id="lList"></div>' +
    '</section>' +
    '<section id="t-set" class="hide">' +
      '<div class="card"><b>مفتاح GitHub</b>' +
        '<p class="hint">إصدار الأرقام السرية وإرسال اللينكات <b>مش محتاجين مفتاح</b>. المفتاح محتاجه بس لرفع الدروس من الموبايل وإلغاء رقم. بيتحفظ على الموبايل ده بس. ماتبعتهوش لحد.</p>' +
        '<a id="mkTok" class="btn ghost" target="_blank" rel="noopener">١) اعمل المفتاح (الصفحة بتتملا لوحدها)</a>' +
        '<p class="hint">في الصفحة دي: اختار المستودع <b>rahuqhasna-debug.github.io</b> ودوس <b>Generate token</b> ثم انسخ المفتاح فورًا.</p>' +
        '<input id="tok" type="password" class="ltr" placeholder="٢) الصق المفتاح هنا (github_pat_...)" autocomplete="off">' +
        '<button id="tokBtn" class="btn">حفظ وتجربة</button><div id="setMsg" class="status"></div></div>' +
      '<div class="card"><b>نسخة احتياطية لأسماء الطلبة</b>' +
        '<p class="hint">الأسماء محفوظة على الموبايل ده بس. خد نسخة احتياطية كل فترة، ولو غيّرت الموبايل رجّعها.</p>' +
        '<button id="bkOut" class="btn ghost">⬇️ حفظ نسخة</button>' +
        '<input id="bkIn" type="file" accept=".json,application/json"><div id="bkMsg" class="status"></div></div>' +
    '</section>' +
    '</main>';

  function drawGrades() {
    var box = $('grades');
    box.innerHTML = '';
    GRADES.forEach(function (g) {
      var b = el('button', g[0] === st.g ? 'on' : '', g[2]);
      b.onclick = function () { st.g = g[0]; persist(); drawGrades(); drawStudents(); drawTlaby(); drawLessonsHead(); loadLessons(); };
      box.appendChild(b);
    });
  }

  var curTab = 'stu';
  function showTab(t) {
    curTab = t;
    ['stu', 'les', 'set'].forEach(function (x) { $('t-' + x).classList.toggle('hide', x !== t); });
    Array.prototype.forEach.call(document.querySelectorAll('nav button'), function (b) { b.classList.toggle('on', b.getAttribute('data-t') === t); });
    if (t === 'les') loadLessons();
    if (t === 'stu') drawTlaby();
  }
  Array.prototype.forEach.call(document.querySelectorAll('nav button'), function (b) {
    b.onclick = function () { showTab(b.getAttribute('data-t')); };
  });

  /* ---------- الرسايل ---------- */
  function codeMsg(s) {
    return 'تطبيق مستر شريف — ' + gInfo(s.g)[1] + '\n' +
      (s.name ? 'الطالب: ' + s.name + '\n' : '') +
      'الرقم السري: ' + s.code + '\n' +
      'اكتبه في التطبيق ودوس «فتح التطبيق». الرقم ده بيفتح موبايلك ده بس (كود جهازك: ' + s.dev + ').';
  }
  function inviteMsg(g, name) {
    return 'السلام عليكم 🌷\nتطبيق دروس مستر شريف حشيش — ' + gInfo(g)[1] + ' 📚' + (name ? '\nالطالب: ' + name : '') + '\n\n' +
      '١) افتح اللينك ده من جوجل كروم: ' + SITE + g + '/\n' +
      '٢) دوس على الـ٣ نقط ⋮ فوق واختار «تثبيت التطبيق»\n' +
      '٣) افتح التطبيق من الأيقونة، ودوس «ابعت الكود لمستر شريف على واتساب» وهيجيلك الرقم السري.';
  }
  function shareBtns(s, box) {
    var r = el('div', 'acts');
    var c = el('button', 'mini', '📋 نسخ');
    c.onclick = function () { copy(codeMsg(s), c); };
    var w = el('a', 'mini wa', s.phone ? 'واتساب للطالب' : 'واتساب');
    w.href = waTo(s.phone, codeMsg(s));
    w.target = '_blank'; w.rel = 'noopener';
    r.appendChild(c); r.appendChild(w);
    box.appendChild(r);
    return r;
  }
  function copy(text, btn) {
    var done = function () { var o = btn.textContent; btn.textContent = '✔ اتنسخ'; setTimeout(function () { btn.textContent = o; }, 1500); };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () { prompt('انسخ:', text); });
    else prompt('انسخ:', text);
  }

  /* ---------- اختيار الطالب من طلابي ---------- */
  var picked = null;   // {id,name,phone,...}
  function suggest() {
    var box = $('nSug'), q = nz($('nName').value);
    box.innerHTML = '';
    picked = null;
    if (q.length < 2) return;
    var all = tlaby();
    var hits = all.filter(function (s) { return s.n.indexOf(q) >= 0; });
    hits.sort(function (a, b) { return (b.g === st.g) - (a.g === st.g); });
    hits.slice(0, 6).forEach(function (s) {
      var b = el('button', 'mini sug', s.name + (s.gname ? ' — ' + s.gname : ''));
      b.type = 'button';
      b.onclick = function () {
        picked = s; $('nName').value = s.name; box.innerHTML = '';
        if (s.g && s.g !== st.g) { st.g = s.g; persist(); drawGrades(); drawStudents(); drawTlaby(); drawLessonsHead(); }
        box.appendChild(el('div', 'meta', '✔ من طلابي' + (s.phone ? ' • رقمه موجود (' + s.phone.replace(/^20/, '0') + ')' : ' • مفيش رقم ليه')));
      };
      box.appendChild(b);
    });
  }
  $('nName').oninput = suggest;

  function matchByName(name, g) {
    var q = nz(name); if (!q) return null;
    var hit = tlaby().filter(function (s) { return s.n === q && (!s.g || s.g === g); });
    return hit.length === 1 ? hit[0] : null;
  }

  /* ---------- إصدار الرقم ---------- */
  function showIssued(s, note) {
    $('nOut').innerHTML = '';
    msg('nMsg', note || '✔ الرقم جاهز. ابعته للطالب:');
    $('nOut').appendChild(el('div', 'code', s.code));
    shareBtns(s, $('nOut'));
  }
  function issue(g, name, dev, link) {
    var old = st.students.filter(function (s) { return s.g === g && s.dev === dev; })[0];
    if (old && old.off) {
      $('nOut').innerHTML = '';
      msg('nMsg', 'الجهاز ده ملغي (' + (old.name || 'من غير اسم') + '). لو عايز ترجّعه دوس «↩️ رجّعه» من القايمة تحت.', true);
      return Promise.resolve();
    }
    return hmacCode(g, dev).then(function (code) {
      if (old) {
        if (name && !old.name) old.name = name;
        if (link && link.id && !old.tid) { old.tid = link.id; old.phone = link.phone; }
        persist(); drawStudents(); drawTlaby();
        showIssued(old, old.name ? 'الجهاز ده واخد رقم قبل كده (' + old.name + '). ده نفس الرقم:' : 'الجهاز ده واخد رقم قبل كده. ده نفس الرقم:');
        return;
      }
      var s = { g: g, name: name, dev: dev, code: code, t: Date.now() };
      if (link && link.id) { s.tid = link.id; s.phone = link.phone; if (!s.name) s.name = link.name; }
      st.students.unshift(s); persist();
      showIssued(s);
      $('nName').value = ''; $('nDev').value = ''; $('nSug').innerHTML = ''; picked = null;
      drawStudents(); drawTlaby();
    });
  }
  $('nBtn').onclick = function () {
    var name = $('nName').value.trim();
    var dev = normDev($('nDev').value);
    $('nOut').innerHTML = '';
    if (!dev) { msg('nMsg', 'كود الجهاز ٨ حروف وأرقام (زي AB3K-7QXM). اتأكد منه.', true); return; }
    var link = picked || matchByName(name, st.g);
    issue(st.g, name, dev, link).catch(function (e) { msg('nMsg', errText(e), true); });
  };

  /* ---------- طلاب طلابي: مين فعّل ومين لسه ---------- */
  function activeOf(s) {
    return st.students.filter(function (x) { return x.g === s.g && !x.off && (x.tid === s.id || (x.name && nz(x.name) === s.n)); })[0] || null;
  }
  function drawTlaby() {
    var all = tlaby(true), box = $('tlList'), q = nz($('tlFind').value);
    var mine = all.filter(function (s) { return s.g === st.g; });
    box.innerHTML = '';
    $('tlHead').textContent = 'طلاب طلابي — ' + gInfo(st.g)[2];
    if (!all.length) {
      $('tlHint').textContent = 'مفيش طلبة ظاهرين. افتح تطبيق «طلابي» مرة على نفس الموبايل (وفي نفس كروم) وارجع هنا، وهتظهر أسماؤهم وأرقام أولياء الأمور.';
      $('tlFind').classList.add('hide'); return;
    }
    $('tlFind').classList.remove('hide');
    var act = mine.filter(activeOf).length, inv = mine.filter(function (s) { return !activeOf(s) && st.inv[s.id]; }).length;
    $('tlHint').textContent = mine.length
      ? mine.length + ' طالب في الصف ده: ✅ فعّل ' + act + ' • 📨 اتبعتله اللينك ' + inv + ' • ⏳ لسه ' + (mine.length - act - inv) + '. دوس «📨 ابعتله اللينك» عشان يوصله التطبيق على واتساب.'
      : 'مفيش مجموعة في طلابي اسمها فيه «' + gInfo(st.g)[2] + '». (اسم المجموعة لازم فيه رابعة/خامسة/سادسة أو أولى إعدادي… إلخ)';
    var rows = mine.filter(function (s) { return !q || s.n.indexOf(q) >= 0; });
    rows.sort(function (a, b) { return (!!activeOf(a) - !!activeOf(b)) || (!!st.inv[a.id] - !!st.inv[b.id]) || a.name.localeCompare(b.name, 'ar'); });
    rows.slice(0, 60).forEach(function (s) {
      var a = activeOf(s), c = el('div', 'card stu' + (a ? ' done' : ''));
      c.appendChild(el('b', '', s.name + (a ? ' — ✅ فعّل' : st.inv[s.id] ? ' — 📨 اتبعتله' : '')));
      c.appendChild(el('div', 'meta', s.gname + (s.phone ? ' • ' + s.phone.replace(/^20/, '0') : ' • مفيش رقم')));
      if (!a) {
        var r = el('div', 'acts');
        var w = el('a', 'mini wa', s.phone ? '📨 ابعتله اللينك' : '📨 ابعت اللينك (اختار الرقم)');
        w.href = waTo(s.phone, inviteMsg(s.g, s.name)); w.target = '_blank'; w.rel = 'noopener';
        w.onclick = function () { st.inv[s.id] = Date.now(); persist(); setTimeout(drawTlaby, 400); };
        r.appendChild(w); c.appendChild(r);
      }
      box.appendChild(c);
    });
    if (rows.length > 60) box.appendChild(el('div', 'meta', 'ظاهر أول ٦٠ — اكتب في البحث عشان تلاقي الباقي.'));
  }
  $('tlFind').oninput = drawTlaby;

  /* ---------- الأجهزة المفعّلة ---------- */
  function drawStudents() {
    var box = $('sList'), q = $('sFind').value.trim();
    box.innerHTML = '';
    var list = st.students.filter(function (s) {
      return s.g === st.g && (!q || (s.name || '').indexOf(q) >= 0 || s.dev.indexOf(q.toUpperCase()) >= 0 || s.code.indexOf(q) >= 0);
    });
    var on = list.filter(function (s) { return !s.off; }).length;
    box.appendChild(el('div', 'row', 'المفعّلة: ' + on + (list.length > on ? ' — الملغية: ' + (list.length - on) : '')));
    list.forEach(function (s) {
      var c = el('div', 'card stu' + (s.off ? ' off' : ''));
      c.appendChild(el('b', '', (s.name || 'من غير اسم') + (s.off ? ' — ملغي' : '')));
      c.appendChild(el('div', 'meta', 'الجهاز: ' + s.dev + ' • الرقم: ' + s.code + ' • ' + fmtDate(s.t)));
      if (!s.off) {
        var r = shareBtns(s, c);
        var x = el('button', 'mini bad', '⛔ إلغاء');
        x.onclick = function () { revoke(s, x); };
        r.appendChild(x);
      } else {
        var rr = el('div', 'acts'), b = el('button', 'mini', '↩️ رجّعه');
        b.onclick = function () { restore(s, b); };
        rr.appendChild(b); c.appendChild(rr);
      }
      box.appendChild(c);
    });
  }
  $('sFind').oninput = drawStudents;

  function revoke(s, btn) {
    if (needToken('إلغاء رقم')) return;
    if (!confirm('إلغاء الرقم السري بتاع ' + (s.name || s.dev) + '؟\nالتطبيق هيتقفل عنده أول ما يفتحه بالنت.')) return;
    btn.disabled = true;
    sha(s.g + ':' + s.dev).then(function (h) {
      return editRevoked(s.g, function (d) { if (d.revoked.indexOf(h) < 0) d.revoked.push(h); });
    }).then(function () { s.off = Date.now(); persist(); drawStudents(); drawTlaby(); })
      .catch(function (e) { alert(errText(e)); btn.disabled = false; });
  }
  function restore(s, btn) {
    if (needToken('إرجاع رقم')) return;
    btn.disabled = true;
    sha(s.g + ':' + s.dev).then(function (h) {
      return editRevoked(s.g, function (d) { d.revoked = d.revoked.filter(function (k) { return k !== h; }); });
    }).then(function () { delete s.off; persist(); drawStudents(); drawTlaby(); })
      .catch(function (e) { alert(errText(e)); btn.disabled = false; });
  }

  /* ---------- الدروس ---------- */
  function lessonsDir() { return ROOT + '/' + st.g + '/lessons'; }
  function drawLessonsHead() { $('appLink').textContent = SITE + st.g + '/'; }
  $('copyLink').onclick = function () { copy(SITE + st.g + '/', $('copyLink')); };

  function loadLessons() {
    var box = $('lList');
    if (curTab !== 'les') return;
    if (!st.token) { box.innerHTML = ''; box.appendChild(el('div', 'empty', 'رفع الدروس من الموبايل محتاج مفتاح GitHub (من «الإعدادات»).')); return; }
    box.innerHTML = '';
    box.appendChild(el('div', 'empty', 'جاري التحميل…'));
    gh('GET', lessonsDir()).then(function (arr) {
      box.innerHTML = '';
      var files = (arr || []).filter(function (f) { return f.type === 'file' && /\.html?$/i.test(f.name); })
        .sort(function (a, b) { return a.name.localeCompare(b.name, 'ar', { numeric: true }); });
      if (!files.length) { box.appendChild(el('div', 'empty', 'لسه مفيش دروس في الصف ده.')); return; }
      files.forEach(function (f) {
        var c = el('div', 'card les');
        c.appendChild(el('b', '', f.name.replace(/\.html?$/i, '')));
        c.appendChild(el('div', 'meta', (f.size / 1024 / 1024).toFixed(1) + ' ميجا'));
        var d = el('button', 'mini bad', '🗑 حذف');
        d.onclick = function () {
          if (!confirm('حذف درس «' + f.name + '»؟\nهيختفي من عند الطلبة مع التحديث.')) return;
          d.disabled = true;
          gh('DELETE', f.path, { message: 'حذف درس', sha: f.sha, branch: 'main' })
            .then(loadLessons).catch(function (e) { alert(errText(e)); d.disabled = false; });
        };
        var a = el('div', 'acts'); a.appendChild(d); c.appendChild(a);
        box.appendChild(c);
      });
    }).catch(function (e) { box.innerHTML = ''; box.appendChild(el('div', 'empty', errText(e))); });
  }
  $('lRef').onclick = loadLessons;

  function readFile(f) {
    return new Promise(function (ok, no) {
      var r = new FileReader();
      r.onload = function () { ok(new Uint8Array(r.result)); };
      r.onerror = no;
      r.readAsArrayBuffer(f);
    });
  }
  function cleanName(n) {
    n = String(n).replace(/[\\\/:*?"<>|#%]+/g, ' ').replace(/\s+/g, ' ').trim();
    if (!/\.html?$/i.test(n)) n += '.html';
    return n;
  }
  $('lBtn').onclick = function () {
    if (needToken('رفع الدروس')) return;
    var files = Array.prototype.slice.call($('lFile').files || []);
    if (!files.length) { msg('lMsg', 'اختار ملف الدرس الأول.', true); return; }
    var custom = $('lName').value.trim();
    $('lBtn').disabled = true;
    var i = 0, ok = 0;
    var next = function () {
      if (i >= files.length) {
        msg('lMsg', '✔ اترفع ' + ok + ' درس. هيظهر عند الطلبة بعد دقيقتين لما يدوسوا «تحديث».');
        $('lBtn').disabled = false; $('lFile').value = ''; $('lName').value = '';
        loadLessons();
        return;
      }
      var f = files[i++];
      var name = cleanName(files.length === 1 && custom ? custom : f.name);
      var path = lessonsDir() + '/' + name;
      if (f.size > 40 * 1024 * 1024) { msg('lMsg', '«' + name + '» أكبر من 40 ميجا، مينفعش يترفع من هنا.', true); return next(); }
      msg('lMsg', 'جاري رفع «' + name + '» (' + i + ' من ' + files.length + ')…');
      return Promise.all([readFile(f), gh('GET', path)]).then(function (r) {
        var body = { message: 'درس: ' + name, content: b64(r[0]), branch: 'main' };
        if (r[1] && r[1].sha) body.sha = r[1].sha;
        return gh('PUT', path, body);
      }).then(function () { ok++; next(); })
        .catch(function (e) { msg('lMsg', '«' + name + '»: ' + errText(e), true); $('lBtn').disabled = false; });
    };
    next();
  };

  /* ---------- الإعدادات ---------- */
  function cleanTok(v) {
    v = String(v);
    var m = v.match(/github_pat_[A-Za-z0-9_]{20,}/) || v.match(/gh[pousr]_[A-Za-z0-9]{20,}/);
    return m ? m[0] : v.replace(/[\s"'`\u200b-\u200f\u202a-\u202e\ufeff]+/g, '');
  }
  $('mkTok').href = TOKEN_URL;
  $('tok').value = st.token ? '••••••••••' : '';
  $('tokBtn').onclick = function () {
    var v = $('tok').value;
    if (v && v.indexOf('•') < 0) {
      v = cleanTok(v);
      if (v.length < 30) { msg('setMsg', 'اللي اتلصق قصير أوي. المفتاح طويل (حوالي ٩٠ حرف) ويبدأ بـ github_pat_ — انسخه كله من صفحة GitHub.', true); return; }
      st.token = v;
    }
    if (!st.token) { msg('setMsg', 'الصق المفتاح الأول.', true); return; }
    msg('setMsg', 'جاري التجربة…');
    fetch(API, { headers: { Authorization: 'Bearer ' + st.token, Accept: 'application/vnd.github+json' }, cache: 'no-store' })
      .then(function (r) { return r.json().then(function (j) { return { r: r, j: j }; }); })
      .then(function (x) {
        if (!x.r.ok) throw Object.assign(new Error(x.j.message || ''), { status: x.r.status });
        persist();
        $('tok').value = '••••••••••';
        if (x.j.permissions && x.j.permissions.push === false) { msg('setMsg', 'المفتاح اتحفظ بس مالوش صلاحية الكتابة. اعمله تاني بصلاحية Contents: Read and write.', true); return; }
        msg('setMsg', '✔ المفتاح شغال واتحفظ على الموبايل ده.');
      })
      .catch(function (e) { if (e && e.status === 401) { st.token = ''; persist(); } msg('setMsg', errText(e), true); });
  };
  $('bkOut').onclick = function () {
    var blob = new Blob([JSON.stringify({ students: st.students, inv: st.inv }, null, 1)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'طلبة-مستر-شريف-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a); a.click(); a.remove();
  };
  $('bkIn').onchange = function () {
    var f = this.files[0]; if (!f) return;
    f.text().then(function (t) {
      var j = JSON.parse(t), add = 0;
      (j.students || []).forEach(function (s) {
        if (s && s.dev && s.g && !st.students.some(function (x) { return x.g === s.g && x.dev === s.dev; })) { st.students.push(s); add++; }
      });
      Object.keys(j.inv || {}).forEach(function (k) { if (!st.inv[k]) st.inv[k] = j.inv[k]; });
      st.students.sort(function (a, b) { return b.t - a.t; });
      persist(); drawStudents(); drawTlaby();
      msg('bkMsg', '✔ اترجع ' + add + ' طالب.');
    }).catch(function () { msg('bkMsg', 'الملف ده مش نسخة احتياطية صحيحة.', true); });
  };

  /* ---------- لينك الطالب: #g=g4&d=ABCD-EFGH&n=الاسم ---------- */
  function fromHash() {
    var h = location.hash.replace(/^#/, '');
    if (!h) return;
    var p = {};
    h.split('&').forEach(function (kv) { var i = kv.indexOf('='); if (i > 0) { try { p[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1)); } catch (e) {} } });
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    var dev = normDev(p.d || '');
    if (!dev || !isGrade(p.g)) return;
    st.g = p.g; persist(); drawGrades(); drawStudents(); drawTlaby(); drawLessonsHead();
    showTab('stu');
    var name = (p.n || '').trim();
    $('nName').value = name; $('nDev').value = dev;
    issue(st.g, name, dev, matchByName(name, st.g)).catch(function (e) { msg('nMsg', errText(e), true); });
    try { $('nOut').scrollIntoView({ block: 'center' }); } catch (e) {}
  }

  /* ---------- تشغيل ---------- */
  drawGrades(); drawStudents(); drawTlaby(); drawLessonsHead();
  showTab('stu');
  fromHash();
  window.addEventListener('hashchange', fromHash);
  window.addEventListener('focus', function () { if (curTab === 'stu') drawTlaby(); });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () {});
})();

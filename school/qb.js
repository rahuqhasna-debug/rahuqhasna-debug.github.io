/* بنك الأسئلة + الامتحان التجريبي + مراجعة النهارده (تطبيق الطالب). ES5 عشان الموبايلات القديمة */
(function () {
  'use strict';
  var G = window.GRADE || 'g4';
  var LS = 'school-' + G + '-';
  function load(k, d) { try { var v = localStorage.getItem(LS + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(LS + k, JSON.stringify(v)); } catch (e) {} }
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function btn(cls, text, fn) { var b = el('button', cls, text); b.type = 'button'; b.onclick = fn; return b; }
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return String.fromCharCode(0x0660 + (+d)); }); }
  function today() { var d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); }

  var nav = document.querySelector('nav'), main = document.querySelector('main');
  if (!nav || !main || $('tabB') || G === 's1') return;

  var css = el('style');
  css.textContent =
    '.qbsel{display:block;width:100%;font:inherit;font-size:16px;padding:10px;border-radius:12px;border:2px solid #cbd5e1;background:#fff;margin:8px 0}' +
    '.qbchip{display:inline-block;font:inherit;font-size:14px;font-weight:700;padding:6px 12px;margin:0 0 8px 6px;border-radius:20px;border:2px solid #d9c2fb;background:#fff;color:#2a1650;cursor:pointer}' +
    '.qbchip.on{background:#7b2ff7;border-color:#7b2ff7;color:#fff}.qbchip.st{border-color:#f5b301}.qbchip.st.on{background:#f5b301;border-color:#f5b301;color:#3b2a00}' +
    '.qblbl{font-weight:800;margin:6px 0 4px;color:#475569;font-size:14px}.qbcount{font-weight:800;color:#2a1650;margin:6px 0 10px}' +
    '.qbbig{display:block;width:100%;font:inherit;font-size:18px;font-weight:800;padding:13px;border-radius:14px;border:0;margin:0 0 10px;color:#fff;background:#7b2ff7;cursor:pointer}' +
    '.qbbig.t{background:#e6399b}.qbbig.r{background:#12a866}.qbbig.g{background:#64748b}.qbbig:disabled{opacity:.5}' +
    '.qbq{background:#fff;border-radius:16px;padding:12px 14px;margin:0 0 12px;box-shadow:0 1px 3px rgba(0,0,0,.08);border-right:6px solid #d9c2fb}' +
    '.qbq.star{border-right-color:#f5b301}.qbstar{display:inline-block;background:#fff3c4;color:#8a5a00;border-radius:10px;padding:1px 10px;font-size:13px;font-weight:800;margin-bottom:6px}' +
    '.qbtx{font-size:18px;font-weight:700;line-height:1.8;color:#0f172a}.qbsrc{font-size:12px;color:#64748b;margin-top:6px;line-height:1.6}' +
    '.qbo{display:block;width:100%;text-align:right;font:inherit;font-size:16px;background:#fff;color:#2a1650;border:2px solid #d9c2fb;border-radius:12px;padding:9px 12px;margin-top:7px;cursor:pointer}' +
    '.qbo.pick{background:#ede3ff;border-color:#7b2ff7;font-weight:800}.qbo.ok{background:#d7f9e0;border-color:#12a866;color:#0d7a35;font-weight:800}.qbo.no{background:#ffe0e5;border-color:#e11d48;color:#b3122f}' +
    '.qbtf{display:inline-block;width:48%;margin-left:2%}.qbans{background:#f0fdf4;border-radius:12px;padding:10px 12px;margin-top:8px;line-height:1.8;font-size:16px}' +
    '.qbans li{margin-bottom:4px}.qbmsg{font-weight:800;margin-top:8px}.qbmsg.ok{color:#0d7a35}.qbmsg.no{color:#b3122f}' +
    '.qblink{font:inherit;font-size:14px;font-weight:700;background:none;border:0;color:#7b2ff7;padding:8px 0 0;cursor:pointer}' +
    '.qbsim{border-top:2px dashed #e5d5fb;margin-top:8px;padding-top:8px}.qbsim .qbq{box-shadow:none;border:2px solid #eee;border-right-width:6px}' +
    '#qbov{position:fixed;top:0;left:0;right:0;bottom:0;z-index:40;background:#f4eefc;overflow:auto;-webkit-overflow-scrolling:touch}' +
    '.qbbar{position:-webkit-sticky;position:sticky;top:0;z-index:2;background:#2a1650;color:#fff;padding:10px 12px;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center}' +
    '.qbbar b{-webkit-box-flex:1;-webkit-flex:1;flex:1;font-size:17px;padding:0 8px}.qbbar button{font:inherit;font-weight:800;border:0;border-radius:10px;padding:7px 12px;background:#fff;color:#2a1650}' +
    '.qbtime{font-size:20px;font-weight:900;background:#ffd23f;color:#2a1650;border-radius:10px;padding:3px 10px;margin-left:8px;direction:ltr}.qbtime.low{background:#ff3b5c;color:#fff}' +
    '.qbbody{max-width:700px;margin:0 auto;padding:12px 12px 60px}.qbnum{display:inline-block;background:#7b2ff7;color:#fff;border-radius:50%;width:30px;height:30px;line-height:30px;text-align:center;font-weight:800;margin-left:8px}' +
    '.qbscore{font-size:24px;font-weight:900;text-align:center;background:#fff;border-radius:16px;padding:14px;margin-bottom:12px}' +
    '.qbta{display:block;width:100%;font:inherit;font-size:16px;border:2px solid #d9c2fb;border-radius:12px;padding:8px;margin-top:8px}' +
    '.qbrev{background:#e3fbef;border:3px solid #12a866;border-radius:18px;padding:12px 14px;margin:0 0 12px}.qbrev b{display:block;font-size:19px;color:#0d7a35}' +
    '.qbresume{background:#fff3c4;border:3px solid #ff7a1a;border-radius:18px;padding:12px 14px;margin:0 0 12px}.qbresume b{display:block;font-size:18px}' +
    '.qbhalf{display:inline-block;width:48%;margin:8px 0 0 2%;font:inherit;font-weight:800;font-size:16px;border:0;border-radius:12px;padding:11px 6px;color:#fff;background:#7b2ff7;cursor:pointer}.qbhalf.b{background:#64748b}';
  document.head.appendChild(css);

  var tb = el('button', null, '📝 بنك الأسئلة');
  tb.id = 'tabB'; tb.type = 'button';
  nav.insertBefore(tb, $('tabA') || null);
  var sec = el('section', 'hide'); sec.id = 'secB';
  main.appendChild(sec);
  function showTab(on) {
    sec.classList.toggle('hide', !on);
    tb.classList.toggle('on', on);
    if (on) {
      if ($('secL')) $('secL').classList.add('hide');
      if ($('secA')) $('secA').classList.add('hide');
      if ($('tabL')) $('tabL').classList.remove('on');
      if ($('tabA')) $('tabA').classList.remove('on');
      start();
    }
  }
  tb.onclick = function () { showTab(true); };
  if ($('tabL')) $('tabL').addEventListener('click', function () { showTab(false); });
  if ($('tabA')) $('tabA').addEventListener('click', function () { showTab(false); });

  /* ---------- البيانات ---------- */
  var D = null, Q = [], BY = {}, STAR = -1, loading = false;
  function norm(s) {
    return String(s).replace(/[ً-ْٰـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
      .replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[^ء-ي٠-٩0-9a-zA-Z]+/g, ' ').toLowerCase().trim();
  }
  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  var STOP = {};
  ('ما ماذا من هو هي في على عن الي الى هل كم لماذا كيف متي اين ان او ثم التي الذي هذا هذه ذلك بم علل اذكر وضح عرف اكتب ماهي ماهو كان يكون به بها له لها مع بين عند علي ' +
   'تفسر دلل المقصود العلاقه نتائج يحدث اختر الصحيحه الاجابه صح خطا صوب ضع علامه اكمل يعد تعد يعتبر تعتبر اهم اسباب').split(' ').forEach(function (w) { STOP[w] = 1; });
  function toks(s) {
    var out = [];
    norm(s).split(' ').forEach(function (w) {
      if (w.length > 4 && w.indexOf('ال') === 0) w = w.slice(2);
      else if (w.length > 4 && /^(بال|لل|وال|كال|فال)/.test(w)) w = w.replace(/^(بال|وال|كال|فال|لل)/, '');
      if (w.length > 5 && /(ات|ين|ون)$/.test(w)) w = w.slice(0, -2);
      else if (w.length > 4 && /ه$/.test(w)) w = w.slice(0, -1);
      if (w.length > 1 && !STOP[w] && out.indexOf(w) < 0) out.push(w);
    });
    return out;
  }
  function same(w, e) { if (e === w) return 1; if (w.length >= 3 && e.length >= 3 && (e.indexOf(w) === 0 || w.indexOf(e) === 0)) return 0.7; return 0; }

  function build(j) {
    D = j; Q = []; BY = {};
    STAR = -1;
    (j.B || []).forEach(function (b, i) { if (b.indexOf('التقييمات') >= 0) STAR = i; });
    (j.L || []).forEach(function (l, li) {
      l.q.forEach(function (x) {
        var o = { k: x[0], b: x[1] || [], q: x[2], l: li };
        if (o.k === 'm') { o.c = x[3][0]; o.o = x[3]; o.x = x[4] || ''; }
        else if (o.k === 't') { o.v = x[3]; o.x = x[4] || ''; }
        else { o.code = x[3]; o.a = x[4] || []; }
        o.id = o.k + hash(norm(o.q));
        o.star = STAR >= 0 && o.b.indexOf(STAR) >= 0;
        if (BY[o.id]) return;
        BY[o.id] = o; Q.push(o);
      });
    });
  }
  function tk(o) {
    if (!o.t) o.t = toks(o.q + ' ' + (o.k === 'm' ? o.c : o.k === 't' ? o.x : o.a.join(' ')));
    return o.t;
  }
  function similar(o, n) {
    var a = tk(o), nq = norm(o.q), r = [];
    if (!a.length) return r;
    Q.forEach(function (p) {
      if (p === o || norm(p.q) === nq) return;
      var b = tk(p), sum = 0;
      if (!b.length) return;
      for (var i = 0; i < a.length; i++) { var best = 0; for (var j = 0; j < b.length && best < 1; j++) best = Math.max(best, same(a[i], b[j])); sum += best; }
      var s = sum / Math.max(a.length, b.length) + (p.l === o.l ? 0.08 : 0);
      if (s >= 0.34) r.push({ p: p, s: s });
    });
    r.sort(function (x, y) { return y.s - x.s; });
    return r.slice(0, n || 4).map(function (x) { return x.p; });
  }

  /* ---------- الفلتر ---------- */
  var F = load('qbf', { s: 'all', b: -1, st: 0, k: '' });
  function saveF() { save('qbf', F); }
  function pick() {
    return Q.filter(function (o) {
      if (F.s !== 'all') {
        if (F.s.indexOf('u:') === 0) { if (D.L[o.l].u !== F.s.slice(2)) return false; }
        else if (String(o.l) !== F.s.slice(2)) return false;
      }
      if (F.b >= 0 && o.b.indexOf(F.b) < 0) return false;
      if (F.st && !o.star) return false;
      if (F.k && o.k !== F.k) return false;
      return true;
    });
  }
  function scopeName() {
    if (F.s === 'all') return 'كل المنهج';
    if (F.s.indexOf('u:') === 0) return F.s.slice(2);
    var l = D.L[+F.s.slice(2)]; return l ? l.t : '';
  }

  /* ---------- المراجعة (الأسئلة اللي غلط فيها بترجع بعد يوم، ٣، ٧) ---------- */
  var REV = load('rev', {});
  var GAP = [1, 3, 7];
  function mark(o, ok) {
    var r = REV[o.id], d = today();
    if (!ok) REV[o.id] = [d + 1, 0];
    else if (r) { var s = r[1] + 1; if (s >= GAP.length) delete REV[o.id]; else REV[o.id] = [d + GAP[s], s]; }
    else return;
    save('rev', REV);
  }
  function due() { var d = today(), out = []; for (var id in REV) if (REV.hasOwnProperty(id) && REV[id][0] <= d && BY[id]) out.push(BY[id]); return out; }

  /* ---------- كارت السؤال ---------- */
  function seeded(id) { var s = parseInt(hash(id), 36) || 1; return function () { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }; }
  function shuffled(a, id) { var r = seeded(id), b = a.slice(); for (var i = b.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = b[i]; b[i] = b[j]; b[j] = t; } return b; }
  function srcLine(o) {
    var names = o.b.map(function (i) { return D.B[i]; }).filter(Boolean);
    return names.length ? '📗 ' + names.join(' • ') : '';
  }
  function head(o, box, num) {
    if (o.star) box.appendChild(el('div', 'qbstar', '⭐ سؤال مهم من كتاب التقييمات'));
    var t = el('div', 'qbtx');
    if (num) t.appendChild(el('span', 'qbnum', ar(num)));
    t.appendChild(document.createTextNode(o.q));
    box.appendChild(t);
  }
  function answerBox(o) {
    var a = el('div', 'qbans');
    if (o.k === 'm') a.textContent = '✅ الإجابة: ' + o.c + (o.x ? '\n' + o.x : '');
    else if (o.k === 't') a.textContent = o.v ? '✅ العبارة صح' : '❌ العبارة غلط' + (o.x ? '، والصح: ' + o.x : '');
    else if (window.ESSAY && window.ESSAY.ans) a.innerHTML = window.ESSAY.ans(o.a, o.q);
    else {
      var ul = el('ul'); ul.style.margin = '0'; ul.style.paddingRight = '18px';
      o.a.forEach(function (p) { ul.appendChild(el('li', null, p)); });
      a.appendChild(ul);
    }
    return a;
  }
  // كارت للمذاكرة: بيصحّح على طول
  function card(o, opts) {
    opts = opts || {};
    var box = el('div', 'qbq' + (o.star ? ' star' : ''));
    head(o, box);
    var body = el('div'); box.appendChild(body);
    var done = false;
    function finish(ok, self) {
      if (done) return; done = true;
      mark(o, ok);
      if (opts.onDone) opts.onDone(ok);
      if (!self) body.appendChild(el('div', 'qbmsg ' + (ok ? 'ok' : 'no'), ok ? '👏 برافو، إجابة صح' : '✋ مش مظبوطة، ركّز في الإجابة الصح'));
    }
    if (o.k === 'm') {
      shuffled(o.o, o.id).forEach(function (t) {
        var b = btn('qbo', t, function () {
          if (done) return;
          var bs = body.querySelectorAll('.qbo');
          for (var i = 0; i < bs.length; i++) if (bs[i].textContent === o.c) bs[i].className = 'qbo ok';
          if (t !== o.c) b.className = 'qbo no';
          finish(t === o.c);
          if (o.x) body.appendChild(el('div', 'qbans', o.x));
        });
        body.appendChild(b);
      });
    } else if (o.k === 't') {
      [[1, '✔ صح'], [0, '✘ غلط']].forEach(function (p) {
        var b = btn('qbo qbtf', p[1], function () {
          if (done) return;
          b.className = 'qbo qbtf ' + (p[0] === o.v ? 'ok' : 'no');
          finish(p[0] === o.v);
          body.appendChild(answerBox(o));
        });
        body.appendChild(b);
      });
    } else {
      var sh = btn('qbo', '👀 اظهر الإجابة', function () {
        body.removeChild(sh);
        body.appendChild(answerBox(o));
        var row = el('div');
        row.appendChild(btn('qbhalf', '✔ كنت عارفها', function () { row.parentNode.removeChild(row); finish(true, 1); body.appendChild(el('div', 'qbmsg ok', '👏 برافو')); }));
        row.appendChild(btn('qbhalf b', '✘ ماكنتش عارفها', function () { row.parentNode.removeChild(row); finish(false, 1); body.appendChild(el('div', 'qbmsg no', 'هترجع لك في مراجعة بكرة')); }));
        body.appendChild(row);
      });
      body.appendChild(sh);
    }
    var s = srcLine(o);
    if (s) box.appendChild(el('div', 'qbsrc', s));
    if (!opts.noSim) {
      var simBox = null;
      var sb = btn('qblink', '🔍 أسئلة شبه دي', function () {
        if (simBox) { box.removeChild(simBox); simBox = null; sb.textContent = '🔍 أسئلة شبه دي'; return; }
        simBox = el('div', 'qbsim');
        var r = similar(o, 4);
        if (!r.length) simBox.appendChild(el('div', 'qbsrc', 'مفيش أسئلة شبهه في البنك.'));
        r.forEach(function (p) { simBox.appendChild(card(p, { noSim: 1 })); });
        box.appendChild(simBox);
        sb.textContent = '🔼 اقفل الأسئلة الشبه';
      });
      box.appendChild(sb);
    }
    return box;
  }

  /* ---------- الشاشة الرئيسية للتاب ---------- */
  var listBox = null, shown = [], shownN = 0;
  function start() {
    if (D) { home(); return; }
    sec.innerHTML = '';
    sec.appendChild(el('div', 'empty', '⏳ بجهّز بنك الأسئلة…'));
    if (loading) return;
    loading = true;
    var x = new XMLHttpRequest();
    x.open('GET', 'qbank.json', true);
    x.onload = function () {
      loading = false;
      var j = null; try { j = JSON.parse(x.responseText); } catch (e) {}
      if (x.status >= 200 && x.status < 300 && j && j.L) { build(j); home(); }
      else fail();
    };
    x.onerror = function () { loading = false; fail(); };
    x.send();
  }
  function fail() {
    sec.innerHTML = '';
    sec.appendChild(el('div', 'empty', 'بنك الأسئلة لسه ما نزلش على موبايلك. افتح النت مرة وارجع هنا.'));
    sec.appendChild(btn('qbbig', '🔄 جرّب تاني', start));
  }
  function chip(text, on, fn, cls) { return btn('qbchip' + (on ? ' on' : '') + (cls ? ' ' + cls : ''), text, fn); }
  function home() {
    sec.innerHTML = '';
    var mk = load('mock', null);
    if (mk && mk.ids && mk.ids.length && !mk.done) {
      var rc = el('div', 'qbresume');
      rc.appendChild(el('b', null, '⏱️ عندك امتحان تجريبي ماكملتهوش'));
      rc.appendChild(el('div', 'qbsrc', mk.name + ' • فاضل ' + clock(mk.left)));
      rc.appendChild(btn('qbhalf', '▶️ كمّل', function () { mockRun(mk); }));
      rc.appendChild(btn('qbhalf b', '🔄 ابدأ من الأول', function () { save('mock', null); mockNew(mk.ids.map(function (id) { return BY[id]; }).filter(Boolean), mk.name); }));
      sec.appendChild(rc);
    }
    var dd = due();
    var rv = el('div', 'qbrev');
    rv.appendChild(el('b', null, '🔁 مراجعة النهارده'));
    rv.appendChild(el('div', 'qbsrc', dd.length ? 'فيه ' + ar(dd.length) + ' سؤال غلطت فيهم قبل كده ومحتاجين مراجعة النهارده.' : 'مفيش مراجعة النهارده 👌 الأسئلة اللي هتغلط فيها هترجع لك هنا عشان تثبّتها.'));
    if (dd.length) rv.appendChild(btn('qbbig r', '🔁 راجع دلوقتي (' + ar(dd.length) + ')', review));
    sec.appendChild(rv);

    var f = el('div', 'card');
    f.appendChild(el('div', 'qblbl', '📚 هتذاكر إيه؟'));
    var s = el('select', 'qbsel');
    function opt(v, t) { var o = el('option', null, t); o.value = v; if (F.s === v) o.selected = true; s.appendChild(o); }
    opt('all', '🌍 كل المنهج');
    var lastU = null;
    D.L.forEach(function (l, i) {
      if (l.u !== lastU) { lastU = l.u; opt('u:' + l.u, '📘 ' + l.u + ' كلها'); }
      opt('l:' + i, '      ◂ ' + l.t);
    });
    s.onchange = function () { F.s = s.value; saveF(); refresh(); };
    f.appendChild(s);
    f.appendChild(el('div', 'qblbl', '📗 من أي كتاب؟'));
    var bk = el('div');
    bk.appendChild(chip('كل الكتب', F.b < 0, function () { F.b = -1; saveF(); home(); }));
    D.B.forEach(function (b, i) { bk.appendChild(chip((i === STAR ? '⭐ ' : '') + b, F.b === i, function () { F.b = i; saveF(); home(); })); });
    f.appendChild(bk);
    if (STAR >= 0) f.appendChild(chip('⭐ أسئلة التقييمات بس', !!F.st, function () { F.st = F.st ? 0 : 1; saveF(); home(); }, 'st'));
    f.appendChild(el('div', 'qblbl', '✏️ نوع السؤال'));
    var kk = el('div');
    [['', 'الكل'], ['m', 'اختر'], ['t', 'صح وغلط'], ['e', 'أسئلة مقالية']].forEach(function (p) {
      kk.appendChild(chip(p[1], F.k === p[0], function () { F.k = p[0]; saveF(); home(); }));
    });
    f.appendChild(kk);
    sec.appendChild(f);

    var cnt = el('div', 'qbcount'); sec.appendChild(cnt);
    var go = btn('qbbig t', '⏱️ امتحان تجريبي بالوقت', function () { mockSetup(); });
    sec.appendChild(go);
    listBox = el('div'); sec.appendChild(listBox);
    refresh();
    function refresh() {
      shown = pick();
      cnt.textContent = '📝 ' + ar(shown.length) + ' سؤال • ' + scopeName() + (F.b >= 0 ? ' • ' + D.B[F.b] : '');
      go.disabled = !shown.length;
      listBox.innerHTML = ''; shownN = 0;
      if (!shown.length) { listBox.appendChild(el('div', 'empty', 'مفيش أسئلة بالاختيار ده. جرّب «كل الكتب» أو درس تاني.')); return; }
      more();
    }
  }
  function more() {
    var old = listBox.querySelector('.qbmore'); if (old) listBox.removeChild(old);
    shown.slice(shownN, shownN + 15).forEach(function (o) { listBox.appendChild(card(o)); });
    shownN += 15;
    if (shownN < shown.length) listBox.appendChild(btn('qbbig g qbmore', '⬇ اعرض أسئلة تانية (فاضل ' + ar(shown.length - shownN) + ')', more));
  }

  /* ---------- شاشة فوق كل حاجة ---------- */
  var ov = null, timer = null, curMk = null;
  function overlay(title, onClose) {
    closeOv();
    ov = el('div'); ov.id = 'qbov';
    var bar = el('div', 'qbbar');
    bar.appendChild(btn(null, '➡ رجوع', function () { if (onClose) onClose(); else closeOv(); }));
    bar.appendChild(el('b', null, title));
    ov.appendChild(bar);
    var body = el('div', 'qbbody'); ov.appendChild(body);
    document.body.appendChild(ov);
    return { bar: bar, body: body };
  }
  function closeOv() {
    if (timer) { clearInterval(timer); timer = null; }
    if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
    ov = null;
  }

  function review() {
    var list = due();
    var v = overlay('🔁 مراجعة النهارده', function () { closeOv(); home(); });
    v.body.appendChild(el('div', 'qbsrc', 'جاوب تاني على الأسئلة اللي غلطت فيها. اللي هتجاوبه صح هيرجع لك بعد كام يوم عشان يتثبّت.'));
    list.forEach(function (o) { v.body.appendChild(card(o, { noSim: 1 })); });
    v.body.appendChild(btn('qbbig r', '✅ خلصت المراجعة', function () { closeOv(); home(); }));
  }

  /* ---------- الامتحان التجريبي ---------- */
  function clock(sec) { sec = Math.max(0, sec | 0); var m = Math.floor(sec / 60), s = sec % 60; return ar(m) + ':' + ar(s < 10 ? '0' + s : s); }
  function mockSetup() {
    var pool = pick();
    var v = overlay('⏱️ امتحان تجريبي', function () { closeOv(); home(); });
    var c = el('div', 'card');
    c.appendChild(el('b', null, scopeName()));
    c.appendChild(el('p', null, 'فيه ' + ar(pool.length) + ' سؤال بالاختيار ده. هختار لك أسئلة منهم عشوائي، وليك وقت محدد. الاختيار والصح والغلط بيتصححوا لوحدهم، والأسئلة المقالية بتشوف إجابتها النموذجية وتقيّم نفسك.'));
    c.appendChild(el('div', 'qblbl', 'عدد الأسئلة'));
    var n = 10, row = el('div');
    [10, 20, 30].forEach(function (k) {
      if (k > pool.length && k !== 10) return;
      row.appendChild(chip(ar(k) + ' سؤال', k === n, function () { n = k; var bs = row.querySelectorAll('.qbchip'); for (var i = 0; i < bs.length; i++) bs[i].className = 'qbchip' + (bs[i] === this ? ' on' : ''); }));
    });
    c.appendChild(row);
    c.appendChild(btn('qbbig t', '▶️ ابدأ الامتحان', function () { mockNew(choose(pool, n), scopeName()); }));
    v.body.appendChild(c);
  }
  // الامتحان من غير أسئلة السنين والتواريخ (مش بتيجي في الامتحانات). البنك نفسه زي ما هو
  function dg(x) { return String(x == null ? '' : x).replace(/[٠-٩]/g, function (c) { return String(c.charCodeAt(0) - 1632); }); }
  function yrQ(k,t,a){t=dg(t);a=dg(a);var Y=/\d{1,4}\s*(م|ق\s?\.?\s?م|هـ)(?![ء-ي])/;if(/(في|فى) (اي|أي|اى|أى) (سنة|سنه|عام)|(سنة|سنه|عام) كام|(^|[^ء-ي])(متى|متي)([^ء-ي]|$)|كم سنة|ما (تاريخ|سنة|عام) /.test(t))return true;if(k==='t')return /(عام|سنة|سنه)\s*\d{3,4}/.test(t)||/\d{3,4}\s*(م|ق\s?\.?\s?م|هـ)(?![ء-ي])/.test(t);if(k==='c')return(Y.test(a)&&a.replace(/[\d\s.()مقهـ]/g,'').length<6)||(/^\D{0,3}\d{1,4}\D{0,3}$/.test(a)&&/عام|سنة|سنه|تاريخ/.test(t));if(k==='e')return /\d/.test(a)&&a.replace(/[\d\s.،()]|عام|سنة|ق\.?\s?م|هـ|م(?![ء-ي])/g,'').length<6;return false;}
  function isDate(o) { return yrQ(o.k === 'm' ? 'c' : o.k, o.q, o.k === 'm' ? o.c : o.k === 'e' ? (o.a || []).join(' ') : ''); }
  function choose(pool, n) {
    var a = pool.filter(function (o) { return !isDate(o); }), out = [];
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    var auto = a.filter(function (o) { return o.k !== 'e'; }), es = a.filter(function (o) { return o.k === 'e'; });
    var ne = Math.min(es.length, Math.max(n - auto.length, Math.round(n * 0.3)));
    out = auto.slice(0, n - ne).concat(es.slice(0, ne));
    var order = { m: 0, t: 1, e: 2 };
    out.sort(function (x, y) { return order[x.k] - order[y.k]; });
    return out;
  }
  function mockNew(list, name) {
    if (!list.length) return;
    var secs = 0;
    list.forEach(function (o) { secs += o.k === 'e' ? 120 : 60; });
    var mk = { ids: list.map(function (o) { return o.id; }), name: name, ans: {}, left: secs, all: secs, done: false };
    save('mock', mk);
    mockRun(mk);
  }
  function mockRun(mk) {
    var list = mk.ids.map(function (id) { return BY[id]; }).filter(Boolean);
    if (!list.length) { save('mock', null); home(); return; }
    curMk = mk;
    var v = overlay('⏱️ ' + mk.name, function () { save('mock', mk); closeOv(); home(); });
    var tm = el('span', 'qbtime', clock(mk.left));
    v.bar.insertBefore(tm, v.bar.childNodes[1]);
    var submit = btn(null, '📤 سلّم', function () { result(mk, list); });
    v.bar.appendChild(submit);
    v.body.appendChild(el('div', 'qbsrc', 'الوقت بيقف لو خرجت، ولما ترجع تقدر تكمّل من مكانك.'));
    list.forEach(function (o, i) {
      var box = el('div', 'qbq' + (o.star ? ' star' : ''));
      head(o, box, i + 1);
      if (o.k === 'm' || o.k === 't') {
        var ch = o.k === 'm' ? shuffled(o.o, o.id) : ['✔ صح', '✘ غلط'];
        ch.forEach(function (t, k) {
          var val = o.k === 'm' ? t : (k === 0 ? 1 : 0);
          var b = btn('qbo' + (o.k === 't' ? ' qbtf' : '') + (mk.ans[o.id] === val ? ' pick' : ''), t, function () {
            mk.ans[o.id] = val; save('mock', mk);
            var bs = box.querySelectorAll('.qbo');
            for (var q = 0; q < bs.length; q++) bs[q].className = bs[q].className.replace(' pick', '');
            b.className += ' pick';
          });
          box.appendChild(b);
        });
      } else {
        var ta = el('textarea', 'qbta'); ta.rows = 3; ta.placeholder = 'اكتب إجابتك هنا';
        ta.value = mk.ans[o.id] || '';
        ta.oninput = function () { mk.ans[o.id] = ta.value; save('mock', mk); };
        box.appendChild(ta);
      }
      v.body.appendChild(box);
    });
    v.body.appendChild(btn('qbbig t', '📤 سلّم الامتحان', function () { result(mk, list); }));
    var last = Date.now();
    timer = setInterval(function () {
      var now = Date.now(), d = Math.round((now - last) / 1000);
      if (d < 1) return;
      last = now;
      mk.left -= Math.min(d, 3);
      tm.textContent = clock(mk.left);
      if (mk.left <= 60) tm.className = 'qbtime low';
      if (mk.left % 5 === 0) save('mock', mk);
      if (mk.left <= 0) result(mk, list, true);
    }, 1000);
  }
  function result(mk, list, timeUp) {
    if (timer) { clearInterval(timer); timer = null; }
    mk.done = true; save('mock', null);
    var v = overlay('📊 نتيجة الامتحان', function () { closeOv(); home(); });
    var auto = 0, got = 0, es = 0, eok = 0;
    var sc = el('div', 'qbscore'); v.body.appendChild(sc);
    function show() {
      var tot = auto + es, g = got + eok;
      sc.textContent = (timeUp ? '⏰ الوقت خلص • ' : '') + 'درجتك: ' + ar(g) + ' من ' + ar(tot) + (es ? ' (المقالي بتقييمك لنفسك)' : '');
    }
    list.forEach(function (o, i) {
      var box = el('div', 'qbq' + (o.star ? ' star' : ''));
      head(o, box, i + 1);
      var a = mk.ans[o.id];
      if (o.k === 'm' || o.k === 't') {
        auto++;
        var ok = o.k === 'm' ? a === o.c : a === o.v;
        if (ok) got++;
        mark(o, ok);
        var mine = a == null ? 'ماجاوبتش' : o.k === 'm' ? a : (a ? 'صح' : 'غلط');
        box.appendChild(el('div', 'qbmsg ' + (ok ? 'ok' : 'no'), (ok ? '✅ ' : '❌ ') + 'إجابتك: ' + mine));
        if (!ok) box.appendChild(answerBox(o));
      } else {
        es++;
        if (a) box.appendChild(el('div', 'qbsrc', '✍️ إجابتك: ' + a));
        box.appendChild(answerBox(o));
        var row = el('div');
        row.appendChild(el('div', 'qblbl', 'قارن إجابتك بالنموذجية:'));
        row.appendChild(btn('qbhalf', '✔ إجابتي صح', function () { eok++; mark(o, true); row.innerHTML = ''; row.appendChild(el('div', 'qbmsg ok', '✔ اتحسبت صح')); show(); }));
        row.appendChild(btn('qbhalf b', '✘ إجابتي ناقصة', function () { mark(o, false); row.innerHTML = ''; row.appendChild(el('div', 'qbmsg no', 'هترجع لك في المراجعة')); show(); }));
        box.appendChild(row);
      }
      v.body.appendChild(box);
    });
    show();
    var h = load('mockh', []);
    h.unshift({ n: mk.name, g: got, t: auto, at: Date.now() });
    save('mockh', h.slice(0, 20));
    v.body.appendChild(btn('qbbig', '🏠 رجوع لبنك الأسئلة', function () { closeOv(); home(); }));
    if (ov) ov.scrollTop = 0;
  }
  function keepMk() { if (curMk && timer) save('mock', curMk); }
  window.addEventListener('pagehide', keepMk);
  document.addEventListener('visibilitychange', keepMk);
})();

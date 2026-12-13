/* © 2026 مستر شريف حشيش — جميع الحقوق محفوظة. ممنوع النسخ أو التعديل أو إعادة الاستخدام أو النشر بدون إذن كتابي من مستر شريف حشيش. */
/* جوه ملف الدرس: لكل جزء «📝 ملخص الجزء + أهم الأسئلة» لوحده، و«🎮 لعبة الجزء» لوحدها، منفصلين عن الشرح.
   أهم الأسئلة من كل المصادر (المدرسة، التقييمات، سلاح التلميذ، الأضواء، كتاب الامتحان) من بنك أسئلة الصف.
   ES5 عشان الموبايلات القديمة. لو الملف ده مش موجود، الدرس بيشتغل زي الأول. */
(function () {
  'use strict';
  var X = window.__LX;
  if (!X || !X.L || window.LXP) return;
  var L = X.L;
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function btn(cls, text, fn) { var b = el('button', cls, text); b.type = 'button'; b.onclick = fn; return b; }
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return String.fromCharCode(0x0660 + (+d)); }); }

  var css = el('style');
  css.textContent =
    '.lxrow{display:-webkit-box;display:-webkit-flex;display:flex;margin:-4px 0 18px}' +
    '.lxrow button{-webkit-box-flex:1;-webkit-flex:1;flex:1;margin:0 4px;font-size:16px;font-weight:800;padding:10px 6px;border-radius:16px;background:#fff;color:#4b2f7a;border:3px solid #d8cdea;line-height:1.4}' +
    '.lxrow button.s{border-color:#f59e0b;color:#92400e;background:#fffaf0}.lxrow button.g{border-color:#11a8a0;color:#0f5f5a;background:#f0fffd}' +
    '.lxh{font-size:20px;font-weight:800;margin:4px 0 8px;color:#2a1650}.lxf{margin:0 0 10px}' +
    '.lxf button{font-size:15px;font-weight:800;border:2px solid #d9c2fb;background:#fff;color:#2a1650;border-radius:20px;padding:5px 12px;margin:0 0 6px 6px}.lxf button.on{background:#7b2ff7;border-color:#7b2ff7;color:#fff}' +
    '.lxq{background:#fff;border-radius:16px;padding:10px 12px;margin:0 0 10px;border-right:6px solid #d9c2fb;box-shadow:0 1px 3px rgba(0,0,0,.08);font-size:18px}' +
    '.lxq.imp{border-right-color:#7b2ff7;background:#fbf8ff;box-shadow:0 1px 3px rgba(0,0,0,.08),inset 0 0 0 1px #e9dcff}' +
    '.lxb{display:inline-block;background:#f1e8ff;color:#4c1d95;border:1px solid #c9b0f5;border-radius:10px;padding:0 9px;font-size:13px;font-weight:800;margin:0 0 4px}' +
    '.lxt{font-weight:700;line-height:1.8;color:#0f172a}.lxa{background:#f0fdf4;border-radius:12px;padding:8px 10px;margin-top:6px;line-height:1.8;font-size:17px}.lxa.hd{display:none}' +
    '.lxs{font-size:12px;color:#64748b;margin-top:5px;line-height:1.6}.lxtg{float:left;font-size:13px;font-weight:800;border:1.5px solid #c9b0f5;background:#fff;color:#4c1d95;border-radius:10px;padding:2px 9px;margin:0 8px 4px 0}' +
    '.lxm{display:block;width:100%;font-size:17px;font-weight:800;padding:11px;border-radius:14px;background:#64748b;color:#fff;margin:4px 0 10px}';
  document.head.appendChild(css);

  /* ---------- أسئلة الدرس من بنك الأسئلة ---------- */
  var STOP = {};
  ('ما ماذا من هو هي في على عن الي الى هل كم لماذا كيف متي اين ان او ثم التي الذي هذا هذه ذلك بم علل اذكر وضح عرف اكتب ماهي ماهو كان يكون به بها له لها مع بين عند علي ' +
   'تفسر دلل المقصود العلاقه نتائج يحدث اختر الصحيحه الاجابه صح خطا صوب ضع علامه اكمل يعد تعد يعتبر تعتبر اهم اسباب').split(' ').forEach(function (w) { STOP[w] = 1; });
  function norm(s) {
    return String(s).replace(/<[^>]+>/g, ' ').replace(/[ً-ْٰـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
      .replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[^ء-ي٠-٩0-9a-zA-Z]+/g, ' ').toLowerCase().trim();
  }
  function toks(s) {
    var out = [];
    norm(s).split(' ').forEach(function (w) {
      if (w.length > 4 && w.indexOf('ال') === 0) w = w.slice(2);
      else if (w.length > 4 && /^(بال|لل|وال|كال|فال)/.test(w)) w = w.replace(/^(بال|وال|كال|فال|لل)/, '');
      if (w.length > 5 && /(ات|ين|ون)$/.test(w)) w = w.slice(0, -2);
      else if (w.length > 4 && /ه$/.test(w)) w = w.slice(0, -1);
      if (w.length > 2 && !STOP[w] && out.indexOf(w) < 0) out.push(w);
    });
    return out;
  }
  function txt(x) {
    if (x == null) return '';
    if (typeof x === 'string') return x;
    if (x instanceof Array) return x.map(txt).join(' ');
    if (typeof x === 'object') { var s = ''; for (var k in x) if (x.hasOwnProperty(k) && k !== 'imap') s += ' ' + txt(x[k]); return s; }
    return String(x);
  }
  var TS = /التقييمات|الكتاب المدرسي|اختبر نفسك|التقييم الأسبوعي|اختبار الدرس|أنشطة الدرس/;
  var QS = null, B = [], waiting = [];
  function loadQ(cb) {
    if (QS) return cb(QS);
    waiting.push(cb);
    if (waiting.length > 1) return;
    var x = new XMLHttpRequest();
    x.open('GET', '../qbank.json', true);
    x.onload = function () { var j = null; try { if (x.status === 200) j = JSON.parse(x.responseText); } catch (e) {} QS = j ? build(j) : []; var w = waiting; waiting = []; w.forEach(function (f) { f(QS); }); };
    x.onerror = function () { QS = null; var w = waiting; waiting = []; w.forEach(function (f) { f([]); }); };
    x.send();
  }
  function build(j) {
    B = j.B || [];
    var num = (String(L.fileName || '').match(/^\d+\.\d+/) || [''])[0];
    var re = new RegExp('^' + num.replace('.', '\\.') + '(\\s|$)'), les = null;
    (j.L || []).forEach(function (l) { if (!les && num && re.test(l.t)) les = l; });
    if (!les) return [];
    var st = B.indexOf('كتاب التقييمات'), by = {}, out = [];
    les.q.forEach(function (x) {
      var o = { k: x[0], b: (x[1] || []).slice(), q: x[2] };
      if (o.k === 'm') { o.c = (x[3] || [])[0]; o.x = x[4] || ''; o.a = o.c; }
      else if (o.k === 't') { o.v = x[3]; o.x = x[4] || ''; o.a = o.x; }
      else { o.pts = [].concat(x[4] || []); o.a = o.pts.join(' '); }
      var id = o.k + norm(o.q);
      if (by[id]) { o.b.forEach(function (b) { if (by[id].b.indexOf(b) < 0) by[id].b.push(b); }); return; }
      by[id] = o; o.id = id; out.push(o);
    });
    // المهم: كتاب التقييمات + المعلومة المتكررة في أكتر من مصدر حتى لو الصياغة مختلفة
    var nsMin = B.length >= 8 ? 3 : 2, inv = {};
    out.forEach(function (o, i) { o.t = toks(o.q + ' ' + o.a); o.nb = []; o.t.forEach(function (w) { (inv[w] = inv[w] || []).push(i); }); });
    out.forEach(function (o, i) {
      var cnt = {};
      o.t.forEach(function (w) { var v = inv[w]; if (v.length > 40) return; v.forEach(function (k) { if (k > i) cnt[k] = (cnt[k] || 0) + 1; }); });
      for (var k in cnt) { var p = out[k], c = cnt[k]; if (c >= 3 && c / Math.min(o.t.length, p.t.length) >= 0.7 && c / Math.max(o.t.length, p.t.length) >= 0.5) { o.nb.push(p); p.nb.push(o); } }
    });
    out.forEach(function (o) {
      var s = {};
      o.b.forEach(function (b) { s[b] = 1; }); o.nb.forEach(function (p) { p.b.forEach(function (b) { s[b] = 1; }); });
      o.allB = Object.keys(s).map(Number); o.ns = o.allB.length;
      o.star = st >= 0 && o.b.indexOf(st) >= 0;
      o.imp = o.star || o.ns >= nsMin;
      o.ts = o.b.some(function (b) { return TS.test(B[b] || ''); });
    });
    // كل سؤال لأقرب جزء في الدرس (بالكلمات المشتركة مع شرح الجزء وملخصه)
    var P = L.parts.map(function (p) { var m = {}; toks(p.title + ' ' + txt(p.blocks) + ' ' + txt(p.summary)).forEach(function (w) { m[w] = 1; }); return m; });
    var df = {};
    P.forEach(function (m) { for (var w in m) df[w] = (df[w] || 0) + 1; });
    out.forEach(function (o) {
      var best = -1, bs = 0, tie = false;
      P.forEach(function (m, pi) {
        var s = 0; o.t.forEach(function (w) { if (m[w]) s += df[w] === 1 ? 1 : 0.2; });
        if (s > bs + 1e-9) { bs = s; best = pi; tie = false; } else if (s > 0 && Math.abs(s - bs) < 1e-9) tie = true;
      });
      o.p = bs > 0 && !tie ? best : -1; // -1 = يخص الدرس كله (بيظهر في كل الأجزاء)
    });
    out.sort(function (a, b) { return (b.star - a.star) || (b.imp - a.imp) || (b.ns - a.ns); });
    return out;
  }

  /* ---------- عرض الإجابة ---------- */
  var ES = null;
  function needEssay(cb) {
    if (window.ESSAY) return cb();
    if (ES) { ES.push(cb); return; }
    ES = [cb];
    var s = document.createElement('script'); s.src = '../../teacher/essay.js';
    s.onload = s.onerror = function () { var w = ES; ES = []; w.forEach(function (f) { f(); }); };
    document.head.appendChild(s);
  }
  function ansEl(o) {
    var a = el('div', 'lxa');
    if (o.k === 'm') a.textContent = '✅ الإجابة: ' + o.c + (o.x ? ' — ' + o.x : '');
    else if (o.k === 't') a.textContent = o.v ? '✔ العبارة صح' : '✘ العبارة غلط' + (o.x ? '، والصح: ' + o.x : '');
    else if (window.ESSAY && window.ESSAY.ans) a.innerHTML = window.ESSAY.ans(o.pts, o.q);
    else a.textContent = o.pts.join(' • ');
    return a;
  }

  /* ---------- ملخص الجزء ---------- */
  var F = 'all', SHOW = 1;
  function sum(pi) {
    var p = L.parts[pi], app = document.getElementById('app');
    X.clearGest();
    app.innerHTML = X.top('📝 ملخص الجزء ' + p.no, p.title, true) +
      '<div class="mm" style="padding-bottom:6px"><div class="ctr">📝 ملخص ' + p.title + '</div><div class="br">' +
      (p.summary || []).map(function (b, k) { return X.boxHtml(b, k); }).join('') + '</div></div><div class="pad" id="lxq"><div class="card"><h3>⏳ بجهّز أهم أسئلة الجزء…</h3></div></div>';
    app.querySelector('[data-back]').onclick = X.partsMenu;
    window.scrollTo(0, 0);
    var box = document.getElementById('lxq');
    needEssay(function () {
      loadQ(function (all) {
        if (!box.parentNode) return;
        var mine = all.filter(function (o) { return o.p === pi || o.p === -1; });
        box.innerHTML = '';
        if (!mine.length) { box.appendChild(el('div', 'card', QS ? 'مفيش أسئلة للجزء ده في بنك الأسئلة.' : 'بنك الأسئلة لسه ما نزلش. افتح التطبيق مرة وإنت معاك نت.')); return; }
        box.appendChild(el('div', 'lxh', '⭐ أهم أسئلة الجزء ' + p.no + ' من كل المصادر'));
        box.appendChild(el('div', 'lxs', 'المدرسة • كتاب التقييمات • سلاح التلميذ • الأضواء • كتاب الامتحان'));
        var fb = el('div', 'lxf'), list = el('div'), n = 0, cur = [];
        [['all', '📋 الكل'], ['imp', '⭐ المهم بس'], ['ts', '📘 التقييمات وكتاب المدرسة']].forEach(function (f) {
          fb.appendChild(btn(F === f[0] ? 'on' : '', f[1], function () { F = f[0]; var bs = fb.querySelectorAll('button'); for (var i = 0; i < bs.length; i++) bs[i].className = bs[i] === this ? 'on' : ''; draw(); }));
        });
        var tgAll = btn('', SHOW ? '🙈 خبّي كل الإجابات' : '👀 اظهر كل الإجابات', function () { SHOW = SHOW ? 0 : 1; tgAll.textContent = SHOW ? '🙈 خبّي كل الإجابات' : '👀 اظهر كل الإجابات'; draw(); });
        fb.appendChild(tgAll);
        box.appendChild(fb); box.appendChild(list);
        function draw() {
          var seen = {};
          cur = mine.filter(function (o) {
            if (F === 'imp') {
              if (!o.imp || seen[o.id]) return false;
              seen[o.id] = 1; o.nb.forEach(function (q) { seen[q.id] = 1; });
              return true;
            }
            return F === 'ts' ? o.ts : true;
          });
          list.innerHTML = ''; n = 0;
          if (!cur.length) { list.appendChild(el('div', 'card', 'مفيش أسئلة بالاختيار ده.')); return; }
          more();
        }
        function more() {
          var old = list.querySelector('.lxm'); if (old) list.removeChild(old);
          cur.slice(n, n + 20).forEach(function (o, k) { list.appendChild(card(o, n + k + 1)); });
          n += 20;
          if (n < cur.length) list.appendChild(btn('lxm', '⬇ اعرض أسئلة تانية (فاضل ' + ar(cur.length - n) + ')', more));
        }
        draw();
      });
    });
  }
  function card(o, i) {
    var c = el('div', 'lxq' + (o.imp ? ' imp' : ''));
    var a = ansEl(o);
    if (!SHOW) a.className += ' hd';
    c.appendChild(btn('lxtg', '👁️ الإجابة', function () { a.className = /\bhd\b/.test(a.className) ? 'lxa' : 'lxa hd'; }));
    if (o.imp) c.appendChild(el('div', 'lxb', o.star ? '⭐ مهم • كتاب التقييمات' : '⭐ مهم • متكرر في ' + ar(o.ns) + ' مصادر'));
    c.appendChild(el('div', 'lxt', ar(i) + '. ' + o.q));
    c.appendChild(a);
    var names = (F === 'imp' ? o.allB : o.b).map(function (b) { return B[b]; }).filter(Boolean);
    if (names.length) c.appendChild(el('div', 'lxs', '📗 ' + names.join(' • ')));
    return c;
  }

  /* ---------- أزرار الجزء في قائمة الأجزاء ---------- */
  function menu(app) {
    var bs = app.querySelectorAll('[data-p]');
    for (var i = 0; i < bs.length; i++) (function (b) {
      var pi = +b.getAttribute('data-p'), p = L.parts[pi], g = p && p.game ? X.getGame(p.game) : null, r = el('div', 'lxrow');
      if (!p) return;
      r.appendChild(btn('s', '📝 ملخص الجزء وأهم أسئلته', function () { sum(pi); }));
      function play() { X.runGame(g, function () { X.doneP(pi); }, play); }
      if (g) r.appendChild(btn('g', '🎮 لعبة الجزء', play));
      b.parentNode.insertBefore(r, b.nextSibling);
      var sm = b.querySelector('small'); if (sm) sm.textContent = sm.textContent + ' • 📖 الشرح';
    })(bs[i]);
    var h = app.querySelector('.card p'); if (h) h.textContent = 'لكل جزء: 📖 الشرح، و📝 الملخص وأهم الأسئلة، و🎮 اللعبة — كل واحد لوحده';
  }
  // زرار الرجوع: خطوة واحدة لورا جوه الدرس (الجملة/الخطوة اللي قبلها، ولا قائمة الأجزاء، ولا أول الدرس)
  function shown(e) { return !!(e && !e.disabled && (e.offsetWidth || e.offsetHeight)); }
  window.__lxBack = function () {
    var pv = document.getElementById('pv'); if (shown(pv)) { pv.click(); return true; }
    var b = document.querySelector('[data-back]'); if (shown(b)) { b.click(); return true; }
    return false;
  };
  if (window.top === window && window.history && history.pushState) {
    var armed = false;
    var arm = function () { try { history.pushState({ lbk: 1 }, ''); armed = true; } catch (e) {} };
    window.addEventListener('popstate', function () {
      if (!armed) return; armed = false;
      if (window.__lxBack()) arm(); else try { history.back(); } catch (e) {}
    });
    var first = function () { document.removeEventListener('click', first, true); if (!armed) arm(); };
    document.addEventListener('click', first, true);
  }
  window.LXP = { menu: menu, sum: sum };
})();

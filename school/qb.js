/* © 2026 مستر شريف حشيش — جميع الحقوق محفوظة. ممنوع النسخ أو التعديل أو إعادة الاستخدام أو النشر بدون إذن كتابي من مستر شريف حشيش. */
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
  if (!nav || !main || $('tabB')) return;

  var css = el('style');
  css.textContent =
    '.qbsel{display:block;width:100%;font:inherit;font-size:16px;padding:10px;border-radius:12px;border:2px solid #cbd5e1;background:#fff;margin:8px 0}' +
    '.qbchip{display:inline-block;font:inherit;font-size:14px;font-weight:700;padding:6px 12px;margin:0 0 8px 6px;border-radius:20px;border:2px solid #d9c2fb;background:#fff;color:#2a1650;cursor:pointer}' +
    '.qbchip.on{background:#7b2ff7;border-color:#7b2ff7;color:#fff}.qbchip.st{border-color:#f5b301}.qbchip.st.on{background:#f5b301;border-color:#f5b301;color:#3b2a00}' +
    '.qblbl{font-weight:800;margin:6px 0 4px;color:#475569;font-size:14px}.qbcount{font-weight:800;color:#2a1650;margin:6px 0 10px}' +
    '.qbbig{display:block;width:100%;font:inherit;font-size:18px;font-weight:800;padding:13px;border-radius:14px;border:0;margin:0 0 10px;color:#fff;background:#7b2ff7;cursor:pointer}' +
    '.qbbig.t{background:#e6399b}.qbbig.r{background:#12a866}.qbbig.g{background:#64748b}.qbbig:disabled{opacity:.5}' +
    '.qbq{background:#fff;border-radius:16px;padding:12px 14px;margin:0 0 12px;box-shadow:0 1px 3px rgba(0,0,0,.08);border-right:6px solid #d9c2fb}' +
    '.qbq.star{border-right-color:#7b2ff7;background:#fbf8ff;box-shadow:0 1px 3px rgba(0,0,0,.08),inset 0 0 0 1px #e9dcff}.qbstar{display:inline-block;background:#f1e8ff;color:#4c1d95;border:1px solid #c9b0f5;border-radius:10px;padding:1px 10px;font-size:13px;font-weight:800;margin-bottom:6px}' +
    '.qbpick{text-align:right;cursor:pointer;font-weight:700;color:#2a1650}.qbpanel{border:2px solid #d9c2fb;border-radius:14px;padding:6px 10px;margin:0 0 8px;background:#fff;max-height:55vh;overflow:auto;-webkit-overflow-scrolling:touch}' +
    '.qbck{display:block;padding:7px 2px;border-bottom:1px dashed #eadcff;font-size:15px;cursor:pointer}.qbck input{width:20px;height:20px;vertical-align:middle;margin:0 0 0 8px}.qbck.u{font-weight:800;color:#2a1650;background:#f6f0ff;border-radius:10px;padding:8px 6px;margin-top:6px}.qbck.l{padding-right:26px}' +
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
    '.qbrev.qbgov{background:#eef4ff;border-color:#2563eb}.qbprog{height:10px;background:#dbeafe;border-radius:8px;overflow:hidden;margin-top:8px}.qbprog i{display:block;height:100%;background:#2563eb}' +
    '.qbmp{display:block;max-width:100%;max-height:38vh;margin:0 auto 8px;border:3px solid #c4b5fd;border-radius:14px;background:#fff}.qbmp.big{max-height:none}.qbred{background:#ffe0e5;color:#b3122f;border:2px solid #ff8fa3;border-radius:12px;padding:6px 10px;font-weight:800;margin:0 0 8px}' +
    '.qbgv{margin:0 0 12px}.qbgv .qbbig{margin:0 0 6px;text-align:right}.qbgm{font:inherit;font-size:14px;font-weight:800;border:2px solid #c4b5fd;background:#fff;color:#5b21b6;border-radius:12px;padding:6px 10px;margin:0 0 6px 6px;cursor:pointer}' +
    '.qbrev{background:#e3fbef;border:3px solid #12a866;border-radius:18px;padding:12px 14px;margin:0 0 12px}.qbrev b{display:block;font-size:19px;color:#0d7a35}' +
    '.qbresume{background:#fff3c4;border:3px solid #ff7a1a;border-radius:18px;padding:12px 14px;margin:0 0 12px}.qbresume b{display:block;font-size:18px}' +
    '.qbhalf{display:inline-block;width:48%;margin:8px 0 0 2%;font:inherit;font-weight:800;font-size:16px;border:0;border-radius:12px;padding:11px 6px;color:#fff;background:#7b2ff7;cursor:pointer}.qbhalf.b{background:#64748b}';
  if (G === 's1') css.textContent += '#tabB{display:none!important}'; // أولى ثانوي: المحافظات بس من أيقونة الواجهة، من غير تبويب بنك الأسئلة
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
        o.b = o.b.slice();
        o.star = STAR >= 0 && o.b.indexOf(STAR) >= 0;
        var had = BY[o.id];
        if (had) { o.b.forEach(function (b) { if (had.b.indexOf(b) < 0) had.b.push(b); }); if (o.star) had.star = true; return; }
        BY[o.id] = o; Q.push(o);
      });
    });
    // تصنيف المصادر: التقييمات والمدرسة / سلاح التلميذ / الأضواء / كتاب الامتحان
    BC = (j.B || []).map(function (n) { var c = {}; for (var k in CRE) if (CRE[k].test(n)) c[k] = 1; return c; });
    Q.forEach(function (o) { o.cat = {}; o.b.forEach(function (i) { var c = BC[i] || {}; for (var k in c) o.cat[k] = 1; }); });
    important();
  }
  /* الأسئلة المهمة: المعلومة اللي بتتكرر في أكتر من مصدر حتى لو الصياغة مختلفة + كل أسئلة كتاب التقييمات */
  var BC = [], NSMIN = 2;
  var CRE = { ts: /التقييمات|الكتاب المدرسي|اختبر نفسك|التقييم الأسبوعي|اختبار الدرس|أنشطة الدرس/, sl: /سلاح التلميذ/, ad: /الأضواء/, ex: /كتاب الامتحان/ };
  var CATS = [['all', '📋 الكل'], ['ts', '📘 التقييمات والمدرسة'], ['sl', '📗 سلاح التلميذ'], ['ad', '💡 الأضواء'], ['ex', '📕 كتاب الامتحان'], ['imp', '⭐ الأسئلة المهمة']];
  function important() {
    NSMIN = (D.B || []).length >= 8 ? 3 : 2;
    var byL = {};
    Q.forEach(function (o) { (byL[o.l] = byL[o.l] || []).push(o); o.nb = []; o.it = tk(o).filter(function (w) { return w.length > 2; }); });
    for (var l in byL) {
      var a = byL[l], inv = {};
      a.forEach(function (o, i) { o.it.forEach(function (w) { (inv[w] = inv[w] || []).push(i); }); });
      a.forEach(function (o, i) {
        var cnt = {};
        o.it.forEach(function (w) { var v = inv[w]; if (v.length > 40) return; v.forEach(function (k) { if (k > i) cnt[k] = (cnt[k] || 0) + 1; }); });
        for (var k in cnt) {
          var p = a[k], c = cnt[k];
          if (c >= 3 && c / Math.min(o.it.length, p.it.length) >= 0.7 && c / Math.max(o.it.length, p.it.length) >= 0.5) { o.nb.push(p); p.nb.push(o); }
        }
      });
    }
    Q.forEach(function (o) {
      var s = {};
      o.b.forEach(function (b) { s[b] = 1; });
      o.nb.forEach(function (p) { p.b.forEach(function (b) { s[b] = 1; }); });
      o.allB = Object.keys(s).map(Number);
      o.ns = o.allB.length;
      o.imp = o.star || o.ns >= NSMIN;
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
  var F = load('qbf', { s: 'all', k: '' });
  if (!F.c) F.c = F.st ? 'imp' : 'all';
  function saveF() { save('qbf', F); }
  // الدروس المختارة (أكتر من درس/وحدة مع بعض). فاضية = كل المنهج
  function lsOk() {
    if (!F.ls) { // ترحيل الاختيار القديم (درس واحد أو وحدة)
      F.ls = [];
      if (F.s && F.s.indexOf('l:') === 0 && D.L[+F.s.slice(2)]) F.ls = [+F.s.slice(2)];
      else if (F.s && F.s.indexOf('u:') === 0) D.L.forEach(function (l, i) { if (l.u === F.s.slice(2)) F.ls.push(i); });
    }
    F.ls = F.ls.filter(function (i) { return !!D.L[i]; });
    var m = {}; F.ls.forEach(function (i) { m[i] = 1; }); return m;
  }
  // أنواع الأسئلة المقالية (بتتعرف من صيغة السؤال)
  var ET = [['r', 'علل وفسّر'], ['d', 'دلل'], ['n', 'ماذا يحدث لو / النتائج'], ['l', 'العلاقة'], ['c', 'قارن والفرق'], ['p', 'المصطلحات (ما المقصود)'], ['f', 'أكمل'], ['z', 'اذكر ووضّح'], ['o', 'أسئلة قصيرة (مين/فين/إيه)']];
  function etype(o) {
    if (o.et) return o.et;
    var t = String(o.q || '').replace(/[ًٌٍَُِّْـ]/g, '').replace(/^[\s\-–•*\d.()٠-٩]+/, '');
    var r = /^(علل|عل |بم تفسر|بم نفسر|فسر|لماذا|لم )|(^|\s)(علل|بم تفسر)[:：]/.test(t) ? 'r'
      : /^(دلل|دلل على|استدل|ما الدليل)/.test(t) ? 'd'
      : /ماذا (يحدث|يترتب|حدث|لو|يتر)|ما (النتائج|نتائج|نتيجة|النتيجة|الذي يترتب|يترتب|أثر|اثر|الأثر|الاثر)|ما الذي (يحدث|ترتب|يترتب)|ماذا ترتب|توقع/.test(t) ? 'n'
      : /ما العلاق|ما علاق|العلاقة بين/.test(t) ? 'l'
      : /^(قارن|ما الفرق|وازن|ميز)|الفرق بين|(أوجه|وجه) (الشبه|الاختلاف)/.test(t) ? 'c'
      : /ما المقصود|ما المراد|ما معنى|ماذا (تعني|يعني|نعني)|^عرف|ما مفهوم|اكتب (المصطلح|المفهوم|ما تشير|ما يشير)|المصطلح|ما تشير إليه|ما يشير إليه/.test(t) ? 'p'
      : /\.{4,}|…|_{3,}|^أكمل|^اكمل/.test(t) ? 'f'
      : /(اذكرهما|اذكرها|اذكرهم)|^(اذكر|أذكر|عدد|وضح|اشرح|اكتب|صف|بين|حدد|ما (أهمية|اهمية|دور|أهم|اهم|مميزات|خصائص|أسباب|اسباب|واجب|مظاهر|أنواع|انواع|عوامل|مصادر|فوائد))/.test(t) ? 'z' : 'o';
    o.et = r; return r;
  }
  function pick(noK) {
    var ls = lsOk(), any = F.ls.length > 0, seen = {};
    var r = Q.filter(function (o) {
      if (any && !ls[o.l]) return false;
      if (F.c === 'imp') { if (!o.imp) return false; }
      else if (F.c !== 'all' && !o.cat[F.c]) return false;
      if (!noK) {
        if (F.k && o.k !== F.k) return false;
        if (F.k === 'e' && F.e && etype(o) !== F.e) return false;
      }
      return true;
    });
    if (F.c !== 'imp') return r;
    // المهمة: المعلومة تظهر مرة واحدة، ومعاها كل مصادرها
    return r.filter(function (o) {
      if (seen[o.id]) return false;
      seen[o.id] = 1;
      o.nb.forEach(function (p) { seen[p.id] = 1; });
      return true;
    });
  }
  function units() { var u = [], at = {}; D.L.forEach(function (l, i) { if (!(l.u in at)) { at[l.u] = u.length; u.push({ u: l.u, ix: [] }); } u[at[l.u]].ix.push(i); }); return u; }
  function scopeName() {
    var ls = lsOk();
    if (!F.ls.length) return 'كل المنهج';
    var parts = [], rest = 0;
    units().forEach(function (u) {
      var n = u.ix.filter(function (i) { return ls[i]; }).length;
      if (n && n === u.ix.length) parts.push(u.u);
      else if (n === 1 && F.ls.length === 1) parts.push(D.L[u.ix.filter(function (i) { return ls[i]; })[0]].t);
      else rest += n;
    });
    if (rest) parts.push(ar(rest) + (rest === 1 ? ' درس' : ' دروس'));
    return parts.join(' + ');
  }
  function catName() { var c = CATS.filter(function (p) { return p[0] === F.c; })[0]; return c && F.c !== 'all' ? ' • ' + c[1].replace(/^\S+\s/, '') : ''; }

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
    var names = (F.c === 'imp' && o.allB ? o.allB : o.b).map(function (i) { return D.B[i]; }).filter(Boolean);
    return names.length ? '📗 ' + names.join(' • ') : '';
  }
  function head(o, box, num) {
    if (o.star) box.appendChild(el('div', 'qbstar', '⭐ مهم • من كتاب التقييمات'));
    else if (o.imp) box.appendChild(el('div', 'qbstar', '⭐ مهم • المعلومة متكررة في ' + ar(o.ns) + ' مصادر'));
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
  // تصحيح إجابة الطالب المكتوبة: مقارنة كلمات الإجابة النموذجية بكلام الطالب
  function tokz(x) {
    return String(x || '').replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/[٠-٩]/g, function (d) { return d.charCodeAt(0) - 1632; }).replace(/[^\u0621-\u064Aa-z0-9\s]/gi, ' ').split(/\s+/)
      .map(function (w) { return w.replace(/^(وال|بال|لل|ال)(?=.{3,})/, ''); }).filter(function (w) { return w.length > 1; });
  }
  function typedOk(t, ans) {
    var st = tokz(t), ex = {};
    st.forEach(function (w) { ex[w] = 1; });
    function has(w) { if (ex[w]) return true; return st.some(function (u) { return u.length > 3 && w.length > 3 && (u.indexOf(w) === 0 || w.indexOf(u) === 0); }); }
    var best = 0;
    var cands = [ans.join(' ')].concat(ans.length > 1 ? ans : []);
    var all = tokz(cands[0]).filter(function (w, i, a) { return a.indexOf(w) === i; });
    if (!all.length) return false;
    var hit = all.filter(has).length, r = hit / all.length;
    return all.length <= 3 ? r >= 0.99 || (all.length === 3 && r >= 0.66) : r >= 0.6;
  }
  function card(o, opts) {
    opts = opts || {};
    var box = el('div', 'qbq' + (o.imp ? ' star' : ''));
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
      var ta = el('textarea', 'qbin'); ta.rows = 2; ta.placeholder = 'اكتب إجابتك هنا…';
      ta.style.cssText = 'width:100%;box-sizing:border-box;font:inherit;padding:8px;border:2px solid #cbd5e1;border-radius:10px;margin:6px 0';
      var ck2 = btn('qbo', '👀 قارن بالإجابة النموذجية', function () {
        if (!ta.value.trim()) { ta.focus(); return; }
        if (done) return;
        ta.readOnly = true; body.removeChild(ck2);
        body.appendChild(el('div', 'qbsrc', 'دي الإجابة النموذجية. قارنها بإجابتك واحكم على نفسك:'));
        body.appendChild(answerBox(o));
        var row = el('div');
        row.appendChild(btn('qbhalf', '✔ جاوبت صح', function () { row.parentNode.removeChild(row); finish(true, 1); body.appendChild(el('div', 'qbmsg ok', '👏 برافو')); }));
        row.appendChild(btn('qbhalf b', '✘ جاوبت غلط', function () { row.parentNode.removeChild(row); finish(false, 1); body.appendChild(el('div', 'qbmsg no', 'هترجع لك في المراجعة')); }));
        body.appendChild(row);
      });
      body.appendChild(ta); body.appendChild(ck2);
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
    // «مراجعة المحافظات والنماذج» بقت أيقونة في الواجهة الرئيسية (QBGOV.open)

    var f = el('div', 'card');
    f.appendChild(el('div', 'qblbl', '📚 هتذاكر إيه؟ (تقدر تختار أكتر من درس أو وحدة)'));
    var s = btn('qbsel qbpick', '', function () { pn.style.display = pn.style.display === 'none' ? '' : 'none'; setS(); });
    var pn = el('div', 'qbpanel'); pn.style.display = 'none';
    function setS() { s.textContent = '🗂️ ' + scopeName() + (pn.style.display === 'none' ? '  ▾' : '  ▴'); }
    function drawPn() {
      var ls = lsOk();
      pn.innerHTML = '';
      function ck(cls, text, on, mixed, fn) {
        var l = el('label', 'qbck ' + cls), i = el('input'); i.type = 'checkbox'; i.checked = on; i.indeterminate = !!mixed;
        i.onchange = function () { fn(i.checked); saveF(); drawPn(); setS(); refresh(); };
        l.appendChild(i); l.appendChild(document.createTextNode(text)); pn.appendChild(l);
      }
      ck('u', '🌍 كل المنهج', !F.ls.length, false, function () { F.ls = []; });
      units().forEach(function (u) {
        var n = u.ix.filter(function (i) { return ls[i]; }).length;
        ck('u', '📘 ' + u.u + ' (كلها)', n === u.ix.length, n && n < u.ix.length, function (v) {
          F.ls = F.ls.filter(function (i) { return u.ix.indexOf(i) < 0; });
          if (v) F.ls = F.ls.concat(u.ix);
        });
        u.ix.forEach(function (i) {
          ck('l', D.L[i].t, !!ls[i], false, function (v) { if (v) F.ls.push(i); else F.ls = F.ls.filter(function (x) { return x !== i; }); });
        });
      });
      pn.appendChild(btn('qbbig g', '✔ تمام', function () { pn.style.display = 'none'; setS(); }));
    }
    drawPn(); setS();
    f.appendChild(s); f.appendChild(pn);
    f.appendChild(el('div', 'qblbl', '📗 مصدر الأسئلة'));
    var bk = el('div');
    CATS.forEach(function (p) {
      if (p[0] !== 'all' && !Q.filter(function (o) { return p[0] === 'imp' ? o.imp : o.cat[p[0]]; }).length) return;
      bk.appendChild(chip(p[1], F.c === p[0], function () { F.c = p[0]; saveF(); home(); }));
    });
    f.appendChild(bk);
    f.appendChild(el('div', 'qblbl', '✏️ نوع السؤال'));
    var kk = el('div');
    f.appendChild(kk);
    function drawK() {
      var base = pick(1), kc = { m: 0, t: 0, e: 0 }, ec = {};
      base.forEach(function (o) { kc[o.k] = (kc[o.k] || 0) + 1; if (o.k === 'e') { var t = etype(o); ec[t] = (ec[t] || 0) + 1; } });
      kk.innerHTML = '';
      [['', 'الكل', base.length], ['m', 'اختر', kc.m], ['t', 'صح وغلط', kc.t], ['e', 'أسئلة مقالية', kc.e]].forEach(function (p) {
        if (p[0] && !p[2] && F.k !== p[0]) return; // النوع اللي مالوش أسئلة في المصدر ده مش بيظهر
        kk.appendChild(chip(p[1] + ' (' + ar(p[2]) + ')', F.k === p[0], function () { F.k = p[0]; F.e = ''; saveF(); home(); }));
      });
      if (F.k !== 'e') return;
      kk.appendChild(el('div', 'qblbl', '📝 أنهي نوع من المقالي؟'));
      [['', 'كل المقالي']].concat(ET).forEach(function (p) {
        var n = p[0] ? ec[p[0]] || 0 : kc.e;
        if (p[0] && !n && F.e !== p[0]) return;
        kk.appendChild(chip(p[1] + ' (' + ar(n) + ')', (F.e || '') === p[0], function () { F.e = p[0]; saveF(); home(); }));
      });
    }
    sec.appendChild(f);

    var cnt = el('div', 'qbcount'); sec.appendChild(cnt);
    var go = btn('qbbig t', '⏱️ امتحان تجريبي بالوقت', function () { mockSetup(); });
    sec.appendChild(go);
    listBox = el('div'); sec.appendChild(listBox);
    refresh();
    function refresh() {
      shown = pick(); drawK();
      cnt.textContent = '📝 ' + ar(shown.length) + ' سؤال • ' + scopeName() + catName();
      go.disabled = !shown.length;
      listBox.innerHTML = ''; shownN = 0;
      if (!shown.length) { listBox.appendChild(el('div', 'empty', 'مفيش أسئلة بالاختيار ده. جرّب «الكل» أو درس تاني.')); return; }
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

  /* ---------- مراجعة المحافظات والنماذج: كل محافظة ونموذج لوحدهم، بالترتيب، ونتيجة لكل واحد ---------- */
  var GOV = null, govLoading = false, GOVX = 'محافظات متنوعة', GOVF = 'نماذج الامتحانات النهائية', GOVT = 'نماذج كتاب التقييمات', ANS = [], BOOKGOV = [];
  function govAdd(map, order, g, m, o) {
    g = String(g).replace(/^محافظة\s+/, '').trim(); m = String(m || 'امتحان المحافظة').trim();
    if (!map[g]) { map[g] = { g: g, ms: [], at: {} }; order.push(g); }
    var G_ = map[g];
    if (!(m in G_.at)) { G_.at[m] = G_.ms.length; G_.ms.push({ m: m, q: [], seen: {} }); }
    var M = G_.ms[G_.at[m]];
    if (M.seen[o.id]) return;
    M.seen[o.id] = 1; M.q.push(o);
  }
  // أسئلة كتاب التقييمات (ملف الوزارة) بإجاباتها من الكتب، كل درس نموذج لوحده
  function ansObj(x) {
    var q = String(x.q || ''), a = String(x.a || ''), o;
    if (!q || !a || x.k === 'act') return null;
    if (x.k === 'm' && x.o && x.o.indexOf(a) >= 0) o = { k: 'm', o: x.o.slice(), c: a, x: '' };
    else if (x.k === 't' && /^(صح|صواب|خطأ|خطا)/.test(a)) {
      var v = /^(صح|صواب)/.test(a) ? 1 : 0, m = a.match(/التصويب\s*:?\s*(.+)$/);
      o = { k: 't', v: v, x: v ? '' : (m ? m[1] : a.replace(/^(خطأ|خطا)\s*[—–-]?\s*/, '')) };
    } else o = { k: 'e', code: '', a: a.split(/\n+/).filter(Boolean) };
    o.q = q; o.b = []; o.id = 'v' + hash(norm(q + '|' + x.p)); o.mp = x.mp || ''; o.red = !!x.r; o.gq = 1;
    return o;
  }
  function lessonName(l) {
    var L = (D && D.L) || [];
    for (var i = 0; i < L.length; i++) if (String(L[i].t).indexOf(l + ' ') === 0) return 'درس ' + L[i].t;
    return 'درس ' + l;
  }
  function govBuild(qa) {
    var map = {}, order = [], gi = [];
    (D.B || []).forEach(function (b, i) { if (b.indexOf('امتحانات المحافظات') >= 0) gi.push(i); });
    (qa || []).forEach(function (x) {
      var r = String(x.ref || ''), m, g, md;
      if ((m = r.match(/^امتحانات المحافظات\s*[–-]\s*(.+)$/))) { g = m[1]; md = ''; }
      else if ((m = r.match(/^امتحان محافظة\s+([^(]+?)\s*(?:\((.+)\))?$/))) { g = m[1]; md = m[2] || ''; }
      else if ((m = r.match(/^نماذج الامتحانات النهائية\s*[–-]\s*(.+)$/))) { g = GOVF; md = 'النموذج ' + m[1]; }
      else if ((m = r.match(/^تدريبات من امتحانات المحافظات\s*[–-]?\s*(.*)$/))) { g = GOVX; md = m[1] || ''; }
      else return;
      var id = 'g' + hash(norm(x.q));
      var o = BY[id] || (BY[id] = { k: 'e', b: [], q: x.q, a: String(x.a || '').split(/\n+/).filter(Boolean), id: id, gq: 1 });
      govAdd(map, order, g, md, o);
    });
    if (gi.length) Q.forEach(function (o) {
      for (var i = 0; i < gi.length; i++) if (o.b.indexOf(gi[i]) >= 0) { govAdd(map, order, GOVX, D.L[o.l] ? D.L[o.l].u : '', o); return; }
    });
    // امتحانات المحافظات من كتاب سلاح التلميذ بإجاباتها النموذجية
    BOOKGOV.forEach(function (bg) {
      (bg.qs || []).forEach(function (x, i) {
        var o = { b: [], q: x.q, id: 'k' + hash(norm(bg.g + '|' + x.q)), gq: 1, mp: x.mp || '' };
        if (x.k === 'm') { o.k = 'm'; o.o = x.o.slice(); o.c = x.c; o.x = x.x || ''; }
        else if (x.k === 't') { o.k = 't'; o.v = x.v ? 1 : 0; o.x = x.x || ''; }
        else { o.k = 'e'; o.code = ''; o.a = x.a || []; }
        BY[o.id] = BY[o.id] || o;
        govAdd(map, order, bg.g, (bg.src || 'امتحان المحافظة (سلاح التلميذ)') + ' – ' + bg.adm, BY[o.id]);
      });
    });
    var ls = [];
    ANS.forEach(function (x) { var o = ansObj(x); if (!o) return; var l = String(x.l || ''); if (ls.indexOf(l) < 0) ls.push(l); BY[o.id] = BY[o.id] || o; });
    ls.sort(function (a, b) { if (!a || !b) return a ? -1 : b ? 1 : 0; var x = a.split('.'), y = b.split('.'); return (+x[0] - +y[0]) || (+x[1] - +y[1]) || 0; });
    ls.forEach(function (l) { ANS.forEach(function (x) { if (String(x.l || '') !== l) return; var o = ansObj(x); if (o) govAdd(map, order, GOVT, l ? lessonName(l) : 'أسئلة تانية', BY[o.id]); }); });
    var rank = function (g) { return g === GOVF ? 2 : g === GOVT ? 2.5 : g === GOVX ? 3 : 1; };
    order.sort(function (a, b) { return rank(a) - rank(b) || (a < b ? -1 : a > b ? 1 : 0); });
    GOV = order.map(function (g) { var x = map[g]; x.ms.forEach(function (M) { delete M.seen; }); delete x.at; return x; });
  }
  function govLoad(cb) {
    if (GOV) return cb();
    if (govLoading) return;
    govLoading = true;
    var x = new XMLHttpRequest();
    x.open('GET', 'qa.json', true);
    var qa = null, left = 3;
    function done() { if (--left) return; govLoading = false; govBuild(qa || []); cb(); }
    x.onload = function () { var j = null; try { j = JSON.parse(x.responseText); } catch (e) {} qa = x.status >= 200 && x.status < 300 && j && j.length ? j : []; done(); };
    x.onerror = done;
    x.send();
    var y = new XMLHttpRequest();
    y.open('GET', '../moe/ans-' + G + '.json', true);
    y.onload = function () { var j = null; try { j = JSON.parse(y.responseText); } catch (e) {} if (y.status >= 200 && y.status < 300 && j && j.items) ANS = j.items; done(); };
    y.onerror = done;
    y.send();
    var z = new XMLHttpRequest();
    z.open('GET', 'gov.json', true);
    z.onload = function () { var j = null; try { j = JSON.parse(z.responseText); } catch (e) {} if (z.status >= 200 && z.status < 300 && j && j.length) BOOKGOV = j; done(); };
    z.onerror = done;
    z.send();
  }
  function govKey(gi, mi) { return GOV[gi].g + '|' + GOV[gi].ms[mi].m; }
  function govCount() { var n = 0; GOV.forEach(function (g) { g.ms.forEach(function (m) { n += m.q.length; }); }); return n; }
  function govCard(slot) {
    govLoad(function () {
      slot.innerHTML = '';
      slot.appendChild(el('b', null, '🏛️ مراجعة المحافظات والنماذج'));
      var run = load('govrun', null);
      if (!GOV.length) { slot.appendChild(el('div', 'qbsrc', 'لسه مفيش امتحانات محافظات متسجّلة لصفك. أول ما تنزل هتلاقيها هنا.')); return; }
      slot.appendChild(el('div', 'qbsrc', ar(GOV.length) + ' مجموعة • ' + ar(govCount()) + ' سؤال. اختار محافظة أو أكتر ونماذجها، وهتتراجع بالترتيب.'));
      if (run && run.p && run.i < run.p.length) slot.appendChild(btn('qbbig r', '▶️ كمّل المراجعة اللي بدأتها', function () { govExt = 2; govRun(run); }));
      slot.appendChild(btn('qbbig', '🏛️ اختار المحافظات', govSetup));
    });
  }
  function govSetup() {
    var v = overlay('🏛️ مراجعة المحافظات', gback);
    var sel = load('govsel', {}), box = el('div', 'card'), go;
    v.body.appendChild(el('div', 'qblbl', 'اختار المحافظات والنماذج (تقدر تختار أكتر من واحد):'));
    v.body.appendChild(box);
    function any() { for (var k in sel) if (sel[k]) return true; return false; }
    function ck(cls, text, on, mixed, fn) {
      var l = el('label', 'qbck ' + cls), i = el('input'); i.type = 'checkbox'; i.checked = on; i.indeterminate = mixed;
      i.onchange = function () { fn(i.checked); save('govsel', sel); draw(); };
      l.appendChild(i); l.appendChild(document.createTextNode(' ' + text)); box.appendChild(l);
    }
    function draw() {
      box.innerHTML = '';
      var all = 0, on = 0;
      GOV.forEach(function (g, gi) { g.ms.forEach(function (m, mi) { all++; if (sel[govKey(gi, mi)]) on++; }); });
      ck('u', '✅ كل المحافظات والنماذج', on === all, on && on < all, function (c) { GOV.forEach(function (g, gi) { g.ms.forEach(function (m, mi) { sel[govKey(gi, mi)] = c; }); }); });
      GOV.forEach(function (g, gi) {
        var n = 0, q = 0; g.ms.forEach(function (m, mi) { q += m.q.length; if (sel[govKey(gi, mi)]) n++; });
        ck('u', '📍 ' + g.g + ' (' + ar(q) + ' سؤال)', n === g.ms.length, n && n < g.ms.length, function (c) { g.ms.forEach(function (m, mi) { sel[govKey(gi, mi)] = c; }); });
        if (g.ms.length > 1 || g.ms[0].m !== 'امتحان المحافظة') g.ms.forEach(function (m, mi) {
          ck('l', m.m + ' (' + ar(m.q.length) + ')', !!sel[govKey(gi, mi)], false, function (c) { sel[govKey(gi, mi)] = c; });
        });
      });
      if (go) go.disabled = !any();
    }
    draw();
    go = btn('qbbig t', '▶️ ابدأ المراجعة', function () {
      var p = [];
      GOV.forEach(function (g, gi) { g.ms.forEach(function (m, mi) { if (sel[govKey(gi, mi)]) m.q.forEach(function (o) { p.push([gi, mi, o.id]); }); }); });
      if (p.length) { govExt = govExt === 2 ? 2 : 0; govRun({ p: p, i: 0, r: {} }); }
    });
    go.disabled = !any();
    v.body.appendChild(go);
  }
  function govRun(run) {
    run.p = run.p.filter(function (x) { return GOV[x[0]] && GOV[x[0]].ms[x[1]] && BY[x[2]]; });
    var v = overlay('🏛️ مراجعة المحافظات', function () { save('govrun', run); gback(); });
    function step() {
      save('govrun', run);
      if (run.i >= run.p.length) return govResult(run);
      var x = run.p[run.i], g = GOV[x[0]], m = g.ms[x[1]], o = BY[x[2]], key = govKey(x[0], x[1]);
      var tot = run.p.length, pct = Math.round(run.i * 100 / tot);
      v.body.innerHTML = '';
      var h = el('div', 'qbrev');
      h.appendChild(el('b', null, (g.g === GOVT ? '📘 ' : '📍 ') + g.g + ' • ' + m.m));
      h.appendChild(el('div', 'qbsrc', 'سؤال ' + ar(run.i + 1) + ' من ' + ar(tot) + ' • الإنجاز ' + ar(pct) + '٪ • فاضل ' + ar(tot - run.i) + ' سؤال'));
      var bar = el('div', 'qbprog'), fill = el('i'); fill.style.width = pct + '%'; bar.appendChild(fill); h.appendChild(bar);
      v.body.appendChild(h);
      var nx = btn('qbbig t', '⬅ السؤال اللي بعده', function () { run.i++; step(); if (ov) ov.scrollTop = 0; });
      nx.style.display = 'none';
      var got = false;
      if (o.mp) {
        var im = el('img', 'qbmp'); im.alt = ''; im.src = '../moe/maps/' + G + '/' + o.mp + '.webp';
        im.onclick = function () { im.className = /big/.test(im.className) ? 'qbmp' : 'qbmp big'; };
        v.body.appendChild(im);
      }
      if (o.red) v.body.appendChild(el('div', 'qbred', '🔴 الإجابة دي مش أكيدة 100٪، ابقى راجع السؤال ده مع مستر شريف'));
      v.body.appendChild(card(o, { noSim: 1, onDone: function (ok) {
        got = true;
        var r = run.r[key] || (run.r[key] = [0, 0]); r[1]++; if (ok) r[0]++;
        nx.style.display = ''; save('govrun', run);
      } }));
      v.body.appendChild(nx);
      v.body.appendChild(btn('qbbig g', '⏭ تخطي السؤال', function () { var r = run.r[key] || (run.r[key] = [0, 0]); if (!got) r[1]++; run.i++; step(); if (ov) ov.scrollTop = 0; }));
    }
    step();
  }
  function govResult(run) {
    save('govrun', null);
    var v = overlay('📊 نتيجة مراجعة المحافظات', gback);
    var tg = 0, tt = 0, per = {};
    run.p.forEach(function (x) { var k = govKey(x[0], x[1]); if (per[k]) return; per[k] = 1; var r = run.r[k] || [0, 0]; tg += r[0]; tt += r[1]; });
    v.body.appendChild(el('div', 'qbscore', 'النتيجة الإجمالية: ' + ar(tg) + ' من ' + ar(tt)));
    var done = {};
    run.p.forEach(function (x) {
      var g = GOV[x[0]];
      if (done[x[0]]) return; done[x[0]] = 1;
      var c = el('div', 'qbq'), gg = 0, gt = 0, lines = [];
      g.ms.forEach(function (m, mi) { var r = run.r[govKey(x[0], mi)]; if (!r) return; gg += r[0]; gt += r[1]; lines.push(m.m + ': ' + ar(r[0]) + ' من ' + ar(r[1])); });
      c.appendChild(el('div', 'qbtx', '📍 ' + g.g + ': ' + ar(gg) + ' من ' + ar(gt)));
      lines.forEach(function (t) { c.appendChild(el('div', 'qbsrc', '• ' + t)); });
      v.body.appendChild(c);
    });
    v.body.appendChild(el('div', 'qbsrc', 'الأسئلة اللي غلطت فيها هترجع لك في «مراجعة النهارده».'));
    v.body.appendChild(btn('qbbig', govExt === 2 ? '🏛️ رجوع للمحافظات' : govExt ? '➡ رجوع' : '🏠 رجوع لبنك الأسئلة', gback));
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
  // حفظ أرقام مواد القوانين والاتفاقيات (مش مناسب للامتحان) — إلا لو السؤال أساسي (من التقييمات أو متكرر جدًا)
  function rote(o) {
    var t = dg(o.q), a = dg(o.k === 'm' ? o.c : o.k === 'e' ? (o.a || []).join(' ') : o.x || '');
    if (/(المادة|مادة)\s*(رقم\s*)?\d|رقم\s*\d|(القانون|القرار) رقم/.test(t + ' ' + a)) return true;
    return /اتفاقي|معاهد|مؤتمر|قانون|دستور|مادة/.test(t) && /\d/.test(a) && a.replace(/[\d\s.،()\-]|عام|سنة|سنه|رقم|م(?![ء-ي])|هـ/g, '').length < 8;
  }
  function core(o) { return o.star || o.ns > NSMIN; }
  // أسئلة الفهم: علل، ماذا يترتب، النتائج، قارن، الفرق، استنتج، العلاقة، دلل
  var UND = /تفسر|علل|فسر|لماذا|ماذا يحدث|ماذا لو|يترتب|ترتب|النتائج|نتيجة|قارن|الفرق|أوجه|اوجه|استنتج|العلاقة|العلاقه|دلل|برهن|أثر|اثر/;
  function choose(pool, n) {
    var a = pool.filter(function (o) { return core(o) || (!isDate(o) && !rote(o)); }), out = [];
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    var auto = a.filter(function (o) { return o.k !== 'e'; }), es = a.filter(function (o) { return o.k === 'e'; });
    es = es.map(function (o) { return [Math.random() * (UND.test(o.q) ? 1 : 0.45) + (o.imp ? 0.15 : 0), o]; }).sort(function (x, y) { return y[0] - x[0]; }).map(function (x) { return x[1]; });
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
  // «🏛️ المحافظات» في آخر قايمة الدروس (moe-st.js): كل محافظة امتحانها كامل لوحده
  // govExt: ٠ من بنك الأسئلة، ١ من الدروس، ٢ من أيقونة الواجهة
  var govExt = 0;
  function gback() {
    if (govExt === 2) return govMenu();
    govExt = 0; closeOv(); home();
  }
  function govMenu() {
    govExt = 2;
    var v = overlay('🏛️ مراجعة المحافظات والنماذج', function () { govExt = 0; closeOv(); });
    var gv = el('div', 'qbrev qbgov'); v.body.appendChild(gv); govCard(gv);
    // كل محافظة لوحدها بأسئلتها: دوسة واحدة تبدأ امتحانها كامل
    govLoad(function () {
      if (!GOV.length) return;
      v.body.appendChild(el('div', 'qblbl', 'أو اختار محافظة وحل امتحانها كامل:'));
      GOV.forEach(function (g, gi) {
        var n = 0; g.ms.forEach(function (m) { n += m.q.length; });
        var c = el('div', 'qbgv');
        c.appendChild(btn('qbbig', (g.g === GOVT ? '📘 ' : '📍 ') + g.g + ' (' + ar(n) + ' سؤال)', function () { govGo(gi); }));
        if (g.ms.length > 1) g.ms.forEach(function (m, mi) {
          c.appendChild(btn('qbgm', m.m + ' (' + ar(m.q.length) + ')', function () { govGo(gi, mi); }));
        });
        v.body.appendChild(c);
      });
    });
  }
  function govGo(gi, mi) {
    var p = [];
    GOV[gi].ms.forEach(function (m, j) { if (mi == null || mi === j) m.q.forEach(function (o) { p.push([gi, j, o.id]); }); });
    if (p.length) { govExt = 2; govRun({ p: p, i: 0, r: {} }); }
  }
  window.QBGOV = {
    open: function () {
      if (D) return govMenu();
      var v = overlay('🏛️ مراجعة المحافظات والنماذج', closeOv);
      v.body.appendChild(el('div', 'empty', '⏳ بجهّز امتحانات المحافظات…'));
      var me = ov;
      if (!loading) start();
      var t = 0, iv = setInterval(function () {
        if (ov !== me) { clearInterval(iv); return; }
        if (D) { clearInterval(iv); govMenu(); }
        else if (!loading || ++t > 150) {
          clearInterval(iv); v.body.innerHTML = '';
          v.body.appendChild(el('div', 'empty', 'الامتحانات لسه ما نزلتش على موبايلك. افتح النت مرة وجرّب تاني.'));
        }
      }, 200);
    },
    list: function (cb) {
      function go() { govLoad(function () { cb(GOV.map(function (g) { var n = 0; g.ms.forEach(function (m) { n += m.q.length; }); return { g: g.g, n: n, ms: g.ms.map(function (m) { return { m: m.m, n: m.q.length }; }) }; })); }); }
      if (D) return go();
      if (!loading) start();
      var t = 0, iv = setInterval(function () { if (D) { clearInterval(iv); go(); } else if (++t > 150) { clearInterval(iv); cb(null); } }, 200);
    },
    run: function (gi, mi) {
      if (!GOV || !GOV[gi]) return;
      var p = [];
      GOV[gi].ms.forEach(function (m, j) { if (mi == null || mi === j) m.q.forEach(function (o) { p.push([gi, j, o.id]); }); });
      if (p.length) { govExt = 1; govRun({ p: p, i: 0, r: {} }); }
    }
  };
  function keepMk() { if (curMk && timer) save('mock', curMk); }
  window.addEventListener('pagehide', keepMk);
  document.addEventListener('visibilitychange', keepMk);
})();

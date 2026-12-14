/* © 2026 مستر شريف حشيش — جميع الحقوق محفوظة. ممنوع النسخ أو التعديل أو إعادة الاستخدام أو النشر بدون إذن كتابي من مستر شريف حشيش. */
/* الشاشة الرئيسية للطالب: شاشة واحدة من غير سكرول. كل زرار بيشغّل الوظيفة الموجودة أصلًا. ES5 */
(function () {
  'use strict';
  var G = window.GRADE || 'g4', LS = 'school-' + G + '-';
  var URL_ = 'https://script.google.com/macros/s/AKfycbyPa7ruyFQzxySODbd3O2CE7EGuzHk--TmAZmOgCKT1YWx-nrVHRXeO4QyA_zkbb2U/exec';
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function add(p, tag, cls, text) { return p.appendChild(el(tag, cls, text)); }
  function get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function put(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function json(k) { try { return JSON.parse(get(k) || 'null'); } catch (e) { return null; } }
  function myName() { return (get(LS + 'name') || get('school-name')).trim(); }
  var main = document.querySelector('main'), nav = document.querySelector('nav');
  if (!main || !nav || $('hm')) return;

  var css = el('style');
  css.textContent =
    'body.onhome>header,body.onhome>nav,body.onhome>main{display:none}body.onhome{overflow:hidden}' +
    'main{min-height:100vh}.hmback{margin:-4px 0 12px;border-radius:14px}' +
    '#hm{position:fixed;top:0;left:0;right:0;bottom:0;z-index:5;overflow:hidden;display:-webkit-flex;display:flex;-webkit-flex-direction:column;flex-direction:column;background:linear-gradient(180deg,#fdf0ff,#eef6ff 55%,#fff6e3);line-height:1.35;font-size:16px}' +
    '#hm.hide{display:none}#hm button{font:inherit;cursor:pointer;border:0;padding:0;margin:0;color:inherit;line-height:1.3}' +
    '#hm>div{min-height:0;margin:0 .5em .45em}' +
    '.hmtop{-webkit-flex:11 1 0;flex:11 1 0;display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center;margin:0 0 .45em!important;padding:0 .7em;color:#fff;background:linear-gradient(135deg,#7b2ff7,#e6399b 65%,#ff8a3d);border-radius:0 0 1.4em 1.4em}' +
    '.hmttl{-webkit-flex:none;flex:none}.hmttl b{display:block;font-size:1.15em;font-weight:900;white-space:nowrap}' +
    '.hmgr{display:inline-block;background:#ffe45c;color:#4c0fa8;border-radius:2em;padding:0 .7em;font-size:.8em;font-weight:900;white-space:nowrap}' +
    '.hmlogo{width:5em;height:5em;max-height:96%;-webkit-flex:none;flex:none;margin:0 .2em;object-fit:contain}' +
    '.hmbw{-webkit-flex:1 1 0;flex:1 1 0;text-align:left}#hm .hmbell{background:none;color:#fff;font-size:.75em;font-weight:900;position:relative;text-align:center}' +
    '.hmbell i{display:block;font-style:normal;font-size:2.3em;line-height:1.1}.hmbell u{position:absolute;top:-.1em;right:0;background:#ff1f4b;border-radius:2em;min-width:1.7em;text-decoration:none;font-size:.95em;padding:0 .3em}' +
    '.hmme{-webkit-flex:14 1 0;flex:14 1 0;display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center;background:#fff;border:3px solid #ffd23f;border-radius:1.2em;padding:.25em .5em}' +
    '.hmph{-webkit-flex:none;flex:none;text-align:center;margin-left:.6em}.hmph span{display:block;width:4.2em;height:4.2em;border-radius:50%;border:3px solid #f5b301;background:#f1e6ff center/cover no-repeat;margin:0 auto;font-size:1em;line-height:3.9em}' +
    '#hm .hmcam{background:#7b2ff7;color:#fff;border-radius:2em;padding:0 .5em;font-size:.68em;font-weight:900;white-space:nowrap}' +
    '.hmmid{-webkit-flex:1 1 0;flex:1 1 0;min-width:0;text-align:center}.hmhi{font-size:.9em;font-weight:900;color:#2a1650;max-height:2.7em;overflow:hidden}' +
    '#hm .hmlvl{background:#ffe45c;color:#4c0fa8;border-radius:2em;padding:.2em .5em;font-size:.66em;font-weight:900;margin-top:.3em}' +
    '#hm .hmgrd{-webkit-flex:none;flex:none;width:6.2em;background:linear-gradient(135deg,#7b2ff7,#4c1d95);color:#fff;border-radius:1em;padding:.2em;margin-right:.4em;font-weight:800}.hmgrd i{display:block;font-style:normal;font-size:1.5em}.hmgrd span{display:block;font-size:.66em}' +
    '.hmr{display:-webkit-flex;display:flex}.hmr1{-webkit-flex:17 1 0;flex:17 1 0}.hmr2{-webkit-flex:15 1 0;flex:15 1 0}' +
    '#hm .hmc{-webkit-flex:1 1 0;flex:1 1 0;min-width:0;margin:0 .2em;background:#fff;border-radius:1.1em;box-shadow:0 3px 0 rgba(0,0,0,.14);display:-webkit-flex;display:flex;-webkit-flex-direction:column;flex-direction:column;overflow:hidden;position:relative;text-align:center}' +
    '.hmc i{display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center;-webkit-justify-content:center;justify-content:center;-webkit-flex:1 1 0;flex:1 1 0;min-height:0;width:100%;font-style:normal;font-size:2em;line-height:1}' +
    '.hmc b{display:block;width:100%;font-weight:900;font-size:.92em;color:#2a1650;padding:.1em .1em 0}.hmc span{display:block;width:100%;font-size:.66em;color:#4b5563;padding:0 .2em .3em}' +
    '.hmc u{position:absolute;top:.3em;right:-1.6em;width:6em;-webkit-transform:rotate(35deg);transform:rotate(35deg);background:#ff1f4b;color:#fff;font-size:.68em;font-weight:900;text-decoration:none}' +
    '.hmblue i{background:linear-gradient(135deg,#2563eb,#38bdf8)}.hmpur i{background:linear-gradient(135deg,#7b2ff7,#c084fc)}.hmsky i{background:linear-gradient(135deg,#0ea5e9,#7dd3fc)}.hmgreen i{background:linear-gradient(135deg,#16a34a,#86efac)}.hmor i{background:linear-gradient(135deg,#ea580c,#fbbf24)}' +
    '.hmst{-webkit-flex:23 1 0;flex:23 1 0;display:-webkit-flex;display:flex;-webkit-flex-direction:column;flex-direction:column;background:#fff;border:3px solid #7b2ff7;border-radius:1.1em;overflow:hidden}' +
    '.hmsh{-webkit-flex:none;flex:none;display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center;background:linear-gradient(135deg,#4c1d95,#7b2ff7);color:#fff;padding:.1em .5em}' +
    '.hmsh div{-webkit-flex:1;flex:1;text-align:center}.hmsh b{color:#ffe45c;font-weight:900}.hmsh small{display:inline-block;background:#ffe45c;color:#4c0fa8;border-radius:2em;padding:0 .6em;font-size:.65em;font-weight:900;margin-right:.5em}' +
    '#hm .hmmore{background:#ffd23f;color:#4c0fa8;border-radius:2em;padding:0 .6em;font-size:.72em;font-weight:900}' +
    '.hmsl{-webkit-flex:1 1 0;flex:1 1 0;min-height:0;display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center;-webkit-justify-content:center;justify-content:center;overflow:hidden}' +
    '.hms{width:20%;min-width:0;text-align:center}.hms span{display:block;width:2.7em;height:2.7em;line-height:2.4em;margin:0 auto;border-radius:50%;border:3px double #f5b301;background:#fff7d1 center/cover no-repeat;color:#6a17d6;font-weight:900}' +
    '.hms b{display:block;background:#ffe45c;border-radius:2em;font-size:.6em;margin:0 .2em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#2a1650}.hms em{display:block;font-style:normal;font-weight:900;font-size:.72em;color:#6a17d6}' +
    '.hmno{font-size:.8em;color:#6b4ba8;text-align:center;padding:0 1em}' +
    '#hm .hmfact{-webkit-flex:11 1 0;flex:11 1 0;display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center;background:#fffbe6;border:3px solid #ffd23f;border-radius:1.1em;padding:0 .5em;margin:0 .5em .1em;overflow:hidden;text-align:center}' +
    '.hmfact i{font-style:normal;font-size:1.7em}.hmfact div{-webkit-flex:1;flex:1;min-width:0;padding:0 .3em}.hmfact b{display:block;font-size:.85em;color:#6a17d6;font-weight:900}.hmfact span{display:block;font-size:.68em;line-height:1.5;max-height:3em;overflow:hidden;color:#2a1650}' +
    '.hmfact svg{width:3.6em;height:2.6em;-webkit-flex:none;flex:none}' +
    '#hm>.hmver{-webkit-flex:none;flex:none;margin:0;text-align:center;font-size:9px;opacity:.5;line-height:1.3}' +
    '#hmp{position:fixed;top:0;left:0;right:0;bottom:0;z-index:6;background:#f4eefc;overflow:auto;-webkit-overflow-scrolling:touch}#hmp .hmpb{max-width:640px;margin:0 auto;padding:12px}' +
    '.hmli{display:-webkit-flex;display:flex;-webkit-justify-content:space-between;justify-content:space-between;background:#fff;border-radius:12px;padding:10px 14px;margin-bottom:8px;font-weight:800}' +
    '#hmt{position:fixed;left:10px;right:10px;bottom:14px;z-index:8;background:#2a1650;color:#fff;border-radius:14px;padding:10px 14px;text-align:center;font-weight:800}';
  document.head.appendChild(css);

  var hm = el('div'); hm.id = 'hm';

  /* ---------- أعلى الشاشة ---------- */
  var top = add(hm, 'div', 'hmtop'), ttl = add(top, 'div', 'hmttl');
  add(ttl, 'b', null, 'الدراسات أسهل');
  add(ttl, 'span', 'hmgr', '🎓 ' + (($('gname') && $('gname').textContent) || ''));
  var logo = add(top, 'img', 'hmlogo'); logo.src = '../logo.webp'; logo.alt = '';
  var bell = add(add(top, 'div', 'hmbw'), 'button', 'hmbell'); bell.type = 'button';
  add(bell, 'i', null, '🔔'); add(bell, 'span', null, 'الإشعارات');
  var badge = add(bell, 'u', 'hide');

  /* ---------- كارت الطالب ---------- */
  var me = add(hm, 'div', 'hmme'), ph = add(me, 'div', 'hmph'), pic = add(ph, 'span');
  var cam = add(ph, 'button', 'hmcam', '📷 تغيير الصورة'); cam.type = 'button';
  var file = add(ph, 'input', 'hide'); file.type = 'file'; file.accept = 'image/*';
  function drawPic() { var p = get(LS + 'photo'); pic.style.backgroundImage = p ? 'url(' + p + ')' : ''; pic.textContent = p ? '' : '👤'; }
  cam.onclick = pic.onclick = function () { file.value = ''; file.click(); };
  file.onchange = function () {
    var f = file.files && file.files[0]; if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      var im = new Image();
      im.onload = function () {
        var s = Math.min(im.width, im.height), c = document.createElement('canvas');
        c.width = c.height = 240;
        c.getContext('2d').drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, 240, 240);
        if (!put(LS + 'photo', c.toDataURL('image/jpeg', 0.82))) toast('مفيش مساحة على الموبايل لحفظ الصورة.');
        drawPic(); drawStars();
      };
      im.onerror = function () { toast('الملف ده مش صورة.'); };
      im.src = r.result;
    };
    r.readAsDataURL(f);
  };
  var mid = add(me, 'div', 'hmmid'), hi = add(mid, 'div', 'hmhi');
  var lvl = add(mid, 'button', 'hmlvl', 'مستواك عند مستر شريف ⭐'); lvl.type = 'button';
  var grd = add(me, 'button', 'hmgrd'); grd.type = 'button';
  add(grd, 'i', null, '📊'); add(grd, 'span', null, 'عرض تفاصيل درجاتك وتقييماتك');
  lvl.onclick = grd.onclick = grades;
  function drawName() {
    var n = myName().split(/\s+/).slice(0, 2).join(' ');
    hi.textContent = 'أهلاً يا ' + (n || 'بطل') + ' 👋';
  }
  hi.onclick = function () { if (!myName()) askName(); };

  /* ---------- الكروت ---------- */
  function card(row, color, icon, title, sub, fn) {
    var b = add(row, 'button', 'hmc ' + color); b.type = 'button';
    add(b, 'i', null, icon); add(b, 'b', null, title); add(b, 'span', null, sub); b.onclick = fn; return b;
  }
  var r1 = add(hm, 'div', 'hmr hmr1'), r2 = add(hm, 'div', 'hmr hmr2');
  var les = card(r1, 'hmblue', '📖', 'الدروس', 'شاهد دروسك', function () { put(LS + 'home-seen', sig()); leave('tabL'); });
  var rib = add(les, 'u', 'hide', 'جديد');
  if (G !== 's1') card(r1, 'hmpur', '📋', 'بنك الأسئلة', 'اختبر معلوماتك', function () { if ($('tabB')) leave('tabB'); else toast('لحظة، بنك الأسئلة بيتحمّل…'); });
  card(r1, 'hmsky', '💬', 'اسأل مستر شريف', 'سؤالك يهمنا', function () { leave('tabA'); });
  card(r2, 'hmgreen', '👨‍👩‍👦 ✅', 'ولي الأمر امتحن ابنك', 'واختر الدروس وشوف نتيجته بنفسك', function () {
    if (!myName()) { askName(); return; }
    $('parentBtn').click();
  });
  card(r2, 'hmor', '🔄', 'تحديث الدروس', 'احصل على أحدث محتوى تعليمي', function () {
    if (navigator.onLine === false) toast('مفيش نت دلوقتي. الدروس اللي نزلت قبل كده شغالة عادي.');
    else toast('جاري التحديث…');
    $('upd').click();
  });

  /* ---------- نجوم الحصة ---------- */
  var st = add(hm, 'div', 'hmst'), sh = add(st, 'div', 'hmsh');
  add(sh, 'span', null, '🏆');
  var sht = add(sh, 'div'); add(sht, 'b', null, '⭐ نجوم الحصة ⭐'); var shs = add(sht, 'small', null, 'المتميزون اليوم');
  var more = add(sh, 'button', 'hmmore', 'المزيد ←'); more.type = 'button';
  var sl = add(st, 'div', 'hmsl');
  function pct(n) { return n + '%'; }
  function today() { var d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); }
  function drawStars() {
    var s = json(LS + 'stars'), list = (s && s.list) || [];
    shs.textContent = !list.length || s.date === today() ? 'المتميزون اليوم' : 'متميزو آخر حصة';
    more.className = 'hmmore' + (list.length ? '' : ' hide');
    sl.innerHTML = '';
    if (!list.length) { add(sl, 'div', 'hmno', '🌟 لسه مفيش نتائج للحصة. ذاكر كويس وخليك أول النجوم!'); return; }
    list.slice(0, 5).forEach(function (x) {
      var d = add(sl, 'div', 'hms'), a = add(d, 'span'), p = x.me ? get(LS + 'photo') : '';
      if (p) a.style.backgroundImage = 'url(' + p + ')'; else a.textContent = String(x.n).charAt(0);
      add(d, 'b', null, String(x.n).split(/\s+/).slice(0, 2).join(' ')); add(d, 'em', null, pct(x.p));
    });
  }
  more.onclick = function () {
    var s = json(LS + 'stars'); if (!s) return;
    var body = panel('🏆 نجوم الحصة');
    s.list.forEach(function (x) { var r = add(body, 'div', 'hmli'); add(r, 'span', null, '⭐ ' + x.n); add(r, 'span', null, pct(x.p)); });
  };
  var asked = 0;
  function loadStars() {
    var act = json(LS + 'act');
    if (!act || !act.c || navigator.onLine === false || Date.now() - asked < 60000) return;
    asked = Date.now();
    var x = new XMLHttpRequest();
    x.open('POST', URL_, true); x.setRequestHeader('Content-Type', 'text/plain;charset=utf-8'); x.timeout = 40000;
    x.onload = function () {
      try { var j = JSON.parse(x.responseText); if (j.ok && j.list) { put(LS + 'stars', JSON.stringify({ date: j.date, list: j.list })); drawStars(); } } catch (e) {}
    };
    x.send(JSON.stringify({ a: 'stars', g: G, d: act.d }));
  }
  window.addEventListener('online', loadStars);

  /* ---------- اعرف معلومة جديدة ---------- */
  var fact = add(hm, 'button', 'hmfact'); fact.type = 'button';
  add(fact, 'i', null, '💡');
  var ft = add(fact, 'div'); add(ft, 'b', null, 'اعرف معلومة جديدة'); var fx = add(ft, 'span', null, 'دوس واعرفها 👈');
  fact.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 72 48" aria-hidden="true"><circle cx="60" cy="10" r="7" fill="#ffb020"/><path d="M2 46 26 8l24 38z" fill="#e0a34a"/><path d="M26 8l24 38H32z" fill="#b97a2a"/><path d="M36 46 53 22l17 24z" fill="#edb860"/><path d="M53 22l17 24H57z" fill="#c8892f"/></svg>');
  var tries = 0;
  (function drawFact() {
    if (window.SHX_TODAY) { var t = window.SHX_TODAY(); fx.textContent = t.it[0]; return; }
    if (++tries < 40) setTimeout(drawFact, 300);
  })();
  fact.onclick = function () {
    var body = panel('💡 اعرف معلومة جديدة'), ix = document.querySelector('.exbtn.ix');
    if (ix) { borrow(body, ix); ix.click(); } else add(body, 'div', 'card', fx.textContent);
  };

  var ver = add(hm, 'div', 'hmver');
  function drawVer() { ver.textContent = '© 2026 مستر شريف حشيش' + (window.APP_VERSION ? ' • الإصدار ' + window.APP_VERSION : ''); }

  /* ---------- اللوحات (إشعارات / درجات / المزيد) ---------- */
  var ov = null, lent = [];
  function borrow(body, node) {
    if (!node) return;
    var mark = document.createComment('hm');
    node.parentNode.insertBefore(mark, node); body.appendChild(node); lent.push([mark, node]);
  }
  function closePanel() {
    lent.reverse().forEach(function (x) { if (x[0].parentNode) { x[0].parentNode.insertBefore(x[1], x[0]); x[0].parentNode.removeChild(x[0]); } });
    lent = [];
    if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
    ov = null;
  }
  function panel(title) {
    closePanel();
    ov = el('div'); ov.id = 'hmp';
    var bar = add(ov, 'div', 'vbar'), back = add(bar, 'button', null, '➡ رجوع'); back.type = 'button'; back.onclick = closePanel;
    add(bar, 'span', null, title);
    var body = add(ov, 'div', 'hmpb');
    document.body.appendChild(ov);
    return body;
  }
  function empty(id) { return !$(id) || !$(id).childNodes.length; }
  function grades() {
    var none = empty('feed') && empty('exams'), body = panel('📊 درجاتك وتقييماتك');
    if (none) add(body, 'div', 'empty', 'لسه مفيش درجات. أول ما مستر شريف يسجّلها هتظهر هنا.');
    borrow(body, $('feed')); borrow(body, $('exams'));
  }
  bell.onclick = function () {
    var vx = document.querySelector('.exbtn.vx'), none = empty('news') && empty('exams') && !vx, body = panel('🔔 الإشعارات');
    if (none) add(body, 'div', 'empty', 'مفيش إشعارات جديدة.');
    borrow(body, $('news')); borrow(body, $('exams')); borrow(body, vx);
  };

  /* ---------- التنقل ---------- */
  function goHome() {
    if ($('tabL')) $('tabL').click();
    document.body.classList.add('onhome'); hm.className = '';
    window.scrollTo(0, 0); refresh(); loadStars();
  }
  function leave(tab) {
    closePanel(); hm.className = 'hide'; document.body.classList.remove('onhome');
    if ($(tab)) $(tab).click();
    window.scrollTo(0, 0);
  }
  function askName() { leave('tabL'); $('nameCard').classList.remove('hide'); $('nm').focus(); }
  var hb = el('div', 'vbar hmback'), hbb = add(hb, 'button', null, '🏠 الرئيسية'); hbb.type = 'button'; hbb.onclick = goHome;
  main.insertBefore(hb, main.firstChild);
  $('nmBtn').addEventListener('click', drawName);

  function sig() { var l = json(LS + 'list') || []; return l.map(function (x) { return x.name; }).join('|'); }
  function refresh() {
    drawName(); drawPic(); drawStars(); drawVer();
    var t = document.querySelector('#todo i');
    badge.textContent = t ? t.textContent : ''; badge.className = t ? '' : 'hide';
    var seen = get(LS + 'home-seen'), now = sig();
    if (!seen && now) { put(LS + 'home-seen', now); seen = now; }
    var old = seen.split('|');
    rib.className = now && now.split('|').some(function (n) { return old.indexOf(n) < 0; }) ? '' : 'hide';
  }

  var tEl = null, tTm = 0;
  function toast(t) {
    if (tEl && tEl.parentNode) tEl.parentNode.removeChild(tEl);
    tEl = el('div', null, t); tEl.id = 'hmt'; document.body.appendChild(tEl);
    clearTimeout(tTm); tTm = setTimeout(function () { if (tEl.parentNode) tEl.parentNode.removeChild(tEl); }, 4000);
  }
  function fit() {
    var w = Math.min(window.innerWidth, 640), h = window.innerHeight;
    hm.style.fontSize = Math.max(10, Math.min(w / 390, h / 690) * 16) + 'px';
    hm.style.paddingLeft = hm.style.paddingRight = Math.max(0, (window.innerWidth - 640) / 2) + 'px';
  }
  window.addEventListener('resize', fit);

  document.body.appendChild(hm);
  fit();
  if (window.MutationObserver) {
    var watch = new MutationObserver(function () { if (!/hide/.test(hm.className)) refresh(); });
    watch.observe($('todo'), { childList: true, subtree: true });
    watch.observe($('lessons'), { childList: true });
    new MutationObserver(function () { var s = $('status').textContent; if (s && !/hide/.test(hm.className)) toast(s); }).observe($('status'), { childList: true });
    // أول ما القفل يتفتح نحدّث الاسم والنجوم
    new MutationObserver(function () { refresh(); loadStars(); }).observe($('lock'), { attributes: true });
  }
  setTimeout(drawVer, 1500);
  goHome();
})();

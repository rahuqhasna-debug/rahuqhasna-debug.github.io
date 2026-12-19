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

  var IMG = '../img/home/';
  var css = el('style');
  css.textContent =
    'body.onhome>header,body.onhome>nav,body.onhome>main{display:none}body.onhome{overflow:hidden}body.onhome>#wm{display:none}' +
    'main{min-height:100vh}.hmback{margin:-4px 0 12px;border-radius:14px}' +
    '#hm{position:fixed;top:0;left:0;right:0;bottom:0;z-index:5;overflow:hidden;display:-webkit-flex;display:flex;-webkit-flex-direction:column;flex-direction:column;background:linear-gradient(180deg,#f3e2ff,#fbeafd 40%,#eef0ff 75%,#f6e9ff);line-height:1.3;font-size:16px}' +
    '#hm.hide{display:none}#hm *{box-sizing:border-box}#hm button{font:inherit;cursor:pointer;border:0;padding:0;margin:0;color:inherit;line-height:1.25;outline-offset:-3px}#hm img{display:block;pointer-events:none}' +
    '#hm>div,#hm>button{min-height:0;margin:0 .55em .45em}' +
    /* الهيدر */
    '#hm>.hmtop{-webkit-flex:12 1 0;flex:12 1 0;position:relative;z-index:2;margin:0 0 .5em;display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center;-webkit-justify-content:space-between;justify-content:space-between;padding:0 .5em;color:#fff;background:radial-gradient(circle at 80% 0,rgba(255,255,255,.35),transparent 45%),linear-gradient(100deg,#5b12c9,#8b1fe0 40%,#d61fa8 75%,#ff3d7f);border-radius:0 0 50% 50%/0 0 1.6em 1.6em;border-bottom:.22em solid #ffcf2e;box-shadow:0 .3em .7em rgba(91,18,201,.35)}' +
    '.hmttl{text-align:center;text-shadow:0 .12em 0 rgba(60,0,100,.55)}.hmttl b{display:block;font-size:1.1em;font-weight:900;white-space:nowrap}' +
    '.hmgr{display:inline-block;background:linear-gradient(180deg,#fff27a,#ffc31f);color:#3b0a8c;border-radius:2em;padding:.05em .7em;font-size:.6em;font-weight:900;white-space:nowrap;text-shadow:none;box-shadow:0 .2em 0 #c98a00,inset 0 .15em 0 rgba(255,255,255,.8)}' +
    '#hm .hmlogo{position:absolute;left:46%;top:.3em;width:28%;max-width:9em;height:auto;max-height:108%;object-fit:contain;-webkit-transform:translateX(-50%);transform:translateX(-50%);filter:drop-shadow(0 .3em .4em rgba(30,0,70,.45))}' +
    '#hm .hmbell{background:none;color:#fff;font-size:.78em;font-weight:900;position:relative;text-align:center;text-shadow:0 .12em 0 rgba(60,0,100,.55);min-width:5.5em}' +
    '.hmbell i{display:block;font-style:normal;font-size:2.6em;line-height:1.1;filter:drop-shadow(0 .1em .1em rgba(0,0,0,.35))}.hmbell u{position:absolute;top:0;right:.5em;background:linear-gradient(#ff5a6e,#e3002f);border:2px solid #fff;border-radius:2em;min-width:1.9em;text-decoration:none;font-size:.95em;padding:0 .3em;text-shadow:none}' +
    /* كارت الطالب */
    '#hm>.hmme{-webkit-flex:15 1 0;flex:15 1 0;display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center;background:linear-gradient(160deg,#fff 55%,#fde9f7);border:.18em solid #ffc93c;border-radius:1.4em;padding:.2em .45em;box-shadow:0 .35em .8em rgba(120,40,170,.25),inset 0 .15em 0 #fff}' +
    '#hm .hmgrd{-webkit-flex:none;flex:none;width:25%;max-height:96%;background:linear-gradient(160deg,#9b3cff,#5b14c4 60%,#43108f);color:#fff;border-radius:1em;padding:.3em .2em;font-weight:900;box-shadow:0 .3em 0 #2e0a66,inset 0 .15em 0 rgba(255,255,255,.45);text-align:center}' +
    '#hm .hmgrd img{height:2em;margin:0 auto .15em}.hmgrd span{display:block;font-size:.66em}' +
    '.hmmid{-webkit-flex:1 1 0;flex:1 1 0;min-width:0;text-align:center;padding:0 .2em}.hmhi{font-size:.95em;font-weight:900;color:#2e0b78;line-height:1.35}.hmhi img{display:inline-block!important;height:1.25em;vertical-align:middle;margin-right:.2em}' +
    '#hm .hmlvl{background:linear-gradient(180deg,#ffe95c,#ffbf17);color:#3b0a8c;border-radius:2em;padding:.3em .4em;font-size:.57em;font-weight:900;margin-top:.45em;white-space:nowrap;box-shadow:0 .25em 0 #cc8a00,inset 0 .15em 0 rgba(255,255,255,.85)}' +
    '.hmdv{-webkit-flex:none;flex:none;width:.18em;height:72%;border-radius:1em;background:linear-gradient(#b06bff,#6d28d9);margin:0 .2em}' +
    '.hmph{-webkit-flex:none;flex:none;position:relative;width:6.4em;height:6.4em}.hmph>span{display:block;width:100%;height:100%;border-radius:50%;border:.32em solid #ffc21c;background:radial-gradient(circle at 50% 35%,#e9f4ff,#9fd0ff) center/cover no-repeat;box-shadow:0 .3em .6em rgba(90,40,0,.3),inset 0 0 0 .14em #fff6c2;text-align:center;font-size:1em;line-height:5.6em;cursor:pointer}' +
    '#hm .hmcam{position:absolute;bottom:-.15em;left:-.2em;width:2.3em;height:2.3em;background:none}.hmcam img{width:100%;height:100%;filter:drop-shadow(0 .15em .2em rgba(0,0,0,.4))}#hm .hmtag{position:absolute;bottom:-.2em;right:0;background:linear-gradient(#7c2ae8,#4a0fa8);color:#fff;border-radius:.6em;padding:.05em .45em;font-size:.6em;font-weight:900;white-space:nowrap;box-shadow:0 .2em .3em rgba(0,0,0,.3)}' +
    /* كروت الخدمات */
    '.hmr{display:-webkit-flex;display:flex}#hm>.hmr1{-webkit-flex:17 1 0;flex:17 1 0}#hm>.hmr2{-webkit-flex:17 1 0;flex:17 1 0}' +
    '#hm .hmc{-webkit-flex:1 1 0;flex:1 1 0;min-width:0;margin:0 .22em;background:linear-gradient(180deg,#fff 70%,#eee6ff);border:.16em solid #fff;border-radius:1.2em;box-shadow:0 .32em 0 rgba(94,40,150,.22),0 .5em .8em rgba(94,40,150,.18);display:-webkit-flex;display:flex;-webkit-flex-direction:column;flex-direction:column;overflow:hidden;position:relative;text-align:center}' +
    '#hm .hmr2 .hmc:first-child{-webkit-flex:41 1 0;flex:41 1 0}#hm .hmr2 .hmc+.hmc{-webkit-flex:56 1 0;flex:56 1 0}' +
    /* «المحافظات والنماذج»: شريط رفيع تحت الكروت، من غير ما يغيّر شكل الكروت */
    '#hm .hmr3 .hmsp3{-webkit-flex:34 1 0;flex:34 1 0;visibility:hidden}#hm .hmr3 .hmsp3.hmat{visibility:visible;display:-webkit-flex;display:flex}#hm .hmat .hmatf{-webkit-flex:3 1 0;flex:3 1 0}#hm>.hmr3{-webkit-flex:17 1 0;flex:17 1 0}' +
    '#hm .hmr2.hm3 .hmc{-webkit-flex:30 1 0;flex:30 1 0}#hm .hmr2.hm3 .hmc:last-child{-webkit-flex:38 1 0;flex:38 1 0}#hm .hmr2.hm3 .hmc b{font-size:.82em}#hm .hmr2.hm3 .hmc span{font-size:.56em}' +
    '.hmc i{display:block;-webkit-flex:1 1 0;flex:1 1 0;min-height:0;width:100%;border-radius:1em 1em .9em .9em;background:center/cover no-repeat;box-shadow:inset 0 .2em 0 rgba(255,255,255,.55),inset 0 -.25em .4em rgba(0,0,0,.12)}' +
    '.hmc b{display:block;width:100%;font-weight:900;font-size:.98em;color:#241060;padding:.12em .1em 0;line-height:1.2}.hmc span{display:block;width:100%;font-size:.66em;font-weight:800;color:#3f3a66;padding:0 .2em .35em}' +
    '.hmr2 .hmc b{font-size:.9em;white-space:nowrap}.hmr2 .hmc span{font-size:.6em;white-space:nowrap;overflow:hidden}' +
    '.hmc u{position:absolute;top:.55em;left:-1.7em;width:6.4em;-webkit-transform:rotate(-35deg);transform:rotate(-35deg);background:linear-gradient(#ff4d5e,#d90429);color:#fff;font-size:.72em;font-weight:900;text-decoration:none;box-shadow:0 .2em .3em rgba(0,0,0,.3)}' +
    '#hm .hmchk{position:absolute;top:.35em;right:.35em;width:1.7em;height:1.7em;line-height:1.55em;border-radius:50%;background:linear-gradient(#35d05a,#0f9b33);border:.14em solid #fff;color:#fff;font-style:normal;font-weight:900;box-shadow:0 .15em .3em rgba(0,0,0,.3)}' +
    /* نجوم الحصة */
    '#hm>.hmst{-webkit-flex:21 1 0;flex:21 1 0;display:-webkit-flex;display:flex;-webkit-flex-direction:column;flex-direction:column;background:linear-gradient(180deg,#fff,#f7edff);border:.2em solid #7c22d9;border-radius:1.3em;overflow:hidden;box-shadow:0 .35em .8em rgba(91,18,201,.3)}' +
    '.hmsh{-webkit-flex:none;flex:none;display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center;height:40%;background:radial-gradient(circle at 50% 0,rgba(255,255,255,.3),transparent 55%),linear-gradient(90deg,#4a0fa8,#8b1fe0 50%,#4a0fa8);color:#fff;padding:0 .4em;border-radius:0 0 50% 50%/0 0 .8em .8em}' +
    '.hmsh>div{-webkit-flex:1;flex:1;text-align:center;line-height:1.15}.hmsh b{display:block;color:#ffdd33;font-weight:900;font-size:1.12em;text-shadow:0 .1em 0 #7a3d00;white-space:nowrap}.hmsh b img{display:inline-block!important;height:1em;vertical-align:middle;margin:0 .3em}' +
    '.hmsh small{display:inline-block;background:linear-gradient(#ffe95c,#ffbf17);color:#3b0a8c;border-radius:2em;padding:0 .9em;font-size:.66em;font-weight:900;box-shadow:0 .15em 0 #cc8a00}' +
    '#hm .hmsh>.hmcup{height:96%;width:auto;max-width:22%;object-fit:contain}.hmsp{width:22%;text-align:right}#hm .hmmore{background:linear-gradient(#ffe95c,#ffbf17);color:#3b0a8c;border-radius:2em;padding:.2em .6em;font-size:.7em;font-weight:900;box-shadow:0 .2em 0 #cc8a00;white-space:nowrap}' +
    '.hmsl{-webkit-flex:1 1 0;flex:1 1 0;min-height:0;display:-webkit-flex;display:flex;-webkit-flex-wrap:wrap;flex-wrap:wrap;-webkit-align-content:center;align-content:center;-webkit-justify-content:center;justify-content:center;overflow:hidden;padding-top:.15em}' +
    '.hms{width:20%;min-width:0;text-align:center}.hms>span{position:relative;display:block;width:3.1em;height:3.1em;margin:.25em auto 0;border-radius:50%;padding:.24em;background:linear-gradient(135deg,#fff3a6,#f5b301 40%,#b97600 60%,#ffdf5c);box-shadow:0 .15em .3em rgba(150,90,0,.35)}' +
    '.hms>span:before{content:"★";position:absolute;top:-.62em;left:0;right:0;color:#ffbf17;font-size:.95em;line-height:1;text-shadow:0 .08em 0 #9a6200;z-index:1}.hms>span>s{display:block;width:100%;height:100%;border-radius:50%;background:radial-gradient(circle at 50% 35%,#fff,#ece0ff) center/cover no-repeat;text-decoration:none;color:#6a17d6;font-weight:900;line-height:2.5em;font-style:normal}' +
    '.hms b{position:relative;display:block;background:linear-gradient(#ffe95c,#ffc31f);border-radius:.5em;font-size:.6em;margin:-.5em .15em 0;min-height:1.5em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#2a0d6b;font-weight:900;box-shadow:0 .15em 0 #cc8a00}.hms em{display:block;font-style:normal;font-weight:900;font-size:.82em;color:#4a0fa8;line-height:1.25;min-height:1.25em}' +
    '.hmno{width:100%;font-size:.7em;font-weight:800;color:#6b4ba8;text-align:center}' +
    /* اعرف معلومة */
    '#hm>.hmfact{-webkit-flex:11 1 0;flex:11 1 0;position:relative;display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center;background:linear-gradient(180deg,#fffef8,#fff2cc);border:.18em solid #ffc93c;border-radius:1.3em;overflow:hidden;text-align:center;box-shadow:0 .35em .7em rgba(150,100,0,.22),inset 0 .15em 0 #fff}' +
    '#hm .hmpy{-webkit-flex:none;flex:none;width:24%;height:100%;object-fit:cover}#hm .hmbulb{-webkit-flex:none;flex:none;width:13%;height:80%;object-fit:contain}.hmfact>div{-webkit-flex:1;flex:1;min-width:0;padding:0 .2em}.hmfact b{display:block;font-size:.9em;color:#4a0fa8;font-weight:900}.hmfact b:before{content:"≻ ";color:#ffb400}.hmfact b:after{content:" ≺";color:#ffb400}.hmfact span{display:block;font-size:.66em;line-height:1.45;max-height:2.9em;overflow:hidden;color:#241060;font-weight:800}' +
    '#hm>.hmver{-webkit-flex:none;flex:none;margin:0;text-align:center;font-size:9px;opacity:.5;line-height:1.3}' +
    '#hmp{position:fixed;top:0;left:0;right:0;bottom:0;z-index:6;background:#f4eefc;overflow:auto;-webkit-overflow-scrolling:touch}#hmp .hmpb{max-width:640px;margin:0 auto;padding:12px}' +
    '.hmli{display:-webkit-flex;display:flex;-webkit-justify-content:space-between;justify-content:space-between;background:#fff;border-radius:12px;padding:10px 14px;margin-bottom:8px;font-weight:800}' +
    '#hmt{position:fixed;left:10px;right:10px;bottom:14px;z-index:8;background:#2a1650;color:#fff;border-radius:14px;padding:10px 14px;text-align:center;font-weight:800}';
  document.head.appendChild(css);

  var hm = el('div'); hm.id = 'hm';
  function img(p, name, cls) { var i = add(p, 'img', cls); i.src = IMG + name + '.webp'; i.alt = ''; return i; }

  /* ---------- أعلى الشاشة (أول عنصر = اليمين) ---------- */
  var top = add(hm, 'div', 'hmtop'), ttl = add(top, 'div', 'hmttl');
  add(ttl, 'b', null, 'الدراسات أسهل');
  add(ttl, 'span', 'hmgr', '🎓 ' + (($('gname') && $('gname').textContent) || ''));
  var logo = add(top, 'img', 'hmlogo'); logo.src = 'app-192.png'; logo.alt = '';
  var bell = add(top, 'button', 'hmbell'); bell.type = 'button';
  add(bell, 'i', null, '🔔'); add(bell, 'span', null, 'الإشعارات');
  var badge = add(bell, 'u', 'hide');

  /* ---------- كارت الطالب: الدرجات يمين، الترحيب في النص، الصورة شمال ---------- */
  var me = add(hm, 'div', 'hmme');
  var grd = add(me, 'button', 'hmgrd'); grd.type = 'button';
  img(grd, 'chart'); add(grd, 'span', null, 'عرض تفاصيل درجاتك وتقييماتك');
  var mid = add(me, 'div', 'hmmid'), hi = add(mid, 'div', 'hmhi');
  var lvl = add(mid, 'button', 'hmlvl', '⭐ مستواك عند مستر شريف'); lvl.type = 'button';
  add(me, 'div', 'hmdv');
  var ph = add(me, 'div', 'hmph'), pic = add(ph, 'span');
  var cam = add(ph, 'button', 'hmcam'); cam.type = 'button'; cam.setAttribute('aria-label', 'تغيير الصورة'); img(cam, 'camera');
  var tag = add(ph, 'button', 'hmtag', 'تغيير الصورة'); tag.type = 'button';
  var file = add(ph, 'input', 'hide'); file.type = 'file'; file.accept = 'image/*';
  function drawPic() { var p = get(LS + 'photo'); pic.style.backgroundImage = p ? 'url(' + p + ')' : ''; pic.textContent = p ? '' : '👤'; }
  cam.onclick = tag.onclick = pic.onclick = function () { file.value = ''; file.click(); };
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
  lvl.onclick = grd.onclick = grades;
  // الاسم من بيانات التسجيل (اللي راجع مع كود التفعيل)، ولو مش موجود الاسم المكتوب في التطبيق
  function regName() { var a = json(LS + 'act'); return String((a && a.n) || myName()).trim(); }
  function drawName() {
    var n = regName().split(/\s+/).slice(0, 2).join(' ');
    hi.textContent = 'أهلاً يا ' + (n || 'بطل') + ' ';
    img(hi, 'hand');
  }
  hi.onclick = function () { if (!myName()) askName(); };

  /* ---------- الكروت (أول كارت = اليمين) ---------- */
  function card(row, pos, bg, title, sub, fn) {
    var b = add(row, 'button', 'hmc'); b.type = 'button';
    add(b, 'i').style.cssText = 'background-image:url(' + IMG + pos + '.webp),' + bg ;
    add(b, 'b', null, title); add(b, 'span', null, sub); b.onclick = fn; return b;
  }
  var r1 = add(hm, 'div', 'hmr hmr1'), r2 = add(hm, 'div', 'hmr hmr2');
  card(r1, 'ask', 'linear-gradient(#29c3f5,#8fe0ff)', 'اسأل مستر شريف', 'سؤالك يهمنا', function () { leave('tabA'); });
  if (G !== 's1') card(r1, 'qb', 'linear-gradient(#a855f7,#d8b4fe)', 'بنك الأسئلة', 'اختبر معلوماتك', function () { if ($('tabB')) leave('tabB'); else toast('لحظة، بنك الأسئلة بيتحمّل…'); });
  var les = card(r1, 'lessons', 'linear-gradient(#29b6f6,#9be0ff)', 'الدروس', 'شاهد دروسك', function () { put(LS + 'home-seen', sig()); leave('tabL'); });
  var rib = add(les, 'u', 'hide', 'جديد');
  // الصف التاني: «من الوزارة» مكان «تحديث الدروس» (الدروس بتتحدّث لوحدها أول ما يكون فيه نت)،
  // و«راجع الخرائط» من رابعة ابتدائي لتالتة إعدادي، وبعدهم ولي الأمر
  function icon(c, svg, bg) {
    c.querySelector('i').style.cssText = 'background:url("data:image/svg+xml,' + encodeURIComponent(svg) + '") center/auto 90% no-repeat,' + bg;
  }
  var three = G !== 's1';
  if (three) r2.className += ' hm3';
  var moe = card(r2, 'update', '', 'من الوزارة', 'أسئلة الوزارة بإجاباتها', function () {
    if (window.MOEST) window.MOEST.open(); else toast('لحظة، ملفات الوزارة بتتحمّل…');
  });
  icon(moe, '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="52" r="47" fill="#1e3a8a"/><circle cx="50" cy="49" r="47" fill="#2563eb"/><path d="M20 30c11-5 22-4 30 3v42c-8-6-19-7-30-3z" fill="#fff"/><path d="M80 30c-11-5-22-4-30 3v42c8-6 19-7 30-3z" fill="#dbeafe"/><path d="M50 33v42" stroke="#1e3a8a" stroke-width="3"/><path d="M27 42h15M27 50h15M27 58h12M58 42h15M58 50h15" stroke="#93c5fd" stroke-width="3" stroke-linecap="round"/><circle cx="72" cy="70" r="13" fill="#facc15" stroke="#fff" stroke-width="3"/><path d="M66 70l4 4 8-9" stroke="#1e3a8a" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>', 'linear-gradient(#dbeafe,#f0f7ff)');
  add(moe, 'u', 'hide', 'جديد').id = 'moeRib';
  if (three) {
    var mpc = card(r2, 'update', '', 'راجع الخرائط', 'حل على خرائط مرسومة', function () {
      if (window.MAPREV) return window.MAPREV.open();
      toast('لحظة، بجهّز الخرايط…');
      var s = el('script'); s.src = '../maprev.js';
      s.onload = function () { if (window.MAPREV) window.MAPREV.open(); };
      s.onerror = function () { toast('افتح النت مرة عشان الخرايط تنزل، وبعدين جرّب تاني.'); };
      document.body.appendChild(s);
    });
    icon(mpc, '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="52" r="47" fill="#0f766e"/><circle cx="50" cy="49" r="47" fill="#14b8a6"/><path d="M16 32l21-7 25 7 21-7v46l-21 7-25-7-21 7z" fill="#fff"/><path d="M37 25v46M62 32v46" stroke="#99f6e4" stroke-width="3"/><path d="M22 55c8-6 14 4 22-2s15-10 33-2" stroke="#38bdf8" stroke-width="4" fill="none"/><path d="M62 14c-8 0-14 6-14 14 0 9 14 22 14 22s14-13 14-22c0-8-6-14-14-14z" fill="#ef4444" stroke="#fff" stroke-width="3"/><circle cx="62" cy="28" r="5" fill="#fff"/></svg>', 'linear-gradient(#ccfbf1,#f0fdfa)');
  }
  var par = card(r2, 'parent', 'linear-gradient(#57e04a,#8cf07a)', 'ولي الأمر امتحن ابنك', 'واختر الدروس وشوف نتيجته بنفسك', function () {
    if (!myName()) { askName(); return; }
    $('parentBtn').click();
  });
  add(par, 'em', 'hmchk', '✓');
  // «المحافظات والنماذج» (اتشالت من جوه بنك الأسئلة): كل محافظة لوحدها بأسئلتها
  // الصف التالت: كارت «المحافظات والنماذج» بنفس مقاس كروت الصف التاني (الكروت التانية ما بتصغرش، الواجهة بتنزل لتحت)
  var r3 = null;
  if (three) {
    r3 = add(hm, 'div', 'hmr hmr2 hm3 hmr3');
    // «أطلس الخرائط» لإعدادي: في المكان الفاضي يمين «المحافظات والنماذج» (من غير ما أي كارت يتحرك أو يصغر)
    var sp1 = add(r3, 'div', 'hmsp3'), atl = /^m[123]$/.test(G);
    if (atl) {
      sp1.className += ' hmat';
      var atc = card(sp1, 'update', '', 'أطلس الخرائط', 'خرائط تفاعلية واختبارات', function () {
        if (window.ATLAS) return window.ATLAS.open();
        toast('لحظة، بجهّز الأطلس…');
        var s = el('script'); s.src = '../atlas/atlas.js';
        s.onload = function () { if (window.ATLAS) window.ATLAS.open(); };
        s.onerror = function () { toast('افتح النت مرة عشان الأطلس ينزل، وبعدين جرّب تاني.'); };
        document.body.appendChild(s);
      });
      icon(atc, '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="52" r="47" fill="#312e81"/><circle cx="50" cy="49" r="47" fill="#4f46e5"/><circle cx="50" cy="49" r="30" fill="#7dd3fc" stroke="#fff" stroke-width="4"/><path d="M36 29c6 3 4 9 10 10s3 9 9 9 2 9-4 13-3 10-9 8M60 23c-2 6 4 8 8 8s6 7 3 11" stroke="#16a34a" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 49h60M50 19c-12 14-12 46 0 60M50 19c12 14 12 46 0 60" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/><path d="M78 72l6 12-12-5z" fill="#facc15" stroke="#fff" stroke-width="2"/></svg>', 'linear-gradient(#e0e7ff,#f5f3ff)');
      add(sp1, 'div', 'hmatf');
    }
    var gov = card(r3, 'update', '', 'المحافظات والنماذج', 'كل محافظة بأسئلتها', function () {
      if (window.QBGOV && window.QBGOV.open) window.QBGOV.open(); else toast('لحظة، الامتحانات بتتحمّل…');
    });
    icon(gov, '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="52" r="47" fill="#b45309"/><circle cx="50" cy="49" r="47" fill="#f59e0b"/><path d="M50 16L18 34h64z" fill="#fff"/><rect x="20" y="36" width="60" height="6" rx="2" fill="#fff"/><path d="M27 45h8v24h-8zM46 45h8v24h-8zM65 45h8v24h-8z" fill="#fde68a"/><rect x="16" y="71" width="68" height="8" rx="2" fill="#fff"/></svg>', 'linear-gradient(#fef3c7,#fffbeb)');
    shareCard(add(r3, 'div', 'hmsp3 hmat'), true);
  } else {
    r3 = add(hm, 'div', 'hmr hmr2 hm3 hmr3');
    add(r3, 'div', 'hmsp3'); shareCard(r3); add(r3, 'div', 'hmsp3');
  }
  /* ---------- شارك تجربتك: البوست من اختيارات الطالب بس، ومفيش أي نشر تلقائي ---------- */
  function shareCard(row, fill) {
    if (fill) add(row, 'div', 'hmatf');
    var c = card(row, 'update', '', 'شارك تجربتك', 'اكتب رأيك على فيسبوك', sharePanel);
    icon(c, '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="52" r="47" fill="#0b4fb3"/><circle cx="50" cy="49" r="47" fill="#1877f2"/><path fill="#fff" d="M55 96V62h12l2-14H55v-9c0-4 2-8 8-8h7V19s-6-1-12-1c-12 0-19 7-19 20v10H26v14h13v34z"/></svg>', 'linear-gradient(#dbeafe,#eff6ff)');
  }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function mix(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function makePost(feats, thanks) {
    var names = mix(feats).map(function (f) { return pick(f); });
    var list = names.length > 1 ? names.slice(0, -1).join('، ') + ' و' + names[names.length - 1] : names[0];
    var open = pick(['تجربتي مع تطبيق «الدراسات أسهل» 👇', 'حبيت أشارككم تجربتي في الدراسات.', 'كلمتين عن تطبيق بذاكر منه الدراسات:', 'لأي حد بيذاكر دراسات 👋', 'رأيي في تطبيق «الدراسات أسهل»:', '']);
    var used = pick(['جرّبت في التطبيق ' + list + '.', 'استخدمت ' + list + ' في «الدراسات أسهل».', 'من الحاجات اللي استخدمتها في التطبيق: ' + list + '.', 'وأنا بذاكر دراسات استخدمت ' + list + '.', 'دخلت على «الدراسات أسهل» وجرّبت ' + list + '.']);
    var end = pick(['', 'اللي عايز يجرّب، التطبيق اسمه «الدراسات أسهل».', 'دي كانت تجربتي 🙂', 'جرّبوه وقولولي رأيكم.', 'حبيت أقول رأيي بصراحة.']);
    var thx = thanks ? pick(['شكرًا يا مستر شريف 🌹', 'كل الشكر لمستر شريف حشيش.', 'وشكرًا لمستر شريف على تعبه معانا 🙏', 'تحية لمستر شريف حشيش 👏', 'متشكرين يا مستر 💜']) : '';
    var parts = pick([[open, used, thx, end], [open, used, end, thx], [thx, used, end], [used, thx]]).filter(Boolean);
    if (thanks && parts.indexOf(thx) < 0) parts.push(thx);
    return parts.join(pick(['\n', ' ', '\n\n']));
  }
  function sharePanel() {
    var body = panel('📣 شارك تجربتك'), box = add(body, 'div', 'card'), checks = [];
    add(box, 'b', null, 'علّم على الحاجات اللي استخدمتها فعلًا:');
    var opts = [['ملخصات الدروس', 'الملخصات بتاعة الدروس'], ['الألعاب التعليمية', 'الألعاب التعليمية']];
    if (G !== 's1') opts.push(['الخرائط التفاعلية', 'الخرايط التفاعلية'], ['بنك الأسئلة', 'بنك الأسئلة']);
    function choice(label) {
      var l = add(box, 'label'), c = add(l, 'input'); l.style.cssText = 'display:block;padding:8px 0;font-weight:800';
      c.type = 'checkbox'; c.style.cssText = 'width:20px;height:20px;margin:0 0 0 8px;vertical-align:middle';
      l.appendChild(document.createTextNode(label)); return c;
    }
    opts.forEach(function (o) { checks.push([choice(o[0]), o]); });
    var thanks = choice('أشكر مستر شريف (اختياري)');
    function btn(text, bg) {
      var b = add(body, 'button', null, text); b.type = 'button';
      b.style.cssText = 'display:block;width:100%;margin:10px 0 0;padding:13px;border:0;border-radius:14px;font:inherit;font-weight:900;color:#fff;cursor:pointer;background:' + bg;
      return b;
    }
    var gen = btn('✨ اكتب لي البوست', 'linear-gradient(100deg,#5b12c9,#c01fb0)');
    var out = add(body, 'textarea'); out.rows = 7; out.dir = 'rtl'; out.placeholder = 'البوست هيظهر هنا، وتقدر تعدّله براحتك.';
    out.style.cssText = 'display:block;box-sizing:border-box;width:100%;margin-top:10px;padding:12px;border:2px solid #e6d4ff;border-radius:14px;font:inherit';
    var fb = btn('Share on Facebook — مشاركة على فيسبوك', '#1877f2');
    add(body, 'div', 'empty', 'هننسخ البوست وتفتح صفحة فيسبوك: الصقه (ضغطة مطوّلة ← لصق) وبعدين انشره بنفسك. مفيش حاجة بتتنشر لوحدها.');
    gen.onclick = function () {
      var feats = checks.filter(function (x) { return x[0].checked; }).map(function (x) { return x[1]; });
      if (!feats.length) { toast('علّم على حاجة واحدة على الأقل استخدمتها.'); return; }
      var t = makePost(feats, thanks.checked), n = 0;
      while (t === get(LS + 'post') && n++ < 5) t = makePost(feats, thanks.checked);
      put(LS + 'post', t); out.value = t; gen.textContent = '🔄 صيغة تانية';
    };
    fb.onclick = function () {
      if (!out.value.trim()) { toast('اكتب البوست الأول.'); return; }
      var ok = false;
      out.select(); out.setSelectionRange(0, out.value.length);
      try { ok = document.execCommand('copy'); } catch (e) {}
      if (!ok && navigator.clipboard) navigator.clipboard.writeText(out.value)['catch'](function () {});
      toast(ok ? 'البوست اتنسخ ✅ الصقه في فيسبوك.' : 'لو النص ما اتنسخش، انسخه من المربع.');
      window.open('https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(location.origin + location.pathname), '_blank');
    };
  }
  // كل جزء في الواجهة بيفضل بنفس طوله اللي كان عليه من غير الصف التالت، والصف التالت بطول الصف التاني
  function lay() {
    if (!r3 || /hide/.test(hm.className)) return;
    var kids = [].slice.call(hm.children), hs = [], i;
    r3.style.display = 'none';
    for (i = 0; i < kids.length; i++) kids[i].style.webkitFlex = kids[i].style.flex = '';
    hm.style.overflowY = '';
    for (i = 0; i < kids.length; i++) hs.push(kids[i].offsetHeight);
    var h2 = r2.offsetHeight;
    r3.style.display = '';
    if (!h2) return;
    for (i = 0; i < kids.length; i++) if (kids[i] !== r3 && hs[i] && !/hmver/.test(kids[i].className)) kids[i].style.webkitFlex = kids[i].style.flex = '0 0 ' + hs[i] + 'px';
    r3.style.webkitFlex = r3.style.flex = '0 0 ' + h2 + 'px';
    hm.style.overflowY = 'auto'; hm.style.webkitOverflowScrolling = 'touch';
  }

  /* ---------- نجوم الحصة ---------- */
  var st = add(hm, 'div', 'hmst'), sh = add(st, 'div', 'hmsh');
  var more = add(add(sh, 'span', 'hmsp'), 'button', 'hmmore', 'المزيد ←'); more.type = 'button';
  var sht = add(sh, 'div'), shb = add(sht, 'b');
  img(shb, 'star'); shb.appendChild(document.createTextNode('نجوم الحصة')); img(shb, 'star');
  var shs = add(sht, 'small', null, 'المتميزون اليوم');
  img(sh, 'trophy', 'hmcup');
  var sl = add(st, 'div', 'hmsl');
  function pct(n) { return n + '%'; }
  function today() { var d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); }
  function drawStars() {
    var s = json(LS + 'stars'), list = (s && s.list) || [];
    shs.textContent = !list.length || s.date === today() ? 'المتميزون اليوم' : 'متميزو آخر حصة';
    more.style.visibility = list.length ? '' : 'hidden';
    sl.innerHTML = '';
    var five = list.length ? list.slice(0, 5) : [0, 0, 0, 0, 0];
    five.forEach(function (x) {
      var d = add(sl, 'div', 'hms'), a = add(add(d, 'span'), 's'), p = x && x.me ? get(LS + 'photo') : '';
      if (p) a.style.backgroundImage = 'url(' + p + ')'; else a.textContent = x ? String(x.n).charAt(0) : '';
      add(d, 'b', null, x ? String(x.n).split(/\s+/).slice(0, 2).join(' ') : '');
      if (x) add(d, 'em', null, pct(x.p));
    });
    if (!list.length) add(sl, 'div', 'hmno', 'لسه مفيش نتائج للحصة');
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

  /* ---------- اعرف معلومة جديدة: «هل تعلم» من بنك أسئلة الصف (العبارات الصحيحة)، ولو مش متاح المعلومة اليومية ---------- */
  var fact = add(hm, 'button', 'hmfact'); fact.type = 'button';
  img(fact, 'pyramids', 'hmpy');
  var ft = add(fact, 'div'); add(ft, 'b', null, 'اعرف معلومة جديدة'); var fx = add(ft, 'span', null, 'دوس واعرفها 👈');
  img(fact, 'bulb', 'hmbulb');
  var gotFact = false, tries = 0;
  (function fallback() {
    if (gotFact) return;
    if (window.SHX_TODAY) { fx.textContent = window.SHX_TODAY().it[0]; return; }
    if (++tries < 40) setTimeout(fallback, 300);
  })();
  (function () {
    var x = new XMLHttpRequest();
    x.open('GET', 'qbank.json', true);
    x.onload = function () {
      try {
        var all = [];
        JSON.parse(x.responseText).L.forEach(function (l) {
          l.q.forEach(function (q) { if (q[0] === 't' && q[3] === 1 && q[2].length >= 25 && q[2].length <= 70 && !/[؟?…]|\.\./.test(q[2])) all.push(q[2]); });
        });
        if (!all.length) return;
        var d = new Date();
        gotFact = true;
        fx.textContent = 'هل تعلم؟ ' + all[Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000) * 7 % all.length];
      } catch (e) {}
    };
    x.send();
  })();
  fact.onclick = function () {
    var body = panel('💡 اعرف معلومة جديدة'), ix = document.querySelector('.exbtn.ix');
    add(body, 'div', 'card', fx.textContent);
    if (ix) { borrow(body, ix); ix.click(); }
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
    document.body.classList.add('onhome'); hm.className = ''; fit();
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
    if (window.MOEST) window.MOEST.rib();
    var t = document.querySelector('#todo i');
    badge.textContent = t ? t.textContent : ''; badge.className = t ? '' : 'hide';
    var seen = get(LS + 'home-seen'), now = sig();
    if (!seen && now) { put(LS + 'home-seen', now); seen = now; }
    var old = seen.split('|');
    rib.className = now && now.split('|').some(function (n) { return old.indexOf(n) < 0; }) ? '' : 'hide';
  }

  /* ---------- الهيدر الموحد للصفحات الداخلية + شكل الصفحات ---------- */
  var shh = el('div'); shh.id = 'shh';
  var stt = add(shh, 'div', 'shht'); add(stt, 'b', null, 'الدراسات أسهل'); add(stt, 'span', null, '🎓 ' + (($('gname') && $('gname').textContent) || ''));
  add(shh, 'img').src = 'app-192.png';
  var sbl = add(shh, 'button', 'shhb'); sbl.type = 'button'; add(sbl, 'i', null, '🔔'); var sbg = add(sbl, 'u', 'hide');
  var OVS = ['viewer', 'exam', 'hmp', 'qbov', 'moeOv', 'mrOv', 'sumv', 'vxov'];
  function up(id) { var e = $(id); return !!e && !/(^|\s)hide(\s|$)/.test(e.className); }
  sbl.onclick = function () { var over = OVS.some(function (i) { return i !== 'hmp' && up(i); }); bell.onclick(); if (over && ov) ov.style.zIndex = 48; };
  var scss = el('style'), B = 'body.shhon ';
  function size() {
    var H = Math.round(Math.max(48, Math.min(72, window.innerHeight * 0.065)));
    scss.textContent = '#shh{display:none;position:fixed;top:0;left:0;right:0;height:' + H + 'px;z-index:50;-webkit-align-items:center;align-items:center;-webkit-justify-content:space-between;justify-content:space-between;padding:0 12px;box-sizing:border-box;direction:rtl;color:#fff;background:radial-gradient(circle at 80% 0,rgba(255,255,255,.35),transparent 45%),linear-gradient(100deg,#5b12c9,#8b1fe0 40%,#d61fa8 75%,#ff3d7f);border-bottom:3px solid #ffcf2e;box-shadow:0 3px 8px rgba(91,18,201,.35)}' +
      B + '#shh{display:-webkit-flex;display:flex}' +
      '#shh .shht{text-align:center;line-height:1.2;min-width:0}#shh b{display:block;font-weight:900;white-space:nowrap;font-size:' + Math.round(H * 0.29) + 'px}#shh span{display:inline-block;white-space:nowrap;background:linear-gradient(#fff27a,#ffc31f);color:#3b0a8c;border-radius:2em;padding:0 8px;font-weight:900;font-size:' + Math.max(9, Math.round(H * 0.18)) + 'px}' +
      '#shh>img{position:absolute;left:50%;top:2px;height:' + (H - 6) + 'px;width:' + (H - 6) + 'px;object-fit:contain;-webkit-transform:translateX(-50%);transform:translateX(-50%)}' +
      '#shh .shhb{position:relative;background:none;border:0;padding:0 6px;cursor:pointer;font-size:' + Math.round(H * 0.45) + 'px}#shh i{font-style:normal}#shh u{position:absolute;top:0;right:0;background:#e3002f;color:#fff;border-radius:2em;font-size:11px;min-width:16px;text-decoration:none;font-weight:900}#shh u.hide{display:none}' +
      'body.shhon:not(.onhome){padding-top:' + H + 'px}' +
      OVS.map(function (i) { return B + '#' + i; }).join(',') + '{top:' + H + 'px!important}' +
      'body>header,body>nav,#wm{display:none!important}' +
      '#secL>#install,#secL>#todo,#secL>#news,#secL>#exams,#secL>#feed,#secL>#parentBtn,#secL>#upd,#secL>.exbtn{display:none!important}' +
      'body{background:linear-gradient(180deg,#f3e2ff,#fbeafd 40%,#eef0ff 75%,#f6e9ff);background-attachment:fixed}' +
      '.vbar,#sumv .sbar,#moeOv .bar,#mrOv .bar{background:linear-gradient(100deg,#4a0fa8,#8b1fe0 60%,#c01fb0)!important}main .card{border:2px solid #e6d4ff;border-radius:18px}';
  }
  function sync() {
    var on = !up('lock') && !$('gate') && (!/(^|\s)onhome(\s|$)/.test(document.body.className) || OVS.some(up));
    if (on !== /(^|\s)shhon(\s|$)/.test(document.body.className)) document.body.classList[on ? 'add' : 'remove']('shhon');
    if (sbg.textContent !== badge.textContent) sbg.textContent = badge.textContent;
    if (sbg.className !== badge.className) sbg.className = badge.className;
  }
  size(); document.head.appendChild(scss); document.body.appendChild(shh); window.addEventListener('resize', size);
  window.SH_NOWM = 1;
  if (window.MutationObserver) new MutationObserver(sync).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });

  var tEl = null, tTm = 0;
  function toast(t) {
    if (tEl && tEl.parentNode) tEl.parentNode.removeChild(tEl);
    tEl = el('div', null, t); tEl.id = 'hmt'; document.body.appendChild(tEl);
    clearTimeout(tTm); tTm = setTimeout(function () { if (tEl.parentNode) tEl.parentNode.removeChild(tEl); }, 4000);
  }
  function fit() {
    var w = Math.min(window.innerWidth, 640), h = window.innerHeight;
    hm.style.fontSize = Math.max(10, Math.min(w / 390, h / 760) * 16) + 'px';
    hm.style.paddingLeft = hm.style.paddingRight = Math.max(0, (window.innerWidth - 640) / 2) + 'px';
    lay();
    // قطر صورة الطالب على قد الكارت
    var d = Math.floor(Math.min(me.clientHeight * 0.9, w * 0.265));
    if (d > 0) ph.style.width = ph.style.height = d + 'px', pic.style.lineHeight = (d * 0.85) + 'px';
  }
  window.addEventListener('resize', fit);

  document.body.appendChild(hm);
  fit();
  window.addEventListener('load', fit); setTimeout(fit, 1200);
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
  sync();
})();

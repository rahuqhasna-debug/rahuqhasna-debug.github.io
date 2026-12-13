/* تطبيق الطالب: «💡 اعرف معلومة جديدة» (بتتغير كل يوم) + رسائل مستر شريف (ذكر وتشجيع) بالصوت والإشعارات + إعداداتها.
   ES5 عشان الموبايلات القديمة. لو المتصفح ما يدعمش الصوت أو الإشعارات، الباقي بيشتغل عادي. */
(function () {
  'use strict';
  if (window.SHX) return;
  window.SHX = 1;
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function btn(cls, text, fn) { var b = el('button', cls, text); b.type = 'button'; b.onclick = fn; return b; }
  function day() { var d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); }
  var exams = $('exams');
  if (!exams) return;

  var css = el('style');
  css.textContent =
    '.exbtn.ix{background:#fff8e6;border-color:#f59e0b}.exbtn.ix b{color:#92400e}.exbtn.ix span{color:#2a1650}' +
    '.ixbody{display:block;margin-top:8px;background:#fff;border-radius:14px;padding:10px 12px;line-height:1.9;font-size:17px;color:#1e1b4b;cursor:auto}' +
    '.ixsrc{display:block;font-size:13px;color:#64748b;margin-top:4px}.ixtf{display:block;font-size:15px;color:#334155;margin-top:6px;border-top:1px dashed #fcd34d;padding-top:6px}' +
    '.ixrow{margin-top:8px}.ixrow button{font:inherit;font-size:14px;font-weight:800;border:2px solid #f59e0b;background:#fff;color:#92400e;border-radius:20px;padding:4px 12px;margin:0 0 0 6px;cursor:pointer}' +
    '.exbtn.vx{background:#f5f3ff;border-color:#a78bfa;padding:9px 14px}.exbtn.vx b{font-size:16px;color:#4c1d95}' +
    '#vxt{position:fixed;left:10px;right:10px;bottom:14px;z-index:60;max-width:520px;margin:0 auto;background:#fff;border:3px solid #e6399b;border-radius:18px;box-shadow:0 8px 24px rgba(42,22,80,.25);padding:10px 12px;display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center;color:#2a1650;font-weight:800;font-size:18px;line-height:1.6;cursor:pointer;-webkit-animation:vxin .4s ease-out;animation:vxin .4s ease-out}' +
    '#vxt img{width:46px;height:46px;border-radius:50%;margin-left:10px;-webkit-flex:none;flex:none;border:2px solid #7b2ff7}#vxt small{display:block;font-size:12px;color:#7c3aed;font-weight:700}' +
    '@-webkit-keyframes vxin{from{-webkit-transform:translateY(40px);opacity:0}to{-webkit-transform:none;opacity:1}}@keyframes vxin{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}' +
    '#vxov{position:fixed;top:0;left:0;right:0;bottom:0;z-index:45;background:#f4eefc;color:#2a1650;overflow:auto;-webkit-overflow-scrolling:touch}.vxrow{display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center;padding:10px 2px;border-bottom:2px dashed #e5d5fb;font-weight:700}' +
    '.vxrow label{-webkit-flex:1;flex:1}.vxrow input[type=checkbox]{width:24px;height:24px}.vxrow input[type=range]{-webkit-flex:1;flex:1;margin:0 10px}.vxrow input[type=time]{font:inherit;font-size:16px;border:2px solid #d9c2fb;border-radius:10px;padding:4px 6px;margin:0 4px}' +
    '.vxnote{font-size:14px;color:#6b5a8a;line-height:1.7;margin-top:8px}';
  document.head.appendChild(css);

  /* ================= 💡 اعرف معلومة جديدة =================
     كل المحتوى موثّق: الأحاديث من صحيحي البخاري ومسلم، والآيات بسورها وأرقامها ومعناها المختصر من التفسير الميسر. */
  var CAT = [
    ['🌿 حكمة', [
      ['«من جدّ وجد، ومن زرع حصد»', 'حكمة عربية'],
      ['«العلم في الصغر كالنقش على الحجر»', 'مثل عربي'],
      ['«وخير جليس في الزمان كتاب»', 'أبو الطيب المتنبي'],
      ['«على قدر أهل العزم تأتي العزائم»', 'أبو الطيب المتنبي'],
      ['«الوقت كالسيف إن لم تقطعه قطعك»', 'حكمة عربية'],
      ['«من طلب العلا سهر الليالي»', 'حكمة عربية'],
      ['«الصبر مفتاح الفرج»', 'مثل عربي'],
      ['«لا تؤجل عمل اليوم إلى الغد»', 'حكمة'],
      ['«قليل دائم خير من كثير منقطع»', 'حكمة'],
      ['«حسن السؤال نصف العلم»', 'حكمة'],
      ['«ما ضاع حق وراءه مطالب»', 'مثل عربي'],
      ['«التكرار يعلّم الشطار»', 'مثل شعبي مصري']
    ]],
    ['📜 حديث شريف', [
      ['قال رسول الله ﷺ: «إنما الأعمال بالنيات، وإنما لكل امرئ ما نوى»', 'رواه البخاري ومسلم'],
      ['قال رسول الله ﷺ: «من سلك طريقًا يلتمس فيه علمًا سهّل الله له به طريقًا إلى الجنة»', 'رواه مسلم'],
      ['قال رسول الله ﷺ: «خيركم من تعلّم القرآن وعلّمه»', 'رواه البخاري'],
      ['قال رسول الله ﷺ: «لا يؤمن أحدكم حتى يحب لأخيه ما يحب لنفسه»', 'رواه البخاري ومسلم'],
      ['قال رسول الله ﷺ: «والكلمة الطيبة صدقة»', 'رواه البخاري ومسلم (جزء من حديث)'],
      ['قال رسول الله ﷺ: «من كان يؤمن بالله واليوم الآخر فليقل خيرًا أو ليصمت»', 'رواه البخاري ومسلم'],
      ['قال رسول الله ﷺ: «ليس الشديد بالصُّرَعة، إنما الشديد الذي يملك نفسه عند الغضب»', 'رواه البخاري ومسلم'],
      ['قال رسول الله ﷺ: «أحب الأعمال إلى الله أدومها وإن قلّ»', 'رواه البخاري ومسلم'],
      ['قال رسول الله ﷺ: «من يُرد الله به خيرًا يفقّهه في الدين»', 'رواه البخاري ومسلم'],
      ['قال رسول الله ﷺ: «المسلم من سلم المسلمون من لسانه ويده»', 'رواه البخاري ومسلم'],
      ['قال رسول الله ﷺ: «كلمتان خفيفتان على اللسان، ثقيلتان في الميزان، حبيبتان إلى الرحمن: سبحان الله وبحمده، سبحان الله العظيم»', 'رواه البخاري ومسلم'],
      ['قال رسول الله ﷺ: «الطُّهور شطر الإيمان»', 'رواه مسلم (جزء من حديث)'],
      ['قال رسول الله ﷺ: «يسّروا ولا تعسّروا، وبشّروا ولا تنفّروا»', 'رواه البخاري ومسلم'],
      ['قال رسول الله ﷺ: «إن الله لا ينظر إلى صوركم وأموالكم، ولكن ينظر إلى قلوبكم وأعمالكم»', 'رواه مسلم'],
      ['قال رسول الله ﷺ: «احرص على ما ينفعك، واستعن بالله ولا تعجز»', 'رواه مسلم (جزء من حديث)'],
      ['قال رسول الله ﷺ: «الدين النصيحة»', 'رواه مسلم (جزء من حديث)'],
      ['قال رسول الله ﷺ: «إن الله رفيق يحب الرفق في الأمر كله»', 'رواه البخاري ومسلم'],
      ['قال رسول الله ﷺ: «من لا يَرحم لا يُرحم»', 'رواه البخاري ومسلم']
    ]],
    ['💡 نصيحة', [
      ['ذاكر ٢٥ دقيقة وريّح ٥ دقايق… عقلك بيركّز أكتر على فترات قصيرة.', 'نصيحة للمذاكرة'],
      ['ابدأ بأسئلة كتاب التقييمات؛ دي من أهم الأسئلة في الامتحان.', 'نصيحة للمذاكرة'],
      ['اشرح الدرس بصوت عالي كأنك المدرس… هتفهمه وتفتكره أكتر.', 'نصيحة للمذاكرة'],
      ['راجع الأسئلة اللي غلطت فيها من «مراجعة النهارده» في بنك الأسئلة.', 'نصيحة للمذاكرة'],
      ['اكتب الكلمات المهمة بخط إيدك… الكتابة بتثبّت المعلومة.', 'نصيحة للمذاكرة'],
      ['نام بدري ليلة الامتحان؛ النوم الكويس بيثبّت اللي ذاكرته.', 'نصيحة للامتحان'],
      ['اقرأ السؤال مرتين قبل ما تجاوب، وحدّد المطلوب بالظبط.', 'نصيحة للامتحان'],
      ['في سؤال «علّل» ابدأ إجابتك بـ «لأن…» أو «بسبب…».', 'نصيحة للامتحان'],
      ['اشرب مية كفاية وإنت بتذاكر… جسمك وعقلك محتاجينها.', 'نصيحة صحية'],
      ['قسّم الدرس لأجزاء صغيرة، وخلّص جزء جزء.', 'نصيحة للمذاكرة'],
      ['قبل ما تنام، افتكر ٣ معلومات اتعلمتها النهارده.', 'نصيحة للمذاكرة'],
      ['خلّي الموبايل بعيد وقت المذاكرة… إلا تطبيق مستر شريف 😉', 'نصيحة للمذاكرة']
    ]],
    ['🕌 معلومة دينية', [
      ['عدد سور القرآن الكريم ١١٤ سورة، أولها سورة الفاتحة وآخرها سورة الناس.', 'معلومة دينية'],
      ['القرآن الكريم مقسّم إلى ٣٠ جزءًا.', 'معلومة دينية'],
      ['أطول سورة في القرآن الكريم سورة البقرة، وأقصر سورة سورة الكوثر.', 'معلومة دينية'],
      ['أول ما نزل من القرآن قوله تعالى: ﴿اقرأ باسم ربك الذي خلق﴾ في غار حراء.', 'معلومة دينية'],
      ['آية الكرسي هي الآية ٢٥٥ من سورة البقرة، وهي أعظم آية في كتاب الله.', 'ثبت ذلك في حديث رواه مسلم'],
      ['سورة التوبة هي السورة الوحيدة في القرآن التي لا تبدأ بالبسملة.', 'معلومة دينية'],
      ['سورة الفاتحة سبع آيات، ومن أسمائها «أم الكتاب» و«السبع المثاني».', 'معلومة دينية'],
      ['أركان الإسلام خمسة: الشهادتان، وإقامة الصلاة، وإيتاء الزكاة، وصوم رمضان، وحج البيت لمن استطاع.', 'حديث «بُني الإسلام على خمس» — رواه البخاري ومسلم'],
      ['نزل القرآن الكريم في شهر رمضان: ﴿شهر رمضان الذي أنزل فيه القرآن﴾ [البقرة: 185].', 'معلومة دينية'],
      ['يبدأ التقويم الهجري بهجرة النبي ﷺ من مكة إلى المدينة، واعتُمد في عهد عمر بن الخطاب رضي الله عنه.', 'معلومة دينية'],
      ['الكعبة أول بيت وُضع لعبادة الله في الأرض: ﴿إن أول بيت وضع للناس للذي ببكة مباركًا﴾ [آل عمران: 96].', 'معلومة دينية'],
      ['سورة الإخلاص تعدل ثلث القرآن.', 'رواه البخاري']
    ]],
    ['📖 تفسير آية', [
      ['﴿وقل رب زدني علمًا﴾ [طه: 114]', 'المعنى: ادعُ ربك أن يزيدك علمًا نافعًا إلى ما علّمك.', 'التفسير الميسر (بتصرف)'],
      ['﴿فإن مع العسر يسرًا • إن مع العسر يسرًا﴾ [الشرح: 5-6]', 'المعنى: مع الشدة والضيق يأتي الفرج والتيسير من الله.', 'التفسير الميسر (بتصرف)'],
      ['﴿إن الله لا يغير ما بقوم حتى يغيروا ما بأنفسهم﴾ [الرعد: 11]', 'المعنى: الله لا يبدّل حال قوم حتى يغيّروا هم ما بأنفسهم؛ فالتغيير يبدأ من الإنسان نفسه.', 'التفسير الميسر (بتصرف)'],
      ['﴿وأن ليس للإنسان إلا ما سعى﴾ [النجم: 39]', 'المعنى: لا يحصل الإنسان إلا ثواب ما عمله واجتهد فيه بنفسه.', 'التفسير الميسر (بتصرف)'],
      ['﴿لا يكلف الله نفسًا إلا وسعها﴾ [البقرة: 286]', 'المعنى: الله لا يطلب من أحد إلا ما يقدر عليه ويطيقه.', 'التفسير الميسر (بتصرف)'],
      ['﴿فاذكروني أذكركم واشكروا لي ولا تكفرون﴾ [البقرة: 152]', 'المعنى: اذكروا الله بطاعته يذكركم بالثواب والمغفرة، واشكروا نعمه ولا تجحدوها.', 'التفسير الميسر (بتصرف)'],
      ['﴿ألا بذكر الله تطمئن القلوب﴾ [الرعد: 28]', 'المعنى: بذكر الله وطاعته تسكن القلوب وتطمئن.', 'التفسير الميسر (بتصرف)'],
      ['﴿يرفع الله الذين آمنوا منكم والذين أوتوا العلم درجات﴾ [المجادلة: 11]', 'المعنى: يرفع الله منزلة المؤمنين وأهل العلم درجات عالية.', 'التفسير الميسر (بتصرف)'],
      ['﴿وقولوا للناس حسنًا﴾ [البقرة: 83]', 'المعنى: قولوا للناس كلامًا طيبًا حسنًا.', 'التفسير الميسر (بتصرف)'],
      ['﴿وقضى ربك ألا تعبدوا إلا إياه وبالوالدين إحسانًا﴾ [الإسراء: 23]', 'المعنى: أمر الله بعبادته وحده، وبالإحسان إلى الوالدين وبرّهما.', 'التفسير الميسر (بتصرف)'],
      ['﴿ومن يتوكل على الله فهو حسبه﴾ [الطلاق: 3]', 'المعنى: من يعتمد على الله في أموره فهو كافيه.', 'التفسير الميسر (بتصرف)'],
      ['﴿لئن شكرتم لأزيدنكم﴾ [إبراهيم: 7]', 'المعنى: إن شكرتم الله على نعمه زادكم من فضله.', 'التفسير الميسر (بتصرف)'],
      ['﴿اقرأ باسم ربك الذي خلق﴾ [العلق: 1]', 'المعنى: أول ما نزل من القرآن، وفيه الأمر بالقراءة مبتدئًا باسم الله الخالق.', 'تفسير ابن كثير (بتصرف)'],
      ['﴿قل هل يستوي الذين يعلمون والذين لا يعلمون﴾ [الزمر: 9]', 'المعنى: لا يستوي الذي يعلم والذي لا يعلم.', 'التفسير الميسر (بتصرف)'],
      ['﴿وتعاونوا على البر والتقوى ولا تعاونوا على الإثم والعدوان﴾ [المائدة: 2]', 'المعنى: تعاونوا على فعل الخير والطاعة، ولا تتعاونوا على الذنوب والظلم.', 'التفسير الميسر (بتصرف)'],
      ['﴿إن الله مع الصابرين﴾ [البقرة: 153]', 'المعنى: الله مع الصابرين بعونه وتوفيقه.', 'التفسير الميسر (بتصرف)']
    ]]
  ];
  var off = 0, ixOpen = false;
  function todayItem(k) {
    var d = day() + k, c = CAT[((d % 5) + 5) % 5], list = c[1], n = Math.floor(d / 5);
    return { cat: c[0], it: list[((n % list.length) + list.length) % list.length], ayah: c === CAT[4] };
  }
  var ix = el('button', 'exbtn ix');
  ix.type = 'button';
  function drawIx() {
    var x = todayItem(off);
    ix.innerHTML = '';
    ix.appendChild(el('b', null, '💡 اعرف معلومة جديدة'));
    if (!ixOpen) { ix.appendChild(el('span', null, (off ? '' : 'النهارده: ') + x.cat + ' 👈 دوس واعرفها')); return; }
    var bd = el('span', 'ixbody');
    bd.appendChild(el('span', null, x.cat + ': '));
    bd.appendChild(el('span', null, x.it[0]));
    if (x.ayah) { bd.appendChild(el('span', 'ixtf', x.it[1])); bd.appendChild(el('span', 'ixsrc', '📚 ' + x.it[2])); }
    else bd.appendChild(el('span', 'ixsrc', '📚 ' + x.it[1]));
    var row = el('span', 'ixrow');
    // الآيات ما بتتقريش بصوت الكمبيوتر (عشان النطق)
    if (!x.ayah && window.speechSynthesis) row.appendChild(btn(null, '🔊 اسمعها', function (e) { e.stopPropagation(); say(x.it[0].replace(/قال رسول الله ﷺ:/, 'قال رسول الله صلى الله عليه وسلم'), null, true); }));
    row.appendChild(btn(null, 'معلومة تانية ◀', function (e) { e.stopPropagation(); off++; drawIx(); }));
    bd.appendChild(row);
    ix.appendChild(bd);
  }
  ix.onclick = function () { if (!ixOpen) { ixOpen = true; drawIx(); } };
  drawIx();
  exams.parentNode.insertBefore(ix, exams);

  /* ================= رسائل مستر شريف (ذكر وتشجيع) ================= */
  var MSG = {
    d0: 'اللهم صلِّ على محمد', d1: 'سبحان الله', d2: 'الحمد لله', d3: 'لا إله إلا الله', d4: 'الله أكبر', d5: 'اذكر الله',
    m0: 'مستر شريف بيحبك ❤️', m1: 'فخور بيك يا بطل', m2: 'ربنا يوفقك', m3: 'أنت قدها'
  };
  var DH = ['d0', 'd1', 'd2', 'd3', 'd4', 'd5'], MO = ['m0', 'm1', 'm2', 'm3'];
  // تسجيلات بصوت مستر شريف (اختياري): ../audio/map.json زي {"d0":"d0.mp3","w":"welcome.mp3"} والملفات في فولدر school/audio
  var REC = {};
  try {
    var rx = new XMLHttpRequest(); rx.open('GET', '../audio/map.json', true);
    rx.onload = function () { try { if (rx.status === 200) { var j = JSON.parse(rx.responseText) || {}; for (var k in j) if (j.hasOwnProperty(k) && j[k]) REC[k] = '../audio/' + j[k]; } } catch (e) {} };
    rx.send();
  } catch (e) {}

  var KEY = 'school-voice';
  var V = { snd: 1, vol: 0.9, ntf: 1, dnd: 1, from: '23:00', to: '07:00', last: 0, next: 0, hist: [], kind: 0, wel: 0 };
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv) for (var k in sv) if (sv.hasOwnProperty(k)) V[k] = sv[k]; } catch (e) {}
  function saveV() { try { localStorage.setItem(KEY, JSON.stringify(V)); } catch (e) {} }
  var HOUR = 3600000;
  function plan(now) { V.last = now; V.next = now + 2 * HOUR + Math.round((Math.random() - 0.5) * 30 * 60000); saveV(); }
  if (!V.next) plan(Date.now());
  function mins(s) { var m = String(s || '').match(/(\d+):(\d+)/); return m ? +m[1] * 60 + +m[2] : 0; }
  function quiet() {
    if (!V.dnd) return false;
    var d = new Date(), t = d.getHours() * 60 + d.getMinutes(), a = mins(V.from), b = mins(V.to);
    return a <= b ? (t >= a && t < b) : (t >= a || t < b);
  }
  function locked() { var l = $('lock'); return !!(l && !/(^| )hide( |$)/.test(l.className)); }

  // الصوت: تسجيل مستر شريف لو موجود، وإلا صوت عربي من الجهاز (مصري لو موجود)
  var armed = false, pending = null;
  function arm() { if (armed) return; armed = true; if (pending) { var p = pending; pending = null; say(p[0], p[1], true); } }
  ['pointerdown', 'touchstart', 'mousedown', 'keydown'].forEach(function (ev) { document.addEventListener(ev, arm, true); });
  function arVoice() {
    var vs = []; try { vs = window.speechSynthesis.getVoices() || []; } catch (e) {}
    var eg = null, ar = null;
    for (var i = 0; i < vs.length; i++) { var l = String(vs[i].lang || '').replace('_', '-').toLowerCase(); if (l === 'ar-eg') eg = eg || vs[i]; else if (l.indexOf('ar') === 0) ar = ar || vs[i]; }
    return eg || ar;
  }
  try { if (window.speechSynthesis && 'onvoiceschanged' in window.speechSynthesis) window.speechSynthesis.onvoiceschanged = function () {}; } catch (e) {}
  function plain(t) { return String(t).replace(/[☀-➿️]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|\uD83E[\uDD00-\uDFFF]/g, '').replace(/\s+/g, ' ').trim(); }
  function tts(text) {
    try {
      var S = window.speechSynthesis; if (!S || !window.SpeechSynthesisUtterance) return;
      var u = new SpeechSynthesisUtterance(plain(text)), v = arVoice();
      u.lang = v ? v.lang : 'ar-EG'; if (v) u.voice = v;
      u.volume = Math.max(0, Math.min(1, +V.vol)); u.rate = 0.92;
      S.cancel(); S.speak(u);
    } catch (e) {}
  }
  function say(text, id, force) {
    if (!V.snd && !force) return;
    if (!armed) { pending = [text, id]; return; }
    if (id && REC[id]) {
      try {
        var a = new Audio(REC[id]); a.volume = Math.max(0, Math.min(1, +V.vol));
        var p = a.play(); if (p && p['catch']) p['catch'](function () { tts(text); });
        return;
      } catch (e) {}
    }
    tts(text);
  }

  var tEl = null, tTm = null;
  function toast(text, sub) {
    if (tEl && tEl.parentNode) tEl.parentNode.removeChild(tEl);
    tEl = el('div'); tEl.id = 'vxt';
    var im = el('img'); im.src = '../logo.webp'; im.alt = ''; tEl.appendChild(im);
    var tx = el('div'); tx.appendChild(el('small', null, sub || 'رسالة من مستر شريف')); tx.appendChild(document.createTextNode(text)); tEl.appendChild(tx);
    tEl.onclick = function () { if (tEl && tEl.parentNode) tEl.parentNode.removeChild(tEl); };
    document.body.appendChild(tEl);
    clearTimeout(tTm); tTm = setTimeout(function () { if (tEl && tEl.parentNode) tEl.parentNode.removeChild(tEl); }, 7000);
  }
  function sysNote(text) {
    try {
      if (!window.Notification || Notification.permission !== 'granted') return false;
      var o = { body: text, icon: 'app-192.png', badge: 'icon-192.png', tag: 'sherif-msg', lang: 'ar', dir: 'rtl', renotify: true };
      if (navigator.serviceWorker && navigator.serviceWorker.ready) {
        navigator.serviceWorker.ready.then(function (r) { return r.showNotification('مستر شريف حشيش', o); })['catch'](function () { try { new Notification('مستر شريف حشيش', o); } catch (e) {} });
      } else new Notification('مستر شريف حشيش', o);
      return true;
    } catch (e) { return false; }
  }
  function nextId() {
    var pool = (V.kind ? MO : DH).filter(function (id) { return V.hist.indexOf(id) < 0; });
    if (!pool.length) pool = V.kind ? MO : DH;
    var id = pool[Math.floor(Math.random() * pool.length)];
    V.kind = V.kind ? 0 : 1;
    V.hist = [id].concat(V.hist).slice(0, 4);
    return id;
  }
  function fire(now) {
    if (!V.ntf || quiet() || locked()) { plan(now); return; }
    var id = nextId(), text = MSG[id];
    if (document.hidden) sysNote(text);
    else toast(text);
    say(text, id);
    plan(now);
  }
  setInterval(function () { var now = Date.now(); if (now >= V.next) fire(now); }, 60000);
  // ترحيب من مستر شريف أحيانًا (مش كل مرة): مرة كل ٨ ساعات على الأكثر، وبنسبة النص
  setTimeout(function () {
    var now = Date.now();
    if (!V.ntf || quiet() || locked() || now - (V.wel || 0) < 8 * HOUR || Math.random() < 0.5) return;
    V.wel = now; saveV();
    var nm = ''; try { nm = String(localStorage.getItem('school-name') || '').split(/\s+/)[0]; } catch (e) {}
    var W = [(nm ? 'أهلاً يا ' + nm : 'أهلاً يا بطل') + ' 👋 مستر شريف بيرحّب بيك، يلا نذاكر سوا', 'منوّر يا ' + (nm || 'بطل') + ' ✨ مستر شريف مستنيك تذاكر النهارده'];
    var t = W[Math.floor(Math.random() * W.length)];
    toast(t, 'ترحيب من مستر شريف');
    say(t, 'w');
  }, 2500);

  /* ================= الإعدادات ================= */
  var vx = el('button', 'exbtn vx');
  vx.type = 'button';
  vx.appendChild(el('b', null, '🔔 رسائل مستر شريف والأصوات'));
  vx.onclick = openSet;
  exams.parentNode.insertBefore(vx, exams);
  var ov = null;
  function closeSet() { if (ov && ov.parentNode) ov.parentNode.removeChild(ov); ov = null; }
  function row(box, label, input) { var r = el('div', 'vxrow'), l = el('label', null, label); r.appendChild(l); r.appendChild(input); box.appendChild(r); return r; }
  function chk(on, fn) { var i = el('input'); i.type = 'checkbox'; i.checked = !!on; i.onchange = function () { fn(i.checked); saveV(); }; return i; }
  function openSet() {
    closeSet();
    ov = el('div'); ov.id = 'vxov';
    var bar = el('div', 'vbar'); bar.appendChild(btn(null, '➡ رجوع', closeSet)); bar.appendChild(el('span', null, '🔔 رسائل مستر شريف والأصوات')); ov.appendChild(bar);
    var body = el('div', 'exbody'), c = el('div', 'card');
    c.appendChild(el('b', null, 'كل ساعتين تقريبًا وإنت فاتح التطبيق، هتوصلك رسالة: ذكر («سبحان الله»، «الحمد لله»…) أو تشجيع من مستر شريف.'));
    row(c, '🔊 تشغيل الصوت', chk(V.snd, function (v) { V.snd = v ? 1 : 0; }));
    var vol = el('input'); vol.type = 'range'; vol.min = 0; vol.max = 100; vol.value = Math.round(V.vol * 100);
    vol.onchange = function () { V.vol = (+vol.value) / 100; saveV(); say('سبحان الله', 'd1', true); };
    row(c, '🎚️ علو الصوت', vol);
    row(c, '📩 الرسائل والإشعارات شغالة', chk(V.ntf, function (v) { V.ntf = v ? 1 : 0; }));
    var dr = row(c, '🌙 عدم الإزعاج', chk(V.dnd, function (v) { V.dnd = v ? 1 : 0; }));
    var t1 = el('input'), t2 = el('input'); t1.type = t2.type = 'time'; t1.value = V.from; t2.value = V.to;
    t1.onchange = function () { if (t1.value) { V.from = t1.value; saveV(); } };
    t2.onchange = function () { if (t2.value) { V.to = t2.value; saveV(); } };
    var tr = el('div', 'vxrow'); tr.appendChild(el('label', null, 'من')); tr.appendChild(t1); tr.appendChild(el('span', null, 'لحد')); tr.appendChild(t2); c.appendChild(tr);
    c.appendChild(btn('btn', '▶️ جرّب رسالة دلوقتي', function () { var id = nextId(); saveV(); toast(MSG[id]); say(MSG[id], id, true); }));
    if (window.Notification && Notification.requestPermission) {
      var nb = btn('btn', Notification.permission === 'granted' ? '✅ الإشعارات مسموحة على الجهاز ده' : '🔔 اسمح بإشعارات مستر شريف', function () {
        try {
          var p = Notification.requestPermission(function (r) { done(r); });
          if (p && p.then) p.then(done);
        } catch (e) {}
        function done(r) { nb.textContent = r === 'granted' ? '✅ الإشعارات مسموحة على الجهاز ده' : '🚫 الإشعارات مقفولة (ممكن تفتحها من إعدادات المتصفح)'; }
      });
      nb.style.marginTop = '10px';
      c.appendChild(nb);
    }
    c.appendChild(el('div', 'vxnote', 'ملحوظة: الرسائل بتشتغل وإنت فاتح التطبيق (أو سايبه مفتوح في الخلفية). مش هتتكرر نفس الرسالة ورا بعض، ومش هتيجي في وقت عدم الإزعاج.'));
    body.appendChild(c); ov.appendChild(body);
    document.body.appendChild(ov);
  }
})();

// زرار الرجوع (الموبايل/المتصفح): يرجّع خطوة واحدة بس — يقفل الشاشة اللي فوق، أو يرجع خطوة في الدرس، ولا يطلّعك برا التطبيق
(function () {
  if (!window.history || !history.pushState || window.top !== window) return;
  var armed = false, home = 0;
  function shown(e) { return !!(e && (e.offsetWidth || e.offsetHeight || e.getClientRects().length)); }
  function arm() { try { history.pushState({ tbk: 1 }, ''); armed = true; } catch (e) {} }
  function toast(t) {
    var d = document.createElement('div');
    d.textContent = t;
    d.style.cssText = 'position:fixed;left:50%;bottom:70px;-webkit-transform:translateX(-50%);transform:translateX(-50%);background:#13234f;color:#fff;padding:10px 18px;border-radius:22px;font:bold 15px Cairo,Tahoma,sans-serif;z-index:2147483647;direction:rtl;box-shadow:0 4px 14px rgba(0,0,0,.3)';
    document.body.appendChild(d); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 2000);
  }
  function bar(a) { for (var i = 0; i < a.children.length; i++) { var c = a.children[i]; if (/(^|\s)(vbar|sbar)(\s|$)/.test(c.className) && shown(c)) return c; } return null; }
  function step() {
    var e = document.elementFromPoint(window.innerWidth / 2, window.innerHeight / 2);
    for (; e && e !== document.body; e = e.parentNode) {
      var b = bar(e); if (!b) continue;
      if (e.id === 'viewer') { try { var w = document.getElementById('frame').contentWindow; if (w.__lxBack && w.__lxBack()) return true; } catch (x) {} }
      var k = b.querySelector('button'); if (k) { k.click(); return true; }
    }
    var t = document.getElementById('tabL');
    if (t && !/(^|\s)on(\s|$)/.test(t.className)) { t.click(); return true; }
    return false;
  }
  window.addEventListener('popstate', function () {
    if (!armed) return; armed = false;
    if (step()) { home = 0; arm(); return; }
    var n = Date.now();
    if (n - home < 2500) { try { history.back(); } catch (x) {} return; }
    home = n; toast('اضغط رجوع تاني علشان تخرج من التطبيق'); arm();
  });
  function first() { document.removeEventListener('click', first, true); document.removeEventListener('touchend', first, true); if (!armed) arm(); }
  document.addEventListener('click', first, true); document.addEventListener('touchend', first, true);
})();
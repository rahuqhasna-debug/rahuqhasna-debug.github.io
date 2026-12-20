/* © 2026 مستر شريف حشيش — جميع الحقوق محفوظة. ممنوع النسخ أو التعديل أو إعادة الاستخدام أو النشر بدون إذن كتابي من مستر شريف حشيش. */
/* طلابي — البيانات والحسابات (كل حاجة محفوظة على الموبايل نفسه) */
'use strict';
const STAGES = { p: { n: 'ابتدائي', fee: 90 }, m: { n: 'إعدادي', fee: 100 }, s: { n: 'ثانوي', fee: 150 } };
const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const LINE = 'ــــــــــــــــــــــــــــــــــــــــ';
const PALETTE = [['#6366f1', '#a855f7'], ['#ec4899', '#f43f5e'], ['#06b6d4', '#3b82f6'], ['#10b981', '#0d9488'], ['#f59e0b', '#f97316'], ['#8b5cf6', '#d946ef'],
  ['#0ea5e9', '#6366f1'], ['#22c55e', '#84cc16'], ['#f43f5e', '#fb923c'], ['#14b8a6', '#0ea5e9'], ['#a855f7', '#6366f1'], ['#ef4444', '#ec4899']];
// الرمز، المعنى، المستوى(4 ممتاز..1 ضعيف)، الواجب(2 كامل،1 ناقص،0 مفيش)، الحضور(p حاضر، a غايب، x امتحان)، رسالة ولي الأمر، النقاط، اللون، اللون الفاتح
const DEFAULT_CODES = [
  ['م+', 'ممتاز + واجب كامل', 4, 2, 'p', 'تسميع ممتاز 🌟 وواجب مكتمل، أداء رائع ما شاء الله 👏', 10, '#A9D08E', '#E2EFDA'],
  ['م½', 'ممتاز + واجب ناقص', 4, 1, 'p', 'تسميع ممتاز 🌟 والواجب غير مكتمل (تم حل جزء منه فقط) 📝', 7, '#A9D08E', '#E2EFDA'],
  ['م-', 'ممتاز + بدون واجب', 4, 0, 'p', 'تسميع ممتاز 🌟 لكن لم يتم تسليم الواجب ⚠️ برجاء المتابعة', 5, '#A9D08E', '#E2EFDA'],
  ['جج+', 'جيد جداً + واجب كامل', 3, 2, 'p', 'تسميع جيد جداً 👍 وواجب مكتمل، مستوى مبشّر', 9, '#9DC3E6', '#DDEBF7'],
  ['جج½', 'جيد جداً + واجب ناقص', 3, 1, 'p', 'تسميع جيد جداً 👍 والواجب غير مكتمل (تم حل جزء منه فقط) 📝', 6, '#9DC3E6', '#DDEBF7'],
  ['جج-', 'جيد جداً + بدون واجب', 3, 0, 'p', 'تسميع جيد جداً 👍 لكن لم يتم تسليم الواجب ⚠️', 4, '#9DC3E6', '#DDEBF7'],
  ['ج+', 'متوسط + واجب كامل', 2, 2, 'p', 'مستوى التسميع متوسط 📖 والواجب مكتمل 👍، نحتاج لمراجعة أكثر للحفظ', 6, '#FFD966', '#FFF2CC'],
  ['ج½', 'متوسط + واجب ناقص', 2, 1, 'p', 'مستوى التسميع متوسط 📖 والواجب غير مكتمل 📝، نحتاج لمراجعة ومتابعة أكثر', 4, '#FFD966', '#FFF2CC'],
  ['ج-', 'متوسط + بدون واجب', 2, 0, 'p', 'مستوى التسميع متوسط 📖 ولم يتم تسليم الواجب ⚠️ برجاء المتابعة', 2, '#FFD966', '#FFF2CC'],
  ['ض+', 'ضعيف + واجب كامل', 1, 2, 'p', 'الواجب مكتمل 💯 لكن مستوى التسميع ضعيف ⚠️، يحتاج لمراجعة الحفظ في البيت', 3, '#F4B183', '#FCE4D6'],
  ['ض½', 'ضعيف + واجب ناقص', 1, 1, 'p', 'مستوى التسميع ضعيف ⚠️ والواجب غير مكتمل 📝، يحتاج لمتابعة أكبر', 1, '#F4B183', '#FCE4D6'],
  ['ض-', 'ضعيف + بدون واجب', 1, 0, 'p', 'تنبيه ❌ لم يتم تسميع الدرس ولم يتم تسليم الواجب، برجاء المتابعة مع الطالب', 0, '#ED7D31', '#F8CBAD'],
  ['ح', 'حاضر (شرح + تدريبات)', null, null, 'p', 'حضر الحصة وتم شرح الدرس وحل التدريبات 📚🎯', 5, '#7FD1C7', '#D9F2F0'],
  ['حش', 'حاضر (شرح بس)', null, null, 'p', 'حضر الحصة وكانت حصة شرح للدرس 📖', 5, '#7FD1C7', '#D9F2F0'],
  ['حت', 'حاضر (تدريبات بس)', null, null, 'p', 'حضر الحصة وكانت حصة حل تدريبات ✍️', 5, '#7FD1C7', '#D9F2F0'],
  ['غ', 'غايب', null, null, 'a', 'غائب عن الحصة ❌', 0, '#FF6B6B', '#FFC7CE'],
  ['ع', 'غايب بعذر', null, null, 'e', 'غائب بعذر (تم الاستئذان) 🙏', 0, '#C7D2FE', '#EEF2FF'],
  ['أ', 'حصة امتحان', null, null, 'x', 'حضر الحصة وكانت حصة امتحان 📝 وتم أداء الامتحان', 0, '#B48EDD', '#EADCF4']
].map(([c, name, lvl, hw, att, msg, pts, color, bg]) => ({ c, name, lvl, hw, att, msg, pts, color, bg }));

/* ---------- أدوات ---------- */
const pad = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => iso(new Date());
const pdate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const monthKey = s => s.slice(0, 7);
const addMonth = (k, n) => { const [y, m] = k.split('-').map(Number); const d = new Date(y, m - 1 + n, 1); return d.getFullYear() + '-' + pad(d.getMonth() + 1); };
const addDays = (s, n) => { const d = pdate(s); d.setDate(d.getDate() + n); return iso(d); };
const dow = s => pdate(s).getDay();
const ar = (n, g = true) => Number(n || 0).toLocaleString('ar-EG', { useGrouping: g, maximumFractionDigits: 1 });
const fmtSheet = s => { const d = pdate(s); return DAYS[d.getDay()] + ' ' + d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear(); };
const fmtDay = s => { const d = pdate(s); return DAYS[d.getDay()] + ' ' + ar(d.getDate()) + ' ' + MONTHS[d.getMonth()]; };
const monthName = k => { const [y, m] = k.split('-').map(Number); return MONTHS[m - 1] + ' ' + ar(y, false); };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const norm = s => String(s || '').replace(/[أإآا]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[ً-ْـ]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
const byDate = (a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0;
const initials = n => String(n || '؟').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join(' ');
const pct = x => x == null ? '—' : ar(Math.round(x * 100)) + '٪';
const guessStage = t => /ثانو/.test(t) ? 's' : /إعداد|اعداد/.test(t) ? 'm' : 'p';
const lvlName = v => v == null ? '—' : v >= 3.5 ? 'ممتاز' : v >= 2.5 ? 'جيد جداً' : v >= 1.5 ? 'متوسط' : 'ضعيف';
const lvlColor = v => v == null ? '#94a3b8' : v >= 3.5 ? '#16a34a' : v >= 2.5 ? '#2563eb' : v >= 1.5 ? '#ca8a04' : '#ea580c';
// ترتيب أبجدي صح: «أحمد» و«احمد» جنب بعض
const byName = (a, b) => norm(a.name).localeCompare(norm(b.name), 'ar') || a.name.localeCompare(b.name, 'ar');
// بنت ولا ولد: من اسم المجموعة (بنات/بنين) أو من الاسم الأول — والمستر يصحّح اللي يغلط فيه
const GIRLS = new Set(('مريم زينب هند نور ملك شهد جني جنا جنه روان ريم رنا رهف لمي لما دينا دنيا سما ساره سارا سلمي سندس شروق ضحي تقي هدي ندي مني نهي ليلي رؤي رقيه ياسمين نادين نوران نورهان نيره ' +
  'هاجر هنا هناء حنين حنان ميرنا مارينا ماريا ماريان مايا يارا لينا لين ليان تالا تاليا لارا داليا رانيا رغد رزان رنيم ريتاج زينه ساندي سجي سهيله شاهنده صبا عزه علا فجر لجين لوجين مرام منار ميرال ميرا ميار ' +
  'جودي جوري كنزي بسنت بسمله تسنيم بتول امل اماني امنيه ايمان اسراء اسماء الاء دعاء شيماء صفاء وفاء علياء سناء ولاء ايات ايه اروي اريج فرح فريده فاطمه عائشه خديجه حفصه حبيبه رحمه نغم هايدي هيا وعد يمني ' +
  'اسيل ريناد رودينا روفيده فيروز مها ميسون جيهان منال سعاد سوزان نيفين شيرين ايناس عبير رشا ريهام رحاب سماح نهال نوال هاله احلام ابتسام افنان ميرفت نرمين نسرين كارما مادونا كاترين جومانا جمانه ' +
  'نورسين روفان سيلين ريماس بريهان شمس جيلان ايلين ارين ريتال يقين ملاك لوجي جوري تولين').split(' '));
const BOYS = new Set('طه حمزه اسامه عبده جمعه شحاته حماده سلامه خليفه عطيه معاويه حذيفه عبيده طلحه عقبه علاء بهاء ضياء مصطفي موسي عيسي يحيي مرتضي رضا عطا زكريا مينا بولا يوحنا توما حنا ماركو'.split(' '));
function guessSex(st) {
  const g = grp(st.gid), gn = g ? norm(g.name) : '';
  if (/بنات/.test(gn)) return 'f'; if (/بنين|اولاد|ولاد/.test(gn)) return 'm';
  const nm = norm(st.name), w = nm.split(' ')[0] || '', raw = String(st.name || '').trim().split(/\s+/)[0] || '';
  if (w.startsWith('عبد') || BOYS.has(w) || /^\S+ الدين/.test(nm)) return 'm';
  if (GIRLS.has(w)) return 'f';
  return /ه$|اء$/.test(w) || /ى$/.test(raw) || (/ا$/.test(w) && w.length > 2) ? 'f' : 'm';
}
const sexOf = st => st.sex || guessSex(st);
// الإخوات: طلاب ليهم نفس رقم العيلة (fam)، ورقم ولي الأمر بيبقى واحد
const sibs = st => st && st.fam ? S.students.filter(s => s.fam === st.fam && s !== st) : [];
function linkSibs(a, b) {
  const f = a.fam || b.fam || uid(), old = [a.fam, b.fam].filter(x => x && x !== f);
  S.students.forEach(s => { if (old.includes(s.fam)) s.fam = f; }); a.fam = b.fam = f;
  const ph = a.phone || b.phone; if (ph) S.students.filter(s => s.fam === f && !s.phone).forEach(s => { s.phone = ph; });
  save();
}
function unlinkSib(s) { const f = s.fam; delete s.fam; const rest = S.students.filter(x => x.fam === f); if (rest.length === 1) delete rest[0].fam; save(); }
// اتضاف إمتى وبدأ من إمتى (اللي جم من الشيت: أول حصة ليهم)
function joinedTxt(s) {
  if (s.added) return 'اتضاف يوم ' + fmtDay(s.added) + (s.joined && s.joined !== s.added ? ' · بدأ من ' + fmtDay(s.joined) : '');
  const f = S.sessions.filter(x => x.marks[s.id]).map(x => x.date).sort()[0]; return f ? (sexOf(s) === 'f' ? 'أول حصة ليها ' : 'أول حصة ليه ') + fmtDay(f) : '';
}
const tMin = t => { const [h, m] = String(t || '0:0').split(':').map(Number); return h * 60 + (m || 0); };
const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
const fmtTime = t => { if (!t) return ''; let [h, m] = t.split(':').map(Number); const pm = h >= 12; h = h % 12 || 12; return ar(h) + ':' + (m < 10 ? '٠' : '') + ar(m, false) + (pm ? ' م' : ' ص'); };
function normPhone(v) {
  if (v == null || v === '') return '';
  let s = String(v).trim();
  if (typeof v === 'number' || /^\d+(\.\d+)?e\+?\d+$/i.test(s)) s = Math.round(+v).toString();
  s = s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/\D/g, '');
  if (/^00/.test(s)) s = s.slice(2);
  if (/^01\d{9}$/.test(s)) s = '2' + s;
  else if (/^1\d{9}$/.test(s)) s = '20' + s;
  return s;
}
const showPhone = p => p && /^20\d{10}$/.test(p) ? '0' + p.slice(2) : (p || '');
const waLink = (p, t) => 'https://wa.me/' + p + '?text=' + encodeURIComponent(t);
const smsLink = (p, t) => 'sms:+' + p + '?body=' + encodeURIComponent(t);

/* ---------- الحفظ: IndexedDB + نسخة تانية في localStorage ---------- */
const KEY = 'tlaby2-db-v1';
let S = null;
function blank() {
  return { v: 1, savedAt: 0, settings: { teacher: 'مستر شريف حشيش', subject: 'دراسات اجتماعية', sign: 'متابعة مستر شريف حشيش', fees: { p: 90, m: 100, s: 150 },
    theme: 'auto', lastBackup: 0, startMonth: monthKey(today()), sound: true }, codes: DEFAULT_CODES.map(c => ({ ...c })),
    groups: [], students: [], sessions: [], pays: [], sent: {}, notes: [], extras: [], xpays: [], extraSes: [] };
}
function migrate(d) {
  const b = blank();
  d.settings = Object.assign(b.settings, d.settings || {}); d.settings.fees = Object.assign(b.settings.fees, (d.settings && d.settings.fees) || {});
  for (const k of ['groups', 'students', 'sessions', 'pays', 'notes', 'extras', 'xpays', 'extraSes']) if (!Array.isArray(d[k])) d[k] = [];
  if (!Array.isArray(d.codes) || !d.codes.length) d.codes = b.codes;
  if (!d.sent || typeof d.sent !== 'object') d.sent = {};
  d.sessions.forEach(x => { x.marks = x.marks || {}; x.scores = x.scores || {}; x.late = x.late || {}; });
  if (!d.codes.some(k => k.att === 'e')) d.codes.push({ ...DEFAULT_CODES.find(k => k.att === 'e') }); // رمز «غايب بعذر» للنسخ القديمة
  // المستر بدأ يحسب الفلوس على البرنامج من ديسمبر ٢٠٢٦: نوفمبر ما يتحسبش لو مفيش فيه دفع متسجل
  if (!d.m3) { if (d.settings.startMonth < '2026-12' && !d.pays.some(p => p.month < '2026-12')) d.settings.startMonth = '2026-12'; d.m3 = 1; }
  // رسالة الغياب بقت رسالة المستر هو بس (٤ ديسمبر ٢٠٢٦) — بتتحط مرة واحدة، وبعدها بيعدّلها من خانة الكلام
  // ١١ ديسمبر ٢٠٢٦: الفلوس اللي اتلمت لحد دلوقتي كانت اشتراك نوفمبر مش ديسمبر (اتسجلت ١٢ غلط لأن البرنامج كان بياخد الشهر من التاريخ).
  // بتتنقل كلها لنوفمبر مرة واحدة، والشهر اللي بيتلم بقى خانة المستر بيغيّرها بإيده.
  if (!d.m5) {
    if (today() < '2027-01-01') { let n = 0; d.pays.forEach(p => { if (p.month === '2026-12') { p.month = '2026-11'; n++; } }); if (d.settings.startMonth > '2026-11') d.settings.startMonth = '2026-11'; if (!d.settings.payMonth) d.settings.payMonth = '2026-11'; d.m5n = n; }
    d.m5 = 1;
  }
  if (!d.m4) { d.settings.msgX = d.settings.msgX || {}; d.settings.msgX.abs = ABS_MSG; d.m4 = 1; }
  return d;
}
const IDB = {
  p: null,
  open() { return this.p || (this.p = new Promise((ok, no) => { const r = indexedDB.open('tlaby2', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); })); },
  async get(k) { const db = await this.open(); return new Promise((ok, no) => { const q = db.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }); },
  async set(k, v) { const db = await this.open(); return new Promise((ok, no) => { const t = db.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = () => ok(); t.onerror = () => no(t.error); }); }
};
async function loadDB() {
  let a = null, b = null;
  try { a = await IDB.get(KEY); } catch (e) {}
  try { b = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
  const best = [a, b].filter(x => x && x.v).sort((x, y) => (y.savedAt || 0) - (x.savedAt || 0))[0];
  S = migrate(best || blank()); refreshCodes();
  try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {}
}
let saveT = 0;
function save(now) { clearTimeout(saveT); if (now) return flush(); saveT = setTimeout(flush, 300); }
async function flush() {
  clearTimeout(saveT); S.savedAt = Date.now();
  try { await IDB.set(KEY, S); } catch (e) {}
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
}
addEventListener('visibilitychange', () => { if (document.hidden && S) flush(); });
addEventListener('pagehide', () => { if (S) flush(); });

/* ---------- البحث في البيانات ---------- */
let CODEMAP = {};
function refreshCodes() { CODEMAP = {}; S.codes.forEach(k => { CODEMAP[k.c] = k; }); }
const CODE = c => CODEMAP[c] || null;
const grp = id => S.groups.find(g => g.id === id);
const stu = id => S.students.find(s => s.id === id);
// البنات الأول وبعدين الولاد، وكل قسم أبجدي
const groupStudents = gid => S.students.filter(s => s.gid === gid).sort((a, b) => (sexOf(a) === sexOf(b) ? 0 : sexOf(a) === 'f' ? -1 : 1) || byName(a, b));
const sessionsOf = (gid, mk) => S.sessions.filter(x => x.gid === gid && (!mk || x.date.startsWith(mk))).sort(byDate);
const sessionOn = (gid, date) => S.sessions.find(x => x.gid === gid && x.date === date);
function ensureSession(gid, date) { let x = sessionOn(gid, date); if (!x) { x = { id: uid(), gid, date, marks: {}, scores: {}, late: {}, max: 0, lesson: '', hw: '' }; S.sessions.push(x); } x.late = x.late || {}; return x; }
function dropEmptySessions() { S.sessions = S.sessions.filter(x => Object.keys(x.marks).length || x.lesson || x.hw || (x.qz && Object.keys(x.qz.s || {}).length)); }
// درجة أسئلة الشاشة (من «ارفع الشيت») للطالب في الحصة دي
const qzOf = (x, sid) => x && x.qz && x.qz.s && has(x.qz.s[sid]) ? { v: +x.qz.s[sid], max: +((x.qz.m || {})[sid] || x.qz.max) || 0, t: (x.qz.tt || {})[sid] || x.qz.t || 'أسئلة الحصة' } : null;
// مسح الطالب بكل حاجة تخصه: حضوره ودرجاته وفلوسه وتحصيلاته والرسايل اللي اتعلّمت إنها اتبعتت وربطه بإخواته
function removeStudent(s) {
  if (!s) return; const id = s.id;
  if (s.fam) { const f = s.fam; delete s.fam; const rest = S.students.filter(x => x.fam === f); if (rest.length === 1) delete rest[0].fam; }
  S.students = S.students.filter(x => x.id !== id);
  S.pays = S.pays.filter(p => p.sid !== id); S.xpays = S.xpays.filter(x => x.sid !== id);
  S.sessions.forEach(x => { delete x.marks[id]; delete x.scores[id]; if (x.late) delete x.late[id]; if (x.qz && x.qz.s) delete x.qz.s[id]; });
  for (const k in S.sent) if (k.endsWith(':' + id)) delete S.sent[k];
  dropEmptySessions();
}
const groupColor = g => PALETTE[(g && g.color || 0) % PALETTE.length];
const isGroupDay = (g, date) => (g.days || []).includes(dow(date));
// حصص زيادة: يوم وساعة لمجموعة برّه أيامها العادية
const isExtraOn = (g, d) => S.extraSes.some(e => e.gid === g.id && e.date === d);
const timeOn = (g, d) => { const x = S.extraSes.find(e => e.gid === g.id && e.date === d); return x ? x.time : g.time; };
// الميعاد ده فيه مجموعة تانية؟ (الحصة بتاخد S.settings.dur دقيقة)
function clashes(date, time, gid) { const dur = +S.settings.dur || 90, m = tMin(time); return S.groups.filter(g => g.id !== gid && (isGroupDay(g, date) || isExtraOn(g, date))).filter(g => { const t = timeOn(g, date); return t && Math.abs(tMin(t) - m) < dur; }); }
function weekClash(g) { if (!g.time) return []; const dur = +S.settings.dur || 90; return S.groups.filter(o => o !== g && o.time && Math.abs(tMin(o.time) - tMin(g.time)) < dur).map(o => [o, (g.days || []).filter(d => (o.days || []).includes(d))]).filter(([, sd]) => sd.length); }
const todayGroups = () => { const t = today(); return S.groups.filter(g => isGroupDay(g, t) || isExtraOn(g, t) || sessionOn(g.id, t)).sort((a, b) => (timeOn(a, t) || '').localeCompare(timeOn(b, t) || '')); };
// الحصة الجاية للمجموعة (بعد النهارده) حسب أيامها
function nextGroupDate(g, from = today()) { for (let i = 1; i <= 14; i++) { const d = addDays(from, i); if (isGroupDay(g, d)) return d; } return addDays(from, 1); }
// ملاحظات «فكّرني»: اللي ميعادها جه ولسه ما اتعملتش
const notesDue = (date, gid) => S.notes.filter(n => !n.done && n.date <= date && (!gid || n.gid === gid)).sort((a, b) => a.date < b.date ? -1 : 1);
// رابط يضيف حدث في تقويم الموبايل (أندرويد: تطبيق التقويم نفسه، غيره: تقويم جوجل)
function calLink(title, details, date, time, mins, rrule) {
  const [h, m] = time.split(':').map(Number), d = pdate(date); d.setHours(h, m || 0, 0, 0);
  const e = new Date(d.getTime() + mins * 6e4), z = x => x.toISOString().replace(/[-:]|\.\d{3}/g, ''), E = encodeURIComponent;
  if (/Android/i.test(navigator.userAgent)) return 'intent:#Intent;action=android.intent.action.INSERT;type=vnd.android.cursor.item/event;S.title=' + E(title) + ';S.description=' + E(details) + ';l.beginTime=' + d.getTime() + ';l.endTime=' + e.getTime() + (rrule ? ';S.rrule=' + E(rrule) : '') + ';end';
  return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + E(title) + '&details=' + E(details) + '&dates=' + z(d) + '/' + z(e) + (rrule ? '&recur=' + E('RRULE:' + rrule) : '');
}
const BYDAY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
function plannedDates(g, mk) { const out = []; let d = mk + '-01'; while (d.startsWith(mk)) { if (isGroupDay(g, d)) out.push(d); d = addDays(d, 1); } return out; }
function monthDates(g, mk) { return [...new Set(plannedDates(g, mk).concat(sessionsOf(g.id, mk).map(x => x.date)))].sort(); }

/* ---------- المستوى والحضور والنقاط ---------- */
const examPts = (x, sid) => x.max > 0 && x.scores[sid] != null && x.scores[sid] !== '' ? Math.round(+x.scores[sid] / x.max * 10) : 0;
function stats(sid, mk) {
  let n = 0, pres = 0, abs = 0, exc = 0, late = 0, lv = 0, lvN = 0, hw = 0, hwN = 0, pts = 0; const seq = [], list = [];
  S.sessions.filter(x => x.marks[sid] && (!mk || x.date.startsWith(mk))).sort(byDate).forEach(x => {
    const k = CODE(x.marks[sid]); if (!k) return; list.push({ x, k });
    if (k.att === 'e') { exc++; return; } // الغياب بعذر ما بيتحسبش عليه
    n++; if (k.att === 'a') abs++; else pres++;
    if (x.late && x.late[sid]) late++;
    if (k.lvl) { lv += k.lvl; lvN++; seq.push(k.lvl); }
    if (k.hw != null) { hw += k.hw / 2; hwN++; }
    pts += k.att === 'x' ? examPts(x, sid) : (+k.pts || 0);
  });
  return { n, pres, abs, exc, late, att: n ? pres / n : null, lvl: lvN ? lv / lvN : null, hw: hwN ? hw / hwN : null, pts, seq, list };
}
// اتحسّن: مستوى الشهر ده مقارنة باللي قبله، ولو مفيش شهر قبله: آخر الشهر مقارنة بأوله
function improve(sid, mk) {
  const a = stats(sid, mk), b = stats(sid, addMonth(mk, -1));
  if (a.lvl != null && b.lvl != null && a.seq.length >= 2) return a.lvl - b.lvl;
  if (a.seq.length >= 4) { const h = Math.floor(a.seq.length / 2), sum = l => l.reduce((x, y) => x + y, 0) / h; return sum(a.seq.slice(-h)) - sum(a.seq.slice(0, h)); }
  return null;
}
const regular = (sid, mk) => { const t = stats(sid, mk); return t.n >= 3 && !t.abs; }; // حضر كل الحصص
function ranking(gid, mk) {
  const sts = gid ? groupStudents(gid) : S.students.slice();
  return sts.map(s => ({ s, st: stats(s.id, mk) })).filter(r => r.st.n).sort((a, b) => b.st.pts - a.st.pts || (b.st.lvl || 0) - (a.st.lvl || 0));
}

/* ---------- الفلوس ---------- */
// الشهر اللي المستر بيلمّه دلوقتي (بيتغيّر بإيده من الإعدادات أو من شاشة الفلوس) — مش بالتاريخ
const feeCur = () => (S && S.settings.payMonth) || monthKey(today());
const has = v => v !== null && v !== undefined && v !== '';
function feeOf(st) { const g = grp(st.gid); if (has(st.fee)) return +st.fee; if (g && has(g.fee)) return +g.fee; return +S.settings.fees[(g && g.stage) || 'p'] || 0; }
const paidIn = (sid, mk) => S.pays.filter(p => p.sid === sid && p.month === mk).reduce((a, p) => a + (+p.amount || 0), 0);
function dueMonths(st) {
  const out = [], cur = feeCur(); let k = S.settings.startMonth; const j = st.joined ? monthKey(st.joined) : k; if (j > k) k = j;
  for (let i = 0; k <= cur && i < 36; i++) { out.push(k); k = addMonth(k, 1); }
  return out;
}
const exIn = (sid, mk) => S.pays.some(p => p.sid === sid && p.month === mk && p.ex); // معفي من الشهر ده بس
// المتأخر: شهور فاتت وما اتدفعتش (الشهر اللي احنا فيه بيتدفع في آخره، فمش متأخر)
function owed(st) { const fee = feeOf(st), cm = feeCur(); if (!fee) return []; return dueMonths(st).filter(k => k < cm && !exIn(st.id, k)).map(k => ({ k, due: fee - paidIn(st.id, k) })).filter(x => x.due > 0); }
const owedTotal = st => owed(st).reduce((a, x) => a + x.due, 0);
const monthIncome = mk => S.pays.filter(p => p.month === mk).reduce((a, p) => a + (+p.amount || 0), 0);
const monthExpected = mk => S.students.filter(s => dueMonths(s).includes(mk) && !exIn(s.id, mk)).reduce((a, s) => a + feeOf(s), 0);
function payFull(sid, mk) { S.pays = S.pays.filter(p => !(p.sid === sid && p.month === mk && p.ex)); const st = stu(sid), rest = feeOf(st) - paidIn(sid, mk); if (rest > 0) S.pays.push({ id: uid(), sid, month: mk, amount: rest, date: today() }); save(); }
function unpay(sid, mk) { S.pays = S.pays.filter(p => !(p.sid === sid && p.month === mk)); save(); }
// فلوس بتتلم بالتاريخ (اشتراكات + تحصيلات زي الامتحان)
const dayIncome = d => S.pays.filter(p => p.date === d).reduce((a, p) => a + (+p.amount || 0), 0) + S.xpays.filter(x => x.date === d).reduce((a, x) => a + (+x.amount || 0), 0);
const xIncome = mk => S.xpays.filter(x => x.date.startsWith(mk)).reduce((a, x) => a + (+x.amount || 0), 0);
// تحصيلات إضافية (امتحان، ملزمة…): منفصلة عن الاشتراك
const xPaid = (eid, sid) => S.xpays.find(x => x.eid === eid && x.sid === sid);
const activeExtras = s => S.extras.filter(e => !e.closed && (!e.gid || e.gid === s.gid));
function exMonth(sid, mk) { unpay(sid, mk); S.pays.push({ id: uid(), sid, month: mk, amount: 0, ex: 1, date: today() }); save(); }
// شهور كارت الفلوس: من أول الحساب لحد آخر السنة الدراسية (يونيو)
function cardMonths() {
  const s = S.settings.startMonth, [y, m] = s.split('-').map(Number), end0 = (m >= 7 ? y + 1 : y) + '-06', cur = feeCur(), end = cur > end0 ? cur : end0, out = [];
  for (let k = s, i = 0; k <= end && i < 24; i++, k = addMonth(k, 1)) out.push(k);
  return out;
}
// حالة الشهر للطالب: paid دفع · part جزء · late متأخر · now الشهر ده · soon لسه ما جاش · ex معفي الشهر ده · free معفي خالص · pre قبل ما يبدأ
function monthState(st, mk) {
  const fee = feeOf(st), j = st.joined ? monthKey(st.joined) : S.settings.startMonth, cur = feeCur();
  if (mk < S.settings.startMonth || mk < j) return { s: 'pre', fee, paid: 0 };
  if (!fee) return { s: 'free', fee, paid: 0 };
  if (exIn(st.id, mk)) return { s: 'ex', fee, paid: 0 };
  const paid = paidIn(st.id, mk);
  return { s: paid >= fee ? 'paid' : paid > 0 ? 'part' : mk < cur ? 'late' : mk === cur ? 'now' : 'soon', fee, paid };
}

/* ---------- رسايل أولياء الأمور ---------- */
// الطالب له حاجة في الحصة دي: رمز أو درجة
const attended = (x, sid) => !!(x.marks[sid] || qzOf(x, sid));
function sesLine(x, sid) {
  const k = CODE(x.marks[sid]), P = [];
  if (x.marks[sid]) { let m = k ? k.msg : 'غير محدد'; if (k && k.att === 'x' && x.max && has(x.scores[sid])) m += ' — الدرجة: ' + x.scores[sid] + ' من ' + x.max; P.push(m); }
  const q = qzOf(x, sid);
  if (q) { const g = ((((x.qz.txt || {})[sid]) || '').match(/التقدير: (.+)/) || [])[1]; P.push('🎯 ' + q.t + ': ' + q.v + ' من ' + q.max + (q.max ? ' (' + Math.round(q.v / q.max * 100) + '٪)' : '') + (g ? ' — التقدير: ' + g : '')); }
  return '• ' + fmtSheet(x.date) + (x.lesson ? ' — ' + x.lesson : '') + ': ' + P.join(' — ') + (x.late && x.late[sid] ? ' (حضر متأخر ⏰)' : '');
}
// رسالة بالحصص اللي المستر علّم عليها بس
function sessionsText(sid, dates) {
  const st = stu(sid), ss = S.sessions.filter(x => dates.includes(x.date) && attended(x, sid)).sort(byDate);
  return ['السلام عليكم ورحمة الله وبركاته', 'متابعة الطالب/ة: ' + st.name + ' — ' + S.settings.subject, LINE, ...ss.map(x => sesLine(x, sid)), ...(ss.length ? (() => { const t = stats(sid, ss[0].date.slice(0, 7)), a = ss.filter(x => x.marks[sid] && CODE(x.marks[sid]) && CODE(x.marks[sid]).att === 'a').length, tot = ss.length; return [LINE, 'الخلاصة: حضر ' + (tot - a) + ' من ' + tot + (t.lvl != null ? ' · المستوى العام: ' + lvlName(t.lvl) : '')]; })() : []), LINE, S.settings.sign].join('\n');
}
function reportText(sid, mk) {
  const st = stu(sid), L = ['السلام عليكم ورحمة الله وبركاته', 'تقرير متابعة الطالب/ة: ' + st.name, LINE, 'تفاصيل الحصص:'];
  const ss = S.sessions.filter(x => attended(x, sid) && x.date.startsWith(mk)).sort(byDate);
  if (!ss.length) L.push('• لم تُسجّل حصص لهذا الشهر بعد');
  ss.forEach(x => L.push(sesLine(x, sid)));
  const t = stats(sid, mk);
  if (t.n) { // الخلاصة + المستوى اتحسّن ولا لأ
    const b = stats(sid, addMonth(mk, -1)), d = t.lvl != null && b.lvl != null ? t.lvl - b.lvl : null;
    L.push(LINE, 'الخلاصة: حضر ' + t.pres + ' من ' + t.n + ' حصص' + (t.lvl != null ? ' · المستوى: ' + lvlName(t.lvl) : '') + (d == null ? '' : d >= .25 ? ' 📈 أحسن من الشهر اللي فات' : d <= -.25 ? ' 📉 أقل من الشهر اللي فات' : ' · زي الشهر اللي فات'));
  }
  const note = st.mnote && st.mnote[mk]; if (note) L.push('📝 ملاحظة المستر: ' + note);
  L.push(LINE, S.settings.sign);
  return L.join('\n');
}
// رسالة الغياب: نص المستر بالحرف، و{{اسم الطالب}} بيتبدل باسم كل طالب
const ABS_MSG = `🌹 ولي أمر الطالب / {{اسم الطالب}} المحترم ❤️

حرصًا منا على مصلحة ابننا الطالب، وعدم فوات أي جزء من المنهج عليه 📚، نود إبلاغ حضراتكم بأنه نظرًا لعدم تمكنه من حضور حصة اليوم بسبب تغيير الموعد، فقد تقرر إعادة الحصة غدًا بإذن الله 🥰

🕗 موعد الحصة: غدًا الساعة 8:00 صباحًا

نرجو من حضراتكم التكرم بالتأكيد على الطالب بالالتزام بالحضور، حتى يتمكن من متابعة الدرس والاستفادة منه بشكل كامل 💪📖

❤️ نسعد دائمًا بتعاونكم وحرصكم على مستقبل أبنائنا.

🌟 مع أطيب تمنياتنا لابننا بدوام التفوق والنجاح 🌟

مستر شريف حشيش 👨‍🏫
📚 الدراسات أسهل ❤️`;
const NAME_TAG = /\{\{\s*(?:اسم الطالب|اسم الطالبة|الاسم)\s*\}\}/g;
// في الرسالة النصية الواحدة للكل: مفيش أسامي، فـ«/ {{اسم الطالب}}» بتتشال
const noNameTag = t => String(t || '').replace(/\s*\/?\s*\{\{\s*(?:اسم الطالب|اسم الطالبة|الاسم)\s*\}\}/g, '');
function examRank(x, sid) { const a = Object.values(x.scores).filter(has).map(Number).sort((p, q) => q - p); return has(x.scores[sid]) && a.length ? { r: a.indexOf(+x.scores[sid]) + 1, n: a.length } : null; }
const praiseLine = pc => pc >= .9 ? 'ممتاز ما شاء الله 🌟' : pc >= .75 ? 'جيد جداً 👏' : pc >= .5 ? 'جيد، ومحتاج مذاكرة أكتر شوية 📖' : 'محتاج متابعة ومذاكرة أكتر في البيت ⚠️';
function examText(sid, x) {
  const st = stu(sid), sc = +x.scores[sid], pc = x.max ? sc / x.max : 0, rk = examRank(x, sid);
  return ['السلام عليكم ورحمة الله وبركاته', 'نتيجة امتحان ' + S.settings.subject + ' يوم ' + fmtSheet(x.date) + (x.lesson ? ' (' + x.lesson + ')' : ''), 'الطالب/ة: ' + st.name,
    '📝 الدرجة: ' + sc + ' من ' + x.max + (rk && rk.r <= 10 ? ' — الترتيب: ' + rk.r + ' من ' + rk.n + ' في المجموعة 🏅' : ''), praiseLine(pc), LINE, S.settings.sign].join('\n');
}
// درجة أسئلة الشاشة (اللي اترفعت من الشيت)
function quizText(sid, x) {
  if ((x.qz.txt || {})[sid]) return x.qz.txt[sid];
  const st = stu(sid), q = qzOf(x, sid), a = Object.values(x.qz.s).filter(has).map(Number).sort((p, r) => r - p), r = a.indexOf(q.v) + 1;
  return ['السلام عليكم ورحمة الله وبركاته', '🎯 ' + q.t + ' — ' + S.settings.subject + ' يوم ' + fmtSheet(x.date) + (x.lesson ? ' (' + x.lesson + ')' : ''), 'الطالب/ة: ' + st.name,
    '📝 الدرجة: ' + q.v + ' من ' + q.max + (r && r <= 10 && a.length > 1 ? ' — الترتيب: ' + r + ' من ' + a.length + ' في المجموعة 🏅' : ''), praiseLine(q.max ? q.v / q.max : 0), LINE, S.settings.sign].join('\n');
}
// السجل من أول ما بدأ: الخلاصة + كل شهر + أيام الغياب + الدرجات
function recordText(sid) {
  const st = stu(sid), t = stats(sid), L = ['السلام عليكم ورحمة الله وبركاته', 'سجل متابعة الطالب/ة: ' + st.name + ' من أول ما بدأ', LINE];
  if (!t.list.length) L.push('• لم تُسجّل حصص بعد');
  else {
    L.push('الخلاصة: حضر ' + t.pres + ' من ' + t.n + (t.n >= 3 && t.n <= 10 ? ' حصص' : ' حصة') +(t.abs ? ' · غاب ' + t.abs : '') + (t.exc ? ' · غاب بعذر ' + t.exc : '') + (t.late ? ' · اتأخر ' + t.late : '') + (t.lvl != null ? ' · المستوى: ' + lvlName(t.lvl) : ''));
    L.push(LINE, '📅 كل شهر:');
    [...new Set(t.list.map(r => monthKey(r.x.date)))].forEach(k => { const m = stats(sid, k); L.push('• ' + monthName(k) + ': حضر ' + m.pres + ' من ' + m.n + (m.abs ? ' · غاب ' + m.abs : '') + (m.lvl != null ? ' · المستوى ' + lvlName(m.lvl) : '') + (m.hw != null ? ' · الواجب ' + Math.round(m.hw * 100) + '%' : '')); });
    const ab = t.list.filter(r => r.k.att === 'a');
    if (ab.length) L.push(LINE, '❌ أيام الغياب: ' + ab.map(r => fmtSheet(r.x.date)).join('، '));
    const sc = [];
    t.list.forEach(({ x, k }) => { if (k.att === 'x' && x.max && has(x.scores[sid])) sc.push('• ' + fmtSheet(x.date) + ' امتحان' + (x.lesson ? ' (' + x.lesson + ')' : '') + ': ' + x.scores[sid] + ' من ' + x.max);
      const q = qzOf(x, sid); if (q) sc.push('• ' + fmtSheet(x.date) + ' ' + q.t + ': ' + q.v + ' من ' + q.max); });
    if (sc.length) L.push(LINE, '📝 الدرجات:', ...sc);
  }
  L.push(LINE, S.settings.sign);
  return L.join('\n');
}
// الطلاب اللي غابوا آخر n حصص ورا بعض (الغياب بعذر مش محسوب)
function lastAbsent(n = 2) {
  const by = {};
  S.sessions.slice().sort(byDate).forEach(x => { for (const sid in x.marks) { const k = CODE(x.marks[sid]); if (k && k.att !== 'e') (by[sid] = by[sid] || []).push({ d: x.date, a: k.att === 'a' }); } });
  return S.students.filter(s => { const l = by[s.id]; return l && l.length >= n && l.slice(-n).every(r => r.a); }).map(s => ({ s, dates: by[s.id].slice(-n).map(r => r.d) }));
}

/* ---------- استيراد الشيت بتاع المستر ---------- */
function parseHdrDate(v) {
  if (typeof v === 'number' && v > 40000 && v < 60000) { const d = new Date(Date.UTC(1899, 11, 30) + v * 864e5); return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); }
  if (typeof v !== 'string') return null;
  const s = v.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  let m = s.match(/(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})/);
  if (m && +m[2] >= 1 && +m[2] <= 12 && +m[1] >= 1 && +m[1] <= 31) return m[3] + '-' + pad(+m[2]) + '-' + pad(+m[1]);
  m = s.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  return m ? m[1] + '-' + pad(+m[2]) + '-' + pad(+m[3]) : null;
}
function parseGuide(rows) {
  let hr = rows.findIndex(r => r && typeof r[0] === 'string' && /^الرمز/.test(r[0].trim()));
  if (hr < 0) return null;
  const hdr = rows[hr], msgC = hdr.findIndex(v => typeof v === 'string' && /التقرير|الرسالة/.test(v)), ptsC = hdr.findIndex(v => typeof v === 'string' && /النقاط|التكريم/.test(v));
  const out = [];
  for (let r = hr + 1; r < rows.length; r++) {
    const row = rows[r]; if (!row || typeof row[0] !== 'string' || !row[0].trim() || row[0].length > 4) { if (out.length) break; continue; }
    const p = ptsC >= 0 ? String(row[ptsC] || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).match(/-?\d+/) : null;
    out.push({ c: row[0].trim(), name: typeof row[1] === 'string' ? row[1].trim() : '', msg: msgC >= 0 && typeof row[msgC] === 'string' ? row[msgC].trim() : '', pts: p ? +p[0] : null });
  }
  return out.length ? out : null;
}
function parseSheetFile(sheets) {
  const groups = []; let codes = null;
  for (const sh of sheets) {
    const rows = sh.rows; let hr = -1, nameC = -1, phoneC = -1;
    for (let r = 0; r < Math.min(rows.length, 10); r++) {
      const row = rows[r] || [], i = row.findIndex(v => typeof v === 'string' && /اسم\s*الطالب/.test(v));
      if (i >= 0) { hr = r; nameC = i; phoneC = row.findIndex(v => typeof v === 'string' && /رقم|تليفون|موبايل|هاتف|ولي/.test(v)); break; }
    }
    if (hr < 0) { const g = parseGuide(rows); if (g) codes = g; continue; }
    const dateCols = [];
    (rows[hr] || []).forEach((v, i) => { const d = parseHdrDate(v); if (d) dateCols.push({ i, d }); });
    const readNames = col => { const out = [];
      for (let r = hr + 1; r < rows.length; r++) {
        const row = rows[r]; if (!row) continue;
        let name = row[col]; if (typeof name !== 'string' || !name.trim()) continue;
        name = name.replace(/^[.\-\s]+/, '').replace(/\s+/g, ' ').trim(); if (!/[a-zء-ي]/i.test(name)) continue;
        const marks = {};
        dateCols.forEach(({ i, d }) => { const c = row[i]; if (typeof c === 'string' && c.trim() && c.trim().length <= 4) marks[d] = c.trim(); });
        out.push({ name, phone: phoneC >= 0 ? normPhone(row[phoneC]) : '', marks });
      }
      return out; };
    let students = readNames(nameC);
    // لو الأسامي مش تحت عنوان «اسم الطالب» بالظبط (خلية مدموجة مثلاً) يدوّر عليها في الأعمدة اللي قبل التواريخ
    const lastC = dateCols.length ? Math.min(...dateCols.map(x => x.i)) : 8;
    for (let c = 0; !students.length && c < lastC; c++) if (c !== nameC && c !== phoneC) students = readNames(c);
    if (!students.length && !dateCols.length) continue;
    const days = [...new Set(dateCols.map(x => dow(x.d)))].sort();
    groups.push({ name: sh.name.trim(), stage: guessStage(sh.name + ' ' + ((rows[0] || [])[0] || '')), days, students, first: dateCols.length ? dateCols.map(x => x.d).sort()[0] : '' });
  }
  return { groups, codes };
}
function mergeCodes(list) {
  list.forEach(n => {
    const k = S.codes.find(x => x.c === n.c);
    if (k) { if (n.msg) k.msg = n.msg; if (n.pts != null && k.att !== 'x') k.pts = n.pts; }
    else S.codes.push({ c: n.c, name: n.name || n.c, lvl: null, hw: null, att: 'p', msg: n.msg || n.name || n.c, pts: n.pts || 0, color: '#CBD5E1', bg: '#F1F5F9' });
  });
  refreshCodes();
}
function applyImport(data, replace) {
  if (replace) { S.groups = []; S.students = []; S.sessions = []; S.pays = []; S.sent = {}; }
  let ng = 0, ns = 0, nm = 0;
  data.groups.forEach(g => {
    let G1 = S.groups.find(x => norm(x.name) === norm(g.name));
    if (!G1) { G1 = { id: uid(), name: g.name, stage: g.stage, days: g.days, time: '', color: S.groups.length % PALETTE.length, fee: null }; S.groups.push(G1); ng++; }
    else if (!(G1.days || []).length) G1.days = g.days;
    const joined = g.first ? g.first.slice(0, 7) + '-01' : today();
    g.students.forEach(s => {
      let st = S.students.find(x => x.gid === G1.id && norm(x.name) === norm(s.name));
      if (!st) { st = { id: uid(), gid: G1.id, name: s.name, phone: s.phone, fee: null, note: '', joined }; S.students.push(st); ns++; }
      else if (!st.phone && s.phone) st.phone = s.phone;
      for (const [d, c] of Object.entries(s.marks)) { ensureSession(G1.id, d).marks[st.id] = c; nm++; }
    });
  });
  if (data.codes) mergeCodes(data.codes);
  if (replace) S.settings.startMonth = monthKey(today()); // حساب الفلوس بيبدأ من الشهر اللي بدأ فيه البرنامج
  save(true);
  return { ng, ns, nm };
}

/* ---------- تصدير إكسل بنفس شكل الشيت ---------- */
function exportBook(mk) {
  const H = v => ({ v, s: 'h' }), sheets = [];
  // ورقة لكل مجموعة + ورقة الفلوس بس (من غير الأوراق المكررة)
  S.groups.forEach(g => {
    const sts = groupStudents(g.id), dates = monthDates(g, mk);
    const head = [H('م'), H('اسم الطالب'), H('رقم ولي الأمر'), ...dates.map(d => ({ v: fmtSheet(d), s: 'd' })), H('حضور'), H('غياب'), H('المستوى'), H('النقاط'), H('الاشتراك')];
    const rows = [head], heights = [34];
    sts.forEach((st, i) => {
      const t = stats(st.id, mk), fee = feeOf(st), paid = paidIn(st.id, mk);
      rows.push([{ v: i + 1, s: 'n' }, { v: st.name, s: 'n' }, { v: showPhone(st.phone), s: 'n' },
        ...dates.map(d => { const x = sessionOn(g.id, d), c = x && x.marks[st.id]; return c ? { v: c + (CODE(c) && CODE(c).att === 'x' && has(x.scores[st.id]) ? ' ' + x.scores[st.id] : ''), s: CODE(c) ? CODE(c).color : 'n' } : { v: '', s: 'n' }; }),
        { v: t.pres, s: 'n' }, { v: t.abs, s: t.abs ? 'FFC7CE' : 'n' }, { v: lvlName(t.lvl), s: 'n' }, { v: t.pts, s: 'n' },
        { v: !fee ? 'معفي' : exIn(st.id, mk) ? 'معفي الشهر ده' : paid >= fee ? 'دفع ✅' : paid ? 'باقي ' + (fee - paid) : 'لسه ' + fee, s: !fee || exIn(st.id, mk) || paid >= fee ? 'E2EFDA' : 'FFC7CE' }]);
      heights.push(20);
    });
    sheets.push({ name: g.name, rows, heights, freeze: [3, 1], cols: [5, 26, 15, ...dates.map(() => 17), 7, 7, 10, 8, 12] });
  });
  const mrows = [[H('المجموعة'), H('الطالب'), H('رقم ولي الأمر'), H('الاشتراك'), H('المدفوع'), H('الباقي')]]; let tf = 0, tp = 0;
  S.groups.forEach(g => groupStudents(g.id).forEach(st => {
    const fee = dueMonths(st).includes(mk) && !exIn(st.id, mk) ? feeOf(st) : 0, paid = paidIn(st.id, mk); tf += fee; tp += paid;
    mrows.push([{ v: g.name, s: 'n' }, { v: st.name, s: 'n' }, { v: showPhone(st.phone), s: 'n' }, { v: fee, s: 'n' }, { v: paid, s: 'n' }, { v: Math.max(0, fee - paid), s: fee - paid > 0 ? 'FFC7CE' : 'E2EFDA' }]);
  }));
  mrows.push([H('الإجمالي'), H(''), H(''), H(tf), H(tp), H(Math.max(0, tf - tp))]);
  sheets.push({ name: '💰 فلوس ' + MONTHS[+mk.slice(5) - 1], rows: mrows, freeze: [0, 1], cols: [20, 26, 15, 11, 11, 11] });
  return XLSX.build(sheets);
}

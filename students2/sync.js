/* © 2026 مستر شريف حشيش — جميع الحقوق محفوظة. ممنوع النسخ أو التعديل أو إعادة الاستخدام أو النشر بدون إذن كتابي من مستر شريف حشيش. */
/* ---------- مزامنة طلابي بين تليفونين (وكمان بتوصّل الدرجات والفلوس لولي الأمر) ----------
   كل تليفون بيفتكر آخر نسخة اتفق عليها مع النت (base). وقت المزامنة:
   اللي اتغيّر عندي بس ← بيتاخد مني، اللي اتغيّر عند التاني بس ← بيتاخد منه، وكل سجل لوحده.
   الحصة (درجات الطلاب) بتتدمج طالب طالب، فلو كل تليفون سجّل طلاب مختلفين في نفس الحصة الاتنين بيفضلوا. */
const SYNC_URL = 'https://script.google.com/macros/s/AKfycbyPa7ruyFQzxySODbd3O2CE7EGuzHk--TmAZmOgCKT1YWx-nrVHRXeO4QyA_zkbb2U/exec';
const SYNC_BASE = 'tlaby2-sync-base', SYNC_VER = 'tlaby2-sync-ver';
// حاجات كل تليفون ليه لوحده وما تتنقلش
const DEVICE_KEYS = ['driveKey', 'driveAt', 'driveN', 'driveSig', 'drivePending', 'lastBackup', 'theme', 'sound', 'tk', 'syncAt', 'syncErr'];

const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
const keyOf = v => isObj(v) ? (v.id != null ? 'i' + v.id : v.c != null ? 'c' + v.c : null) : null;
const same = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b);

function merge3(b, l, r, pr) {
  if (same(l, r)) return l;
  if (same(l, b)) return r;
  if (same(r, b)) return l;
  if (isObj(l) && isObj(r)) {
    const o = {}, bb = isObj(b) ? b : {};
    for (const k of new Set([...Object.keys(l), ...Object.keys(r)])) {
      const v = merge3(bb[k], l[k], r[k], pr);
      if (v !== undefined) o[k] = v;
    }
    return o;
  }
  if (Array.isArray(l) && Array.isArray(r) && [...l, ...r].every(keyOf)) {
    const map = a => { const m = new Map(); (Array.isArray(a) ? a : []).forEach(x => { const k = keyOf(x); if (k) m.set(k, x); }); return m; };
    const B = map(b), L = map(l), R = map(r), out = [];
    for (const k of new Set([...L.keys(), ...R.keys()])) {
      const v = merge3(B.get(k), L.get(k), R.get(k), pr);
      if (v !== undefined) out.push(v);
    }
    return out;
  }
  return l === undefined ? (same(r, b) ? undefined : r) : r === undefined ? (same(l, b) ? undefined : l) : pr ? r : l; // تعارض حقيقي على نفس الخانة: اللي على التليفون ده (وأول مرة: اللي على النت)
}

// لو التليفونين فتحوا حصة لنفس المجموعة في نفس اليوم، بيبقوا حصة واحدة
function joinSessions(d) {
  const by = {};
  d.sessions = d.sessions.filter(x => {
    const k = x.gid + '|' + x.date, o = by[k];
    if (!o) { by[k] = x; return true; }
    const [keep, gone] = o.id <= x.id ? [o, x] : [x, o];
    for (const f of ['marks', 'scores', 'late']) keep[f] = Object.assign({}, gone[f] || {}, keep[f] || {});
    for (const f of ['lesson', 'hw']) if (!keep[f] && gone[f]) keep[f] = gone[f];
    keep.max = keep.max || gone.max || 0;
    if (gone.qz) {
      if (!keep.qz) keep.qz = gone.qz;
      else for (const f of ['s', 'm', 'tt']) keep.qz[f] = Object.assign({}, gone.qz[f] || {}, keep.qz[f] || {});
    }
    by[k] = keep;
    if (keep === x) { d.sessions[d.sessions.indexOf(o)] = x; return false; }
    return false;
  });
  return d;
}

function shareable(d) {
  const c = JSON.parse(JSON.stringify(d));
  DEVICE_KEYS.forEach(k => delete c.settings[k]);
  delete c.savedAt;
  return c;
}
function mergeAll(base, local, remote) {
  const L = shareable(local), R = shareable(remote);
  // أول مرة التليفون ده يتزامن (أو بعد ما رجّع نسخة): السجلات بتتجمع من الاتنين، ولو نفس السجل مختلف بيكسب اللي على النت
  const m = joinSessions(merge3(base || {}, L, R, !base));
  DEVICE_KEYS.forEach(k => { if (local.settings[k] !== undefined) m.settings[k] = local.settings[k]; });
  return m;
}

const Sync = {
  busy: false, timer: 0, base: undefined,
  key() { return S && S.settings.tk; },
  async getBase() { if (this.base === undefined) { try { this.base = (await IDB.get(SYNC_BASE)) || null; } catch (e) { this.base = null; } } return this.base; },
  async setBase(d, ver) { this.base = d; try { await IDB.set(SYNC_BASE, d); } catch (e) {} localStorage.setItem(SYNC_VER, String(ver)); },
  async post(body) {
    const r = await fetch(SYNC_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ term: 2 }, body)) }); // الترم التاني: تخزين منفصل على نفس السيرفر
    return r.json();
  },
  later(ms) { clearTimeout(this.timer); if (this.key()) this.timer = setTimeout(() => this.run(), ms == null ? 20000 : ms); },
  async run(loud) {
    if (!this.key() || this.busy) return;
    if (navigator.onLine === false) { if (loud) toast('📴 مفيش نت، هتتزامن لوحدها لما النت يرجع'); return; }
    this.busy = true; this.paint('⏳ بيتزامن…');
    try {
      const k = this.key(), base = await this.getBase(), start = shareable(S);
      let ver = +(localStorage.getItem(SYNC_VER) || 0), next = start, agreed = null;
      for (let i = 0; i < 4 && !agreed; i++) {
        const j = await this.post({ a: 'tput', k, base: ver, data: next });
        if (j.ok) { ver = j.ver; agreed = next; break; }
        if (j.e === 'key') throw new Error('key');
        if (j.e !== 'stale') throw new Error(j.e || 'net');
        ver = j.ver;
        if (!j.data) { next = start; continue; }
        next = mergeAll(base, start, j.data);
        if (same(next, shareable(j.data))) agreed = next; // اللي على النت فيه كل حاجة، مفيش داعي نرفع
      }
      if (!agreed) throw new Error('busy');
      // اللي اتكتب على التليفون وإحنا مستنيين النت ما يضيعش
      const fin = mergeAll(start, S, agreed), changed = !same(shareable(S), shareable(fin));
      const more = !same(shareable(S), start);
      if (changed) { S = migrate(fin); refreshCodes(); }
      await this.setBase(agreed, ver);
      S.settings.syncAt = Date.now(); delete S.settings.syncErr; flush();
      if (changed && !MODAL) { try { refresh(); } catch (e) {} }
      if (more) this.later(3000);
      if (loud) toast(changed ? '✅ اتزامن، وجالك جديد من التليفون التاني' : '✅ اتزامن، كله متطابق');
    } catch (e) {
      S.settings.syncErr = e.message === 'key' ? 'key' : 'net'; flush();
      if (loud) toast(e.message === 'key' ? '❌ لينك صفحة المدرس غلط' : '⚠️ ما اتزامنش دلوقتي، هيحاول تاني لوحده');
      this.later(60000);
    }
    this.busy = false; this.paint();
  },
  paint(t) { const e = document.getElementById('syncLine'); if (e) e.textContent = t || this.text(); },
  text() {
    if (!this.key()) return '🔗 المزامنة مقفولة';
    if (S.settings.syncErr === 'key') return '❌ لينك صفحة المدرس غلط';
    const a = S.settings.syncAt;
    return a ? '🔄 آخر مزامنة: ' + new Date(a).toLocaleString('ar-EG', { weekday: 'long', hour: 'numeric', minute: '2-digit' }) : '🔄 لسه ما اتزامنش';
  }
};

// أي حفظ بيعمل مزامنة بعد ٢٠ ثانية (لو المستر بيسجّل كتير ورا بعض بتتجمع في مرة واحدة)
(function () {
  const old = save;
  save = function (now) { const r = old(now); Sync.later(); return r; };
})();
addEventListener('online', () => Sync.later(1000));
addEventListener('visibilitychange', () => { if (!document.hidden) Sync.later(1500); else if (Sync.timer && S && S.settings.tk) { clearTimeout(Sync.timer); Sync.run(); } });
// 2026-12-13: المزامنة بتشتغل لوحدها من غير ما المستر يلصق حاجة:
// لو صفحة المدرس اتفتحت قبل كده على نفس الموبايل (مفتاحها متشال في school-tk)، أو طلابي اتفتح بلينك فيه #k=
(function () {
  try {
    const h = (location.hash.match(/[#&]k=([\w-]+)/) || [])[1];
    if (h) { localStorage.setItem('school2-tk', h); localStorage.removeItem('tlaby2-sync-off'); history.replaceState(null, '', location.pathname + location.search); }
    const tk = h || localStorage.getItem('school2-tk');
    const adopt = () => {
      if (!S) return setTimeout(adopt, 300);
      if (!S.settings.tk && tk && (h || !localStorage.getItem('tlaby2-sync-off'))) { S.settings.tk = tk; Sync.setBase(null, -1); flush(); Sync.later(1500); }
      if (S.settings.tk) localStorage.setItem('school2-tk', S.settings.tk); // شاشة الحصة على نفس الجهاز تلاقي الأسامي لوحدها
    };
    adopt();
  } catch (e) {}
})();
setTimeout(() => Sync.later(2500), 0);

ACT.syncNow = () => Sync.run(true);
ACT.syncSetup = () => {
  openSheet(`<h3>🔄 مزامنة التليفونين</h3>
    <p class="muted" style="margin-top:0">الصق هنا لينك صفحة المدرس (اللي بتفتح بيها امتحانات الطلاب). نفس اللينك على التليفونين، وكل اللي يتسجّل على واحد يبان على التاني، وكمان درجات الحصص والغياب والفلوس توصل لولي الأمر في تطبيق الطالب.</p>
    <input id="tkIn" placeholder="https://…/school/teacher/#k=…" style="width:100%;direction:ltr" value="">
    <button class="btn w" data-act="syncSave">💾 احفظ وزامن</button>
    ${S.settings.tk ? '<button class="btn w ghost" data-act="syncOff">⛔ اقفل المزامنة على التليفون ده</button>' : ''}`);
};
ACT.syncSave = () => {
  const v = ($('#tkIn').value || '').trim(), m = v.match(/[#&?]k=([\w-]+)/) || v.match(/^(tk-[\w-]+)$/);
  if (!m) return toast('الصق اللينك كله زي ما هو');
  S.settings.tk = m[1]; try { localStorage.setItem('school2-tk', m[1]); localStorage.removeItem('tlaby2-sync-off'); } catch (e) {} Sync.setBase(null, -1); save(true); closeSheet(false, () => { refresh(); Sync.run(true); });
};
ACT.syncOff = () => { try { localStorage.setItem('tlaby2-sync-off', '1'); } catch (e) {} delete S.settings.tk; Sync.setBase(null, -1); save(true); closeSheet(false, refresh); toast('اتقفلت على التليفون ده بس'); };

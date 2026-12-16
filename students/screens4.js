/* © 2026 مستر شريف حشيش — جميع الحقوق محفوظة. ممنوع النسخ أو التعديل أو إعادة الاستخدام أو النشر بدون إذن كتابي من مستر شريف حشيش. */
/* طلابي — إكسل والاستيراد والنسخة الاحتياطية والإعدادات */
'use strict';
function pickFile(accept, cb) { const i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.onchange = () => { if (i.files[0]) cb(i.files[0]); }; i.click(); }
function download(blob, name) { const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000); }
async function shareFile(blob, name, title) {
  const f = new File([blob], name, { type: blob.type });
  if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title }); return true; } catch (e) { if (e && e.name === 'AbortError') return false; } }
  download(blob, name); return true;
}

/* ---------- الإكسل والحفظ: كل حاجة في شاشة واحدة ---------- */
SCREENS.files = p => {
  const mk = p.mk || monthKey(today()), lb = S.settings.lastBackup, days = lb ? Math.floor((Date.now() - lb) / 864e5) : null;
  const head = (icn, a, b, t, s) => `<div class="fh"><span class="fi" style="background:linear-gradient(135deg,${a},${b})">${icS(icn, 26)}</span><div><b>${t}</b><small>${s}</small></div></div>`;
  return bar('الإكسل والحفظ', 'طلّع ودخّل واحفظ بياناتك') +
    `<div class="card up">${head('grid', '#4ade80', '#15803d', 'شيت إكسل بنفس شكل شيتك', 'ورقة لكل مجموعة بالرموز والألوان والحضور والمستوى والاشتراك، وورقة واحدة للفلوس')}
      ${mnav(mk)}<div class="btns"><button class="btn" data-act="xlsDown">${ic('down')} نزّله</button><button class="btn wa" data-act="xlsShare">${ic('share')} ابعته</button></div></div>
    <div class="card up" style="animation-delay:.06s">${head('import', '#2dd4bf', '#0f766e', 'دخّل شيت إكسل', 'كل ورقة فيها «اسم الطالب» بتبقى مجموعة، وعمود «رقم ولي الأمر» بيتاخد، وأي عمود عنوانه تاريخ بيتسجل حصة برموزها')}
      <button class="btn g w" data-act="pickXlsx">${ic('import')} اختار ملف الإكسل</button></div>
    <div class="card up" style="animation-delay:.09s">${head('exam', '#f472b6', '#c026d3', 'ملفات الدرجات', 'ضيف ملفات الدرجات وابعتها لأولياء الأمور')}
      <button class="btn w" data-act="msgFiles">📊 ضيف ملفات الدرجات</button></div>
    <div class="card up" style="animation-delay:.12s">${head('shield', '#60a5fa', '#1d4ed8', 'النسخة الاحتياطية', (lb ? (days ? 'آخر نسخة من ' + ar(days) + ' يوم' : 'عملت نسخة النهارده ✓') : 'لسه ما عملتش نسخة') + ' · لو الموبايل ضاع أو اتمسح بترجّع كل حاجة')}
      ${driveKey() ? `<div class="btns" style="margin-bottom:6px"><button class="btn" data-act="driveSave">☁️ احفظ على الدرايف</button><button class="btn g" data-act="driveList">📂 النسخ اللي على الدرايف</button></div>
        <p class="muted" style="font-size:12.5px;margin:0 0 10px">☁️ ${driveStat()} · وبتتعمل نسخة لوحدها كل ساعة وبعد تحضير كل مجموعة، بس لو فيه جديد</p>`
        : `<p class="muted" style="font-size:13px;margin:0 0 10px">☁️ الدرايف لسه مش متربط: افتح لينك الربط اللي اتبعتلك مرة واحدة</p>`}
      <div class="btns"><button class="btn wa" data-act="bkShare">${ic('share')} ابعتها لنفسك</button><button class="btn g" data-act="bkDown">${ic('down')} احفظها</button></div>
      <button class="btn g w" style="margin-top:10px" data-act="restorePick">${ic('import')} رجّع نسخة قديمة</button></div>
    <p class="muted c" style="font-size:13px">💡 ابعت النسخة لنفسك على الواتساب مرة كل أسبوع</p>`;
};
SCREENS.excel = SCREENS.import = SCREENS.backup = SCREENS.files;
const xlsName = mk => 'متابعة_الطلاب_' + MONTHS[+mk.slice(5) - 1] + '_' + mk.slice(0, 4) + '.xlsx';
ACT.xlsDown = () => { const mk = cur().p.mk || monthKey(today()); toast('بجهّز الملف…'); setTimeout(() => { download(exportBook(mk), xlsName(mk)); toast('✅ الملف نزل في التنزيلات'); }, 60); };
ACT.xlsShare = async () => { const mk = cur().p.mk || monthKey(today()); await shareFile(exportBook(mk), xlsName(mk), 'متابعة الطلاب'); };

/* ---------- استيراد شيت ---------- */
ACT.pickXlsx = () => pickFile('.xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', async f => {
  toast('بقرا الملف…');
  try {
    const data = parseSheetFile(await XLSX.read(await f.arrayBuffer()));
    if (!data.groups.length) return toast('مالقيتش ورقة فيها «اسم الطالب»');
    const nS = data.groups.reduce((a, g) => a + g.students.length, 0), nM = data.groups.reduce((a, g) => a + g.students.reduce((b, s) => b + Object.keys(s.marks).length, 0), 0);
    openSheet(`<h3>لقيت في الملف 🎉</h3><div class="stats"><div class="stat"><b>${ar(data.groups.length)}</b><small>مجموعة</small></div><div class="stat"><b>${ar(nS)}</b><small>طالب</small></div><div class="stat"><b>${ar(nM)}</b><small>رمز حصة</small></div><div class="stat"><b>${ar(data.groups.reduce((a, g) => a + g.students.filter(s => s.phone).length, 0))}</b><small>رقم ولي أمر</small></div></div>
      <div style="max-height:30vh;overflow:auto;margin-bottom:12px">${data.groups.map(g => `<div class="row" style="padding:8px 12px"><div class="t"><b>${esc(g.name)}</b><small>${STAGES[g.stage].n} · ${g.days.map(d => DAYS[d]).join(' و ') || '—'}</small></div><span class="chip">${ar(g.students.length)} طالب</span></div>`).join('')}</div>
      <div class="btns">${S.groups.length ? `<button class="btn" data-act="impGo" data-r="0">ضيف ودمج مع الموجود</button><button class="btn bad" data-act="impGo" data-r="1">امسح القديم وخد الملف</button>` : `<button class="btn" data-act="impGo" data-r="1">${ic('import')} دخّلهم البرنامج</button>`}</div>`);
    ACT.impGo = a => {
      const r = applyImport(data, a.dataset.r === '1');
      closeSheet(false, () => { NAV = [{ s: 'home', p: {} }]; render('fwd'); confetti(160); ding(1318); toast(`✅ ${ar(r.ng)} مجموعة جديدة و${ar(r.ns)} طالب`); });
    };
  } catch (e) { toast('مقدرتش أقرا الملف: ' + (e && e.message || e)); }
});

/* ---------- ارفع شيت الدرجات (درجات أسئلة شاشة الشرح) ← تتحفظ لكل طالب وتتبعت لولي الأمر ---------- */
const numOf = v => { if (typeof v === 'number') return isFinite(v) ? v : null; if (typeof v !== 'string') return null;
  const s = v.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g, '.').trim(); return /^-?\d+(\.\d+)?$/.test(s) ? +s : null; };
const NUMS = s => String(s || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
// يقرا الشيت: عمود فيه الأسامي، وعمود «الدرجة/المجموع»، ولو مفيش: يجمع كل أعمدة الأسئلة اللي فيها أرقام
function parseQz(sheets) {
  const out = [];
  for (const sh of sheets) {
    const rows = sh.rows || []; let hr = -1, nc = -1;
    for (let r = 0; r < Math.min(rows.length, 12) && hr < 0; r++) { const i = (rows[r] || []).findIndex(v => typeof v === 'string' && /اسم|الطالب|الاسم/.test(v)); if (i >= 0) { hr = r; nc = i; } }
    if (hr < 0) continue;
    const hdr = rows[hr] || [], body = rows.slice(hr + 1).filter(r => r && typeof r[nc] === 'string' && /[ء-ي]/.test(r[nc]));
    if (!body.length) continue;
    const w = Math.max(hdr.length, ...body.map(r => r.length)), cols = [];
    for (let c = 0; c < w; c++) {
      if (c === nc) continue; const h = String(hdr[c] == null ? '' : hdr[c]).trim();
      if (/^(م|مسلسل|#|الرقم|رقم|ن)$/.test(h) || /تليفون|موبايل|هاتف|ولي|كود|الكود|واتس|مجموعة|المجموعة|ملاحظ/.test(h)) continue;
      const vals = body.map(r => numOf(r[c])).filter(v => v != null); if (!vals.length || Math.max(...vals) > 1000) continue;
      cols.push({ c, h, top: Math.max(...vals), mx: (NUMS(h).match(/(?:من|\/)\s*(\d+(?:\.\d+)?)/) || [])[1] });
    }
    if (!cols.length) continue;
    const tot = cols.find(x => /الدرجة|درجة|المجموع|مجموع|النتيجة|نتيجة|الإجمالي|اجمالي|total|score/i.test(x.h)), use = tot ? [tot] : cols;
    const items = body.map(r => { const v = use.map(x => numOf(r[x.c])).filter(v => v != null); return { name: r[nc].replace(/\s+/g, ' ').trim(), v: v.length ? Math.round(v.reduce((a, b) => a + b, 0) * 10) / 10 : null }; }).filter(i => i.v != null);
    if (!items.length) continue;
    // الدرجة من كام: من العنوان («الدرجة من ١٠»)، ولو مش مكتوبة: أقرب رقم مدوّر فوق أعلى درجة
    let max = use.every(x => x.mx) ? use.reduce((a, x) => a + +x.mx, 0) : 0;
    if (!max) { const top = tot ? tot.top : use.reduce((a, x) => a + x.top, 0); max = [1, 2, 3, 4, 5, 10, 15, 20, 25, 30, 40, 50, 60, 100].find(n => n >= top) || Math.ceil(top); }
    out.push({ sheet: sh.name, items, max, qs: tot ? 0 : use.length });
  }
  return out.sort((a, b) => b.items.length - a.items.length);
}
// يلاقي الطالب في المجموعة: نفس الاسم، أو الاسم بيبدأ بيه، أو أول اسمين
function matchStu(name, gid) {
  const n = norm(name).replace(/^[\d.\-\s]+/, ''), pool = S.students.filter(s => !gid || s.gid === gid); if (!n) return null;
  const one = L => L.length === 1 ? L[0] : null;
  return one(pool.filter(s => norm(s.name) === n)) || one(pool.filter(s => norm(s.name).startsWith(n + ' ') || n.startsWith(norm(s.name) + ' ')))
    || (n.split(' ').length >= 2 ? one(pool.filter(s => norm(s.name).split(' ').slice(0, 2).join(' ') === n.split(' ').slice(0, 2).join(' '))) : null);
}
const presentCode = () => (S.codes.find(k => k.c === 'ح') || S.codes.find(k => k.att === 'p' && !k.lvl) || {}).c;
ACT.qzSheet = () => {
  if (!S.groups.length) return toast('اعمل مجموعة الأول');
  const g0 = (cur().p.gid && grp(cur().p.gid)) || todayGroups()[0] || S.groups[0];
  openSheet(`<h3>📥 ارفع شيت الدرجات</h3><p class="muted" style="margin-top:0">الشيت اللي كتبت فيه درجات الطلاب على الشاشة: عمود فيه <b>اسم الطالب</b> وعمود فيه <b>الدرجة</b>. ولو عامل عمود لكل سؤال، البرنامج بيجمعهم لوحده.</p>
    <button class="btn w" data-act="qzPick">${ic('import')} اختار ملف الإكسل</button>
    <div class="card" style="margin-top:14px"><b>📄 شيت فاضي جاهز بأسامي المجموعة</b><p class="muted" style="font-size:13px;margin:4px 0 8px">افتحه على الشاشة، اكتب درجة كل طالب جنب اسمه، واحفظه، وارفعه هنا</p>
      <select id="qzG">${S.groups.map(g => `<option value="${g.id}" ${g === g0 ? 'selected' : ''}>${esc(g.name)}</option>`).join('')}</select>
      <div class="btns" style="margin-top:8px"><button class="btn g" data-act="qzTpl">${ic('down')} نزّله</button><button class="btn wa" data-act="qzTpl" data-share="1">${ic('share')} ابعته</button></div></div>`);
};
ACT.qzTpl = async a => {
  const g = grp($('#qzG').value); if (!g) return; const H = v => ({ v, s: 'h' }), rows = [[H('م'), H('اسم الطالب'), H('الدرجة')]];
  groupStudents(g.id).forEach((s, i) => rows.push([{ v: i + 1, s: 'n' }, { v: s.name, s: 'n' }, { v: '', s: 'n' }]));
  const b = XLSX.build([{ name: g.name.slice(0, 30), rows, freeze: [0, 1], cols: [5, 30, 12] }]), nm = 'درجات_' + g.name.replace(/\s+/g, '_') + '.xlsx';
  if (a.dataset.share) await shareFile(b, nm, 'شيت الدرجات'); else { download(b, nm); toast('✅ الشيت نزل في التنزيلات'); }
};
ACT.qzPick = () => pickFile('.xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', async f => {
  toast('بقرا الشيت…');
  let found; try { found = parseQz(await XLSX.read(await f.arrayBuffer())); } catch (e) { return toast('مقدرتش أقرا الملف: ' + (e && e.message || e)); }
  if (!found.length) return toast('مالقيتش في الشيت عمود فيه أسامي وجنبه درجات');
  const d = found[0];
  // المجموعة: اللي أسامي الشيت متطابقة معاها أكتر
  const score = gid => d.items.filter(i => matchStu(i.name, gid)).length;
  const gBest = S.groups.map(g => [g, score(g.id)]).sort((a, b) => b[1] - a[1])[0], Q = { gid: gBest && gBest[1] ? gBest[0].id : ((cur().p.gid && grp(cur().p.gid)) || S.groups[0]).id, date: '', max: d.max, t: 'أسئلة الحصة' };
  qzReview(d, Q);
});
// يوم الحصة الافتراضي: آخر يوم حصة للمجموعة (مش يوم الإرسال)، عشان لو المستر بعت التقييم تاني يوم يتبعت بتاريخ الحصة
function lastClassDay(gid) {
  const g = grp(gid), t = today(); if (!g) return t;
  for (let i = 0; i < 8; i++) {
    const d = addDays(t, -i), x = sessionOn(g.id, d);
    if (x && Object.keys(x.marks || {}).length) return d;
    if (isGroupDay(g, d) || isExtraOn(g, d)) { const tm = timeOn(g, d); if (i === 0 && tm && tMin(tm) > nowMin()) continue; return d; }
  }
  return t;
}
function qzReview(d, Q) {
  if (!Q.date) Q.date = lastClassDay(Q.gid);
  d.items.forEach(i => { i.sid = (matchStu(i.name, Q.gid) || {}).id || ''; delete i.pick; });
  const g = grp(Q.gid), ok = d.items.filter(i => i.sid), bad = d.items.filter(i => !i.sid), used = new Set(ok.map(i => i.sid)), free = groupStudents(Q.gid).filter(s => !used.has(s.id));
  openSheet(`<h3>📥 لقيت ${nOf(d.items.length, 'درجة', 'درجات')} في الشيت</h3>
    <p class="${bad.length ? 'bad' : 'ok'} b9" style="margin-top:0">${bad.length ? `✅ عرفت ${ar(ok.length)} · ⚠️ ${ar(bad.length)} مش عارفهم — اختارهم بإيدك تحت` : `✅ عرفت كل الطلاب (${ar(ok.length)})`}</p>
    <label class="f">المجموعة</label><select id="qzGg">${S.groups.map(x => `<option value="${x.id}" ${x === g ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select>
    <div style="display:flex;gap:8px"><div style="flex:1"><label class="f">يوم الحصة</label><input id="qzD" type="date" value="${Q.date}"></div><div style="width:110px"><label class="f">الدرجة من</label><input id="qzM" type="number" inputmode="decimal" value="${Q.max}"></div></div>
    <label class="f">اسمها في رسالة ولي الأمر</label><input id="qzT" value="${esc(Q.t)}">
    ${d.qs ? `<p class="muted" style="font-size:12.5px;margin:6px 0 0">🧮 جمعت ${ar(d.qs)} عمود أسئلة لكل طالب</p>` : ''}
    <div class="qzl">${bad.map((i, n) => `<div class="row nf"><div class="t"><b>${esc(i.name)}</b><small>الدرجة ${ar(i.v)} · مين ده؟</small></div><select data-qb="${n}"><option value="">— سيبه —</option>${free.map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join('')}</select></div>`).join('')}
      ${ok.map(i => { const s = stu(i.sid); return `<div class="row"><div class="t"><b>${esc(s.name)}</b>${norm(s.name) !== norm(i.name) ? `<small>في الشيت: ${esc(i.name)}</small>` : ''}</div><span class="chip">${ar(i.v)}</span></div>`; }).join('')}</div>
    <button class="btn w" style="margin-top:12px" data-act="qzSave">✅ احفظ الدرجات وابعتها للأهالي</button>`, root => {
    const keep = () => { Q.date = root.querySelector('#qzD').value || Q.date; Q.max = +root.querySelector('#qzM').value || Q.max; Q.t = root.querySelector('#qzT').value.trim() || Q.t; };
    root.querySelector('#qzGg').onchange = e => { keep(); Q.gid = e.target.value; Q.date = lastClassDay(Q.gid); qzReview(d, Q); };
    root.querySelectorAll('[data-qb]').forEach(sel => { sel.onchange = () => { bad[+sel.dataset.qb].pick = sel.value; }; });
    ACT.qzSave = () => {
      keep(); if (!(Q.max > 0)) return toast('اكتب الدرجة من كام');
      const L = ok.concat(bad.filter(i => i.pick).map(i => Object.assign({}, i, { sid: i.pick }))); if (!L.length) return toast('مفيش ولا طالب متعرّف عليه');
      const x = ensureSession(Q.gid, Q.date), pc = presentCode(); let np = 0;
      x.qz = { max: Q.max, t: Q.t, s: {} };
      L.forEach(i => { x.qz.s[i.sid] = i.v; if (!x.marks[i.sid] && pc) { x.marks[i.sid] = pc; np++; } }); // اللي جاب درجة يبقى حضر
      save(true); ding(1318);
      closeSheet(false, () => { go('msgs', { type: 'exam', xid: 'q' + x.id, gid: Q.gid }); confetti(70); toast('🎯 اتحفظت ' + nOf(L.length, 'درجة', 'درجات') + (np ? ' · واتسجل حضور ' + ar(np) : '')); });
    };
  });
}

/* ---------- ملفات «رسايل أولياء الأمور» (من شاشة الشرح) ← تدخل الدرجات من غير كتابة ---------- */
// بنقرا الأسامي والدرجات من الملف كبيانات بس، من غير ما نشغّل أي حاجة فيه
function parseMsgFile(text) {
  const m = String(text).match(/var D=(\[[\s\S]*?\]),K=/); if (!m) return null;
  let rows; try { rows = JSON.parse(m[1]); } catch (e) { return null; }
  const t = ((String(text).match(/<h1>[^<]*?—\s*([^<]*)<\/h1>/) || [])[1] || 'أسئلة الحصة').trim();
  return rows.filter(r => r && typeof r.n === 'string' && isFinite(+r.r) && +r.a > 0)
    .map(r => ({ name: r.n.replace(/\s+/g, ' ').trim(), phone: normPhone(String(r.p || '')), v: +r.r, a: +r.a, text: typeof r.t === 'string' ? r.t : '', t, d: /^\d{4}-\d\d-\d\d$/.test(r.d) ? r.d : '' }));
}
// الرقم والاسم مع بعض. ولو الاسم زي واحد عندك بس رقمه مختلف، بنسيبه للمستر يختاره (عشان درجة ما تروحش لأهل طالب تاني)
function matchMsg(i) {
  const n = norm(i.name), first = n.split(' ')[0];
  const like = s => { const m = norm(s.name); return m === n || m.startsWith(n + ' ') || n.startsWith(m + ' '); };
  const one = L => L.length === 1 ? L[0] : null;
  if (i.phone) {
    const P = S.students.filter(s => s.phone === i.phone);
    const hit = one(P.filter(s => norm(s.name) === n)) || one(P.filter(like)) || one(P.filter(s => norm(s.name).split(' ')[0] === first));
    if (hit) return hit;
  }
  const free = S.students.filter(s => !i.phone || !s.phone);
  return one(free.filter(s => norm(s.name) === n)) || one(free.filter(like));
}
function pickMany(accept, cb) { const i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.multiple = true; i.onchange = () => { if (i.files.length) cb([...i.files]); }; i.click(); }
ACT.msgFiles = () => {
  if (!S.students.length) return toast('دخّل الطلاب الأول');
  pickMany('.html,text/html', async files => {
    toast('بقرا الملفات…');
    const items = []; let bad = 0, fi = 0;
    for (const f of files) { let L = null; try { L = parseMsgFile(await f.text()); } catch (e) {} if (L && L.length) { fi++; L.forEach(i => { i.f = fi; }); items.push(...L); } else bad++; }
    if (!items.length) return toast('الملفات دي مش ملفات «رسايل أولياء الأمور»');
    msgReview(items, bad);
  });
};
// بيدوّر على كل طالب، واللي مش موجود خالص بيتقترح إضافته في مجموعة زمايله اللي في نفس الملف
function matchAll(items) {
  items.forEach(i => { i.sid = (matchMsg(i) || {}).id || ''; });
  const files = {};
  items.forEach(i => { if (i.sid) { const g = stu(i.sid).gid, c = files[i.f] = files[i.f] || {}; c[g] = (c[g] || 0) + 1; } });
  items.forEach(i => {
    if (i.sid) return;
    const c = files[i.f] || {}, n = norm(i.name);
    // نفس الاسم بالظبط في مجموعة من مجموعات الملف = هو نفسه، حتى لو رقمه متغير
    const same = S.students.filter(s => c[s.gid] && norm(s.name) === n);
    if (same.length === 1) { i.sid = same[0].id; return; }
    const main = Object.keys(c).sort((a, b) => c[b] - c[a])[0];
    i.pick = main && !S.students.some(s => norm(s.name) === n) ? 'new:' + main : '';
  });
}
function msgReview(items, badFiles) {
  matchAll(items);
  const ok = items.filter(i => i.sid), no = items.filter(i => !i.sid), odd = items.filter(i => i.v > i.a);
  const all = S.students.slice().sort(byName), opt = s => `<option value="${s.id}">${esc(s.name)} — ${esc((grp(s.gid) || {}).name || '')}</option>`;
  openSheet(`<h3>📊 لقيت ${nOf(items.length, 'درجة', 'درجات')}</h3>
    <p class="${no.length ? 'bad' : 'ok'} b9" style="margin-top:0">${no.length ? `✅ عرفت ${ar(ok.length)} · ⚠️ ${ar(no.length)} مش موجودين عندك — راجعهم تحت` : `✅ عرفت كل الطلاب (${ar(ok.length)})`}</p>
    ${badFiles ? `<p class="bad">⚠️ ${ar(badFiles)} ملف ما اتقراش</p>` : ''}
    ${odd.length ? `<p class="bad">⚠️ راجع: ${odd.map(i => esc(i.name) + ' (' + ar(i.v) + ' من ' + ar(i.a) + ')').join('، ')}</p>` : ''}
    <label class="f">يوم الحصة</label><input id="mfD" type="date" value="${(() => { const c = {}; ok.forEach(i => { const s = stu(i.sid); if (s) c[s.gid] = (c[s.gid] || 0) + 1; }); const top = Object.keys(c).sort((a, b) => c[b] - c[a])[0]; return top ? lastClassDay(top) : today(); })()}">${items.some(i => i.d) ? '<p class="ok" style="margin:6px 0 0">📅 الملفات اللي فيها تاريخ هتتحفظ بتاريخها لوحدها</p>' : ''}
    <label style="display:flex;gap:8px;align-items:center;margin:10px 0"><input id="mfP" type="checkbox" style="width:22px;height:22px"> سجّلهم كمان «حضور» في اليوم ده</label>
    <div class="qzl">${no.map((i, n) => `<div class="row nf" style="flex-wrap:wrap"><div class="t" style="flex-basis:100%"><b>${esc(i.name)}</b><small>${ar(i.v)} من ${ar(i.a)} · مين ده؟</small></div><select data-mq="${n}" style="width:100%"><option value="">— سيبه —</option>${S.groups.map(g => `<option value="new:${g.id}" ${i.pick === 'new:' + g.id ? 'selected' : ''}>➕ ضيفه طالب جديد في ${esc(g.name)}</option>`).join('')}${all.map(opt).join('')}</select></div>`).join('')}
      ${ok.map(i => { const s = stu(i.sid); return `<div class="row"><div class="t"><b>${esc(s.name)}</b><small>${esc((grp(s.gid) || {}).name || '')}${norm(s.name) !== norm(i.name) ? ' · في الملف: ' + esc(i.name) : ''}</small></div><span class="chip">${ar(i.v)} من ${ar(i.a)}</span></div>`; }).join('')}</div>
    <button class="btn w" style="margin-top:12px" data-act="mfSave">✅ احفظ الدرجات</button>`, root => {
    root.querySelectorAll('[data-mq]').forEach(sel => { sel.onchange = () => { no[+sel.dataset.mq].pick = sel.value; }; });
    ACT.mfSave = () => {
      const date = root.querySelector('#mfD').value || today(), mark = root.querySelector('#mfP').checked;
      const added = addNew(no);
      const r = saveMsgItems(ok.concat(no.filter(i => i.pick).map(i => Object.assign({}, i, { sid: i.pick }))), date, mark);
      if (!r.n) return toast('مفيش ولا طالب متعرّف عليه');
      save(true); ding(1318);
      closeSheet(false, () => { go('msgs', { type: 'rep', mk: monthKey(r.dates[r.dates.length - 1]), ds: r.dates.join(','), gid: '' }); confetti(70); toast('🎯 اتحفظت ' + nOf(r.n, 'درجة', 'درجات') + (added ? ' · واتضاف ' + nOf(added, 'طالب', 'طلاب') : '')); });
    };
  });
}
// «ضيفه طالب جديد»: بيتعمل مرة واحدة حتى لو اسمه في كذا ملف
function addNew(L) {
  const made = {};
  L.forEach(i => {
    if (!String(i.pick || '').startsWith('new:')) return;
    const gid = i.pick.slice(4), key = gid + '|' + norm(i.name);
    if (!made[key]) { made[key] = { id: uid(), gid, name: i.name, phone: i.phone, fee: null, note: '', joined: today(), added: today() }; S.students.push(made[key]); }
    i.pick = made[key].id;
  });
  return Object.keys(made).length;
}
// كل طالب بيتحفظ له: درجته، ومن كام، ورسالته زي ما هي في الملف
function saveMsgItems(L, date, mark) {
  const pc = presentCode(), seen = {}, per = {}, days = new Set();
  L.forEach(i => { const s = stu(i.sid); if (!s) return; if (!seen[i.sid] || i.a > seen[i.sid].a) seen[i.sid] = i; });
  Object.values(seen).forEach(i => {
    const s = stu(i.sid), x = ensureSession(s.gid, i.d || date); days.add(x.date);
    if (!x.qz) x.qz = { max: i.a, t: i.t, s: {} };
    x.qz.m = x.qz.m || {}; x.qz.txt = x.qz.txt || {}; x.qz.tt = x.qz.tt || {};
    x.qz.s[s.id] = i.v; x.qz.m[s.id] = i.a; x.qz.tt[s.id] = i.t; if (i.text) x.qz.txt[s.id] = i.text;
    if (!s.phone && i.phone) s.phone = i.phone;
    if (mark && !x.marks[s.id] && pc) x.marks[s.id] = pc;
    per[s.gid] = per[s.gid] || { n: 0, xid: x.id }; per[s.gid].n++;
  });
  const top = Object.entries(per).sort((a, b) => b[1].n - a[1].n)[0];
  return { n: Object.keys(seen).length, groups: Object.keys(per).length, gid: top && top[0], xid: top && top[1].xid, dates: [...days].sort() };
}

/* ---------- النسخة الاحتياطية ---------- */
const backupBlob = () => new Blob([JSON.stringify({ app: 'tlaby', v: 1, at: Date.now(), data: S })], { type: 'application/json' });
const backupName = () => 'طلابي_نسخة_' + today() + '.json';
const markBackup = () => { S.settings.lastBackup = Date.now(); save(); };
ACT.bkShare = async () => { if (await shareFile(backupBlob(), backupName(), 'نسخة طلابي')) { markBackup(); refresh(); toast('✅ تمام'); } };
ACT.bkDown = () => { download(backupBlob(), backupName()); markBackup(); refresh(); toast('✅ النسخة نزلت في التنزيلات'); };
function restoreText(text) {
  try {
    const j = JSON.parse(text), d = j && j.app === 'tlaby' ? j.data : j;
    if (!d || !Array.isArray(d.groups) || !Array.isArray(d.students)) return toast('الملف ده مش نسخة من البرنامج');
    const key = S.settings.driveKey;
    ask('ترجّع النسخة دي؟', `فيها ${ar(d.groups.length)} مجموعة و${ar(d.students.length)} طالب. البيانات اللي على الموبايل دلوقتي هتتبدل بيها.`, 'رجّعها', () => {
      const tk = S.settings.tk; S = migrate(d); if (tk) { S.settings.tk = tk; Sync.setBase(null, -1); } if (key && !S.settings.driveKey) S.settings.driveKey = key; refreshCodes(); save(true); applyTheme(); NAV = [{ s: 'home', p: {} }]; render('fwd'); confetti(); toast('✅ النسخة رجعت');
    });
  } catch (e) { toast('الملف بايظ أو مش نسخة'); }
}
ACT.restorePick = () => pickFile('.json,application/json', async f => restoreText(await f.text()));
/* ---------- الدرايف: نسخ مرقّمة بالتاريخ والوقت (آخر ٥٠) على درايف المستر ---------- */
const DRIVE_URL = 'https://script.google.com/macros/s/AKfycbxB_Bzy0YRGs58YJdWbOgveIFcKb3bg1ioVDv4iZpf-a6kqwe9lvatRO6TmU_2XRSaK/exec';
// كود الربط بيتحفظ كمان لوحده على الموبايل، عشان ما يضيعش لو البرنامج كان مفتوح في مكانين أو اتمسحت البيانات
function driveKey() {
  let l = ''; try { l = localStorage.getItem('tlaby-drive') || ''; } catch (e) {}
  const k = l || S.settings.driveKey || ''; if (k && S.settings.driveKey !== k) S.settings.driveKey = k;
  if (k && !l) try { localStorage.setItem('tlaby-drive', k); } catch (e) {}
  return k;
}
// بصمة البيانات: عشان النسخة التلقائية ما تترفعش تاني لو مفيش حاجة اتغيرت (توفير نت)
const DRV_SKIP = new Set(['savedAt', 'lastBackup', 'driveAt', 'driveN', 'driveSig', 'drivePending']);
function dataSig() { const s = JSON.stringify(S, (k, v) => DRV_SKIP.has(k) ? undefined : v); let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + '.' + s.length.toString(36); }
function driveStat() {
  if (!driveKey()) return 'لسه مش متربط';
  const st = S.settings; if (!st.driveAt) return st.drivePending ? '⏳ هتترفع أول ما النت يشتغل' : 'لسه ما اترفعتش نسخة';
  const d = new Date(st.driveAt), di = iso(d), t = fmtTime(pad(d.getHours()) + ':' + pad(d.getMinutes()));
  return (st.drivePending ? '⏳ مستنية النت · ' : '') + 'آخر نسخة' + (st.driveN ? ' ' + ar(st.driveN) : '') + ': ' + (di === today() ? 'النهارده' : di === addDays(today(), -1) ? 'امبارح' : fmtDay(di)) + ' ' + t;
}
const driveHow = () => openSheet(`<h3>☁️ الدرايف لسه مش متربط</h3><p class="muted" style="margin-top:0">افتح لينك الربط اللي اتبعتلك مرة واحدة بس على الموبايل ده، وبعدها النسخ هتترفع على الدرايف بدوسة ولوحدها كمان.</p><button class="btn g w" data-act="closeSheet">تمام</button>`);
let DRV_BUSY = false;
const DRV_GAP = 10 * 6e4, DRV_HOUR = 60 * 6e4; // بعد خلصان التحضير: أقل فرق ١٠ دقايق · وغير كده: نسخة كل ساعة
async function driveUp(auto) {
  const k = driveKey(); if (!k) return auto ? false : driveHow();
  if (!S.students.length) return auto ? false : toast('لسه مفيش طلاب في البرنامج');
  if (DRV_BUSY) return auto ? false : toast('☁️ النسخة بتترفع دلوقتي…');
  DRV_BUSY = true; const sig = dataSig(), btn = () => $('#dvb');
  if (!auto) { toast('☁️ بترفع النسخة على الدرايف…'); if (btn()) { btn().disabled = true; btn().textContent = '☁️ بترفع…'; } }
  try {
    const r = await fetch(DRIVE_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ key: k, data: JSON.stringify({ app: 'tlaby', v: 1, at: Date.now(), data: S }) }) });
    const j = await r.json(); if (!j.ok) { if (!auto) toast(j.err === 'key' ? '❌ كود ربط الدرايف غلط' : '❌ الدرايف ما قبلش النسخة'); return false; }
    Object.assign(S.settings, { driveAt: Date.now(), driveN: j.n, driveSig: sig, drivePending: false }); markBackup();
    if (!MODAL && cur().s === 'files') refresh();
    if (!auto) confetti(60); toast((auto ? '☁️ اتحفظت لوحدها «نسخة ' : '✅ اتحفظت «نسخة ') + ar(j.n) + '» على الدرايف');
    return true;
  } catch (e) { if (auto) { S.settings.drivePending = true; save(); } else toast('❌ ما اترفعتش — اتأكد إن النت شغال'); return false; }
  finally { DRV_BUSY = false; const b = btn(); if (b) { b.disabled = false; b.textContent = '☁️ نسخة على الدرايف'; } const s = $('#drvS'); if (s) s.textContent = driveStat(); }
}
ACT.driveSave = () => driveUp(false);
// النسخة التلقائية: كل ساعة، وبعد ما تحضير أي مجموعة يخلص — ولو مفيش حاجة اتغيرت ما بيرفعش (app.js بيبص كل ٥ دقايق)
function autoDrive(why) {
  const st = S && S.settings; if (!st || !driveKey() || !S.students.length) return;
  if (why === 'session' && !st.drivePending) { st.drivePending = true; save(); }
  if (DRV_BUSY || document.hidden || navigator.onLine === false) return;
  if (dataSig() === st.driveSig) { if (st.drivePending) { st.drivePending = false; save(); } return; }
  const since = Date.now() - (st.driveAt || 0);
  if (since < 0 || since >= DRV_HOUR || (st.drivePending && since >= DRV_GAP)) return driveUp(true);
}
ACT.driveList = async () => {
  const k = driveKey(); if (!k) return driveHow(); toast('📂 بجيب النسخ…');
  try {
    const j = await (await fetch(DRIVE_URL + '?key=' + encodeURIComponent(k))).json(); if (!j.ok) return toast('❌ كود ربط الدرايف غلط');
    openSheet(`<h3>📂 النسخ اللي على الدرايف</h3><p class="muted" style="margin-top:0">في فولدر «طلابي» ← «النسخة الاحتياطية» · آخر ٥٠ نسخة</p>` + (j.list.length ? j.list.map(x => {
      const d = new Date(x.at); return `<div class="hrow" data-act="driveGet" data-id="${x.id}"><div><b>نسخة ${ar(x.n)}</b><small>${fmtDay(iso(d))} · الساعة ${fmtTime(pad(d.getHours()) + ':' + pad(d.getMinutes()))}</small></div><span>رجّعها ›</span></div>`; }).join('') : '<p class="muted c">لسه مفيش نسخ على الدرايف</p>'));
  } catch (e) { toast('❌ محتاج نت'); }
};
ACT.driveGet = async a => {
  toast('📥 بجيب النسخة…');
  try { const j = await (await fetch(DRIVE_URL + '?key=' + encodeURIComponent(driveKey()) + '&id=' + encodeURIComponent(a.dataset.id))).json(); if (!j.ok) return toast('❌ ما قدرتش أجيبها'); closeSheet(false, () => restoreText(j.data)); }
  catch (e) { toast('❌ محتاج نت'); }
};

/* ---------- درجات واصلة من الدرايف: بتدخل لوحدها مرة واحدة (البيانات في درايف المستر، مش في الموقع) ---------- */
const PACK = { id: 'g1208', after: 1796759685000, until: 1796759685000 + 7 * 864e5 };
let PACK_BUSY = false;
async function fetchPack() {
  const st = S && S.settings, k = st && driveKey();
  if (!k || PACK_BUSY || !S.students.length || (st.packs || []).includes(PACK.id) || Date.now() > PACK.until || navigator.onLine === false) return;
  PACK_BUSY = true;
  try {
    const base = DRIVE_URL + '?key=' + encodeURIComponent(k), j = await (await fetch(base)).json(); if (!j.ok) return;
    // أول نسخ اتعملت بعد ما الدرجات اتحطت (هي أولهم)
    for (const x of j.list.filter(x => x.at >= PACK.after).sort((a, b) => a.at - b.at).slice(0, 4)) {
      const g = await (await fetch(base + '&id=' + encodeURIComponent(x.id))).json(); if (!g.ok) continue;
      let d = null; try { d = JSON.parse(g.data); } catch (e) {}
      if (d && d.app === 'tlaby-grades' && d.pack === PACK.id) return applyPack(d.items);
    }
  } catch (e) {} finally { PACK_BUSY = false; }
}
function applyPack(items) {
  matchAll(items);
  const rest = items.filter(i => !i.sid), added = addNew(rest);
  const r = saveMsgItems(items.filter(i => i.sid).concat(rest.filter(i => i.pick).map(i => Object.assign({}, i, { sid: i.pick }))), today(), false);
  if (!r.n) return;
  S.settings.packs = (S.settings.packs || []).concat(PACK.id); save(true); ding(1318);
  const send = () => go('msgs', { type: 'rep', mk: monthKey(r.dates[r.dates.length - 1]), ds: r.dates.join(','), gid: '' });
  const msg = '🎯 وصلت ' + nOf(r.n, 'درجة', 'درجات') + (added ? ' واتضاف ' + nOf(added, 'طالب', 'طلاب') : '');
  if (MODAL) return toast(msg);
  openSheet(`<h3>${msg}</h3><p class="muted" style="margin-top:0">درجات ${r.dates.map(fmtDay).join(' و ')} اتسجلت عند كل طالب.</p><button class="btn wa w" data-act="packSend">${ic('send')} ابعتها للأهالي</button>`);
  ACT.packSend = () => closeSheet(false, send);
}


/* ---------- لينكات وأكواد الطلاب (جوه «بياناتك») ---------- */
const LK_SITE = 'https://rahuqhasna-debug.github.io/school/';
const LK_GR = [['g4', 'رابعة ابتدائي'], ['g5', 'خامسة ابتدائي'], ['g6', 'سادسة ابتدائي'], ['m1', 'أولى إعدادي'], ['m2', 'تانية إعدادي'], ['m3', 'تالتة إعدادي'], ['s1', 'أولى ثانوي']];
let LK_OPEN = false, LK_RUN = 0, LK_ITEMS = [];
const lkTk = () => { try { return (S.settings && S.settings.tk) || localStorage.getItem('school-tk') || ''; } catch (e) { return ''; } };
const lkCall = body => fetch(SYNC_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ k: lkTk() }, body)) }).then(r => r.json()).catch(() => null);
const lkPhone = p => { p = String(p || '').replace(/\D/g, ''); if (/^01\d{9}$/.test(p)) p = '2' + p; return /^\d{11,15}$/.test(p) ? p : ''; };
const lkText = (n, c, g) => 'يا ' + n + '، ده الكود الخاص بيك (ما تديهوش لحد):\n\n' + c + '\n\n📋 عشان تنسخه دوس هنا:\n' + LK_SITE + 'code.html#g=' + g + '&c=' + btoa(c).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '') + '\n\n📱 التطبيق:\n' + LK_SITE + g + '/\nالكود شغال شهر من يوم ما يتفعّل (لنفس اليوم الشهر الجاي)، على موبايل واحد بس.\nمستر شريف حشيش';
const lkCopy = t => { try { navigator.clipboard.writeText(t).then(() => toast('اتنسخ ✓'), () => toast('مقدرتش أنسخ')); } catch (e) { toast('مقدرتش أنسخ'); } };
ACT.lkToggle = () => {
  LK_OPEN = !LK_OPEN;
  const b = $('#lkBox'), a = $('#lkArw');
  if (b) b.style.display = LK_OPEN ? 'block' : 'none';
  if (a) a.style.transform = 'rotate(' + (LK_OPEN ? 90 : 0) + 'deg)';
  if (LK_OPEN) lkLoad();
};
ACT.lkCopy = a => { const i = LK_ITEMS[+a.dataset.i]; if (i) lkCopy(i.t); };
async function lkLoad() {
  const box = $('#lkBox'), run = ++LK_RUN; if (!box) return;
  const live = () => run === LK_RUN && $('#lkBox') === box;
  LK_ITEMS = [];
  const push = o => LK_ITEMS.push(o) - 1;
  box.innerHTML = LK_GR.map(([g, n]) => `<div class="card up"><b>${n}</b><div dir="ltr" style="user-select:all;-webkit-user-select:all;word-break:break-all;margin:6px 0;font-size:13px">${LK_SITE}${g}/</div><button class="btn g" data-act="lkCopy" data-i="${push({ t: LK_SITE + g + '/' })}">📋 انسخ اللينك</button><div data-lk="${g}" class="muted" style="margin-top:8px">⏳ بجيب طلبات الأكواد…</div></div>`).join('') + '<div id="lkOth"></div>';
  box.insertAdjacentHTML('afterbegin', '<div class="row"><div class="t"><b id="lkCnt">طلبات الأكواد</b></div><button class="btn g" data-act="lkRef">🔄 حدّث</button></div>');
  if (!lkTk()) { box.querySelectorAll('[data-lk]').forEach(d => { d.textContent = '⚠ محتاج ربط بصفحة المدرس (افتح لينك صفحة المدرس مرة على الموبايل ده)'; }); return; }
  const j = await lkCall({ a: 'reqs' }); if (!live()) return;
  if (!j || !j.ok) { box.querySelectorAll('[data-lk]').forEach(d => { d.textContent = '⚠ مفيش اتصال دلوقتي'; }); return; }
  LK_REQS = j.rows.sort((a, b) => a.at - b.at);
  lkDraw();
}
let LK_REQS = [], LK_DONE = [];
async function lkPoll() { const j = await lkCall({ a: 'reqs' }); if (j && j.ok && $('#lkBox')) { LK_REQS = j.rows.sort((a, b) => a.at - b.at); lkDraw(); } return j; }
ACT.lkRef = async () => { toast('بحدّث…'); const j = await lkPoll(); toast(j && j.ok ? 'اتحدّث ✓' : 'مفيش اتصال دلوقتي'); };
setInterval(() => { if (MY_OPEN && LK_OPEN && lkTk() && !document.hidden && $('#lkBox')) lkPoll(); }, 8000);
function lkDraw() {
  const box = $('#lkBox'); if (!box) return;
  const cnt = $('#lkCnt'); if (cnt) cnt.textContent = '📩 ' + ar(LK_REQS.length) + ' طلب كود مفتوح';
  const oth = $('#lkOth'); if (oth) oth.innerHTML = LK_REQS.filter(r => !LK_GR.some(x => x[0] === r.g)).map(r => '<div class="card up"><b>' + esc(r.n) + '</b> — صف: ' + esc(r.g) + '<div class="row"><button class="btn" data-act="lkOk" data-id="' + esc(r.id) + '">✅ موافق</button></div></div>').join('');
  LK_GR.forEach(([g]) => {
    const d = box.querySelector('[data-lk="' + g + '"]'); if (!d) return;
    const rq = LK_REQS.filter(r => r.g === g), dn = LK_DONE.filter(r => r.g === g);
    d.innerHTML = dn.map(r => { const t = lkText(r.n, r.c, g), i = push2({ t }); return `<div class="row"><div class="t"><b>✅ ${esc(r.n)}</b><small dir="ltr" style="text-align:right;font:700 16px monospace;user-select:all;-webkit-user-select:all">${esc(r.c)}</small></div><button class="btn g" data-act="lkCopy" data-i="${i}">📋</button><a class="btn wa" href="${waLink(lkPhone(r.p), t)}" target="_blank" rel="noopener">📲</a></div>`; }).join('') +
      (rq.length ? rq.map(r => `<div class="row"><div class="t"><b>${esc(r.n)}</b><small dir="ltr" style="text-align:right">📞 +${esc(r.p)}</small></div><button class="btn" data-act="lkOk" data-id="${esc(r.id)}">✅ موافق</button><button class="btn g" data-act="lkNo" data-id="${esc(r.id)}">❌</button></div>`).join('') : dn.length ? '' : 'مفيش طلبات أكواد في الصف ده');
  });
}
const push2 = o => LK_ITEMS.push(o) - 1;
ACT.lkOk = async a => {
  const r = LK_REQS.find(x => x.id === a.dataset.id); if (!r) return; a.disabled = true;
  const j = await lkCall({ a: 'reqok', id: r.id });
  if (!j || !j.ok) { a.disabled = false; return toast(j && j.e === 'gone' ? 'الطلب ده اتعمل قبل كده' : 'ما اتعملش، اتأكد من النت'); }
  LK_REQS = LK_REQS.filter(x => x.id !== r.id); LK_DONE.unshift({ g: j.g, n: j.n, p: j.p, c: j.c }); lkDraw(); toast('اتعمل الكود ✓');
};
ACT.lkNo = a => ask('ترفض الطلب ده؟', 'الطلب هيتشال.', 'ارفض', async () => {
  await lkCall({ a: 'reqno', id: a.dataset.id }); LK_REQS = LK_REQS.filter(x => x.id !== a.dataset.id); lkDraw();
});

/* ---------- الإعدادات ---------- */
SCREENS.settings = () => {
  const s = S.settings, locked = !!s.pin && !unlocked();
  MOUNT = () => { if (LK_OPEN) lkLoad(); document.querySelectorAll('[data-set]').forEach(inp => { inp.onchange = () => {
    const k = inp.dataset.set, v = inp.type === 'checkbox' ? inp.checked : inp.value;
    if (k.startsWith('fee.')) s.fees[k.slice(4)] = +v || 0; else s[k] = v;
    save(); if (k === 'theme') applyTheme(); toast('اتحفظ ✓');
  }; }); };
  const tg = (k, t) => `<label class="row" style="cursor:pointer"><div class="t"><b>${t}</b></div><input type="checkbox" data-set="${k}" ${s[k] ? 'checked' : ''} style="width:24px;height:24px;accent-color:#7c3aed"></label>`;
  return bar('الإعدادات') + `<button class="row up" data-act="myToggle"><div class="av" style="background:linear-gradient(135deg,#a78bfa,#6d28d9)">👤</div><div class="t"><b>بياناتك</b></div><span class="chev" id="myArw" style="transition:transform .2s;transform:rotate(${MY_OPEN ? 90 : 0}deg)">${ic('next')}</span></button>
    <div id="myBox" style="display:${MY_OPEN ? 'block' : 'none'}"><div class="card up"><label class="f" style="margin-top:0">اسم المستر</label><input data-set="teacher" value="${esc(s.teacher)}">
    <label class="f">المادة</label><input data-set="subject" value="${esc(s.subject)}">
    <label class="f">التوقيع في آخر رسايل الأهالي</label><input data-set="sign" value="${esc(s.sign)}"></div>
    ${locked ? `<button class="row up" data-act="unlock"><div class="av" style="background:linear-gradient(135deg,#f59e0b,#b45309)">🔒</div><div class="t"><b>اكتب الرقم السري</b><small>عشان أرقام الفلوس وإجمالي عدد الطلاب يظهروا</small></div><span class="chev">${ic('next')}</span></button>
    ` : `<div class="card up"><b>💰 سعر الشهر</b>${Object.entries(STAGES).map(([k, v]) => `<label class="f">${v.n}</label><input type="number" inputmode="numeric" data-set="fee.${k}" value="${s.fees[k]}">`).join('')}
    <label class="f">💰 الشهر اللي بنلمّه دلوقتي</label><input type="month" data-set="payMonth" value="${feeCur()}"><small class="muted">أي فلوس تتسجل هتروح على الشهر ده. غيّره لما تبدأ تلم الشهر الجديد.</small>
    <label class="f">بداية حساب الاشتراكات من شهر</label><input type="month" data-set="startMonth" value="${s.startMonth}"></div>
    <button class="row up" data-act="pinReset"><div class="av" style="background:linear-gradient(135deg,#f59e0b,#b45309)">🔒</div><div class="t"><b>الرقم السري للحسابات</b><small>${s.pin ? 'متحطّ · دوس تغيّره' : 'لسه ما اتحطّش'}</small></div><span class="chev">${ic('next')}</span></button>
    `}
    <div class="sec">🔗 لينكات وأكواد الطلاب</div>
    <button class="row up" data-act="lkToggle"><div class="av" style="background:linear-gradient(135deg,#2dd4bf,#0f766e)">🔗</div><div class="t"><b>لينك وكود كل صف وطالب</b><small>بيتعملوا لوحدهم · دوس السهم تفتحهم أو تقفلهم</small></div><span class="chev" id="lkArw" style="transition:transform .2s;transform:rotate(${LK_OPEN ? 90 : 0}deg)">${ic('next')}</span></button>
    <div id="lkBox" style="display:${LK_OPEN ? 'block' : 'none'}"></div>
    <div class="sec">👨‍🎓 الطلاب والتقارير</div>
    <button class="row up" data-go="students"><div class="av" style="background:linear-gradient(135deg,#60a5fa,#1d4ed8)">👨‍🎓</div><div class="t"><b>قائمة الطلاب</b><small>كل الطلاب بالبحث والفلاتر</small></div><span class="chev">${ic('next')}</span></button>
    <button class="row up" data-go="reports"><div class="av" style="background:linear-gradient(135deg,#34d399,#047857)">📊</div><div class="t"><b>تقرير الطلاب</b><small>الحضور والمستوى والمحتاجين متابعة</small></div><span class="chev">${ic('next')}</span></button>
    </div>
    <div class="sec">👨‍🎓 الطلاب والحصص</div>
    <button class="row up" data-act="timesSheet"><div class="av" style="background:linear-gradient(135deg,#34d399,#047857)">⏰</div><div class="t"><b>مواعيد المجموعات</b><small>الأيام والساعة لكل مجموعة</small></div><span class="chev">${ic('next')}</span></button>
    <button class="row up" data-go="codes"><div class="av" style="background:linear-gradient(135deg,#e879f9,#a21caf)">${icS('tag')}</div><div class="t"><b>دليل الرموز</b><small>معنى كل رمز ونقطه ورسالته لولي الأمر</small></div><span class="chev">${ic('next')}</span></button>
    <button class="row up" data-act="schoolApp"><div class="av" style="background:linear-gradient(135deg,#2dd4bf,#0f766e)">📚</div><div class="t"><b>تطبيق الطلبة «مستر شريف»</b><small>ابعت للطالب لينك الدروس ورقمه السري من أسمائهم هنا</small></div><span class="chev">${ic('next')}</span></button>
    <div class="sec">📺 الربط بالشاشة</div>
    <button class="row up" data-act="rosterOut"><div class="av" style="background:linear-gradient(135deg,#34d399,#0f766e)">📤</div><div class="t"><b>ابعت كشف الطلاب لشاشة الحصة</b><small>ملف بالأسماء والمجموعات تنقله للشاشة لما تضيف طلاب جداد</small></div><span class="chev">${ic('next')}</span></button>
    <div class="sec">💾 الإكسل والحفظ</div>
    <button class="row up" data-go="files"><div class="av" style="background:linear-gradient(135deg,#60a5fa,#1d4ed8)">${icS('grid')}</div><div class="t"><b>الإكسل والحفظ</b><small>شيت إكسل · دخّل شيت · النسخة الاحتياطية</small></div><span class="chev">${ic('next')}</span></button>
    <div class="sec">🎨 الشكل والصوت</div>
    <div class="card up"><b>الشكل</b><select data-set="theme" style="margin-top:10px"><option value="auto" ${s.theme === 'auto' ? 'selected' : ''}>تلقائي مع الموبايل</option><option value="light" ${s.theme === 'light' ? 'selected' : ''}>فاتح ☀️</option><option value="dark" ${s.theme === 'dark' ? 'selected' : ''}>غامق 🌙</option></select></div>
    ${tg('sound', '🔔 أصوات خفيفة مع التسجيل')}
    <div class="sec">⚠️ خطر</div>
    <button class="btn bad w" style="margin-top:8px" data-act="wipe">${ic('trash')} مسح كل البيانات</button>
    <p class="muted c" style="font-size:12.5px;margin-top:18px">طلابي · نسخة ٥ · شغال من غير نت 💜</p>`;
};
let MY_OPEN = false;
ACT.myToggle = () => {
  MY_OPEN = !MY_OPEN;
  const b = $('#myBox'), a = $('#myArw');
  if (b) b.style.display = MY_OPEN ? 'block' : 'none';
  if (a) a.style.transform = 'rotate(' + (MY_OPEN ? 90 : 0) + 'deg)';
};
// تطبيق الطلبة (دروس + اسأل مستر شريف): تطبيق الإدارة بيقرا أسماء وأرقام الطلبة من هنا (نفس الموقع ← نفس تخزين الموبايل)
ACT.schoolApp = () => { window.open('../school/admin/', '_blank'); };
// تغيير الرقم السري: لازم الأول تكون فاتح بالرقم القديم
ACT.pinReset = () => { if (S.settings.pin && !unlocked()) { toast('اكتب الرقم القديم الأول'); return ACT.unlock(); } delete S.settings.pin; save(); ACT.unlock(); };
ACT.wipe = () => {
  openSheet(`<h3>مسح كل البيانات ⚠️</h3><p class="muted" style="margin-top:0">كل المجموعات والطلاب والحصص والفلوس هتتمسح من الموبايل. اعمل نسخة احتياطية الأول. اكتب كلمة <b>امسح</b> للتأكيد:</p><input id="wipeTxt" placeholder="امسح"><div class="btns" style="margin-top:14px"><button class="btn bad" data-act="wipeOk">امسح نهائي</button><button class="btn g" data-act="closeSheet">رجوع</button></div>`);
  ACT.wipeOk = () => { if ($('#wipeTxt').value.trim() !== 'امسح') return toast('اكتب «امسح» الأول'); const keep = S.settings; S = blank(); S.settings = Object.assign(S.settings, { teacher: keep.teacher, subject: keep.subject, sign: keep.sign, fees: keep.fees, theme: keep.theme }); refreshCodes(); save(true); closeSheet(false, () => { NAV = [{ s: 'home', p: {} }]; render('fwd'); toast('اتمسح كل حاجة'); }); };
};

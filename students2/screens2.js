/* © 2026 مستر شريف حشيش — جميع الحقوق محفوظة. ممنوع النسخ أو التعديل أو إعادة الاستخدام أو النشر بدون إذن كتابي من مستر شريف حشيش. */
/* طلابي — تحضير الحصة والرموز والامتحانات والجدول */
'use strict';

/* ---------- اختيار الحصة ---------- */
const weekStart = (d, w = 0) => addDays(addDays(d, -((dow(d) + 1) % 7)), w * 7); // الأسبوع بيبدأ السبت
const groupsOn = d => S.groups.filter(g => isGroupDay(g, d) || isExtraOn(g, d) || sessionOn(g.id, d)).sort((a, b) => (timeOn(a, d) || '').localeCompare(timeOn(b, d) || ''));
function attCount(gid, d) { const x = sessionOn(gid, d); let p = 0, a = 0; groupStudents(gid).forEach(s => { const k = x && CODE(x.marks[s.id]); if (!k) return; if (k.att === 'a') a++; else if (k.att !== 'e') p++; }); return { p, a }; }
function daySummary(gs, d) {
  let n = 0, p = 0, a = 0, qv = 0, qm = 0; gs.forEach(g => { const c = attCount(g.id, d), x = sessionOn(g.id, d); n += groupStudents(g.id).length; p += c.p; a += c.a; groupStudents(g.id).forEach(s => { const q = qzOf(x, s.id); if (q && q.max) { qv += q.v; qm += q.max; } }); });
  if (!p && !a) return '';
  return `<div class="card" style="padding:12px"><b>📊 ملخص ${d === today() ? 'النهارده' : fmtDay(d)}</b><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px"><span class="chip">👥 الكل ${ar(n)}</span><span class="chip" style="background:#dcfce7;color:#166534">✅ حاضر ${ar(p)}</span><span class="chip" style="background:#fee2e2;color:#991b1b">❌ غايب ${ar(a)}</span><span class="chip">📈 حضور ${ar(Math.round(p / n * 100))}٪</span>${qm ? `<span class="chip">🎯 أسئلة ${ar(Math.round(qv / qm * 100))}٪</span>` : ''}</div></div>`;
}
SCREENS.pickSession = p => {
  const t = today(), w = +p.w || 0, sel = p.d || t, days = Array.from({ length: 7 }, (_, i) => addDays(weekStart(t, w), i));
  const card = (g, i, d) => { const n = groupStudents(g.id).length, x = sessionOn(g.id, d), done = x ? Object.keys(x.marks).length : 0;
    return `<button class="row" style="animation-delay:${i * 35}ms" data-go="session" data-gid="${g.id}" data-date="${d}"><div class="av" style="background:${gradOf(g)}">${done && done >= n ? '✓' : icS('check')}</div>
      <div class="t"><b>${esc(g.name)}</b><small>${isExtraOn(g, d) ? '➕ زيادة · ' : ''}${timeOn(g, d) ? '⏰ ' + fmtTime(timeOn(g, d)) + ' · ' : ''}${ar(n)} طالب</small></div>${done ? (() => { const c = attCount(g.id, d); return `<span class="chip" style="background:#dcfce7;color:#166534">✅ ${ar(c.p)} · ❌ ${ar(c.a)} · 👥 ${ar(n)}</span>`; })() : ''}</button>`; };
  const gs = groupsOn(sel), rest = S.groups.filter(g => !gs.includes(g)), pd = pdate(sel);
  return bar('الحصص والطلاب', 'حضّر الحصة وشوف مجموعاتك وطلابك') + `<div class="btns" style="margin-bottom:10px"><button class="btn g" data-go="students">${ic('search')} كل الطلاب</button><button class="btn g" data-act="timesSheet">⏰ المواعيد</button></div>` +
    `<div class="wk"><button class="ib" data-act="wkMove" data-d="-1">${ic('back')}</button><div class="wd">${days.map(d => { const n = groupsOn(d).length;
      return `<button class="${d === sel ? 'on' : ''}${d === t ? ' now' : ''}" data-act="wkDay" data-d="${d}"><small>${DAYS[dow(d)].replace(/^ال/, '')}</small><b>${ar(pdate(d).getDate())}</b><i>${'•'.repeat(Math.min(n, 3))}</i></button>`; }).join('')}</div><button class="ib" data-act="wkMove" data-d="1">${ic('next')}</button></div>
    ${daySummary(gs, sel)}
    <div class="sec">${sel === t ? 'النهارده' : DAYS[dow(sel)] + ' ' + ar(pd.getDate()) + ' ' + MONTHS[pd.getMonth()]} <small>${gs.length ? nOf(gs.length, 'مجموعة', 'مجموعات') : 'مفيش حصص'}</small></div>` +
    (gs.length ? gs.map((g, i) => card(g, i, sel)).join('') : `<div class="card c muted">مفيش مجموعات ليها حصة اليوم ده 😴</div>`) +
    (S.groups.length ? `<div class="sec">كل المجموعات <small>دوس على المجموعة تفتحها · «حضّر» = حصة زيادة اليوم ده</small></div>` + S.groups.map((g, i) => `<div class="row" style="animation-delay:${Math.min(i, 12) * 30}ms"><div class="av" style="background:${gradOf(g)}">${ar(groupStudents(g.id).length)}</div>
      <div class="t" data-go="group" data-id="${g.id}" style="cursor:pointer"><b>${esc(g.name)}</b><small>${(g.days || []).map(d => DAYS[d]).join(' و ') || 'من غير أيام'}${g.time ? ' · ⏰ ' + fmtTime(g.time) : ''}</small></div>${gs.includes(g) ? '' : `<button class="btn sm g" data-go="session" data-gid="${g.id}" data-date="${sel}">✓ حضّر</button>`}</div>`).join('') : empty('👥', 'اعمل مجموعة الأول')) + `<button class="fab" data-act="addGroup">${ic('plus')}</button>`;
};
ACT.wkDay = a => { cur().p.d = a.dataset.d; refresh(); };
ACT.wkMove = a => { const p = cur().p, t = today(); p.w = (+p.w || 0) + +a.dataset.d; p.d = p.w ? weekStart(t, p.w) : t; refresh(); };

/* ---------- شاشة الحصة ---------- */
SCREENS.session = p => {
  const g = grp(p.gid); if (!g) return bar('الحصة') + empty('🤷', 'المجموعة دي اتحذفت');
  if (!p.date) p.date = bestDate(g);
  const date = p.date, x = sessionOn(g.id, date), marks = x ? x.marks : {}, sts = groupStudents(g.id), done = sts.filter(s => marks[s.id]).length;
  const cnt = { p: 0, a: 0, x: 0, e: 0 }; sts.forEach(s => { const k = CODE(marks[s.id]); if (k) cnt[k.att]++; });
  const mk = monthKey(date), feeDue = s => feeOf(s) > 0 && dueMonths(s).includes(mk) && !exIn(s.id, mk), nDue = sts.filter(feeDue).length, nPaid = sts.filter(s => feeDue(s) && paidIn(s.id, mk) >= feeOf(s)).length;
  const exam = x && Object.values(x.marks).some(c => CODE(c) && CODE(c).att === 'x');
  MOUNT = () => {
    document.querySelectorAll('.score').forEach(inp => { inp.onchange = () => { const v = inp.value.trim(); if (v === '') delete x.scores[inp.dataset.sid]; else x.scores[inp.dataset.sid] = +v; save(); }; });
    const mx = $('#exMax'); if (mx) mx.onchange = () => { x.max = +mx.value || 0; save(); refresh(); };
    // اسم الدرس والواجب: بيتحفظوا مع الحصة ويظهروا في رسايل ولي الأمر
    [['#sLesson', 'lesson'], ['#sHw', 'hw']].forEach(([id, k]) => { const el = $(id); if (el) el.onchange = () => { const y = ensureSession(g.id, date); y[k] = el.value.trim(); dropEmptySessions(); save(); toast('اتحفظ ✓'); }; });
    const q = $('#sq'); if (q) q.oninput = () => filterRows(q.value, '#sl .row');
  };
  const avgScore = exam && x.max ? avg(Object.values(x.scores).filter(v => has(v)).map(Number)) : null;
  return bar(esc(g.name), (date === today() ? 'النهارده · ' : '') + fmtDay(date), `<button class="ib" data-act="sesDate">${ic('cal')}</button>`) +
    `<div class="mnav"><button class="ib" data-act="sesMove" data-d="-1">${ic('back')}</button><b>${fmtDay(date)}</b><button class="ib" data-act="sesMove" data-d="1">${ic('next')}</button></div>
    <div class="card" style="padding:14px"><div style="display:flex;align-items:center;gap:12px">${ring(sts.length ? done / sts.length : 0, 60, '#7c3aed', 'var(--line)')}
      <div style="flex:1"><b>اتسجل ${ar(done)} من ${ar(sts.length)}</b><div class="muted" style="font-size:13px">دوس على الطالب واختار الرمز، وهينقلك على اللي بعده لوحده ⚡ ولو دفع الشهر دوس 💰 اللي جنب اسمه</div></div></div>
      <div class="chips" style="margin-top:10px;padding-bottom:0"><button class="chip" data-act="allCode" data-c="ح">✅ الكل ح</button><button class="chip" data-act="allCode" data-c="حش">📖 الكل حش</button><button class="chip" data-act="allCode" data-c="حت">✍️ الكل حت</button><button class="chip" data-act="allCode" data-c="أ">📝 امتحان</button><button class="chip" data-act="allCode" data-c="غ">❌ الباقي غايب</button></div></div>
    ${sessSummary(sts, marks, x)}
    ${notesCard(g.id, date)}
    <div class="card lesson"><div class="lr"><span>📖</span><input id="sLesson" placeholder="اسم الدرس (بيظهر في تقرير ولي الأمر)" value="${esc(x && x.lesson || '')}"></div><div class="lr"><span>✍️</span><input id="sHw" placeholder="الواجب (بيتبعت مع رسالة الغياب)" value="${esc(x && x.hw || '')}"></div></div>
    ${exam ? `<div class="card" style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><b style="flex:1">📝 حصة امتحان${avgScore != null ? ` · المتوسط ${ar(Math.round(avgScore * 10) / 10)}` : ''}</b><span class="muted">الدرجة من</span><input id="exMax" class="score" type="number" inputmode="numeric" value="${x.max || ''}" placeholder="20">${x.max && Object.values(x.scores).some(has) ? `<button class="btn sm wa" data-go="msgs" data-type="exam" data-xid="x${x.id}" data-gid="${g.id}">${ic('send')} ابعت النتايج للأهالي</button>` : ''}</div>` : ''}
    ${sts.length > 8 ? `<div class="search">${ic('search')}<input id="sq" placeholder="دوّر على طالب في المجموعة" autocomplete="off"></div>` : ''}
    ${x && x.qz && Object.keys(x.qz.s || {}).length ? (() => { const v = Object.values(x.qz.s).filter(has).map(Number), a = x.qz.m ? null : avg(v);
      return `<div class="card" style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><b style="flex:1">🎯 ${esc(x.qz.t || 'أسئلة الحصة')} · ${nOf(v.length, 'طالب', 'طلاب')}${a != null ? ` · المتوسط ${ar(Math.round(a * 10) / 10)} من ${ar(x.qz.max)}` : ''}</b><button class="btn sm wa" data-go="msgs" data-type="exam" data-xid="q${x.id}" data-gid="${g.id}">${ic('send')} ابعت الدرجات للأهالي</button></div>`; })() : ''}
    <div id="sl">${sts.length ? sexSplit(sts, s => { const c = marks[s.id], k = CODE(c), fee = feeOf(s), pd = paidIn(s.id, mk), lt = x && x.late && x.late[s.id], q = qzOf(x, s.id);
      return `<div class="row" id="r-${s.id}" data-n="${esc(norm(s.name))}" data-act="pickCode" data-sid="${s.id}" role="button">${avatar(s)}<div class="t"><b>${esc(s.name)}</b><small>${k ? esc(k.name) : 'لسه ما اتسجلش'}${lt ? ' · <span class="lt">⏰ اتأخر</span>' : ''}${q ? ' · 🎯 ' + ar(q.v) + '/' + ar(q.max) + (q.max ? ' (' + ar(Math.round(q.v / q.max * 100)) + '٪)' : '') : ''}</small></div>
      ${k && k.att === 'x' && x.max ? `<input class="score" type="number" inputmode="decimal" data-sid="${s.id}" value="${has(x.scores[s.id]) ? x.scores[s.id] : ''}" placeholder="الدرجة">` : ''}${contactBtns(s, 2)}${feeDue(s) ? `<button class="pay${pd >= fee ? ' on' : ''}" data-act="togglePay" data-id="${s.id}" data-mk="${mk}">${pd >= fee ? '✓ دفع' : '💰 ' + ar(fee - pd)}</button>` : ''}${codeChip(c)}</div>`; })
      : empty('🎒', 'مفيش طلاب في المجموعة', `<div class="btns" style="justify-content:center;margin-top:12px"><button class="btn" data-act="addStudent" data-gid="${g.id}">${ic('plus')} ضيف طالب</button><button class="btn g" data-act="pickXlsx">${ic('import')} دخّلهم من شيت الإكسل</button></div>`)}</div>
    <div class="sumbar"><div class="in"><div class="mini"><span>✅ ${ar(cnt.p + cnt.x)}</span><span style="color:var(--bad)">❌ ${ar(cnt.a)}</span><span>⏳ ${ar(sts.length - done)}</span>${cnt.e ? `<span>🙏 ${ar(cnt.e)}</span>` : ''}${nDue ? `<span style="color:var(--ok)">💰 ${ar(nPaid)}</span>` : ''}</div>
    ${cnt.a ? `<button class="btn sm wa" data-go="msgs" data-gid="${g.id}" data-type="abs" data-date="${date}">${ic('chat')} بلّغ الغايبين</button>` : `<button class="btn sm g" data-go="msgs" data-gid="${g.id}">${ic('chat')} التقارير</button>`}</div></div>`;
};
ACT.sesMove = a => {
  const p = cur().p, g = grp(p.gid), dir = +a.dataset.d; let d = p.date;
  for (let i = 0; i < 14; i++) { d = addDays(d, dir); if (!(g.days || []).length || isGroupDay(g, d) || sessionOn(g.id, d)) break; }
  p.date = d; render(dir > 0 ? 'back' : 'fwd');
};
ACT.sesDate = () => {
  openSheet(`<h3>اختار يوم الحصة</h3><input id="sesD" type="date" value="${cur().p.date}"><div class="btns" style="margin-top:14px"><button class="btn" data-act="sesDateOk">افتح</button></div>`);
  ACT.sesDateOk = () => { const v = $('#sesD').value; if (!v) return; closeSheet(false, () => { cur().p.date = v; refresh(); }); };
};
ACT.pickCode = a => codePicker(a.dataset.sid);
ACT.toggleLate = a => { const p = cur().p, sid = a.dataset.sid, x = ensureSession(p.gid, p.date); if (x.late[sid]) delete x.late[sid]; else x.late[sid] = 1; save(); a.classList.toggle('on', !!x.late[sid]); toast(x.late[sid] ? '⏰ اتعلّم إنه اتأخر — اختار رمزه' : 'اتشال التأخير'); };
function codePicker(sid) {
  const p = cur().p, s = stu(sid), x = sessionOn(p.gid, p.date), cc = x && x.marks[sid];
  const sets = [['🌟 تسميع وواجب', S.codes.filter(k => k.lvl)], ['✅ حضور', S.codes.filter(k => !k.lvl && k.att === 'p')], ['❌ غياب و📝 امتحان', S.codes.filter(k => !k.lvl && k.att !== 'p')]];
  openSheet(`<h3 style="display:flex;align-items:center;gap:10px">${avatar(s)}<span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(s.name)}</span><button class="late ${x && x.late && x.late[sid] ? 'on' : ''}" data-act="toggleLate" data-sid="${sid}">⏰ اتأخر</button></h3><div class="pick">${sets.map(([t, ks]) => `<h4>${t}</h4>` +
    ks.map((k, i) => `<button style="background:${k.color};animation-delay:${i * 18}ms" class="${cc === k.c ? 'on' : ''}" data-act="setCode" data-c="${esc(k.c)}" data-sid="${sid}"><b>${esc(k.c)}</b><small>${esc(k.name)}</small></button>`).join('')).join('')}</div>
    <div class="btns" style="margin-top:14px">${cc ? `<button class="btn g" data-act="setCode" data-c="" data-sid="${sid}">${ic('trash')} مسح الرمز</button>` : ''}<button class="btn g" data-act="closeSheet">قفل</button></div>`);
}
ACT.setCode = a => {
  const p = cur().p, sid = a.dataset.sid, c = a.dataset.c, x = ensureSession(p.gid, p.date);
  if (c) x.marks[sid] = c; else { delete x.marks[sid]; delete x.scores[sid]; }
  const kk = CODE(c); if (!c || (kk && (kk.att === 'a' || kk.att === 'e'))) delete x.late[sid]; // الغايب ما ينفعش يبقى متأخر
  dropEmptySessions(); save(); tap();
  const k = CODE(c); ding(!c ? 440 : k && k.att === 'a' ? 300 : k && k.lvl === 4 ? 1046 : 740);
  const sts = groupStudents(p.gid), i = sts.findIndex(s => s.id === sid);
  const nxt = c ? sts.slice(i + 1).concat(sts.slice(0, i)).find(s => !x.marks[s.id]) : null;
  closeSheet(false, () => {
    refresh();
    if (nxt) { const el = document.getElementById('r-' + nxt.id); if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.classList.add('hl'); } setTimeout(() => { if (!MODAL && cur().s === 'session') codePicker(nxt.id); }, 420); }
    else if (c && sts.length && sts.every(s => x.marks[s.id])) { confetti(); ding(1318); toast('🎉 تحضير الحصة خلص'); setTimeout(() => autoDrive('session'), 2500); }
  });
};
ACT.allCode = a => {
  const p = cur().p, c = a.dataset.c, sts = groupStudents(p.gid), x = ensureSession(p.gid, p.date), left = sts.filter(s => !x.marks[s.id]);
  const apply = list => { list.forEach(s => { x.marks[s.id] = c; }); dropEmptySessions(); save(); refresh(); toast('اتسجل «' + c + '» لـ ' + ar(list.length) + ' طالب'); if (sts.every(s => x.marks[s.id])) { confetti(80); setTimeout(() => autoDrive('session'), 2500); } };
  if (left.length) return apply(left);
  dropEmptySessions();
  if (c === 'غ') return toast('كل الطلاب متسجلين خلاص');
  ask('كل الطلاب متسجلين', 'تحب تخلي «' + c + '» للكل وتمسح اللي متسجل؟', 'أيوه للكل', () => apply(sts));
};

/* ---------- الامتحانات ---------- */
SCREENS.exams = () => {
  const list = S.sessions.filter(x => Object.values(x.marks).some(c => CODE(c) && CODE(c).att === 'x')).sort(byDate).reverse();
  return bar('الامتحانات', ar(list.length) + ' امتحان') + (list.length ? list.map((x, i) => {
    const g = grp(x.gid) || { name: '' }, n = Object.values(x.marks).filter(c => CODE(c) && CODE(c).att === 'x').length, sc = Object.values(x.scores).filter(has).map(Number), a = avg(sc);
    return `<button class="row" style="animation-delay:${i * 30}ms" data-go="session" data-gid="${x.gid}" data-date="${x.date}"><div class="av" style="background:${gradOf(g)}">📝</div><div class="t"><b>${esc(g.name)}</b><small>${fmtDay(x.date)} · ${ar(n)} طالب</small></div>
      <span class="chip">${a != null && x.max ? 'متوسط ' + ar(Math.round(a * 10) / 10) + ' من ' + ar(x.max) : 'من غير درجات'}</span></button>`;
  }).join('') : empty('📝', 'مفيش امتحانات لسه', '<p>في شاشة الحصة دوس «📝 امتحان» وبعدها اكتب الدرجات</p>'));
};

/* ---------- دليل الرموز ---------- */
SCREENS.codes = () => bar('دليل الرموز', 'دوس على أي رمز تعدّل رسالته ونقطه') +
  `<div class="card" style="font-size:14px"><b>م</b> ممتاز · <b>جج</b> جيد جداً · <b>ج</b> متوسط · <b>ض</b> ضعيف<br><b>+</b> واجب كامل · <b>½</b> واجب ناقص · <b>-</b> من غير واجب</div>` +
  S.codes.map((k, i) => `<button class="row" style="animation-delay:${i * 25}ms;align-items:flex-start" data-act="editCode" data-c="${esc(k.c)}"><span class="code on" style="background:${k.color}">${esc(k.c)}</span>
    <div class="t"><b>${esc(k.name)}</b><small style="white-space:normal">${esc(k.msg)}</small></div><span class="chip">${k.att === 'x' ? 'بالدرجة' : ar(k.pts) + ' ن'}</span></button>`).join('') +
  `<button class="btn g w" style="margin-top:10px" data-act="resetCodes">رجّع الرسايل الأصلية</button>`;
ACT.editCode = a => {
  const k = CODE(a.dataset.c); if (!k) return;
  openSheet(`<h3><span class="code on" style="background:${k.color};display:inline-grid">${esc(k.c)}</span> ${esc(k.name)}</h3>
    <label class="f">الرسالة اللي بتروح لولي الأمر</label><textarea id="cMsg">${esc(k.msg)}</textarea>
    ${k.att === 'x' ? '' : `<label class="f">النقاط</label><input id="cPts" type="number" inputmode="numeric" value="${k.pts}">`}
    <div class="btns" style="margin-top:16px"><button class="btn" data-act="saveCode">حفظ</button></div>`);
  ACT.saveCode = () => { k.msg = $('#cMsg').value.trim() || k.msg; if ($('#cPts')) k.pts = +$('#cPts').value || 0; refreshCodes(); save(); toast('اتحفظ ✓'); closeSheet(false, refresh); };
};
ACT.resetCodes = () => ask('ترجّع الأصل؟', 'رسايل ونقاط الرموز هترجع زي الشيت الأصلي.', 'رجّع', () => {
  S.codes = DEFAULT_CODES.map(c => ({ ...c })).concat(S.codes.filter(k => !DEFAULT_CODES.some(d => d.c === k.c))); refreshCodes(); save(); refresh(); toast('رجعت ✓');
});

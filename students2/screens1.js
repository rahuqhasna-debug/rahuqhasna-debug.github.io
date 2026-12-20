/* © 2026 مستر شريف حشيش — جميع الحقوق محفوظة. ممنوع النسخ أو التعديل أو إعادة الاستخدام أو النشر بدون إذن كتابي من مستر شريف حشيش. */
/* طلابي — المجموعات والطلاب وصفحة الطالب */
'use strict';
const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
function bestDate(g) { const t = today(); if (isGroupDay(g, t) || !(g.days || []).length) return t; for (let i = 1; i < 8; i++) { const d = addDays(t, -i); if (isGroupDay(g, d)) return d; } return t; }
const smallChip = c => { const k = CODE(c); return `<span class="code on" style="min-width:34px;height:28px;font-size:13px;border-radius:9px;background:${k ? k.color : '#e5e7eb'}">${esc(c)}</span>`; };

/* ---------- المجموعات ---------- */
SCREENS.groups = () => bar('المجموعات', ar(S.groups.length) + ' مجموعة · ' + ar(S.students.length) + ' طالب') +
  (S.groups.length ? `<button class="btn g w" style="margin-bottom:12px" data-act="timesSheet">⏰ مواعيد المجموعات</button>` + S.groups.map((g, i) => {
    const n = groupStudents(g.id).length, fee = has(g.fee) ? +g.fee : S.settings.fees[g.stage];
    return `<button class="row" style="animation-delay:${i * 35}ms" data-go="group" data-id="${g.id}"><div class="av" style="background:${gradOf(g)}">${ar(n)}</div>
      <div class="t"><b>${esc(g.name)}</b><small>${STAGES[g.stage].n} · ${(g.days || []).map(d => DAYS[d]).join(' و ') || 'من غير أيام'}${g.time ? ' · ⏰ ' + fmtTime(g.time) : ''}</small></div><span class="chip">${money(fee)}</span></button>`;
  }).join('') : empty('👥', 'لسه مفيش مجموعات', '<p>دوس ＋ وضيف أول مجموعة</p>')) + `<button class="fab" data-act="addGroup">${ic('plus')}</button>`;
// مواعيد كل المجموعات في مكان واحد
// الساعة وتحتها الأيام لكل مجموعة، ولو الميعاد جه على مجموعة تانية يتكتب تنبيه
ACT.timesSheet = () => openSheet(`<h3>⏰ مواعيد المجموعات</h3><p class="muted" style="margin-top:0">اختار الساعة والأيام لكل مجموعة · الحصة بتاخد <input id="durI" type="number" inputmode="numeric" value="${+S.settings.dur || 90}" style="width:72px;padding:4px 8px;display:inline-block"> دقيقة</p>` +
  S.groups.map(g => { const cl = weekClash(g);
    return `<div class="tsg"><div class="tsh"><div class="av" style="background:${gradOf(g)};width:30px;height:30px;border-radius:10px"></div><b>${esc(g.name)}</b><input type="time" data-tg="${g.id}" value="${esc(g.time || '')}">${g.time && (g.days || []).length ? `<a class="ib" target="_blank" rel="noopener" aria-label="حطها في التقويم كل أسبوع" href="${calLink('حصة ' + g.name, 'من برنامج طلابي', nextGroupDate(g, addDays(today(), -1)), g.time, +S.settings.dur || 90, 'FREQ=WEEKLY;BYDAY=' + g.days.map(d => BYDAY[d]).join(','))}">📅</a>` : ''}</div>
    <div class="dayc">${DAYS.map((d, i) => `<button data-act="tsDay" data-g="${g.id}" data-d="${i}" class="${(g.days || []).includes(i) ? 'on' : ''}">${d.replace(/^ال/, '')}</button>`).join('')}</div>
    ${cl.length ? `<p class="clash">⚠️ ${cl.map(([o, sd]) => sd.map(d => DAYS[d]).join(' و ') + ' الساعة ' + fmtTime(o.time) + ' عندك «' + esc(o.name) + '»').join(' · ')}</p>` : ''}</div>`; }).join('') +
  '<p class="muted" style="font-size:12.5px;margin:8px 2px 0">📅 = تحط حصص المجموعة في تقويم موبايلك كل أسبوع، والتقويم يفكّرك بيها</p><button class="btn w" style="margin-top:8px" data-act="sheetDone">تم ✓</button>',
  root => { root.querySelectorAll('[data-tg]').forEach(i => { i.onchange = () => { const g = grp(i.dataset.tg); if (g) { g.time = i.value; save(); ACT.timesSheet(); } }; });
    const du = root.querySelector('#durI'); du.onchange = () => { S.settings.dur = +du.value || 90; save(); ACT.timesSheet(); }; });
ACT.tsDay = a => { const g = grp(a.dataset.g), d = +a.dataset.d; g.days = (g.days || []).includes(d) ? g.days.filter(x => x !== d) : (g.days || []).concat(d).sort(); save(); ACT.timesSheet(); };
// حصة زيادة: يوم وساعة، والبرنامج يقول فوراً الميعاد فاضي ولا فيه مجموعة تانية
function extraCard(g) {
  const t = today(), L = S.extraSes.filter(e => e.gid === g.id && e.date >= t).sort((a, b) => (a.date + a.time) < (b.date + b.time) ? -1 : 1);
  return `<div class="card notes"><div class="nh"><b>➕ حصص زيادة</b><button class="btn sm g" data-act="exAdd" data-gid="${g.id}">${ic('plus')} حصة زيادة</button></div>${L.map(e => `<div class="nrow"><div class="t"><b>${e.date === t ? 'النهارده · ' : ''}${fmtDay(e.date)}</b><small>الساعة ${fmtTime(e.time)}</small></div><button class="ib" data-act="exDel" data-id="${e.id}" aria-label="إلغاء">${ic('x')}</button></div>`).join('')}</div>`;
}
ACT.exAdd = a => {
  const g = grp(a.dataset.gid);
  const chk = () => { const d = $('#exD').value, tm = $('#exT').value, el = $('#exChk'); if (!el) return; if (!d || !tm) { el.className = ''; el.innerHTML = ''; return; } const c = clashes(d, tm, g.id);
    el.className = 'clash' + (c.length ? '' : ' ok'); el.innerHTML = c.length ? '⚠️ ' + DAYS[dow(d)] + ' الساعة ' + fmtTime(tm) + ' عندك ' + c.map(o => '«' + esc(o.name) + '» ' + fmtTime(timeOn(o, d))).join(' و') : '✅ ' + DAYS[dow(d)] + ' الساعة ' + fmtTime(tm) + ' فاضي'; };
  openSheet(`<h3>➕ حصة زيادة لـ«${esc(g.name)}»</h3><label class="f">اليوم</label><input id="exD" type="date" value="${addDays(today(), 1)}"><label class="f">الساعة</label><input id="exT" type="time" value="${esc(g.time || '')}"><p id="exChk"></p>
    <div class="btns" style="margin-top:10px"><button class="btn" data-act="exSave">حفظ</button></div>`, root => { root.querySelector('#exD').oninput = chk; root.querySelector('#exT').oninput = chk; chk(); });
  ACT.exSave = () => { const d = $('#exD').value, tm = $('#exT').value; if (!d || !tm) return toast('اختار اليوم والساعة'); S.extraSes.push({ id: uid(), gid: g.id, date: d, time: tm }); save(); toast('➕ اتحطت حصة زيادة ' + fmtDay(d)); closeSheet(false, refresh); };
};
ACT.exDel = a => { S.extraSes = S.extraSes.filter(e => e.id !== a.dataset.id); save(); toast('اتلغت الحصة الزيادة'); refresh(); };
ACT.sheetDone = () => closeSheet(false, refresh);

SCREENS.group = p => {
  const g = grp(p.id); if (!g) return bar('المجموعة') + empty('🤷', 'المجموعة دي اتحذفت');
  const mk = p.mk || monthKey(today()), sts = groupStudents(g.id), ses = sessionsOf(g.id, mk), rows = sts.map(s => ({ s, t: stats(s.id, mk) }));
  const att = avg(rows.filter(r => r.t.n).map(r => r.t.att)), paid = sts.filter(s => { const f = feeOf(s); return !f || paidIn(s.id, mk) >= f; }).length;
  return bar(esc(g.name), STAGES[g.stage].n + ' · ' + ar(sts.length) + ' طالب', `<button class="ib" data-act="editGroup" data-id="${g.id}">${ic('edit')}</button>`) +
    `<div class="hero" style="background:${gradOf(g)};margin-top:4px"><div class="top"><div><h1>${esc(g.name)}</h1><p>${(g.days || []).map(d => DAYS[d]).join(' و ') || 'من غير أيام ثابتة'}${g.time ? ' · ⏰ ' + esc(g.time) : ''}</p></div></div>
    <div class="kpis"><div class="kpi"><b>${ar(sts.length)}</b><small>طالب</small></div><div class="kpi"><b>${ar(ses.length)}</b><small>حصة</small></div><div class="kpi"><b>${pct(att)}</b><small>حضور</small></div><div class="kpi"><b>${ar(paid)}</b><small>دفعوا</small></div></div></div>
    <div class="btns" style="margin-bottom:12px"><button class="btn" data-go="session" data-gid="${g.id}" data-date="${bestDate(g)}">${ic('check')} تحضير الحصة</button><button class="btn wa" data-go="msgs" data-gid="${g.id}">${ic('chat')} التقارير</button></div>
    ${notesCard(g.id)}${extraCard(g)}
    ${mnav(mk)}${rows.length ? payEye(p, sts) + `<button class="chip sxr" data-act="sexSheet" data-gid="${g.id}">👧👦 راجع البنات والولاد</button>` + (p.eye ? eyeLine(p, rows.filter(r => eyeOk(r.s, p)).map(r => r.s)) : '') + sexSplit(rows.filter(r => eyeOk(r.s, p)), (r, i) => `<div class="row" role="button" style="animation-delay:${Math.min(i, 15) * 25}ms" data-go="student" data-id="${r.s.id}">${avatar(r.s)}
      <div class="t"><b>${esc(r.s.name)}${regular(r.s.id, mk) ? ' 🔥' : ''}</b><small style="color:${lvlColor(r.t.lvl)}">${lvlName(r.t.lvl)} · حضور ${pct(r.t.att)} · ${ar(r.t.pts)} نقطة</small></div>
      <div style="display:flex;gap:3px">${r.t.list.slice(r.s.phone ? -2 : -3).map(({ x }) => smallChip(x.marks[r.s.id])).join('')}</div>${contactBtns(r.s, 1)}</div>`, r => r.s)
      : empty('🎒', 'مفيش طلاب في المجموعة دي', '<p>دوس ＋ وضيف الطلاب، أو دخّلهم من شيت الإكسل</p><button class="btn g" data-act="pickXlsx">' + ic('import') + ' استيراد شيت</button>')}
    <button class="fab" data-act="addStudent" data-gid="${g.id}">${ic('plus')}</button>`;
};

// مراجعة البنات والولاد: البرنامج بيخمّن من الاسم والمستر بيصحّح بدوسة
ACT.sexSheet = a => {
  const list = S.students.filter(s => s.gid === a.dataset.gid).sort(byName);
  openSheet(`<h3>👧👦 البنات والولاد</h3><p class="muted" style="margin-top:0">البرنامج خمّن من الاسم، صحّح اللي غلط فيه بدوسة</p>` + list.map(s =>
    `<div class="row" style="padding:7px 12px"><div class="t"><b>${esc(s.name)}</b></div><div class="seg sxt"><button data-act="setSex" data-id="${s.id}" data-v="f" class="${sexOf(s) === 'f' ? 'on' : ''}">👧</button><button data-act="setSex" data-id="${s.id}" data-v="m" class="${sexOf(s) !== 'f' ? 'on' : ''}">👦</button></div></div>`).join('') +
    `<button class="btn w" style="margin-top:8px" data-act="sheetDone">تم ✓</button>`);
};
ACT.setSex = a => { const s = stu(a.dataset.id); s.sex = a.dataset.v; save(); a.parentNode.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === a)); };
ACT.flipSex = a => { const s = stu(a.dataset.id); s.sex = sexOf(s) === 'f' ? 'm' : 'f'; save(); refresh(); toast(s.sex === 'f' ? '👧 اتعلّمت بنت' : '👦 اتعلّم ولد'); };

/* ---------- فكّرني: ملاحظات المجموعة للحصة الجاية ---------- */
function noteRow(n, showG) {
  const g = grp(n.gid) || { name: '' }, t = today();
  return `<div class="nrow${n.date < t ? ' old' : n.date === t ? ' now' : ''}"><div class="t"><b>${esc(n.text)}</b><small>${showG ? esc(g.name) + ' · ' : ''}${n.date === t ? 'النهارده' : (n.date < t ? 'فات ميعادها: ' : '') + fmtDay(n.date)}</small></div>
    <a class="ib" target="_blank" rel="noopener" href="${calLink('📌 ' + g.name + ': ' + n.text, 'تذكير من برنامج طلابي', n.date, '08:00', 120)}" aria-label="تنبيه في التقويم">⏰</a><button class="ib ok" data-act="noteDone" data-id="${n.id}" aria-label="اتعملت">✓</button></div>`;
}
function notesCard(gid, due) {
  const list = due ? notesDue(due, gid) : S.notes.filter(n => n.gid === gid && !n.done).sort((a, b) => a.date < b.date ? -1 : 1);
  if (due && !list.length) return `<button class="chip sxr" data-act="noteAdd" data-gid="${gid}">📌 فكّرني بحاجة الحصة الجاية</button>`;
  return `<div class="card notes${due ? ' now' : ''}"><div class="nh"><b>${due ? '📌 افتكر في الحصة دي' : '📌 فكّرني الحصة الجاية'}</b><button class="btn sm g" data-act="noteAdd" data-gid="${gid}">${ic('plus')} ملاحظة</button></div>
    ${list.length ? list.map(n => noteRow(n)).join('') : '<p class="muted" style="margin:8px 0 0;font-size:13.5px">اكتب أي حاجة قلتها للطلاب (امتحان، مراجعة…) وأنا أفكّرك بيها يوم الحصة</p>'}</div>`;
}
ACT.noteAdd = a => {
  const g = grp(a.dataset.gid), d = nextGroupDate(g);
  openSheet(`<h3>📌 فكّرني في «${esc(g.name)}»</h3><textarea id="nTxt" placeholder="مثلاً: امتحان على الدرس التاني · مراجعة الوحدة الأولى" style="min-height:90px"></textarea>
    <label class="f">يفكّرني يوم</label><input id="nDate" type="date" value="${d}"><p class="muted" style="font-size:13px;margin:6px 0 0">اخترت لوحدي الحصة الجاية: ${fmtDay(d)}</p>
    <div class="btns" style="margin-top:14px"><button class="btn" data-act="noteSave">حفظ</button></div>`, () => setTimeout(() => { const x = $('#nTxt'); if (x) x.focus(); }, 300));
  ACT.noteSave = () => { const text = $('#nTxt').value.trim(), dd = $('#nDate').value || d; if (!text) return toast('اكتب الملاحظة'); S.notes.push({ id: uid(), gid: g.id, date: dd, text, done: 0, at: today() }); save(); toast('📌 هفكّرك يوم ' + fmtDay(dd)); closeSheet(false, refresh); };
};
ACT.noteDone = a => { const n = S.notes.find(x => x.id === a.dataset.id); if (!n) return; n.done = today(); save(); ding(880); toast('✓ تمام، اتعملت'); refresh(); };

ACT.addGroup = () => groupForm(null);
ACT.editGroup = a => groupForm(grp(a.dataset.id));
function groupForm(g) {
  const v = g || { name: '', stage: 'p', days: [], time: '', color: S.groups.length % PALETTE.length, fee: null };
  const st = { stage: v.stage, days: [...(v.days || [])], color: v.color || 0 };
  openSheet(`<h3>${g ? 'تعديل المجموعة' : 'مجموعة جديدة ✨'}</h3>
    <label class="f">اسم المجموعة</label><input id="gName" value="${esc(v.name)}" placeholder="مثلاً: تالتة إعدادي بنات">
    <label class="f">المرحلة</label><div class="seg" id="gStage">${Object.entries(STAGES).map(([k, s]) => `<button data-k="${k}" class="${st.stage === k ? 'on' : ''}">${s.n}</button>`).join('')}</div>
    <label class="f">أيام الحصة</label><div class="dayc" id="gDays">${DAYS.map((d, i) => `<button data-d="${i}" class="${st.days.includes(i) ? 'on' : ''}">${d}</button>`).join('')}</div>
    <label class="f">الميعاد</label><input id="gTime" type="time" value="${esc(v.time)}">
    <label class="f">سعر مخصوص للشهر (سيبه فاضي = سعر المرحلة)</label><input id="gFee" type="number" inputmode="numeric" value="${has(v.fee) ? v.fee : ''}">
    <label class="f">لون المجموعة</label><div class="colors" id="gCol">${PALETTE.map((p, i) => `<button data-c="${i}" class="${st.color === i ? 'on' : ''}" style="background:linear-gradient(135deg,${p[0]},${p[1]})"></button>`).join('')}</div>
    <div class="btns" style="margin-top:18px"><button class="btn" data-act="saveGroup">حفظ</button>${g ? `<button class="btn bad" data-act="delGroup">حذف</button>` : ''}</div>`, root => {
    root.querySelector('#gStage').onclick = e => { const b = e.target.closest('button'); if (!b) return; st.stage = b.dataset.k; root.querySelectorAll('#gStage button').forEach(x => x.classList.toggle('on', x === b)); };
    root.querySelector('#gDays').onclick = e => { const b = e.target.closest('button'); if (!b) return; const d = +b.dataset.d; st.days = st.days.includes(d) ? st.days.filter(x => x !== d) : st.days.concat(d); b.classList.toggle('on'); };
    root.querySelector('#gCol').onclick = e => { const b = e.target.closest('button'); if (!b) return; st.color = +b.dataset.c; root.querySelectorAll('#gCol button').forEach(x => x.classList.toggle('on', x === b)); };
  });
  ACT.saveGroup = () => {
    const name = $('#gName').value.trim(); if (!name) return toast('اكتب اسم المجموعة');
    const o = g || { id: uid() }, fee = $('#gFee').value.trim();
    Object.assign(o, { name, stage: st.stage, days: st.days.sort(), time: $('#gTime').value, color: st.color, fee: fee === '' ? null : +fee });
    if (!g) S.groups.push(o); save();
    toast(g ? 'اتحفظ ✓' : 'المجموعة اتعملت 🎉');
    closeSheet(false, () => g ? refresh() : go('group', { id: o.id }));
  };
  ACT.delGroup = () => closeSheet(false, () => ask('حذف المجموعة؟', `هيتمسح «${esc(g.name)}» و${ar(groupStudents(g.id).length)} طالب بكل حصصهم وفلوسهم.`, 'احذف نهائي', () => {
    groupStudents(g.id).forEach(removeStudent);
    S.groups = S.groups.filter(x => x !== g); S.sessions = S.sessions.filter(x => x.gid !== g.id); S.notes = S.notes.filter(n => n.gid !== g.id); S.extraSes = S.extraSes.filter(e => e.gid !== g.id);
    save(); toast('اتحذفت'); cur().s === 'group' ? back() : refresh();
  }, true));
}

/* ---------- الطلاب ---------- */
const KINDS = [['', 'الكل'], ['f', '👧 بنات'], ['m', '👦 ولاد'], ['today', '📅 عندهم حصة النهارده'], ['nophone', '☎️ مفيش رقم']];
SCREENS.students = p => {
  MOUNT = () => { const i = $('#q'); i.value = p.q || ''; i.oninput = () => { p.q = i.value; $('#slist').innerHTML = studentRows(p); }; };
  // العدد على كل فلتر: لو دوست عليه هيطلعلك كام طالب (مع باقي الفلاتر اللي مختارها)
  const cnt = o => `<small>${ar(studentList(Object.assign({}, p, { q: '' }, o)).length)}</small>`;
  return bar('الطلاب', ar(S.students.length) + ' طالب') + `<div class="search">${ic('search')}<input id="q" placeholder="دوّر باسم الطالب أو رقم التليفون" autocomplete="off"></div>
    <div class="chips">${[['', 'الكل'], ...S.groups.map(g => [g.id, g.name])].map(([id, n]) => `<button class="chip ${(p.f || '') === id ? 'on' : ''}" data-act="sfilter" data-f="${id}">${esc(n)} ${cnt({ f: id })}</button>`).join('')}</div>
    <div class="chips">${KINDS.map(([k, t]) => `<button class="chip ${(p.k || '') === k ? 'on' : ''}" data-act="skind" data-k="${k}">${t} ${cnt({ k })}</button>`).join('')}</div>${payEye(p, studentList(Object.assign({}, p, { q: '', eye: '' })))}
    <div id="slist">${studentRows(p)}</div><button class="fab" data-act="addStudent" data-gid="${p.f || ''}">${ic('plus')}</button>`;
};
ACT.sfilter = a => { cur().p.f = a.dataset.f; refresh(); };
ACT.skind = a => { cur().p.k = a.dataset.k; refresh(); };
// زرار العين 👁: الكل ← ما دفعوش ← دفعوا، وجنبه الشهور (الشهر ده متعلّم لوحده)
const eyeMonths = p => (p.ms || monthKey(today())).split(',').filter(Boolean);
function payEye(p, pool) {
  const ms = eyeMonths(p), opts = []; for (let k = S.settings.startMonth, i = 0; k <= monthKey(today()) && i < 24; i++, k = addMonth(k, 1)) opts.push(k);
  const n = pool ? ` <small>${ar(pool.filter(s => eyeOk(s, p)).length)}</small>` : '';
  return `<div class="chips"><button class="chip eye${p.eye ? ' on' : ''}" data-act="eyeCycle">${{ '': '👁 الكل', no: '👁 ما دفعوش', yes: '👁 دفعوا' }[p.eye || '']}${n}</button>${opts.map(k => `<button class="chip${ms.includes(k) ? ' on' : ''}" data-act="eyeMonth" data-k="${k}">${MONTHS[+k.slice(5) - 1]}</button>`).join('')}</div>`;
}
// سطر فوق القايمة: كام واحد ما دفعش (وفاضل كام) أو كام واحد دفع (ودفعوا كام)
function eyeLine(p, list) {
  const ms = eyeMonths(p), mt = ms.map(k => MONTHS[+k.slice(5) - 1]).join(' و '), n = nOf(list.length, 'طالب', 'طلاب');
  let sum = 0; list.forEach(s => ms.forEach(k => { const m = monthState(s, k); if (p.eye === 'no') { if (['late', 'now', 'part', 'soon'].includes(m.s)) sum += Math.max(0, m.fee - m.paid); } else sum += m.paid; }));
  return p.eye === 'no' ? cntLine(`<b class="bad">⏳ ${n} ما دفعوش ${mt}</b>`, sum ? 'فاضل ' + secret(sum) : '') : cntLine(`<b class="ok">✅ ${n} دفعوا ${mt}</b>`, sum ? 'دفعوا ' + secret(sum) : '');
}
function eyeOk(s, p) {
  if (!p || !p.eye) return true; const st = eyeMonths(p).map(k => monthState(s, k).s), un = st.some(x => ['late', 'now', 'part', 'soon'].includes(x));
  return p.eye === 'no' ? un : !un && st.some(x => ['paid', 'ex', 'free'].includes(x));
}
ACT.eyeCycle = () => { const p = cur().p; p.eye = { '': 'no', no: 'yes', yes: '' }[p.eye || '']; refresh(); };
ACT.eyeMonth = a => { const p = cur().p, ms = eyeMonths(p), i = ms.indexOf(a.dataset.k); if (i >= 0) { if (ms.length > 1) ms.splice(i, 1); } else ms.push(a.dataset.k); p.ms = ms.sort().join(','); refresh(); };
const hasToday = (s, t = today()) => { const g = grp(s.gid); return !!g && (isGroupDay(g, t) || !!sessionOn(g.id, t)); };
const KF = { f: s => sexOf(s) === 'f', m: s => sexOf(s) !== 'f', today: s => hasToday(s), nophone: s => !s.phone };
function studentList(p) {
  const q = norm(p.q), qd = (p.q || '').replace(/\D/g, '').replace(/^0/, ''), kf = KF[p.k] || (() => true);
  return S.students.filter(s => (!p.f || s.gid === p.f) && kf(s) && eyeOk(s, p) && (!q || norm(s.name).includes(q) || (qd.length > 3 && (s.phone || '').includes(qd)))).sort(byName);
}
function studentRows(p) {
  const list = studentList(p);
  if (!list.length) return p.lim ? '<p class="muted c" style="margin:6px 0 14px">مفيش طالب بالاسم ده</p>' : empty('🔍', 'مفيش نتايج');
  const g0 = p.f && grp(p.f), kt = p.k && (KINDS.find(k => k[0] === p.k) || [])[1];
  return (p.lim ? '' : p.eye ? eyeLine(p, list) : cntLine(`<b>👥 ${nOf(list.length, 'طالب', 'طلاب')}</b>`, g0 ? esc(g0.name) : '', kt || '', p.q ? '🔍 ' + esc(p.q) : '')) + list.slice(0, p.lim || 400).map((s, i) => { const g = grp(s.gid), o = owedTotal(s);
    return `<div class="row" role="button" style="animation-delay:${Math.min(i, 12) * 20}ms" data-go="student" data-id="${s.id}">${avatar(s)}<div class="t"><b>${esc(s.name)}${hasToday(s) ? ' <span class="tday">النهارده</span>' : ''}</b><small>${esc(g ? g.name : '')} · ${s.phone ? showPhone(s.phone) : '<span class="bad">مفيش رقم</span>'}</small></div>${o ? `<span class="chip" style="background:#ffe4e6;color:#be123c">${money(o)}</span>` : ''}${contactBtns(s, 1)}</div>`;
  }).join('');
}

ACT.addStudent = a => studentForm(null, a.dataset.gid || (S.groups[0] || {}).id);
ACT.editStudent = a => studentForm(stu(a.dataset.id));
function studentForm(s, gid) {
  if (!S.groups.length) return toast('اعمل مجموعة الأول');
  const v = s || { name: '', phone: '', gid, fee: null, note: '' };
  const st = { mode: !has(v.fee) ? 'n' : +v.fee === 0 ? 'z' : 'c', sx: s ? sexOf(s) : null };
  openSheet(`<h3>${s ? 'تعديل بيانات الطالب' : 'طالب جديد 🎒'}</h3>
    <label class="f">اسم الطالب</label><input id="sName" value="${esc(v.name)}" placeholder="الاسم">
    <label class="f">رقم ولي الأمر</label><input id="sPhone" type="tel" inputmode="tel" value="${esc(showPhone(v.phone))}" placeholder="01xxxxxxxxx">
    <label class="f">المجموعة</label><select id="sGroup">${S.groups.map(g => `<option value="${g.id}" ${g.id === v.gid ? 'selected' : ''}>${esc(g.name)}</option>`).join('')}</select>
    <label class="f">تاريخ الانضمام (جه من إمتى)</label><input id="sJoin" type="date" value="${esc(v.joined || today())}">
    <label class="f">النوع ${s ? '' : '<small>(لو سبته البرنامج هيعرف من الاسم)</small>'}</label><div class="seg" id="sSex"><button data-x="f" class="${st.sx === 'f' ? 'on' : ''}">👧 بنت</button><button data-x="m" class="${st.sx === 'm' ? 'on' : ''}">👦 ولد</button></div>
    <label class="f">الاشتراك</label><div class="seg" id="sFeeM"><button data-m="n" class="${st.mode === 'n' ? 'on' : ''}">عادي</button><button data-m="c" class="${st.mode === 'c' ? 'on' : ''}">سعر مخصوص</button><button data-m="z" class="${st.mode === 'z' ? 'on' : ''}">معفي</button></div>
    <input id="sFee" type="number" inputmode="numeric" placeholder="السعر في الشهر" value="${st.mode === 'c' ? v.fee : ''}" style="margin-top:8px;${st.mode === 'c' ? '' : 'display:none'}">
    <label class="f">ملاحظات</label><input id="sNote" value="${esc(v.note)}" placeholder="أي ملاحظة">
    <div class="btns" style="margin-top:18px"><button class="btn" data-act="saveStudent">حفظ</button></div>
    ${s ? `<button class="btn bad w" style="margin-top:22px" data-act="delStudent">${ic('trash')} امسح الطالب</button>` : ''}`, root => {
    root.querySelector('#sFeeM').onclick = e => { const b = e.target.closest('button'); if (!b) return; st.mode = b.dataset.m; root.querySelectorAll('#sFeeM button').forEach(x => x.classList.toggle('on', x === b)); $('#sFee').style.display = st.mode === 'c' ? '' : 'none'; };
    root.querySelector('#sSex').onclick = e => { const b = e.target.closest('button'); if (!b) return; st.sx = b.dataset.x; root.querySelectorAll('#sSex button').forEach(x => x.classList.toggle('on', x === b)); };
    if (!s) setTimeout(() => $('#sName').focus(), 350);
  });
  ACT.saveStudent = () => {
    const name = $('#sName').value.replace(/\s+/g, ' ').trim(); if (!name) return toast('اكتب اسم الطالب');
    const o = s || { id: uid(), joined: today(), added: today() }, fee = st.mode === 'n' ? null : st.mode === 'z' ? 0 : +$('#sFee').value || 0;
    const oldPh = s ? s.phone : '', wasSms = !!(s && s.noWa);
    Object.assign(o, { name, phone: normPhone($('#sPhone').value), gid: $('#sGroup').value, fee, note: $('#sNote').value.trim() }); if (st.sx) o.sex = st.sx; o.joined = $('#sJoin').value || o.joined || today();
    if (!s) S.students.push(o); save();
    toast(s ? 'اتحفظ ✓' : 'الطالب اتضاف 🎉');
    // الرقم اتغيّر وكان الطالب متعلّم إنه مالوش واتساب: نسأل المستر الرقم الجديد عليه واتساب ولا لأ
    const phChanged = wasSms && o.phone && o.phone !== oldPh;
    closeSheet(false, () => { refresh(); if (phChanged) setTimeout(() => ask('📱 الرقم اتغيّر', `<b>«${esc(o.name)}»</b> كان متعلّم إن رقمه <b>مالوش واتساب</b> 📵، فرسايله بتروح رسالة نصية.<br><br>الرقم الجديد <b>${esc(showPhone(o.phone))}</b> عليه واتساب؟`, '💬 أيوه، عليه واتساب', () => { o.noWa = false; save(); refresh(); toast('💬 رسايله هتروح واتساب من دلوقتي'); }), 250); });
  };
  ACT.delStudent = () => closeSheet(false, () => ask('🗑️ متأكد تمسح الطالب؟', `هيتمسح <b>«${esc(s.name)}»</b> من البرنامج خالص: حضوره وغيابه ودرجاته وفلوسه وملاحظاته، وربطه بإخواته.<br><br>💰 الفلوس اللي دفعها هتتشال كمان من أرقام «الحساب».<br>☁️ لو مسحته بالغلط تقدر ترجّعه من نسخة الدرايف.`, '🗑️ أيوه امسحه', () => {
    removeStudent(s); save(); toast('🗑️ اتمسح ' + s.name); ['student', 'record'].includes(cur().s) ? back() : refresh();
  }, true));
}

/* ---------- صفحة الطالب ---------- */
function payBtn(st, mk) {
  const fee = feeOf(st), paid = paidIn(st.id, mk);
  if (!fee) return '<span class="chip">معفي 🎁</span>';
  if (paid >= fee) return `<button class="btn sm ok" data-act="togglePay" data-id="${st.id}" data-mk="${mk}">✓ دفع ${ar(fee)}</button>`;
  return `<button class="btn sm" data-act="togglePay" data-id="${st.id}" data-mk="${mk}">${paid ? 'كمّل ' + ar(fee - paid) : 'دفع ' + ar(fee)}</button>`;
}
ACT.togglePay = a => {
  const st = stu(a.dataset.id), mk = a.dataset.mk, fee = feeOf(st), paid = paidIn(st.id, mk);
  if (paid >= fee) return ask('إلغاء الدفع؟', `هيتشال دفع ${monthName(mk)} بتاع ${esc(st.name)}`, 'إلغاء الدفع', () => { unpay(st.id, mk); refresh(); toast('اتلغى'); }, true);
  payFull(st.id, mk); coin(a, '+' + ar(fee - paid)); ding(1046); toast('💰 اتسجل الدفع'); setTimeout(() => { refresh(); offerSibs(st.id, mk); }, 250);
};
SCREENS.student = p => {
  const st = stu(p.id); if (!st) return bar('الطالب') + empty('🤷', 'الطالب ده اتحذف');
  const mk = p.mk || monthKey(today()), t = stats(st.id, mk), g = grp(st.gid), rk = ranking(st.gid, mk), pos = rk.findIndex(r => r.s.id === st.id), imp = improve(st.id, mk), girl = sexOf(st) === 'f';
  MOUNT = () => { const n = $('#mnote'); if (n) n.onchange = () => { st.mnote = st.mnote || {}; const v = n.value.trim(); if (v) st.mnote[mk] = v; else delete st.mnote[mk]; save(); toast('الملاحظة اتحفظت ✓'); }; };
  return bar(esc(st.name), esc(g ? g.name : ''), `<button class="ib" data-act="editStudent" data-id="${st.id}">${ic('edit')}</button>`) +
    `<div class="card c up" style="padding-top:20px">${avatar(st, 1)}
    <h2 style="margin:10px 0 0;font-weight:900">${esc(st.name)}</h2><p class="muted" style="margin:0">${esc(g ? g.name : '')}${st.phone ? ' · ' + showPhone(st.phone) : ''}${st.note ? ' · ' + esc(st.note) : ''}</p>${joinedTxt(st) ? `<p class="muted" style="margin:3px 0 0;font-size:13px">📅 ${joinedTxt(st)}</p>` : ''}
    <div class="bdg"><button class="chip" data-act="flipSex" data-id="${st.id}">${girl ? '👧 بنت' : '👦 ولد'}</button>${regular(st.id, mk) ? '<span class="chip">🔥 منتظم</span>' : ''}${imp != null && imp >= .3 ? '<span class="chip">🌟 اتحسّن</span>' : ''}${t.late ? `<span class="chip">⏰ اتأخر ${ar(t.late)}</span>` : ''}${t.exc ? `<span class="chip">🙏 غاب بعذر ${ar(t.exc)}</span>` : ''}</div>
    ${st.phone ? `<div class="btns" style="margin-top:12px"><a class="btn sm g" href="tel:+${st.phone}">${ic('phone')} اتصال</a><a class="btn sm wa" href="https://wa.me/${st.phone}" target="_blank" rel="noopener">${ic('chat')} واتساب</a></div>` : `<p class="muted">مفيش رقم ولي أمر — <button class="chip" data-act="editStudent" data-id="${st.id}">ضيفه</button></p>`}</div>
    <button class="btn w recb up" data-go="record" data-id="${st.id}">📋 السجل <small>كل الحصص اللي حضرها وغابها ومستواه ودرجاته</small></button>
    ${sibsCard(st)}
    ${mnav(mk)}<div class="stats">
    <div class="stat"><i>📅</i><b>${pct(t.att)}</b><small>الحضور ${ar(t.pres)} من ${ar(t.n)}</small></div>
    <div class="stat" style="animation-delay:.05s"><i>⭐</i><b style="color:${lvlColor(t.lvl)}">${lvlName(t.lvl)}</b><small>المستوى</small></div>
    <div class="stat" style="animation-delay:.1s"><i>📝</i><b>${pct(t.hw)}</b><small>الواجب</small></div>
    <div class="stat" style="animation-delay:.15s"><i>🏆</i><b>${ar(t.pts)}</b><small>نقطة${pos >= 0 ? ' · الـ' + ar(pos + 1) + (girl ? ' في مجموعتها' : ' في مجموعته') : ''}</small></div></div>
    ${t.seq.length > 1 ? `<div class="card"><b>منحنى المستوى</b>${spark(t.seq, 320, 74)}</div>` : ''}
    <div class="card"><b>حصص ${monthName(mk)}</b><div class="tl" style="margin-top:10px">${t.list.map(({ x }) => `<div class="d">${smallChip(x.marks[st.id])}${ar(pdate(x.date).getDate())}/${ar(pdate(x.date).getMonth() + 1)}</div>`).join('') || '<span class="muted">مفيش حصص متسجلة الشهر ده</span>'}</div></div>
    <div class="sec">💰 الفلوس</div>${moneyCard(st)}<div class="card"><b>سجل الدفع</b><div style="margin-top:10px">${histRows(st)}</div></div>
    <div class="card"><b>📝 ملاحظة لولي الأمر في تقرير ${monthName(mk)}</b><textarea id="mnote" placeholder="مثلاً: محتاج يركّز في الخرائط شوية" style="margin-top:10px;min-height:76px">${esc((st.mnote || {})[mk] || '')}</textarea><small class="muted">بتظهر في آخر تقرير الشهر اللي بيتبعت لولي الأمر</small></div>
    <div class="btns"><button class="btn wa" data-act="sendReport" data-id="${st.id}" data-mk="${mk}">${ic('send')} ابعت تقرير الشهر</button></div>
    <button class="btn bad w" style="margin-top:26px" data-act="delStuPage" data-id="${st.id}">${ic('trash')} امسح الطالب</button>`;
};
// المسح من صفحة الطالب نفسها (نفس التأكيد بتاع شاشة التعديل)
ACT.delStuPage = a => { const s = stu(a.dataset.id); if (!s) return; ask('🗑️ متأكد تمسح الطالب؟', `هيتمسح <b>«${esc(s.name)}»</b> من البرنامج خالص: حضوره وغيابه ودرجاته وفلوسه وملاحظاته، وربطه بإخواته.<br><br>💰 الفلوس اللي دفعها هتتشال كمان من أرقام «الحساب».<br>☁️ لو مسحته بالغلط تقدر ترجّعه من نسخة الدرايف.`, '🗑️ أيوه امسحه', () => {
  removeStudent(s); save(); toast('🗑️ اتمسح ' + s.name); ['student', 'record'].includes(cur().s) ? back() : refresh();
}, true); };

/* ---------- السجل: كل حصص الطالب (حضر إمتى وغاب إمتى ومستواه ودرجاته) ويتبعت لولي الأمر ---------- */
SCREENS.record = p => {
  const st = stu(p.id); if (!st) return bar('السجل') + empty('🤷', 'الطالب ده اتحذف');
  const all = p.r === 'all', mk = p.mk || monthKey(today()), t = stats(st.id, all ? null : mk), girl = sexOf(st) === 'f';
  const rows = t.list.slice().reverse(); // الأحدث فوق
  const F = { '': () => true, p: r => r.k.att === 'p' || r.k.att === 'x', a: r => r.k.att === 'a', e: r => r.k.att === 'e' }, f = F[p.v] ? p.v || '' : '', shown = rows.filter(F[f]);
  const ex = rows.filter(({ x, k }) => k.att === 'x' && x.max && has(x.scores[st.id])).map(({ x }) => +x.scores[st.id] / x.max), qs = rows.map(({ x }) => qzOf(x, st.id)).filter(q => q && q.max).map(q => q.v / q.max);
  const ab = rows.filter(F.a), dm = d => ar(pdate(d).getDate()) + '/' + ar(pdate(d).getMonth() + 1);
  const line = ({ x, k }) => { const q = qzOf(x, st.id), sc = k.att === 'x' && x.max && has(x.scores[st.id]);
    return `<div class="row rec"><span class="code on" style="background:${k.color}">${esc(k.c)}</span><div class="t"><b>${fmtDay(x.date)}${x.date === today() ? ' · النهارده' : ''}</b><small>${esc(k.name)}${x.lesson ? ' · 📖 ' + esc(x.lesson) : ''}${x.late && x.late[st.id] ? ' · <span class="lt">⏰ اتأخر</span>' : ''}</small></div>${sc ? `<span class="chip">📝 ${ar(x.scores[st.id])}/${ar(x.max)}</span>` : ''}${q ? `<span class="chip">🎯 ${ar(q.v)}/${ar(q.max)}${q.max ? ' (' + ar(Math.round(q.v / q.max * 100)) + '٪)' : ''}</span>` : ''}${st.phone ? `<button class="chip" data-act="sendLes" data-id="${st.id}" data-date="${x.date}" aria-label="ابعت تقرير الحصة">📲</button>` : ''}</div>`; };
  // في «من الأول»: الحصص متقسمة بالشهر
  let body = '', last = '';
  shown.forEach(r => { const k = monthKey(r.x.date); if (all && k !== last) { const m = stats(st.id, k); body += `<div class="sx">${monthName(k)} <small>حضر ${ar(m.pres)} من ${ar(m.n)}${m.abs ? ' · غاب ' + ar(m.abs) : ''}</small></div>`; last = k; } body += line(r); });
  return bar('📋 السجل', esc(st.name)) +
    `<div class="seg" style="margin-bottom:10px"><button class="${all ? '' : 'on'}" data-act="recR" data-v="">📅 شهر شهر</button><button class="${all ? 'on' : ''}" data-act="recR" data-v="all">🗂️ من أول ما بدأ</button></div>
    ${all ? '' : mnav(mk)}<div class="stats">
    <div class="stat"><i>✅</i><b>${ar(t.pres)} <small>من ${ar(t.n)}</small></b><small>${girl ? 'حضرت' : 'حضر'} · ${pct(t.att)}</small></div>
    <div class="stat" style="animation-delay:.05s"><i>❌</i><b class="${t.abs ? 'bad' : ''}">${ar(t.abs)}</b><small>${girl ? 'غابت' : 'غاب'}${t.exc ? ' · بعذر ' + ar(t.exc) : ''}${t.late ? ' · اتأخر ' + ar(t.late) : ''}</small></div>
    <div class="stat" style="animation-delay:.1s"><i>⭐</i><b style="color:${lvlColor(t.lvl)}">${lvlName(t.lvl)}</b><small>المستوى · الواجب ${pct(t.hw)}</small></div>
    <div class="stat" style="animation-delay:.15s"><i>🎯</i><b>${qs.length || ex.length ? pct(avg(qs.concat(ex))) : '—'}</b><small>${qs.length ? 'الأسئلة ' + ar(qs.length) : ''}${qs.length && ex.length ? ' · ' : ''}${ex.length ? 'الامتحانات ' + ar(ex.length) : ''}${qs.length || ex.length ? '' : 'مفيش درجات لسه'}</small></div></div>
    ${ab.length ? `<div class="card abd"><b>❌ ${girl ? 'غابت' : 'غاب'} ${nOf(ab.length, 'حصة', 'حصص')}</b><p>${ab.map(r => DAYS[dow(r.x.date)] + ' ' + dm(r.x.date)).join(' · ')}</p></div>` : ''}
    <div class="btns" style="margin-bottom:12px"><button class="btn wa" data-act="sendRec" data-id="${st.id}" data-r="${all ? 'all' : ''}" data-mk="${mk}">${ic('send')} ابعت ${all ? 'السجل كله' : 'تقرير ' + MONTHS[+mk.slice(5) - 1]} لولي الأمر</button>${all ? '' : `<button class="btn g" data-go="msgs" data-type="rep" data-ds="all" data-mk="${mk}" data-gid="${st.gid}">📨 للمجموعة كلها</button>`}</div>
    <div class="chips">${[['', 'الكل'], ['p', '✅ حضر'], ['a', '❌ غاب'], ['e', '🙏 بعذر']].filter(([v]) => v !== 'e' || t.exc).map(([v, n]) => `<button class="chip ${f === v ? 'on' : ''}" data-act="recV" data-v="${v}">${n} <small>${ar(rows.filter(F[v]).length)}</small></button>`).join('')}</div>
    ${body || empty('📭', rows.length ? 'مفيش حصص بالشكل ده' : all ? 'لسه مفيش حصص متسجلة' : 'مفيش حصص متسجلة في ' + monthName(mk))}`;
};
// تقرير حصة واحدة لولي الأمر: نفس نص ونافذة رسايل أولياء الأمور (sessionsText + msgSheet) ونفس علامة «اتبعت»
ACT.sendLes = a => { const st = stu(a.dataset.id); if (!st) return; msgSheet(st, sessionsText(st.id, [a.dataset.date]), 'r' + a.dataset.date); };
ACT.recR = a => { const p = cur().p; p.r = a.dataset.v; p.v = ''; refresh(); };
ACT.recV = a => { cur().p.v = a.dataset.v; refresh(); };
ACT.sendRec = a => { const st = stu(a.dataset.id); if (!st) return; if (a.dataset.r === 'all') msgSheet(st, recordText(st.id), 'g' + today()); else msgSheet(st, reportText(st.id, a.dataset.mk), 'r' + a.dataset.mk); };

/* ---------- الإخوات ---------- */
function sibsCard(st) {
  const L = sibs(st);
  return `<div class="card notes"><div class="nh"><b>👨‍👩‍👧 الإخوات</b><button class="btn sm g" data-act="sibAdd" data-id="${st.id}">${ic('plus')} اربط أخ/أخت</button></div>${L.length ? L.map(s =>
    `<div class="nrow"><div class="t" data-go="student" data-id="${s.id}"><b>${esc(s.name)}</b><small>${esc((grp(s.gid) || {}).name || '')}</small></div><button class="ib" data-act="sibDel" data-id="${s.id}" aria-label="فك الربط">${ic('x')}</button></div>`).join('')
    : '<p class="muted" style="margin:8px 0 0;font-size:13.5px">لو ليه إخوات عندك اربطهم، وتدفع للكل بدوسة واحدة</p>'}</div>`;
}
ACT.sibAdd = a => {
  const st = stu(a.dataset.id);
  const rows = q => { const n = norm(q), L = S.students.filter(s => s !== st && (!st.fam || s.fam !== st.fam) && (n ? norm(s.name).includes(n) : st.phone && s.phone === st.phone)).sort(byName).slice(0, 8);
    return L.length ? L.map(s => `<button class="row" data-act="sibPick" data-a="${st.id}" data-b="${s.id}">${avatar(s, 0, 1)}<div class="t"><b>${esc(s.name)}</b><small>${esc((grp(s.gid) || {}).name || '')}${st.phone && s.phone === st.phone ? ' · نفس رقم ولي الأمر 👍' : ''}</small></div></button>`).join('')
      : `<p class="muted c">${n ? 'مفيش طالب بالاسم ده' : 'اكتب اسم الأخ أو الأخت'}</p>`; };
  openSheet(`<h3>اربط إخوات ${esc(st.name)}</h3><div class="search">${ic('search')}<input id="sbq" placeholder="اكتب اسم الأخ أو الأخت" autocomplete="off"></div><div id="sbl">${rows('')}</div>`,
    root => { const i = root.querySelector('#sbq'); i.oninput = () => { root.querySelector('#sbl').innerHTML = rows(i.value); }; });
};
ACT.sibPick = a => { linkSibs(stu(a.dataset.a), stu(a.dataset.b)); toast('👨‍👩‍👧 اتربطوا إخوات'); closeSheet(false, refresh); };
ACT.sibDel = a => { unlinkSib(stu(a.dataset.id)); toast('اتفك الربط'); refresh(); };

/* ---------- إرسال رسالة لولي الأمر ---------- */
function msgSheet(st, text, key) {
  openSheet(`<h3>رسالة لولي أمر ${esc(st.name)}</h3><div class="msgbox">${esc(text)}</div>
    <div class="btns" style="margin-top:12px">${st.phone ? `<a class="btn wa" href="${waLink(st.phone, text)}" target="_blank" rel="noopener" data-act="markSent" data-id="${st.id}" data-k="${key}">${ic('chat')} واتساب</a><a class="btn g" href="${smsLink(st.phone, text)}" data-act="markSent" data-id="${st.id}" data-k="${key}">${ic('sms')} رسالة نصية</a>` : '<p class="bad b9" style="width:100%">مفيش رقم ولي أمر للطالب ده</p>'}<button class="btn g" data-act="copyMsg">نسخ</button></div>`);
  ACT.copyMsg = () => { try { navigator.clipboard.writeText(text).then(() => toast('اتنسخت ✓'), () => toast('مقدرتش أنسخ')); } catch (e) { toast('مقدرتش أنسخ'); } };
}
ACT.markSent = a => { S.sent[a.dataset.k + ':' + a.dataset.id] = Date.now(); save(); };
ACT.sendReport = a => { const st = stu(a.dataset.id), mk = a.dataset.mk || monthKey(today()); msgSheet(st, reportText(st.id, mk), 'r' + mk); };

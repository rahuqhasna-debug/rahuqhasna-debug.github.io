/* © 2026 مستر شريف حشيش — جميع الحقوق محفوظة. ممنوع النسخ أو التعديل أو إعادة الاستخدام أو النشر بدون إذن كتابي من مستر شريف حشيش. */
/* طلابي — الفلوس ولوحة الشرف والإحصائيات والرسايل */
'use strict';
// شرايح المجموعات — ولو اتبعت cnt بيتكتب جنب كل مجموعة العدد اللي فيها
const filterChips = (p, act = 'pfilter', cnt) => `<div class="chips">${[['', 'الكل'], ...S.groups.map(g => [g.id, g.name])].map(([id, n]) => `<button class="chip ${(p.f || '') === id ? 'on' : ''}" data-act="${act}" data-f="${id}">${esc(n)}${cnt && !(id === '' && nHide()) ? ' <small>' + ar(cnt(id)) + '</small>' : ''}</button>`).join('')}</div>`;
ACT.pfilter = a => { cur().p.f = a.dataset.f; refresh(); };
ACT.pshow = a => { cur().p.show = a.dataset.v; refresh(); };

/* ---------- الفلوس ---------- */
SCREENS.money = p => {
  const mk = p.mk || feeCur(), show = p.show || 'all', cm = feeCur();
  const base = S.students.filter(s => (!p.f || s.gid === p.f) && (!p.sx || sexOf(s) === p.sx));
  const ms = new Map(base.map(s => [s.id, monthState(s, mk).s])), sOf = s => ms.get(s.id);
  const T = { all: () => true, no: s => ['now', 'late', 'part', 'soon'].includes(sOf(s)), late: s => owed(s).some(x => x.k < cm), paid: s => sOf(s) === 'paid', ex: s => ['free', 'ex'].includes(sOf(s)) };
  const due = base.filter(s => !['pre', 'free', 'ex'].includes(sOf(s))), exp = due.reduce((a, s) => a + feeOf(s), 0), got = due.reduce((a, s) => a + Math.min(paidIn(s.id, mk), feeOf(s)), 0), nPaid = due.filter(s => sOf(s) === 'paid').length;
  const list = base.filter(T[show] || T.all).sort(byName), owing = base.map(owedTotal).filter(t => t > 0), mn = MONTHS[+mk.slice(5) - 1];
  MOUNT = () => { const q = $('#mq'); if (q) q.oninput = () => filterRows(q.value, '#ml .mcard'); };
  // العدد على كل مجموعة وعلى بنات/ولاد (بنفس الاختيار اللي فوق: ما دفعوش/دفعوا…)
  const T2 = { all: () => true, no: s => ['now', 'late', 'part', 'soon'].includes(monthState(s, mk).s), late: T.late, paid: s => monthState(s, mk).s === 'paid', ex: s => ['free', 'ex'].includes(monthState(s, mk).s) }[show] || (() => true);
  const gCnt = id => S.students.filter(s => (!id || s.gid === id) && (!p.sx || sexOf(s) === p.sx) && T2(s)).length, sxCnt = v => base.filter(s => (!v || sexOf(s) === v) && T2(s)).length;
  // سطر العدد والفلوس فوق القايمة
  const lsum = f => list.reduce((a, s) => a + f(s), 0), nn = nOf(list.length, 'طالب', 'طلاب');
  const hideAll = !p.f && nHide(); // إجمالي عدد الطلاب مستخبي بالرقم السري
  const head = { all: cntLine(`<b>👥 ${hideAll ? '🔒 •• طالب' : nn}</b>`, `<span class="ok">✅ دفعوا ${ar(nPaid)}</span>`, `<span class="bad">⏳ ما دفعوش ${ar(list.filter(T.no).length)}</span>`),
    no: cntLine(`<b class="bad">⏳ ${nn} ما دفعوش ${mn}</b>`, 'فاضل ' + secret(lsum(s => Math.max(0, feeOf(s) - paidIn(s.id, mk))))),
    late: cntLine(`<b class="bad">⚠️ ${nn} عليهم متأخرات</b>`, secret(lsum(owedTotal))),
    paid: cntLine(`<b class="ok">✅ ${nn} دفعوا ${mn}</b>`, secret(lsum(s => paidIn(s.id, mk)))),
    ex: cntLine(`<b>🎁 ${nn} معفيين</b>`) }[show] || '';
  return bar('الحساب', monthName(mk)) +
    `<div class="ktiles up"><button class="kt" data-act="dayList"><small>💰 اتجمع النهارده</small><b>${secret(dayIncome(today()))}</b><i>كل يوم اتجمع كام ›</i></button><button class="kt" data-act="dayList"><small>📊 الإجمالي لحد النهارده</small><b>${secret(monthIncome(mk))}</b><i>اشتراك ${mn} · دفعوا ${ar(nPaid)}${hideAll ? '' : ' من ' + ar(due.length)}</i></button>${S.extras.length ? `<button class="kt" data-act="dayList"><small>📝 الامتحانات والتحصيلات</small><b>${secret(xIncome(mk))}</b><i>بعيد عن الاشتراك</i></button>` : ''}</div>` + mnav(mk) +
    `<div class="chips"><span class="muted" style="align-self:center;font-size:13px;white-space:nowrap">📝 تحصيلات:</span>${S.extras.filter(e => !e.closed && (!p.f || !e.gid || e.gid === p.f)).map(e => `<button class="chip" data-act="xMenu" data-e="${e.id}">${esc(e.name)} · ${ar(e.amount)}</button>`).join('')}<button class="chip" data-act="xNew">➕ تحصيل جديد</button></div>
    <div class="card" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><b style="flex:1">💰 بنلمّ دلوقتي: ${monthName(feeCur())}</b><button class="btn sm g" data-act="payMonthNext">ابدأ لمّ ${monthName(addMonth(feeCur(), 1))} ›</button></div>
    ${owing.length ? `<div class="banner red">⚠️ متأخرين من الشهور اللي فاتت: ${nOf(owing.length, 'طالب', 'طلاب')} · ${money(owing.reduce((a, t) => a + t, 0))}<button class="btn sm" data-go="debts" data-f="${p.f || ''}">شوفهم</button></div>` : ''}${filterChips(p, 'pfilter', gCnt)}
    <div class="chips">${[['all', 'الكل'], ['no', 'ما دفعوش ' + mn], ['late', 'عليهم متأخرات'], ['paid', 'دفعوا ' + mn], ['ex', 'معفيين 🎁']].map(([v, t]) => `<button class="chip ${show === v ? 'on' : ''}" data-act="pshow" data-v="${v}">${t}${v === 'all' && hideAll ? '' : ` <small>${ar(base.filter(T[v]).length)}</small>`}</button>`).join('')}</div>
    <div class="srow"><div class="search">${ic('search')}<input id="mq" placeholder="دوّر على طالب" autocomplete="off"></div><div class="seg">${[['', 'الكل'], ['f', '👧'], ['m', '👦']].map(([v, t]) => `<button class="${(p.sx || '') === v ? 'on' : ''}" data-act="psx" data-v="${v}">${t}${v === '' && hideAll ? '' : ` <small>${ar(sxCnt(v))}</small>`}</button>`).join('')}</div></div>
    <p class="hint">👆 دوسة على الشهر = دفع · والسهم بيفتح الشهور الجاية لو حد بيدفع مقدّم · ودوس على اسم الطالب تشوف كل اللي دفعه</p>
    ${p.f && nPaid < due.length ? `<button class="btn g w" style="margin-bottom:12px" data-act="payGroup">✓ علّم «${esc((grp(p.f) || {}).name || '')}» كلها دفعت ${mn}</button>` : ''}
    ${head}<div id="ml">${list.length ? list.slice(0, 400).map((s, i) => moneyCard(s, mk, i)).join('') : empty('🎉', show === 'no' ? 'كله دفع!' : 'مفيش حد هنا')}</div>`;
};
ACT.payMonthNext = () => { const nx = addMonth(feeCur(), 1); ask('💰 تبدأ تلم ' + monthName(nx) + '؟', `من دلوقتي أي فلوس تتسجل هتروح على <b>${monthName(nx)}</b>. واللي ما دفعش ${monthName(feeCur())} هيظهر في المتأخرين.`, 'أيوه ابدأ', () => { S.settings.payMonth = nx; cur().p.mk = nx; save(); refresh(); toast('💰 بقينا بنلم ' + monthName(nx)); }); };
ACT.psx = a => { cur().p.sx = a.dataset.v; refresh(); };
// كارت الطالب: الشهر ده بس — والمتأخر بس اللي يظهرله الشهر اللي فات — والشهور الجاية مستخبية ورا السهم
const OPENC = new Set();
function moneyCard(s, mk = feeCur(), i = 0) {
  const g = grp(s.gid), fee = feeOf(s), m = monthState(s, mk), mn = k => MONTHS[+k.slice(5) - 1];
  const lates = dueMonths(s).filter(k => k < mk).map(k => [k, monthState(s, k)]).filter(([, x]) => x.s === 'late' || x.s === 'part');
  const lt = lates.reduce((a, [, x]) => a + x.fee - x.paid, 0), fut = [];
  for (let k = addMonth(mk, 1), n = 0; n < 7; n++, k = addMonth(k, 1)) fut.push([k, monthState(s, k)]);
  const pill = (k, x, main) => {
    const T = { now: `💰 ادفع ${mn(k)} · ${ar(x.fee)}`, soon: main ? `💰 ادفع ${mn(k)} · ${ar(x.fee)}` : mn(k), paid: (main ? '✓ دفع ' : '✓ ') + mn(k), part: `${mn(k)}: دفع ${ar(x.paid)} من ${ar(x.fee)}`,
      late: `⚠️ ${mn(k)} متأخر · ${ar(x.fee)}`, ex: `🎁 ${mn(k)} معفي`, free: '🎁 معفي من الدفع' }[x.s];
    return x.s === 'pre' ? '' : `<button class="mp ${x.s}${main ? ' main' : ''}" ${x.s === 'free' ? 'disabled' : ''} data-act="mbox" data-id="${s.id}" data-mk="${k}">${T}</button>`;
  };
  return `<div class="mcard${OPENC.has(s.id) ? ' open' : ''}" id="mc-${s.id}" style="animation-delay:${Math.min(i, 12) * 20}ms" data-n="${esc(norm(s.name))}"><div class="mh">${avatar(s)}<div class="t" data-act="payHist" data-id="${s.id}"><b>${esc(s.name)}</b><small>${esc(g ? g.name : '')}${sibs(s).length ? ' · 👨‍👩‍👧 ' + ar(sibs(s).length + 1) + ' إخوات' : ''} · ${lt ? `<span class="bad">متأخر عليه ${money(lt)}</span>` : 'سجل الدفع ‹'}</small></div>
    ${contactBtns(s, 1)}<button class="ftype${!fee ? ' ex' : has(s.fee) ? ' dis' : ''}" data-act="feeType" data-id="${s.id}">${!fee ? 'معفي 🎁' : has(s.fee) ? 'تخفيض ' + ar(fee) : 'عادي ' + ar(fee)} ▾</button></div>
    <div class="mrow">${lates.map(([k, x]) => pill(k, x)).join('')}${pill(mk, m, true)}${fee ? `<button class="mx" data-act="mexp" data-id="${s.id}" aria-label="الشهور الجاية">${ic('chev')}</button>` : ''}</div>
    ${fee ? `<div class="mfut"><small>ادفع مقدّم:</small>${fut.map(([k, x]) => pill(k, x)).join('')}</div>` : ''}
    ${activeExtras(s).length ? `<div class="mrow">${activeExtras(s).map(e => { const pd = xPaid(e.id, s.id); return `<button class="mp ${pd ? 'paid' : 'part'}" data-act="xpay" data-e="${e.id}" data-id="${s.id}">${pd ? '✓ ' + esc(e.name) : '📝 ' + esc(e.name) + ' · ' + ar(e.amount)}</button>`; }).join('')}</div>` : ''}</div>`;
}
// تحصيل إضافي (امتحان، ملزمة…): بيظهر جنب كل طالب لحد ما تقفله
ACT.xNew = () => { const p = cur().p;
  openSheet(`<h3>➕ تحصيل جديد</h3><label class="f">اسمه</label><input id="xN" placeholder="مثلاً: امتحان ديسمبر"><label class="f">المبلغ</label><input id="xA" type="number" inputmode="numeric" placeholder="٢٠">
    <label class="f">لمين؟</label><select id="xG"><option value="">كل المجموعات</option>${S.groups.map(g => `<option value="${g.id}" ${p.f === g.id ? 'selected' : ''}>${esc(g.name)}</option>`).join('')}</select><div class="btns" style="margin-top:14px"><button class="btn" data-act="xSave">حفظ</button></div>`);
  ACT.xSave = () => { const name = $('#xN').value.trim(), amount = +$('#xA').value; if (!name || !(amount > 0)) return toast('اكتب الاسم والمبلغ');
    S.extras.push({ id: uid(), name, amount, gid: $('#xG').value, date: today() }); save(); toast('📝 اتعمل — هتلاقيه جنب كل طالب'); closeSheet(false, refresh); };
};
ACT.xpay = a => { const e = S.extras.find(x => x.id === a.dataset.e), sid = a.dataset.id, pd = e && xPaid(e.id, sid); if (!e) return;
  if (pd) return ask('إلغاء الدفع؟', `هيتشال دفع «${esc(e.name)}» بتاع ${esc(stu(sid).name)}`, 'إلغاء الدفع', () => { S.xpays = S.xpays.filter(x => x !== pd); save(); refresh(); }, true);
  S.xpays.push({ id: uid(), eid: e.id, sid, amount: e.amount, date: today() }); save(); coin(a, '+' + ar(e.amount)); ding(1046); toast('📝 اتسجل ' + e.name); setTimeout(refresh, 250); };
ACT.xMenu = a => { const e = S.extras.find(x => x.id === a.dataset.e), paid = S.xpays.filter(x => x.eid === e.id);
  openSheet(`<h3>📝 ${esc(e.name)}</h3><p class="muted" style="margin-top:0">${ar(e.amount)} ج · ${e.gid ? esc((grp(e.gid) || {}).name || '') : 'كل المجموعات'} · دفعوا ${ar(paid.length)} · اتجمع ${secret(paid.reduce((x, y) => x + y.amount, 0))}</p>
    <div class="btns"><button class="btn g" data-act="xClose">✔ خلص (يختفي من جنب الطلاب)</button><button class="btn bad" data-act="xDel">${ic('trash')} امسحه</button></div>`);
  ACT.xClose = () => { e.closed = today(); save(); toast('اتقفل وحسابه محفوظ'); closeSheet(false, refresh); };
  ACT.xDel = () => closeSheet(false, () => ask('تمسح التحصيل؟', 'هيتمسح هو وكل الدفع اللي اتسجل فيه.', 'امسح', () => { S.extras = S.extras.filter(x => x !== e); S.xpays = S.xpays.filter(x => x.eid !== e.id); save(); refresh(); }, true));
};
// كل يوم اتجمع فيه كام، ودوسة على اليوم تشوف مين دفع
ACT.dayList = () => {
  if (!unlocked()) return ACT.unlock();
  const mk = cur().p.mk || monthKey(today()), days = {}, add = (d, v) => { days[d] = (days[d] || 0) + v; };
  S.pays.filter(x => x.date && x.date.startsWith(mk) && x.amount).forEach(x => add(x.date, +x.amount)); S.xpays.filter(x => x.date.startsWith(mk)).forEach(x => add(x.date, +x.amount));
  const ks = Object.keys(days).sort().reverse();
  openSheet(`<h3>💰 اللي اتجمع في ${monthName(mk)}</h3>${ks.length ? ks.map(d => `<div class="hrow" data-act="dayOne" data-d="${d}"><div><b>${d === today() ? 'النهارده · ' : ''}${fmtDay(d)}</b><small>دوس تشوف مين دفع</small></div><span>${money(days[d])}</span></div>`).join('') +
    `<p class="muted c" style="margin:10px 0 0">الإجمالي ${money(ks.reduce((a, d) => a + days[d], 0))}</p>` : '<p class="muted c">مفيش فلوس اتجمعت الشهر ده</p>'}`);
};
ACT.dayOne = a => { const d = a.dataset.d;
  const L = S.pays.filter(x => x.date === d && x.amount).map(x => [stu(x.sid), 'اشتراك ' + MONTHS[+x.month.slice(5) - 1], +x.amount]).concat(S.xpays.filter(x => x.date === d).map(x => [stu(x.sid), (S.extras.find(e => e.id === x.eid) || {}).name || 'تحصيل', +x.amount])).filter(r => r[0]);
  openSheet(`<h3>${fmtDay(d)} · ${money(L.reduce((a, r) => a + r[2], 0))}</h3>${L.map(([s, w, v]) => `<div class="row">${avatar(s)}<div class="t"><b>${esc(s.name)}</b><small>${esc((grp(s.gid) || {}).name || '')} · ${w}</small></div><b>${money(v)}</b></div>`).join('')}<button class="btn g w" style="margin-top:8px" data-act="dayList">‹ رجوع للأيام</button>`); };
// بعد ما واحد يدفع: لو ليه إخوات ما دفعوش نفس الشهر، يسأل تدفعلهم كمان
const unpaidSt = ['now', 'late', 'soon', 'part'];
function offerSibs(sid, mk) {
  const L = sibs(stu(sid)).filter(s => unpaidSt.includes(monthState(s, mk).s)); if (!L.length) return false;
  openSheet(`<h3>👨‍👩‍👧 تدفع ${monthName(mk)} لإخواته كمان؟</h3>${L.map(s => `<div class="row">${avatar(s)}<div class="t"><b>${esc(s.name)}</b><small>${esc((grp(s.gid) || {}).name || '')} · ${money(feeOf(s) - paidIn(s.id, mk))}</small></div></div>`).join('')}
    <div class="btns" style="margin-top:12px"><button class="btn ok" data-act="sibPayAll" data-id="${sid}" data-mk="${mk}">✓ أيوه، ادفعلهم كلهم</button><button class="btn g" data-act="closeSheet">لأ</button></div>`);
  return true;
}
ACT.sibPayAll = a => { const mk = a.dataset.mk; sibs(stu(a.dataset.id)).filter(s => unpaidSt.includes(monthState(s, mk).s)).forEach(s => payFull(s.id, mk)); ding(1046); toast('💰 اتسجل للإخوات كلهم'); closeSheet(false, refresh); };
ACT.mexp = a => { const id = a.dataset.id, c = document.getElementById('mc-' + id); if (OPENC.has(id)) OPENC.delete(id); else OPENC.add(id); if (c) c.classList.toggle('open', OPENC.has(id)); };
// سجل الدفع: كل شهر من أول ما بدأ (والشهور اللي دفعها مقدّم)، وحضر كام حصة فيه، ودفع إمتى
function histRows(s) {
  const months = [...new Set(dueMonths(s).concat(S.pays.filter(p => p.sid === s.id).map(p => p.month)))].sort().reverse();
  if (!months.length) return '<p class="muted c">لسه مفيش شهور</p>';
  return months.map(k => { const m = monthState(s, k), t = stats(s.id, k), pd = S.pays.filter(p => p.sid === s.id && p.month === k && !p.ex).map(p => p.date).sort().pop();
    const st = { paid: '✅ دفع ' + money(m.paid), part: '🟡 دفع ' + money(m.paid) + ' من ' + money(m.fee), late: '🔴 ما دفعش', now: '⏳ لسه', soon: '⏳ لسه', ex: '🎁 معفي الشهر ده', free: '🎁 معفي', pre: '—' }[m.s];
    return `<div class="hrow ${m.s}" data-act="mbox" data-id="${s.id}" data-mk="${k}"><div><b>${monthName(k)}</b><small>${t.n ? 'حضر ' + ar(t.pres) + ' من ' + ar(t.n) + ' حصص' : 'مفيش حصص متسجلة'}${pd ? ' · دفع يوم ' + ar(pdate(pd).getDate()) + '/' + ar(pdate(pd).getMonth() + 1) : ''}</small></div><span>${st}</span></div>`; }).join('');
}
ACT.payHist = a => {
  const s = stu(a.dataset.id), tot = S.pays.filter(p => p.sid === s.id).reduce((x, p) => x + (+p.amount || 0), 0), ow = owedTotal(s), jt = joinedTxt(s);
  openSheet(`<h3 style="display:flex;align-items:center;gap:10px">${avatar(s)}<span>${esc(s.name)}<small class="muted" style="display:block;font-size:13px">${esc((grp(s.gid) || {}).name || '')}${jt ? ' · ' + jt : ''}</small></span></h3>
    <div class="hsum"><span class="ok">✅ دفع لحد دلوقتي ${money(tot)}</span>${ow ? `<span class="bad">⚠️ متأخر ${money(ow)}</span>` : '<span>مفيش عليه متأخرات 👌</span>'}</div>
    ${histRows(s)}<p class="muted c" style="font-size:12.5px;margin:8px 0">دوس على أي شهر تدفعه أو تعدّله</p><button class="btn g w" data-go="student" data-id="${s.id}">صفحة الطالب</button>`);
};
// دوسة على الشهر: لو مش مدفوع يتدفع كامل، ولو مدفوع تفتح الاختيارات
ACT.mbox = a => {
  const s = stu(a.dataset.id), mk = a.dataset.mk, m = monthState(s, mk), inSheet = !!a.closest('#sheetBody');
  if (['now', 'late', 'soon'].includes(m.s)) { payFull(s.id, mk); coin(a, '+' + ar(m.fee)); ding(1046); toast('💰 اتسجل دفع ' + monthName(mk)); return setTimeout(() => { if (inSheet && MODAL) ACT.payHist(a); refresh(); if (!inSheet) offerSibs(s.id, mk); }, 250); }
  openSheet(`<h3 style="display:flex;align-items:center;gap:10px">${avatar(s)}<span>${esc(s.name)}<small class="muted" style="display:block;font-size:13px">${monthName(mk)} · الاشتراك ${money(m.fee)}${m.paid ? ' · دفع ' + money(m.paid) : ''}${m.s === 'ex' ? ' · معفي الشهر ده 🎁' : ''}</small></span></h3>
    ${m.s !== 'paid' ? `<button class="btn ok w" data-act="mFull">✅ دفع الشهر كامل (${money(m.fee)})</button>` : ''}
    <label class="f">المبلغ اللي دفعه في ${MONTHS[+mk.slice(5) - 1]}</label><div style="display:flex;gap:8px"><input id="mAmt" type="number" inputmode="numeric" value="${m.paid || ''}" placeholder="مثلاً ٥٠"><button class="btn" data-act="mAmtOk">سجّل</button></div>
    <div class="btns" style="margin-top:12px">${m.s !== 'ex' ? `<button class="btn g" data-act="mEx">🎁 معفي الشهر ده بس</button>` : ''}<button class="btn g" data-act="mUndo">${ic('trash')} ${m.s === 'ex' ? 'إلغاء الإعفاء' : 'إلغاء الدفع'}</button></div>`);
  ACT.mFull = () => { payFull(s.id, mk); ding(1046); toast('💰 اتسجل'); closeSheet(false, refresh); };
  ACT.mAmtOk = () => { const v = +$('#mAmt').value; if (!(v > 0)) return toast('اكتب المبلغ'); unpay(s.id, mk); S.pays.push({ id: uid(), sid: s.id, month: mk, amount: v, date: today() }); save(); ding(1046); toast('💰 اتسجل ' + money(v)); closeSheet(false, refresh); };
  ACT.mEx = () => { exMonth(s.id, mk); toast('🎁 اتعفى من ' + monthName(mk)); closeSheet(false, refresh); };
  ACT.mUndo = () => { unpay(s.id, mk); toast('اتلغى'); closeSheet(false, refresh); };
};
// نوع الاشتراك: عادي / تخفيض / معفي
ACT.feeType = a => {
  const s = stu(a.dataset.id), g = grp(s.gid), base = g && has(g.fee) ? +g.fee : +S.settings.fees[(g && g.stage) || 'p'] || 0, mode = !has(s.fee) ? 'n' : +s.fee === 0 ? 'z' : 'c';
  openSheet(`<h3>نوع اشتراك ${esc(s.name)}</h3><div class="opts">
    <button class="opt ${mode === 'n' ? 'on' : ''}" data-act="ftSet" data-m="n"><b>عادي</b><small>سعر المرحلة ${money(base)}</small></button>
    <button class="opt ${mode === 'c' ? 'on' : ''}" data-act="ftSet" data-m="c"><b>تخفيض ✂️</b><small>سعر مخصوص في الشهر</small></button>
    <button class="opt ${mode === 'z' ? 'on' : ''}" data-act="ftSet" data-m="z"><b>معفي 🎁</b><small>مش بيدفع خالص</small></button></div>
    <div id="ftC" style="${mode === 'c' ? '' : 'display:none'}"><label class="f">السعر الجديد في الشهر</label><div style="display:flex;gap:8px"><input id="ftAmt" type="number" inputmode="numeric" value="${mode === 'c' ? s.fee : ''}" placeholder="مثلاً ٧٠"><button class="btn" data-act="ftSave">حفظ</button></div></div>`);
  ACT.ftSet = b => { const m = b.dataset.m; if (m === 'c') { document.querySelectorAll('.opt').forEach(x => x.classList.toggle('on', x === b)); $('#ftC').style.display = ''; $('#ftAmt').focus(); return; }
    s.fee = m === 'z' ? 0 : null; save(); toast(m === 'z' ? '🎁 بقى معفي' : 'رجع للسعر العادي'); closeSheet(false, refresh); };
  ACT.ftSave = () => { const v = +$('#ftAmt').value; if (!(v > 0)) return toast('اكتب السعر'); s.fee = v; save(); toast('✂️ السعر بقى ' + money(v)); closeSheet(false, refresh); };
};
ACT.payGroup = () => {
  const p = cur().p, mk = p.mk || feeCur(), g = grp(p.f), left = groupStudents(p.f).filter(s => dueMonths(s).includes(mk) && !exIn(s.id, mk) && feeOf(s) > paidIn(s.id, mk));
  ask('كل المجموعة دفعت؟', `هيتسجل دفع ${monthName(mk)} لـ ${ar(left.length)} طالب في «${esc(g.name)}».`, 'أيوه سجّل', () => { left.forEach(s => payFull(s.id, mk)); confetti(90); ding(1046); toast('💰 اتسجل لـ ' + ar(left.length) + ' طالب'); refresh(); });
};
ACT.payMenu = a => {
  const st = stu(a.dataset.id), mk = cur().p.mk || feeCur(), fee = feeOf(st), pd = paidIn(st.id, mk);
  openSheet(`<h3 style="display:flex;align-items:center;gap:10px">${avatar(st)}<span>${esc(st.name)}<small class="muted" style="display:block;font-size:13px">${monthName(mk)} · الاشتراك ${money(fee)} · دفع ${money(pd)}</small></span></h3>
    <label class="f">دفع مبلغ</label><div style="display:flex;gap:8px"><input id="pAmt" type="number" inputmode="numeric" value="${Math.max(0, fee - pd) || ''}"><button class="btn" data-act="payAmt">سجّل</button></div>
    <div class="btns" style="margin-top:14px">${pd ? `<button class="btn g" data-act="payUndo">${ic('trash')} إلغاء دفع الشهر</button>` : ''}<button class="btn g" data-go="student" data-id="${st.id}">صفحة الطالب</button></div>`);
  ACT.payAmt = () => { const v = +$('#pAmt').value; if (!(v > 0)) return toast('اكتب المبلغ'); S.pays.push({ id: uid(), sid: st.id, month: mk, amount: v, date: today() }); save(); ding(1046); toast('💰 اتسجل ' + ar(v) + ' جنيه'); closeSheet(false, refresh); };
  ACT.payUndo = () => { unpay(st.id, mk); toast('اتلغى'); closeSheet(false, refresh); };
};

/* ---------- عليهم فلوس ---------- */
SCREENS.debts = p => {
  const rows = S.students.filter(s => !p.f || s.gid === p.f).map(s => ({ s, o: owed(s) })).filter(r => r.o.length).sort((a, b) => b.o.reduce((x, y) => x + y.due, 0) - a.o.reduce((x, y) => x + y.due, 0));
  const tot = rows.reduce((a, r) => a + r.o.reduce((x, y) => x + y.due, 0), 0);
  return bar('عليهم فلوس', ar(rows.length) + ' طالب') + `<div class="hero" style="background:linear-gradient(135deg,#e11d48,#f97316);margin-top:4px;padding:18px"><div class="top"><div><p>إجمالي اللي برّه</p><h1 style="font-size:30px">${secret(tot)}</h1></div><div class="wx">💸</div></div></div>
    ${filterChips(p, 'pfilter', id => S.students.filter(s => (!id || s.gid === id) && owed(s).length).length)}${rows.length ? cntLine(`<b class="bad">⚠️ ${nOf(rows.length, 'طالب', 'طلاب')} عليهم فلوس</b>`, p.f ? esc((grp(p.f) || {}).name || '') : '', secret(tot)) + rows.slice(0, 300).map((r, i) => {
      const g = grp(r.s.gid), t = r.o.reduce((x, y) => x + y.due, 0);
      return `<div class="row" style="animation-delay:${Math.min(i, 12) * 20}ms">${avatar(r.s)}<div class="t" data-go="student" data-id="${r.s.id}"><b>${esc(r.s.name)}</b><small>${esc(g ? g.name : '')} · ${r.o.map(x => MONTHS[+x.k.slice(5) - 1]).join('، ')}</small></div>
        ${contactBtns(r.s, 1)}<b class="bad">${money(t)}</b><button class="ib" data-act="payAll" data-id="${r.s.id}" style="color:#16a34a">${ic('wallet')}</button></div>`;
    }).join('') : empty('🥳', 'مفيش حد عليه فلوس', '<p>كله دافع — عاش يا مستر</p>')}`;
};
ACT.payAll = a => {
  const st = stu(a.dataset.id), o = owed(st), t = o.reduce((x, y) => x + y.due, 0);
  ask('تسجيل دفع', `${esc(st.name)} دفع ${money(t)} (${o.map(x => MONTHS[+x.k.slice(5) - 1]).join('، ')})؟`, 'أيوه دفع', () => {
    o.forEach(x => S.pays.push({ id: uid(), sid: st.id, month: x.k, amount: x.due, date: today() })); save(); ding(1046); toast('💰 اتسجل ' + money(t)); refresh();
  });
};

// الأوائل والإحصائيات في أيقونة واحدة: اختيار فوق
const brTabs = a => `<div class="seg" style="margin-bottom:12px"><button class="${a === 'board' ? 'on' : ''}" data-act="brTab" data-v="board">🏆 الأوائل</button><button class="${a === 'reports' ? 'on' : ''}" data-act="brTab" data-v="reports">📊 الإحصائيات</button></div>`;
ACT.brTab = a => { const c = cur(); if (c.s !== a.dataset.v) { c.s = a.dataset.v; render(); } };
/* ---------- لوحة الشرف ---------- */
SCREENS.board = p => {
  const mk = p.mk || monthKey(today()), rk = ranking(p.f || null, mk), top = rk.slice(0, 3), rest = rk.slice(3, 30), mx = rk.length ? rk[0].st.pts || 1 : 1;
  if (top.length) MOUNT = () => setTimeout(() => { if (cur().s === 'board') { confetti(110); ding(1318); } }, 700);
  const pod = (r, cls, medal) => r ? `<div class="pod ${cls}" data-go="student" data-id="${r.s.id}">${avatar(r.s)}<b>${esc(r.s.name)}</b><div class="st">${medal}<small>${ar(r.st.pts)} نقطة</small></div></div>` : '<div class="pod"></div>';
  return bar('الأوائل والإحصائيات', monthName(mk)) + brTabs('board') + mnav(mk) + filterChips(p, 'pfilter', id => id === (p.f || '') ? rk.length : ranking(id || null, mk).length) +
    (top.length ? `<button class="btn w" style="margin-bottom:4px" data-act="boardImg">${ic('share')} ابعتها صورة على الواتساب 📸</button><div class="podium">${pod(top[1], 'p2', '🥈')}${pod(top[0], 'p1', '🥇')}${pod(top[2], 'p3', '🥉')}</div>` +
      rest.map((r, i) => `<button class="row" style="animation-delay:${i * 25}ms" data-go="student" data-id="${r.s.id}"><b style="width:28px;text-align:center;color:var(--mut)">${ar(i + 4)}</b>${avatar(r.s)}<div class="t"><b>${esc(r.s.name)}${regular(r.s.id, mk) ? ' 🔥' : ''}</b><div class="prog" style="margin-top:6px"><i style="width:${Math.round(r.st.pts / mx * 100)}%"></i></div></div><span class="chip">${ar(r.st.pts)} ن</span></button>`).join('')
      + certSection(p, mk, rk) : empty('🏆', 'لسه مفيش نقاط الشهر ده', '<p>النقاط بتتحسب لوحدها من رموز الحصص</p>'));
};
// شهادات التقدير: الأوائل + أكتر واحد اتحسّن + المنتظمين (لكل مجموعة)
function certSection(p, mk, rk) {
  if (!p.f) return `<div class="card c muted" style="margin-top:14px">🎖️ اختار مجموعة من فوق عشان تطلّع شهادات التقدير لأوائلها والمنتظمين فيها</div>`;
  const pool = groupStudents(p.f), R = ['الأول', 'الثاني', 'الثالث'];
  const imp = pool.map(s => ({ s, d: improve(s.id, mk) })).filter(r => r.d != null && r.d >= .3).sort((a, b) => b.d - a.d).slice(0, 3), regs = pool.filter(s => regular(s.id, mk));
  const items = rk.slice(0, 3).map((r, i) => [r.s, 'top', i + 1, '🏅 المركز ' + R[i]]).concat(imp.map(r => [r.s, 'imp', 0, '🌟 أكتر واحد اتحسّن'])).concat(regs.slice(0, 12).map(s => [s, 'reg', 0, '🔥 منتظم — حضر كل الحصص']));
  return `<div class="sec">🎖️ شهادات التقدير <small>دوس 📸 تطلع شهادة تبعتها</small></div>` + items.map(([s, k, r, why], i) => `<div class="row" style="animation-delay:${Math.min(i, 12) * 20}ms">${avatar(s)}<div class="t" data-go="student" data-id="${s.id}"><b>${esc(s.name)}</b><small>${why}</small></div><button class="ib" style="font-size:20px" data-act="cert" data-id="${s.id}" data-k="${k}" data-r="${r}">📸</button></div>`).join('') +
    (regs.length > 12 ? `<p class="muted c" style="font-size:13px">و${nOf(regs.length - 12, 'طالب', 'طلاب')} منتظمين كمان 🔥</p>` : '');
}

/* ---------- صورة لوحة الشرف (تتبعت على جروب الواتساب) ---------- */
const CF = 'Cairo, Tahoma, sans-serif';
function fitTxt(x, t, maxW, size, min, w = 800) {
  for (let s = size; s >= min; s -= 2) { x.font = `${w} ${s}px ${CF}`; if (x.measureText(t).width <= maxW) return t; }
  let u = t; while (u.length > 1 && x.measureText(u + '…').width > maxW) u = u.slice(0, -1); return u + '…';
}
function rrect(x, X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
async function boardImage(mk, f) {
  const rk = ranking(f || null, mk).slice(0, 10); if (!rk.length) return null;
  try { await Promise.all(['900 84px Cairo', '800 36px Cairo', '700 30px Cairo'].map(v => document.fonts.load(v))); } catch (e) {}
  const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'); x.direction = 'rtl'; x.textBaseline = 'middle'; x.textAlign = 'center';
  const bg = x.createLinearGradient(W, 0, 0, H); bg.addColorStop(0, '#6d28d9'); bg.addColorStop(.55, '#a21caf'); bg.addColorStop(1, '#db2777'); x.fillStyle = bg; x.fillRect(0, 0, W, H);
  x.fillStyle = 'rgba(255,255,255,.08)'; [[90, 110, 240], [1010, 1260, 330], [1000, 120, 120], [60, 980, 150]].forEach(([a, b, r]) => { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); });
  const cc = ['#fde68a', '#fbcfe8', '#a5f3fc', '#bbf7d0', '#ffffff'];
  for (let i = 0; i < 46; i++) { const side = i % 2, px = side ? 830 + Math.random() * 230 : 20 + Math.random() * 230, py = 30 + Math.random() * 270;
    x.save(); x.globalAlpha = .45 + Math.random() * .45; x.fillStyle = cc[i % 5]; x.translate(px, py); x.rotate(Math.random() * 3.1); x.fillRect(-8, -3.5, 16, 7); x.restore(); }
  x.fillStyle = '#fff'; x.font = `900 84px ${CF}`; x.fillText('لوحة الشرف 🏆', W / 2, 118);
  x.globalAlpha = .92; x.fillText(fitTxt(x, (f ? (grp(f) || {}).name : 'كل المجموعات') + ' · ' + monthName(mk), 860, 40, 26, 800), W / 2, 196); x.globalAlpha = 1;
  const floor = 790;
  [[0, W / 2, 360, 82, 210, '#fde68a', '#f59e0b', '🥇'], [1, W - 240, 420, 68, 160, '#f8fafc', '#94a3b8', '🥈'], [2, 240, 450, 68, 125, '#fed7aa', '#ea580c', '🥉']].forEach(([i, cx, cy, r, bh, c1, c2, md]) => {
    const it = rk[i]; if (!it) return;
    const [a, b] = groupColor(grp(it.s.gid)), gr = x.createLinearGradient(cx - r, cy - r, cx + r, cy + r); gr.addColorStop(0, a); gr.addColorStop(1, b);
    x.save(); x.shadowColor = 'rgba(40,0,60,.35)'; x.shadowBlur = 26; x.shadowOffsetY = 10; x.beginPath(); x.arc(cx, cy, r + 8, 0, 7); x.fillStyle = '#fff'; x.fill(); x.restore();
    x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fillStyle = gr; x.fill();
    x.fillStyle = '#fff'; x.font = `900 ${Math.round(r * .6)}px ${CF}`; x.fillText(initials(it.s.name), cx, cy + 4);
    x.font = `${Math.round(r * .78)}px sans-serif`; x.fillText(md, cx + r * .74, cy + r * .66);
    x.fillText(fitTxt(x, it.s.name, 280, 38, 24, 900), cx, cy + r + 48);
    x.globalAlpha = .9; x.font = `700 30px ${CF}`; x.fillText(ar(it.st.pts) + ' نقطة', cx, cy + r + 94); x.globalAlpha = 1;
    const top = floor - bh, g2 = x.createLinearGradient(0, top, 0, floor); g2.addColorStop(0, c1); g2.addColorStop(1, c2);
    x.save(); x.shadowColor = 'rgba(40,0,60,.3)'; x.shadowBlur = 20; rrect(x, cx - 130, top, 260, bh, 26); x.fillStyle = g2; x.fill(); x.restore();
    x.fillStyle = 'rgba(255,255,255,.95)'; x.font = `900 80px ${CF}`; x.fillText(ar(i + 1), cx, top + bh / 2 + 6);
  });
  rrect(x, 70, floor - 4, W - 140, 12, 6); x.fillStyle = 'rgba(255,255,255,.55)'; x.fill();
  let y = 826;
  rk.slice(3).forEach((it, j) => {
    rrect(x, 70, y, W - 140, 56, 20); x.fillStyle = 'rgba(255,255,255,.16)'; x.fill();
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = `900 30px ${CF}`; x.fillText(ar(j + 4), W - 115, y + 30);
    x.textAlign = 'right'; x.fillText(fitTxt(x, it.s.name + (f ? '' : ' · ' + ((grp(it.s.gid) || {}).name || '')), 620, 30, 22, 800), W - 160, y + 30);
    x.textAlign = 'left'; x.font = `800 28px ${CF}`; x.fillText(ar(it.st.pts) + ' نقطة', 105, y + 30);
    y += 64;
  });
  x.textAlign = 'center'; x.fillStyle = '#fff';
  if (rk.length <= 3) { x.font = `800 42px ${CF}`; x.fillText('برافو يا أبطال 👏 كمّلوا كده', W / 2, 1010); }
  x.globalAlpha = .92; x.font = `800 32px ${CF}`; x.fillText('⭐ ' + S.settings.teacher + ' · ' + S.settings.subject + ' ⭐', W / 2, H - 46); x.globalAlpha = 1;
  return new Promise(ok => c.toBlob(ok, 'image/jpeg', .92));
}
// شهادة تقدير صورة (الكلام بيتظبط بنت/ولد)
async function certImage(s, kind, rank, mk) {
  try { await Promise.all(['900 96px Cairo', '800 42px Cairo', '700 34px Cairo'].map(v => document.fonts.load(v))); } catch (e) {}
  const W = 1400, H = 990, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'); x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle';
  const girl = sexOf(s) === 'f', g = grp(s.gid) || { name: '' }, mn = monthName(mk), R = ['الأول', 'الثاني', 'الثالث'];
  x.fillStyle = '#fffaf2'; x.fillRect(0, 0, W, H);
  x.fillStyle = 'rgba(162,28,175,.06)'; [[160, 160, 180], [W - 160, H - 150, 200], [W - 130, 170, 110], [150, H - 150, 120]].forEach(([a, b, r]) => { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); });
  const fr = x.createLinearGradient(0, 0, W, H); fr.addColorStop(0, '#6d28d9'); fr.addColorStop(.5, '#a21caf'); fr.addColorStop(1, '#db2777');
  x.lineWidth = 26; x.strokeStyle = fr; x.strokeRect(13, 13, W - 26, H - 26); x.lineWidth = 3; x.strokeStyle = '#d4a017'; x.strokeRect(48, 48, W - 96, H - 96);
  x.fillStyle = 'rgba(0,0,0,.6)'; x.font = '50px sans-serif'; [[105, 105], [W - 105, 105], [105, H - 105], [W - 105, H - 105]].forEach(([a, b]) => x.fillText('⭐', a, b));
  x.fillStyle = '#000'; x.font = '118px sans-serif'; x.fillText(kind === 'top' ? ['🥇', '🥈', '🥉'][rank - 1] || '🏅' : kind === 'imp' ? '🌟' : kind === 'star' ? '⭐' : '🔥', W / 2, 160);
  const tg = x.createLinearGradient(W / 2 - 300, 0, W / 2 + 300, 0); tg.addColorStop(0, '#6d28d9'); tg.addColorStop(1, '#db2777');
  x.fillStyle = tg; x.font = `900 96px ${CF}`; x.fillText('شهادة تقدير', W / 2, 295);
  x.fillStyle = '#6b5b7b'; x.font = `700 36px ${CF}`; x.fillText(girl ? 'تُمنح هذه الشهادة للطالبة المتميزة' : 'تُمنح هذه الشهادة للطالب المتميز', W / 2, 380);
  x.fillStyle = '#1e1b4b'; x.fillText(fitTxt(x, s.name, 1000, 80, 44, 900), W / 2, 475);
  x.strokeStyle = '#d4a017'; x.lineWidth = 3; x.beginPath(); x.moveTo(W / 2 - 340, 532); x.lineTo(W / 2 + 340, 532); x.stroke();
  const why = kind === 'top' ? (girl ? 'لحصولها على المركز ' : 'لحصوله على المركز ') + (R[rank - 1] || '') + ' في مجموعة ' + g.name + ' — ' + mn
    : kind === 'star' ? (girl ? 'لتميّزها في مادة ' : 'لتميّزه في مادة ') + S.settings.subject + ' في شهر ' + mn
    : kind === 'imp' ? (girl ? 'لتحسّن مستواها الملحوظ في شهر ' : 'لتحسّن مستواه الملحوظ في شهر ') + mn : (girl ? 'لانتظامها في حضور كل الحصص في شهر ' : 'لانتظامه في حضور كل الحصص في شهر ') + mn;
  x.fillStyle = '#3b2f52'; x.fillText(fitTxt(x, why, 1140, 42, 26, 800), W / 2, 605);
  x.fillStyle = '#a21caf'; x.font = `800 36px ${CF}`; x.fillText('مع أطيب التمنيات بدوام التفوق والنجاح ✨', W / 2, 685);
  x.fillStyle = '#1e1b4b'; x.font = `900 42px ${CF}`; x.fillText(S.settings.teacher, W / 2, 815);
  x.fillStyle = '#6b5b7b'; x.font = `700 30px ${CF}`; x.fillText(S.settings.subject, W / 2, 868);
  return new Promise(ok => c.toBlob(ok, 'image/jpeg', .92));
}
ACT.cert = async a => {
  const s = stu(a.dataset.id), mk = cur().p.mk || monthKey(today()); toast('بجهّز الشهادة… 🎖️');
  await shareFile(await certImage(s, a.dataset.k, +a.dataset.r, mk), 'شهادة_تقدير_' + s.name.replace(/\s+/g, '_') + '.jpg', 'شهادة تقدير');
};
ACT.boardImg = async () => {
  const p = cur().p, mk = p.mk || monthKey(today()); toast('بجهّز الصورة… 🎨');
  const b = await boardImage(mk, p.f); if (!b) return toast('لسه مفيش نقاط الشهر ده');
  await shareFile(b, 'لوحة_الشرف_' + MONTHS[+mk.slice(5) - 1] + '.jpg', 'لوحة الشرف');
};

/* ---------- الإحصائيات ---------- */
SCREENS.reports = p => {
  const mk = p.mk || monthKey(today()), ses = S.sessions.filter(x => x.date.startsWith(mk));
  let pres = 0, abs = 0; const lv = { 4: 0, 3: 0, 2: 0, 1: 0 };
  ses.forEach(x => Object.values(x.marks).forEach(c => { const k = CODE(c); if (!k) return; k.att === 'a' ? abs++ : pres++; if (k.lvl) lv[k.lvl]++; }));
  const lvT = lv[4] + lv[3] + lv[2] + lv[1], exp = monthExpected(mk), got = monthIncome(mk);
  const gAtt = S.groups.map(g => { let a = 0, b = 0; sessionsOf(g.id, mk).forEach(x => Object.values(x.marks).forEach(c => { const k = CODE(c); if (k) { b++; if (k.att !== 'a') a++; } })); return { g, v: b ? a / b : null }; });
  const watch = S.students.map(s => ({ s, t: stats(s.id, mk) })).filter(r => r.t.abs >= 2 || (r.t.lvl != null && r.t.lvl < 1.7)).sort((a, b) => b.t.abs - a.t.abs || (a.t.lvl || 9) - (b.t.lvl || 9)).slice(0, 12);
  const nEx = S.sessions.filter(x => Object.values(x.marks).some(c => CODE(c) && CODE(c).att === 'x')).length;
  return bar('الأوائل والإحصائيات', monthName(mk)) + brTabs('reports') + mnav(mk) + `<div class="stats">
    <div class="stat"><i>🎓</i><b>${secretN(S.students.length)}</b><small>طالب في ${ar(S.groups.length)} مجموعة</small></div>
    <div class="stat" style="animation-delay:.05s"><i>📅</i><b>${pct(pres + abs ? pres / (pres + abs) : null)}</b><small>نسبة الحضور (${ar(ses.length)} حصة)</small></div>
    <div class="stat" style="animation-delay:.1s"><i>💰</i><b>${secret(got)}</b><small>اتحصّل من اشتراكات الشهر</small></div>
    <div class="stat" style="animation-delay:.15s"><i>⭐</i><b>${pct(lvT ? (lv[4] + lv[3]) / lvT : null)}</b><small>تسميع ممتاز وجيد جداً</small></div></div>
    <button class="row" data-go="exams"><div class="av" style="background:linear-gradient(135deg,#c084fc,#7e22ce)">📝</div><div class="t"><b>الامتحانات</b><small>${ar(nEx)} امتحان · الدرجات والمتوسطات</small></div><span class="chev">${ic('next')}</span></button>
    <div class="card"><b>الحضور في كل مجموعة</b><div class="bars" style="margin-top:12px">${gAtt.map(({ g, v }) => `<div class="br"><span>${esc(g.name)}</span><div class="prog"><i style="width:${Math.round((v || 0) * 100)}%;background:${gradOf(g)}"></i></div><b>${pct(v)}</b></div>`).join('')}</div></div>
    <div class="card"><b>مستوى التسميع</b><div class="bars" style="margin-top:12px">${[[4, 'ممتاز', '#16a34a'], [3, 'جيد جداً', '#2563eb'], [2, 'متوسط', '#ca8a04'], [1, 'ضعيف', '#ea580c']].map(([k, t, c]) => `<div class="br"><span>${t}</span><div class="prog"><i style="width:${lvT ? Math.round(lv[k] / lvT * 100) : 0}%;background:${c}"></i></div><b>${ar(lv[k])}</b></div>`).join('')}</div></div>
    <div class="sec">محتاجين متابعة 👀 <small>غياب كتير أو مستوى ضعيف</small></div>
    ${watch.length ? watch.map((r, i) => `<div class="row" role="button" style="animation-delay:${i * 25}ms" data-go="student" data-id="${r.s.id}">${avatar(r.s)}<div class="t"><b>${esc(r.s.name)}</b><small>${esc((grp(r.s.gid) || {}).name || '')}${r.t.abs ? ' · <span class="bad">غاب ' + ar(r.t.abs) + '</span>' : ''}</small></div><span class="chip" style="color:${lvlColor(r.t.lvl)}">${lvlName(r.t.lvl)}</span>${contactBtns(r.s, 1)}</div>`).join('') : empty('💪', 'كله تمام الشهر ده')}`;
};

/* ---------- رسايل الأهالي (واحد ورا التاني) ---------- */
SCREENS.msgs = p => {
  const type = p.type || 'rep', mk = p.mk || monthKey(today()), date = p.date || today();
  let list = [], key = '', make = null, gCnt = null;
  const inG = s => !p.gid || s.gid === p.gid;
  // «الحصص»: المستر بيعلّم فوق على حصة أو أكتر أو «من أول الشهر»، والاختيار بيمشي على كل الطلاب
  let days = [], sel = [], whole = false;
  if (type === 'rep') {
    const ms = S.sessions.filter(x => x.date.startsWith(mk) && (Object.keys(x.marks).length || (x.qz && Object.keys(x.qz.s || {}).length)));
    days = [...new Set(ms.filter(x => !p.gid || x.gid === p.gid).map(x => x.date))].sort().reverse();
    whole = p.ds === 'all';
    sel = whole ? days : p.ds === undefined ? days.slice(0, 1) : p.ds.split(',').filter(d => days.includes(d));
    if (!whole && !sel.length && p.ds) sel = days.slice(0, 1);
    const picked = sel.slice().sort();
    key = whole ? 'r' + mk : 'r' + picked.join('+');
    make = whole ? s => reportText(s.id, mk) : s => sessionsText(s.id, picked);
    list = S.students.filter(s => ms.some(x => picked.includes(x.date) && attended(x, s.id)));
  }
  if (type === 'abs') { key = 'a' + date; make = () => ''; list = S.students.filter(s => S.sessions.some(x => x.date === date && x.gid === s.gid && CODE(x.marks[s.id]) && CODE(x.marks[s.id]).att === 'a')); }
  let exs = [], ex = null; // الدرجات: الامتحانات (📝) + أسئلة الشاشة اللي اترفعت من الشيت (🎯)
  if (type === 'exam') {
    const allEx = S.sessions.flatMap(x => { const o = []; if (x.max && Object.values(x.marks).some(c => CODE(c) && CODE(c).att === 'x')) o.push({ id: 'x' + x.id, x, q: 0 });
      if (x.qz && x.qz.max && Object.keys(x.qz.s || {}).length) o.push({ id: 'q' + x.id, x, q: 1 }); return o; }).sort((a, b) => byDate(b.x, a.x));
    gCnt = id => allEx.filter(e => !id || e.x.gid === id).length; exs = allEx.filter(e => inG(e.x));
    ex = exs.find(e => e.id === p.xid || e.x.id === p.xid) || exs[0];
    if (ex) { const x = ex.x; p.xid = ex.id; key = ex.id; make = ex.q ? s => quizText(s.id, x) : s => examText(s.id, x); list = S.students.filter(s => s.gid === x.gid && has(ex.q ? x.qz.s[s.id] : x.scores[s.id])); }
  }
  if (type === 'free') { key = 'w' + today(); make = () => ''; list = S.students.slice(); }
  // العدد جنب كل مجموعة، وبعدين القايمة بتاعة المجموعة المختارة بس
  if (!gCnt) { const all = list; gCnt = id => all.filter(s => !id || s.gid === id).length; list = all.filter(inG); }
  list.sort(byName);
  // الكلام اللي المستر بيكتبه فوق: بيتضاف لرسالة كل طالب، وفي «للكل» هو الرسالة نفسها، وفي «الغياب» هو الرسالة كلها بالحرف (من غير أي كلام تاني)
  const note = ((S.settings.msgX || {})[type] || '').trim(), base = make;
  make = s => { const nt = withName(note, s.name); if (type === 'abs') return nt; if (type === 'free') return note ? nt + '\n' + LINE + '\n' + S.settings.sign : ''; const t = base(s); if (!note) return t; const i = t.lastIndexOf(LINE); return i < 0 ? t + '\n📌 ' + nt : t.slice(0, i) + '📌 ' + nt + '\n' + t.slice(i); };
  MSGMAKE = make; MSGKEY = key;
  // التحديد: كله متحدد لوحده، وزرار «الكل» يحدد ويشيل
  const off = new Set((p.off || '').split(',').filter(Boolean)), on = s => !off.has(s.id), selL = list.filter(on);
  const sent = s => S.sent[key + ':' + s.id], withPhone = selL.filter(s => s.phone), done = withPhone.filter(sent).length, nxt = (type === 'free' || type === 'abs') && !note ? null : withPhone.find(s => !sent(s));
  const sendLink = s => s.noWa ? smsLink(s.phone, make(s)) : waLink(s.phone, make(s)), nums = new Set(withPhone.map(s => s.phone)).size;
  MOUNT = () => { const t = $('#mTxt'); if (t) t.onchange = () => { S.settings.msgX = S.settings.msgX || {}; S.settings.msgX[type] = t.value; save(); refresh(); }; };
  return bar('رسايل الأهالي', p.gid ? esc((grp(p.gid) || {}).name || '') : 'كل المجموعات') +
    `<div class="seg" style="margin-bottom:10px">${[['rep', '📅 الحصص'], ['abs', '❌ الغياب'], ['exam', '📝 الدرجات'], ['free', '✍️ للكل']].map(([v, t]) => `<button class="${type === v ? 'on' : ''}" data-act="mtype" data-v="${v}">${t}</button>`).join('')}</div>
    <div class="card mtxt">${type === 'abs' ? `<p class="muted" style="font-size:12.5px;margin:0 0 6px">✍️ دي رسالة الغياب اللي هتروح بالحرف، و{{اسم الطالب}} بيتبدل باسم كل طالب. عدّل فيها اللي تحبه (زي الميعاد) وهتتحفظ.</p>` : ''}<textarea id="mTxt"${type === 'abs' ? ' style="min-height:300px"' : ''} placeholder="${type === 'free' ? 'اكتب الرسالة اللي تروح للكل… واكتب كلمة الاسم مكان اسم الطالب. مثلاً: الاسم عنده امتحان يوم السبت' : type === 'abs' ? 'اكتب رسالة الغياب… واكتب {{اسم الطالب}} مكان اسم الطالب' : 'اكتب كلام يتضاف لرسالة كل طالب (لو حابب)… وكلمة الاسم بتتبدل باسم الطالب'}">${esc(note)}</textarea>
      ${type === 'abs' && note !== ABS_MSG ? `<button class="btn sm g" style="margin-top:8px" data-act="absReset">↩️ رجّع رسالتي الأصلية</button>` : ''}
      ${(type === 'free' || type === 'abs') && nums > 1 ? `<div class="btns" style="margin-top:8px"><button class="btn sm" data-act="allSms">📩 رسالة نصية واحدة للمحددين (${ar(nums)})</button>${type === 'free' ? `<button class="btn sm wa" data-act="freeWa">${ic('chat')} واتساب لقروب</button>` : ''}</div>` : ''}</div>
    ${type === 'exam' ? `<button class="btn w" style="margin-bottom:10px" data-act="msgFiles">📊 ضيف ملفات الدرجات</button><div class="chips">${exs.slice(0, 30).map(e => `<button class="chip ${e === ex ? 'on' : ''}" data-act="mxid" data-v="${e.id}">${e.q ? '🎯' : '📝'} ${esc((grp(e.x.gid) || {}).name || '')} · ${ar(pdate(e.x.date).getDate())}/${ar(pdate(e.x.date).getMonth() + 1)}</button>`).join('')}</div>` : ''}
    ${type === 'rep' ? mnav(mk) + (days.length ? `<div class="card"><b>📅 هتبعت إيه؟ <small class="muted">علّم على اللي عايزه</small></b><div class="chips" style="flex-wrap:wrap;margin-top:8px;padding-bottom:0">${days.map(d => `<button class="chip${!whole && sel.includes(d) ? ' on' : ''}" data-act="mDay" data-v="${d}" data-all="${sel.join(',')}">${!whole && sel.includes(d) ? '☑' : '☐'} ${DAYS[dow(d)]} ${ar(pdate(d).getDate())}/${ar(pdate(d).getMonth() + 1)}</button>`).join('')}<button class="chip${whole ? ' on' : ''}" data-act="mMonth">${whole ? '☑' : '☐'} 🗓️ من أول الشهر</button></div></div>` : '') : type === 'abs' ? `<div class="mnav"><span class="muted" style="padding:0 10px">يوم الحصة</span><input type="date" id="mDate" value="${date}" style="width:auto;border:0;background:transparent;font-weight:900"></div>` : ''}
    <div class="chips">${[['', 'الكل'], ...S.groups.map(g => [g.id, g.name])].map(([id, n]) => `<button class="chip ${(p.gid || '') === id ? 'on' : ''}" data-act="mgroup" data-f="${id}">${esc(n)} <small>${ar(gCnt(id))}</small></button>`).join('')}</div>
    ${list.length ? `<div class="card"><div style="display:flex;justify-content:space-between;font-weight:900"><span>اتبعت ${ar(done)} من ${ar(withPhone.length)}</span>${list.length - withPhone.length ? `<span class="muted" style="font-size:13px" data-go="students" data-k="nophone">${ar(list.length - withPhone.length)} من غير رقم ›</span>` : ''}</div><div class="prog" style="margin-top:8px"><i style="width:${withPhone.length ? Math.round(done / withPhone.length * 100) : 0}%"></i></div>
      ${nxt ? `<a class="btn ${nxt.noWa ? '' : 'wa'} w" style="margin-top:12px" href="${sendLink(nxt)}" target="_blank" rel="noopener" data-act="markSent" data-id="${nxt.id}" data-k="${key}">${ic('send')} ابعت لـ ${esc(nxt.name)}${nxt.noWa ? ' (رسالة نصية)' : ''}</a>` : (type === 'free' || type === 'abs') && !note ? '<p class="muted c" style="margin:12px 0 0">✍️ اكتب الرسالة فوق الأول</p>' : '<p class="ok b9 c" style="margin:12px 0 0">🎉 خلصت كل المحددين</p>'}</div>
      <div class="selbar"><button class="chip${off.size ? '' : ' on'}" data-act="mAll">${off.size ? '☐' : '☑'} الكل</button><small class="muted">متحدد ${ar(selL.length)} من ${ar(list.length)} · 📵 = مالوش واتساب (تروحله رسالة نصية)</small></div>` +
      list.map((s, i) => `<div class="row${on(s) ? '' : ' dim'}" style="animation-delay:${Math.min(i, 12) * 20}ms"><button class="ck${on(s) ? ' on' : ''}" data-act="mSel" data-id="${s.id}">${on(s) ? '✓' : ''}</button>${avatar(s)}<div class="t" data-act="previewMsg" data-id="${s.id}"><b>${esc(s.name)}</b><small>${s.phone ? (sent(s) ? '✅ اتبعتت' : s.noWa ? '📩 بتروحله رسالة نصية' : 'دوس هنا تشوف الرسالة') : '⚠️ مفيش رقم'}</small></div>
        ${s.phone ? `${contactBtns(s, 1, 1)}<button class="ib nw${s.noWa ? ' on' : ''}" data-act="noWa" data-id="${s.id}" aria-label="مالوش واتساب">📵</button><a class="ib" style="color:${s.noWa ? '#2563eb' : '#128c7e'}" href="${sendLink(s)}" target="_blank" rel="noopener" data-act="markSent" data-id="${s.id}" data-k="${key}">${ic(s.noWa ? 'sms' : 'chat')}</a>` : `<a class="ib" style="width:auto;padding:0 12px;font-weight:900" data-go="student" data-id="${s.id}">➕ ضيف رقمه</a>`}</div>`).join('')
      : empty(type === 'abs' ? '🙌' : '📭', type === 'abs' ? 'مفيش غياب في اليوم ده' : type === 'exam' ? 'مفيش درجات متسجلة لسه' : days.length ? 'علّم فوق على الحصة اللي عايز تبعتها' : 'مفيش حصص متسجلة الشهر ده', type === 'exam' ? '<p>ارفع شيت درجات أسئلة الشاشة من «📥 ارفع شيت الدرجات» فوق، أو في شاشة الحصة دوس «📝 امتحان» واكتب الدرجات</p>' : '')}`;
};
ACT.mDay = a => {
  const p = cur().p, on = new Set(p.ds === 'all' ? [] : (a.dataset.all || '').split(',').filter(Boolean)), d = a.dataset.v;
  if (on.has(d)) on.delete(d); else on.add(d);
  p.ds = [...on].join(','); p.off = ''; refresh();
};
ACT.mMonth = () => { const p = cur().p; p.ds = p.ds === 'all' ? undefined : 'all'; p.off = ''; refresh(); };
ACT.mxid = a => { cur().p.xid = a.dataset.v; refresh(); };
// رسالة نصية واحدة لكل الأرقام بدوسة (الواتساب ما بيسمحش بده)
let MSGMAKE = () => '', MSGKEY = '';
// كلمة «الاسم» في رسالة المستر بتتبدل باسم كل طالب
const withName = (t, name) => String(t || '').replace(NAME_TAG, name).replace(/(^|[^ء-ي])الاسم(?=$|[^ء-ي])/g, (m, a) => a + name);
ACT.absReset = () => { S.settings.msgX = S.settings.msgX || {}; S.settings.msgX.abs = ABS_MSG; save(); refresh(); toast('↩️ رجعت رسالتك الأصلية'); };
const msgNote = () => { const t = $('#mTxt'); const v = t ? t.value.trim() : ''; S.settings.msgX = S.settings.msgX || {}; S.settings.msgX[cur().p.type || 'rep'] = v; save(); return v; };
// رسالة نصية واحدة لكل المحددين بدوسة (الواتساب ما بيسمحش بده)
ACT.allSms = () => {
  const p = cur().p, date = p.date || today(), note = msgNote(), L = [...document.querySelectorAll('[data-act=mSel].on')].map(b => stu(b.dataset.id)).filter(s => s && s.phone);
  const gen = withName(note, 'ابن/بنت حضرتك');
  const type = p.type || 'rep'; if (!note) return toast('اكتب الرسالة الأول');
  // الغياب: رسالة المستر بالحرف من غير اسم (هو كاتب توقيعه فيها)
  const text = type === 'abs' ? noNameTag(note) : gen + '\n' + S.settings.sign;
  const nums = [...new Set(L.map(s => '+' + s.phone))]; if (!nums.length) return toast('مفيش أرقام متحددة');
  location.href = 'sms:' + nums.join(',') + '?body=' + encodeURIComponent(text);
};
ACT.freeWa = () => { const t = withName(msgNote(), 'ابن/بنت حضرتك'); if (!t) return toast('اكتب الرسالة الأول'); window.open('https://wa.me/?text=' + encodeURIComponent(t + '\n' + LINE + '\n' + S.settings.sign), '_blank'); };
ACT.mSel = a => { const p = cur().p, off = new Set((p.off || '').split(',').filter(Boolean)), id = a.dataset.id; if (off.has(id)) off.delete(id); else off.add(id); p.off = [...off].join(','); refresh(); };
ACT.mAll = () => { const p = cur().p; p.off = p.off ? '' : [...document.querySelectorAll('[data-act=mSel]')].map(b => b.dataset.id).join(','); refresh(); };
ACT.noWa = a => { const s = stu(a.dataset.id); s.noWa = !s.noWa; save(); toast(s.noWa ? '📵 رسايله هتروح رسالة نصية على طول' : '💬 رجعت رسايله واتساب'); refresh(); };
ACT.mtype = a => { const p = cur().p; p.type = a.dataset.v; p.off = ''; refresh(); };
ACT.mgroup = a => { const p = cur().p; p.gid = a.dataset.f; p.off = ''; refresh(); };
ACT.previewMsg = a => { const s = stu(a.dataset.id); msgSheet(s, MSGMAKE(s), MSGKEY); };
document.addEventListener('change', e => { if (e.target.id === 'mDate' && e.target.value) { cur().p.date = e.target.value; refresh(); } });

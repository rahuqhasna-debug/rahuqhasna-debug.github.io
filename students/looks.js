/* © 2026 مستر شريف حشيش — جميع الحقوق محفوظة. ممنوع النسخ أو التعديل أو إعادة الاستخدام أو النشر بدون إذن كتابي من مستر شريف حشيش. */
/* ---------- «بص على تقييمات طلابك»: كارت لكل طالب فيه آخر ٨ حصص والامتحانات والفلوس ----------
   الرمز بيتعدّل من الكارت نفسه، والحصص اللي تتعلّم فوق بتتبعت لكل الأهالي من شاشة الرسايل (ولي أمر ورا التاني). */
const LK_N = 8;
const lkShort = k => MONTHS[+k.slice(5, 7) - 1];
// النسب: الحضور (من غير الغياب بعذر) · التسميع (مستوى الرموز من ٤) · الامتحانات (الشهرية + أسئلة الشاشة)
const lkPct = (a, b) => b ? Math.round(a / b * 100) : null;
const lkMean = L => { const v = L.filter(x => x != null); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null; };
// درجات الطالب في الحصة دي كنسب
function lkScores(x, sid) {
  const out = [], z = qzOf(x, sid);
  if (x.max > 0 && has(x.scores[sid])) out.push(Math.min(100, +x.scores[sid] / x.max * 100));
  if (z && z.max > 0) out.push(Math.min(100, z.v / z.max * 100));
  return out;
}
const lkTerm = gid => sessionsOf(gid).filter(x => x.date >= S.settings.startMonth);
function lkProg(s) {
  const L = lkTerm(s.gid), mk = monthKey(today()), ex = []; let n = 0, pres = 0, ab = 0, abM = 0, lv = 0, lvN = 0;
  L.forEach(x => {
    ex.push(...lkScores(x, s.id));
    const k = CODE(x.marks[s.id]); if (!k || k.att === 'e') return;
    n++; if (k.att === 'a') { ab++; if (x.date.startsWith(mk)) abM++; } else pres++;
    if (k.lvl) { lv += k.lvl; lvN++; }
  });
  const r = { att: lkPct(pres, n), rec: lkPct(lv, lvN * 4), ex: lkMean(ex), ab, abM };
  r.all = lkMean([r.att, r.rec, r.ex]);
  return r;
}
const lkBar = (t, v) => `<div class="lkb"><span>${t}</span><u><s style="width:${v || 0}%;background:${v == null ? 'transparent' : v >= 75 ? '#22c55e' : v >= 50 ? '#f59e0b' : '#ef4444'}"></s></u><b>${v == null ? '—' : ar(v) + '٪'}</b></div>`;
const lkBars = r => lkBar('الحضور', r.att) + lkBar('التسميع', r.rec) + lkBar('الامتحانات', r.ex);
const lkTag = v => v == null ? '' : v >= 75 ? '💪 مجموعة قوية' : v >= 50 ? '👍 مجموعة متوسطة' : '⚠️ مجموعة ضعيفة';
// كارت المجموعة: الرسم + الدروس القوية والضعيفة + المتميزين
function lkGroup(g) {
  const rows = groupStudents(g.id).map(s => ({ s, r: lkProg(s) }));
  if (!rows.length) return '';
  const G = { att: lkMean(rows.map(x => x.r.att)), rec: lkMean(rows.map(x => x.r.rec)), ex: lkMean(rows.map(x => x.r.ex)) };
  const les = {};
  lkTerm(g.id).forEach(x => { if (!x.lesson) return; rows.forEach(({ s }) => { const v = lkScores(x, s.id); if (v.length) (les[x.lesson] = les[x.lesson] || []).push(...v); }); });
  const L = Object.entries(les).map(([n, v]) => [n, lkMean(v)]).sort((a, b) => b[1] - a[1]);
  const list = f => L.filter(f).map(([n, v]) => `<div>• ${esc(n)} <b>${ar(v)}٪</b></div>`).join('') || '<div class="muted">لسه مفيش</div>';
  const top = rows.filter(x => x.r.all >= 85).sort((a, b) => b.r.all - a.r.all);
  return `<div class="card up"><b>📊 مستوى المجموعة ${lkTag(lkMean([G.att, G.rec, G.ex]))}</b>${lkBars(G)}
    <div class="lkx"><b>💪 نقاط القوة</b></div>${list(x => x[1] >= 70)}
    <div class="lkx"><b>📌 نقاط الضعف</b></div>${list(x => x[1] < 70)}
    <div class="lkx"><b>🌟 المتميزين</b></div><div>${top.length ? top.map(x => esc(x.s.name) + ' (' + ar(x.r.all) + '٪)').join('، ') : '<span class="muted">لسه مفيش</span>'}</div></div>`;
}
SCREENS.looks = p => {
  if (!S.groups.length) return bar('تقييمات طلابك') + empty('👥', 'مفيش مجموعات لسه');
  const g = grp(p.gid) || S.groups.find(x => sessionsOf(x.id).length) || S.groups[0]; p.gid = g.id;
  const ses = sessionsOf(g.id).filter(x => Object.keys(x.marks).length || (x.qz && Object.keys(x.qz.s || {}).length)).slice(-LK_N);
  const sel = new Set((p.sel || '').split(',').filter(d => ses.some(x => x.date === d)));
  const exs = sessionsOf(g.id).filter(x => x.max && Object.keys(x.scores || {}).length).slice(-4);
  const mos = dueMonthsAll().slice(-3), q = norm(p.q || '');
  const sts = groupStudents(g.id).filter(s => !q || norm(s.name).includes(q));
  const head = d => `${DAYS[dow(d)].replace('ال', '')} ${ar(pdate(d).getDate())}/${ar(pdate(d).getMonth() + 1)}`;
  const cell = (x, s) => {
    const c = x.marks[s.id], k = CODE(c), z = qzOf(x, s.id);
    return `<button class="lkc${sel.has(x.date) ? ' on' : ''}" style="background:${k ? k.bg : z ? '#eef2ff' : 'transparent'}" data-act="lkEdit" data-sid="${s.id}" data-d="${x.date}" title="${head(x.date)}">${c ? esc(c) : z ? '🎯' + ar(z.v) : '·'}${x.late && x.late[s.id] ? '<i>⏰</i>' : ''}</button>`;
  };
  const feeTag = (s, mk) => { const m = monthState(s, mk), t = { paid: '✅', part: '🟡', late: '🔴', now: '⏳', soon: '·', ex: '🎁', free: '🎁', pre: '·' }[m.s]; return `<span class="lkf ${m.s}">${lkShort(mk)} ${t}</span>`; };
  return bar('بص على تقييمات طلابك', esc(g.name) + '، ' + ar(sts.length) + ' طالب') +
    `<div class="chips">${S.groups.map(x => `<button class="chip ${x.id === g.id ? 'on' : ''}" data-act="lkG" data-v="${x.id}">${esc(x.name)}</button>`).join('')}</div>
    ${lkGroup(g)}
    <input class="lkq" id="lkQ" placeholder="🔎 دوّر على طالب" value="${esc(p.q || '')}">
    ${ses.length ? `<div class="card lkh"><b>📅 علّم على الحصص اللي عايز تبعتها</b><div class="lkrow" style="margin-top:8px">${ses.map(x => `<button class="lkc hd${sel.has(x.date) ? ' on' : ''}" data-act="lkSel" data-d="${x.date}">${sel.has(x.date) ? '☑' : '☐'}<small>${head(x.date)}</small></button>`).join('')}</div>
      <div class="btns" style="margin-top:10px"><button class="btn sm" data-act="lkAll">${sel.size === ses.length ? '☐ شيل الكل' : '☑ علّم الكل'}</button><button class="btn sm wa" data-act="lkSend" ${sel.size ? '' : 'disabled'}>${ic('send')} ابعت ${sel.size ? ar(sel.size) + ' حصة ' : ''}لكل الأهالي</button></div></div>` : ''}
    ${sts.length ? sts.map((s, i) => `<div class="card lk up" style="animation-delay:${Math.min(i, 10) * 25}ms">
      <div class="lktop">${avatar(s)}<div class="t" data-go="student" data-id="${s.id}"><b>${esc(s.name)}</b><small>${s.phone ? (s.noWa ? '📵 ' : '📞 ') + s.phone.replace(/^20/, '0').replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]) : '⚠️ مفيش رقم'}</small></div>${contactBtns(s, 1, s.noWa)}</div>
      <div class="lkrow">${ses.length ? ses.map(x => cell(x, s)).join('') : '<small class="muted">مفيش حصص متسجلة لسه</small>'}</div>
      <div class="lkx"><span>📝 ${exs.length ? exs.map(x => has(x.scores[s.id]) ? `<b>${ar(+x.scores[s.id])}</b>/${ar(x.max)}` : '<b>—</b>').join(' ، ') : 'مفيش امتحانات شهرية لسه'}</span></div>
      ${(r => lkBars(r) + `<div class="lkx">🚫 غاب: ${ar(r.abM)} الشهر ده · ${ar(r.ab)} في الترم</div>`)(lkProg(s))}
      <div class="lkx">💰 ${mos.map(mk => feeTag(s, mk)).join('')}</div></div>`).join('') : empty('🔎', 'مفيش طالب بالاسم ده')}`;
};
// الشهور اللي بتتحسب لحد الشهر اللي بنلمّه
function dueMonthsAll() { const out = []; for (let k = S.settings.startMonth, i = 0; k <= feeCur() && i < 24; i++, k = addMonth(k, 1)) out.push(k); return out; }
ACT.lkG = a => { const p = cur().p; p.gid = a.dataset.v; p.sel = ''; refresh(); };
ACT.lkSel = a => { const p = cur().p, s = new Set((p.sel || '').split(',').filter(Boolean)), d = a.dataset.d; s.has(d) ? s.delete(d) : s.add(d); p.sel = [...s].join(','); refresh(); };
ACT.lkAll = () => { const p = cur().p, ses = sessionsOf(p.gid).filter(x => Object.keys(x.marks).length || (x.qz && Object.keys(x.qz.s || {}).length)).slice(-LK_N), all = (p.sel || '').split(',').filter(Boolean).length === ses.length; p.sel = all ? '' : ses.map(x => x.date).join(','); refresh(); };
// تعديل رمز الطالب في الحصة دي من الكارت (نفس لوحة الرموز بتاعة الحصة)
ACT.lkEdit = a => { const p = cur().p; p.date = a.dataset.d; codePicker(a.dataset.sid); };
// الإرسال: شاشة الرسايل بالحصص المتعلّمة، وهي اللي بتمشي ولي أمر ورا التاني وبتعلّم اللي اتبعتله
ACT.lkSend = () => {
  const p = cur().p, ds = (p.sel || '').split(',').filter(Boolean).sort(), mk = monthKey(ds[ds.length - 1]), inM = ds.filter(d => d.startsWith(mk));
  if (inM.length < ds.length) toast('📌 الرسالة بتاخد حصص شهر واحد: هتتبعت حصص ' + monthName(mk));
  go('msgs', { type: 'rep', gid: p.gid, mk, ds: inM.join(',') });
};
document.addEventListener('input', e => { if (e.target && e.target.id === 'lkQ') { cur().p.q = e.target.value; clearTimeout(ACT._lkT); ACT._lkT = setTimeout(() => { refresh(); const i = $('#lkQ'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 350); } });

(function () {
  const st = document.createElement('style');
  st.textContent = `.lkq{width:100%;margin:0 0 10px}.lkb{display:flex;align-items:center;gap:8px;margin-top:6px;font-size:13px;font-weight:800}.lkb span{width:76px}.lkb u{flex:1;height:10px;border-radius:9px;background:var(--line);overflow:hidden;text-decoration:none}.lkb s{display:block;height:100%;text-decoration:none}.lkb b{width:44px;text-align:left}.lk{padding:12px}.lktop{display:flex;align-items:center;gap:10px}.lktop .t{flex:1;min-width:0;cursor:pointer}.lktop .t b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.lktop .t small{color:var(--mut,#64748b);direction:ltr;unicode-bidi:plaintext}
  .lkrow{display:grid;grid-template-columns:repeat(${LK_N},1fr);gap:4px;margin-top:10px}.lkc{position:relative;min-height:40px;border-radius:10px;border:1.5px solid var(--line);font:inherit;font-weight:900;font-size:13px;color:#1e293b;padding:2px;cursor:pointer}
  .lkc.on{outline:3px solid #6366f1;outline-offset:1px}.lkc i{position:absolute;top:-6px;left:-4px;font-size:11px;font-style:normal}.lkc.hd{background:var(--card);color:var(--ink);font-size:15px;display:flex;flex-direction:column;align-items:center;justify-content:center}.lkc.hd small{font-size:10.5px;font-weight:800;line-height:1.2}
  .lkx{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:8px;font-size:13.5px}.lkf{border-radius:999px;padding:2px 9px;background:var(--line);font-weight:800}.lkf.late{background:#fee2e2;color:#b91c1c}.lkf.paid{background:#dcfce7;color:#166534}.lkf.part{background:#fef9c3}`;
  document.head.appendChild(st);
})();

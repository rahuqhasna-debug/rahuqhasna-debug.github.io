/* دفتر التقاوي — الشاشات */
(function () {
  'use strict';
  const D = DB;
  const { num, r2, fmt, money, dkey } = D;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const h = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const S = () => D.S;
  const VERSION = '١';
  const COLORS = ['#f59e0b', '#22c55e', '#ec4899', '#8b5cf6', '#0ea5e9', '#ef4444', '#14b8a6', '#f97316', '#a855f7', '#84cc16'];
  const itemColor = it => COLORS[Math.max(0, S().items.indexOf(it)) % COLORS.length];
  const EXP_CATS = ['عمال وشيالين', 'نقل', 'إيجار ثلاجة', 'إيجار المحل', 'كهرباء ومياه', 'أكل وشاي', 'تليفون', 'حاجات تانية'];
  const VARIETIES = ['سبونتا', 'كارا', 'ديامونت', 'ليدي روزيتا', 'هيرمس', 'أريزونا'];
  const SIZES = ['28/35', '35/45', '35/55', '45/55'];
  const ORIGINS = ['هولندي', 'ألماني', 'إسكتلندي', 'فرنساوي', 'إنجليزي', 'دنماركي', 'محلي'];
  const UNITS = ['طن', 'شيكارة', 'كيلو'];

  /* ================= التنقل ================= */
  const NAV = [];
  const cur = () => NAV[NAV.length - 1];
  let popTo = 0;
  function go(s, p) { NAV.push({ s, p: p || {} }); history.pushState({ n: NAV.length }, ''); render(true); }
  function replace(s, p) { NAV[NAV.length - 1] = { s, p: p || {} }; render(true); }
  function back() { if (NAV.length > 1) history.back(); }
  function backN(n) { n = Math.min(n, NAV.length - 1); if (n <= 0) return render(true); popTo = NAV.length - n; history.go(-n); }
  function toHome() { backN(NAV.length - 1); }
  addEventListener('popstate', () => {
    if (MODAL) { closeModal(null); history.pushState({ n: NAV.length }, ''); return; }
    if (popTo) { NAV.length = popTo; popTo = 0; render(true); return; }
    if (NAV.length > 1) { NAV.pop(); render(true); }
  });

  const SCREENS = {}, AFTER = {}, ACT = {};
  function render(top) {
    const c = cur();
    let html;
    try { html = (SCREENS[c.s] || SCREENS.home)(c.p); }
    catch (e) {
      console.error(e);
      html = bar('حصلت مشكلة') + `<div class="card empty">حصلت مشكلة في الشاشة دي 😕<br><small>${h(e.message)}</small><br><br><button class="btn" data-a="home">🏠 الرئيسية</button></div>`;
    }
    $('#app').innerHTML = html;
    if (top) window.scrollTo(0, 0);
    try { AFTER[c.s] && AFTER[c.s](c.p); } catch (e) { console.error(e); }
  }

  document.addEventListener('click', e => {
    if (e.target.closest('#modal')) return;
    if (e.target.closest('a[href]')) return;
    const el = e.target.closest('[data-a],[data-go]');
    if (!el || el.disabled) return;
    if (el.dataset.a) { e.preventDefault(); const f = ACT[el.dataset.a]; f && f(el.dataset.v, el, e); return; }
    const p = Object.assign({}, el.dataset); delete p.go;
    go(el.dataset.go, p);
  });

  /* ================= أدوات العرض ================= */
  const bar = (title, right = '') => `<header class="bar"><button class="bk" data-a="back" aria-label="رجوع">➜</button><h1>${title}</h1>${right}${NAV.length > 2 ? '<button class="ic" data-a="home" aria-label="الرئيسية">🏠</button>' : ''}</header>`;
  const empty = m => `<div class="empty">${m}</div>`;
  const sumrow = (a, b, cls = '') => `<div class="sumrow ${cls}"><span>${a}</span><b>${b}</b></div>`;
  const kbox = (t, v, s, cls = '') => `<div class="kbox ${cls}"><span>${t}</span><b>${v}</b>${s ? `<small>${s}</small>` : ''}</div>`;
  const gone = () => bar('مش موجود') + `<div class="card">${empty('الحاجة دي اتمسحت')}</div>`;
  const segHtml = (id, opts, val) => `<div class="seg" id="${id}">${opts.map(o => `<button type="button" class="${o === val ? 'on' : ''}" data-a="seg" data-v="${h(o)}">${h(o)}</button>`).join('')}</div>`;
  const segVal = id => { const b = $('#' + id + ' .on'); return b ? b.dataset.v : ''; };
  const fillChips = (id, list) => `<div class="chips mt">${list.map(x => `<button type="button" class="chip" data-a="setVal" data-v="${id}|${h(x)}">${h(x)}</button>`).join('')}</div>`;
  const balPlain = (k, b) => Math.abs(b) < 0.005 ? 'حسابه خالص' : k === 'c' ? (b > 0 ? 'عليه ' + money(b) : 'ليه عندك ' + money(-b)) : (b > 0 ? 'ليه عندك ' + money(b) : 'دافعله زيادة ' + money(-b));
  function balBadge(k, b) {
    if (Math.abs(b) < 0.005) return '<small class="green">خالص ✅</small>';
    if (k === 'c') return b > 0 ? `<small>عليه</small><b class="red">${money(b)}</b>` : `<small>ليه عندك</small><b class="green">${money(-b)}</b>`;
    return b > 0 ? `<small>ليه عندك</small><b class="red">${money(b)}</b>` : `<small>دافعله زيادة</small><b class="green">${money(-b)}</b>`;
  }
  ACT.seg = (v, b) => $$('button', b.parentNode).forEach(x => x.classList.toggle('on', x === b));
  ACT.setVal = v => { const i = v.indexOf('|'), el = $('#' + v.slice(0, i)); if (el) { el.value = v.slice(i + 1); el.dispatchEvent(new Event('input', { bubbles: true })); } };
  ACT.back = back;
  ACT.home = toHome;

  let toastT;
  function toast(msg, ms = 2800) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms); }

  /* نافذة صغيرة من تحت */
  let MODAL = null;
  function modal(inner, bind) {
    return new Promise(res => {
      if (MODAL) closeModal(null);
      const m = $('#modal');
      m.innerHTML = `<div class="mbg" data-m="no"></div><div class="mbox">${inner}</div>`;
      m.classList.add('on');
      MODAL = { res };
      m.onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; const v = b.dataset.m; closeModal(v === 'no' ? null : v === 'ok' ? collect(m) : v); };
      m.onkeydown = e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); closeModal(collect(m)); } };
      bind && bind(m);
    });
  }
  function collect(m) { const o = {}; $$('[name]', m).forEach(i => { o[i.name] = i.value; }); return o; }
  function closeModal(v) { const m = $('#modal'); m.classList.remove('on'); m.innerHTML = ''; const r = MODAL && MODAL.res; MODAL = null; r && r(v); }
  const confirmBox = (msg, ok = 'أيوه', danger) => modal(`<div class="mmsg">${msg}</div><div class="mbtns"><button class="btn ${danger ? 'red' : ''}" data-m="ok">${ok}</button><button class="btn ghost" data-m="no">لأ، رجوع</button></div>`).then(v => v !== null);

  /* ملفات وواتساب */
  async function saveFile(blob, name, share) {
    const file = new File([blob], name, { type: blob.type || 'application/octet-stream' });
    if (share && navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: name }); return true; }
      catch (e) { if (e && e.name === 'AbortError') return false; }
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 5000);
    toast('✅ الملف اتنزّل — هتلاقيه في «التنزيلات» على الموبايل');
    return true;
  }
  async function askAndSave(blob, name) {
    const v = await modal(`<h3>✅ الملف جاهز</h3><div class="hint">${h(name)}</div><div class="mbtns col"><button class="btn green" data-m="share">📤 ابعته (واتساب أو درايف)</button><button class="btn ghost" data-m="dl">📥 نزّله على الموبايل</button></div>`);
    if (v === 'share' || v === 'dl') return saveFile(blob, name, v === 'share');
    return false;
  }
  function waNum(p) { let d = D.toEn(p).replace(/\D/g, ''); if (/^00/.test(d)) d = d.slice(2); if (/^01\d{9}$/.test(d)) d = '2' + d; else if (/^1\d{9}$/.test(d)) d = '20' + d; return d; }
  function sendWa(phone, text) { const n = phone ? waNum(phone) : ''; window.open('https://wa.me/' + n + '?text=' + encodeURIComponent(text), '_blank'); }

  /* ================= الحركات ================= */
  const brief = t => (t.lines || []).map(l => fmt(l.qty, 3) + ' ' + D.unitLbl(l.unit, l.qty) + ' ' + ((D.item(l.item) || {}).name || '')).join('، ');
  function txInfo(t) {
    const p = t.party && D.party(t.party), pn = p ? p.name : '';
    const it = t.item && D.item(t.item);
    const rest = (t.total || 0) - (t.paid || 0);
    switch (t.t) {
      case 'sale': return { ic: '🧾', c: 'c1', title: pn || 'زبون نقدي', sub: brief(t) + ' (فاتورة ' + fmt(t.no, 0) + ')', amt: t.total, sign: '+', note: rest > 0.004 ? 'آجل ' + money(rest) : 'كاش' };
      case 'buy': return { ic: '🚛', c: 'c3', title: 'شحنة' + (pn ? ' من ' + pn : ''), sub: brief(t), amt: t.total, sign: '', note: rest > 0.004 ? 'باقي له ' + money(rest) : '' };
      case 'in': return { ic: '💵', c: 'c2', title: 'تحصيل من ' + (pn || '—'), sub: t.note || '', amt: t.amount, sign: '+' };
      case 'out': return { ic: '📤', c: 'c5', title: 'دفع لـ' + (pn || '—'), sub: t.note || '', amt: t.amount, sign: '−' };
      case 'exp': return { ic: '💸', c: 'c4', title: 'مصروف: ' + (t.cat || ''), sub: t.note || '', amt: t.amount, sign: '−' };
      case 'cash': return { ic: '🏦', c: 'c6', title: t.amount >= 0 ? 'فلوس اتحطت في الخزنة' : 'فلوس اتاخدت من الخزنة', sub: t.note || '', amt: Math.abs(t.amount), sign: t.amount >= 0 ? '+' : '−' };
      case 'waste': return { ic: '🗑️', c: 'c4', title: 'هالك: ' + D.itemName(it), sub: D.qtyTxt(t.kg, it) + (t.note ? '، ' + t.note : ''), amt: null };
      case 'adj': return { ic: '⚖️', c: 'c6', title: 'جرد: ' + D.itemName(it), sub: (t.kg >= 0 ? 'زيادة ' : 'نقص ') + D.qtyTxt(Math.abs(t.kg), it), amt: null };
    }
    return { ic: '•', c: '', title: '—', sub: '', amt: null };
  }
  function txRow(t, showDate) {
    const x = txInfo(t);
    const when = showDate ? D.dayName(t.d) : (t.ts && t.d === D.dkey(new Date(t.ts)) ? D.timeTxt(t.ts) : '');
    return `<button class="row" data-go="tx" data-id="${t.id}"><span class="ricon ${x.c}">${x.ic}</span><span class="grow"><b>${h(x.title)}</b><small>${h([x.sub, when].filter(Boolean).join('، '))}</small></span>` +
      (x.amt != null ? `<span class="end"><b class="${x.sign === '−' ? 'red' : x.sign === '+' ? 'green' : ''}">${x.sign || ''}${money(x.amt)}</b>${x.note ? `<small>${h(x.note)}</small>` : ''}</span>` : '') + '</button>';
  }
  function cashRow(t) {
    const x = txInfo(t), c = D.cashOf(t);
    return `<button class="row" data-go="tx" data-id="${t.id}"><span class="ricon ${x.c}">${x.ic}</span><span class="grow"><b>${h(x.title)}</b><small>${D.dayName(t.d)}</small></span><span class="end"><b class="${c < 0 ? 'red' : 'green'}">${c < 0 ? '−' : '+'}${money(Math.abs(c))}</b></span></button>`;
  }

  /* ================= أول مرة ================= */
  SCREENS.setup = p => {
    const F = p.F || (p.F = { vars: [] });
    return `<div class="hero setup"><div class="logo">🥔</div><h1>أهلًا بيك في دفتر التقاوي</h1><p>حسابات البيع والشرا والمخزن والديون — كله على موبايلك ومن غير نت</p></div>
    <div class="card">
      <div class="field"><label>اسم المحل (بيظهر في الفاتورة)</label><input class="inp" id="sShop" placeholder="مثلًا: تقاوي الحاج محمود"></div>
      <div class="field"><label>رقم التليفون</label><input class="inp" id="sPhone" inputmode="tel"></div>
      <div class="field"><label>بتبيع غالبًا بإيه؟</label>${segHtml('sUnit', ['طن', 'شيكارة'], 'طن')}</div>
      <div class="field"><label>الشيكارة وزنها كام كيلو؟</label><input class="inp" id="sBag" inputmode="decimal" value="50">${fillChips('sBag', ['25', '50'])}</div>
      <div class="field"><label>الأصناف اللي عندك (دوس على اللي عندك)</label><div class="chips">${VARIETIES.map(v => `<button type="button" class="chip ${F.vars.includes(v) ? 'on' : ''}" data-a="setupVar" data-v="${v}">${v}</button>`).join('')}</div><div class="hint">وتقدر تضيف أي صنف أو حجم تاني بعدين من «المخزن»</div></div>
      <div class="field"><label>في الخزنة كام دلوقتي؟ (لو مش عارف سيبها فاضية)</label><input class="inp" id="sCash" inputmode="decimal" placeholder="٠"></div>
    </div>
    <div class="save-bar"><button class="btn" data-a="setupDone">يلا نبدأ 🚀</button></div>`;
  };
  ACT.setupVar = (v, b) => { const F = cur().p.F, i = F.vars.indexOf(v); if (i >= 0) F.vars.splice(i, 1); else F.vars.push(v); b.classList.toggle('on', i < 0); };
  ACT.setupDone = () => {
    const st = S().settings, F = cur().p.F;
    st.shop = $('#sShop').value.trim(); st.phone = $('#sPhone').value.trim();
    st.unit = segVal('sUnit') || 'طن'; st.bagKg = num($('#sBag').value) || 50; st.setup = true;
    F.vars.forEach(v => { if (!S().items.some(i => i.name === v)) S().items.push({ id: D.uid(), name: v, size: '', origin: '', bagKg: st.bagKg, sell: 0, min: 0, off: false, created: Date.now() }); });
    const c = num($('#sCash').value);
    if (c) S().tx.push({ id: D.uid(), ts: Date.now(), t: 'cash', d: dkey(), amount: c, note: 'اللي كان في الخزنة أول ما بدأنا الدفتر' });
    D.save();
    NAV[0] = { s: 'home', p: {} }; NAV.length = 1; render(true);
    toast('🎉 تمام! ادخل «المخزن» واكتب سعر كل صنف والموجود منه', 4500);
  };

  /* ================= الرئيسية ================= */
  let installEvt = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if (cur() && cur().s === 'home') render(); });
  ACT.install = async () => { if (!installEvt) return; installEvt.prompt(); try { await installEvt.userChoice; } catch (e) {} installEvt = null; render(); };

  const tile = (go, ic, t, sub, cls, extra = '') => `<button class="tile ${cls}" data-go="${go}" ${extra}><i>${ic}</i><b>${t}</b><small>${sub}</small></button>`;
  const banner = (txt, cls, attrs) => `<button class="banner ${cls}" ${attrs}>${txt}</button>`;
  SCREENS.home = () => {
    const st = S().settings, I = D.idx(), t = dkey(), r = D.stats(t, t), T = D.totals();
    const items = S().items.filter(i => !i.off);
    const low = items.filter(i => i.min > 0 && (I.stock[i.id] || 0) < i.min);
    const lb = st.lastBackup, noBk = lb ? Math.floor((Date.now() - lb) / 864e5) : null;
    let html = `<div class="hero">
      <div class="hero-top"><div><div class="shop">🥔 ${h(st.shop || 'دفتر التقاوي')}</div><div class="today">${D.dateTxt(t)}</div></div>
      <button class="ic" data-go="settings" aria-label="الإعدادات">⚙️</button></div>
      <div class="kpis">
        <button class="kpi" data-go="day"><span>💰 مبيعات النهارده</span><b>${money(r.sales)}</b><small>${r.nSales ? D.tonsTxt(r.kg) + '، ' + fmt(r.nSales, 0) + ' فاتورة' : 'لسه مفيش بيع'}</small></button>
        <button class="kpi" data-go="day"><span>💵 المحصّل النهارده</span><b>${money(r.collected)}</b><small>كاش ${money(r.cashSales)} + ديون ${money(r.coll)}</small></button>
        <button class="kpi" data-go="parties" data-k="c" data-f="owe"><span>📒 آجل النهارده</span><b>${money(r.credit)}</b><small>كل اللي برّه: ${money(T.owed)}</small></button>
        <button class="kpi" data-go="cash"><span>🏦 في الخزنة</span><b>${money(T.cash)}</b><small>${r.paidOut ? 'خرج النهارده ' + money(r.paidOut) : 'مفيش فلوس خرجت النهارده'}</small></button>
      </div></div>
      <div class="acts">
        <button class="act a-sale" data-go="trade" data-kind="sale">🧾<b>بيع</b></button>
        <button class="act a-in" data-go="money" data-kind="in">💵<b>تحصيل</b></button>
        <button class="act a-buy" data-go="trade" data-kind="buy">🚛<b>شحنة جديدة</b></button>
        <button class="act a-exp" data-go="money" data-kind="exp">💸<b>مصروف</b></button>
      </div>
      <div class="chips pad"><button class="chip big" data-go="money" data-kind="out">📤 دفعت لمورد</button><button class="chip big" data-go="stockMove" data-kind="waste">🗑️ هالك</button><button class="chip big" data-go="cash">🏦 الخزنة</button></div>`;
    if (!items.length) html += banner('📦 لسه مفيش أصناف — دوس هنا وضيف أصنافك', 'b-pink', 'data-go="itemForm"');
    else if (items.every(i => !i.sell)) html += banner('💡 اكتب سعر البيع لكل صنف من «المخزن» عشان السعر يطلع لوحده في الفاتورة', 'b-info', 'data-go="stock"');
    if (low.length) html += banner('⚠️ قرّب يخلص: ' + low.map(i => h(D.itemName(i)) + ' (' + D.tonsTxt(I.stock[i.id] || 0) + ')').join('، '), 'b-warn', 'data-go="stock"');
    if (S().tx.length >= 5 && (noBk === null || noBk >= 3)) html += banner(noBk === null ? '💾 لسه ما عملتش نسخة احتياطية — اعمل واحدة دلوقتي' : '💾 بقالك ' + fmt(noBk, 0) + ' يوم من غير نسخة احتياطية', 'b-warn', 'data-go="settings"');
    if (installEvt) html += banner('📲 نزّل البرنامج على الشاشة الرئيسية للموبايل', 'b-info', 'data-a="install"');
    const ids = Object.keys(r.items).filter(id => r.items[id].kg > 0).sort((a, b) => r.items[b].money - r.items[a].money);
    if (ids.length) html += `<section class="card"><h3>🥔 اتباع إيه النهارده؟</h3><table class="tbl"><tr><th>الصنف</th><th>الكمية</th><th class="n">المبلغ</th></tr>${ids.map(id => { const it = D.item(id), x = r.items[id]; return `<tr><td><b>${h(D.itemName(it))}</b></td><td>${D.qtyTxt(x.kg, it)}</td><td class="n">${money(x.money)}</td></tr>`; }).join('')}</table></section>`;
    html += `<div class="tiles">
      ${tile('stock', '📦', 'المخزن', T.stockKg ? D.tonsTxt(T.stockKg) : 'فاضي', 't1')}
      ${tile('parties', '👥', 'الزباين', T.owed ? 'عليهم ' + money(T.owed) : 'محدش عليه حاجة', 't2', 'data-k="c"')}
      ${tile('parties', '🏭', 'الموردين', T.weOwe ? 'ليهم ' + money(T.weOwe) : 'مفيش ديون', 't3', 'data-k="s"')}
      ${tile('day', '📅', 'اليومية', 'حساب كل يوم', 't4')}
      ${tile('reports', '📊', 'التقارير', 'المكسب والأصناف', 't5')}
      ${tile('settings', '💾', 'الحفظ والإكسل', lb ? 'آخر نسخة ' + D.dayName(dkey(new Date(lb))) : 'اعمل نسخة', 't6')}
    </div>`;
    const today = r.list.slice().reverse();
    html += `<section class="card list"><h3>آخر حركات النهارده</h3>${today.length ? today.slice(0, 8).map(x => txRow(x)).join('') + (today.length > 8 ? `<button class="btn ghost mt" data-go="day">شوف اليومية كلها (${fmt(today.length, 0)})</button>` : '') : empty('لسه مفيش حركات النهارده')}</section>`;
    return html;
  };

  /* ================= المخزن والأصناف ================= */
  function itemRow(it, I) {
    const s = I.stock[it.id] || 0, low = (it.min > 0 && s < it.min) || s < -0.05, u = S().settings.unit;
    return `<button class="row" data-go="item" data-id="${it.id}"><span class="ricon" style="background:${itemColor(it)}">🥔</span>
      <span class="grow"><b>${h(D.itemName(it))}</b>${it.origin ? `<small>${h(it.origin)}</small>` : ''}<span class="q ${low ? 'low' : ''}">${low ? '⚠️ ' : ''}${D.qtyTxt(s, it)}</span></span>
      <span class="end"><small>سعر ال${u}</small><b>${it.sell ? money(D.perUnit(it.sell, it)) : '—'}</b></span></button>`;
  }
  SCREENS.stock = () => {
    const I = D.idx(), T = D.totals();
    const items = S().items.filter(i => !i.off), hidden = S().items.filter(i => i.off);
    return bar('📦 المخزن') +
      `<div class="sumcard"><div><small>الموجود كله</small><b>${D.tonsTxt(T.stockKg)}</b></div><div><small>قيمته بسعر الشرا</small><b>${money(T.stockValue)}</b></div></div>
      <div class="chips pad"><button class="chip big" data-go="itemForm">➕ صنف جديد</button><button class="chip big" data-go="stockMove" data-kind="waste">🗑️ هالك</button><button class="chip big" data-go="stockMove" data-kind="adj">⚖️ جرد</button></div>
      <div class="card list">${items.length ? items.map(it => itemRow(it, I)).join('') : empty('لسه مفيش أصناف — دوس «➕ صنف جديد»')}</div>
      ${hidden.length ? `<details class="card"><summary>أصناف مخفية (${fmt(hidden.length, 0)})</summary>${hidden.map(it => itemRow(it, I)).join('')}</details>` : ''}`;
  };
  function itemMoveRow(t, it) {
    let kg = 0, lbl = '';
    const pn = t.party && D.party(t.party) ? D.party(t.party).name : '';
    const sumKg = () => (t.lines || []).filter(l => l.item === it.id).reduce((s, l) => s + l.kg, 0);
    if (t.t === 'sale') { kg = -sumKg(); lbl = 'بيع' + (pn ? ' لـ' + pn : ''); }
    else if (t.t === 'buy') { kg = sumKg(); lbl = 'شحنة' + (pn ? ' من ' + pn : ''); }
    else if (t.t === 'waste') { kg = -t.kg; lbl = 'هالك' + (t.note ? '، ' + t.note : ''); }
    else if (t.t === 'adj') { kg = t.kg; lbl = t.note || 'جرد'; }
    return `<button class="row" data-go="tx" data-id="${t.id}"><span class="grow"><b>${h(lbl)}</b><small>${D.dayName(t.d)}</small></span><span class="end"><b class="${kg < 0 ? 'red' : 'green'}">${kg < 0 ? '−' : '+'}${D.qtyTxt(Math.abs(kg), it)}</b></span></button>`;
  }
  SCREENS.item = p => {
    const it = D.item(p.id); if (!it) return gone();
    const I = D.idx(), s = I.stock[it.id] || 0, c = (I.cost[it.id] || 0) * 1000, u = S().settings.unit, t = dkey();
    const z = { kg: 0, money: 0, cost: 0 };
    const rm = D.stats(t.slice(0, 8) + '01', t).items[it.id] || z, ra = D.stats('0000-01-01', '9999-12-31').items[it.id] || z;
    const moves = I.sorted.filter(x => x.item === it.id || (x.lines || []).some(l => l.item === it.id)).reverse().slice(0, 40);
    return bar('🥔 ' + h(D.itemName(it)), `<button class="ic" data-go="itemForm" data-id="${it.id}" aria-label="تعديل">✏️</button>`) +
      `<div class="card"><div class="big-q ${s < 0 ? 'red' : ''}">${D.qtyTxt(s, it)}</div><div class="muted center">${h([it.origin, 'الشيكارة ' + fmt(it.bagKg, 1) + ' كيلو'].filter(Boolean).join('، '))}</div>
        <div class="mini3"><div><small>سعر البيع لل${u}</small><b>${it.sell ? money(D.perUnit(it.sell, it)) : '—'}</b></div><div><small>تكلفته عليك لل${u}</small><b>${c ? money(D.perUnit(c, it)) : '—'}</b></div><div><small>مكسب ال${u}</small><b>${it.sell && c ? money(D.perUnit(it.sell - c, it)) : '—'}</b></div></div></div>
      <div class="card"><h3>البيع</h3><div class="mini3"><div><small>الشهر ده</small><b>${D.tonsTxt(rm.kg)}</b><small>${money(rm.money)}</small></div><div><small>من الأول</small><b>${D.tonsTxt(ra.kg)}</b><small>${money(ra.money)}</small></div><div><small>مكسبه من الأول</small><b>${money(ra.money - ra.cost)}</b></div></div></div>
      <div class="chips pad"><button class="chip big" data-go="trade" data-kind="sale" data-item="${it.id}">🧾 بيع منه</button><button class="chip big" data-go="trade" data-kind="buy" data-item="${it.id}">🚛 شحنة منه</button><button class="chip big" data-go="stockMove" data-kind="waste" data-item="${it.id}">🗑️ هالك</button><button class="chip big" data-go="stockMove" data-kind="adj" data-item="${it.id}">⚖️ جرد</button></div>
      <div class="card list"><h3>حركة الصنف</h3>${moves.length ? moves.map(x => itemMoveRow(x, it)).join('') : empty('لسه مفيش حركة')}</div>`;
  };

  SCREENS.itemForm = p => {
    const it = p.id ? D.item(p.id) : null, st = S().settings, u = st.unit;
    if (p.id && !it) return gone();
    const v = it ? { name: it.name, size: it.size, origin: it.origin, bag: it.bagKg, sell: it.sell ? D.perUnit(it.sell, it) : '', min: it.min ? r2(it.min / D.unitKg(u, it)) : '' }
      : { name: '', size: '', origin: '', bag: st.bagKg, sell: '', min: '' };
    const names = VARIETIES.filter(x => !S().items.some(i => i.name === x));
    return bar(it ? '✏️ تعديل ' + h(it.name) : '➕ صنف جديد') + `<div class="card">
      <div class="field"><label>اسم الصنف</label><input class="inp" id="iName" value="${h(v.name)}" placeholder="مثلًا: سبونتا">${!it && names.length ? fillChips('iName', names) : ''}</div>
      <div class="field"><label>الحجم أو الدرجة (لو فيه)</label><input class="inp" id="iSize" value="${h(v.size)}" placeholder="مثلًا: 35/55">${fillChips('iSize', SIZES)}</div>
      <div class="field"><label>جاي منين؟</label><input class="inp" id="iOrigin" value="${h(v.origin)}" placeholder="مثلًا: هولندي">${fillChips('iOrigin', ORIGINS)}</div>
      <div class="field"><label>وزن الشيكارة (كيلو)</label><input class="inp" id="iBag" inputmode="decimal" value="${h(v.bag)}">${fillChips('iBag', ['25', '50'])}</div>
      <div class="field"><label>سعر البيع لل${u}</label><input class="inp" id="iSell" inputmode="decimal" value="${h(v.sell)}" placeholder="٠"></div>
      <div class="field"><label>نبّهني لما الموجود يقل عن كام ${u}؟</label><input class="inp" id="iMin" inputmode="decimal" value="${h(v.min)}" placeholder="سيبها فاضية لو مش عايز تنبيه"></div>
    </div>
    ${it ? '' : `<div class="card"><h3>عندك منه كام دلوقتي؟</h3><div class="hint">لو الصنف ده موجود عندك من قبل ما تبدأ الدفتر (لو مفيش سيبها فاضية)</div>
      <div class="grid2 mt"><div><label>الكمية (${u})</label><input class="inp" id="iQ0" inputmode="decimal" placeholder="٠"></div><div><label>تكلفته عليك لل${u}</label><input class="inp" id="iC0" inputmode="decimal" placeholder="٠"></div></div></div>`}
    ${it ? `<div class="pad"><button class="btn ghost red-t" data-a="delItem">${D.usedItem(it.id) ? (it.off ? '👁️ رجّع الصنف للقوايم' : '🙈 اخفي الصنف من القوايم') : '🗑️ امسح الصنف'}</button></div>` : ''}
    <div class="save-bar"><button class="btn" data-a="saveItem">💾 احفظ الصنف</button></div>`;
  };
  ACT.saveItem = () => {
    const p = cur().p, st = S().settings, u = st.unit;
    const name = $('#iName').value.trim(); if (!name) return toast('اكتب اسم الصنف');
    const o = { name, size: $('#iSize').value.trim(), origin: $('#iOrigin').value.trim(), bagKg: num($('#iBag').value) || st.bagKg || 50 };
    o.sell = D.perTon(num($('#iSell').value), o, u);
    o.min = r2(num($('#iMin').value) * D.unitKg(u, o));
    if (p.id) { Object.assign(D.item(p.id), o); D.save(); toast('✅ اتحفظ'); back(); return; }
    if (S().items.some(i => !i.off && i.name === o.name && (i.size || '') === o.size)) return toast('الصنف ده متسجل قبل كده');
    const it = D.addItem(o);
    const q0 = num($('#iQ0').value), c0 = num($('#iC0').value);
    if (q0 > 0) D.putTx({ t: 'adj', d: dkey(), item: it.id, kg: r2(q0 * D.unitKg(u, it)), cpk: c0 ? D.perTon(c0, it, u) / 1000 : 0, note: 'الموجود أول ما اتسجل الصنف' });
    toast('✅ الصنف اتضاف'); back();
  };
  ACT.delItem = async () => {
    const it = D.item(cur().p.id); if (!it) return;
    if (D.usedItem(it.id)) {
      if (it.off) { it.off = false; D.save(); toast('✅ الصنف رجع'); back(); return; }
      if (await confirmBox(`الصنف «${h(it.name)}» ليه حركات قديمة، فمش هينفع يتمسح عشان الحسابات ما تبوظش.<br>نخفيه من القوايم؟ (حساباته القديمة هتفضل في التقارير)`, 'اخفيه')) { it.off = true; D.save(); toast('✅ الصنف اتخفى'); backN(2); }
    } else if (await confirmBox(`تمسح الصنف «${h(it.name)}»؟`, 'امسحه', true)) {
      S().items = S().items.filter(i => i.id !== it.id); D.save(); toast('✅ اتمسح'); backN(2);
    }
  };
  // صنف جديد بسرعة من جوه الفاتورة
  async function quickItem() {
    const names = VARIETIES.filter(x => !S().items.some(i => i.name === x));
    const v = await modal(`<h3>➕ صنف جديد</h3>
      <div class="field"><label>اسم الصنف</label><input class="inp" name="name">${names.length ? `<div class="chips mt">${names.map(x => `<button type="button" class="chip" data-fill="name|${x}">${x}</button>`).join('')}</div>` : ''}</div>
      <div class="field"><label>الحجم (لو فيه)</label><input class="inp" name="size"><div class="chips mt">${SIZES.map(x => `<button type="button" class="chip" data-fill="size|${x}">${x}</button>`).join('')}</div></div>
      <div class="mbtns"><button class="btn" data-m="ok">ضيفه</button><button class="btn ghost" data-m="no">إلغاء</button></div>`,
      m => m.addEventListener('click', e => { const b = e.target.closest('[data-fill]'); if (b) { const [n, val] = b.dataset.fill.split('|'); m.querySelector(`[name="${n}"]`).value = val; } }));
    if (!v || !(v.name || '').trim()) return null;
    const it = D.addItem({ name: v.name.trim(), size: (v.size || '').trim() });
    toast('✅ اتضاف «' + it.name + '» — اكتب سعره بعدين من «المخزن»');
    return it.id;
  }

  /* ================= الزباين والموردين ================= */
  function partyRow(x, I) {
    const b = r2(I.bal[x.id] || 0);
    return `<button class="row" data-go="party" data-id="${x.id}" data-q="${h(D.norm(x.name + ' ' + (x.phone || '') + ' ' + (x.place || '') + ' ' + D.toEn(x.phone || '')))}"><span class="ricon av">${h(x.name.trim().charAt(0) || '؟')}</span><span class="grow"><b>${h(x.name)}</b><small>${h([x.place, I.last[x.id] ? 'آخر حركة ' + D.dayName(I.last[x.id]) : ''].filter(Boolean).join('، '))}</small></span><span class="end">${balBadge(x.k, b)}</span></button>`;
  }
  SCREENS.parties = p => {
    const k = p.k === 's' ? 's' : 'c', I = D.idx(), f = p.f || '', T = D.totals();
    const all = S().parties.filter(x => x.k === k && !x.off);
    let list = f === 'owe' ? all.filter(x => (I.bal[x.id] || 0) > 0.004) : all;
    list = list.slice().sort((a, b) => (I.bal[b.id] || 0) - (I.bal[a.id] || 0) || a.name.localeCompare(b.name, 'ar'));
    const hidden = S().parties.filter(x => x.k === k && x.off);
    return bar(k === 'c' ? '👥 الزباين' : '🏭 الموردين') +
      `<div class="sumcard"><div><small>${k === 'c' ? 'كل اللي ليك برّه' : 'كل اللي عليك للموردين'}</small><b>${money(k === 'c' ? T.owed : T.weOwe)}</b></div><div><small>العدد</small><b>${fmt(all.length, 0)}</b></div></div>
      <div class="pad"><input class="inp" id="pSearch" placeholder="🔍 دوّر بالاسم أو الرقم أو البلد"></div>
      <div class="chips pad"><button class="chip ${!f ? 'on' : ''}" data-a="pf" data-v="">الكل</button><button class="chip ${f === 'owe' ? 'on' : ''}" data-a="pf" data-v="owe">${k === 'c' ? 'عليهم فلوس' : 'ليهم فلوس'}</button><button class="chip add" data-go="partyForm" data-k="${k}">➕ ${k === 'c' ? 'زبون' : 'مورد'} جديد</button></div>
      <div class="card list" id="pList">${list.length ? list.map(x => partyRow(x, I)).join('') : empty(f ? 'محدش عليه حاجة 👌' : (k === 'c' ? 'لسه مفيش زباين — هيتسجلوا لوحدهم أول ما تعمل فاتورة باسمهم' : 'لسه مفيش موردين'))}</div>
      ${hidden.length ? `<details class="card"><summary>مخفيين (${fmt(hidden.length, 0)})</summary>${hidden.map(x => partyRow(x, I)).join('')}</details>` : ''}`;
  };
  AFTER.parties = () => {
    const s = $('#pSearch');
    s.addEventListener('input', () => { const q = D.norm(s.value), q2 = D.toEn(s.value); $$('#pList .row').forEach(r => { const d = r.dataset.q || ''; r.style.display = !q || d.includes(q) || (q2 && d.includes(q2)) ? '' : 'none'; }); });
  };
  ACT.pf = v => replace('parties', { k: cur().p.k, f: v });

  function stmtHtml(rows, x) {
    if (!rows.length) return empty('لسه مفيش حساب');
    const c = x.k === 'c';
    return rows.slice().reverse().map(r => {
      if (r.open) return `<div class="row"><span class="ricon">📌</span><span class="grow"><b>رصيد قديم (من قبل الدفتر)</b></span><span class="end"><b>${money(Math.abs(r.bal))}</b></span></div>`;
      const t = r.t, xi = txInfo(t);
      const desc = t.t === 'sale' ? brief(t) + ' (فاتورة ' + fmt(t.no, 0) + ')' :t.t === 'buy' ? 'شحنة، ' + brief(t) : t.t === 'in' ? 'دفع' + (t.note ? '، ' + t.note : '') : 'دفعتله' + (t.note ? '، ' + t.note : '');
      return `<button class="row" data-go="tx" data-id="${t.id}"><span class="ricon ${xi.c}">${xi.ic}</span><span class="grow"><b>${h(desc)}</b><small>${D.dayName(t.d)}${r.plus ? '، ' + (c ? 'اتباع بـ' : 'بضاعة بـ') + money(r.plus) : ''}${r.minus ? '، ' + (c ? 'دفع ' : 'دفعتله ') + money(r.minus) : ''}</small></span><span class="end"><small>الرصيد</small><b class="${r.bal > 0.004 ? 'red' : 'green'}">${money(Math.abs(r.bal))}</b></span></button>`;
    }).join('');
  }
  SCREENS.party = p => {
    const x = D.party(p.id); if (!x) return gone();
    const b = D.bal(x.id), rows = D.statement(x.id), c = x.k === 'c';
    const word = Math.abs(b) < 0.005 ? 'الحساب خالص ✅' : c ? (b > 0 ? 'عليه' : 'ليه عندك') : (b > 0 ? 'ليه عندك' : 'دافعله زيادة');
    return bar((c ? '👤 ' : '🏭 ') + h(x.name), `<button class="ic" data-go="partyForm" data-id="${x.id}" aria-label="تعديل">✏️</button>`) +
      `<div class="card center"><div class="muted"><b>${word}</b></div>${Math.abs(b) >= 0.005 ? `<div class="big-money ${b > 0 ? 'red' : 'green'}">${money(Math.abs(b))}</div>` : ''}
        ${x.place ? `<div class="muted">📍 ${h(x.place)}</div>` : ''}
        ${x.phone ? `<div class="chips mt" style="justify-content:center"><a class="chip" href="tel:${h(D.toEn(x.phone).replace(/[^\d+]/g, ''))}">📞 اتصل</a><button class="chip" data-a="waParty">💬 واتساب</button></div>` : ''}
        ${x.note ? `<div class="hint">📝 ${h(x.note)}</div>` : ''}</div>
      <div class="acts">${c ? `<button class="act a-sale" data-go="trade" data-kind="sale" data-party="${x.id}">🧾<b>بيع له</b></button><button class="act a-in" data-go="money" data-kind="in" data-party="${x.id}">💵<b>تحصيل</b></button>`
        : `<button class="act a-buy" data-go="trade" data-kind="buy" data-party="${x.id}">🚛<b>شحنة منه</b></button><button class="act a-in" data-go="money" data-kind="out" data-party="${x.id}">📤<b>دفعتله</b></button>`}</div>
      ${rows.length ? `<div class="pad"><button class="btn ghost" data-a="sendStatement">💬 ابعتله كشف الحساب على الواتساب</button></div>` : ''}
      <div class="card list"><h3>كشف الحساب</h3>${stmtHtml(rows, x)}</div>`;
  };
  ACT.waParty = () => { const x = D.party(cur().p.id); x && sendWa(x.phone, ''); };
  ACT.sendStatement = () => {
    const x = D.party(cur().p.id); if (!x) return;
    const rows = D.statement(x.id), st = S().settings, c = x.k === 'c';
    const L = ['🥔 *' + (st.shop || 'دفتر التقاوي') + '*', 'كشف حساب: ' + x.name];
    if (rows.length > 15) L.push('(آخر ١٥ حركة)');
    L.push('───────────');
    rows.slice(-15).forEach(r => {
      if (r.open) { L.push('• رصيد قديم: ' + money(Math.abs(r.bal))); return; }
      const t = r.t; let s = '• ' + D.dateTxt(t.d, false) + ': ';
      if (t.t === 'sale') s += 'فاتورة ' + fmt(t.no, 0) + ' (' + brief(t) + ') بـ' + money(t.total) + (t.paid ? '، دفعت ' + money(t.paid) : '');
      else if (t.t === 'buy') s += 'شحنة (' + brief(t) + ') بـ' + money(t.total) + (t.paid ? '، اتدفع ' + money(t.paid) : '');
      else if (t.t === 'in') s += 'دفعت ' + money(t.amount);
      else s += 'استلمت ' + money(t.amount);
      L.push(s);
    });
    const b = D.bal(x.id);
    L.push('───────────');
    L.push(c ? (b > 0.004 ? '*إجمالي المطلوب منك: ' + money(b) + '*' : b < -0.004 ? 'ليك عندنا: ' + money(-b) : 'حسابك خالص ✅') : (b > 0.004 ? '*إجمالي ليك عندنا: ' + money(b) + '*' : 'الحساب خالص ✅'));
    if (st.phone) L.push('📞 ' + st.phone);
    sendWa(x.phone, L.join('\n'));
  };

  SCREENS.partyForm = p => {
    const x = p.id ? D.party(p.id) : null, k = x ? x.k : (p.k === 's' ? 's' : 'c');
    if (p.id && !x) return gone();
    const v = x || { name: '', phone: '', place: '', open: 0, note: '' };
    return bar(x ? '✏️ تعديل ' + h(x.name) : (k === 'c' ? '➕ زبون جديد' : '➕ مورد جديد')) + `<div class="card">
      <div class="field"><label>الاسم</label><input class="inp" id="fName" value="${h(v.name)}"></div>
      <div class="field"><label>رقم التليفون</label><input class="inp" id="fPhone" inputmode="tel" value="${h(v.phone)}"></div>
      <div class="field"><label>البلد أو العنوان</label><input class="inp" id="fPlace" value="${h(v.place)}"></div>
      <div class="field"><label>${k === 'c' ? 'عليه فلوس قديمة من قبل الدفتر؟ (اكتب المبلغ)' : 'ليه عندك فلوس قديمة من قبل الدفتر؟ (اكتب المبلغ)'}</label><input class="inp" id="fOpen" inputmode="decimal" value="${v.open ? h(v.open) : ''}" placeholder="٠"></div>
      <div class="field"><label>ملاحظة</label><input class="inp" id="fNote" value="${h(v.note)}"></div>
    </div>
    ${x ? `<div class="pad"><button class="btn ghost red-t" data-a="delParty">${D.usedParty(x.id) ? (x.off ? '👁️ رجّعه للقايمة' : '🙈 اخفيه من القايمة') : '🗑️ امسحه'}</button></div>` : ''}
    <div class="save-bar"><button class="btn" data-a="saveParty">💾 احفظ</button></div>`;
  };
  ACT.saveParty = async () => {
    const p = cur().p, name = $('#fName').value.trim();
    if (!name) return toast('اكتب الاسم');
    const o = { name, phone: $('#fPhone').value.trim(), place: $('#fPlace').value.trim(), open: r2(num($('#fOpen').value)), note: $('#fNote').value.trim() };
    if (p.id) { Object.assign(D.party(p.id), o); D.save(); toast('✅ اتحفظ'); back(); return; }
    const k = p.k === 's' ? 's' : 'c';
    if (S().parties.some(x => x.k === k && D.norm(x.name) === D.norm(name)) && !await confirmBox('فيه حد متسجل بنفس الاسم ده. تسجله تاني برضه؟', 'سجّله')) return;
    const x = D.addParty(Object.assign({ k }, o));
    toast('✅ اتسجل'); replace('party', { id: x.id });
  };
  ACT.delParty = async () => {
    const x = D.party(cur().p.id); if (!x) return;
    if (D.usedParty(x.id)) {
      if (x.off) { x.off = false; D.save(); toast('✅ رجع للقايمة'); back(); return; }
      if (await confirmBox(`«${h(x.name)}» ليه حساب قديم في الدفتر، فمش هينفع يتمسح.<br>نخفيه من القايمة؟`, 'اخفيه')) { x.off = true; D.save(); toast('✅ اتخفى'); backN(2); }
    } else if (await confirmBox(`تمسح «${h(x.name)}»؟`, 'امسحه', true)) {
      S().parties = S().parties.filter(y => y.id !== x.id); D.save(); toast('✅ اتمسح'); backN(2);
    }
  };

  /* ================= اختيار الزبون أو المورد ================= */
  let PK = null;
  function pickerHtml(k, F, noNew) { return `<div class="field"><label>${k === 'c' ? 'الزبون' : 'المورد'}</label><div id="pkBox">${pickerInner(k, F, noNew)}</div></div>`; }
  function pickerInner(k, F, noNew) {
    if (F.party) {
      const x = D.party(F.party);
      if (x) return `<div class="picked"><span class="ricon av">${h(x.name.charAt(0))}</span><div class="grow"><b>${h(x.name)}</b><small>${balPlain(k, D.bal(x.id))} دلوقتي</small></div><button type="button" class="chip" data-a="pkClear">غيّر</button></div>`;
    }
    if (F.newParty) return `<div class="picked new"><span class="ricon av">➕</span><div class="grow"><b>${h(F.newParty.name)}</b><small>${k === 'c' ? 'زبون' : 'مورد'} جديد — هيتسجل لما تحفظ</small></div><button type="button" class="chip" data-a="pkClear">غيّر</button></div><input class="inp mt" id="pkPhone" inputmode="tel" placeholder="رقم تليفونه (لو تحب)" value="${h(F.newParty.phone || '')}">`;
    return `<input class="inp" id="pkIn" placeholder="${k === 'c' ? 'اكتب اسم الزبون…' : 'اكتب اسم المورد…'}" autocomplete="off" value="${h(F.pkq || '')}"><div class="pklist" id="pkList">${pkList(k, F.pkq || '', noNew)}</div>${k === 'c' && !noNew ? '<div class="hint">لو زبون دافع كاش ومش محتاج تسجل اسمه سيبها فاضية</div>' : ''}`;
  }
  function pkList(k, q, noNew) {
    const I = D.idx(), nq = D.norm(q), q2 = D.toEn(q);
    let list = S().parties.filter(x => x.k === k && !x.off);
    if (nq) list = list.filter(x => D.norm(x.name + ' ' + (x.place || '')).includes(nq) || (q2 && /\d/.test(q2) && D.toEn(x.phone || '').includes(q2)));
    list.sort((a, b) => (I.last[b.id] || '').localeCompare(I.last[a.id] || '') || a.name.localeCompare(b.name, 'ar'));
    let out = list.slice(0, nq ? 8 : 6).map(x => `<button type="button" class="pkrow" data-a="pkSel" data-v="${x.id}"><b>${h(x.name)}</b><small>${h(x.place || '')} ${balPlain(k, r2(I.bal[x.id] || 0))}</small></button>`).join('');
    if (nq && !noNew && !list.some(x => D.norm(x.name) === nq)) out += `<button type="button" class="pkrow add" data-a="pkNew">➕ ${k === 'c' ? 'زبون' : 'مورد'} جديد: «${h(q.trim())}»</button>`;
    if (!out) out = `<div class="hint">${nq ? 'مفيش حد بالاسم ده' : (k === 'c' ? 'لسه مفيش زباين متسجلين — اكتب الاسم وهيتسجل' : 'لسه مفيش موردين متسجلين — اكتب الاسم وهيتسجل')}</div>`;
    return out;
  }
  function bindPicker(F, k, noNew, onChange) {
    const box = $('#pkBox'); if (!box) return;
    PK = { F, k, noNew, onChange };
    box.addEventListener('input', e => {
      if (e.target.id === 'pkIn') { F.pkq = e.target.value; $('#pkList').innerHTML = pkList(k, F.pkq, noNew); }
      if (e.target.id === 'pkPhone' && F.newParty) F.newParty.phone = e.target.value;
    });
  }
  function redrawPicker() { if (!PK || !$('#pkBox')) return; $('#pkBox').innerHTML = pickerInner(PK.k, PK.F, PK.noNew); PK.onChange && PK.onChange(); }
  ACT.pkSel = v => { PK.F.party = v; PK.F.newParty = null; PK.F.pkq = ''; redrawPicker(); };
  ACT.pkNew = () => { const n = (PK.F.pkq || '').trim(); if (!n) return; PK.F.newParty = { name: n, phone: '' }; PK.F.party = null; redrawPicker(); };
  ACT.pkClear = () => { PK.F.party = null; PK.F.newParty = null; redrawPicker(); const i = $('#pkIn'); i && i.focus(); };

  /* ================= فاتورة بيع / شحنة ================= */
  function defPrice(it, u, sale) { if (!it) return ''; const pt = sale ? it.sell : it.lastBuy; return pt ? String(D.perUnit(pt, it, u)) : ''; }
  function newLine(id, sale, unit) { const it = D.item(id), u = unit || S().settings.unit; return { item: id || '', unit: u, qty: '', price: defPrice(it, u, sale) }; }
  function initTrade(p) {
    const sale = p.kind !== 'buy';
    if (p.id) {
      const t = S().tx.find(x => x.id === p.id);
      if (t) return { id: t.id, no: t.no, ts: t.ts, d: t.d, party: t.party || null, lines: t.lines.map(l => ({ item: l.item, unit: l.unit, qty: String(l.qty), price: String(l.price) })), disc: t.disc ? String(t.disc) : '', exp: t.exp ? String(t.exp) : '', paid: String(t.paid || 0), paidTouched: true, note: t.note || '', old: t };
    }
    const I = D.idx(), items = S().items.filter(i => !i.off);
    const first = p.item || ((sale && items.find(i => (I.stock[i.id] || 0) > 0)) || items[0] || {}).id || '';
    return { d: dkey(), party: p.party || null, lines: [newLine(first, sale)], disc: '', exp: '', paid: '', note: '' };
  }
  function linesHtml(F, sale) {
    const I = D.idx(), items = S().items.filter(i => !i.off || F.lines.some(l => l.item === i.id));
    if (!items.length) return `<div class="empty">لسه مفيش أصناف<br><br><button class="btn" data-go="itemForm">➕ ضيف أول صنف</button></div>`;
    return F.lines.map((l, i) => {
      if (!D.item(l.item)) { l.item = items[0].id; l.price = defPrice(items[0], l.unit, sale); }
      const it = D.item(l.item), st = I.stock[it.id] || 0;
      return `<div class="line" data-i="${i}">
        <div class="lrow"><select class="inp" data-f="item">${items.map(x => `<option value="${x.id}"${x.id === l.item ? ' selected' : ''}>${h(D.itemName(x))}${sale ? ' — ' + D.tonsTxt(I.stock[x.id] || 0) : ''}</option>`).join('')}<option value="__new">➕ صنف جديد…</option></select>
        ${F.lines.length > 1 ? `<button type="button" class="x" data-a="delLine" data-v="${i}" aria-label="شيل">✕</button>` : ''}</div>
        <div class="hint">${sale ? 'الموجود في المخزن: ' : 'عندك دلوقتي: '}${D.qtyTxt(st, it)}</div>
        <div class="seg sm">${UNITS.map(u => `<button type="button" class="${u === l.unit ? 'on' : ''}" data-a="unit" data-v="${i}|${u}">${u}</button>`).join('')}</div>
        <div class="grid2"><div><label>الكمية (${l.unit})</label><input class="inp" inputmode="decimal" data-f="qty" value="${h(l.qty)}" placeholder="٠"></div>
        <div><label>السعر لل${l.unit}</label><input class="inp" inputmode="decimal" data-f="price" value="${h(l.price)}" placeholder="٠"></div></div>
        <div class="ltot" data-lt></div></div>`;
    }).join('');
  }
  SCREENS.trade = p => {
    const sale = p.kind !== 'buy', F = p.F || (p.F = initTrade(p));
    const title = F.id ? (sale ? '✏️ تعديل فاتورة ' + fmt(F.no, 0) : '✏️ تعديل شحنة') : (sale ? '🧾 بيع جديد' : '🚛 شحنة جديدة');
    return bar(title) + `<div class="card">${pickerHtml(sale ? 'c' : 's', F, false)}
        <div class="field"><label>التاريخ</label><input type="date" class="inp" id="fD" value="${h(F.d)}"></div></div>
      <div class="card"><h3>${sale ? 'الأصناف اللي اتباعت' : 'الأصناف اللي وصلت'}</h3><div id="lines">${linesHtml(F, sale)}</div>
        <button type="button" class="btn ghost" data-a="addLine">➕ صنف تاني</button></div>
      <div class="card">
        ${sale ? `<div class="field"><label>خصم (لو فيه)</label><input class="inp" id="fDisc" inputmode="decimal" value="${h(F.disc)}" placeholder="٠"></div>`
              : `<div class="field"><label>مصاريف الشحنة: نقل، تخليص، تنزيل… (لو فيه)</label><input class="inp" id="fExp" inputmode="decimal" value="${h(F.exp)}" placeholder="٠"><div class="hint">بتتحسب على تكلفة البضاعة وبتطلع من الخزنة</div></div>`}
        <div class="sum" id="sum"></div>
        <div class="field"><label>${sale ? 'الزبون دفع كام دلوقتي؟' : 'دفعت للمورد كام دلوقتي؟'}</label>
          <input class="inp big" id="fPaid" inputmode="decimal" value="${h(F.paid)}">
          <div class="chips mt"><button type="button" class="chip" data-a="paidAll">${sale ? 'دفع كله كاش' : 'دفعت كله'}</button><button type="button" class="chip" data-a="paidNone">كله آجل</button></div></div>
        <div id="rest"></div>
        <div class="field"><label>ملاحظة (لو فيه)</label><input class="inp" id="fNote" value="${h(F.note)}" placeholder="${sale ? 'مثلًا: هيدفع الباقي بعد الحصاد' : 'مثلًا: رقم البوليصة'}"></div>
      </div>
      <div class="save-bar"><button class="btn ${sale ? 'green' : ''}" data-a="saveTrade">💾 ${sale ? 'احفظ الفاتورة' : 'احفظ الشحنة'}</button></div>`;
  };
  AFTER.trade = p => {
    const F = p.F, sale = p.kind !== 'buy';
    bindPicker(F, sale ? 'c' : 's', false, updTrade);
    const L = $('#lines');
    L.addEventListener('input', e => { const ln = e.target.closest('.line'), f = e.target.dataset.f; if (!ln || (f !== 'qty' && f !== 'price')) return; F.lines[+ln.dataset.i][f] = e.target.value; updTrade(); });
    L.addEventListener('change', async e => {
      const el = e.target; if (el.dataset.f !== 'item') return;
      const l = F.lines[+el.closest('.line').dataset.i];
      if (el.value === '__new') { const id = await quickItem(); if (id) l.item = id; }
      else l.item = el.value;
      l.price = defPrice(D.item(l.item), l.unit, sale); drawLines();
    });
    const map = { fD: 'd', fDisc: 'disc', fExp: 'exp', fPaid: 'paid', fNote: 'note' };
    Object.keys(map).forEach(id => { const el = $('#' + id); el && el.addEventListener('input', () => { F[map[id]] = el.value; if (id === 'fPaid') F.paidTouched = true; updTrade(); }); });
    updTrade();
  };
  function drawLines() { const p = cur().p; if (!$('#lines')) return; $('#lines').innerHTML = linesHtml(p.F, p.kind !== 'buy'); updTrade(); }
  ACT.unit = v => {
    const [i, u] = v.split('|'), F = cur().p.F, l = F.lines[+i], it = D.item(l.item);
    if (!l || l.unit === u) return;
    const pr = num(l.price); if (pr) l.price = String(r2(pr / D.unitKg(l.unit, it) * D.unitKg(u, it)));
    l.unit = u; drawLines();
  };
  ACT.addLine = () => {
    const p = cur().p, F = p.F, used = F.lines.map(l => l.item);
    const nx = S().items.find(i => !i.off && !used.includes(i.id)) || S().items.find(i => !i.off);
    F.lines.push(newLine(nx ? nx.id : '', p.kind !== 'buy', (F.lines[F.lines.length - 1] || {}).unit)); drawLines();
  };
  ACT.delLine = v => { const F = cur().p.F; F.lines.splice(+v, 1); drawLines(); };
  ACT.paidAll = () => { const F = cur().p.F; F.paidTouched = false; updTrade(); };
  ACT.paidNone = () => { const F = cur().p.F; F.paidTouched = true; F.paid = '0'; $('#fPaid').value = '0'; updTrade(); };
  function updTrade() {
    const p = cur().p, F = p.F, sale = p.kind !== 'buy', I = D.idx();
    if (!$('#sum')) return;
    let sum = 0;
    $$('#lines .line').forEach(ln => {
      const l = F.lines[+ln.dataset.i]; if (!l) return;
      const it = D.item(l.item), q = num(l.qty), pr = num(l.price), tot = r2(q * pr), kg = q * D.unitKg(l.unit, it);
      sum += tot;
      let avail = I.stock[l.item] || 0;
      if (F.old && F.old.t === 'sale') avail += F.old.lines.filter(x => x.item === l.item).reduce((s, x) => s + x.kg, 0);
      ln.querySelector('[data-lt]').innerHTML = q ? `<span>${D.qtyTxt(kg, it)}</span><b>${money(tot)}</b>` +
        (sale && kg > avail + 0.01 ? '<div class="warn">⚠️ الكمية دي أكتر من الموجود في المخزن</div>' : '') + (!pr ? '<div class="warn">اكتب السعر</div>' : '') : '';
    });
    sum = r2(sum);
    const disc = sale ? num(F.disc) : 0, exp = sale ? 0 : num(F.exp), total = r2(sum - disc);
    if (!F.paidTouched) { F.paid = total ? String(total) : ''; const pe = $('#fPaid'); if (pe) pe.value = F.paid; }
    const paid = num(F.paid), rest = r2(total - paid);
    $('#sum').innerHTML = (disc ? sumrow('قبل الخصم', money(sum), 'sm') : '') + sumrow(sale ? 'إجمالي الفاتورة' : 'تمن البضاعة', money(total), 'big') +
      (exp ? sumrow('+ مصاريف الشحنة (من الخزنة)', money(exp), 'sm') : '');
    let pb = 0; const pid = F.party;
    if (pid) { pb = D.bal(pid); if (F.old && F.old.party === pid) pb -= F.old.total - (F.old.paid || 0); }
    let out = '';
    if (rest > 0.004) out = `<div class="restbox red">الباقي ${sale ? 'عليه' : 'ليه'} (آجل): <b>${money(rest)}</b></div>`;
    else if (rest < -0.004) out = `<div class="restbox green">${sale ? 'دفع' : 'دفعتله'} زيادة ${money(-rest)} — هتتخصم من حسابه القديم</div>`;
    else if (total) out = `<div class="restbox green">✅ ${sale ? 'دفع كله' : 'دفعتله كله'}</div>`;
    if (pid || F.newParty) out += `<div class="hint center">حسابه بعد ${sale ? 'الفاتورة' : 'الشحنة'} هيبقى: <b>${balPlain(sale ? 'c' : 's', r2(pb + rest)).replace('حسابه ', '')}</b></div>`;
    else if (rest > 0.004) out += `<div class="warn center">لازم تختار اسم ${sale ? 'الزبون' : 'المورد'} عشان الباقي يتسجل ${sale ? 'عليه' : 'له'}</div>`;
    $('#rest').innerHTML = out;
  }
  ACT.saveTrade = () => {
    const p = cur().p, F = p.F, sale = p.kind !== 'buy';
    if (F.saved) return;
    const lines = F.lines.map(l => { const it = D.item(l.item), q = num(l.qty), pr = num(l.price); return { item: l.item, unit: l.unit, qty: q, price: pr, kg: r2(q * D.unitKg(l.unit, it)), total: r2(q * pr) }; })
      .filter(l => D.item(l.item) && l.qty > 0);
    if (!lines.length) return toast('اكتب الكمية الأول');
    if (lines.some(l => !l.price)) return toast('اكتب سعر كل صنف');
    const sum = r2(lines.reduce((s, l) => s + l.total, 0)), disc = sale ? r2(num(F.disc)) : 0, exp = sale ? 0 : r2(num(F.exp)), total = r2(sum - disc), paid = r2(num(F.paid));
    if (total < 0) return toast('الخصم أكبر من الفاتورة');
    if (!F.d) return toast('اختار التاريخ');
    if (!F.party && !F.newParty && total - paid > 0.004) return toast(sale ? 'اختار اسم الزبون عشان الباقي يتسجل عليه' : 'اختار اسم المورد عشان الباقي يتسجل له');
    F.saved = true;
    if (F.newParty) { const np = D.addParty({ k: sale ? 'c' : 's', name: F.newParty.name, phone: (F.newParty.phone || '').trim() }); F.party = np.id; F.newParty = null; }
    const t = { t: sale ? 'sale' : 'buy', d: F.d, party: F.party || null, lines, total, paid, note: (F.note || '').trim() };
    if (sale) t.disc = disc; else t.exp = exp;
    if (F.id) { t.id = F.id; t.ts = F.ts; t.no = F.no; } else t.no = ++S().seq[sale ? 'sale' : 'buy'];
    lines.forEach(l => { const it = D.item(l.item); if (!it || !l.price) return; const pt = r2(l.price / D.unitKg(l.unit, it) * 1000); if (sale) { if (!it.sell) it.sell = pt; } else it.lastBuy = pt; });
    D.putTx(t);
    if (F.id) { toast('✅ اتعدّلت'); back(); } else replace('tx', { id: t.id, fresh: '1' });
  };

  /* ================= تحصيل / دفع / مصروف / خزنة ================= */
  SCREENS.money = p => {
    const k = p.kind, old = p.id ? S().tx.find(x => x.id === p.id) : null;
    if (p.id && !old) return gone();
    const F = p.F || (p.F = old ? { id: old.id, ts: old.ts, d: old.d, party: old.party || null, amount: String(Math.abs(old.amount)), cat: old.cat || '', dir: old.amount < 0 ? 'out' : 'in', note: old.note || '', old }
      : { d: dkey(), party: p.party || null, amount: '', cat: '', dir: p.dir || 'in', note: '' });
    const T = { in: '💵 تحصيل من زبون', out: '📤 دفع لمورد', exp: '💸 مصروف', cash: '🏦 حركة خزنة' }[k] || '';
    let body = '';
    if (k === 'in' || k === 'out') body += pickerHtml(k === 'in' ? 'c' : 's', F, k === 'in') + '<div id="balInfo"></div>';
    if (k === 'exp') body += `<div class="field"><label>المصروف ده على إيه؟</label><div class="chips" id="cats">${EXP_CATS.map(c => `<button type="button" class="chip ${F.cat === c ? 'on' : ''}" data-a="cat" data-v="${c}">${c}</button>`).join('')}</div></div>`;
    if (k === 'cash') body += `<div class="field"><label>إيه اللي حصل؟</label><div class="seg" id="dir"><button type="button" class="${F.dir === 'in' ? 'on' : ''}" data-a="dir" data-v="in">➕ حطيت فلوس</button><button type="button" class="${F.dir === 'out' ? 'on' : ''}" data-a="dir" data-v="out">➖ أخدت فلوس</button></div></div>`;
    body += `<div class="field"><label>المبلغ</label><input class="inp big" id="mAmt" inputmode="decimal" value="${h(F.amount)}" placeholder="٠">
        ${k === 'in' || k === 'out' ? `<div class="chips mt"><button type="button" class="chip" data-a="amtAll">${k === 'in' ? 'كل اللي عليه' : 'كل اللي ليه'}</button></div>` : ''}</div>
      <div class="field"><label>التاريخ</label><input type="date" class="inp" id="mD" value="${h(F.d)}"></div>
      <div class="field"><label>ملاحظة (لو فيه)</label><input class="inp" id="mNote" value="${h(F.note)}" placeholder="${k === 'cash' ? 'مثلًا: مصروف البيت' : k === 'exp' ? 'مثلًا: نقل ٣ نقلات' : ''}"></div>`;
    return bar(F.id ? '✏️ تعديل' : T) + `<div class="card">${body}</div><div class="save-bar"><button class="btn ${k === 'in' ? 'green' : ''}" data-a="saveMoney">💾 احفظ</button></div>`;
  };
  AFTER.money = p => {
    const F = p.F;
    if (p.kind === 'in' || p.kind === 'out') bindPicker(F, p.kind === 'in' ? 'c' : 's', p.kind === 'in', updMoney);
    [['mAmt', 'amount'], ['mD', 'd'], ['mNote', 'note']].forEach(([id, key]) => $('#' + id).addEventListener('input', e => { F[key] = e.target.value; updMoney(); }));
    updMoney();
  };
  function balBefore(F) { let b = D.bal(F.party); if (F.old && F.old.party === F.party) b += F.old.amount; return r2(b); }
  function updMoney() {
    const p = cur().p, F = p.F, el = $('#balInfo'); if (!el) return;
    if (!F.party) { el.innerHTML = ''; return; }
    const b = balBefore(F), a = num(F.amount), c = p.kind === 'in';
    el.innerHTML = `<div class="restbox">${c ? 'عليه دلوقتي' : 'ليه عندك دلوقتي'}: <b>${money(b)}</b>${a ? `<br>بعد ${c ? 'ما يدفع' : 'ما تدفعله'} ${c ? 'هيفضل عليه' : 'هيفضل ليه'}: <b>${money(b - a)}</b>` : ''}</div>`;
  }
  ACT.cat = (v, b) => { cur().p.F.cat = v; $$('#cats .chip').forEach(x => x.classList.toggle('on', x === b)); };
  ACT.dir = (v, b) => { cur().p.F.dir = v; $$('#dir button').forEach(x => x.classList.toggle('on', x === b)); };
  ACT.amtAll = () => {
    const F = cur().p.F; if (!F.party) return toast('اختار الاسم الأول');
    const b = balBefore(F); if (b <= 0) return toast('مفيش حاجة عليه');
    F.amount = String(b); $('#mAmt').value = F.amount; updMoney();
  };
  ACT.saveMoney = () => {
    const p = cur().p, F = p.F, k = p.kind, a = r2(num(F.amount));
    if (F.saved) return;
    if (!(a > 0)) return toast('اكتب المبلغ');
    if ((k === 'in' || k === 'out') && !F.party && !F.newParty) return toast(k === 'in' ? 'اختار الزبون' : 'اختار المورد');
    if (k === 'exp' && !F.cat) F.cat = 'حاجات تانية';
    F.saved = true;
    if (F.newParty) { const np = D.addParty({ k: 's', name: F.newParty.name, phone: (F.newParty.phone || '').trim() }); F.party = np.id; F.newParty = null; }
    const t = { t: k, d: F.d || dkey(), amount: k === 'cash' && F.dir === 'out' ? -a : a, note: (F.note || '').trim() };
    if (k === 'in' || k === 'out') t.party = F.party;
    if (k === 'exp') t.cat = F.cat;
    if (F.id) { t.id = F.id; t.ts = F.ts; }
    D.putTx(t);
    if (F.id) { toast('✅ اتعدّل'); back(); } else replace('tx', { id: t.id, fresh: '1' });
  };

  /* ================= هالك / جرد ================= */
  SCREENS.stockMove = p => {
    const k = p.kind === 'adj' ? 'adj' : 'waste', u = S().settings.unit;
    const old = p.id ? S().tx.find(x => x.id === p.id) : null;
    if (p.id && !old) return gone();
    const items = S().items.filter(i => !i.off || (old && old.item === i.id));
    const title = k === 'waste' ? '🗑️ هالك' : '⚖️ جرد — صحّح الموجود';
    if (!items.length) return bar(title) + `<div class="card">${empty('لسه مفيش أصناف<br><br><button class="btn" data-go="itemForm">➕ ضيف صنف</button>')}</div>`;
    const F = p.F || (p.F = old ? { id: old.id, ts: old.ts, d: old.d, item: old.item, unit: u, qty: String(r2(old.kg / D.unitKg(u, D.item(old.item)))), note: old.note || '', old }
      : { d: dkey(), item: p.item || items[0].id, unit: u, qty: '', note: '' });
    const it = D.item(F.item) || items[0]; F.item = it.id;
    return bar(F.id ? '✏️ تعديل الهالك' : title) + `<div class="card">
      ${k === 'waste' ? '<div class="hint">سجّل هنا البضاعة اللي باظت أو عفنت أو نقص وزنها، عشان المخزن والمكسب يطلعوا مظبوطين.</div>' : '<div class="hint">عدّيت البضاعة بإيدك ولقيتها مختلفة عن الدفتر؟ اكتب الموجود فعلًا والبرنامج يظبط الفرق.</div>'}
      <div class="field"><label>الصنف</label><select class="inp" id="smItem">${items.map(x => `<option value="${x.id}"${x.id === it.id ? ' selected' : ''}>${h(D.itemName(x))}</option>`).join('')}</select></div>
      <div class="field"><label>الوحدة</label><div class="seg">${UNITS.map(x => `<button type="button" class="${x === F.unit ? 'on' : ''}" data-a="smUnit" data-v="${x}">${x}</button>`).join('')}</div></div>
      <div class="field"><label>${k === 'waste' ? 'الكمية اللي باظت أو نقصت' : 'الموجود فعلًا دلوقتي'} (${F.unit})</label><input class="inp big" id="smQty" inputmode="decimal" value="${h(F.qty)}" placeholder="٠"></div>
      <div id="smInfo"></div>
      <div class="field"><label>التاريخ</label><input type="date" class="inp" id="smD" value="${h(F.d)}"></div>
      <div class="field"><label>${k === 'waste' ? 'السبب (لو تحب)' : 'ملاحظة (لو تحب)'}</label><input class="inp" id="smNote" value="${h(F.note)}" placeholder="${k === 'waste' ? 'مثلًا: عفن، تسويس، فرق وزن' : ''}"></div>
    </div><div class="save-bar"><button class="btn" data-a="saveStockMove">💾 احفظ</button></div>`;
  };
  function smStock(F) { let s = D.idx().stock[F.item] || 0; if (F.old && F.old.item === F.item) s += F.old.kg; return s; }
  function updSM() {
    const p = cur().p, F = p.F, it = D.item(F.item), el = $('#smInfo'); if (!el || !it) return;
    const st = smStock(F), kg = num(F.qty) * D.unitKg(F.unit, it), c = D.idx().cost[it.id] || 0;
    if (p.kind === 'adj') {
      const has = $('#smQty').value.trim() !== '', diff = kg - st;
      el.innerHTML = `<div class="restbox">المتسجل في الدفتر: <b>${D.qtyTxt(st, it)}</b>${has ? (Math.abs(diff) < 0.05 ? '<br>✅ مظبوط، مفيش فرق' : `<br>يعني فيه ${diff > 0 ? 'زيادة' : 'نقص'}: <b class="${diff > 0 ? 'green' : 'red'}">${D.qtyTxt(Math.abs(diff), it)}</b>`) : ''}</div>`;
    } else {
      el.innerHTML = `<div class="restbox">الموجود: <b>${D.qtyTxt(st, it)}</b>${kg ? `<br>هيفضل: <b>${D.qtyTxt(st - kg, it)}</b>${c ? `<br>الخسارة تقريبًا: <b class="red">${money(kg * c)}</b>` : ''}` : ''}</div>`;
    }
  }
  AFTER.stockMove = p => {
    const F = p.F; if (!F) return;
    $('#smItem').addEventListener('change', e => { F.item = e.target.value; updSM(); });
    [['smQty', 'qty'], ['smD', 'd'], ['smNote', 'note']].forEach(([id, key]) => $('#' + id).addEventListener('input', e => { F[key] = e.target.value; if (id === 'smQty') updSM(); }));
    updSM();
  };
  ACT.smUnit = v => { const F = cur().p.F; F.unit = v; render(false); };
  ACT.saveStockMove = () => {
    const p = cur().p, F = p.F, it = D.item(F.item), q = num(F.qty);
    if (!it) return toast('اختار الصنف');
    if (F.saved) return;
    if (p.kind === 'adj') {
      if (String(F.qty).trim() === '') return toast('اكتب الموجود فعلًا');
      const diff = r2(q * D.unitKg(F.unit, it) - smStock(F));
      if (Math.abs(diff) < 0.05) { toast('✅ المخزن مظبوط — مفيش فرق'); back(); return; }
      F.saved = true;
      D.putTx({ t: 'adj', d: F.d || dkey(), item: it.id, kg: diff, note: (F.note || '').trim() || 'جرد' });
    } else {
      if (!(q > 0)) return toast('اكتب الكمية');
      F.saved = true;
      const t = { t: 'waste', d: F.d || dkey(), item: it.id, kg: r2(q * D.unitKg(F.unit, it)), note: (F.note || '').trim() };
      if (F.id) { t.id = F.id; t.ts = F.ts; }
      D.putTx(t);
    }
    toast('✅ اتسجل'); back();
  };

  /* ================= تفاصيل حركة ================= */
  SCREENS.tx = p => {
    const t = S().tx.find(x => x.id === p.id); if (!t) return gone();
    const x = txInfo(t), I = D.idx(), pt = t.party && D.party(t.party);
    const when = D.dateTxt(t.d) + (t.ts && t.d === dkey(new Date(t.ts)) ? '، ' + D.timeTxt(t.ts) : '');
    let body = '';
    if (t.t === 'sale' || t.t === 'buy') {
      const sale = t.t === 'sale', rest = t.total - (t.paid || 0);
      body = `<div class="inv-h"><b>${sale ? 'فاتورة بيع' : 'شحنة'} رقم ${fmt(t.no, 0)}</b><small>${when}</small></div>
        <div class="inv-p">${sale ? 'الزبون' : 'المورد'}: ${pt ? `<a data-go="party" data-id="${pt.id}"><b>${h(pt.name)}</b></a>` : `<b>${sale ? 'زبون نقدي' : '—'}</b>`}</div>
        <table class="tbl"><tr><th>الصنف</th><th>الكمية</th><th>السعر</th><th class="n">المبلغ</th></tr>
        ${t.lines.map(l => `<tr><td><b>${h(D.itemName(D.item(l.item)))}</b></td><td>${fmt(l.qty, 3)} ${D.unitLbl(l.unit, l.qty)}</td><td>${money(l.price)}</td><td class="n">${money(l.total)}</td></tr>`).join('')}</table>
        ${t.disc ? sumrow('خصم', money(t.disc)) : ''}${sumrow('الإجمالي', money(t.total), 'big')}
        ${!sale && t.exp ? sumrow('مصاريف الشحنة', money(t.exp)) : ''}
        ${sumrow(sale ? 'دفع' : 'دفعتله', money(t.paid || 0))}
        ${rest > 0.004 ? sumrow(sale ? 'الباقي عليه' : 'الباقي ليه', `<span class="red">${money(rest)}</span>`) : ''}
        ${t.note ? `<div class="hint">📝 ${h(t.note)}</div>` : ''}`;
      if (sale && I.saleCost[t.id]) body += `<div class="hint center mt">🔒 مكسبك في الفاتورة دي تقريبًا: <b>${money(t.total - I.saleCost[t.id])}</b></div>`;
    } else {
      body = `<div class="inv-h"><b>${x.ic} ${h(x.title)}</b><small>${when}</small></div>
        ${x.amt != null ? `<div class="big-money center">${money(x.amt)}</div>` : `<div class="big-q">${h(x.sub)}</div>`}
        ${pt ? `<div class="center"><a data-go="party" data-id="${pt.id}">${h(pt.name)}</a>: ${balPlain(pt.k, D.bal(pt.id)).replace('حسابه ', '')} دلوقتي</div>` : ''}
        ${t.note && x.amt != null ? `<div class="hint center">📝 ${h(t.note)}</div>` : ''}`;
    }
    const share = t.t === 'sale' ? '<button class="btn green" data-a="shareTx">💬 ابعت الفاتورة على الواتساب</button>' : t.t === 'in' ? '<button class="btn green" data-a="shareTx">💬 ابعتله إيصال على الواتساب</button>' : '';
    const fresh = p.fresh ? `<div class="okbox">✅ اتسجلت — والمخزن والحسابات اتظبطوا لوحدهم</div>` : '';
    const nextBtns = p.fresh ? `<div class="grid2 pad"><button class="btn ghost" data-a="again">${t.t === 'sale' ? '🧾 فاتورة تانية' : '➕ واحدة تانية'}</button><button class="btn ghost" data-a="home">🏠 الرئيسية</button></div>` : '';
    return bar(x.ic + ' ' + h(t.t === 'sale' ? 'فاتورة ' + fmt(t.no, 0) : x.title)) + fresh + `<div class="card">${body}</div>` + (share ? `<div class="pad">${share}</div>` : '') + nextBtns +
      `<div class="grid2 pad">${t.t !== 'adj' ? '<button class="btn ghost" data-a="editTx">✏️ عدّل</button>' : ''}<button class="btn ghost red-t" data-a="delTx">🗑️ امسح</button></div>`;
  };
  function saleText(t) {
    const st = S().settings, p = t.party && D.party(t.party), L = [];
    L.push('🥔 *' + (st.shop || 'دفتر التقاوي') + '*');
    if (st.addr) L.push('📍 ' + st.addr);
    L.push('فاتورة رقم ' + fmt(t.no, 0) + ' — ' + D.dateTxt(t.d));
    if (p) L.push('العميل: ' + p.name);
    L.push('───────────');
    t.lines.forEach(l => L.push('• ' + D.itemName(D.item(l.item)) + ': ' + fmt(l.qty, 3) + ' ' + D.unitLbl(l.unit, l.qty) + ' × ' + money(l.price) + ' = ' + money(l.total)));
    L.push('───────────');
    if (t.disc) L.push('خصم: ' + money(t.disc));
    L.push('*الإجمالي: ' + money(t.total) + '*');
    L.push('المدفوع: ' + money(t.paid || 0));
    const rest = t.total - (t.paid || 0);
    if (rest > 0.004) L.push('الباقي: ' + money(rest));
    if (p) { const b = D.bal(p.id); L.push(b > 0.004 ? '📒 إجمالي حسابك لحد النهارده: ' + money(b) : '✅ حسابك خالص'); }
    L.push('شكرًا لتعاملكم معنا 🌱');
    if (st.phone) L.push('📞 ' + st.phone);
    return L.join('\n');
  }
  function receiptText(t) {
    const st = S().settings, p = D.party(t.party), b = p ? D.bal(p.id) : 0;
    return ['🥔 *' + (st.shop || 'دفتر التقاوي') + '*', 'إيصال استلام — ' + D.dateTxt(t.d), 'استلمنا من ' + (p ? p.name : '') + ' مبلغ *' + money(t.amount) + '*',
      b > 0.004 ? '📒 الباقي عليك: ' + money(b) : '✅ حسابك خالص', 'شكرًا 🌱', st.phone ? '📞 ' + st.phone : ''].filter(Boolean).join('\n');
  }
  ACT.shareTx = () => {
    const t = S().tx.find(x => x.id === cur().p.id); if (!t) return;
    const p = t.party && D.party(t.party);
    sendWa(p ? p.phone : '', t.t === 'sale' ? saleText(t) : receiptText(t));
  };
  const formOf = t => t.t === 'sale' || t.t === 'buy' ? ['trade', { kind: t.t }] : t.t === 'waste' || t.t === 'adj' ? ['stockMove', { kind: t.t }] : ['money', { kind: t.t }];
  ACT.again = () => {
    const t = S().tx.find(x => x.id === cur().p.id); if (!t) return toHome();
    const [s, q] = formOf(t); replace(s, q);
  };
  ACT.editTx = () => {
    const t = S().tx.find(x => x.id === cur().p.id); if (!t) return;
    const [s, q] = formOf(t); q.id = t.id; go(s, q);
  };
  ACT.delTx = async () => {
    const t = S().tx.find(x => x.id === cur().p.id); if (!t) return;
    const x = txInfo(t);
    if (!await confirmBox(`تمسح «${h(x.title)}»${x.amt != null ? ' بـ' + money(x.amt) : ''}؟<br><small>المخزن والحسابات هيرجعوا زي ما كانوا قبلها</small>`, 'امسحها', true)) return;
    D.delTx(t.id); toast('✅ اتمسحت'); back();
  };

  /* ================= اليومية ================= */
  SCREENS.day = p => {
    const d = p.d || dkey(), today = dkey(), r = D.stats(d, d);
    const ids = Object.keys(r.items).filter(id => r.items[id].kg > 0).sort((a, b) => r.items[b].money - r.items[a].money);
    const list = r.list.slice().reverse();
    const collNames = Object.keys(r.collFrom).map(id => (D.party(id) || {}).name).filter(Boolean);
    let html = bar('📅 اليومية') + `<div class="daynav"><button class="ic2" data-a="dayGo" data-v="${D.addDays(d, -1)}" aria-label="اليوم اللي قبله">→</button>
      <div class="dlbl"><b>${D.dayName(d)}</b><small>${d === today || d === D.addDays(today, -1) ? D.dateTxt(d) : ''}</small><input type="date" id="dPick" value="${d}" max="${today}"></div>
      <button class="ic2" data-a="dayGo" data-v="${D.addDays(d, 1)}" ${d >= today ? 'disabled' : ''} aria-label="اليوم اللي بعده">←</button></div>
      <div class="kgrid">${kbox('💰 المبيعات', money(r.sales), r.nSales ? D.tonsTxt(r.kg) + '، ' + fmt(r.nSales, 0) + ' فاتورة' : '')}${kbox('💵 المحصّل', money(r.collected), 'كاش ' + money(r.cashSales) + ' + ديون ' + money(r.coll))}${kbox('📒 آجل', money(r.credit))}${kbox('📤 اللي خرج', money(r.paidOut))}</div>
      <div class="card center"><small class="muted">صافي الخزنة ${D.dayName(d) === 'النهارده' || D.dayName(d) === 'امبارح' ? D.dayName(d) : 'اليوم ده'} (اللي دخل − اللي خرج)</small><div class="big-money ${r.cashNet < 0 ? 'red' : 'green'}">${money(r.cashNet)}</div></div>`;
    if (ids.length) html += `<div class="card"><h3>🥔 كل صنف اتباع منه قد إيه</h3><table class="tbl"><tr><th>الصنف</th><th>الكمية</th><th class="n">المبلغ</th></tr>${ids.map(id => { const it = D.item(id), x = r.items[id]; return `<tr><td><b>${h(D.itemName(it))}</b></td><td>${D.qtyTxt(x.kg, it)}</td><td class="n">${money(x.money)}</td></tr>`; }).join('')}
      ${r.disc ? `<tr><td colspan="2">خصومات</td><td class="n">− ${money(r.disc)}</td></tr>` : ''}<tr class="tot"><td>الإجمالي</td><td>${D.tonsTxt(r.kg)}</td><td class="n">${money(r.sales)}</td></tr></table></div>`;
    const expL = Object.keys(r.expCat).map(c => sumrow('— ' + h(c), money(r.expCat[c]), 'sm')).join('');
    if (r.list.length) html += `<div class="card"><h3>💵 الفلوس اللي دخلت</h3>${sumrow('كاش من البيع', money(r.cashSales))}${sumrow('تحصيل ديون قديمة', money(r.coll))}${collNames.length ? `<div class="hint">من: ${h(collNames.join('، '))}</div>` : ''}${r.cashIn ? sumrow('اتحط في الخزنة', money(r.cashIn)) : ''}
      <h3 class="mt">📤 الفلوس اللي خرجت</h3>${sumrow('للموردين', money(r.payOut + r.buyPaid))}${r.buyExp ? sumrow('مصاريف شحن', money(r.buyExp)) : ''}${sumrow('مصروفات', money(r.exp))}${expL}${r.cashOut ? sumrow('اتاخد من الخزنة', money(r.cashOut)) : ''}
      ${r.sales ? `<div class="hint center mt">📈 مكسب البيع ${D.dayName(d) === 'النهارده' ? 'النهارده' : 'اليوم ده'} تقريبًا: <b>${money(r.gross)}</b></div>` : ''}</div>`;
    html += `<div class="card list"><h3>كل الحركات (${fmt(list.length, 0)})</h3>${list.length ? list.map(t => txRow(t)).join('') : empty('مفيش حركات اليوم ده')}</div>
      ${list.length ? `<div class="grid2 pad"><button class="btn green" data-a="shareDay">💬 ابعت اليومية</button><button class="btn ghost" data-a="xlDay">📊 إكسل</button></div>` : ''}`;
    return html;
  };
  AFTER.day = () => { const el = $('#dPick'); el && el.addEventListener('change', () => { if (el.value) replace('day', { d: el.value }); }); };
  ACT.dayGo = v => { if (v <= dkey()) replace('day', { d: v }); };
  function dayText(d) {
    const r = D.stats(d, d), st = S().settings;
    const L = ['📅 *يومية ' + (st.shop || 'دفتر التقاوي') + '*', D.dateTxt(d), '───────────', '💰 المبيعات: ' + money(r.sales) + (r.kg ? ' (' + D.tonsTxt(r.kg) + ')' : '')];
    Object.keys(r.items).filter(id => r.items[id].kg > 0).forEach(id => { const it = D.item(id), x = r.items[id]; L.push('   • ' + D.itemName(it) + ': ' + D.qtyTxt(x.kg, it) + ' = ' + money(x.money)); });
    L.push('💵 المحصّل: ' + money(r.collected) + ' (كاش ' + money(r.cashSales) + ' + ديون ' + money(r.coll) + ')');
    L.push('📒 آجل: ' + money(r.credit));
    if (r.payOut + r.buyPaid) L.push('📤 للموردين: ' + money(r.payOut + r.buyPaid));
    if (r.buyExp) L.push('🚛 مصاريف شحن: ' + money(r.buyExp));
    if (r.exp) L.push('💸 مصروفات: ' + money(r.exp));
    L.push('───────────');
    L.push('🏦 *صافي الخزنة: ' + money(r.cashNet) + '*');
    if (r.sales) L.push('📈 مكسب البيع: ' + money(r.gross));
    return L.join('\n');
  }
  ACT.shareDay = () => sendWa('', dayText(cur().p.d || dkey()));
  ACT.xlDay = () => { const d = cur().p.d || dkey(); askAndSave(xlBook(d, d, 'يومية ' + D.dateTxt(d)), 'يومية-' + d + '.xlsx'); };

  /* ================= التقارير ================= */
  const PERIODS = [['today', 'النهارده'], ['yest', 'امبارح'], ['week', 'آخر ٧ أيام'], ['month', 'الشهر ده'], ['lmonth', 'الشهر اللي فات'], ['all', 'من الأول'], ['custom', 'من يوم لـيوم']];
  function periodRange(p) {
    const t = dkey(), [y, m] = t.split('-').map(Number);
    switch (p.per) {
      case 'today': return [t, t];
      case 'yest': return [D.addDays(t, -1), D.addDays(t, -1)];
      case 'week': return [D.addDays(t, -6), t];
      case 'lmonth': return [dkey(new Date(y, m - 2, 1)), dkey(new Date(y, m - 1, 0))];
      case 'all': return ['0000-01-01', '9999-12-31'];
      case 'custom': return [p.from || t.slice(0, 8) + '01', p.to || t];
      default: return [t.slice(0, 8) + '01', t];
    }
  }
  SCREENS.reports = p => {
    p.per = p.per || 'month';
    const [from, to] = periodRange(p), r = D.stats(from, to);
    const ids = Object.keys(r.items).filter(id => r.items[id].kg > 0 || r.items[id].wasteKg > 0).sort((a, b) => r.items[b].money - r.items[a].money);
    const maxM = Math.max(1, ...ids.map(id => r.items[id].money));
    const days = Object.keys(r.days).filter(d => r.days[d].sales > 0).sort().slice(-31);
    const maxD = Math.max(1, ...days.map(d => r.days[d].sales));
    const cust = Object.keys(r.cust).sort((a, b) => r.cust[b] - r.cust[a]).slice(0, 8);
    const exps = Object.keys(r.expCat).sort((a, b) => r.expCat[b] - r.expCat[a]);
    const lbl = p.per === 'all' ? 'كل الحسابات من أول الدفتر' : from === to ? D.dateTxt(from) : 'من ' + D.dateTxt(from) + ' لحد ' + D.dateTxt(to);
    let html = bar('📊 التقارير') + `<div class="chips pad scroll">${PERIODS.map(([k, l]) => `<button class="chip ${p.per === k ? 'on' : ''}" data-a="per" data-v="${k}">${l}</button>`).join('')}</div>
      ${p.per === 'custom' ? `<div class="grid2 pad"><div><label class="lbl">من</label><input type="date" class="inp" id="rFrom" value="${from}"></div><div><label class="lbl">لحد</label><input type="date" class="inp" id="rTo" value="${to}"></div></div>` : ''}
      <div class="pad muted center">${lbl}</div>
      <div class="kgrid">${kbox('💰 المبيعات', money(r.sales), D.tonsTxt(r.kg) + '، ' + fmt(r.nSales, 0) + ' فاتورة')}${kbox('📈 صافي المكسب', money(r.net), 'بعد المصروفات والهالك', r.net < 0 ? 'neg' : 'pos')}${kbox('💵 المحصّل', money(r.collected), 'كاش + تحصيل ديون')}${kbox('📒 آجل', money(r.credit), 'اتباع ولسه ما اتدفعش')}</div>
      <div class="card"><h3>🧮 حساب المكسب</h3>${sumrow('المبيعات', money(r.sales))}${sumrow('− تكلفة البضاعة اللي اتباعت', money(r.cost))}${sumrow('= مكسب البيع', money(r.gross), 'b')}${sumrow('− المصروفات', money(r.exp))}${r.waste ? sumrow('− الهالك', money(r.waste)) : ''}${sumrow('= صافي المكسب', money(r.net), 'big ' + (r.net < 0 ? 'red' : 'green'))}
        ${r.sales > 0 && r.cost === 0 ? '<div class="warn">⚠️ عشان المكسب يطلع صح لازم تسجّل الشحنات بأسعار الشرا، أو تكلفة الموجود لما تضيف الصنف</div>' : ''}</div>`;
    if (ids.length) html += `<div class="card"><h3>🥔 كل صنف</h3>${ids.map(id => { const it = D.item(id), x = r.items[id]; return `<div class="irep"><div class="irow"><b>${h(D.itemName(it))}</b><b>${money(x.money)}</b></div><div class="barw"><i style="width:${Math.max(2, Math.round(x.money / maxM * 100))}%;background:${itemColor(it)}"></i></div><div class="irow sm"><span>${x.kg ? D.qtyTxt(x.kg, it) : 'ما اتباعش'}</span><span>مكسب ${money(x.money - x.cost)}</span></div>${x.wasteKg ? `<div class="irow sm"><span class="red">هالك ${D.qtyTxt(x.wasteKg, it)}</span></div>` : ''}</div>`; }).join('')}</div>`;
    if (days.length > 1) html += `<div class="card"><h3>📆 المبيعات يوم بيوم</h3>${days.map(d => `<button class="dbar" data-go="day" data-d="${d}"><span>${D.dateTxt(d, false)}</span><div class="barw"><i style="width:${Math.max(2, Math.round(r.days[d].sales / maxD * 100))}%"></i></div><b>${money(r.days[d].sales)}</b></button>`).join('')}</div>`;
    if (cust.length) html += `<div class="card"><h3>🏆 أكتر الزباين شرا</h3>${cust.map((id, i) => { const x = D.party(id); return `<div class="sumrow"><span>${['🥇', '🥈', '🥉'][i] || '•'} ${h(id === '_' ? 'زباين نقدي (من غير اسم)' : x ? x.name : '—')}</span><b>${money(r.cust[id])}</b></div>`; }).join('')}</div>`;
    if (exps.length) html += `<div class="card"><h3>💸 المصروفات</h3>${exps.map(c => sumrow(h(c), money(r.expCat[c]))).join('')}${sumrow('الإجمالي', money(r.exp), 'b')}</div>`;
    if (r.buys || r.payOut) html += `<div class="card"><h3>🚛 المشتريات</h3>${sumrow('بضاعة وصلت', money(r.buys) + (r.buyKg ? '، ' + D.tonsTxt(r.buyKg) : ''))}${r.buyExp ? sumrow('مصاريف شحن', money(r.buyExp)) : ''}${sumrow('اتدفع للموردين', money(r.buyPaid + r.payOut))}</div>`;
    html += `<div class="pad"><button class="btn green" data-a="xlPeriod">📊 نزّل التقرير ده إكسل</button></div>`;
    return html;
  };
  AFTER.reports = p => {
    if (p.per !== 'custom') return;
    const f = $('#rFrom'), t = $('#rTo');
    const upd = () => { if (f.value && t.value) replace('reports', { per: 'custom', from: f.value <= t.value ? f.value : t.value, to: f.value <= t.value ? t.value : f.value }); };
    f.addEventListener('change', upd); t.addEventListener('change', upd);
  };
  ACT.per = v => { const p = cur().p; replace('reports', { per: v, from: p.from, to: p.to }); };
  ACT.xlPeriod = () => {
    const p = cur().p, [from, to] = periodRange(p), lbl = (PERIODS.find(x => x[0] === p.per) || [, ''])[1];
    askAndSave(xlBook(from, to, p.per === 'all' ? 'كل الحسابات' : from === to ? D.dateTxt(from) : 'من ' + D.dateTxt(from) + ' لحد ' + D.dateTxt(to)), 'تقرير-' + lbl.replace(/\s+/g, '-') + '-' + dkey() + '.xlsx');
  };

  /* ================= الخزنة ================= */
  SCREENS.cash = () => {
    const T = D.totals(), I = D.idx();
    const moves = I.sorted.filter(t => D.cashOf(t) !== 0).slice(-50).reverse();
    return bar('🏦 الخزنة') + `<div class="card center"><small class="muted">المفروض يكون في الخزنة دلوقتي</small><div class="big-money ${T.cash < 0 ? 'red' : ''}">${money(T.cash)}</div><small class="muted">كل الكاش اللي دخل − كل اللي خرج</small></div>
      <div class="grid2 pad"><button class="btn green" data-go="money" data-kind="cash" data-dir="in">➕ حطيت فلوس</button><button class="btn red" data-go="money" data-kind="cash" data-dir="out">➖ أخدت فلوس</button></div>
      <div class="hint pad">💡 لو عدّيت الفلوس اللي في الدرج ولقيتها مختلفة، سجّل الفرق بـ«حطيت» أو «أخدت» عشان الحساب يتظبط.</div>
      <div class="card list"><h3>آخر حركات الفلوس</h3>${moves.length ? moves.map(cashRow).join('') : empty('لسه مفيش حركة فلوس')}</div>`;
  };

  /* ================= الإعدادات والحفظ ================= */
  SCREENS.settings = () => {
    const st = S().settings, lb = st.lastBackup;
    return bar('⚙️ الإعدادات والحفظ') + `
      <div class="card"><h3>💾 النسخة الاحتياطية</h3>
        <div class="hint">كل الحسابات محفوظة على الموبايل ده بس. اعمل نسخة كل كام يوم وابعتها لنفسك على الواتساب أو الدرايف، عشان لو الموبايل ضاع أو اتعمله فورمات ترجّع كل حاجة.</div>
        <div class="okbox ${lb ? '' : 'warnbox'}">${lb ? 'آخر نسخة: ' + D.dayName(dkey(new Date(lb))) + ' ' + D.timeTxt(lb) : 'لسه ما عملتش ولا نسخة'}</div>
        <button class="btn green" data-a="backupShare">📤 ابعت نسخة (واتساب أو درايف)</button>
        <button class="btn ghost mt" data-a="backupDl">📥 نزّل نسخة على الموبايل</button>
        <button class="btn ghost mt" data-a="restore">♻️ رجّع الحسابات من نسخة</button>
        <input type="file" id="restoreFile" accept=".json,application/json" hidden></div>
      <div class="card"><h3>📊 إكسل</h3><div class="hint">ملف إكسل فيه كل الحسابات: الملخص، الأصناف، المبيعات، الفواتير، اليومية، الزباين، الموردين، وكل الحركات.</div><button class="btn ghost mt" data-a="xlAll">📊 نزّل كل الحسابات إكسل</button></div>
      <div class="card"><h3>🏪 بيانات المحل</h3>
        <div class="field"><label>اسم المحل</label><input class="inp" id="stShop" value="${h(st.shop)}"></div>
        <div class="field"><label>التليفون</label><input class="inp" id="stPhone" inputmode="tel" value="${h(st.phone)}"></div>
        <div class="field"><label>العنوان (بيظهر في الفاتورة)</label><input class="inp" id="stAddr" value="${h(st.addr)}"></div>
        <div class="field"><label>بتبيع غالبًا بإيه؟</label>${segHtml('stUnit', ['طن', 'شيكارة'], st.unit)}</div>
        <div class="field"><label>وزن الشيكارة المعتاد للأصناف الجديدة (كيلو)</label><input class="inp" id="stBag" inputmode="decimal" value="${h(st.bagKg)}"></div>
        <button class="btn" data-a="saveSettings">💾 احفظ البيانات</button></div>
      <div class="card"><h3>🧹 بداية جديدة</h3><button class="btn ghost red-t" data-a="wipe">🗑️ امسح كل الحسابات وابدأ من الأول</button></div>
      <div class="center muted pad">دفتر التقاوي — نسخة ${VERSION}</div>`;
  };
  AFTER.settings = () => {
    const f = $('#restoreFile');
    f.addEventListener('change', async () => {
      const file = f.files[0]; f.value = ''; if (!file) return;
      let txt, o; try { txt = await file.text(); o = JSON.parse(txt); } catch (e) { return toast('الملف ده مش نسخة من دفتر التقاوي'); }
      const d = o && o.app === 'taqawi' ? o.data : o;
      if (!d || !Array.isArray(d.tx) || !Array.isArray(d.items)) return toast('الملف ده مش نسخة من دفتر التقاوي');
      if (!await confirmBox(`النسخة دي فيها ${fmt(d.tx.length, 0)} حركة و${fmt(d.items.length, 0)} صنف و${fmt((d.parties || []).length, 0)} زبون ومورد${o.at ? '، واتعملت ' + D.dateTxt(dkey(new Date(o.at))) : ''}.<br><br>الحسابات اللي على الموبايل دلوقتي هتتشال ويتحط مكانها اللي في النسخة. متأكد؟`, 'أيوه رجّعها', true)) return;
      try { D.importJSON(txt); } catch (e) { return toast(e.message); }
      NAV[0] = { s: S().settings.setup ? 'home' : 'setup', p: {} };
      toHome(); toast('✅ الحسابات رجعت من النسخة');
    });
  };
  ACT.saveSettings = () => {
    const st = S().settings;
    st.shop = $('#stShop').value.trim(); st.phone = $('#stPhone').value.trim(); st.addr = $('#stAddr').value.trim();
    st.unit = segVal('stUnit') || st.unit; st.bagKg = num($('#stBag').value) || st.bagKg || 50; st.setup = true;
    D.save(); toast('✅ اتحفظ');
  };
  async function doBackup(share) {
    const blob = new Blob([D.exportJSON()], { type: 'application/json' });
    const ok = await saveFile(blob, 'نسخة-دفتر-التقاوي-' + dkey() + '.json', share);
    if (ok) { S().settings.lastBackup = Date.now(); D.save(); if (cur().s === 'settings') render(); }
  }
  ACT.backupShare = () => doBackup(true);
  ACT.backupDl = () => doBackup(false);
  ACT.restore = () => $('#restoreFile').click();
  ACT.xlAll = () => askAndSave(xlBook('0000-01-01', '9999-12-31', 'كل الحسابات'), 'دفتر-التقاوي-' + dkey() + '.xlsx');
  ACT.wipe = async () => {
    if (!await confirmBox('ده هيمسح <b>كل</b> الحسابات والأصناف والزباين من الموبايل ده.<br>اعمل نسخة احتياطية الأول لو محتاجها.', 'كمّل', true)) return;
    const v = await modal(`<div class="mmsg">علشان نتأكد، اكتب كلمة <b>امسح</b> في الخانة</div><input class="inp" name="w" autocomplete="off"><div class="mbtns"><button class="btn red" data-m="ok">امسح كل حاجة</button><button class="btn ghost" data-m="no">لأ، رجوع</button></div>`,
      m => setTimeout(() => { const i = m.querySelector('input'); i && i.focus(); }, 80));
    if (!v || D.norm(v.w) !== D.norm('امسح')) return toast('ما اتمسحش حاجة');
    D.wipe(); NAV[0] = { s: 'setup', p: {} }; toHome(); toast('✅ اتمسح كل حاجة');
  };

  /* ================= ملف الإكسل ================= */
  function xlBook(from, to, label) {
    const r = D.stats(from, to), I = D.idx(), T = D.totals(), st = S().settings;
    const H = a => a.map(v => ({ v, s: 'h' })), q = v => ({ v: Math.round(v * 1000) / 1000, s: 'q' }), tot = v => ({ v, s: 't' });
    const sheets = [];
    sheets.push({ name: 'الملخص', cols: [40, 20], rows: [
      [{ v: (st.shop || 'دفتر التقاوي') + ' — ' + label, s: 'T' }], [],
      H(['البند', 'المبلغ']),
      ['المبيعات', r2(r.sales)], ['عدد الفواتير', q(r.nSales)], ['الكمية اللي اتباعت (طن)', q(r.kg / 1000)],
      ['تكلفة البضاعة اللي اتباعت', r2(r.cost)], [tot('مكسب البيع'), tot(r2(r.gross))],
      ['المصروفات', r2(r.exp)], ['الهالك', r2(r.waste)], [tot('صافي المكسب'), tot(r2(r.net))], [],
      ['المحصّل (كاش من البيع + تحصيل ديون)', r2(r.collected)], ['آجل (اتباع ولسه ما اتدفعش)', r2(r.credit)],
      ['بضاعة وصلت', r2(r.buys)], ['اتدفع للموردين', r2(r.buyPaid + r.payOut)], ['مصاريف شحن', r2(r.buyExp)], [],
      H(['الوضع دلوقتي', '']),
      ['في الخزنة', r2(T.cash)], ['كل اللي ليك برّه عند الزباين', r2(T.owed)], ['اللي عليك للموردين', r2(T.weOwe)], ['قيمة المخزن بسعر الشرا', r2(T.stockValue)]
    ] });
    const z = { kg: 0, money: 0, cost: 0, wasteKg: 0, buyKg: 0 };
    sheets.push({ name: 'الأصناف', freeze: 1, cols: [16, 10, 12, 12, 14, 14, 14, 12, 14, 14, 14, 15, 15], rows: [
      H(['الصنف', 'الحجم', 'المنشأ', 'اتباع (طن)', 'المبيعات', 'التكلفة', 'المكسب', 'هالك (طن)', 'الموجود دلوقتي (طن)', 'الموجود (شيكارة)', 'سعر البيع للطن', 'تكلفة الطن عليك', 'قيمة الموجود']),
      ...S().items.map(it => { const x = r.items[it.id] || z, s = I.stock[it.id] || 0, c = I.cost[it.id] || 0;
        return [it.name, it.size || '', it.origin || '', q(x.kg / 1000), r2(x.money), r2(x.cost), r2(x.money - x.cost), q(x.wasteKg / 1000), q(s / 1000), q(s / D.unitKg('شيكارة', it)), r2(it.sell || 0), r2(c * 1000), r2(Math.max(s, 0) * c)]; })
    ] });
    const sales = r.list.filter(t => t.t === 'sale'), pn = t => { const p = t.party && D.party(t.party); return p ? p.name : 'زبون نقدي'; };
    const sRows = []; sales.forEach(t => t.lines.forEach(l => sRows.push([t.d, q(t.no), pn(t), D.itemName(D.item(l.item)), q(l.qty), l.unit, q(l.kg / 1000), r2(l.price), r2(l.total)])));
    sheets.push({ name: 'المبيعات', freeze: 1, cols: [12, 9, 22, 18, 9, 9, 10, 12, 14], rows: [H(['التاريخ', 'الفاتورة', 'الزبون', 'الصنف', 'الكمية', 'الوحدة', 'بالطن', 'السعر', 'المبلغ']), ...sRows,
      [tot('الإجمالي'), '', '', '', '', '', tot(Math.round(r.kg) / 1000), '', tot(r2(sales.reduce((s, t) => s + t.lines.reduce((a, l) => a + l.total, 0), 0)))]] });
    sheets.push({ name: 'الفواتير', freeze: 1, cols: [12, 9, 22, 14, 10, 14, 14, 14, 24], rows: [H(['التاريخ', 'الفاتورة', 'الزبون', 'قبل الخصم', 'الخصم', 'الإجمالي', 'المدفوع', 'الباقي (آجل)', 'ملاحظة']),
      ...sales.map(t => [t.d, q(t.no), pn(t), r2(t.total + (t.disc || 0)), r2(t.disc || 0), r2(t.total), r2(t.paid || 0), r2(t.total - (t.paid || 0)), t.note || '']),
      [tot('الإجمالي'), '', '', '', tot(r2(r.disc)), tot(r2(r.sales)), tot(r2(r.cashSales)), tot(r2(r.sales - r.cashSales)), '']] });
    const dk = Object.keys(r.days).sort();
    sheets.push({ name: 'اليومية', freeze: 1, cols: [12, 12, 14, 14, 14, 14], rows: [H(['التاريخ', 'اتباع (طن)', 'المبيعات', 'المحصّل', 'الآجل', 'المصروفات']),
      ...dk.map(d => { const x = r.days[d]; return [d, q(x.kg / 1000), r2(x.sales), r2(x.coll), r2(x.credit), r2(x.exp)]; }),
      [tot('الإجمالي'), tot(Math.round(r.kg) / 1000), tot(r2(r.sales)), tot(r2(r.collected)), tot(r2(r.credit)), tot(r2(r.exp))]] });
    const pr = k => S().parties.filter(x => x.k === k).sort((a, b) => (I.bal[b.id] || 0) - (I.bal[a.id] || 0)).map(x => [x.name, x.phone || '', x.place || '', r2(I.bal[x.id] || 0), I.last[x.id] || '']);
    sheets.push({ name: 'الزباين', freeze: 1, cols: [24, 15, 15, 15, 12], rows: [H(['الاسم', 'التليفون', 'البلد', 'عليه دلوقتي', 'آخر حركة']), ...pr('c'), [tot('الإجمالي'), '', '', tot(r2(T.owed)), '']] });
    sheets.push({ name: 'الموردين', freeze: 1, cols: [24, 15, 15, 15, 12], rows: [H(['الاسم', 'التليفون', 'البلد', 'ليه عندك دلوقتي', 'آخر حركة']), ...pr('s'), [tot('الإجمالي'), '', '', tot(r2(T.weOwe)), '']] });
    sheets.push({ name: 'كل الحركات', freeze: 1, cols: [12, 28, 40, 14, 16, 24], rows: [H(['التاريخ', 'الحركة', 'التفاصيل', 'المبلغ', 'أثرها على الخزنة', 'ملاحظة']),
      ...r.list.map(t => { const x = txInfo(t); return [t.d, x.title, x.sub, x.amt != null ? r2(x.amt) : '', r2(D.cashOf(t)), t.note || '']; })] });
    return XLSX.build(sheets);
  }

  /* ================= البداية ================= */
  function init() {
    D.load();
    try { navigator.storage && navigator.storage.persist && navigator.storage.persist().catch(() => {}); } catch (e) {}
    NAV.push({ s: S().settings.setup ? 'home' : 'setup', p: {} });
    history.replaceState({ n: 1 }, '');
    render(true);
    if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  addEventListener('storage', e => { if (e.key === D.KEY) { D.load(); render(); } });
  let lastDay = dkey();
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && dkey() !== lastDay) { lastDay = dkey(); if (cur() && cur().s === 'home') render(); } });
  window.APP = { go, render, NAV, xlBook, saleText, dayText };
  init();
})();

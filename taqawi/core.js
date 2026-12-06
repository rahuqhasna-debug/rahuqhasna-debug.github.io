/* دفتر التقاوي — البيانات والحسابات (كل حاجة محفوظة على الموبايل نفسه) */
(function (G) {
  'use strict';
  const KEY = 'taqawi-db-v1';

  /* ---------- أدوات ---------- */
  const pad = n => String(n).padStart(2, '0');
  const dkey = (d = new Date()) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const dOf = k => { const [y, m, d] = String(k).split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (k, n) => { const x = dOf(k); x.setDate(x.getDate() + n); return dkey(x); };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  // يحوّل الأرقام العربي لإنجليزي ويشيل الفواصل
  const toEn = s => String(s == null ? '' : s).replace(/[٠-٩]/g, c => c.charCodeAt(0) - 1632).replace(/[۰-۹]/g, c => c.charCodeAt(0) - 1776)
    .replace(/[٬,\s]/g, '').replace(/٫/g, '.');
  const num = s => { const v = parseFloat(toEn(s).replace(/[^\d.\-]/g, '')); return isFinite(v) ? v : 0; };
  const r2 = x => { const v = Math.round((+x || 0) * 100) / 100; return Math.abs(v) < 0.005 ? 0 : v; };
  const fmt = (n, d = 2) => { let v = +n || 0; if (Math.abs(v) < Math.pow(10, -d) / 2) v = 0; return v.toLocaleString('ar-EG', { maximumFractionDigits: d }); };
  // الأرقام بالسالب بتتكتب «ناقص» عشان علامة الناقص بتتلخبط مع الكتابة العربي
  const money = n => { const v = r2(n); return (v < 0 ? 'ناقص ' : '') + fmt(Math.abs(v)) + ' ج'; };
  const norm = s => String(s || '').replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').trim().toLowerCase();

  const DAYS = ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];
  const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  const yearTxt = y => y.toLocaleString('ar-EG', { useGrouping: false });
  function dateTxt(k, withDay = true) {
    const x = dOf(k);
    return (withDay ? DAYS[x.getDay()] + ' ' : '') + fmt(x.getDate(), 0) + ' ' + MONTHS[x.getMonth()] +
      (x.getFullYear() !== new Date().getFullYear() ? ' ' + yearTxt(x.getFullYear()) : '');
  }
  function dayName(k) {
    const t = dkey();
    if (k === t) return 'النهارده';
    if (k === addDays(t, -1)) return 'امبارح';
    return dateTxt(k);
  }
  const timeTxt = ts => { if (!ts) return ''; const d = new Date(ts); let h = d.getHours(); const m = d.getMinutes(), am = h < 12; h = h % 12 || 12; return fmt(h, 0) + ':' + fmt(m, 0).padStart(2, '٠') + (am ? ' ص' : ' م'); };

  /* ---------- الحالة ---------- */
  let S = null, IDX = null;
  const blank = () => ({
    v: 1, created: Date.now(), changed: 0,
    settings: { shop: '', phone: '', addr: '', unit: 'طن', bagKg: 50, lastBackup: 0, setup: false },
    seq: { sale: 0, buy: 0 }, items: [], parties: [], tx: []
  });
  function fix() {
    const b = blank();
    S.settings = Object.assign(b.settings, S.settings || {});
    S.seq = Object.assign(b.seq, S.seq || {});
    ['items', 'parties', 'tx'].forEach(k => { if (!Array.isArray(S[k])) S[k] = []; });
  }
  function load() {
    try { S = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { S = null; }
    if (!S || typeof S !== 'object' || !Array.isArray(S.tx)) S = blank();
    fix(); IDX = null; return S;
  }
  function save() {
    S.changed = Date.now(); IDX = null;
    try { localStorage.setItem(KEY, JSON.stringify(S)); return true; }
    catch (e) { alert('الموبايل مليان ومفيش مكان يتحفظ فيه الحساب — امسح صور أو فيديوهات من الموبايل وجرب تاني'); return false; }
  }

  /* ---------- الأصناف والناس ---------- */
  const item = id => S.items.find(i => i.id === id);
  const party = id => S.parties.find(p => p.id === id);
  const itemName = it => it ? it.name + (it.size ? ' ' + it.size : '') : 'صنف ممسوح';
  const unitKg = (u, it) => u === 'طن' ? 1000 : u === 'شيكارة' ? (+(it && it.bagKg) || +S.settings.bagKg || 50) : 1;
  const bagsWord = n => { const a = Math.abs(n); return Number.isInteger(a) && a >= 3 && a <= 10 ? 'شكاير' : 'شيكارة'; };
  const unitLbl = (u, q) => u === 'شيكارة' ? bagsWord(q) : u;
  const tonsTxt = kg => Math.abs(kg) >= 1000 ? fmt(kg / 1000, 3) + ' طن' : fmt(kg, 1) + ' كيلو';
  function qtyTxt(kg, it) {
    kg = +kg || 0;
    if (Math.abs(kg) < 0.05) return 'مفيش';
    const t = tonsTxt(kg);
    if (!it) return t;
    const b = kg / unitKg('شيكارة', it), bs = fmt(b, 1) + ' ' + bagsWord(Math.round(b * 10) / 10);
    return S.settings.unit === 'شيكارة' ? bs + ' (' + t + ')' : t + ' (' + bs + ')';
  }
  // سعر الطن ← سعر الوحدة الأساسية (طن أو شيكارة)
  const perUnit = (perTon, it, u) => r2((+perTon || 0) * unitKg(u || S.settings.unit, it) / 1000);
  const perTon = (perU, it, u) => r2((+perU || 0) * 1000 / unitKg(u || S.settings.unit, it));

  /* ---------- الحسابات ---------- */
  const byTime = (a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : (a.ts || 0) - (b.ts || 0);
  // بيلف على كل الحركات بالترتيب ويطلع: المخزن، متوسط التكلفة، حساب كل زبون ومورد، والخزنة
  function idx() {
    if (IDX) return IDX;
    const I = { stock: {}, cost: {}, bal: {}, cash: 0, lineCost: {}, saleCost: {}, wasteCost: {}, last: {}, sorted: S.tx.slice().sort(byTime) };
    S.items.forEach(i => { I.stock[i.id] = 0; I.cost[i.id] = 0; });
    S.parties.forEach(p => { I.bal[p.id] = +p.open || 0; });
    const addStock = (id, kg, totalCost) => {
      const s0 = Math.max(I.stock[id] || 0, 0), c0 = I.cost[id] || 0;
      if (totalCost != null && kg > 0) I.cost[id] = (s0 * c0 + totalCost) / (s0 + kg);
      I.stock[id] = (I.stock[id] || 0) + kg;
    };
    for (const t of I.sorted) {
      const P = t.party && (t.party in I.bal) ? t.party : null;
      if (P) I.last[P] = t.d;
      if (t.t === 'buy') {
        const tk = (t.lines || []).reduce((s, l) => s + l.kg, 0);
        (t.lines || []).forEach(l => addStock(l.item, l.kg, l.total + (tk ? (t.exp || 0) * l.kg / tk : 0)));
        if (P) I.bal[P] += t.total - (t.paid || 0);
        I.cash -= (t.paid || 0) + (t.exp || 0);
      } else if (t.t === 'sale') {
        const lc = (t.lines || []).map(l => { const c = l.kg * (I.cost[l.item] || 0); I.stock[l.item] = (I.stock[l.item] || 0) - l.kg; return c; });
        I.lineCost[t.id] = lc; I.saleCost[t.id] = lc.reduce((a, b) => a + b, 0);
        if (P) I.bal[P] += t.total - (t.paid || 0);
        I.cash += t.paid || 0;
      } else if (t.t === 'in') { if (P) I.bal[P] -= t.amount; I.cash += t.amount; }
      else if (t.t === 'out') { if (P) I.bal[P] -= t.amount; I.cash -= t.amount; }
      else if (t.t === 'exp') I.cash -= t.amount;
      else if (t.t === 'cash') I.cash += t.amount;
      else if (t.t === 'waste') { I.wasteCost[t.id] = t.kg * (I.cost[t.item] || 0); I.stock[t.item] = (I.stock[t.item] || 0) - t.kg; }
      else if (t.t === 'adj') { if (t.kg > 0 && t.cpk) addStock(t.item, t.kg, t.kg * t.cpk); else I.stock[t.item] = (I.stock[t.item] || 0) + t.kg; }
    }
    return IDX = I;
  }
  const bal = id => r2(idx().bal[id] || 0);
  // أثر الحركة على الخزنة
  function cashOf(t) {
    switch (t.t) {
      case 'sale': return t.paid || 0;
      case 'in': return t.amount;
      case 'out': return -t.amount;
      case 'buy': return -((t.paid || 0) + (t.exp || 0));
      case 'exp': return -t.amount;
      case 'cash': return t.amount;
      default: return 0;
    }
  }
  function totals() {
    const I = idx(); let owed = 0, weOwe = 0;
    S.parties.forEach(p => { const b = I.bal[p.id] || 0; if (p.k === 'c' && b > 0.004) owed += b; if (p.k === 's' && b > 0.004) weOwe += b; });
    let stockValue = 0, stockKg = 0;
    S.items.forEach(i => { const s = I.stock[i.id] || 0; if (s > 0) { stockValue += s * (I.cost[i.id] || 0); stockKg += s; } });
    return { owed, weOwe, stockValue, stockKg, cash: I.cash };
  }

  // ملخص فترة من يوم لحد يوم
  function stats(from, to) {
    const I = idx();
    const r = { sales: 0, cost: 0, disc: 0, cashSales: 0, credit: 0, coll: 0, payOut: 0, buys: 0, buyPaid: 0, buyExp: 0, buyKg: 0,
      exp: 0, expCat: {}, waste: 0, wasteKg: 0, kg: 0, cashIn: 0, cashOut: 0, items: {}, days: {}, cust: {}, collFrom: {}, nSales: 0, list: [] };
    const it = id => r.items[id] || (r.items[id] = { kg: 0, money: 0, cost: 0, wasteKg: 0, buyKg: 0 });
    for (const t of I.sorted) {
      if (t.d < from || t.d > to) continue;
      r.list.push(t);
      const day = r.days[t.d] || (r.days[t.d] = { sales: 0, coll: 0, credit: 0, exp: 0, kg: 0 });
      if (t.t === 'sale') {
        r.sales += t.total; r.cost += I.saleCost[t.id] || 0; r.disc += t.disc || 0; r.cashSales += t.paid || 0;
        r.credit += Math.max(t.total - (t.paid || 0), 0); r.nSales++;
        day.sales += t.total; day.coll += t.paid || 0; day.credit += Math.max(t.total - (t.paid || 0), 0);
        (t.lines || []).forEach((l, i) => { const x = it(l.item); x.kg += l.kg; x.money += l.total; x.cost += (I.lineCost[t.id] || [])[i] || 0; r.kg += l.kg; day.kg += l.kg; });
        const ck = t.party || '_'; r.cust[ck] = (r.cust[ck] || 0) + t.total;
      } else if (t.t === 'in') { r.coll += t.amount; day.coll += t.amount; r.collFrom[t.party] = (r.collFrom[t.party] || 0) + t.amount; }
      else if (t.t === 'out') r.payOut += t.amount;
      else if (t.t === 'buy') { r.buys += t.total; r.buyPaid += t.paid || 0; r.buyExp += t.exp || 0; (t.lines || []).forEach(l => { it(l.item).buyKg += l.kg; r.buyKg += l.kg; }); }
      else if (t.t === 'exp') { const c = t.cat || 'حاجات تانية'; r.exp += t.amount; r.expCat[c] = (r.expCat[c] || 0) + t.amount; day.exp += t.amount; }
      else if (t.t === 'waste') { r.waste += I.wasteCost[t.id] || 0; r.wasteKg += t.kg; it(t.item).wasteKg += t.kg; }
      else if (t.t === 'cash') { if (t.amount >= 0) r.cashIn += t.amount; else r.cashOut -= t.amount; }
    }
    r.collected = r.cashSales + r.coll;                 // كل الكاش اللي دخل من الزباين
    r.gross = r.sales - r.cost;                         // مكسب البيع
    r.net = r.gross - r.exp - r.waste;                  // صافي المكسب
    r.paidOut = r.payOut + r.buyPaid + r.buyExp + r.exp; // كل اللي خرج
    r.cashNet = r.collected - r.paidOut + r.cashIn - r.cashOut;
    return r;
  }

  // كشف حساب زبون أو مورد (من الأقدم للأحدث مع الرصيد بعد كل حركة)
  function statement(pid) {
    const p = party(pid); if (!p) return [];
    let b = +p.open || 0; const rows = [];
    if (b) rows.push({ open: true, plus: b > 0 ? b : 0, minus: b < 0 ? -b : 0, bal: b });
    for (const t of idx().sorted) {
      if (t.party !== pid) continue;
      let plus = 0, minus = 0;
      if (t.t === 'sale' || t.t === 'buy') { plus = t.total; minus = t.paid || 0; }
      else if (t.t === 'in' || t.t === 'out') minus = t.amount;
      else continue;
      b += plus - minus;
      rows.push({ t, plus, minus, bal: b });
    }
    return rows;
  }

  /* ---------- تسجيل ومسح ---------- */
  function putTx(t) {
    if (!t.id) { t.id = uid(); t.ts = Date.now(); S.tx.push(t); }
    else { const i = S.tx.findIndex(x => x.id === t.id); if (i >= 0) S.tx[i] = t; else S.tx.push(t); }
    save(); return t;
  }
  function delTx(id) { S.tx = S.tx.filter(x => x.id !== id); save(); }
  const usedItem = id => S.tx.some(t => t.item === id || (t.lines || []).some(l => l.item === id));
  const usedParty = id => S.tx.some(t => t.party === id);
  function addItem(o) {
    const it = Object.assign({ id: uid(), name: '', size: '', origin: '', bagKg: +S.settings.bagKg || 50, sell: 0, min: 0, off: false, created: Date.now() }, o);
    S.items.push(it); save(); return it;
  }
  function addParty(o) {
    const p = Object.assign({ id: uid(), k: 'c', name: '', phone: '', place: '', open: 0, note: '', off: false, created: Date.now() }, o);
    S.parties.push(p); save(); return p;
  }

  /* ---------- النسخة الاحتياطية ---------- */
  const exportJSON = () => JSON.stringify({ app: 'taqawi', v: 1, at: Date.now(), data: S });
  function importJSON(txt) {
    let o; try { o = JSON.parse(txt); } catch (e) { throw new Error('الملف ده مش نسخة من دفتر التقاوي'); }
    const d = o && o.app === 'taqawi' ? o.data : o;
    if (!d || !Array.isArray(d.tx) || !Array.isArray(d.items) || !Array.isArray(d.parties)) throw new Error('الملف ده مش نسخة من دفتر التقاوي');
    S = d; fix(); save(); return S;
  }
  function wipe() { S = blank(); save(); }

  G.DB = {
    KEY, load, save, wipe, get S() { return S; },
    dkey, dOf, addDays, uid, toEn, num, r2, fmt, money, norm, dateTxt, dayName, timeTxt, DAYS, MONTHS,
    item, party, itemName, unitKg, unitLbl, bagsWord, tonsTxt, qtyTxt, perUnit, perTon,
    idx, bal, cashOf, totals, stats, statement,
    putTx, delTx, usedItem, usedParty, addItem, addParty, exportJSON, importJSON
  };
})(typeof window !== 'undefined' ? window : globalThis);

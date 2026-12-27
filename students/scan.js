/* © 2026 مستر شريف حشيش — جميع الحقوق محفوظة. ممنوع النسخ أو التعديل أو إعادة الاستخدام أو النشر بدون إذن كتابي من مستر شريف حشيش. */
/* طلابي — «📷 امسح الباركود»: درجات اليوم من شاشة الحصة للموبايل
   الشاشة بتعرض كود واحد أو كذا كود بيتقلبوا لوحدهم. الموبايل بيلقطهم كلهم، ويوريك اللي هيتنقل، وبعد التأكيد:
   - درجة كل طالب بتروح لحصته (حصة مجموعته في اليوم ده) في «أسئلة الحصة»
   - طلاب المجموعات اللي اتسألت النهارده ومالهمش درجة في ولا مجموعة = غياب (لو مش متسجل لهم حاجة)
   - الفلوس وباقي البيانات ما بتتلمسش */
'use strict';

// ---------- قراءة النص ----------
function parseDay(txt) {
  const L = String(txt || '').replace(/\r/g, '').split('\n');
  if (L[0] !== 'TLB1' || !/^\d{4}-\d\d-\d\d$/.test(L[1] || '')) return null;
  const out = { date: L[1], sits: [] }; let s = null;
  for (const line of L.slice(2)) {
    if (!line.trim()) continue;
    const f = line.split('\t');
    if (f[0] === 'S') { s = { gids: (f[1] || '').split('+').filter(Boolean), t: f[2] || '', les: f[3] || '', rows: [] }; out.sits.push(s); continue; }
    if (!s) continue;
    const r = +f[1] || 0, a = +f[2] || 0; if (!a) continue;
    if (f[0].startsWith('~')) s.rows.push({ name: f[0].slice(1), r, a }); else s.rows.push({ id: f[0], r, a });
  }
  return out;
}
const hashTxt = t => { let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33 + t.charCodeAt(i)) >>> 0; return h.toString(36) + t.length.toString(36); };

// ---------- تجهيز اللي هيتنقل ----------
// نفس الدرس اتقسم على يومين: حصة نفس المجموعة بنفس الدرس من يوم أو اتنين قبل التاريخ ده
function prevSame(gid, date, les) {
  return S.sessions.find(x => { const df = (Date.parse(date) - Date.parse(x.date)) / 864e5;
    return x.gid === gid && df > 0 && df <= 2 && les.some(l => (x.lesson || '').includes(l) || Object.values((x.qz && x.qz.tt) || {}).some(t => t.includes(l))); });
}

// الشاشة ممكن تبعت درجات امبارح تاني مع درجات النهارده: نفس الدرجة من نفس يوم الشاشة اتنقلت قبل كده = ما تتكتبش تاني
function sentBefore(o, d) {
  const id = o.st.id, tt = o.les.length ? 'أسئلة الحصة: ' + o.les.join(' + ') : undefined;
  return S.sessions.some(x => x.date < d.date && x.qz && x.qz.s && x.qz.s[id] === o.r && (x.qz.m || {})[id] === o.a && (x.qz.tt || {})[id] === tt &&
    Object.values(S.qrLog || {}).some(l => l.sd === d.sd && l.date === x.date));
}

function planDay(d) {
  const per = new Map(), miss = [], gset = new Set();
  d.sits.forEach(s => {
    s.rows.forEach(r => {
      let st = r.id ? stu(r.id) : null;
      if (!st && r.name) { const n = norm(r.name), c = S.students.filter(x => norm(x.name) === n); if (c.length === 1) st = c[0]; }
      if (!st) { miss.push(r.name || r.id); return; }
      const o = per.get(st.id) || { st, r: 0, a: 0, les: [] };
      o.r += r.r; o.a += r.a; if (s.les && !o.les.includes(s.les)) o.les.push(s.les); per.set(st.id, o);
    });
  });
  // المجموعة اللي كل درجاتها اتنقلت قبل كده ما يتحسبش لها غياب من جديد
  const old = new Set([...per.values()].filter(o => sentBefore(o, d)).map(o => o.st.id));
  d.sits.forEach(s => { if (!s.rows.length || s.rows.some(r => { const o = r.id ? per.get(r.id) : null; return !o || !old.has(o.st.id); })) s.gids.forEach(g => gset.add(g)); });
  // الغياب: طلاب المجموعات اللي اتسألت النهارده، وما اتسألوش في ولا مجموعة
  const abs = [];
  gset.forEach(gid => groupStudents(gid).forEach(st => {
    if (per.has(st.id)) return;
    const x = sessionOn(st.gid, d.date);
    if (x && (x.marks[st.id] || qzOf(x, st.id))) return; // متسجل له حاجة قبل كده: ما نلمسهوش
    if (cycWait(gid, d.date) || cycPresent(st, d.date, d.sits.filter(s => s.gids.includes(gid) && s.les).map(s => s.les))) return; // غياب بالدورة: حضر أي مجموعة تانية = مش غايب، والخامسة بتستنى لآخر السبت
    const p = prevSame(gid, d.date, d.sits.filter(s => s.gids.includes(gid) && s.les).map(s => s.les));
    if (p && (p.marks[st.id] || qzOf(p, st.id))) return; // حضر أو غاب في نفس الدرس قبلها: ما يتكررش
    abs.push(st);
  }));
  return { per: [...per.values()].filter(o => !old.has(o.st.id)).sort((a, b) => byName(a.st, b.st)), miss, abs, gids: [...gset] };
}

function applyDay(d, plan, key) {
  const absCode = (S.codes.find(k => k.att === 'a') || {}).c || 'غ';
  const presCode = (S.codes.find(k => k.c === 'ح') || S.codes.find(k => k.att === 'p' && !k.lvl) || {}).c;
  const now = new Date(), nowD = iso(now), nowT = pad(now.getHours()) + ':' + pad(now.getMinutes());
  const bak = [], keep = x => { if (x && !bak.some(b => b.id === x.id)) bak.push(JSON.parse(JSON.stringify(x))); };
  plan.per.forEach(o => {
    const x = ensureSession(o.st.gid, d.date);
    const p = prevSame(o.st.gid, d.date, o.les); if (p && p.marks[o.st.id] === absCode && !qzOf(p, o.st.id) && p.qrAt && (!p.qrA || p.qrA[o.st.id])) { keep(p); delete p.marks[o.st.id]; if (p.qrA) delete p.qrA[o.st.id]; } // كان غايب وجه في تكملة الدرس
    cycSessions(o.st.gid, d.date, o.les).forEach(y => { if (y !== x && isA(y.marks[o.st.id])) { keep(y); delete y.marks[o.st.id]; if (y.qrA) delete y.qrA[o.st.id]; } }); // حضر في مجموعة/يوم تاني من نفس الدورة = يشيل الغياب
    x.qrAt = x.qrAt || now.getTime(); x.qrDay = x.qrDay || nowD; x.qrTm = x.qrTm || nowT; // وقت الموبايل بس
    if (x.marks[o.st.id] === absCode && x.qrA && x.qrA[o.st.id]) { keep(x); delete x.marks[o.st.id]; delete x.qrA[o.st.id]; }
    if (x.qz && x.qz.s && x.qz.s[o.st.id] !== undefined && x.qz.s[o.st.id] !== o.r) keep(x);
    if (presCode && !x.marks[o.st.id]) { x.marks[o.st.id] = presCode; x.qrP = x.qrP || {}; x.qrP[o.st.id] = 1; } // اتسأل = حاضر (لو مالوش رمز)
    x.qz = x.qz || { t: 'أسئلة الحصة', max: 0, s: {}, m: {}, tt: {} };
    x.qz.s = x.qz.s || {}; x.qz.m = x.qz.m || {}; x.qz.tt = x.qz.tt || {};
    x.qz.s[o.st.id] = o.r; x.qz.m[o.st.id] = o.a; if (o.les.length) x.qz.tt[o.st.id] = 'أسئلة الحصة: ' + o.les.join(' + ');
    x.qz.max = Math.max(+x.qz.max || 0, o.a);
    if (!x.lesson && o.les.length) x.lesson = o.les.join(' + ');
  });
  plan.abs.forEach(st => { const x = ensureSession(st.gid, d.date); x.qrAt = x.qrAt || now.getTime(); x.qrDay = x.qrDay || nowD; x.qrTm = x.qrTm || nowT; if (!x.marks[st.id]) { x.marks[st.id] = absCode; x.qrA = x.qrA || {}; x.qrA[st.id] = 1; } });
  if (bak.length) S.qrFixBak = (S.qrFixBak || []).concat([{ at: now.getTime(), ss: bak }]);
  S.qrIn = S.qrIn || {}; S.qrIn[key] = now.getTime();
  S.qrLog = S.qrLog || {}; if (!S.qrLog[key]) S.qrLog[key] = { at: now.getTime(), date: d.date, sd: d.sd || '', n: plan.per.length, gids: plan.gids };
  save(); refreshCodes && refreshCodes();
}

const qrOldDay = sd => sd >= '2020-01-01' && sd !== today();
function reviewDay(txt) {
  const d = parseDay(txt); if (!d) return toast('❌ ده مش كود درجات من شاشة الحصة');
  // 2026-12-18: تاريخ الشاشة (ساعتها غلط) مابقاش بيتستخدم. اليوم = يوم الموبايل وقت المسح، وإعادة مسح نفس الكود بترجع لنفس اليوم (من غير تكرار).
  // كود من يوم سابق بتاريخ شاشة سليم (٢٠٢٠+) ما يتنقلش: الباركود لشغل النهارده بس. (تاريخ شاشة أقدم من كده = ساعة غلط، بيتكمل زي ما هو)
  if (qrOldDay(d.date)) return toast('⚠️ الكود ده لشغل يوم ' + fmtDay(d.date) + ' مش النهارده. افتح كود النهارده من شاشة الحصة.');
  const key = hashTxt(txt); d.sd = d.date; d.date = (S.qrLog && S.qrLog[key] && S.qrLog[key].date) || today();
  const plan = planDay(d), done = S.qrIn && S.qrIn[key];
  const gn = plan.gids.map(g => (grp(g) || {}).name).filter(Boolean).join('، ');
  const line = o => { const p = o.a ? o.r / o.a : 0, e = p >= .9 ? '🌟' : p >= .8 ? '⭐' : p >= .65 ? '👍' : p >= .5 ? '📘' : '📌';
    return `<div class="row" style="padding:8px 10px">${avatar(o.st)}<div class="t"><b>${esc(o.st.name)}</b><small>${esc((grp(o.st.gid) || {}).name || '')}</small></div><span class="chip">${e} ${ar(o.r)} من ${ar(o.a)}</span></div>`; };
  const les = {};
  d.sits.forEach(x => x.rows.forEach(r => { const o = les[x.les || 'أسئلة الحصة'] = les[x.les || 'أسئلة الحصة'] || [0, 0]; o[0] += r.r; o[1] += r.a; }));
  const lesBox = Object.entries(les).filter(([, o]) => o[1]).map(([n, o]) => { const v = Math.round(o[0] / o[1] * 100); return `<div>${v >= 70 ? '💪 أقوياء في' : '📌 ضعاف في'} ${esc(n)} <b>${ar(v)}٪</b></div>`; }).join('');
  openSheet(`<h3>📥 درجات ${d.date === today() ? 'النهارده' : fmtDay(d.date)}</h3>
    ${done ? `<div class="banner red" style="margin-bottom:10px"><span class="be">⚠️</span><span>الكود ده اتنقل قبل كده. لو نقلته تاني الدرجات هتتكتب نفس الحاجة (مش هتتكرر).</span></div>` : ''}
    <p class="muted" style="margin-top:0">${esc(gn)}، ${d.sits.length === 1 ? 'مجموعة واحدة على الشاشة' : nOf(d.sits.length, 'مجموعة على الشاشة', 'مجموعات على الشاشة')}</p>
    ${lesBox ? `<div class="card"><b>📊 مستوى الحصة</b>${lesBox}</div>` : ''}
    <div class="card"><b>✅ هيتنقل ${nOf(plan.per.length, 'طالب', 'طلاب')}</b><div style="max-height:40vh;overflow:auto;margin-top:6px">${plan.per.map(line).join('')}</div></div>
    ${plan.abs.length ? `<div class="card"><b class="bad">❌ غياب: ${nOf(plan.abs.length, 'طالب', 'طلاب')}</b><small class="muted" style="display:block">ما اتسألوش في ولا مجموعة النهارده، فهيتكتبلهم غياب</small><div style="margin-top:6px;font-size:14px">${plan.abs.map(s => esc(s.name)).join('، ')}</div></div>` : ''}
    ${plan.miss.length ? `<div class="card"><b>❓ ${nOf(plan.miss.length, 'اسم', 'أسماء')} مش لاقيهم في طلابي</b><div style="margin-top:6px;font-size:14px">${plan.miss.map(esc).join('، ')}</div><small class="muted">دول اتضافوا على الشاشة بإيد. ضيفهم في طلابي بنفس الاسم وصوّر الكود تاني.</small></div>` : ''}
    <p class="muted" style="font-size:12.5px">💰 الفلوس وباقي البيانات مش هتتلمس.</p>
    <div class="btns"><button class="btn" data-act="dayOk">✅ انقلهم</button><button class="btn g" data-act="closeSheet">رجوع</button></div>`);
  ACT.dayOk = () => { applyDay(d, plan, key); closeSheet(false, () => { refresh(); confetti(80); toast('✅ اتنقلت درجات ' + nOf(plan.per.length, 'طالب', 'طلاب')); }); };
}

// ---------- الكاميرا ----------
let SCAN = null;
async function scanFrames(onText) {
  const parts = {}; let total = 0, bid = '';
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center';
  box.innerHTML = '<video playsinline muted style="width:100%;height:100%;object-fit:cover"></video><div id="scT" style="position:absolute;top:16px;left:12px;right:12px;text-align:center;color:#fff;font:800 18px Cairo,sans-serif;background:rgba(0,0,0,.55);border-radius:14px;padding:10px">وجّه الكاميرا على الكود اللي على الشاشة</div><div style="position:absolute;width:70vmin;height:70vmin;border:4px solid #22c55e;border-radius:24px;box-shadow:0 0 0 2000px rgba(0,0,0,.35)"></div><button id="scX" style="position:absolute;bottom:24px;font:800 18px Cairo,sans-serif;padding:10px 26px;border-radius:16px;border:0;background:#fff">إلغاء</button>';
  document.body.appendChild(box);
  const v = box.querySelector('video'), T = box.querySelector('#scT');
  let st = null, stop = false;
  const end = () => { stop = true; try { st && st.getTracks().forEach(t => t.stop()); } catch (e) {} box.remove(); SCAN = null; };
  box.querySelector('#scX').onclick = end; SCAN = end;
  // 2026-12-13: الكاميرا كانت بتفتح ومش بتقرا. بقينا نستخدم الطريقتين مع بعض (قارئ الموبايل + jsQR)،
  // ونقرا المربع الأخضر بس بدقة أعلى، ونطلب فوكس تلقائي ودقة أعلى.
  try { st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } }); }
  catch (e) { try { st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); } catch (e2) { end(); toast('❌ الكاميرا مش متاحة. اسمح للبرنامج يستخدم الكاميرا، أو افتح ملف الدرجات'); return; } }
  if (stop) { try { st.getTracks().forEach(t => t.stop()); } catch (e) {} return; }
  v.srcObject = st; await v.play().catch(() => {});
  try { const tr = st.getVideoTracks()[0], cap = tr.getCapabilities ? tr.getCapabilities() : {}; if (cap.focusMode && cap.focusMode.includes('continuous')) await tr.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }); } catch (e) {}
  let det = null, detBad = 0;
  if ('BarcodeDetector' in window) { try { const f = BarcodeDetector.getSupportedFormats ? await BarcodeDetector.getSupportedFormats() : ['qr_code']; if (f.includes('qr_code')) det = new BarcodeDetector({ formats: ['qr_code'] }); } catch (e) { det = null; } }
  if (!window.jsQR) await new Promise(ok => { const s = document.createElement('script'); s.src = 'jsqr.js'; s.onload = ok; s.onerror = ok; document.head.appendChild(s); });
  const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
  let n = 0;
  const viaJs = full => {
    const vw = v.videoWidth, vh = v.videoHeight; if (!window.jsQR || !vw) return [];
    // المربع الأخضر = 70% من أصغر بعد في الشاشة، والفيديو object-fit:cover
    let sx = 0, sy = 0, sw = vw, sh = vh;
    if (!full) { const k = Math.max(innerWidth / vw, innerHeight / vh), side = Math.min(vw, vh, Math.min(innerWidth, innerHeight) * 0.8 / k); sw = sh = side; sx = (vw - side) / 2; sy = (vh - side) / 2; }
    const sc = Math.min(1, 1000 / Math.max(sw, sh)), w = Math.round(sw * sc), h = Math.round(sh * sc);
    cv.width = w; cv.height = h; cx.drawImage(v, sx, sy, sw, sh, 0, 0, w, h);
    const r = jsQR(cx.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: 'attemptBoth' }); return r ? [r.data] : [];
  };
  const read = async () => {
    n++;
    if (det && detBad < 5) {
      try { const r = await det.detect(v); detBad = 0; if (r.length) return r.map(x => x.rawValue); }
      catch (e) { detBad++; }
    }
    return viaJs(n % 3 === 0);
  };
  const tick = async () => {
    if (stop) return;
    try {
      for (const raw of await read()) {
        const m = /^TQ\|(\w+)\|(\d+)\|(\d+)\|([\s\S]*)$/.exec(raw);
        if (!m) { if (raw.startsWith('TLB1')) { end(); onText(raw); return; } continue; }
        if (bid && m[1] !== bid) { for (const k in parts) delete parts[k]; }
        bid = m[1]; total = +m[3];
        if (!parts[m[2]]) { parts[m[2]] = m[4]; try { navigator.vibrate && navigator.vibrate(40); } catch (e) {} }
        const got = Object.keys(parts).length;
        T.textContent = total > 1 ? `اتلقط ${ar(got)} من ${ar(total)}… سيب الكاميرا على الشاشة` : 'تمام ✓';
        if (got >= total) { let t = ''; for (let i = 1; i <= total; i++) t += parts[i]; end(); onText(t); return; }
      }
    } catch (e) {}
    setTimeout(tick, 60);
  };
  tick();
}

ACT.scanDay = () => scanFrames(reviewDay);
ACT.dayFile = () => pickFile('.txt,text/plain', async f => reviewDay(await f.text()));
ACT.scanMenu = () => openSheet(`<h3>📷 درجات شاشة الحصة</h3><p class="muted" style="margin-top:0">في آخر اليوم دوس على الشاشة «🔳 انقل درجات النهاردة للموبايل»، وصوّر الكود من هنا.</p>
  <div class="btns" style="flex-direction:column"><button class="btn w" data-act="scanGo">📷 امسح الباركود</button><button class="btn g w" data-act="dayFileGo">📄 عندي ملف الدرجات</button><button class="btn g w" data-act="qrFixGo">🛠️ صحّح تواريخ اللي اتمسح قبل كده</button></div>`);
// 2026-12-13: الكاميرا بتفتح على طول من نفس الدوسة (فوق القايمة)، من غير ما نقفل القايمة الأول.
// قفل القايمة كان بيعمل «رجوع» في المتصفح، والرجوع ده كان بيقفل الكاميرا أول ما تفتح.
// زرار «إلغاء» بيرجّعك للقايمة، وزرار الرجوع بتاع الموبايل بيقفل الاتنين.
ACT.scanGo = () => ACT.scanDay();
ACT.dayFileGo = () => closeSheet(false, () => ACT.dayFile());
addEventListener('popstate', () => { if (SCAN) SCAN(); });

// ---------- ملخص تحضير الحصة (يتحط في شاشة الحصة) ----------
function sessSummary(sts, marks, x) {
  let p = 0, a = 0, e = 0; sts.forEach(s => { const k = CODE(marks[s.id]); if (!k) return; if (k.att === 'a') a++; else if (k.att === 'e') e++; else p++; });
  const n = sts.length; if (!n) return '';
  let qv = 0, qm = 0; sts.forEach(s => { const q = qzOf(x, s.id); if (q && q.max) { qv += q.v; qm += q.max; } });
  const pc = Math.round(p / n * 100), qp = qm ? Math.round(qv / qm * 100) : null;
  return `<div class="card" style="padding:12px"><b>📊 ملخص ${esc((x && x.lesson) || 'الحصة')}</b><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px"><span class="chip">👥 الكل ${ar(n)}</span><span class="chip" style="background:#dcfce7;color:#166534">✅ حاضر ${ar(p)}</span><span class="chip" style="background:#fee2e2;color:#991b1b">❌ غايب ${ar(a)}</span><span class="chip">📈 حضور ${ar(pc)}٪</span>${qp != null ? `<span class="chip">🎯 تقييم الأسئلة ${ar(qp)}٪</span>` : ''}${n - p - a - e > 0 ? `<span class="chip">⏳ ${ar(n - p - a - e)} لسه</span>` : ''}</div>${x && x.qrAt ? `<small class="muted" style="display:block;margin-top:6px">📷 اتنقلت بالباركود ${esc(fmtDay(x.qrDay))} ${esc(x.qrTm || '')} (وقت الموبايل)</small>` : ''}</div>`;
}

// ---------- تصحيح تواريخ اللي اتمسح قبل كده ----------
// المصدر الوحيد للتاريخ = ساعة الموبايل وقت المسح (S.qrIn). التاريخ بيتقترح بس لو عدد أيام الشاشة = عدد أيام المسح بالظبط، وإلا بيفضل فاضي وانت اللي تختاره.
// مفيش حاجة بتتمسح: بيتنقل/بيتدمج بس، وفيه نسخة بتنزل قبل التطبيق.
function qrFixRows() {
  const absCode = (S.codes.find(k => k.att === 'a') || {}).c || 'غ', by = {};
  S.sessions.filter(x => !x.qrAt && !x.qrFix && x.qz && Object.values(x.qz.tt || {}).some(v => /^أسئلة الحصة/.test(v))).forEach(x => (by[x.date] = by[x.date] || []).push(x));
  const Ds = Object.keys(by).sort(), lim = Date.now() - 10 * 864e5;
  const scanDays = [...new Set(Object.entries(S.qrIn || {}).filter(([k, ts]) => !(S.qrLog && S.qrLog[k]) && ts >= lim).map(([, ts]) => iso(new Date(ts))))].sort();
  const guess = Ds.length && Ds.length === scanDays.length;
  return { absCode, scanDays, rows: Ds.map((D, i) => ({ D, ss: by[D], g: guess ? scanDays[i] : '' })) };
}
function qrMove(x, P, absCode) {
  let moved = 0, kept = 0; const stamp = t => { t.qrFix = { from: x.date, at: Date.now() }; };
  const onlyAbs = Object.values(x.marks).every(c => c === absCode), tgt0 = sessionOn(x.gid, P);
  if (!tgt0 && onlyAbs) { const D = x.date; x.date = P; x.qrFix = { from: D, at: Date.now() }; return { moved: Object.keys(x.marks).length + Object.keys((x.qz && x.qz.s) || {}).length, kept: 0 }; }
  const t = ensureSession(x.gid, P); stamp(t);
  if (x.qz && x.qz.s) {
    t.qz = t.qz || { t: x.qz.t || 'أسئلة الحصة', max: 0, s: {}, m: {}, tt: {} }; t.qz.s = t.qz.s || {}; t.qz.m = t.qz.m || {}; t.qz.tt = t.qz.tt || {};
    Object.keys(x.qz.s).forEach(sid => {
      if (has(t.qz.s[sid]) && (t.qz.s[sid] !== x.qz.s[sid] || (t.qz.m[sid] || 0) !== ((x.qz.m || {})[sid] || 0))) { kept++; return; }
      t.qz.s[sid] = x.qz.s[sid]; if (x.qz.m && has(x.qz.m[sid])) t.qz.m[sid] = x.qz.m[sid]; if (x.qz.tt && x.qz.tt[sid]) t.qz.tt[sid] = x.qz.tt[sid];
      delete x.qz.s[sid]; if (x.qz.m) delete x.qz.m[sid]; if (x.qz.tt) delete x.qz.tt[sid]; moved++;
    });
    t.qz.max = Math.max(+t.qz.max || 0, ...Object.values(t.qz.m).map(Number), 0);
    if (!Object.keys(x.qz.s).length) delete x.qz;
  }
  if (onlyAbs) Object.keys(x.marks).forEach(sid => { if (!t.marks[sid]) { t.marks[sid] = x.marks[sid]; delete x.marks[sid]; moved++; } else if (t.marks[sid] === x.marks[sid]) delete x.marks[sid]; else kept++; });
  else if (Object.values(x.marks).some(c => c === absCode)) kept += Object.values(x.marks).filter(c => c === absCode).length; // فيه حضور حقيقي في اليوم ده: ما نلمسش الغياب
  if (x.lesson && !t.lesson) { t.lesson = x.lesson; if (!x.qz) x.lesson = ''; }
  return { moved, kept };
}
// تصحيح تلقائي عند فتح التطبيق (2026-12-18): الشاشة كانت على ساعة غلط (٢٠١١-٠١-٠٦). اليوم الحقيقي لكل طالب/مجموعة مستخرج من النسخ الاحتياطية على الدرايف
// (أول نسخة ظهر فيها السجل بعد مسح الموبايل في ١٧ و١٨ ديسمبر). بينقل بس، مفيش حاجة بتتمسح، وبيتكرر من غير تكرار.
const QR_BAD_DAY = '2011-01-06', QR_FIX_TBL = {"mx8ksep2nzi5l":{"2026-12-17":{"q":["mx8ksep2lbfv6","mx8ksep2yo2j6","mx8ksep28uzqo","mx8ksep2hpgho","mx8ksep2rj8oo","mx8ksep3mbixj"],"m":["mx8ksep2wyptc","mx8ksep2alpu4","mx8ksep21bi73","mx8ksep2z8owy","mx8ksep2jdbpx","mx8ksep22jslw","mx8ksep2thsba","mx8ksep2syczf","mx8ksep2q1744","mx8ksep2vffid","mx8ksep2t7d7s","mx8ksep36q2wu","mx8ksep3klf1h"],"l":"موقع ومظاهر سطح قارات العالم الجديد + الحضارات القديمة في الأمريكتين","t":{"mx8ksep2lbfv6":"16:51","mx8ksep2yo2j6":"16:51","mx8ksep28uzqo":"16:51","mx8ksep2hpgho":"16:51","mx8ksep2rj8oo":"16:51","mx8ksep3mbixj":"16:51","mx8ksep2wyptc":"16:51","mx8ksep2alpu4":"16:51","mx8ksep21bi73":"16:51","mx8ksep2z8owy":"16:51","mx8ksep2jdbpx":"16:51","mx8ksep22jslw":"16:51","mx8ksep2thsba":"16:51","mx8ksep2syczf":"16:51","mx8ksep2q1744":"16:51","mx8ksep2vffid":"16:51","mx8ksep2t7d7s":"16:51","mx8ksep36q2wu":"16:51","mx8ksep3klf1h":"16:51"}}},"mx8ksep3ca4ml":{"2026-12-17":{"q":[],"m":["mx8ksep3ftv7l","mx8ksep3gjhfh","mx8ksep3tmiso","mx8ksep3d7edv","mx8ksep352ahb","mx8ksep3xdwg2","mx8ksep34bgsb","mx8ksep3d837k","mx8ksep3mw7dd","mx8ksep3hs8j2","mx8ksep3xf1gj","mxkm1foxxwuti","mxf4glmd84vmq","mx8ksep3kxf6v","mx8ksep3dg8g7","mx8ksep3uneie","mx8ksep3k80yn","mx8ksep34beuv"],"l":"","t":{"mx8ksep3ftv7l":"16:51","mx8ksep3gjhfh":"16:51","mx8ksep3tmiso":"16:51","mx8ksep3d7edv":"16:51","mx8ksep352ahb":"16:51","mx8ksep3xdwg2":"16:51","mx8ksep34bgsb":"16:51","mx8ksep3d837k":"16:51","mx8ksep3mw7dd":"16:51","mx8ksep3hs8j2":"16:51","mx8ksep3xf1gj":"16:51","mxkm1foxxwuti":"16:51","mxf4glmd84vmq":"16:51","mx8ksep3kxf6v":"16:51","mx8ksep3dg8g7":"16:51","mx8ksep3uneie":"16:51","mx8ksep3k80yn":"16:51","mx8ksep34beuv":"16:51"}}},"mx8kseoxq47hr":{"2026-12-18":{"q":["mx8kseoxzm3na","mx8kseoxywm3n","mx8kseox0jwmp","mx8kseoxylgsp","mx8kseoxzhiq4","mx8kseox6nvjp","mx8kseoxdvvn7","mx8kseoxkm91d","mx8kseoxtz80n","mx8kseoxbj3p0","mx8kseox4dj9g","mx8kseoxj1rom","mx8kseoxbqa94","mx8kseoxxbwtj","mx8kseoy970qf","mx8kseoysqfal","mx8kseoxddrto","mx8kseox9uc6l","mx8kseoxsn3gu","mx8kseoxquwo4","mx8kseox4rj5p"],"m":["mx8p4xtp0ybzv","mx8kseoxedosn"],"l":"انتشار الإسلام في إفريقيا + دور مصر الحضاري في قارة إفريقيا","t":{"mx8kseoxzm3na":"11:00","mx8kseoxywm3n":"11:00","mx8kseox0jwmp":"11:00","mx8kseoxylgsp":"11:00","mx8kseoxzhiq4":"11:00","mx8kseox6nvjp":"11:00","mx8kseoxdvvn7":"11:00","mx8kseoxkm91d":"11:00","mx8kseoxtz80n":"11:00","mx8kseoxbj3p0":"11:00","mx8kseox4dj9g":"11:00","mx8kseoxj1rom":"11:00","mx8kseoxbqa94":"11:00","mx8kseoxxbwtj":"11:00","mx8kseoy970qf":"11:00","mx8kseoysqfal":"11:00","mx8kseoxddrto":"11:00","mx8kseox9uc6l":"11:00","mx8kseoxsn3gu":"11:00","mx8kseoxquwo4":"11:00","mx8kseox4rj5p":"11:00","mx8p4xtp0ybzv":"11:00","mx8kseoxedosn":"11:00"}}},"mx8kseoqmuxf0":{"2026-12-18":{"q":["mx8kseorojrts","mx8kseor1vfh5","mx8kseor846fw","mx8kseoru4v0l","mx8kseor3b3eh","mx8kseor7sfzd","mx8kseornol7f","mx8kseordr0b9","mx8kseors8uco","mx8kseorrttqn","mx8kseorimso2","mx8kseos918dc","mx8kseosxdrum","mxgmxqv2r952x","mx8kseos0np6w","mx8kseosbijxr","mx8kseouzliax","mx8kseovwgkki"],"m":["mx8kseorb3kpe","mx8kseovyec39","mx8kseoryhoob","mx8kseosi0czs","mxkm1foxr1bmy","mxf4glmdzt9zk","mx8kseosx6cz2","mx8kseostyrji","mxkm1foxh0c7t","mxf4glmdlyf6e","mx8kseosol2zo","mxkm1foxjyqut","mxf4glmdm85n9","mx8kseos2ymud","mx8kseoslvx7m","mx8kseos4z3ys","mx8kseot4dgse","mx8kseot2srj5","mx8kseoup3afc","mx8kseoq4jqvt","mx8kseorwmkph","mx8kseor6n89u","mx8kseor2ywkt","mx8kseor8ipi4","mx8kseor7e3xz","mx8kseorn4cvq","mx8kseormaaex","mx8kseorvs6xm","mx8kseorx59w7","mx8kseovffe9c","mx8kseosjxi0r","mx8kseos2iv6b","mx8kseosrqxzu","mx8kseotekc01","mx8kseotgw1lw","mx8kseouzcm3a","mx8kseovy9ros"],"l":"موقع مصر الفلكي + مظاهر سطح مصر","t":{"mx8kseorojrts":"11:00","mx8kseor1vfh5":"11:00","mx8kseor846fw":"11:00","mx8kseoru4v0l":"11:00","mx8kseor3b3eh":"11:00","mx8kseor7sfzd":"11:00","mx8kseornol7f":"11:00","mx8kseordr0b9":"11:00","mx8kseors8uco":"11:00","mx8kseorrttqn":"11:00","mx8kseorimso2":"11:00","mx8kseos918dc":"11:00","mx8kseosxdrum":"11:00","mxgmxqv2r952x":"11:00","mx8kseos0np6w":"11:00","mx8kseosbijxr":"11:00","mx8kseouzliax":"11:00","mx8kseovwgkki":"11:00","mx8kseorb3kpe":"11:00","mx8kseovyec39":"11:00","mx8kseoryhoob":"11:00","mx8kseosi0czs":"11:00","mxkm1foxr1bmy":"11:00","mxf4glmdzt9zk":"11:00","mx8kseosx6cz2":"11:00","mx8kseostyrji":"11:00","mxkm1foxh0c7t":"11:00","mxf4glmdlyf6e":"11:00","mx8kseosol2zo":"11:00","mxkm1foxjyqut":"11:00","mxf4glmdm85n9":"11:00","mx8kseos2ymud":"11:00","mx8kseoslvx7m":"11:00","mx8kseos4z3ys":"11:00","mx8kseot4dgse":"11:00","mx8kseot2srj5":"11:00","mx8kseoup3afc":"11:00","mx8kseoq4jqvt":"11:00","mx8kseorwmkph":"11:00","mx8kseor6n89u":"11:00","mx8kseor2ywkt":"11:00","mx8kseor8ipi4":"11:00","mx8kseor7e3xz":"11:00","mx8kseorn4cvq":"11:00","mx8kseormaaex":"11:00","mx8kseorvs6xm":"11:00","mx8kseorx59w7":"11:00","mx8kseovffe9c":"11:00","mx8kseosjxi0r":"11:00","mx8kseos2iv6b":"11:00","mx8kseosrqxzu":"11:00","mx8kseotekc01":"11:00","mx8kseotgw1lw":"11:00","mx8kseouzcm3a":"11:00","mx8kseovy9ros":"11:00"}}},"mx8kseoybpzbw":{"2026-12-18":{"q":["mx8kseoy6n17a","mx8kseoyh2wou","mx8kseoyxkuga","mx8kseoy4hleo","mx8ksep1mo1pe","mx8ksep1dqaif","mx8kseoyyixf2","mx8kseoyhsi1g","mx8kseoyd9p4t","mx8kseoyygthv","mx8kseoytvtwh","mx8kseoyl1gul","mx8kseoydllol","mx8kseoymfgba","mx8kseoyufkhn","mx8kseoys0o43","mx8kseoyfh265","mx8kseoy3l0ix","mx8kseoyk30yx","mx8kseoyzb2ti","mx8kseoyp4hk5","mx8kseoytbg2l","mx8kseoybtz6c","mx8kseoymy1mj","mx8kseoytwxpa","mx8kseozq5d9d","mx8kseozeyeia","mx8kseozyihhw","mx8kseoz1vbht","mx8kseozb7qas","mx8kseozdmlpb","mx8kseozabpgj","mx8kseozq01nr","mx8ksep19cq98","mx8ksep1qqr92","mx8ksep1f5jkt"],"m":["mx8kseoy9dvxt","mx8kseoyb52m2","mx8kseozu1rtn","mx8kseozvbku3"],"l":"انتشار الإسلام في إفريقيا + دور مصر الحضاري في قارة إفريقيا","t":{"mx8kseoy6n17a":"11:00","mx8kseoyh2wou":"11:00","mx8kseoyxkuga":"11:00","mx8kseoy4hleo":"11:00","mx8ksep1mo1pe":"11:00","mx8ksep1dqaif":"11:00","mx8kseoyyixf2":"11:00","mx8kseoyhsi1g":"11:00","mx8kseoyd9p4t":"11:00","mx8kseoyygthv":"11:00","mx8kseoytvtwh":"11:00","mx8kseoyl1gul":"11:00","mx8kseoydllol":"11:00","mx8kseoymfgba":"11:00","mx8kseoyufkhn":"11:00","mx8kseoys0o43":"11:00","mx8kseoyfh265":"11:00","mx8kseoy3l0ix":"11:00","mx8kseoyk30yx":"11:00","mx8kseoyzb2ti":"11:00","mx8kseoyp4hk5":"11:00","mx8kseoytbg2l":"11:00","mx8kseoybtz6c":"11:00","mx8kseoymy1mj":"11:00","mx8kseoytwxpa":"11:00","mx8kseozq5d9d":"11:00","mx8kseozeyeia":"11:00","mx8kseozyihhw":"11:00","mx8kseoz1vbht":"11:00","mx8kseozb7qas":"11:00","mx8kseozdmlpb":"11:00","mx8kseozabpgj":"11:00","mx8kseozq01nr":"11:00","mx8ksep19cq98":"11:00","mx8ksep1qqr92":"11:00","mx8ksep1f5jkt":"11:00","mx8kseoy9dvxt":"11:00","mx8kseoyb52m2":"11:00","mx8kseozu1rtn":"11:00","mx8kseozvbku3":"11:00"}}},"mx8ksep3zpl9p":{"2026-12-18":{"q":["mx8ksep3g15zn","mx8ksep31h35l","mx8ksep35r22h","mx8ksep3rm1m6","mx8ksep3iml31","mx8ksep3ni9i3","mx8ksep3lcwnp","mx8ksep34jhoa","mx8ksep36wfp6","mx8ksep3dqk04","mx8ksep332bl2","mx8ksep3mjigx","mx8ksep3h440e"],"m":[],"l":"عوامل قيام الحضارات + ملامح من تاريخ مصر القديمة","t":{"mx8ksep3g15zn":"11:00","mx8ksep31h35l":"11:00","mx8ksep35r22h":"11:00","mx8ksep3rm1m6":"11:00","mx8ksep3iml31":"11:00","mx8ksep3ni9i3":"11:00","mx8ksep3lcwnp":"11:00","mx8ksep34jhoa":"11:00","mx8ksep36wfp6":"11:00","mx8ksep3dqk04":"11:00","mx8ksep332bl2":"11:00","mx8ksep3mjigx":"11:00","mx8ksep3h440e":"11:00"}}},"mx8ksep2i5m7r":{"2026-12-18":{"q":["mx8ksep2ldjx0"],"m":["mx8ksep2p8a6r","mx8ksep2fy98l","mx8ksep21hdnt","mx8ksep25jqyz","mx8ksep2o4wwl","mx8ksep2b5vdv","mx8ksep2409xn","mx8ksep2vnhed","mx8ksep2tghtz","mx8ksep29huj9","mx8ksep2cpda7","mx8ksep20ba93","mx8ksep2bb294","mx8ksep28kcu5","mx8ksep2c6fto"],"l":"موقع ومظاهر سطح قارتي آسيا وأوروبا + المعادن ومصادر الطاقة في قارتي آسيا وأوروبا","t":{"mx8ksep2ldjx0":"15:04","mx8ksep2p8a6r":"15:04","mx8ksep2fy98l":"15:04","mx8ksep21hdnt":"15:04","mx8ksep25jqyz":"15:04","mx8ksep2o4wwl":"15:04","mx8ksep2b5vdv":"15:04","mx8ksep2409xn":"15:04","mx8ksep2vnhed":"15:04","mx8ksep2tghtz":"15:04","mx8ksep29huj9":"15:04","mx8ksep2cpda7":"15:04","mx8ksep20ba93":"15:04","mx8ksep2bb294":"15:04","mx8ksep28kcu5":"15:04","mx8ksep2c6fto":"15:04"}}},"mx8ksep1a78ix":{"2026-12-18":{"q":["mx8ksep1uwlah","mx8ksep1aqmpz","mx8ksep12eiot","mx8ksep1yubaw","mx8ksep15180k","mx8ksep1pzhwf","mx8ksep18dux9","mx8ksep1jb3yd","mx8ksep16q4tr","mx8ksep12wywf","mx8ksep1miv2w","mx8ksep1p5b1w","mx8ksep104dfi","mx8ksep1enz5p","mx8ksep2q862r","mx8ksep24dqqu","mx8ksep2mzs18"],"m":["mx8ksep1610mc","mx8ksep1m4shu","mxgmxqvc2mrqv","mx8ksep2nda6x"],"l":"موقع ومظاهر سطح قارتي آسيا وأوروبا + المعادن ومصادر الطاقة في قارتي آسيا وأوروبا","t":{"mx8ksep1uwlah":"15:04","mx8ksep1aqmpz":"15:04","mx8ksep12eiot":"15:04","mx8ksep1yubaw":"15:04","mx8ksep15180k":"15:04","mx8ksep1pzhwf":"15:04","mx8ksep18dux9":"15:04","mx8ksep1jb3yd":"15:04","mx8ksep16q4tr":"15:04","mx8ksep12wywf":"15:04","mx8ksep1miv2w":"15:04","mx8ksep1p5b1w":"15:04","mx8ksep104dfi":"15:04","mx8ksep1enz5p":"15:04","mx8ksep2q862r":"15:04","mx8ksep24dqqu":"15:04","mx8ksep2mzs18":"15:04","mx8ksep1610mc":"15:04","mx8ksep1m4shu":"15:04","mxgmxqvc2mrqv":"15:04","mx8ksep2nda6x":"15:04"}}}};
// الطالب اللي اتسأل بالباركود وماله رمز حضور (مسح قديم قبل الربط) = حاضر. بيتسجّل «ح» ويتعلّم qrP، ومفيش حاجة بتتكتب فوق رمز موجود.
function qrBackfillPresent() {
  const pc = (S.codes.find(k => k.c === 'ح') || S.codes.find(k => k.att === 'p' && !k.lvl) || {}).c; if (!pc) return 0; let n = 0;
  S.sessions.forEach(x => { if (!x.qz || !x.qz.s) return; Object.keys(x.qz.s).forEach(sid => { if (has(x.qz.s[sid]) && !x.marks[sid] && /^أسئلة الحصة/.test((x.qz.tt || {})[sid] || '')) { x.marks[sid] = pc; x.qrP = x.qrP || {}; x.qrP[sid] = 1; n++; } }); });
  return n;
}
function autoQrFix() {
  try { autoQrFix2(); } catch (e) {}
  try { const n = attCycleFix(); if (n) { save(); try { refresh(); } catch (e) {} toast('✅ اتصلّح غياب ' + ar(n) + ' طالب حضروا في مجموعة تانية'); } } catch (e) {}
  let bf = 0; try { bf = qrBackfillPresent(); } catch (e) {}
  if (bf) { save(); try { refresh(); } catch (e) {} toast('✅ اتسجّل حضور ' + ar(bf) + ' طالب اتسألوا بالباركود'); }
}
function autoQrFix2() {
  // مسح ١٤ ديسمبر (مرة واحدة على الموبايل الساعة ٦:٢٤ م): التاريخ كان صح، بنضيف الوقت بس
  let st14 = 0; S.sessions.forEach(x => { if (x.date === '2026-12-14' && !x.qrAt && x.qz && Object.values(x.qz.tt || {}).some(v => /^أسئلة الحصة/.test(v))) { x.qrDay = '2026-12-14'; x.qrTm = '18:24'; x.qrAt = Date.parse('2026-12-14T18:24:00+02:00'); st14++; } });
  const bad = S.sessions.filter(x => x.date === QR_BAD_DAY); if (!bad.length) { if (st14) save(); return; }
  const bak = []; let mv = 0;
  Object.keys(QR_FIX_TBL).forEach(gid => {
    const src = sessionOn(gid, QR_BAD_DAY); if (!src) return;
    Object.keys(QR_FIX_TBL[gid]).forEach(day => {
      const e = QR_FIX_TBL[gid][day];
      const hasQ = src.qz && src.qz.s && e.q.some(sid => has(src.qz.s[sid])), hasM = e.m.some(sid => src.marks[sid]);
      if (!hasQ && !hasM) return;
      if (!bak.includes(src)) bak.push(JSON.parse(JSON.stringify(src)));
      const t = ensureSession(gid, day); t.qrFix = { from: QR_BAD_DAY, at: Date.now() }; t.qrDay = t.qrDay || day;
      t.qrT = t.qrT || {}; Object.keys(e.t).forEach(sid => { if (!t.qrT[sid]) t.qrT[sid] = e.t[sid]; });
      const tm0 = Object.values(e.t).sort()[0]; if (tm0 && !t.qrAt) { t.qrTm = tm0; t.qrAt = Date.parse(day + 'T' + tm0 + ':00+02:00'); }
      if (hasQ) {
        t.qz = t.qz || { t: src.qz.t || 'أسئلة الحصة', max: 0, s: {}, m: {}, tt: {} }; t.qz.s = t.qz.s || {}; t.qz.m = t.qz.m || {}; t.qz.tt = t.qz.tt || {};
        e.q.forEach(sid => {
          if (!has(src.qz.s[sid])) return;
          if (has(t.qz.s[sid]) && t.qz.s[sid] !== src.qz.s[sid]) return; // تعارض: يفضل مكانه
          t.qz.s[sid] = src.qz.s[sid]; if (src.qz.m && has(src.qz.m[sid])) t.qz.m[sid] = src.qz.m[sid]; if (src.qz.tt && src.qz.tt[sid]) t.qz.tt[sid] = src.qz.tt[sid];
          delete src.qz.s[sid]; if (src.qz.m) delete src.qz.m[sid]; if (src.qz.tt) delete src.qz.tt[sid]; mv++;
        });
        t.qz.max = Math.max(+t.qz.max || 0, ...Object.values(t.qz.m).map(Number), 0);
        if (!Object.keys(src.qz.s).length) delete src.qz;
      }
      e.m.forEach(sid => { const c = src.marks[sid]; if (!c) return; if (!t.marks[sid]) { t.marks[sid] = c; delete src.marks[sid]; mv++; } else if (t.marks[sid] === c) delete src.marks[sid]; });
      if (e.l && !t.lesson) t.lesson = e.l;
    });
    if (!src.qz && src.lesson) src.lesson = ''; // اتنقل مع الدرجات
  });
  if (!mv) { dropEmptySessions(); return; }
  S.qrFixBak = (S.qrFixBak || []).concat([{ at: Date.now(), ss: bak }]);
  dropEmptySessions(); save(); try { refresh(); } catch (e) {}
  toast('✅ اتصحّحت تواريخ مسح الأسبوع اللي فات (' + ar(mv) + ' سجل)');
}
ACT.qrFixGo = () => closeSheet(false, () => {
  const { absCode, scanDays, rows } = qrFixRows();
  if (!rows.length) return openSheet(`<h3>🛠️ تصحيح التواريخ</h3><p class="muted">مفيش درجات مسح قديمة محتاجة تصحيح ✅</p><div class="btns"><button class="btn g" data-act="closeSheet">قفل</button></div>`);
  const line = (r, i) => { const n = r.ss.length; return `<div class="card" style="padding:10px"><b>التاريخ اللي على الشاشة: ${esc(fmtDay(r.D))}</b><small class="muted" style="display:block">${ar(n)} حصة / مجموعة · ${r.g ? 'مقترح من وقت مسح الموبايل — راجعه' : 'اختار يوم المسح الحقيقي، أو سيبه فاضي'}</small><input type="date" class="qfd" data-i="${i}" value="${r.g}" style="margin-top:6px">${scanDays.length ? `<small class="muted" style="display:block;margin-top:4px">أيام المسح المسجلة على الموبايل: ${scanDays.map(d => esc(fmtDay(d))).join(' · ')}</small>` : ''}</div>`; };
  openSheet(`<h3>🛠️ تصحيح تواريخ المسح</h3><p class="muted" style="margin-top:0">التاريخ هيتاخد من الموبايل بس. اللي تسيبه فاضي ما بيتلمسش، ومفيش حاجة بتتمسح أو بتتكرر، وبتنزل نسخة احتياطية الأول.</p>${rows.map(line).join('')}<div class="btns"><button class="btn" data-act="qrFixOk">✅ طبّق</button><button class="btn g" data-act="closeSheet">رجوع</button></div>`);
  ACT.qrFixOk = () => {
    const pick = [...document.querySelectorAll('.qfd')].map(el => ({ r: rows[+el.dataset.i], P: el.value })).filter(o => o.P && o.P !== o.r.D);
    if (!pick.length) return toast('مفيش تاريخ متحدد');
    try { download(new Blob([JSON.stringify(S)], { type: 'application/json' }), 'طلابي-نسخة-قبل-تصحيح-المسح-' + today() + '.json'); } catch (e) {}
    let mv = 0, kp = 0; pick.forEach(o => o.r.ss.forEach(x => { const q = qrMove(x, o.P, absCode); mv += q.moved; kp += q.kept; }));
    dropEmptySessions(); save();
    closeSheet(false, () => { refresh(); toast('✅ اتصحّح ' + ar(mv) + ' سجل' + (kp ? ' · ' + ar(kp) + ' سجل فضل مكانه (فيه تعارض)' : '')); });
  };
});

// ---------- كشف الطلاب للشاشة (ملف تنقله للشاشة بفلاشة أو بلوتوث) ----------
const GRADE_OF = n => /رابع/.test(n) ? 'g4' : /خامس/.test(n) ? 'g5' : /سادس/.test(n) ? 'g6' : /ثانوي/.test(n) ? 's1' : /(أولى|اولى|أولي|اولي).*(إعدادي|اعدادي)/.test(n) ? 'm1' : /(ثاني|تاني|ثانية|تانية).*(إعدادي|اعدادي)/.test(n) ? 'm2' : /(ثالث|تالت).*(إعدادي|اعدادي)/.test(n) ? 'm3' : '';
ACT.rosterOut = async () => {
  const d = { app: 'tlb-roster', at: Date.now(), groups: S.groups.map(g => ({ id: g.id, n: g.name, gr: GRADE_OF(g.name) })), students: S.students.map(s => ({ id: s.id, g: s.gid, n: s.name, p: s.phone || '', x: sexOf(s) === 'm' ? 'm' : 'f' })) };
  const f = new File([JSON.stringify(d)], 'كشف طلابي للشاشة.json', { type: 'application/json' });
  try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: 'كشف طلابي للشاشة' }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  download(f, f.name); toast('✅ الملف نزل. انقله للشاشة ودوس «📥 حدّث كشف الطلاب»');
};

// ---------- أيقونة تحديث (2026-12-18): بتمسح كاش البرنامج بس (مش البيانات) وتحمّل آخر نسخة ----------
(function () {
  const mk = () => {
    if (document.getElementById('updBtn')) return;
    const b = document.createElement('button');
    b.id = 'updBtn'; b.type = 'button'; b.textContent = '🔄'; b.title = 'تحديث البرنامج لآخر نسخة'; b.setAttribute('aria-label', 'تحديث البرنامج لآخر نسخة');
    b.style.cssText = 'position:fixed;left:10px;bottom:84px;z-index:9000;width:44px;height:44px;border-radius:50%;border:0;background:#6d28d9;color:#fff;font-size:22px;box-shadow:0 4px 14px rgba(0,0,0,.3);opacity:.9';
    b.onclick = async () => {
      b.disabled = true; b.textContent = '⏳';
      try { toast('جاري تحديث البرنامج…'); } catch (e) {}
      try { if (S && typeof save === 'function') await flush(); } catch (e) {}
      try { const r = await navigator.serviceWorker.getRegistration(); if (r) await r.unregister(); /* طلابي بس، مش برنامج الكتب */ } catch (e) {}
      try { const ks = await caches.keys(); await Promise.all(ks.filter(k => k.startsWith('shell-students-')).map(k => caches.delete(k))); } catch (e) {}
      location.replace(location.pathname + '?u=' + Date.now());
    };
    document.body.appendChild(b);
  };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', mk); else mk();
})();

// ---------- الغياب بالدورة (2026-12-22) ----------
// الدورة = نفس الصف (مجموعتين أ/ب أو بنين/بنات أو مجموعة واحدة بتتقسم أيام) في نفس الأسبوع (الأحد-السبت) ونفس الدرس.
// الطالب غايب بس لو ما حضرش أي حصة في الدورة دي، حتى لو حضر مجموعة/يوم تاني. الخامسة: الغياب بيستنى لحد ما السبت يخلص.
const famOf = gid => (((S.groups.find(g => g.id === gid) || {}).name) || gid).replace(/\s+(أ|ب|بنين|بنات)$/, '');
const weekEndOf = date => { const d = pdate(date); d.setDate(d.getDate() + 6 - d.getDay()); return iso(d); };
const codeAtt = c => ((S.codes.find(k => k.c === c) || {}).att) || '';
const isA = c => !!c && codeAtt(c) === 'a';
const lesOk = (a, b) => !a || !b || a.includes(b) || b.includes(a);
function cycSessions(gid, date, les) {
  const f = famOf(gid), w = weekEndOf(date), L = [].concat(les || []);
  return S.sessions.filter(y => weekEndOf(y.date) === w && famOf(y.gid) === f && (!L.length || !y.lesson || L.some(l => lesOk(y.lesson, l))));
}
const presentIn = (y, id) => codeAtt(y.marks[id]) === 'p' || has(y.qz && y.qz.s && y.qz.s[id]);
const cycPresent = (st, date, les) => cycSessions(st.gid, date, les).some(y => presentIn(y, st.id));
const cycWait = (gid, date) => famOf(gid) === 'خامسة' && today() <= weekEndOf(date);
function attCycleFix() {
  const FROM = '2026-12-13', fix = [], by = {}; let n = 0;
  S.sessions.filter(x => x.date >= FROM).forEach(x => Object.keys(x.marks).forEach(id => {
    if (!isA(x.marks[id])) return;
    const st = stu(id); if (!st) return;
    if (cycSessions(x.gid, x.date, x.lesson ? [x.lesson] : []).some(y => y !== x && presentIn(y, id))) { fix.push({ sid: x.id, id, m: x.marks[id] }); }
  }));
  fix.forEach(f => { const x = S.sessions.find(y => y.id === f.sid); delete x.marks[f.id]; if (x.qrA) delete x.qrA[f.id]; n++; });
  // الخامسة: أسبوع خلص ومحدش اتسجل له حاجة = غياب (على آخر حصة في الأسبوع)
  const g5 = S.sessions.filter(x => x.date >= FROM && famOf(x.gid) === 'خامسة' && x.qrAt && weekEndOf(x.date) < today());
  g5.forEach(x => { by[weekEndOf(x.date)] = by[weekEndOf(x.date)] || []; by[weekEndOf(x.date)].push(x); });
  const absCode = (S.codes.find(k => k.att === 'a') || {}).c;
  Object.values(by).forEach(xs => {
    const last = xs.sort((a, b) => a.date.localeCompare(b.date)).pop();
    S.students.filter(st => famOf(st.gid) === 'خامسة').forEach(st => { if (absCode && !xs.concat(last).some(y => y.marks[st.id] || qzOf(y, st.id))) { last.marks[st.id] = absCode; last.qrA = last.qrA || {}; last.qrA[st.id] = 1; fix.push({ sid: last.id, id: st.id, m: '' }); n++; } });
  });
  if (fix.length) S.attFixBak = (S.attFixBak || []).concat([{ at: Date.now(), fix }]);
  return n;
}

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
function planDay(d) {
  const per = new Map(), miss = [], gset = new Set();
  d.sits.forEach(s => {
    s.gids.forEach(g => gset.add(g));
    s.rows.forEach(r => {
      let st = r.id ? stu(r.id) : null;
      if (!st && r.name) { const n = norm(r.name), c = S.students.filter(x => norm(x.name) === n); if (c.length === 1) st = c[0]; }
      if (!st) { miss.push(r.name || r.id); return; }
      const o = per.get(st.id) || { st, r: 0, a: 0, les: [] };
      o.r += r.r; o.a += r.a; if (s.les && !o.les.includes(s.les)) o.les.push(s.les); per.set(st.id, o);
    });
  });
  // الغياب: طلاب المجموعات اللي اتسألت النهارده، وما اتسألوش في ولا مجموعة
  const abs = [];
  gset.forEach(gid => groupStudents(gid).forEach(st => {
    if (per.has(st.id)) return;
    const x = sessionOn(st.gid, d.date);
    if (x && (x.marks[st.id] || qzOf(x, st.id))) return; // متسجل له حاجة قبل كده: ما نلمسهوش
    abs.push(st);
  }));
  return { per: [...per.values()].sort((a, b) => byName(a.st, b.st)), miss, abs, gids: [...gset] };
}

function applyDay(d, plan, key) {
  const absCode = (S.codes.find(k => k.att === 'a') || {}).c || 'غ';
  plan.per.forEach(o => {
    const x = ensureSession(o.st.gid, d.date);
    x.qz = x.qz || { t: 'أسئلة الحصة', max: 0, s: {}, m: {}, tt: {} };
    x.qz.s = x.qz.s || {}; x.qz.m = x.qz.m || {}; x.qz.tt = x.qz.tt || {};
    x.qz.s[o.st.id] = o.r; x.qz.m[o.st.id] = o.a; if (o.les.length) x.qz.tt[o.st.id] = 'أسئلة الحصة: ' + o.les.join(' + ');
    x.qz.max = Math.max(+x.qz.max || 0, o.a);
    if (!x.lesson && o.les.length) x.lesson = o.les.join(' + ');
  });
  plan.abs.forEach(st => { const x = ensureSession(st.gid, d.date); if (!x.marks[st.id]) x.marks[st.id] = absCode; });
  S.qrIn = S.qrIn || {}; S.qrIn[key] = Date.now();
  save(); refreshCodes && refreshCodes();
}

function reviewDay(txt) {
  const d = parseDay(txt); if (!d) return toast('❌ ده مش كود درجات من شاشة الحصة');
  const key = hashTxt(txt), plan = planDay(d), done = S.qrIn && S.qrIn[key];
  const gn = plan.gids.map(g => (grp(g) || {}).name).filter(Boolean).join('، ');
  const line = o => { const p = o.a ? o.r / o.a : 0, e = p >= .9 ? '🌟' : p >= .8 ? '⭐' : p >= .65 ? '👍' : p >= .5 ? '📘' : '📌';
    return `<div class="row" style="padding:8px 10px">${avatar(o.st)}<div class="t"><b>${esc(o.st.name)}</b><small>${esc((grp(o.st.gid) || {}).name || '')}</small></div><span class="chip">${e} ${ar(o.r)} من ${ar(o.a)}</span></div>`; };
  openSheet(`<h3>📥 درجات ${d.date === today() ? 'النهارده' : fmtDay(d.date)}</h3>
    ${done ? `<div class="banner red" style="margin-bottom:10px"><span class="be">⚠️</span><span>الكود ده اتنقل قبل كده. لو نقلته تاني الدرجات هتتكتب نفس الحاجة (مش هتتكرر).</span></div>` : ''}
    <p class="muted" style="margin-top:0">${esc(gn)}، ${d.sits.length === 1 ? 'مجموعة واحدة على الشاشة' : nOf(d.sits.length, 'مجموعة على الشاشة', 'مجموعات على الشاشة')}</p>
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
  <div class="btns" style="flex-direction:column"><button class="btn w" data-act="scanGo">📷 امسح الباركود</button><button class="btn g w" data-act="dayFileGo">📄 عندي ملف الدرجات</button></div>`);
// 2026-12-13: الكاميرا بتفتح على طول من نفس الدوسة (فوق القايمة)، من غير ما نقفل القايمة الأول.
// قفل القايمة كان بيعمل «رجوع» في المتصفح، والرجوع ده كان بيقفل الكاميرا أول ما تفتح.
// زرار «إلغاء» بيرجّعك للقايمة، وزرار الرجوع بتاع الموبايل بيقفل الاتنين.
ACT.scanGo = () => ACT.scanDay();
ACT.dayFileGo = () => closeSheet(false, () => ACT.dayFile());
addEventListener('popstate', () => { if (SCAN) SCAN(); });

// ---------- كشف الطلاب للشاشة (ملف تنقله للشاشة بفلاشة أو بلوتوث) ----------
const GRADE_OF = n => /رابع/.test(n) ? 'g4' : /خامس/.test(n) ? 'g5' : /سادس/.test(n) ? 'g6' : /ثانوي/.test(n) ? 's1' : /(أولى|اولى|أولي|اولي).*(إعدادي|اعدادي)/.test(n) ? 'm1' : /(ثاني|تاني|ثانية|تانية).*(إعدادي|اعدادي)/.test(n) ? 'm2' : /(ثالث|تالت).*(إعدادي|اعدادي)/.test(n) ? 'm3' : '';
ACT.rosterOut = async () => {
  const d = { app: 'tlb-roster', at: Date.now(), groups: S.groups.map(g => ({ id: g.id, n: g.name, gr: GRADE_OF(g.name) })), students: S.students.map(s => ({ id: s.id, g: s.gid, n: s.name, p: s.phone || '', x: sexOf(s) === 'm' ? 'm' : 'f' })) };
  const f = new File([JSON.stringify(d)], 'كشف طلابي للشاشة.json', { type: 'application/json' });
  try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: 'كشف طلابي للشاشة' }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  download(f, f.name); toast('✅ الملف نزل. انقله للشاشة ودوس «📥 حدّث كشف الطلاب»');
};

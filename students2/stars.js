/* © 2026 مستر شريف حشيش — جميع الحقوق محفوظة. ممنوع النسخ أو التعديل أو إعادة الاستخدام أو النشر بدون إذن كتابي من مستر شريف حشيش. */
/* لوحة المتميزين (من غير ترتيب، أول N بس، والصورة بموافقة ولي الأمر) + شهادة الشهر + رسالة تشجيع */
// الصور بتتحفظ على الموبايل بس (مش بتتزامن ولا بتترفع)
const PHOTOS = { m: null,
  async all() { if (!this.m) { try { this.m = (await IDB.get('tlaby2-photos')) || {}; } catch (e) { this.m = {}; } } return this.m; },
  async set(id, v) { const m = await this.all(); if (v) m[id] = v; else delete m[id]; try { await IDB.set('tlaby2-photos', m); } catch (e) {} }
};
PHOTOS.all();
const okPhoto = s => s && s.pc && PHOTOS.m && PHOTOS.m[s.id];
const starsN = () => +S.settings.starsN || 5;
function starsOf(f, mk) {
  return ranking(f || null, mk).filter(r => r.st.pts > 0).slice(0, starsN()).map(r => r.s).sort(byName);
}

/* ---------- صفحة الطالب: موافقة ولي الأمر على الصورة ---------- */
const _stuScreen = SCREENS.student;
SCREENS.student = p => {
  const html = _stuScreen(p), st = stu(p.id); if (!st) return html;
  const ph = okPhoto(st);
  const card = `<div class="card up"><b>📷 صورته في لوحة المتميزين</b>
    <label class="row" style="cursor:pointer;margin-top:8px"><div class="t"><b>ولي الأمر موافق على نشر صورته</b><small>من غير الموافقة مفيش صورة، بيظهر أول حروف اسمه بس</small></div><input type="checkbox" data-pc="${st.id}" ${st.pc ? 'checked' : ''} style="width:24px;height:24px;accent-color:#7c3aed"></label>
    ${st.pc ? `<div class="btns" style="margin-top:8px">${ph ? `<img src="${ph}" alt="" style="width:64px;height:64px;border-radius:50%;object-fit:cover;border:3px solid #a21caf">` : ''}<label class="btn sm g" style="cursor:pointer">📷 ${ph ? 'غيّر الصورة' : 'حط صورته'}<input type="file" accept="image/*" data-photo="${st.id}" style="display:none"></label>${ph ? `<button class="btn sm bad" data-act="photoDel" data-id="${st.id}">شيل الصورة</button>` : ''}</div>` : ''}</div>`;
  const prev = MOUNT;
  MOUNT = () => { if (prev) prev(); const c = document.querySelector('[data-pc]'); if (c) c.onchange = () => ACT.pcFlip(c); const i = document.querySelector('[data-photo]'); if (i) i.onchange = () => { const f = i.files[0]; if (f) photoPick(st, f); }; };
  return html.replace('<div class="sec">💰 الفلوس</div>', card + '<div class="sec">💰 الفلوس</div>');
};
ACT.pcFlip = async a => {
  const s = stu(a.dataset.pc); s.pc = a.checked ? 1 : 0;
  if (!s.pc) await PHOTOS.set(s.id, null); // لو اتشالت الموافقة الصورة بتتمسح
  save(); refresh(); toast(s.pc ? '✅ اتسجّلت موافقة ولي الأمر' : 'اتشالت الموافقة والصورة اتمسحت');
};
ACT.photoDel = async a => { await PHOTOS.set(a.dataset.id, null); refresh(); toast('اتشالت الصورة'); };
function photoPick(s, f) {
  const r = new FileReader();
  r.onload = () => { const im = new Image(); im.onload = async () => {
    const z = 240, c = document.createElement('canvas'); c.width = c.height = z; const x = c.getContext('2d'), m = Math.min(im.width, im.height);
    x.drawImage(im, (im.width - m) / 2, (im.height - m) / 2, m, m, 0, 0, z, z);
    await PHOTOS.set(s.id, c.toDataURL('image/jpeg', .8)); refresh(); toast('📷 الصورة اتحفظت');
  }; im.src = r.result; };
  r.readAsDataURL(f);
}

/* ---------- شاشة الأوائل: قسم المتميزين ---------- */
const _board = SCREENS.board;
SCREENS.board = p => {
  let html = _board(p);
  const mk = p.mk || monthKey(today()), list = starsOf(p.f, mk);
  // الصورة اللي بتتبعت للأهالي بقت لوحة المتميزين (من غير ترتيب ولا نقط)
  html = html.replace(/<button class="btn w" style="margin-bottom:4px" data-act="boardImg">[\s\S]*?<\/button>/, '');
  if (!list.length) return html;
  const sec = `<div class="card up" style="margin-bottom:12px"><b>⭐ لوحة المتميزين ${esc(monthName(mk))}</b><small class="muted" style="display:block">بتتبعت للأهالي من غير ترتيب ولا نقط، وبالأسماء بس (الصورة لو ولي الأمر موافق)</small>
    <div class="bdg" style="margin-top:8px">عدد المتميزين: ${[3, 5, 10].map(n => `<button class="chip${starsN() === n ? ' on' : ''}" data-act="starsN" data-n="${n}">${ar(n)}</button>`).join('')}</div>
    <button class="btn w" style="margin-top:8px" data-act="starsImg">${ic('share')} ابعت لوحة المتميزين صورة 📸</button></div>
    <div class="sec">⭐ المتميزين <small>شهادة الشهر 🎖️ ورسالة تشجيع 💬 لولي الأمر</small></div>` +
    list.map((s, i) => `<div class="row" style="animation-delay:${i * 20}ms">${avatar(s)}<div class="t" data-go="student" data-id="${s.id}"><b>${esc(s.name)}</b><small>${esc((grp(s.gid) || {}).name || '')}${s.pc ? ' · 📷 موافق على الصورة' : ''}</small></div><button class="ib" style="font-size:20px" data-act="cert" data-id="${s.id}" data-k="star" data-r="0">🎖️</button><button class="ib" style="font-size:20px" data-act="cheer" data-id="${s.id}">💬</button></div>`).join('');
  return html.replace('<div class="podium">', sec + '<div class="podium">');
};
ACT.starsN = a => { S.settings.starsN = +a.dataset.n; save(); refresh(); };
ACT.cheer = a => {
  const s = stu(a.dataset.id), mk = cur().p.mk || monthKey(today()), girl = sexOf(s) === 'f', first = s.name.split(/\s+/)[0];
  if (!s.phone) return toast('مفيش رقم ولي أمر للطالب ده');
  const t = ['السلام عليكم ورحمة الله 🌷', `يسعدني أبلغ حضرتك إن ${girl ? 'بنت' : 'ابن'} حضرتك «${first}» من المتميزين في شهر ${monthName(mk)} ⭐`,
    girl ? 'ما شاء الله مستواها يفرّح، ومتابعة حضرتك باينة. نفسي تكمّل كده 💪' : 'ما شاء الله مستواه يفرّح، ومتابعة حضرتك باينة. نفسي يكمّل كده 💪',
    LINE, S.settings.sign].join('\n');
  window.open(waLink(s.phone, t), '_blank');
};
ACT.boardImg = ACT.starsImg = async () => {
  const p = cur().p, mk = p.mk || monthKey(today()), list = starsOf(p.f, mk); if (!list.length) return toast('لسه مفيش متميزين الشهر ده');
  toast('بجهّز الصورة… 🎨');
  await PHOTOS.all();
  await shareFile(await starsImage(list, mk, p.f), 'المتميزين_' + MONTHS[+mk.slice(5) - 1] + '.jpg', 'لوحة المتميزين');
};
async function starsImage(list, mk, f) {
  try { await Promise.all(['900 84px Cairo', '800 36px Cairo'].map(v => document.fonts.load(v))); } catch (e) {}
  const imgs = await Promise.all(list.map(s => new Promise(ok => { const u = okPhoto(s); if (!u) return ok(null); const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = u; })));
  const cols = list.length <= 4 ? 2 : 3, rows = Math.ceil(list.length / cols), cell = 300, W = 1080, top = 300, H = top + rows * cell + 150;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle';
  const bg = x.createLinearGradient(W, 0, 0, H); bg.addColorStop(0, '#6d28d9'); bg.addColorStop(.55, '#a21caf'); bg.addColorStop(1, '#db2777'); x.fillStyle = bg; x.fillRect(0, 0, W, H);
  x.fillStyle = 'rgba(255,255,255,.08)'; [[90, 110, 240], [1010, H - 90, 330], [1000, 120, 120]].forEach(([a, b, r]) => { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); });
  x.fillStyle = '#fff'; x.font = `900 84px ${CF}`; x.fillText('⭐ المتميزين ⭐', W / 2, 115);
  x.globalAlpha = .92; x.fillText(fitTxt(x, (f ? (grp(f) || {}).name + ' · ' : '') + monthName(mk), 900, 42, 26, 800), W / 2, 200); x.globalAlpha = 1;
  list.forEach((s, i) => {
    const r0 = Math.floor(i / cols), inRow = Math.min(cols, list.length - r0 * cols), k = i % cols;
    const cx = W / 2 + (k - (inRow - 1) / 2) * (W - 120) / cols * -1, cy = top + r0 * cell + 105, rad = 88;
    x.save(); x.shadowColor = 'rgba(40,0,60,.35)'; x.shadowBlur = 24; x.beginPath(); x.arc(cx, cy, rad + 8, 0, 7); x.fillStyle = '#fff'; x.fill(); x.restore();
    x.save(); x.beginPath(); x.arc(cx, cy, rad, 0, 7); x.clip();
    if (imgs[i]) x.drawImage(imgs[i], cx - rad, cy - rad, rad * 2, rad * 2);
    else { const [a, b] = groupColor(grp(s.gid)), gr = x.createLinearGradient(cx - rad, cy - rad, cx + rad, cy + rad); gr.addColorStop(0, a); gr.addColorStop(1, b); x.fillStyle = gr; x.fillRect(cx - rad, cy - rad, rad * 2, rad * 2); x.fillStyle = '#fff'; x.font = `900 60px ${CF}`; x.fillText(initials(s.name), cx, cy + 4); }
    x.restore();
    x.fillStyle = '#fff'; x.fillText(fitTxt(x, s.name.split(/\s+/).slice(0, 2).join(' '), (W - 160) / cols, 38, 22, 900), cx, cy + rad + 48);
  });
  x.fillStyle = '#fff'; x.font = `800 40px ${CF}`; x.fillText('برافو يا أبطال 👏 كمّلوا كده', W / 2, H - 100);
  x.globalAlpha = .92; x.font = `800 30px ${CF}`; x.fillText('⭐ ' + S.settings.teacher + ' · ' + S.settings.subject + ' ⭐', W / 2, H - 45); x.globalAlpha = 1;
  return new Promise(ok => c.toBlob(ok, 'image/jpeg', .92));
}

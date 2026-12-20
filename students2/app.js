/* © 2026 مستر شريف حشيش — جميع الحقوق محفوظة. ممنوع النسخ أو التعديل أو إعادة الاستخدام أو النشر بدون إذن كتابي من مستر شريف حشيش. */
/* طلابي — التشغيل */
'use strict';
function applyTheme() {
  const t = S.settings.theme, dark = t === 'dark' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = dark ? '#0c0a1d' : '#6d28d9';
}
try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (S) applyTheme(); }); } catch (e) {}
document.addEventListener('visibilitychange', () => { if (!document.hidden && S && !MODAL && ['msgs', 'home'].includes(cur().s)) refresh(); });
let errShown = 0;
addEventListener('error', e => { if (Date.now() - errShown > 4000) { errShown = Date.now(); try { toast('حصلت مشكلة صغيرة: ' + (e.message || '')); } catch (x) {} } });
(async () => {
  await loadDB(); applyTheme();
  // لينك ربط الدرايف: ...#drive=الكود — بيتحفظ على الموبايل بس ويتمسح من العنوان
  const hm = location.hash.match(/^#drive=([0-9a-f]{16,})$/i);
  if (hm) { S.settings.driveKey = hm[1]; try { localStorage.setItem('tlaby2-drive', hm[1]); } catch (e) {} save(true); history.replaceState(null, '', location.pathname); setTimeout(() => toast('☁️ البرنامج اتربط بالدرايف'), 900); }
  render();
  try { autoQrFix(); } catch (e) {}
  setTimeout(() => $('#splash').classList.add('hide'), 700);
  // النسخة التلقائية على الدرايف: لما البرنامج يتفتح، ولما يرجعله، ولما النت يرجع
  setTimeout(() => autoDrive(), 5000);
  setTimeout(() => fetchPack(), 1500);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) fetchPack(); });
  addEventListener('online', () => fetchPack());
  document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(() => autoDrive(), 3000); });
  addEventListener('online', () => setTimeout(() => autoDrive(), 3000));
  setInterval(() => autoDrive(), 5 * 6e4); // كل ٥ دقايق يبص: عدّت ساعة واتغير حاجة؟
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').then(reg => {
      reg.onupdatefound = () => { const w = reg.installing; if (w) w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) toast('✨ نزل تحديث جديد — اقفل البرنامج وافتحه تاني'); }); };
    }).catch(() => {});
  }
})();

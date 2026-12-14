// متابعة موقع الوزارة: الدراسات الاجتماعية — رابعة ابتدائي لحد أولى ثانوي (تاريخ/جغرافيا)
// بيتشغل من GitHub Actions (moe-watch.yml). بيكتب في school/moe/ بس:
//   state.json  (اللي اتشاف قبل كده)   feed.json  (اللي بيظهر في تطبيق المعلم)
//   text/<id>.txt  (نص ملفات الـ PDF بعد تنظيفه)   files/<صف>/<id>.pdf  (نسخة من ملف الوزارة)
// لو موقع الوزارة وقع: بيكتب في اللوج ويخرج من غير ما يمسح حاجة.
// node check.mjs <repoRoot>   → يكتب <repoRoot>/school/moe/...  و  <repoRoot>/.moe-issue.md لو فيه جديد
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const ROOT = path.resolve(process.argv[2] || '.');
const OUT = path.join(ROOT, 'school', 'moe');
const TXT = path.join(OUT, 'text');
const FILES = path.join(OUT, 'files');
const ISSUE = path.join(ROOT, '.moe-issue.md');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36';
const NOW = new Date();
const LIB = 'https://ellibrary.moe.gov.eg/';
const SOURCES = [
  { dir: 'Performance_Assessments', kind: 'assessment' },
  { dir: 'ExamPaperSpecifications', kind: 'specs' },
  { dir: 'ModelExamSchedule', kind: 'schedule' },
  { dir: 'VirtualClasses', kind: 'live' }
];
const GRADE_RE = [
  ['g4', /الرابع\s+الابتدائ/], ['g5', /الخامس\s+الابتدائ/], ['g6', /السادس\s+الابتدائ/], ['m1', /الأول\s+الإعدادي|الاول\s+الاعدادي/], ['m2', /الثاني\s+الإعدادي|الثانى\s+الإعدادي/], ['m3', /الثالث\s+الإعدادي/], ['s1', /الأول\s+الثانوي|الاول\s+الثانوي/]
];
const SUBJ_RE = /اجتماع|دراسات|تاريخ|جغراف/;
const SKIP_TYPE = /دمج|الخارج|مكفوف|صم|بصري|سمعي/;
const NEWS_URL = 'https://moe.gov.eg/ar/what-s-on/news/?pageIndex=';
const NEWS_IN = /الدراسات الاجتماعية|دراسات|الصف الرابع|الصف الخامس|الصف السادس|الابتدائي|الابتدائية|الأول الإعدادي|الإعدادي|الإعدادية|تقييم|امتحان|جدول|مواصفات|بنك الأسئلة|بنك أسئلة|الأداءات|الفصل الدراسي|المناهج|الخريطة الزمنية|التقويم الدراسي|العام الدراسي|إجازة|اجازة|النماذج الاسترشادية/;
const NEWS_OUT = /الثانوية العامة|الثانوي|التعليم الفني|الفنية|التكنولوجيا التطبيقية|البكالوريا|الجامعات|المعاهد/;
const NEWS_KEEP = /الأول الثانوي|أولى ثانوي|الابتدائي|الإعدادي|الإعدادية|الدراسات|جميع المراحل|كل المراحل|المراحل الدراسية|النقل/;

const log = (...a) => console.log('[moe]', ...a);
const sha = (s) => crypto.createHash('sha1').update(String(s)).digest('hex');
const readJSON = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); } catch (e) { return d; } };

async function get(url, { method = 'GET', tries = 3, ms = 60000, binary = false } = {}) {
  for (let i = 1; i <= tries; i++) {
    const ac = new AbortController(); const tm = setTimeout(() => ac.abort(), ms);
    try {
      const r = await fetch(url, { method, headers: { 'User-Agent': UA, 'Accept-Language': 'ar,en;q=0.8' }, signal: ac.signal, redirect: 'follow' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const h = { etag: r.headers.get('etag') || '', lm: r.headers.get('last-modified') || '', len: r.headers.get('content-length') || '' };
      if (method === 'HEAD') return { h };
      const body = binary ? Buffer.from(await r.arrayBuffer()) : await r.text();
      return { h, body };
    } catch (e) {
      log('fail', i + '/' + tries, url, e.message);
      if (i === tries) return null;
      await new Promise((ok) => setTimeout(ok, 3000 * i));
    } finally { clearTimeout(tm); }
  }
}

/* ---------- تنظيف النص العربي المستخرج من PDF الوزارة ---------- */
let VOCAB = null;
function vocab() {
  if (VOCAB) return VOCAB;
  VOCAB = new Set();
  const sch = path.join(ROOT, 'school');
  let dirs = [];
  try { dirs = fs.readdirSync(sch); } catch (e) {}
  for (const d of dirs) {
    const f = path.join(sch, d, 'qbank.json');
    if (!fs.existsSync(f)) continue;
    const words = fs.readFileSync(f, 'utf8').match(/[ء-ي]+/g) || [];
    for (const w of words) VOCAB.add(w);
  }
  log('vocab words', VOCAB.size);
  return VOCAB;
}
export function fixArabic(t) {
  const V = vocab();
  t = t.normalize('NFKC');
  t = t.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F�§À-ÿ​-‏‪-‮]/g, '');
  t = t.replace(/ـ+/g, '');
  t = t.replace(/األ/g, 'الأ').replace(/اإل/g, 'الإ').replace(/اآل/g, 'الآ').replace(/¶/g, 'لإ');
  t = t.replace(/الفصل الدرا\s+اول/g, 'الفصل الدراسي الأول').replace(/الفصل الدرا\s+الثاني/g, 'الفصل الدراسي الثاني')
    .replace(/الدراسات اجتماعية/g, 'الدراسات الاجتماعية').replace(/(الصف \S+) (ابتدائي|إعدادي|اعدادي)/g, (a, s, k) => s + ' ال' + k.replace(/^ا(?=عد)/, 'إ'));
  // «اجتماعية» → «الاجتماعية» لو الكلمة الصح موجودة في بنك أسئلة الموقع (حرف «لا» بيضيع من الخط)
  t = t.replace(/(^|[^ء-ي])([وفبك]?)ا([ء-ي]+)/g, (all, pre, p, rest) => {
    const w = p + 'ا' + rest;
    if (rest[0] === 'ل' || V.has(w) || V.has(w.replace(/^[وفبك]/, ''))) return all;
    for (const c of ['الا', 'الأ', 'الإ', 'الآ']) { if (V.has(p + c + rest) || V.has(c + rest)) return pre + p + c + rest; }
    return all;
  });
  t = t.replace(/\.{6,}/g, '……').replace(/[ \t]{2,}(?=\S)/g, (s) => (s.length >= 3 ? '   ' : ' '));
  // سطور اتعكس ترتيبها: «أهمية الخريطة للمهندس؟   ٣- بم تفسر:» → «٣- بم تفسر: أهمية الخريطة للمهندس؟»
  t = t.split('\n').map((ln) => {
    const m = ln.match(/^(.+?)\s{3,}((?:[0-9٠-٩]+\s*[-–]|[-–])\s*\S.*?)\s*$/);
    return m && !/^\s*(?:[0-9٠-٩]+\s*[-–]|[-–])/.test(m[1]) ? m[2].trim() + ' ' + m[1].trim() : ln.replace(/\s+$/, '');
  }).join('\n');
  return t.replace(/\n{3,}/g, '\n\n');
}

let pdfjs = null;
async function pdfText(buf) {
  if (!pdfjs) pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({ data: new Uint8Array(buf), useSystemFonts: true, disableFontFace: true, isEvalSupported: false, verbosity: 0 }).promise;
  let all = '', empty = 0;
  for (let i = 1; i <= doc.numPages; i++) {
    const p = await doc.getPage(i);
    const c = await p.getTextContent();
    const s = c.items.map((x) => x.str + (x.hasEOL ? '\n' : ' ')).join('');
    if (s.trim().length < 20) empty++;
    all += '\n=== صفحة ' + i + ' ===\n' + s;
  }
  return { text: fixArabic(all), pages: doc.numPages, empty };
}

function gradesOf(e) {
  const g = String(e.grade || '');
  if (/دمج/.test(g + (e.stage || ''))) return [];
  return GRADE_RE.filter((x) => x[1].test(g)).map((x) => x[0]);
}
function slug(link) {
  const b = decodeURIComponent(String(link).split('?')[0].split('/').pop() || 'x').replace(/\.pdf$/i, '').replace(/[^\w\-]+/g, '_').slice(0, 60);
  return b + '-' + sha(link).slice(0, 6);
}
const isPdf = (u) => /\.pdf(\?|$)/i.test(u);
const ymd = (d) => { const x = new Date(d); return isNaN(x) ? '' : x.toISOString().slice(0, 10); };

async function main() {
  fs.mkdirSync(TXT, { recursive: true });
  const state = readJSON(path.join(OUT, 'state.json'), null) || { v: 1, items: {}, news: {} };
  const first = !state.seeded;
  const feedOld = readJSON(path.join(OUT, 'feed.json'), { items: [] });
  const feed = {}; (feedOld.items || []).forEach((x) => { feed[x.id] = x; });
  const fresh = []; let okSources = 0;
  const stamp = NOW.toISOString();

  /* ---------- المكتبة الإلكترونية ---------- */
  for (const S of SOURCES) {
    const r = await get(LIB + S.dir + '/books.json?nocache=' + Date.now());
    let list = null;
    try { list = r && JSON.parse(r.body.replace(/^﻿/, '')); } catch (e) { log('bad json', S.dir); }
    if (!Array.isArray(list)) { log('skip source', S.dir); continue; }
    okSources++;
    // نفس الملف ممكن يكون لأكتر من صف (مواصفات ٤/٥/٦) → عنصر واحد
    const byLink = {};
    for (const e of list) {
      if (!SUBJ_RE.test(e.subject || '') || SKIP_TYPE.test(e.type || '')) continue;
      const gs = gradesOf(e); if (!gs.length) continue;
      const link = String(e.link || '').replace(/\s+/g, '').replace(/\.pdf\.pdf$/i, '.pdf');
      if (!link) continue;
      const key = S.kind === 'live' ? link + '|' + e.type : link;
      const o = byLink[key] || (byLink[key] = { e, link, grades: [] });
      gs.forEach((g) => { if (o.grades.indexOf(g) < 0) o.grades.push(g); });
    }
    for (const key of Object.keys(byLink)) {
      const { e, link, grades } = byLink[key];
      const id = S.kind + '-' + slug(key);
      const prev = state.items[id];
      let h = { etag: '', lm: '', len: '' };
      if (isPdf(link)) { const hr = await get(link, { method: 'HEAD', tries: 2, ms: 30000 }); if (hr) h = hr.h; else if (prev) h = prev.h; }
      const sig = sha([h.etag, h.lm, h.len, e.type, e.term].join('|'));
      const status = !prev ? (first ? 'baseline' : 'new') : (prev.sig !== sig && (h.etag || h.lm || h.len || !isPdf(link)) ? 'changed' : null);
      const item = feed[id] || {};
      Object.assign(item, {
        id, kind: S.kind, grades: grades.sort(), title: e.type, subject: e.subject, term: e.term, stage: e.stage,
        url: link, date: ymd(h.lm) || item.date || ymd(stamp)
      });
      if (status) {
        item.status = status; item.t = Date.parse(stamp);
        if (status !== 'baseline') { delete item.b; fresh.push(item); } else item.b = 1;
        if (isPdf(link) && S.kind !== 'live') {
          const pr = await get(link, { binary: true, tries: 2, ms: 180000 });
          if (pr) {
            const fd = grades.length > 1 ? 'common' : grades[0];
            fs.mkdirSync(path.join(FILES, fd), { recursive: true });
            fs.writeFileSync(path.join(FILES, fd, id + '.pdf'), pr.body);
            item.fileUrl = 'files/' + fd + '/' + id + '.pdf';
            try {
              const x = await pdfText(pr.body);
              fs.writeFileSync(path.join(TXT, id + '.txt'), '﻿' + item.title + ' — ' + item.subject + ' — ' + (e.grade || '') + ' — ' + (e.term || '') + '\n' + link + '\n' + x.text, 'utf8');
              item.textUrl = 'text/' + id + '.txt'; item.pages = x.pages; item.noText = x.empty;
              log('text', id, x.pages + 'p', x.empty + ' empty');
            } catch (err) { log('pdf text fail', id, err.message); }
          }
        }
      }
      feed[id] = item;
      state.items[id] = { sig, h, seen: (prev && prev.seen) || stamp };
    }
  }

  /* ---------- أخبار الوزارة ---------- */
  for (const pg of [0, 1]) {
    const r = await get(NEWS_URL + pg, { tries: 2 });
    if (!r) continue;
    okSources++;
    const cards = r.body.split(/class="card w-100/).slice(1);
    for (const c of cards) {
      const a = c.match(/<h4[^>]*card-title[^>]*>\s*<a href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/);
      if (!a) continue;
      const title = a[2].replace(/<[^>]+>/g, '').replace(/&#171;/g, '«').replace(/&#187;/g, '»').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
      const dm = c.match(/class="from">\s*(\d{1,2})\/(\d{1,2})\/(\d{4})/);
      const sum = ((c.match(/<p class="card-text\s*">([\s\S]*?)<\/p>/) || [])[1] || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
      const hay = title + ' ' + sum;
      if (!NEWS_IN.test(hay) || (NEWS_OUT.test(hay) && !NEWS_KEEP.test(hay))) continue;
      const url = new URL(a[1], 'https://moe.gov.eg/').href;
      const id = 'news-' + sha(url).slice(0, 10);
      if (state.news[id]) continue;
      state.news[id] = stamp;
      const item = { id, kind: 'news', grades: [], title, summary: sum.slice(0, 300), url, date: dm ? dm[3] + '-' + ('0' + dm[2]).slice(-2) + '-' + ('0' + dm[1]).slice(-2) : ymd(stamp), t: Date.parse(stamp), status: first ? 'baseline' : 'new' };
      if (first) item.b = 1; else fresh.push(item);
      feed[id] = item;
    }
  }

  if (!okSources) { log('ministry site unreachable — nothing changed'); return; }
  if (first) state.seeded = stamp;
  state.checked = stamp;

  const items = Object.values(feed).sort((x, y) => (y.t || 0) - (x.t || 0) || String(y.date).localeCompare(String(x.date)));
  const news = items.filter((x) => x.kind === 'news').slice(60).map((x) => x.id);
  const keep = items.filter((x) => news.indexOf(x.id) < 0);
  const changed = JSON.stringify(keep) !== JSON.stringify(feedOld.items || []);
  // بيكتب بس لو حاجة اتغيرت (عشان مفيش commit كل ٦ ساعات)
  if (changed || first) {
    fs.writeFileSync(path.join(OUT, 'feed.json'), JSON.stringify({ updated: stamp, items: keep }, null, 1), 'utf8');
    fs.writeFileSync(path.join(OUT, 'state.json'), JSON.stringify(state, null, 1), 'utf8');
  }
  log('items', keep.length, 'fresh', fresh.length, 'changed', changed);

  // للطالب: ملفات المادة بس (تقييمات/أداءات) لكل صف — من غير مواصفات/جداول/أخبار/بث
  for (const g of GRADE_RE.map((x) => x[0])) {
    const st = keep.filter((x) => x.kind === 'assessment' && x.fileUrl && (x.grades || []).indexOf(g) >= 0)
      .map((x) => ({ id: x.id, title: x.title, term: x.term, date: x.date, t: x.t, fileUrl: x.fileUrl, pages: x.pages }))
      .sort((a, b) => (b.t || 0) - (a.t || 0) || String(b.date).localeCompare(String(a.date)));
    const f = path.join(OUT, 'student-' + g + '.json');
    const old = readJSON(f, { items: [] });
    if (JSON.stringify(old.items) !== JSON.stringify(st)) fs.writeFileSync(f, JSON.stringify({ grade: g, items: st }), 'utf8');
  }

  if (fresh.length) {
    const G = { g4: 'رابعة', g5: 'خامسة', g6: 'سادسة', m1: 'أولى إعدادي', m2: 'تانية إعدادي', m3: 'تالتة إعدادي', s1: 'أولى ثانوي' };
    const K = { assessment: '📘 تقييمات', specs: '📐 مواصفات امتحان', schedule: '🗓️ جدول', live: '📺 حصة بث مباشر', news: '📰 خبر' };
    const site = 'https://rahuqhasna-debug.github.io/school/moe/';
    const body = fresh.map((x) => '- ' + (K[x.kind] || x.kind) + (x.status === 'changed' ? ' (اتعدّل)' : '') + ' — ' + x.title +
      (x.grades.length ? ' — ' + x.grades.map((g) => G[g]).join('، ') : '') + ' — ' + (x.date || '') + '\n  ' + (x.fileUrl ? site + x.fileUrl + '\n  الأصل: ' : '') + x.url + (x.textUrl ? '\n  النص: ' + site + x.textUrl : '')).join('\n');
    const head = fresh.length === 1 ? fresh[0].title : fresh.length + ' حاجات جديدة';
    fs.writeFileSync(ISSUE, 'جديد من الوزارة: ' + head.slice(0, 80) + '\n' + body + '\n\nافتح تطبيق المعلم ← 🏛️ الوزارة.\n', 'utf8');
  }
}

main().catch((e) => { console.error('[moe] fatal', e); process.exitCode = 0; });

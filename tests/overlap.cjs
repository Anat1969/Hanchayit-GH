// בדיקת חפיפות: רכיב שעולה על רכיב, תוכן שגולש מהטור שלו, וגלילה לרוחב.
// הרצה: npm run build && npx vite preview --port 4191 & node tests/overlap.cjs
const { chromium } = require('playwright');

const BASE = process.env.BASE_URL || 'http://localhost:4191/Hanchayit-GH';
const SIZES = [[1920, 1080], [1440, 900], [1280, 720], [1100, 800], [910, 800], [768, 1024], [390, 844]];
const PATHS = ['/', '/rule/A3.1.1', '/rule/B2.2.2-1', '/rule/B1.3.3'];

/** רץ בדף: מחזיר רשימת ליקויים */
function scan() {
  const res = [];
  const de = document.documentElement;
  if (de.scrollWidth > de.clientWidth + 1) res.push(`גלילה לרוחב: ${de.scrollWidth} מול ${de.clientWidth}`);
  const name = (e) => `${e.tagName.toLowerCase()}[${(e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 14)}]`;
  const visible = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  // פקדי הכותרת: אף אחד לא עולה על אחר, ואף אחד לא יוצא מהמסך
  const controls = [...document.querySelectorAll('header button, header a, header input, header ai-menu, header img, header [class*=count], header [class*=legend] > *')]
    .filter((e) => visible(e) && !e.closest('[class*=panel]'));
  for (let i = 0; i < controls.length; i++) {
    for (let j = i + 1; j < controls.length; j++) {
      const a = controls[i], c = controls[j];
      if (a.contains(c) || c.contains(a)) continue;
      const r = a.getBoundingClientRect(), q = c.getBoundingClientRect();
      const ox = Math.min(r.right, q.right) - Math.max(r.left, q.left);
      const oy = Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top);
      if (ox > 2 && oy > 2) res.push(`חפיפה בכותרת: ${name(a)} על ${name(c)}`);
    }
  }
  for (const e of controls) {
    // שורת הסינון בנייד נגללת לרוחב בכוונה
    if (e.closest('.seg') && de.dataset.mobile !== undefined) continue;
    const r = e.getBoundingClientRect();
    if (r.left < -1 || r.right > innerWidth + 1) res.push(`מחוץ למסך: ${name(e)}`);
  }
  // כל טור מחזיק את התוכן שלו
  for (const sel of ['main', '[class*=indexCol]', 'aside']) {
    const box = document.querySelector(sel);
    if (!box || !visible(box)) continue;
    const b = box.getBoundingClientRect();
    const seen = new Set();
    for (const e of box.querySelectorAll('*')) {
      if (e.closest('canvas, .scene-html, .visually-hidden, [class*=tableWrap], [class*=legend]')) continue;
      const r = e.getBoundingClientRect();
      if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight) continue;
      if (r.left < b.left - 2 || r.right > b.right + 2) {
        const k = `${e.tagName}.${String(e.className).slice(0, 24)}`;
        if (!seen.has(k)) { seen.add(k); res.push(`גלישה מהטור ${sel}: ${k}`); }
      }
    }
  }
  return res;
}

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  let failed = 0, passed = 0;
  const check = async (page, label) => {
    const found = await page.evaluate(scan);
    if (found.length) { failed++; console.log(`נכשל  ${label}\n  ${found.join('\n  ')}`); } else passed++;
  };
  for (const [w, h] of SIZES) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } });
    const page = await ctx.newPage();
    for (const p of PATHS) {
      await page.goto(BASE + p, { waitUntil: 'networkidle' }).catch(() => {});
      await page.waitForTimeout(1200);
      await check(page, `${w} ${p}`);
    }
    // מצב חיפוש: המונה והחיצים מצטרפים לשורה
    await page.locator('header input').first().fill('גדר');
    await page.waitForTimeout(500);
    await check(page, `${w} חיפוש`);
    await ctx.close();
  }
  await browser.close();
  console.log(`חפיפות: עברו ${passed}, נכשלו ${failed}`);
  process.exit(failed ? 1 : 0);
})();

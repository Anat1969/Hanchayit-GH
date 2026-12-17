// מפיק את אייקוני ה-PNG מ-public/icon.svg. הרצה: npm run icons
const { chromium } = require('playwright');
const fs = require('fs');
const svg = fs.readFileSync('public/icon.svg', 'utf8');
// גרסה בלי פינות מעוגלות, לאייקון ניתן-להסוואה ול-apple-touch
const full = svg.replace(/ rx="96"/, '');
const jobs = [
  ['public/icons/icon-192.png', 192, svg],
  ['public/icons/icon-512.png', 512, svg],
  ['public/icons/icon-maskable-512.png', 512, full],
  ['public/icons/apple-touch-icon.png', 180, full],
];
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  for (const [file, n, s] of jobs) {
    await p.setViewportSize({ width: n, height: n });
    await p.setContent(`<body style="margin:0;background:transparent"><div style="width:${n}px;height:${n}px">${s.replace('<svg ', `<svg width="${n}" height="${n}" `)}</div></body>`);
    await p.screenshot({ path: file, omitBackground: true, clip: { x: 0, y: 0, width: n, height: n } });
    console.log(file);
  }
  await b.close();
})();

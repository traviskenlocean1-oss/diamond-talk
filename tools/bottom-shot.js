// screenshot the bottom of a page + print console errors.  node bottom-shot.js <url> <out.jpg> [w] [h]
const { chromium } = require('playwright');
const [url, out, w = 1512, h = 696] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: +w, height: +h } });
  const errs = []; p.on('console', m => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', e => errs.push(String(e)));
  await p.goto(url, { waitUntil: 'networkidle' }).catch(() => {}); await p.waitForTimeout(2500);
  await p.evaluate(() => window.__dt ? window.__dt.lenis.scrollTo(document.documentElement.scrollHeight, { immediate: true }) : scrollTo(0, 1e7)); await p.waitForTimeout(1800);
  await p.screenshot({ path: out, quality: 80 }); console.log('errors:', errs.length ? errs : 'none'); await b.close();
})();

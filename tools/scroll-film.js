// Screenshot a page at fixed scroll offsets (same offsets later used on our build for side-by-side proof).
//   node scroll-film.js <tag> <url> <step> <count> [w] [h]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const { execSync } = require('child_process');
const [tag, url, step = 400, count = 20, w = 1512, h = 696] = process.argv.slice(2);
const out = path.join(__dirname, '..', 'references', 'film', tag);
(async () => {
  fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ channel: 'chrome' });
  const p = await b.newPage({ viewport: { width: +w, height: +h } });
  await p.goto(url, { waitUntil: 'networkidle', timeout: 90000 }).catch(() => {}); await p.waitForTimeout(7000);
  await p.locator('button').filter({ hasText: /^(reject|decline)/i }).first().click({ timeout: 2000 }).catch(() => {});
  if (process.env.PRE) { await p.evaluate(process.env.PRE).catch(e => console.log('PRE failed', e.message)); await p.waitForTimeout(1500); }
  const files = [];
  for (let i = 0; i < +count; i++) {
    const y = i * +step; let at = 0;
    for (let k = 0; k < 40; k++) { at = await p.evaluate(() => scrollY); if (Math.abs(at - y) < 4) break; await p.mouse.wheel(0, Math.max(-300, Math.min(300, y - at))); await p.waitForTimeout(60); }
    await p.waitForTimeout(1400);
    const f = path.join(out, `${String(y).padStart(6, '0')}.jpg`); await p.screenshot({ path: f, quality: 70 }); files.push(f);
  }
  execSync(`magick montage ${files.map(f => '"' + f + '"').join(' ')} -tile 4x -geometry ${Math.round(w / 4)}x${Math.round(h / 4)}+3+3 -pointsize 14 -background "#333" "${out}-sheet.jpg"`);
  console.log('done', files.length, 'height', await p.evaluate(() => document.documentElement.scrollHeight)); await b.close();
})();

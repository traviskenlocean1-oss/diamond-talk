// Walk our own page like a visitor: node tools/page-walk.js <w> <h> <tag> [screens]
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs'); const { execSync } = require('child_process');
const [w = 1512, h = 696, tag = 'desk', n = 22] = process.argv.slice(2); const out = path.join(__dirname, '..', 'references', 'walk-' + tag);
(async () => {
  fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ channel: 'chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: +w, height: +h }, isMobile: +w < 500, hasTouch: +w < 500 });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8810/', { waitUntil: 'networkidle' }); await p.waitForTimeout(2600);
  const files = [];
  for (let i = 0; i < +n; i++) {
    const f = path.join(out, String(i).padStart(2, '0') + '.jpg'); await p.screenshot({ path: f, quality: 72 }); files.push(f);
    if (+w < 500) await p.evaluate(y => window.scrollBy(0, y), +h * .8); else for (let k = 0; k < 6; k++) { await p.mouse.wheel(0, Math.round(+h * .8 / 6)); await p.waitForTimeout(40); }
    await p.waitForTimeout(1200);
  }
  // open a piece
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(500);
  await p.evaluate(() => document.querySelector('.card').click()); await p.waitForTimeout(1800);
  const pf = path.join(out, 'panel.jpg'); await p.screenshot({ path: pf, quality: 72 });
  execSync(`magick montage ${files.map(f => '"' + f + '"').join(' ')} -tile 4x -geometry ${Math.round(+w / 4)}x${Math.round(+h / 4)}+3+3 -background "#333" "${out}-sheet.jpg"`);
  console.log('errors:', errs.length ? errs.join(' | ') : 'none'); await b.close();
})();

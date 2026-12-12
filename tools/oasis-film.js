// node oasis-film.js <tag> <url> [w] [h] — shots of the .oasis section at fixed fractions of its track
const { chromium } = require('playwright'); const fs = require('fs'); const { execSync } = require('child_process');
(async () => {
  const [tag, url, w = 1512, h = 696] = process.argv.slice(2); const W = +w, H = +h;
  const dir = `../references/film/${tag}`; fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch({ channel: 'chrome' });
  const p = await b.newPage({ viewport: { width: W, height: H }, isMobile: W < 700, hasTouch: W < 700, deviceScaleFactor: W < 700 ? 2 : 1 });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(url, { waitUntil: 'networkidle' });
  const info = await p.evaluate(() => { const o = document.querySelector('.oasis'); return { top: o.getBoundingClientRect().top + scrollY, h: o.offsetHeight }; });
  const track = info.h - H; const fr = [-.5, 0, .03, .06, .1, .16, .22, .28, .34, .4, .5, .6, .75, .9, 1];
  const files = [];
  for (const f of fr) {
    const y = Math.round(info.top + (f < 0 ? f * H : f * track));
    await p.evaluate(y => { (window.__dt && window.__dt.lenis) ? window.__dt.lenis.scrollTo(y, { immediate: true }) : scrollTo(0, y); }, y);
    await p.waitForTimeout(1400);
    const fn = `${dir}/o${String(Math.round((f + 1) * 100)).padStart(3, '0')}.jpg`; await p.screenshot({ path: fn, quality: 75 }); files.push(fn);
  }
  execSync(`magick montage ${files.join(' ')} -tile 4x -geometry ${W < 700 ? '260x' : '480x'}+4+4 -background "#333" ../references/film/${tag}-sheet.jpg`);
  console.log('track', track, 'errors:', errs.length ? errs.join(' / ') : 'none'); await b.close();
})();

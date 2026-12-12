// Screenshot a local file or URL:  node shot.js <url-or-file> <out.png> [width] [height] [fullPage]
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  let [u, out, w = 1512, h = 696, full = '0'] = process.argv.slice(2);
  if (!/^https?:/.test(u)) u = 'file:///' + path.resolve(u).replace(/\\/g, '/');
  const b = await chromium.launch({ channel: 'chrome' });
  const p = await b.newPage({ viewport: { width: +w, height: +h } });
  await p.goto(u, { waitUntil: 'networkidle', timeout: 60000 }); await p.waitForTimeout(2500);
  await p.screenshot({ path: out, fullPage: full === '1' }); await b.close();
})();

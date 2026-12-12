// Logged-out check: can a public reel page be opened and its video element seen?
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage();
  await p.goto('https://www.instagram.com/reel/' + (process.argv[2] || 'C_k_PBbu31t') + '/', { waitUntil: 'load', timeout: 60000 });
  await p.waitForTimeout(6000);
  const info = await p.evaluate(() => { const v = document.querySelector('video'); if (!v) return { video: false }; const r = v.getBoundingClientRect(); return { video: true, w: v.videoWidth, h: v.videoHeight, dur: v.duration, box: [r.x, r.y, r.width, r.height], src: (v.currentSrc || '').slice(0, 5) }; });
  console.log(JSON.stringify(info));
  await p.screenshot({ path: '../references/_probe.jpg', quality: 60 });
  await b.close();
})();

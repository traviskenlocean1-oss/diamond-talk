// Download a reference page's rendered HTML, its CSS + JS files, and key element boxes at 1512x696 and 1920x1080.
//   node src-pull.js <tag> <url> [clickSelector]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const [tag, url, click] = process.argv.slice(2); const out = path.join(__dirname, '..', 'references', 'src', tag);
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ channel: 'chrome' });
  for (const [w, h] of [[1512, 696], [1920, 1080]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h } }); const p = await ctx.newPage();
    const assets = [];
    p.on('response', async r => { const u = r.url(); const t = r.headers()['content-type'] || ''; if (w === 1512 && /css|javascript/.test(t) && !/google|gtag|analytics|hotjar|facebook/.test(u)) { try { const body = await r.text(); const f = path.basename(new URL(u).pathname) || 'index'; fs.writeFileSync(path.join(out, f.slice(0, 80) + (/css/.test(t) && !f.endsWith('.css') ? '.css' : '')), body); assets.push(f); } catch (e) {} } });
    await p.goto(url, { waitUntil: 'networkidle', timeout: 90000 }).catch(() => {}); await p.waitForTimeout(5000);
    if (click) { await p.locator(click).first().click({ timeout: 8000 }).catch(e => console.log('click fail', e.message.split('\n')[0])); await p.waitForTimeout(4000); }
    if (w === 1512) fs.writeFileSync(path.join(out, 'rendered.html'), await p.content());
    await p.screenshot({ path: path.join(out, `shot-${w}.jpg`), quality: 70, fullPage: true }).catch(() => {});
    console.log(w + 'x' + h, 'url now:', p.url(), 'assets:', assets.length);
    await ctx.close();
  }
  await b.close();
})();

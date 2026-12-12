// Save the live outerHTML of chosen elements + their computed box at 1512x696 and 1920x1080.
//   node dom-pull.js <tag> <url> <selector> [<selector> ...]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const [tag, url, ...sels] = process.argv.slice(2); const out = path.join(__dirname, '..', 'references', 'src', tag);
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ channel: 'chrome' });
  for (const [w, h] of [[1512, 696], [1920, 1080]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.goto(url, { waitUntil: 'networkidle', timeout: 90000 }).catch(() => {}); await p.waitForTimeout(4000);
    const r = await p.evaluate(sels => sels.map(s => { const el = document.querySelector(s); if (!el) return { s, miss: true };
      const bx = el.getBoundingClientRect(); return { s, html: el.outerHTML, box: [Math.round(bx.x), Math.round(bx.y + scrollY), Math.round(bx.width), Math.round(bx.height)] }; }), sels);
    r.forEach((x, i) => { if (x.miss) return console.log(w, x.s, 'MISSING'); if (w === 1512) fs.writeFileSync(path.join(out, `dom-${i}.html`), x.html); console.log(w, x.s, 'box', x.box.join(','), (x.html.length / 1000).toFixed(1) + 'k'); });
    await p.close();
  }
  await b.close();
})();

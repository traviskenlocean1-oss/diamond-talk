// Pull the real fonts a reference site uses: family, size, weight, letter-spacing per text role + @font-face files.
const { chromium } = require('playwright');
const SITES = [
  ['jacob-co', 'https://www.jacobandco.com/'], ['80k', 'https://80k-ferrstudio.vercel.app/'], ['richard-mille', 'https://www.richardmille.com/'],
  ['belooussoff', 'https://collection-belooussoff.com/'], ['madetodisrupt', 'https://madetodisrupt.com/'], ['premotio', 'https://premotio.com/'], ['atom', 'https://atom.uprock.pro/'],
];
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  for (const [tag, url] of SITES) {
    const p = await b.newPage({ viewport: { width: 1512, height: 696 } });
    try {
      await p.goto(url, { waitUntil: 'load', timeout: 60000 }); await p.waitForTimeout(5000);
      const r = await p.evaluate(() => {
        const seen = {};
        document.querySelectorAll('h1,h2,h3,h4,p,a,button,span,li,div').forEach(el => {
          if (![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 1)) return;
          const s = getComputedStyle(el); if (s.visibility === 'hidden' || s.display === 'none') return;
          const fam = s.fontFamily.split(',')[0].replace(/["']/g, '').trim();
          const k = `${fam} | ${s.fontWeight} | ${s.fontSize} | ls ${s.letterSpacing} | ${s.textTransform}`;
          seen[k] = seen[k] || { n: 0, ex: el.textContent.trim().slice(0, 28) }; seen[k].n++;
        });
        const faces = new Set(); for (const sh of document.styleSheets) { try { for (const ru of sh.cssRules) if (ru.type === 5) faces.add(ru.style.fontFamily.replace(/["']/g, '') + ' ' + (ru.style.fontWeight || '')); } catch (e) {} }
        return { faces: [...faces].slice(0, 14), roles: Object.entries(seen).sort((a, b) => b[1].n - a[1].n).slice(0, 9).map(([k, v]) => `${v.n}x ${k}  "${v.ex}"`) };
      });
      console.log(`\n== ${tag}\nfaces: ${r.faces.join(' / ')}\n` + r.roles.join('\n'));
    } catch (e) { console.log(`\n== ${tag} ERR ${e.message.split('\n')[0]}`); }
    await p.close();
  }
  await b.close();
})();

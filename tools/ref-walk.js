// Walk reference sites top to bottom at Travis's screen size and save a contact sheet per site.
//   node ref-walk.js <out-dir>
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const { execSync } = require('child_process');
const out = process.argv[2] || '../references';
const SITES = [
  ['01-ore', 'https://ore.co/'],
  ['02-webgi-unique', 'https://webgi-jewelry.vercel.app/'],
  ['03-cast', 'https://castjewelry.com/'],
  ['04-nida-tabba', 'https://nidatabba.com/'],
  ['05-juri', 'https://www.jurijewelry.com/'],
  ['06-eden-garden', 'https://edengardenjewelry.com/'],
  ['07-sova', 'https://sovajewels.com/'],
  ['08-skylark', 'https://skylarkjewelry.com/'],
  ['09-cartier-ww', 'https://www.cartier.com/en-fr/watchesandwonders'],
  ['10-watch-showcase', 'https://watch.marplacode.com/'],
  ['11-atom-watch', 'https://atom.uprock.pro/'],
  ['12-viita', 'https://smartdevicetec.com/'],
  ['13-nacre', 'https://nacrewatches.com/'],
  ['14-maen', 'https://www.maenwatches.com/'],
  ['15-cartier-wild', 'https://www.cartier.com/en-fr/intothewild#/'],
  ['16-80k', 'https://80k-ferrstudio.vercel.app/'],
  ['17-venus-aurelia', 'https://venusaurelia.com/en'],
  ['18-belooussoff', 'https://collection-belooussoff.com/'],
  ['19-vensa', 'https://www.vensaone.com/'],
  ['20-odishon', 'https://odishon.com/'],
  ['21-igloo', 'https://www.igloo.inc/'],
  ['22-lusion', 'https://lusion.co/'],
  ['23-richard-mille', 'https://www.richardmille.com/'],
  ['24-hublot', 'https://www.hublot.com/en/'],
  ['25-jacob-co', 'https://www.jacobandco.com/'],
  ['T1-madetodisrupt', 'https://madetodisrupt.com/'],
  ['T2-serein', 'https://sereinwealth.com/'],
  ['T3-premotio', 'https://premotio.com/'],
  ['T4-vein-and-slab', 'https://vein-and-slab.traviskenlocean1.workers.dev/'],
];
const W = 1512, H = 696, MAX = 10;
async function walk(b, [tag, url]) {
  const ctx = await b.newContext({ viewport: { width: W, height: H } });
  const p = await ctx.newPage(); const files = [];
  try {
    await p.goto(url, { waitUntil: 'load', timeout: 60000 }); await p.waitForTimeout(9000);
    // get past popups and "enter" gates so the walk sees the real page
    await p.keyboard.press('Escape').catch(() => {});
    for (const re of [/^(enter|explore|discover|start|begin|continue|accept( all)?|allow all|agree|ok|got it|close|no thanks)\b/i, /sound (on|off)|without sound/i]) {
      const el = p.locator('button, a, [role=button]').filter({ hasText: re }).first();
      if (await el.isVisible().catch(() => false)) { await el.click({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(3000); }
    }
    await p.keyboard.press('Escape').catch(() => {});
    await p.evaluate(() => document.querySelectorAll('[class*="popup" i],[class*="modal" i],[id*="popup" i],[class*="klaviyo" i]').forEach(e => { if (getComputedStyle(e).position === 'fixed') e.remove(); })).catch(() => {});
    await p.mouse.move(W / 2, H / 2);
    let y = -1;
    for (let i = 0; i < MAX; i++) {
      const f = path.join(out, tag, String(i).padStart(2, '0') + '.jpg'); await p.screenshot({ path: f, quality: 70, timeout: 60000 }); files.push(f);
      for (let k = 0; k < 7; k++) { await p.mouse.wheel(0, Math.round(H / 7)); await p.waitForTimeout(50); }
      await p.waitForTimeout(1500);
      const sig = (await p.screenshot({ type: 'jpeg', quality: 30, timeout: 60000 })).length; if (Math.abs(sig - y) < 150) break; y = sig;
    }
  } catch (e) { console.log(tag, 'ERR', e.message.split('\n')[0]); }
  if (files.length) try { execSync(`magick montage ${files.map(f => '"' + f + '"').join(' ')} -tile 4x -geometry 378x174+3+3 -background "#111" "${path.join(out, tag + '-sheet.jpg')}"`); } catch (e) { console.log(tag, 'no sheet'); }
  console.log(tag, files.length, 'screens'); await ctx.close();
}
(async () => {
  const ONLY = process.argv.slice(3); const LIST = ONLY.length ? SITES.filter(s => ONLY.includes(s[0])) : SITES;
  for (const s of LIST) fs.mkdirSync(path.join(out, s[0]), { recursive: true });
  const b = await chromium.launch({ channel: 'chrome' });
  const q = [...LIST]; await Promise.all([0, 1, 2, 3].map(async () => { while (q.length) await walk(b, q.shift()); }));
  await b.close();
})();

// Logged-out: open each public Diamond Talk reel / photo post and save full-resolution stills
// (frames sampled across the reel) for picking the best pictures. Pitch demo only.
//   node frame-harvest.js <codes-file> [samplesPerReel]
// codes-file: one "r CODE" or "p CODE" per line. Output: assets/raw/frames/<CODE>_<n>.jpg
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const [list, samples = 7] = process.argv.slice(2);
const OUT = path.join(__dirname, '..', 'assets', 'raw', 'frames'); fs.mkdirSync(OUT, { recursive: true });
const items = fs.readFileSync(list, 'utf8').split(/\r?\n/).map(l => l.trim().split(/\s+/)).filter(a => a.length === 2);

async function reel(ctx, code) {
  const p = await ctx.newPage();
  try {
    await p.goto(`https://www.instagram.com/reel/${code}/`, { waitUntil: 'load', timeout: 60000 });
    await p.waitForFunction(() => { const v = document.querySelector('video'); return v && v.videoWidth > 0; }, null, { timeout: 25000 });
    const shots = await p.evaluate(async n => {
      const v = document.querySelector('video'); v.muted = true; await v.play().catch(() => {}); await new Promise(r => setTimeout(r, 600)); v.pause();
      const d = isFinite(v.duration) ? v.duration : 15, out = [];
      const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight; const g = c.getContext('2d');
      for (let i = 0; i < n; i++) {
        const t = Math.min(d - .2, .4 + (d - .6) * i / (n - 1));
        await new Promise(r => { const to = setTimeout(r, 4000); v.addEventListener('seeked', () => { clearTimeout(to); setTimeout(r, 120); }, { once: true }); v.currentTime = t; });
        g.drawImage(v, 0, 0); out.push(c.toDataURL('image/jpeg', .93));
      }
      return { w: v.videoWidth, h: v.videoHeight, d, out };
    }, +samples);
    shots.out.forEach((u, i) => fs.writeFileSync(path.join(OUT, `${code}_${i}.jpg`), Buffer.from(u.split(',')[1], 'base64')));
    return `${code} reel ${shots.w}x${shots.h} ${shots.d.toFixed(1)}s`;
  } catch (e) { return `${code} FAIL ${String(e.message).slice(0, 60)}`; } finally { await p.close(); }
}
async function photo(ctx, code) {
  const p = await ctx.newPage();
  try {
    await p.goto(`https://www.instagram.com/p/${code}/`, { waitUntil: 'load', timeout: 60000 }); await p.waitForTimeout(2500);
    const src = await p.evaluate(() => { const im = [...document.images].filter(i => i.naturalWidth >= 600).sort((a, b) => b.naturalWidth - a.naturalWidth)[0]; return im ? im.currentSrc : null; });
    if (!src) return `${code} photo none`;
    const r = await p.request.get(src); fs.writeFileSync(path.join(OUT, `${code}_p.jpg`), await r.body());
    return `${code} photo ok`;
  } catch (e) { return `${code} FAIL ${String(e.message).slice(0, 60)}`; } finally { await p.close(); }
}
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const queue = items.filter(([k, c]) => !fs.existsSync(path.join(OUT, `${c}_0.jpg`)) && !fs.existsSync(path.join(OUT, `${c}_p.jpg`)));
  const work = async () => { while (queue.length) { const [k, c] = queue.shift(); console.log(k === 'p' ? await photo(ctx, c) : await reel(ctx, c)); } };
  await Promise.all([work(), work(), work()]); await b.close();
})();

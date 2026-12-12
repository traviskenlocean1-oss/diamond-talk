// Saves the actual video stream a public Diamond Talk reel plays (logged out), instead of
// screen-recording it: full frame rate, no extra re-encode. Pitch demo only.
// Watches the page's own media requests, strips the byte-range params, downloads each
// representation once, keeps the largest video-only one. Signed URLs are never printed.
//   OUTDIR=... node reel-fetch.js name:CODE [name:CODE ...]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const { execFileSync } = require('child_process');
const OUT = process.env.OUTDIR || path.join(__dirname, '..', 'assets', 'raw', 'src');
const probe = f => { try { return execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,r_frame_rate,nb_frames', '-of', 'csv=p=0', f]).toString().trim(); } catch (e) { return ''; } };
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch({ channel: 'chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
  for (const [name, code] of process.argv.slice(2).map(a => a.split(':'))) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } }); const p = await ctx.newPage();
    const bases = new Set();
    p.on('request', r => { const u = r.url(); if (/\.mp4(\?|$)/.test(u) && /fbcdn|cdninstagram/.test(u)) { const x = new URL(u); x.searchParams.delete('bytestart'); x.searchParams.delete('byteend'); bases.add(x.toString()); } });
    try {
      await p.goto(`https://www.instagram.com/reel/${code}/`, { waitUntil: 'load', timeout: 60000 });
      await p.waitForFunction(() => { const v = document.querySelector('video'); return v && v.videoWidth > 0; }, null, { timeout: 30000 });
      await p.evaluate(() => { const v = document.querySelector('video'); v.muted = true; v.play().catch(() => {}); });
      await p.waitForTimeout(4000);
      let best = null, i = 0;
      for (const u of bases) {
        const res = await ctx.request.get(u, { timeout: 120000 }).catch(() => null);
        if (!res || !res.ok()) continue;
        const f = path.join(OUT, `${name}.cand${i++}.mp4`); fs.writeFileSync(f, await res.body());
        const info = probe(f); const [w, h] = info.split(',').map(Number);
        if (w && (!best || w * h > best.px || (w * h === best.px && fs.statSync(f).size > best.size))) { if (best) fs.unlinkSync(best.f); best = { f, px: w * h, size: fs.statSync(f).size, info }; }
        else fs.unlinkSync(f);
      }
      if (best) { fs.renameSync(best.f, path.join(OUT, name + '.mp4')); console.log(name, best.info, (best.size / 1e6).toFixed(1) + 'MB', `(${bases.size} reps seen)`); }
      else console.log(name, 'no video rep', bases.size);
    } catch (e) { console.log(name, 'ERR', e.message.split('\n')[0]); }
    await ctx.close();
  }
  await b.close();
})();

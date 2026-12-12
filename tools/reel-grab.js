// Records public Diamond Talk reels while logged out (like a screen recording of the
// video element), for the pitch demo only. Saves raw webm + a poster frame per reel.
//   node reel-grab.js            (all)    node reel-grab.js 04-cuban-1100   (one)
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const OUT = process.env.OUTDIR || path.join(__dirname, '..', 'assets', 'raw');
const REELS = [
  ['01-mlb-emerald', 'C01n1pTrMF7'], ['02-yak-did', 'CjaimbWg3_b'], ['03-lamar-gq', 'C_k_PBbu31t'],
  ['04-cuban-1100', 'Df-TsRXh6BK'], ['05-cuban-850-bussdown', 'Dd7Cma7BtJS'], ['06-cuban-850-rose', 'Dc7CjiEBjRf'],
  ['07-tennis', 'DgOJUbjhxpx'], ['08-og-pave-bracelet', 'Df5Y_V8hu1d'], ['09-mosaic-bracelets', 'Ddbnq-7Rmwd'],
  ['10-sculpture-ring', 'Dfz_dQhAG7r'], ['11-championship-ring', 'DeukwDBh-jn'], ['12-mt5l-pendant', 'DdCVLdqgSv4'],
  ['13-daydate-black', 'DeHnahDxG1o'], ['14-skydweller', 'Dcgvhm5RiF3'], ['15-rm011', 'DcL8xmIxe8c'], ['16-hearts-pairs', 'Dcjs4LcBfmn'],
];
const SECONDS = 16;
async function grab(b, [name, code]) {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage();
  try {
    await p.goto(`https://www.instagram.com/reel/${code}/`, { waitUntil: 'load', timeout: 60000 });
    await p.waitForFunction(() => { const v = document.querySelector('video'); return v && v.videoWidth > 0; }, null, { timeout: 30000 });
    const res = await p.evaluate(async (secs) => {
      const v = document.querySelector('video'); v.muted = true; v.loop = false; v.currentTime = 0; await v.play().catch(() => {});
      await new Promise(r => setTimeout(r, 400));
      const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight;
      c.getContext('2d').drawImage(v, 0, 0); const poster = c.toDataURL('image/jpeg', 0.9);
      v.currentTime = 0;
      const stream = v.captureStream(); const chunks = [];
      const rec = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp9', videoBitsPerSecond: 8e6 });
      rec.ondataavailable = e => e.data.size && chunks.push(e.data);
      const done = new Promise(r => rec.onstop = r); rec.start(500);
      await new Promise(r => setTimeout(r, Math.min(secs, (v.duration || secs) - 0.3) * 1000)); rec.stop(); await done;
      const blob = new Blob(chunks, { type: 'video/webm' }); const buf = new Uint8Array(await blob.arrayBuffer());
      let s = ''; for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
      return { webm: btoa(s), poster, w: v.videoWidth, h: v.videoHeight, dur: v.duration };
    }, SECONDS);
    fs.writeFileSync(path.join(OUT, name + '.webm'), Buffer.from(res.webm, 'base64'));
    fs.writeFileSync(path.join(OUT, name + '.jpg'), Buffer.from(res.poster.split(',')[1], 'base64'));
    console.log(name, res.w + 'x' + res.h, Math.round(res.dur) + 's', Math.round(res.webm.length * 0.75 / 1e6 * 10) / 10 + 'MB');
  } catch (e) { console.log(name, 'ERR', e.message.split('\n')[0]); }
  await ctx.close();
}
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const only = process.argv.slice(2);
  // name:code args grab any reel; bare names pick from REELS
  const list = only.some(a => a.includes(':')) ? only.map(a => a.split(':')) : only.length ? REELS.filter(r => only.includes(r[0])) : REELS;
  const b = await chromium.launch({ channel: 'chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
  const q = [...list]; await Promise.all([0, 1].map(async () => { while (q.length) await grab(b, q.shift()); }));
  await b.close();
})();

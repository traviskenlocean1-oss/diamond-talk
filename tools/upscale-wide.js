// AI upscale of the 16:9 showroom cuts (assets/video/wide/<id>.mp4).
// Each cut is a 720x405 band of a 720x1280 reel stretched to full screen, so it's the
// softest thing on the site. Per reel: band frames -> Real-ESRGAN (realesr-animevideov3 x2,
// ~1.5s/frame on the Iris Xe) -> blend 60% AI / 40% lanczos (the AI alone draws cartoon
// outlines on gold edges) -> 1600x900 H.264 High@4.0. Originals backed up to WORK/backup.
// usage: node tools/upscale-wide.js [id ...]
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const ESR = 'C:/Users/locea_zau6eja/dt-tools/esrgan/realesrgan-ncnn-vulkan.exe';
const WORK = 'C:/Users/locea_zau6eja/dt-tools/work/wide';
const YC = { '02-yak-did': .42, '03-lamar-gq': .42, '04-cuban-1100': .56, '06-cuban-850-rose': .56, '12-mt5l-pendant': .45 }; // same bands as make-wide.js
const ids = process.argv.slice(2).length ? process.argv.slice(2)
  : fs.readdirSync(path.join(ROOT, 'assets/video')).filter(f => /^\d\d-.*\.mp4$/.test(f) && !/-(card|scrub)\.mp4$/.test(f)).map(f => f.replace('.mp4', ''));
const ff = args => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: 'inherit' });
fs.mkdirSync(path.join(WORK, 'backup'), { recursive: true });

for (const id of ids) {
  const t0 = Date.now();
  const src = path.join(ROOT, 'assets/video', id + '.mp4');
  const out = path.join(ROOT, 'assets/video/wide', id + '.mp4');
  const bak = path.join(WORK, 'backup', id + '.mp4');
  if (!fs.existsSync(bak)) fs.copyFileSync(out, bak);
  const dIn = path.join(WORK, id, 'in'), dUp = path.join(WORK, id, 'up');
  fs.rmSync(path.join(WORK, id), { recursive: true, force: true });
  fs.mkdirSync(dIn, { recursive: true }); fs.mkdirSync(dUp, { recursive: true });
  const yc = YC[id] ?? .5;
  const fps = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=r_frame_rate', '-of', 'csv=p=0', src]).toString().trim();
  const band = `crop=iw:iw*9/16:0:max(0\\,min(ih-iw*9/16\\,ih*${yc}-iw*9/32))`;
  ff(['-i', src, '-an', '-vf', band, path.join(dIn, '%05d.png')]);
  execFileSync(ESR, ['-i', dIn, '-o', dUp, '-n', 'realesr-animevideov3', '-s', '2', '-f', 'png'], { stdio: 'ignore' });
  // [0] = AI frames, [1] = same band lanczos-scaled; blend, then final size + light sharpen
  ff(['-framerate', fps, '-i', path.join(dUp, '%05d.png'), '-framerate', fps, '-i', path.join(dIn, '%05d.png'),
    '-filter_complex', `[0]scale=1600:900:flags=lanczos,format=gbrp[a];[1]scale=1600:900:flags=lanczos,format=gbrp[l];[a][l]blend=all_expr='A*0.6+B*0.4',format=yuv420p`,
    '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.0', '-crf', '20', '-preset', 'slow', '-g', '30', '-movflags', '+faststart', out]);
  fs.rmSync(path.join(WORK, id), { recursive: true, force: true });
  console.log(id, ((Date.now() - t0) / 1000).toFixed(0) + 's', (fs.statSync(out).size / 1e6).toFixed(1) + 'MB');
}

// Landscape cuts of the vertical 720x1280 piece reels, so desktop cards and
// piece pages can run full screen (Belooussoff runs every car edge to edge).
// For each piece: a 1280x720 loop, three 1600x900 stills for the annotated
// photo sections and three 720x900 detail crops for the gallery.
// Usage: node tools/make-wide.js [id ...]
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const V = p => path.join(ROOT, 'assets/video', p);
const I = p => path.join(ROOT, 'assets/img', p);
['assets/video/wide', 'assets/img/wide', 'assets/img/tall', 'assets/img/detail'].forEach(d => fs.mkdirSync(path.join(ROOT, d), { recursive: true }));

// vertical centre of the 16:9 band, as a fraction of the reel height
const YC = { '02-yak-did': .42, '03-lamar-gq': .42, '04-cuban-1100': .56, '06-cuban-850-rose': .56, '12-mt5l-pendant': .45 };
const ids = process.argv.slice(2).length ? process.argv.slice(2)
  : fs.readdirSync(path.join(ROOT, 'assets/video')).filter(f => /^\d\d-.*\.mp4$/.test(f) && !/-(card|scrub)\.mp4$/.test(f)).map(f => f.replace('.mp4', ''));

const ff = args => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: 'inherit' });
const dur = f => parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());

for (const id of ids) {
  const src = V(id + '.mp4');
  const yc = YC[id] ?? .5;
  // crop 720x405 band: y = ih*yc - 202, clamped
  const band = `crop=iw:iw*9/16:0:max(0\\,min(ih-iw*9/16\\,ih*${yc}-iw*9/32))`;
  const sharp = 'unsharp=5:5:0.55:5:5:0';
  if (!process.env.STILLS) ff(['-i', src, '-an', '-vf', `${band},scale=1280:720:flags=lanczos,${sharp}`, '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.0', '-pix_fmt', 'yuv420p', '-crf', '21', '-preset', 'slow', '-g', '30', '-movflags', '+faststart', V(`wide/${id}.mp4`)]);
  const d = dur(src);
  // sample 12 moments, keep the 3 punchiest that sit at least 15% of the reel apart
  const tmp = path.join(require('os').tmpdir(), 'dt-wide.jpg');
  const samples = Array.from({ length: 12 }, (_, i) => .05 + i * .9 / 11).map(t => {
    ff(['-ss', (d * t).toFixed(2), '-i', src, '-frames:v', '1', '-vf', `${band},scale=160:90`, tmp]);
    const [m, sd] = execFileSync('magick', [tmp, '-colorspace', 'gray', '-format', '%[fx:mean] %[fx:standard_deviation]', 'info:']).toString().split(' ').map(Number);
    return { t, b: m > .1 && m < .8 ? sd + m * .3 : -1 }; // contrast first; drop black and flash-white frames
  }).sort((a, b) => b.b - a.b);
  const pick = [];
  for (const s of samples) if (pick.length < 3 && pick.every(p => Math.abs(p.t - s.t) >= .15)) pick.push(s);
  pick.sort((a, b) => a.t - b.t).map(p => p.t).forEach((t, i) => {
    ff(['-ss', (d * t).toFixed(2), '-i', src, '-frames:v', '1', '-vf', `${band},scale=1600:900:flags=lanczos,${sharp}`, '-q:v', '3', I(`wide/${id}-${'abc'[i]}.jpg`)]);
    // same moment, full portrait frame, for phones
    ff(['-ss', (d * t).toFixed(2), '-i', src, '-frames:v', '1', '-vf', sharp, '-q:v', '4', I(`tall/${id}-${'abc'[i]}.jpg`)]);
  });
  // detail crops 720x900 (4:5) at other moments, different heights of the reel
  [[.3, .3], [.62, .55], [.92, .7]].forEach(([t, y], i) => {
    ff(['-ss', (d * t).toFixed(2), '-i', src, '-frames:v', '1', '-vf', `crop=iw:iw*5/4:0:max(0\\,min(ih-iw*5/4\\,ih*${y}-iw*5/8)),${sharp}`, '-q:v', '3', I(`detail/${id}-${i + 1}.jpg`)]);
  });
  console.log('ok', id);
}

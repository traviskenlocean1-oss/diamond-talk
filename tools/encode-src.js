// Web encodes from the native reel streams in assets/raw/src (tools/reel-fetch.js):
//   assets/video/<id>.mp4        12s loop at native size + frame rate, H.264 High@4.0, crf 20
//   assets/video/<id>-card.mp4   480 wide, for small tiles (piece reels only)
//   assets/img/reels/<id>.jpg    poster = first frame of the loop
// START picks where the loop begins (seconds) when a reel opens on a title card.
// usage: node tools/encode-src.js [id ...]
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), SRC = path.join(ROOT, 'assets/raw/src');
const DUR = 12;
const START = {};
const ids = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(SRC).filter(f => f.endsWith('.mp4')).map(f => f.slice(0, -4));
const ff = args => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: 'inherit' });
const enc = ['-an', '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.0', '-pix_fmt', 'yuv420p', '-preset', 'slow', '-movflags', '+faststart'];
fs.mkdirSync(path.join(ROOT, 'assets/img/reels'), { recursive: true });
for (const id of ids) {
  const src = path.join(SRC, id + '.mp4'), ss = String(START[id] ?? 0);
  ff(['-ss', ss, '-t', String(DUR), '-i', src, ...enc, '-crf', '20', '-g', '48', path.join(ROOT, 'assets/video', id + '.mp4')]);
  if (/^\d\d-/.test(id)) ff(['-ss', ss, '-t', String(DUR), '-i', src, '-vf', 'scale=480:-2:flags=lanczos', ...enc, '-crf', '23', '-g', '48', path.join(ROOT, 'assets/video', id + '-card.mp4')]);
  ff(['-ss', ss, '-i', src, '-frames:v', '1', '-q:v', '3', path.join(ROOT, 'assets/img/reels', id + '.jpg')]);
  console.log(id, (fs.statSync(path.join(ROOT, 'assets/video', id + '.mp4')).size / 1e6).toFixed(1) + 'MB');
}

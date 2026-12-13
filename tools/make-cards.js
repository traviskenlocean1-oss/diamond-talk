// Home category cards for Rings (distinct rings, no grillz) and Watches (HD set for the big "reveal" card).
// Frames come from Diamond Talk's own reels in assets/raw/src (720x1280), center 3:4 crop.
// usage: node tools/make-cards.js
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SRC = id => path.join(ROOT, 'assets/raw/src', id + '.mp4');
const OUT = path.join(ROOT, 'assets/img/cards');
const TMP = path.join(ROOT, 'assets/raw/cards-tmp');
fs.mkdirSync(TMP, { recursive: true });
const ESRGAN = 'C:/Users/locea_zau6eja/dt-tools/esrgan/realesrgan-ncnn-vulkan.exe';

// [reel, second] — every ring is a different piece or a different side of one
const RINGS = [
  ['10-sculpture-ring', 10.0], ['11-championship-ring', 1.4], ['o3-green-ring', 22.1], ['11-championship-ring', 15.4],
  ['10-sculpture-ring', 2.0], ['11-championship-ring', 12.6], ['o3-green-ring', 15.8], ['02-yak-did', 4.7],
];
// watches: first one shows longest, so lead with the strongest shot
const WATCHES = [
  ['c9-daytona', 4.7], ['w1-ap-gold', 1.7], ['14-skydweller', 1.9], ['w4-ap-skeleton', 15.8],
  ['13-daydate-black', 22.5], ['w3-daydate-white', 20.7], ['15-rm011', 44.8], ['o4-ap-blue', 43.1],
  ['w5-iced-square', 19.0], ['14-skydweller', 28.5], ['c9-daytona', 17.2], ['w1-ap-gold', 15.3],
];

const grab = (id, t, out) => execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(t), '-i', SRC(id), '-frames:v', '1',
  '-vf', 'crop=720:960:0:160', '-q:v', '1', out]);

RINGS.forEach(([id, t], i) => {
  const raw = path.join(TMP, `ring-${i + 1}.png`);
  grab(id, t, raw);
  execFileSync('magick', [raw, '-filter', 'Lanczos', '-resize', '480x640!', '-unsharp', '0x.6+.6+0', '-quality', '88',
    path.join(OUT, `rings-${String(i + 1).padStart(2, '0')}.jpg`)]);
});

// watches: ESRGAN x2, then blend 60/40 with a plain Lanczos resize so it stays crisp without the plastic look
WATCHES.forEach(([id, t], i) => {
  const n = String(i + 1).padStart(2, '0'), raw = path.join(TMP, `watch-${n}.png`), up = path.join(TMP, `watch-${n}-x2.png`);
  grab(id, t, raw);
  execFileSync(ESRGAN, ['-i', raw, '-o', up, '-n', 'realesr-animevideov3', '-s', '2']);
  execFileSync('magick', [
    '(', up, '-filter', 'Lanczos', '-resize', '768x1024!', ')',
    '(', raw, '-filter', 'Lanczos', '-resize', '768x1024!', ')',
    '-compose', 'blend', '-define', 'compose:args=60,40', '-composite',
    '-unsharp', '0x.5+.4+0', '-quality', '88', path.join(OUT, `watchhd-${n}.jpg`)]);
});
console.log('done');

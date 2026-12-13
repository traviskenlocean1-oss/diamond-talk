// Hand-picked stills where make-wide's contrast picker landed on a logo card, a blur or a flat texture.
// Times are seconds into the full native reel (assets/raw/src), picked from contact sheets 12-12.
// Usage: node tools/fix-stills.js
const { execFileSync } = require('child_process');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const PICKS = {
  '01-mlb-emerald': { c: 13.8 },
  '05-cuban-850-bussdown': { a: 5.7, b: 40.1, c: 47.7 },
  '11-championship-ring': { a: 0.9, b: 15.2, c: 11.6 },
  '12-mt5l-pendant': { a: 16.1 },
  '07-tennis': { a: 11.9 },
  '15-rm011': { a: 15.1, b: 45.5, c: 28.6 },
};
const YC = { '12-mt5l-pendant': .45 };
const sharp = 'unsharp=5:5:0.55:5:5:0';
const ff = args => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: 'inherit' });
for (const [id, set] of Object.entries(PICKS)) {
  const src = path.join(ROOT, 'assets/raw/src', id + '.mp4'), yc = YC[id] ?? .5;
  const band = `crop=iw:iw*9/16:0:max(0\\,min(ih-iw*9/16\\,ih*${yc}-iw*9/32))`;
  for (const [k, t] of Object.entries(set)) {
    ff(['-ss', String(t), '-i', src, '-frames:v', '1', '-vf', `${band},scale=1600:900:flags=lanczos,${sharp}`, '-q:v', '3', path.join(ROOT, `assets/img/wide/${id}-${k}.jpg`)]);
    ff(['-ss', String(t), '-i', src, '-frames:v', '1', '-vf', sharp, '-q:v', '4', path.join(ROOT, `assets/img/tall/${id}-${k}.jpg`)]);
  }
  console.log('ok', id);
}

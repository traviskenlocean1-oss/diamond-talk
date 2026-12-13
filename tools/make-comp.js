// Desktop stills for the piece pages. The reels are 9:16, so a 16:9 crop meant a 2.2x zoom of a thin strip
// (soft, and it hides the piece). Here the whole native 720x1280 frame stands at full height, set at 60% across
// (where the annotation leader lands). The sides are the frame's own outer edge columns stretched out and blurred,
// so a white studio backdrop stays white and black velvet stays black. Downscaled, never stretched.
// In: assets/img/tall/<id>-<a|b|c>.jpg   Out: assets/img/comp/<id>-<a|b|c>.jpg (1920x1080)
// Usage: node tools/make-comp.js [id ...]
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), T = p => path.join(ROOT, 'assets/img/tall', p), O = p => path.join(ROOT, 'assets/img/comp', p);
fs.mkdirSync(O(''), { recursive: true });
const ids = process.argv.slice(2).length ? process.argv.slice(2) : [...new Set(fs.readdirSync(T('')).map(f => f.replace(/-[abc]\.jpg$/, '')))];
for (const id of ids) for (const k of 'abc') {
  const src = T(`${id}-${k}.jpg`); if (!fs.existsSync(src)) continue;
  // frame is 608x1080 at full height; it sits at x 848-1456 (centre 60%)
  execFileSync('magick', [src, '-filter', 'Lanczos', '-resize', 'x1080', '-write', 'mpr:fg', '+delete',
    '-size', '1920x1080', 'xc:black',
    '(', 'mpr:fg', '-gravity', 'west', '-crop', '14x1080+0+0', '+repage', '-scale', '1x3!', '-filter', 'Triangle', '-resize', '1000x1080!', '-blur', '0x60', ')', '-gravity', 'northwest', '-geometry', '+0+0', '-composite',
    '(', 'mpr:fg', '-gravity', 'east', '-crop', '14x1080+0+0', '+repage', '-scale', '1x3!', '-filter', 'Triangle', '-resize', '1000x1080!', '-blur', '0x60', ')', '-gravity', 'northwest', '-geometry', '+920+0', '-composite',
    '(', 'mpr:fg', '-alpha', 'set', '-channel', 'A', '-fx', 'min(1,min(i,w-1-i)/90)', '+channel', ')', '-gravity', 'northwest', '-geometry', '+848+0', '-composite', // soft 90px side fade
    '-quality', '86', O(`${id}-${k}.jpg`)]);
  console.log('ok', id, k);
}

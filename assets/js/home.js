// Diamond Talk home: Premotio story scene rebuilt for jewelry.
// Stage timings were measured from premotio.com at 1512x696 (references/film/premotio-*.jpg), in screen heights (scrollY / innerHeight):
//   scatter 0-0.36 · cylinder 1.08-2.15 · widen 2.5 · wall 3.6-6.47 (title in at 3.3-3.75) · ribbon 7.18 · carousel 7.9
//   (retimed 12-13 for Travis, see CYL / WALL_IN / WALL_OUT below; the stage sizes are still premotio's)
//   categories: item k starts at 8.69 + 1.293k, morph runs +0.07 to +0.72 of the item.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const PHONE = ''; // Diamond Talk's number goes here when they give it, then the Call link shows
if (PHONE) document.querySelectorAll('[data-phone]').forEach(a => { a.href = 'tel:' + PHONE; a.hidden = false; });

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease3 = e => 1 - (1 - clamp(e)) ** 3;                       // premotio's Zy
const inOut = e => (e = clamp(e), e < .5 ? 4 * e * e * e : 1 - (-2 * e + 2) ** 3 / 2);
const lerp = (a, b, u) => a + (b - a) * u;
const lerpAng = (a, b, u) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return a + d * u; };
const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

// ---------- cards ----------
// card photos = real Diamond Talk pieces (frames from their own reels/posts), 480x640
const seq = (c, n, skip = []) => Array.from({ length: n }, (_, i) => c + '-' + String(i + 1).padStart(2, '0')).filter(f => !skip.includes(f));
const FILES = [...seq('chains', 16), ...seq('pendants', 15, ['pendants-13']), ...seq('bracelets', 9), ...seq('rings', 8), ...seq('watches', 22), ...seq('watchhd', 12)];
const pad = f => f;
const c = (k, ...n) => n.map(i => k + '-' + String(i).padStart(2, '0'));
const CATS = [
  c('chains', 5, 6, 7, 12, 13, 14).concat(c('bracelets', 3)),       // Chains (Cuban links)
  c('pendants', 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15),      // Pendants
  c('chains', 1, 2, 3, 4, 8, 9, 10, 11),                             // Tennis
  c('bracelets', 1, 2, 4, 5, 6, 7, 8, 9).concat(c('chains', 15, 16)), // Bracelets
  c('rings', 1, 2, 3, 4, 5, 6, 7, 8),                                // Rings
  c('watchhd', 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12),            // Watches (768x1024 HD set: this one shows a single big card)
  c('pendants', 3, 7, 6, 9, 15).concat(c('rings', 1, 4), c('chains', 14), c('pendants', 11)), // Custom
];
const texIndex = n => FILES.indexOf(n);
// hero (Travis 12-13, third pass): the random cloud read "messy" to his friend. Cards are now hand-placed the way
// madetodisrupt.com frames its headline: a ring of separate cards around the edges that never overlap each other or
// the small copy, plus two that cross the headline on purpose so "Iced already" / "it (talk)" still go icy.
// [u, v] = card centre as a share of the screen from the top-left, w = card width in px at the reference size
// (1512x696 desktop, 390x844 phone), z = depth, ry/rz = turn (left cards face right, right cards face left).
const HERO_D = [
  [.205, .40, 140, 20, .32, .05, 'chains-05'],    // crosses "already"
  [.045, .60, 108, -60, .36, -.04, 'watchhd-03'],
  [.36, .17, 112, -90, .2, .04, 'pendants-10'],
  [.52, .52, 165, 40, -.06, -.02, 'watchhd-05'],  // centre piece: the Day-Date (same watch as the 3D one below)
  [.66, .22, 104, -120, -.22, .05, 'bracelets-02'],
  [.805, .53, 132, 10, -.3, -.04, 'watchhd-08'],  // crosses the bottom of "it (talk)"
  [.975, .585, 96, -40, -.38, .05, 'chains-04'],   // right edge, under the headline
  [.93, .84, 124, -20, -.34, -.03, 'rings-04'],
  [.70, .90, 118, -110, -.2, .04, 'pendants-03'],
  [.46, .93, 132, -50, .08, -.05, 'bracelets-04'],
  [.33, .60, 94, -150, .24, .03, 'rings-03'],
];
const HERO_M = [ // phone: headline lines at the top left and right, intro lines at the bottom, cards in the band between
  [.40, .17, 96, 20, .3, .05, 'chains-05'],       // crosses "already"
  [.86, .14, 80, -60, -.34, -.05, 'pendants-10'],
  [.72, .36, 96, 10, -.3, .04, 'watchhd-08'],     // crosses the bottom of "it (talk)"
  [.10, .36, 84, -40, .34, .04, 'watchhd-03'],
  [.42, .48, 140, 30, -.1, -.03, 'watchhd-05'],
  [.86, .55, 90, -100, -.3, -.04, 'bracelets-02'],
];
// pointer tilt, after Disrupt: the whole set turns toward the cursor and eases back (mouse only: on a phone every
// scroll swipe is a touch move, and following it made the cards twitch while scrolling, Travis 12-13)
const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const aim = (cx, cy) => { if (scrollY > innerHeight * .6) return; tilt.tx = clamp(cx / innerWidth * 2 - 1, -1, 1); tilt.ty = clamp(cy / innerHeight * 2 - 1, -1, 1); };
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') aim(e.clientX, e.clientY); }, { passive: true });
  document.documentElement.addEventListener('mouseleave', () => { tilt.tx = tilt.ty = 0; });
}
const N = 84, CW = 112, CH = CW * 4 / 3;

// ---------- story timeline ----------
// Travis 12-13: the cylinder formed too fast after the floating cards (was .36 -> 1.08), and the "One of none" wall
// sat too long (was 3.6 -> 6.47). Build-ups now run slower, the wall holds about half as long and its cards drift
// faster, so the whole story is ~1.2 screens shorter.
const CYL = 1.4, CYL_OUT = 2.25, WIDE = 2.7, WALL_IN = 3.9, WALL_OUT = 5.3, CAT0 = WALL_OUT + 1.43;
const WALL_DRIFT = 63; // px the wall slides over its hold (same distance as before, covered in less scroll)
// phones: a category every screen instead of 1.29 (flick scrolling, get to the point; morph length unchanged)
const SMALL = matchMedia('(max-width: 640px)').matches;
// phones (Travis 12-13): every category uses the tennis grid and gets half a screen, so the list moves on quickly
const C0 = CAT0 + .79, STEP = SMALL ? .5 : 1.293, ITEMS = 7, MORPH = SMALL ? .3 : .62;
const STOPS = [[0, 'scatter'], [.36, 'scatter'], [CYL, 'cyl'], [CYL_OUT, 'cyl'], [WIDE, 'wide'], [WALL_IN, 'wall'], [WALL_OUT, 'wall'], [WALL_OUT + .71, 'ribbon'], [CAT0, 'cat0']];
// morph between categories over .6 of a screen (was .4: cards crossed too fast and read as a jump, Travis 12-12)
for (let k = 1; k < ITEMS; k++) STOPS.push([C0 + STEP * k + .02, 'cat' + (k - 1)], [C0 + STEP * k + MORPH, 'cat' + k]);
const STORY_END = C0 + STEP * ITEMS, RIDE = [STORY_END + .15, STORY_END + 2.55];
STOPS.push([STORY_END + .05, 'cat6'], [STORY_END + .7, 'deck']);
document.querySelector('.story').style.setProperty('--pinned', (RIDE[1] + 1.01).toFixed(2));

// ---------- renderer ----------
const canvas = document.querySelector('.story-scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setClearColor(0, 0);
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 1, 10, 6000);
const stageEl = document.querySelector('.story__stage');
let W = innerWidth, H = stageEl.clientHeight || innerHeight, DPR = Math.min(devicePixelRatio, 2);
const box = { wall: { x: 0, y: 0, w: 0, h: 0, clip: [0, 0, 1e6, 1e6] }, cards: { x: 0, y: 0, w: 0, h: 0, clip: [0, 0, 1e6, 1e6] } };
let phone = false;
const rectBox = r => ({ x: r.left + r.width / 2 - W / 2, y: H / 2 - (r.top + r.height / 2), w: r.width, h: r.height, clip: [r.left * DPR, (H - r.bottom) * DPR, r.right * DPR, (H - r.top) * DPR] });

function measure() {
  // H is the pinned stage (100svh), steady while a phone's address bar slides; phones draw at 1.5x for speed
  W = innerWidth; H = stageEl.clientHeight || innerHeight; DPR = Math.min(devicePixelRatio, W <= 640 ? 1.5 : 2);
  renderer.setPixelRatio(DPR); renderer.setSize(W, H, false);
  camera.aspect = W / H; camera.position.set(0, 0, (H / 2) / Math.tan(THREE.MathUtils.degToRad(15))); camera.updateProjectionMatrix();
  phone = W <= 640 && W / H <= 1;
  box.wall = rectBox(document.querySelector('.library__wall').getBoundingClientRect());
  if (!phone) { box.wall.y = 0; box.wall.clip = [-1e6, -1e6, box.wall.clip[2], 1e6]; }
  box.cards = rectBox(document.querySelector('.categories__cards').getBoundingClientRect());
  if (!phone) box.cards.clip = [-1e6, -1e6, 1e6, 1e6];
}

const geo = new THREE.PlaneGeometry(CW, CH);
const loader = new THREE.TextureLoader();
const maxAniso = renderer.capabilities.getMaxAnisotropy();
const textures = FILES.map(n => {
  const t = loader.load(`/assets/img/cards/${pad(n)}.jpg`);
  t.colorSpace = THREE.NoColorSpace; t.anisotropy = Math.min(8, maxAniso); return t;
});
const VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`;
const FRAG = `precision highp float; varying vec2 vUv;
uniform sampler2D mapA, mapB; uniform float mixAB, opacity, px; uniform vec4 clip;
const vec2 size = vec2(${CW.toFixed(1)}, ${CH.toFixed(2)}); const float radius = 10.5;
void main(){
  if (gl_FragCoord.x < clip.x || gl_FragCoord.y < clip.y || gl_FragCoord.x > clip.z || gl_FragCoord.y > clip.w) discard;
  vec2 p = (vUv - .5) * size; vec2 q = abs(p) - size * .5 + radius;
  float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - radius;
  float a = clamp(.5 - d / px, 0., 1.);
  vec3 c = mix(texture2D(mapA, vUv).rgb, texture2D(mapB, vUv).rgb, mixAB);
  float rim = clamp(1. - abs(d + 1.2 * px) / (1.2 * px), 0., 1.); c = mix(c, vec3(.98, .97, .95), rim * .22); // hairline edge so black-on-black cards read as glass
  gl_FragColor = vec4(c, a * opacity);
  if (gl_FragColor.a < .003) discard;
}`;

const cards = [];
const rand = seeded(1312);
for (let i = 0; i < N; i++) {
  const mat = new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG, transparent: true, side: THREE.DoubleSide,
    uniforms: { mapA: { value: textures[0] }, mapB: { value: textures[0] }, mixAB: { value: 0 }, opacity: { value: 1 }, clip: { value: new THREE.Vector4(-1e6, -1e6, 1e6, 1e6) }, px: { value: 1 } },
  });
  const m = new THREE.Mesh(geo, mat); m.rotation.order = 'XYZ'; scene.add(m);
  cards.push({ m, r: [rand(), rand(), rand(), rand(), rand(), rand(), rand()], delay: rand() * .3 });
}

// ---------- formations ----------
// each returns {x,y,z,rx,ry,rz,s,o,tex}; world units = CSS px at z = 0, origin at screen centre, y up.
const S = () => ({ x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1, o: 1, tex: 0, clip: 0 });
const wallEuler = new THREE.Euler(-0.95, 0, 0.5, 'XYZ');
const wallM = new THREE.Matrix4().makeRotationFromEuler(wallEuler);
const v3 = new THREE.Vector3();

const F = {
  scatter(i, c, t, P) {
    const o = S(), r = c.r, SL = phone ? HERO_M : HERO_D;
    if (i < SL.length) {
      const [u, v, w, z, ry, rz, tex] = SL[i], k = phone ? W / 390 : H / 696;
      let x = (u - .5) * W + Math.sin(t * .3 + i * 1.7) * 5, y = (.5 - v) * H + P * H * (.2 + i * .02) + Math.cos(t * .26 + i) * 6, zz = z;
      // turn the set as one piece (max ~14deg sideways, ~9deg up/down), then slide each card a little against it
      const gy = tilt.x * .24, gx = tilt.y * .16, depth = .7 + (i % 4) * .15;
      [x, zz] = [x * Math.cos(gy) + zz * Math.sin(gy), -x * Math.sin(gy) + zz * Math.cos(gy)];
      [y, zz] = [y * Math.cos(gx) - zz * Math.sin(gx), y * Math.sin(gx) + zz * Math.cos(gx)];
      o.x = x - tilt.x * 18 * depth; o.y = y + tilt.y * 14 * depth; o.z = zz;
      o.rx = gx + Math.sin(t * .35 + i) * .04; o.ry = ry + gy + Math.sin(t * .28 + i * 2) * .05; o.rz = rz;
      o.s = w * k / CW; o.tex = texIndex(tex); return o;
    }
    const side = r[0] < .5 ? -1 : 1; // the rest wait past the edge, unseen, and fade in on the way to the ring
    o.x = side * (W * .95 + r[5] * W * .4);
    o.y = (r[1] - .5) * H * 1.2 + P * H * .35 * (r[6] + .5) + Math.sin(t * .25 + i) * 10;
    o.z = -300; o.o = 0;
    o.rx = (r[3] - .5) * 1.4 + Math.sin(t * .4 + i) * .15; o.ry = (r[4] - .5) * 1.6 + Math.cos(t * .3 + i) * .2; o.rz = (r[5] - .5) * .9;
    o.s = .95 + r[4] * .6; o.tex = i % FILES.length; return o;
  },
  cyl(i, c, t, P, wide = 0) {
    if (i % 2 && !wide) return hide(F.scatter(i, c, t, P));
    const o = S(), R = lerp(W * .1, W * .26, wide), th = i / N * Math.PI * 2 + t * .22 + P * 1.1;
    const tier = wide ? (i % 2 ? .5 : -.5) * CH * 1.05 * wide : 0;
    o.x = R * Math.sin(th); o.z = R * Math.cos(th) - 160; o.y = tier;
    o.ry = th + lerp(Math.PI / 2 - .3, .25, wide); o.s = lerp(H * .4 / CH, H * .3 / CH, wide); o.tex = i % FILES.length; return o;
  },
  wide(i, c, t, P) { return F.cyl(i, c, t, P, 1); },
  wall(i, c, t, P) {
    if (phone) { // phone: the cards pour into the reel's frame and fade, the video takes over
      const o = S(), r = c.r;
      o.x = box.wall.x + (r[0] - .5) * box.wall.w * .5; o.y = box.wall.y + (r[1] - .5) * box.wall.h * .4; o.z = -260;
      o.s = .45; o.o = 0; o.tex = (i * 7) % FILES.length; return o;
    }
    const o = S(), cols = 12, col = i % cols, row = Math.floor(i / cols), s = phone ? W / 300 : 1.5 * H / 696, px = CW * s + 14, py = CH * s + 14;
    const drift = (P - WALL_IN) * WALL_DRIFT / (WALL_OUT - WALL_IN);
    v3.set((col - (cols - 1) / 2) * px + drift + (row % 2) * px * .5, (row - 3) * py, 0).applyMatrix4(wallM);
    o.x = v3.x + box.wall.x + (phone ? 0 : W * .02); o.y = v3.y + box.wall.y + (phone ? 0 : H * .08); o.z = v3.z - 140;
    o.rx = wallEuler.x; o.ry = wallEuler.y; o.rz = wallEuler.z; o.s = s; o.tex = (i * 7) % FILES.length; o.clip = 1; return o;
  },
  ribbon(i, c, t, P) {
    if (i % 4) return hide(F.scatter(i, c, t, P));
    const o = S(), q = i / (N - 1), sp = (P - WALL_OUT) * .05 + t * .01;
    const u = q + sp;
    o.x = -W * .55 + q * W * 1.35; o.y = H * .22 * Math.sin(u * Math.PI * 2.2) - (q - .5) * H * .35;
    o.z = -700 + q * 650; o.ry = -.55 + Math.sin(u * 6) * .25; o.rx = Math.cos(u * 5) * .3; o.rz = -.2;
    o.s = .9 + q * .7; o.tex = (i * 7) % FILES.length; return o;
  },
};
// shortcut: a fanned deck that rides across with the headline
F.deck = (i, c, t, P) => {
  const M = 26; if (i >= M) return hide(F.scatter(i, c, t, P));
  const o = S(), rp = clamp((P - RIDE[0]) / (RIDE[1] - RIDE[0])), cx = lerp(W * .75, -W * .75, rp);
  o.x = cx + (i - M / 2) * 14; o.y = Math.sin(i * .5 + t * .6) * 18 - H * .04; o.z = -60 + i * 6;
  o.ry = -1.05 + i * .02; o.rz = (i - M / 2) * .012; o.s = H * .34 / CH; o.tex = (i * 5) % FILES.length; return o;
};
// categories (Premotio order: carousel, ring wheel, grid, roll, field, reveal, trail) on the cards panel
function hide(o) { o.o = 0; o.s *= .6; return o; }
function catTex(k, j) { const l = CATS[k]; return texIndex(l[j % l.length]); }
// grid photos: the columns wrap around, so a plain i % length put the same photo beside itself; hand them out so
// no card touches its own twin (above/below, beside, or across the half-row offset of the odd columns)
const gridMemo = {};
function gridTex(k, rows, cols) {
  const key = k + ':' + rows + ':' + cols; if (gridMemo[key]) return gridMemo[key];
  const l = CATS[k], A = []; let p = 0;
  for (let i = 0; i < rows * cols; i++) {
    const r = Math.floor(i / cols), c = i % cols, nb = [], d = c % 2 ? 1 : -1;
    const add = (rr, cc) => { if (cc < 0 || cc >= cols) return; const j = (((rr % rows) + rows) % rows) * cols + cc; if (j < i) nb.push(A[j]); };
    add(r - 1, c); add(r + 1, c); add(r, c - 1); add(r, c + 1); add(r + d, c - 1); add(r + d, c + 1);
    for (let n = 0; n < l.length && nb.includes(l[p % l.length]); n++) p++;
    A.push(l[p % l.length]); p++;
  }
  return (gridMemo[key] = A.map(texIndex));
}
const CATF = [
  (i, c, t, P, k) => { const PH = box.cards.h; // carousel: outside of a turning drum (front card nearest, sides curve away; Travis 12-12)
    const o = S(), M = 14; if (i >= M) return hide(F.scatter(i, c, t, P)); // 14 = 2 x the 7 chain photos, so no photo shows twice at once
    const s = PH * .42 / CH, R = PH * .72, ph = (i / M) * Math.PI * 2 - t * .12 - P * .6;
    const a = Math.atan2(Math.sin(ph), Math.cos(ph));
    o.x = box.cards.x + R * Math.sin(a); o.z = R * Math.cos(a) - R; o.y = -PH * .04;
    o.ry = a; o.s = s; o.o = clamp((Math.cos(a) - .2) * 4); o.tex = catTex(k, i); o.clip = 2; return o;
  },
  (i, c, t, P, k) => { const PH = box.cards.h; // ring wheel
    const o = S(), inner = 8, outer = 16; if (i >= inner + outer) return hide(F.scatter(i, c, t, P));
    const isIn = i < inner, n = isIn ? inner : outer, j = isIn ? i : i - inner, base = Math.min(box.cards.w, PH) * .5;
    const r = isIn ? base * .36 : base * .7, a = j / n * Math.PI * 2 + (isIn ? -1 : 1) * t * .18 + P * .4;
    o.x = box.cards.x + r * Math.cos(a); o.y = r * Math.sin(a); o.z = 0;
    o.rz = a - Math.PI / 2; o.s = (isIn ? .5 : .66) * base / 260; o.tex = catTex(k, i); o.clip = 2; return o;
  },
  (i, c, t, P, k) => { const PH = box.cards.h; // grid: three columns sliding upward
    const o = S(), cols = 3, s = Math.max(1.5, box.cards.w / 2.4 / CW), ph = CH * s + 16, rows = Math.ceil(PH / ph) + 2;
    if (i >= cols * rows) return hide(F.scatter(i, c, t, P));
    const col = i % cols, row = Math.floor(i / cols), span = rows * ph;
    const yy = ((row * ph + t * 28 * (col % 2 ? 1.25 : 1) + (col % 2) * ph * .5) % span + span) % span - span / 2;
    o.x = box.cards.x + (col - .55) * (CW * s + 16); o.y = yy; o.s = s; o.tex = gridTex(k, rows, cols)[i]; o.clip = 2; return o;
  },
  (i, c, t, P, k) => { const PH = box.cards.h; // roll: drum of tall cards turning on the x axis
    const o = S(), M = 6; if (i >= M) return hide(F.scatter(i, c, t, P));
    const s = (PH * .9) / CH, h = CH * s, R = h / (2 * Math.tan(Math.PI / M));
    const step = Math.floor(t / 2.6), f = inOut((t / 2.6 - step) * 2.2), a = (i - step - f) * Math.PI * 2 / M;
    o.x = box.cards.x; o.y = R * Math.sin(a) - PH * .02; o.z = R * Math.cos(a) - R; o.rx = -a; o.s = s;
    o.o = Math.cos(a) > .2 ? 1 : 0; o.tex = catTex(k, i); o.clip = 2; return o;
  },
  (i, c, t, P, k) => { const PH = box.cards.h; // field: loose cloud, 16 cards so each ring shows twice at most (Travis 12-12)
    const o = S(), r = c.r, M = 16; if (i >= M) return hide(F.scatter(i, c, t, P));
    const gx = i % 4, gy = Math.floor(i / 4) % 4; // jittered 4x4 grid so cards spread out instead of clumping
    o.x = box.cards.x + ((gx + .15 + r[0] * .7) / 4 - .5) * box.cards.w * 1.05; o.y = ((gy + .15 + r[1] * .7) / 4 - .5) * PH * .9 + Math.sin(t * .5 + i) * 8;
    o.z = -520 + r[2] * 560; o.s = (.85 + r[6] * .45) * Math.min(1.4, PH / 560); o.ry = (r[4] - .5) * .5; o.rx = (r[3] - .5) * .4; o.tex = catTex(k, i < 8 ? i : (i + 6) % 8); o.clip = 2; return o;
  },
  (i, c, t, P, k) => { const PH = box.cards.h; // reveal: one big card, the rest tucked behind it
    const o = S(), s = (PH * .93) / CH; if (i >= 3) return hide(F.scatter(i, c, t, P));
    o.x = box.cards.x + i * 6; o.y = -i * 6 - PH * .02; o.z = -i * 30; o.s = s; o.o = i === 0 ? 1 : .0;
    const ph = t / 3, j = Math.floor(ph); o.tex = catTex(k, j); o.nx = catTex(k, j + 1); o.nm = inOut((ph - j - .75) / .25); o.clip = 2; return o; // crossfade, no hard swap
  },
  (i, c, t, P, k) => { const PH = box.cards.h; // trail: cards chasing along an S path
    const o = S(), M = 16; if (i >= M) return hide(F.scatter(i, c, t, P));
    const q = ((i / M + t * .045) % 1), w = box.cards.w;
    o.x = box.cards.x + Math.sin(q * Math.PI * 2) * w * .32; o.y = PH * .62 - q * PH * 1.24; o.z = -200 + Math.cos(q * Math.PI * 2) * 220;
    o.ry = Math.cos(q * Math.PI * 2) * .5; o.rz = Math.sin(q * Math.PI * 2) * .25; o.s = .95; o.tex = catTex(k, i); o.clip = 2; return o;
  },
];
for (let k = 0; k < ITEMS; k++) F['cat' + k] = (i, c, t, P) => { const o = (SMALL ? CATF[2] : CATF[k])(i, c, t, P, k); if (o.clip === 2) o.y += box.cards.y; return o; };

// ---------- DOM: split text into chars (premotio reveal-word / reveal-char) ----------
function split(el) {
  const walk = node => {
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(w => {
          if (!w) return; if (/^\s+$/.test(w)) { frag.append(' '); return; }
          const word = document.createElement('span'); word.className = 'reveal-word';
          [...w].forEach(ch => { const s = document.createElement('span'); s.className = 'reveal-char'; s.textContent = ch; word.append(s); });
          frag.append(word);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && !n.hasAttribute('data-keep')) walk(n);
      else if (n.nodeType === 1) { n.classList.add('reveal-char'); }
    });
  };
  walk(el); return [...el.querySelectorAll('.reveal-char')];
}
const heroChars = [...document.querySelectorAll('.hero [data-split]')].flatMap(split);
const libChars = split(document.querySelector('.library__title'));
const heroTexts = [...document.querySelectorAll('.hero [data-text]')];
const heroSec = document.querySelector('.hero');
const libTexts = [...document.querySelectorAll('.library [data-text]')];
// entrance: chars rise in on load (premotio is-landing)
heroChars.forEach((c, j) => c.animate([{ transform: 'translateY(105%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 900, delay: 250 + j * 28, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
heroTexts.forEach((p, j) => p.animate([{ transform: 'translateY(.6em)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 900, delay: 700 + j * 120, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));

// roll links
document.querySelectorAll('[data-roll]').forEach(a => {
  const txt = a.textContent.trim(); a.setAttribute('aria-label', txt); a.textContent = '';
  const words = document.createElement('span'); words.className = 'app-link__words'; words.setAttribute('aria-hidden', 'true');
  for (const k of [1, 2]) { const row = document.createElement('span'); row.className = `app-link__row app-link__row--${k}`; [...txt].forEach((ch, i) => { const s = document.createElement('span'); s.className = 'app-link__c'; s.style.setProperty('--i', i); s.textContent = ch; row.append(s); }); words.append(row); }
  a.append(words);
});

// chars scrubbed by a 0..1 value; dir 1 = left to right, -1 = right to left
function scrubChars(chars, v, dir = 1, soft = 4) {
  const n = chars.length;
  chars.forEach((c, j) => { const idx = dir > 0 ? j : n - 1 - j; c.style.opacity = clamp((v * (n + soft) - idx) / soft).toFixed(3); });
}
function fadeBlock(el, v) { el.style.opacity = v.toFixed(3); el.style.transform = `translateY(${((1 - v) * .5).toFixed(3)}em)`; }

// categories list
const items = [...document.querySelectorAll('.categories__item')];
const arrow = document.querySelector('.categories__arrow');
const rows = document.querySelector('.categories__rows');
const names = items.map(li => li.querySelector('.categories__name'));
let active = -1;
function setActive(k) {
  if (k === active) return; active = k;
  const aw = arrow.getBoundingClientRect().width;
  items.forEach((li, j) => { const d = Math.abs(j - k); li.style.opacity = d === 0 ? 1 : d === 1 ? .6 : .5; li.toggleAttribute('aria-current', j === k); names[j].style.transform = j === k ? `translateX(${aw}px)` : 'none'; });
  arrow.style.transform = `translateY(${items[k].offsetTop}px)`;
  rows.style.transform = phone ? `translateY(${-items[Math.max(0, k - 1)].offsetTop}px)` : 'none';
}
items.forEach((li, k) => li.querySelector('button').addEventListener('click', () => lenis.scrollTo((C0 + STEP * k + MORPH + .05) * H)));

// ruler (premotio app-ruler: tick marks along the list, the active band darker)
const ruler = document.querySelector('.app-ruler__canvas');
function drawRuler(prog) {
  const r = ruler.getBoundingClientRect(), d = DPR, ctx = ruler.getContext('2d');
  if (ruler.width !== Math.round(r.width * d) || ruler.height !== Math.round(r.height * d)) { ruler.width = Math.round(r.width * d); ruler.height = Math.round(r.height * d); }
  ctx.clearRect(0, 0, ruler.width, ruler.height);
  const gap = 6 * d, n = Math.floor(ruler.height / gap), on = prog * n;
  for (let j = 0; j <= n; j++) { const near = Math.abs(j - on); ctx.fillStyle = near < 1.5 ? '#141414' : 'rgba(20,20,20,.18)'; const w = j % 5 === 0 ? ruler.width * .7 : ruler.width * .4; ctx.fillRect(0, j * gap, w, Math.max(1, d)); }
}

// sections on/off
const libVideo = SMALL ? document.querySelector('.library__video') : null;
const secs = { hero: document.querySelector('.hero'), library: document.querySelector('.library'), categories: document.querySelector('.categories'), shortcut: document.querySelector('.shortcut') };
const ride = document.querySelector('.shortcut__ride');
const rideChars = split(document.querySelector('.shortcut__title'));
function vis(el, v) { el.style.visibility = v > 0.001 ? 'visible' : 'hidden'; el.classList.toggle('is-on', v > .5); }

// ---------- scroll ----------
const lenis = new Lenis({ lerp: .1, smoothWheel: true });
const clock = new THREE.Clock();
let scrollY = 0;
lenis.on('scroll', e => { scrollY = e.scroll; });

function stateAt(P) {
  let i = 0; while (i < STOPS.length - 1 && STOPS[i + 1][0] <= P) i++;
  const A = STOPS[i], B = STOPS[Math.min(i + 1, STOPS.length - 1)];
  if (A[1] === B[1] || P >= B[0]) return { a: P >= B[0] ? B[1] : A[1], b: P >= B[0] ? B[1] : A[1], u: 0 };
  return { a: A[1], b: B[1], u: clamp((P - A[0]) / (B[0] - A[0])) };
}

function frame(now) {
  lenis.raf(now);
  const t = clock.getElapsedTime(), P = scrollY / H;
  if (P > RIDE[1] + 1.1) { requestAnimationFrame(frame); return; } // story stage scrolled off: nothing to draw
  tilt.x += (tilt.tx - tilt.x) * .08; tilt.y += (tilt.ty - tilt.y) * .08;
  const st = stateAt(P);

  // cards
  for (let i = 0; i < N; i++) {
    const c = cards[i], A = F[st.a](i, c, t, P), B = st.u > 0 ? F[st.b](i, c, t, P) : A;
    const u = st.u > 0 ? inOut((st.u - c.delay) / .7) : 0;
    const m = c.m;
    m.position.set(lerp(A.x, B.x, u), lerp(A.y, B.y, u), lerp(A.z, B.z, u));
    m.rotation.set(lerpAng(A.rx, B.rx, u), lerpAng(A.ry, B.ry, u), lerpAng(A.rz, B.rz, u));
    const s = lerp(A.s, B.s, u); m.scale.set(s, s, 1);
    const U = m.material.uniforms;
    U.mapA.value = textures[A.tex];
    if (!st.u && A.nx !== undefined) { U.mapB.value = textures[A.nx]; U.mixAB.value = A.nm; }
    else { U.mapB.value = textures[B.tex]; U.mixAB.value = A.tex === B.tex ? 0 : clamp((u - .3) / .4); }
    U.opacity.value = lerp(A.o, B.o, u) * sceneFade;
    const ck = u < .5 ? A.clip : B.clip, cb = ck === 1 ? box.wall.clip : ck === 2 ? box.cards.clip : null;
    if (cb) U.clip.value.set(cb[0], cb[1], cb[2], cb[3]); else U.clip.value.set(-1e6, -1e6, 1e6, 1e6);
    U.px.value = 1 / Math.max(.3, s);
    m.visible = U.opacity.value > .002;
  }
  renderer.render(scene, camera);

  // hero: title chars leave right to left 0.36 -> 0.9, texts leave first
  const heroOut = clamp((P - .3) / .75);
  scrubChars(heroChars, 1 - heroOut, -1);
  heroTexts.forEach((p, j) => fadeBlock(p, 1 - clamp((P - .2 - j * .05) / .3)));
  heroSec.style.setProperty('--fade', (1 - clamp((P - .2) / .4)).toFixed(3)); // phone: the paper fade under the intro lines leaves with them
  vis(secs.hero, 1 - heroOut);

  // library: title in just before the wall lands (left to right), copy + button after; out just before the wall leaves
  const libIn = clamp((P - WALL_IN + .3) / .45), libOut = clamp((P - WALL_OUT + .42) / .3);
  scrubChars(libChars, libIn * (1 - libOut), 1);
  libTexts.forEach((p, j) => fadeBlock(p, clamp((P - WALL_IN - j * .15) / .35) * (1 - clamp((P - WALL_OUT + .48 + j * .12) / .25))));
  vis(secs.library, libIn * (1 - libOut));
  if (libVideo) { // phone reel: in as the cards land in its frame, out as they leave for the categories
    const v = clamp((P - WALL_IN + .45) / .4) * (1 - clamp((P - WALL_OUT + .05) / .4));
    libVideo.style.opacity = v.toFixed(3); libVideo.style.transform = 'scale(' + (1.06 - .06 * v).toFixed(4) + ')';
    if (!libVideo.src && P > WALL_IN - 1.6) { libVideo.preload = 'auto'; libVideo.src = libVideo.dataset.src; } // load it while the cylinder turns
    if (v > 0 && libVideo.paused) libVideo.play().catch(() => {});
    else if (v === 0 && !libVideo.paused) libVideo.pause();
  }

  // categories: list in 7.9 -> 8.3, arrow follows the item
  const catIn = clamp((P - CAT0 - .1) / .3), catOut = clamp((P - STORY_END - .2) / .6);
  secs.categories.style.opacity = (1 - catOut).toFixed(3);
  names.forEach((n, j) => { const v = ease3((catIn * 1.4) - j * .06); n.parentElement.style.clipPath = 'none'; n.style.opacity = v; if (active !== j) n.style.transform = `translateX(${((1 - v) * 103).toFixed(1)}px)`; });
  arrow.style.opacity = clamp((P - CAT0 - .3) / .3);
  vis(secs.categories, catIn * (1 - catOut));
  const k = clamp(Math.floor((P - C0) / STEP), 0, ITEMS - 1);
  setActive(k);
  if (catIn > 0) drawRuler(clamp((P - C0 + STEP) / (STEP * ITEMS)));

  // shortcut: headline rides right to left across the pinned stage, chars rise in as it enters
  const rp = clamp((P - RIDE[0]) / (RIDE[1] - RIDE[0]));
  vis(secs.shortcut, P > RIDE[0] - .05 && P < RIDE[1] + .3 ? 1 : 0);
  if (P > RIDE[0] - .1) { const tw = ride.scrollWidth; ride.style.transform = 'translateX(' + lerp(W, -tw - W * .05, rp).toFixed(1) + 'px)'; scrubChars(rideChars, clamp(rp * 3), 1, 6); }

  sceneFade = 1;
  canvas.style.visibility = sceneFade > 0 ? 'visible' : 'hidden';
  requestAnimationFrame(frame);
}
let sceneFade = 1;
measure();
let seen = W + 'x' + H; // only a real size change re-measures (not the address bar)
addEventListener('resize', () => { const now = innerWidth + 'x' + stageEl.clientHeight; if (now === seen) return; seen = now; measure(); active = -1; });
document.fonts.ready.then(() => { measure(); active = -1; });
requestAnimationFrame(frame);
window.__dt = { lenis, stops: STOPS, C0, STEP };

// start: the drifting thumbnails were cut (12-12, read as low quality); the closing line stands on black.


// closing (belooussoff): the order form writes the DM like the piece pages do, and the photo + cut-out ease from
// 112% to 100% as the section arrives (theirs scales the photo only; scaling both keeps the cut-out on its photo)
{
  const form = document.querySelector('.acq-form'), note = document.getElementById('acq-note');
  form && form.addEventListener('submit', async e => {
    e.preventDefault();
    let ok = true;
    form.querySelectorAll('[required]').forEach(f => { const bad = !f.value.trim(); f.closest('.field').classList.toggle('bad', bad); if (bad) ok = false; });
    if (!ok) { note.textContent = 'Fill in your name, who you are and your idea.'; return; }
    const v = n => (form.elements[n].value || '').trim();
    const msg = [`Hi Diamond Talk, I'm ${v('name')}${v('city') ? ' from ' + v('city') : ''}.`, `Piece: ${v('piece')}`, `I'm ${v('who').toLowerCase()}.`,
      v('budget') ? `Budget: ${v('budget')}` : '', `Idea: ${v('idea')}`, v('ig') ? `My IG: ${v('ig')}` : ''].filter(Boolean).join('\n');
    let copied = false;
    try { await navigator.clipboard.writeText(msg); copied = true; } catch (err) {}
    window.open('https://ig.me/m/diamondtalkonly', '_blank', 'noopener');
    note.innerHTML = copied ? 'Your message is copied. Paste it in the Instagram DM that just opened.'
      : `Copy this into the DM: <br>${msg.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\n/g, '<br>')}`;
  });
  const next = document.querySelector('.next'), layers = next ? [...next.querySelectorAll('.next__bg, .next__fg')] : [];
  const settle = () => { const p = clamp((innerHeight - next.getBoundingClientRect().top) / innerHeight); const k = (1.12 - .12 * p).toFixed(4); layers.forEach(l => { l.style.transform = `scale(${k})`; }); };
  if (next && !matchMedia('(prefers-reduced-motion: reduce)').matches) { lenis.on('scroll', settle); addEventListener('resize', settle); settle(); }
}

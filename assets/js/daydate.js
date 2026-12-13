// Day-Date 3D section: a pinned stage where Diamond Talk's Day-Date (built in code, see daydate-model.js) turns as you scroll,
// with the notes, big type and exploded view laid out the way thewatch.60fps.fr does it (values measured at 1512x696).
import * as THREE from 'three';
import { buildWatch, studioEnvironment } from './daydate-model.js';

const root = document.querySelector('.dd3');
if (root) init(root);

async function init(root) {
  const stage = root.querySelector('.dd3__stage'), canvas = root.querySelector('.dd3__canvas');
  const L = n => root.querySelector(`[data-l="${n}"]`);
  const dark = root.querySelector('.dd3__dark');
  const el = { title: L('title'), model: L('model'), arc: L('arc'), lines: L('lines'), notesR: L('notes-r'), notesL: L('notes-l'), vert: L('vert'), tag: L('tag'), parts: L('parts'), end: L('end') };
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => (t = clamp(t), t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  const ramp = (s, a, b) => clamp((s - a) / (b - a));
  const band = (s, a, b, c, d) => Math.min(ramp(s, a, b), 1 - ramp(s, c, d)); // fade in a->b, out c->d

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch (e) { root.classList.add('no-gl'); return; }
  await Promise.all(['700 40px Inter', '600 40px Inter', ...(() => { const c = getComputedStyle(document.documentElement), d = c.getPropertyValue('--display').trim(), g = c.getPropertyValue('--grotesk').trim(), w = c.getPropertyValue('--d-weight').trim() || 400; return [w + ' 40px ' + d, '500 40px ' + g, '400 40px ' + g]; })()].map(f => document.fonts.load(f).catch(() => {})));
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
  const scene = new THREE.Scene(); scene.environment = studioEnvironment(renderer);
  const { watch, parts, M } = buildWatch(renderer);
  const pivot = new THREE.Group(); pivot.add(watch); scene.add(pivot);
  watch.rotation.order = 'YXZ';
  const cam = new THREE.PerspectiveCamera(20, 1, 10, 2000); const D = 260; cam.position.set(0, 0, D);
  const visH = 2 * D * Math.tan(THREE.MathUtils.degToRad(10));

  // watch keyframes: [s (screens scrolled), x (0-1 of width), y, size (lug-to-lug as a share of the screen height), rx, ry, rz, explode]
  const KD = [
    [0, .5, .5, .44, .10, -.18, 0, 0], [.35, .5, .5, .44, .10, -.18, 0, 0],
    [1.4, .53, .5, .5, .48, .95, -.5, 0],          // turning through the big lines
    [2.5, .37, .52, .5, .32, .8, .08, 0], [3.5, .37, .52, .5, .28, .62, .05, 0], // three-quarter, bracelet showing, notes on the right
    [4.1, .5, .5, .46, .1, .1, 0, 0], [4.6, .5, .5, .46, .1, .1, 0, 0],      // face on
    [5.9, .53, .5, .5, .06, 1.5708, 0, 0],        // turned to the crown side
    [6.4, .33, .53, .38, .12, 1.12, 0, 0], [7.0, .33, .53, .38, .12, 1.12, 0, 1], [7.35, .33, .53, .38, .12, 1.12, 0, 1], // taken apart
    [7.9, .5, .38, .29, .22, -.42, 0, 0], [8.2, .5, .38, .29, .22, -.42, 0, 0],
  ];
  const KM = [ // phone: always centred, a bit higher so notes fit underneath
    [0, .5, .52, .3, .10, -.18, 0, 0], [.35, .5, .52, .3, .10, -.18, 0, 0], [1.4, .5, .5, .34, .48, .95, -.5, 0],
    [2.5, .52, .4, .28, .32, .8, .08, 0], [3.5, .52, .4, .28, .28, .62, .05, 0], [4.1, .5, .44, .32, .1, .1, 0, 0], [4.6, .5, .4, .32, .1, .1, 0, 0],
    [5.9, .58, .4, .27, .06, 1.5708, 0, 0], [6.4, .4, .45, .17, .12, 1.12, 0, 0], [7.0, .4, .45, .17, .12, 1.12, 0, 1], [7.35, .4, .45, .17, .12, 1.12, 0, 1],
    [7.9, .5, .38, .24, .22, -.42, 0, 0], [8.2, .5, .38, .24, .22, -.42, 0, 0],
  ];
  const sample = (K, s) => {
    let i = 0; while (i < K.length - 2 && s > K[i + 1][0]) i++;
    const a = K[i], b = K[i + 1], u = ease((s - a[0]) / (b[0] - a[0]));
    return a.map((v, j) => j ? v + (b[j] - v) * u : s);
  };
  // parts fly apart along the watch's own axis (screen-horizontal once it is side-on)
  const EXP = { crystal: 62, bezel: 44, hands: 28, dial: 13, case: 0, bracelet: 0 };
  const LABELS = [['crystal', 'Sapphire crystal'], ['bezel', 'Fluted bezel'], ['hands', 'Hands'], ['dial', 'Black stick dial'], ['case', 'Case + President']];
  el.parts.innerHTML = LABELS.map(([k, t]) => `<span data-k="${k}">${t}</span>`).join('');
  const labelEls = [...el.parts.children];

  let W = 0, H = 0, phone = false;
  const fit = () => {
    W = stage.clientWidth; H = stage.clientHeight; phone = W < 768;
    renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.5 : 1.75)); renderer.setSize(W, H, false);
    cam.aspect = W / H; cam.updateProjectionMatrix();
    // re-fit the big type to the width (display caps, re-fit so the two words always span the screen)
    const t = el.title, spans = t.querySelectorAll('b');
    t.style.setProperty('--tsize', '100px'); const gap = phone ? .34 * W : .27 * W;
    const wText = [...spans].reduce((a, s) => a + s.getBoundingClientRect().width, 0);
    t.style.setProperty('--tsize', Math.min(phone ? 30 * W / 100 : 15 * W / 100, 100 * (W * .94 - gap) / wText) + 'px'); t.style.setProperty('--gapw', gap + 'px');
    const ln = el.lines; ln.style.setProperty('--lsize', '100px');
    const widest = Math.max(...[...ln.children].map(p => p.scrollWidth));
    ln.style.setProperty('--lsize', Math.min(.105 * W, 100 * W * .985 / widest) + 'px');
  };
  fit(); addEventListener('resize', fit); document.fonts.ready.then(fit);

  let s = 0, live = false, wasApart = false, t0 = performance.now();
  const ghost = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.02, transparent: true, opacity: 0.22, clearcoat: 1, envMapIntensity: 1.4, depthWrite: false });
  new IntersectionObserver(e => { live = e[0].isIntersecting; }, { rootMargin: '20% 0px' }).observe(root);
  const v3 = new THREE.Vector3();
  const frame = now => {
    requestAnimationFrame(frame);
    if (!live) return;
    const r = root.getBoundingClientRect(), range = r.height - H;
    s = clamp(-r.top / range) * 8.2;
    if (dark) dark.style.opacity = 1 - ease(clamp(1 - r.top / (H * .85))); // lights come on as the stage slides in
    const k = sample(phone ? KM : KD, s), t = (now - t0) / 1000;
    const scale = k[3] * visH / 48;
    pivot.position.set((k[1] - .5) * visH * cam.aspect, (.5 - k[2]) * visH, 0); pivot.scale.setScalar(scale);
    watch.rotation.set(k[4] + Math.sin(t * .6) * .015, k[5] + Math.sin(t * .45) * .02, k[6]);
    for (const [n, d] of Object.entries(EXP)) parts[n].position.z = d * k[7] * (phone ? .8 : 1);
    // taken apart, the crystal has nothing behind it to refract: show it as a clear ghost instead of a white plate
    const apart = k[7] > .02; if (apart !== wasApart) { wasApart = apart; parts.crystal.traverse(o => { if (o.isMesh && o.userData.glass !== false) { o.userData.m0 ??= o.material; o.material = apart && o.material.transmission ? ghost : o.userData.m0; } }); }
    renderer.render(scene, cam);

    // ---- type ----
    const vh = H;
    el.title.style.transform = `translate3d(0,${-s * vh}px,0)`;
    el.model.style.transform = `translate3d(0,${-s * vh}px,0)`;
    el.arc.style.opacity = 0.55 * (1 - ramp(s, 0, .45));
    el.lines.style.transform = `translate3d(0,${vh * 1.02 - (s - .45) * vh}px,0)`;
    el.notesR.style.opacity = band(s, 2.15, 2.45, 3.55, 3.85); el.notesR.style.transform = `translate3d(0,${(2.95 - s) * vh * .55}px,0)`;
    el.notesL.style.opacity = band(s, 4.35, 4.65, 6.0, 6.25);
    const vH = el.vert.offsetHeight; el.vert.style.transform = `translate3d(0,${vh * 1.02 - ramp(s, 4.3, 6.35) * (vh * 1.02 + vH)}px,0)`;
    el.tag.style.opacity = band(s, 4.5, 4.8, 6.05, 6.3);
    const pa = band(s, 6.8, 7.0, 7.38, 7.55); el.parts.style.opacity = pa;
    if (pa > 0) labelEls.forEach(sp => { // each label sits under its part
      parts[sp.dataset.k].getWorldPosition(v3); v3.project(cam);
      sp.style.left = ((v3.x + 1) / 2 * W - 6) + 'px';
    });
    el.end.style.opacity = ramp(s, 7.55, 7.85); el.end.style.pointerEvents = s > 7.6 ? 'auto' : 'none';
    el.end.style.transform = `translate3d(0,${(1 - ease(ramp(s, 7.5, 7.9))) * 40}px,0)`;
  };
  requestAnimationFrame(frame);
}

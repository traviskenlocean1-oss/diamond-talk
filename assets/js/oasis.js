// Oasis — the sereinwealth.com reveal (pwf-reveal-scroll-video, solo mode), same timeline:
// 0–.15 content fades · .15–.75 window expands past the viewer (blur bell 4t(1-t)) · video scrubs the whole span.
// Plus their "tail": extra track for content taller than the screen (here before the span on phones, and after it for the end frame).
const root = document.querySelector('.oasis');
if (root) {
  const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const video = root.querySelector('.oasis__video');
  const win = root.querySelector('.oasis__window');
  const mask = root.querySelector('.oasis__mask');
  const path = root.querySelector('.oasis__mask path');
  const content = root.querySelector('.oasis__content');
  const end = root.querySelector('.oasis__end');
  const endIn = root.querySelector('.oasis__end-in');

  const MAX_BLUR = 24, RADIUS = 16, SPAN = 3; // data-blur="24" data-radius="16" data-span="300"
  let vw = 0, vh = 0, cover = 1, pre = 0, tail = 0, dur = 0, cur = 0, lastScale = null, lastBlur = null, lastP = -1;

  function measure() {
    vw = innerWidth; vh = innerHeight;
    mask.setAttribute('viewBox', `-200 -200 ${vw + 400} ${vh + 400}`);
    cover = Math.max(vw / (win.offsetWidth || 1), vh / (win.offsetHeight || 1)) * 2.6;
    const need = h => { const t = Math.max(0, Math.ceil(h - vh)); return t < 8 ? 0 : t; };
    pre = need(content.scrollHeight);
    tail = need(endIn.scrollHeight);
    root.style.setProperty('--pre', pre + 'px');
    root.style.setProperty('--tail', tail + 'px');
    lastScale = lastBlur = null; lastP = -1;
  }

  function drawHole(scale) {
    const w = win.offsetWidth * scale, h = win.offsetHeight * scale;
    const r = Math.min(RADIUS * scale, w / 2, h / 2), x = (vw - w) / 2, y = (vh - h) / 2, m = 200;
    const f = n => n.toFixed(2);
    path.setAttribute('d',
      `M${-m} ${-m}H${vw + m}V${vh + m}H${-m}Z` +
      `M${f(x + r)} ${f(y)}H${f(x + w - r)}A${f(r)} ${f(r)} 0 0 1 ${f(x + w)} ${f(y + r)}` +
      `V${f(y + h - r)}A${f(r)} ${f(r)} 0 0 1 ${f(x + w - r)} ${f(y + h)}` +
      `H${f(x + r)}A${f(r)} ${f(r)} 0 0 1 ${f(x)} ${f(y + h - r)}` +
      `V${f(y + r)}A${f(r)} ${f(r)} 0 0 1 ${f(x + r)} ${f(y)}Z`);
  }

  function apply(p) {
    root.style.setProperty('--content', (1 - clamp01(p / .15)).toFixed(3));
    root.classList.toggle('is-departing', p > .02);
    const t = clamp01((p - .15) / .6), eased = easeInOut(t);
    const scale = 1 + (cover - 1) * eased, full = eased >= .97;
    root.classList.toggle('is-full', full);
    if (!full && Math.abs(scale - (lastScale || 0)) > .0008) { drawHole(scale); lastScale = scale; }
    // blur bell: sharp at rest, peaks mid-pass, gone once past
    let blur = reduced ? 0 : MAX_BLUR * Math.min(1, vw / 1440) * 4 * t * (1 - t);
    if (blur < .1) blur = 0;
    if (Math.abs(blur - (lastBlur || 0)) > .3 || (blur === 0 && lastBlur !== 0)) { mask.style.filter = blur ? `blur(${blur.toFixed(1)}px)` : 'none'; lastBlur = blur; }
    if (full) { if (!root.classList.contains('is-end-revealed')) { root.classList.remove('is-end-unrevealing'); root.classList.add('is-end-revealed'); } }
    else if (root.classList.contains('is-end-revealed')) { root.classList.add('is-end-unrevealing'); root.classList.remove('is-end-revealed'); }
    // their footage is itself a zoom-out; ours is a rising drone shot, so the pull-back is added as a scale
    video.style.transform = `scale(${(1.22 - .22 * easeInOut(p)).toFixed(4)})`;
  }

  function scrub(p) {
    if (!dur) return;
    const target = p * dur * .999;
    if (reduced) cur = target;
    else { cur += (target - cur) * .18; if (Math.abs(target - cur) < .06) cur = target; }
    if (Math.abs(video.currentTime - cur) > .015) { try { video.currentTime = cur; } catch (e) { /* before metadata; next frame retries */ } }
  }

  function frame() {
    const d = -root.getBoundingClientRect().top;
    const a = Math.min(Math.max(d, 0), pre);
    const span = SPAN * vh;
    const p = clamp01((d - pre) / span);
    const b = Math.min(Math.max(d - pre - span, 0), tail);
    content.style.transform = a ? `translateY(${-a}px)` : '';
    end.style.transform = b ? `translateY(${-b}px)` : '';
    if (p !== lastP) { apply(p); lastP = p; }
    scrub(p);
    requestAnimationFrame(frame);
  }

  // media: fetch fully once the section is near, wake iOS decoding with a muted play/pause
  const onMeta = () => { dur = video.duration || 0; video.classList.add('is-ready'); };
  video.addEventListener('loadedmetadata', onMeta);
  if (video.readyState >= 1) onMeta();
  const wake = () => { const q = video.play(); if (q && q.then) q.then(() => video.pause()).catch(() => {}); };
  new IntersectionObserver((es, io) => {
    if (es.some(e => e.isIntersecting)) { video.preload = 'auto'; wake(); io.disconnect(); }
  }, { rootMargin: '150% 0px' }).observe(root);
  addEventListener('touchstart', wake, { once: true, passive: true });

  measure(); apply(0);
  addEventListener('resize', measure);
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(content);
  document.fonts && document.fonts.ready.then(measure);
  requestAnimationFrame(frame);
}

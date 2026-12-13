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

  // Serein blurs the mask edge (data-blur="24"); on an Iris Xe laptop that full-screen blur dropped frames
  // (worst 184 ms vs 17 ms without, measured 12-12), so the edge stays sharp. The clip is all keyframes (-g 1) so every seek is instant.
  const MAX_BLUR = 0, RADIUS = 16;
  let SPAN = 3; // screens for the window to open; phones 1.5 (the window starts near full width there)
  let vw = 0, vh = 0, cover = 1, pre = 0, tail = 0, dur = 0, cur = 0, lastScale = null, lastBlur = null, lastP = -1;

  function measure() {
    vw = innerWidth; vh = innerHeight; SPAN = vw <= 640 ? 1.5 : 3;
    root.style.setProperty('--span', SPAN * 100 + 'vh');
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

// ---------- end frame: Vein & Slab CollectionsMedia (app-*.js), no GSAP on this page so the
// stripe wipe runs on its own rAF: bars reveal one by one, delay .08*i^1.6, duration .5+.6*i/(n-1),
// expo-out; the incoming film settles from scale 1.08 on the side it enters from.
const cmRoot = document.querySelector('.oasis .cm');
if (cmRoot) {
  const expoOut = t => t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
  const wraps = [...cmRoot.querySelectorAll('.cm__wrap')];
  const cols = [...cmRoot.querySelectorAll('.cm__column')];
  const oasis = cmRoot.closest('.oasis');
  const desktop = matchMedia('(min-width: 1200px)');
  const reducedM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let active = -1, z = 10, loaded = false;

  const load = v => { if (!v.getAttribute('src') && v.dataset.src) v.src = v.dataset.src; };
  const clearMask = w => { w.style.maskImage = w.style.webkitMaskImage = ''; };

  function bars(forward) {
    const r = cmRoot.getBoundingClientRect(), W = r.width;
    return cols.map((c, i) => {
      const b = c.getBoundingClientRect();
      const s = i === 0 ? 0 : (b.left - r.left) / W * 100, e = i === cols.length - 1 ? 100 : (b.right - r.left) / W * 100;
      return forward ? { s, e } : { s: 100 - e, e: 100 - s };
    }).sort((a, b) => a.s - b.s);
  }

  function crossfadeTo(t) {
    if (t === active) return;
    const forward = t > active, dir = forward ? '90deg' : '270deg';
    const w = wraps[t], v = w.querySelector('video');
    if (w._raf) cancelAnimationFrame(w._raf);
    load(v); v.play().catch(() => {});
    w.classList.add('is-active'); w.style.opacity = 1; w.style.zIndex = ++z;
    v.style.transformOrigin = forward ? 'left center' : 'right center';
    const B = bars(forward), n = B.length;
    const start = performance.now(), me = t;
    const delay = i => (i === 0 ? 0 : .08 * Math.pow(i, 1.6)) * 1000, dur = i => (.5 + .6 * (n > 1 ? i / (n - 1) : 0)) * 1000;
    const total = Math.max(...B.map((_, i) => delay(i) + dur(i)), 1000);
    const step = now => {
      const el = now - start;
      const stops = B.map((b, i) => {
        const p = reducedM ? 1 : expoOut(Math.min(1, Math.max(0, (el - delay(i)) / dur(i))));
        const m = b.s + (b.e - b.s) * p;
        return `black ${b.s.toFixed(3)}% ${m.toFixed(3)}%, transparent ${m.toFixed(3)}% ${b.e.toFixed(3)}%`;
      }).join(', ');
      w.style.maskImage = w.style.webkitMaskImage = `linear-gradient(${dir}, ${stops})`;
      v.style.transform = `scale(${(1.08 - .08 * (reducedM ? 1 : expoOut(Math.min(1, el / 1000)))).toFixed(4)})`;
      if (el < total && !reducedM) { w._raf = requestAnimationFrame(step); return; }
      w._raf = 0;
      if (active !== me) return;
      wraps.forEach((o, i) => {
        if (i === me) { clearMask(o); o.style.zIndex = 1; o.querySelector('video').style.transform = ''; return; }
        if (o._raf) { cancelAnimationFrame(o._raf); o._raf = 0; }
        o.classList.remove('is-active'); o.style.opacity = 0; o.style.zIndex = 0; clearMask(o);
        const ov = o.querySelector('video'); ov.pause(); ov.style.transform = '';
      });
      z = 10;
    };
    w._raf = requestAnimationFrame(step);
    active = t;
  }

  cols.forEach((c, i) => c.addEventListener('mouseenter', () => { if (desktop.matches && oasis.classList.contains('is-end-revealed')) crossfadeTo(i); }));

  // phones/tablets: each column plays its own film while on screen, and opens from its centre
  // (their buildMobileExpand: inset(50% 50%) -> inset(0) between top 90% and top 40%)
  const colVids = cols.map(c => c.querySelector('.cm__colvid video'));
  const io = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target.querySelector('.cm__colvid video');
    if (desktop.matches) return;
    if (e.isIntersecting) { load(v); v.play().catch(() => {}); } else v.pause();
  }), { threshold: .15 });
  cols.forEach(c => io.observe(c));

  const tick = () => {
    if (!desktop.matches) {
      const vh = innerHeight;
      cols.forEach(c => {
        const top = c.getBoundingClientRect().top / vh;
        const t = reducedM ? 1 : Math.min(1, Math.max(0, (.9 - top) / .5));
        const ins = ((1 - t) * 50).toFixed(2);
        c.style.clipPath = `inset(${ins}% ${ins}% round ${t < 1 ? 10 : 8}px)`;
      });
    } else cols.forEach(c => { c.style.clipPath = ''; });
    // desktop: start fetching the four films once the ocean is full screen
    if (!loaded && desktop.matches && oasis.classList.contains('is-end-revealed')) { loaded = true; wraps.forEach(w => { const v = w.querySelector('video'); v.preload = 'auto'; load(v); }); }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

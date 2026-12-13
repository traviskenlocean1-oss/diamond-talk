/* /custom/ = madetodisrupt.com home. Hero tilt cards + particle orbit, sticky cards and the letter
   reveal are their code (widgets 0fdd9d4, 038233a, d5c4543) with our pictures; the word/video scale
   follows their Elementor motion-fx curves measured at 1512x696 (video 1 -> 1.9, word 1.6 -> 1). */
(() => {
  const onFrame = fn => { let q = false; return () => { if (!q) { q = true; requestAnimationFrame(() => { q = false; fn(); }); } }; }; // one update per frame, however many scroll events
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- hero: tilt cards ---------- */
  const section = document.getElementById('pocTiltSection'), layer = document.getElementById('pocTiltLayer');
  const orbitWrap = document.getElementById('pocOrbitWrap'), orbitCanvas = document.getElementById('pocOrbitCanvas');
  const IMAGES = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `/assets/img/custom/h${n}.jpg`);
  const POSITIONS_LG = [
    { top: '15%', left: '10%', z: 55, drift: 1.00, w: 200, h: 150, rx: 0, ry: 18, rz: 8, tx: 0, ty: 0 },
    { top: '18%', left: '30%', z: 42, drift: 0.95, w: 80, h: 120, rx: 0, ry: 12, rz: 1, tx: 0, ty: 0 },
    { top: '12%', left: '50%', z: 60, drift: 0.85, w: 140, h: 210, rx: -2, ry: 0, rz: 0, tx: -85, ty: 0 },
    { top: '15%', right: '10%', z: 68, drift: 0.90, w: 240, h: 150, rx: 0, ry: -18, rz: -8, tx: 0, ty: 0 },
    { top: '47%', right: '10%', z: 52, drift: 1.05, w: 180, h: 135, rx: 0, ry: -14, rz: -5, tx: 0, ty: 0 },
    { bottom: '-4%', right: '10%', z: 62, drift: 1.00, w: 250, h: 210, rx: 0, ry: -12, rz: 3, tx: 0, ty: 0 },
    { bottom: '-7%', right: '45%', z: 50, drift: 0.95, w: 120, h: 180, rx: 0, ry: 6, rz: 2, tx: 0, ty: 0 },
    { bottom: '-4%', left: '12%', z: 48, drift: 0.80, w: 150, h: 200, rx: 0, ry: 16, rz: -2, tx: -45, ty: 18 },
    { bottom: '35%', left: '10%', z: 38, drift: 1.05, w: 120, h: 100, rx: 0, ry: 10, rz: -10, tx: 0, ty: 0 },
  ];
  const POSITIONS_SL = [
    { top: '17%', left: '9%', z: 52, drift: 1.00, w: 190, h: 140, rx: 0, ry: 16, rz: 7, tx: 0, ty: 0 },
    { top: '18%', left: '33%', z: 40, drift: 0.95, w: 65, h: 100, rx: 0, ry: 10, rz: 1, tx: 0, ty: 0 },
    { top: '10%', left: '48%', z: 56, drift: 0.85, w: 120, h: 212, rx: -2, ry: 0, rz: 0, tx: -55, ty: 0 },
    { top: '13%', right: '7%', z: 60, drift: 0.90, w: 290, h: 160, rx: 0, ry: -16, rz: -7, tx: 0, ty: 0 },
    { top: '45%', right: '8%', z: 48, drift: 1.05, w: 205, h: 175, rx: 0, ry: -12, rz: -4, tx: 0, ty: 0 },
    { bottom: '-1%', right: '7%', z: 56, drift: 1.00, w: 205, h: 170, rx: 0, ry: -10, rz: 3, tx: 0, ty: 0 },
    { bottom: '-7%', right: '44%', z: 46, drift: 0.95, w: 105, h: 160, rx: 0, ry: 6, rz: 2, tx: 0, ty: 0 },
    { bottom: '10%', left: '4%', z: 44, drift: 0.80, w: 215, h: 215, rx: 0, ry: 14, rz: -2, tx: -20, ty: 12 },
    { bottom: '50%', left: '5%', z: 36, drift: 1.05, w: 108, h: 108, rx: 0, ry: 8, rz: -8, tx: 0, ty: 0 },
  ];
  const POSITIONS_MD = [
    { top: '16%', left: '7%', z: 50, drift: 1.00, w: 215, h: 125, rx: 0, ry: 14, rz: 6, tx: 0, ty: 0 },
    { hide: true }, { hide: true },
    { top: '16%', right: '7%', z: 56, drift: 0.90, w: 205, h: 145, rx: 0, ry: -14, rz: -6, tx: 0, ty: 0 },
    { top: '45%', right: '7%', z: 44, drift: 1.05, w: 165, h: 138, rx: 0, ry: -11, rz: -4, tx: 0, ty: 0 },
    { bottom: '1%', right: '7%', z: 52, drift: 1.00, w: 195, h: 164, rx: 0, ry: -9, rz: 3, tx: 0, ty: 0 },
    { bottom: '-7%', right: '44%', z: 42, drift: 0.95, w: 96, h: 146, rx: 0, ry: 6, rz: 2, tx: 0, ty: 0 },
    { bottom: '-3%', left: '7%', z: 42, drift: 0.80, w: 195, h: 195, rx: 0, ry: 12, rz: -2, tx: -14, ty: 8 },
    { bottom: '40%', left: '4%', z: 34, drift: 1.05, w: 98, h: 98, rx: 0, ry: 8, rz: -8, tx: 0, ty: 0 },
  ];
  const POSITIONS_SM = [
    { top: '12%', left: '4%', z: 44, drift: 1.00, w: 150, h: 82, rx: 0, ry: 12, rz: 6, tx: 0, ty: 0 },
    { hide: true }, { hide: true },
    { top: '12%', right: '4%', z: 46, drift: 0.95, w: 150, h: 82, rx: 0, ry: -12, rz: -6, tx: 0, ty: 0 },
    { hide: true },
    { bottom: '9%', right: '4%', z: 48, drift: 1.00, w: 150, h: 108, rx: 0, ry: -10, rz: 3, tx: 0, ty: 0 },
    { hide: true }, // phone: the two mid cards sat on the headline and subtitle
    { bottom: '9%', left: '4%', z: 46, drift: 0.95, w: 150, h: 108, rx: 0, ry: 10, rz: -2, tx: -8, ty: 6 },
    { hide: true },
  ];
  const MQ_SM = matchMedia('(max-width: 720px)'), MQ_MD = matchMedia('(max-width: 1024px)'), MQ_SL = matchMedia('(max-width: 1280px)');
  const layoutKey = () => MQ_SM.matches ? 'sm' : MQ_MD.matches ? 'md' : MQ_SL.matches ? 'sl' : 'lg';
  const positions = () => ({ sm: POSITIONS_SM, md: POSITIONS_MD, sl: POSITIONS_SL, lg: POSITIONS_LG })[layoutKey()];
  const SKIP = new Set(['z', 'drift', 'w', 'h', 'rx', 'ry', 'rz', 'tx', 'ty', 'hide']);
  let key = layoutKey(), edgeItems = [];
  function buildCards() {
    const A = positions(); key = layoutKey(); layer.innerHTML = '';
    A.forEach((pos, i) => {
      if (!pos || pos.hide) return;
      const wrap = document.createElement('div'); wrap.className = 'poc-edge-img';
      Object.keys(pos).forEach(k => { if (!SKIP.has(k)) wrap.style[k] = pos[k]; });
      wrap.style.width = pos.w + 'px'; wrap.style.height = pos.h + 'px';
      Object.assign(wrap.dataset, { z: pos.z, rx: pos.rx, ry: pos.ry, rz: pos.rz, tx: pos.tx, ty: pos.ty, drift: pos.drift });
      const img = document.createElement('img'); img.src = IMAGES[i]; img.alt = ''; img.decoding = 'async';
      wrap.appendChild(img); layer.appendChild(wrap);
    });
    edgeItems = [...layer.querySelectorAll('.poc-edge-img')];
  }
  buildCards();
  const maxTilt = 14, maxShift = 18, clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  let tRX = 0, tRY = 0, tTX = 0, tTY = 0, cRX = 0, cRY = 0, cTX = 0, cTY = 0;
  const mouse = { nx: 0, ny: 0 };
  let settled = false;
  function animateTilt() {
    requestAnimationFrame(animateTilt);
    const e = .1, moving = Math.abs(tRX - cRX) + Math.abs(tRY - cRY) + Math.abs(tTX - cTX) + Math.abs(tTY - cTY) > .01;
    // offscreen or at rest: nothing to write (this rewrote 10 transforms every frame for the whole visit)
    if (!heroOn || (!moving && settled)) return;
    settled = !moving;
    cRX += (tRX - cRX) * e; cRY += (tRY - cRY) * e; cTX += (tTX - cTX) * e; cTY += (tTY - cTY) * e;
    layer.style.transform = `rotateX(${cRX}deg) rotateY(${cRY}deg) translate3d(${cTX}px, ${cTY}px, 0)`;
    edgeItems.forEach(el => {
      const d = el.dataset, drift = +d.drift;
      el.style.transform = `translate3d(${-tTX * .35 * drift + +d.tx}px, ${-tTY * .35 * drift + +d.ty}px, ${d.z}px) rotateX(${d.rx}deg) rotateY(${d.ry}deg) rotateZ(${d.rz}deg)`;
    });
  }
  function onMove(e) {
    const r = section.getBoundingClientRect(), nx = ((e.clientX - r.left) / r.width) * 2 - 1, ny = ((e.clientY - r.top) / r.height) * 2 - 1;
    tRY = clamp(nx * maxTilt, -maxTilt, maxTilt); tRX = clamp(-ny * maxTilt, -maxTilt, maxTilt);
    tTX = clamp(nx * maxShift, -maxShift, maxShift); tTY = clamp(ny * maxShift, -maxShift, maxShift);
    mouse.nx = nx; mouse.ny = ny;
  }
  const onLeave = () => { tRX = tRY = tTX = tTY = 0; mouse.nx = mouse.ny = 0; };
  section.addEventListener('mousemove', onMove, { passive: true });
  section.addEventListener('mouseleave', onLeave, { passive: true });
  section.addEventListener('touchmove', e => e.touches[0] && onMove(e.touches[0]), { passive: true });
  section.addEventListener('touchend', onLeave, { passive: true });
  requestAnimationFrame(animateTilt);
  addEventListener('resize', () => { if (layoutKey() !== key) buildCards(); }, { passive: true });

  /* ---------- hero: particle orbit ---------- */
  const ctx = orbitCanvas.getContext('2d', { alpha: true });
  const DPR = Math.max(1, Math.min(2, devicePixelRatio || 1));
  const ORBIT = { count: 460, speed: .00085, ellipse: .58, hole: .1, alphaMin: .07, alphaMax: .3, sizeMin: .6, sizeMax: 1.75 };
  let cw = 0, ch = 0, cX = 0, cY = 0, maxR = 0, dots = [], rot = 0, heroOn = true;
  new IntersectionObserver(([en]) => { heroOn = en.isIntersecting; }).observe(section);
  function rebuildOrbit() {
    const r = orbitWrap.getBoundingClientRect(); if (!r.width || !r.height) return false;
    cw = Math.floor(r.width); ch = Math.floor(r.height);
    orbitCanvas.width = Math.floor(cw * DPR); orbitCanvas.height = Math.floor(ch * DPR); ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    cX = cw / 2; cY = ch / 2; maxR = Math.min(cw, ch) * .82;
    dots = Array.from({ length: ORBIT.count }, () => {
      const depth = Math.pow(Math.random(), 2.2), t = ORBIT.hole + (1 - ORBIT.hole) * Math.sqrt(Math.random());
      return { a: Math.random() * Math.PI * 2, r: t * maxR, z: depth, size: ORBIT.sizeMin + depth * (ORBIT.sizeMax - ORBIT.sizeMin), alpha: ORBIT.alphaMin + depth * (ORBIT.alphaMax - ORBIT.alphaMin), drift: Math.random() * .0004 - .0002 };
    });
    return true;
  }
  function drawOrbit() {
    requestAnimationFrame(drawOrbit);
    if (!heroOn) return;
    if (!cw && !rebuildOrbit()) return;
    ctx.clearRect(0, 0, cw, ch); rot += reduce ? 0 : ORBIT.speed;
    const px = mouse.nx * 9, py = mouse.ny * 7;
    for (const d of dots) {
      d.a += reduce ? 0 : d.drift;
      const ang = d.a + rot, wob = Math.sin(ang * 1.6) * (.18 + d.z * .75);
      const x = cX + Math.cos(ang) * (d.r + wob) + px * (.1 + d.z * .25), y = cY + Math.sin(ang) * (d.r * ORBIT.ellipse + wob) + py * (.1 + d.z * .25);
      const a = d.alpha * (1 - Math.max(0, (d.r / maxR - .93) / .07)); if (a < .01) continue;
      ctx.beginPath(); ctx.arc(x, y, d.size, 0, Math.PI * 2); ctx.fillStyle = `rgba(148,116,58,${a * .7})`; ctx.fill();
    }
  }
  addEventListener('resize', () => { cw = ch = 0; }, { passive: true });
  drawOrbit();

  /* ---------- word + video scale (measured motion-fx curves) ---------- */
  const word = document.getElementById('cuWord'), vbox = document.getElementById('cuVid');
  const docTop = el => { let y = 0; for (let e = el; e; e = e.offsetParent) y += e.offsetTop; return y; };
  let wTop = 0, vTop = 0;
  const measure = () => { wTop = docTop(word); vTop = docTop(vbox); };
  function scaleFx() {
    const vh = innerHeight, y = scrollY;
    // word: 1.6 while its top is below 39% of the viewport, down to 1 by 17%
    const wt = (wTop - y) / vh; word.style.setProperty('--scale', (1 + .6 * clamp((wt - .17) / .217, 0, 1)).toFixed(4));
    // video: grows 1.176 per viewport of scroll once its top passes 1.276 vh, capped at 1.9
    const vt = (vTop - y) / vh; vbox.style.setProperty('--scale', (1 + clamp((1.276 - vt) * 1.176, 0, .9)).toFixed(4));
  }
  if (!reduce) { measure(); scaleFx(); addEventListener('scroll', onFrame(scaleFx), { passive: true }); addEventListener('resize', () => { measure(); scaleFx(); }); addEventListener('load', () => { measure(); scaleFx(); }); }

  /* ---------- marquee: shift by the exact width of one group ---------- */
  const track = document.getElementById('mxqTrack');
  if (track) {
    const a = track.querySelector('.mxq-group-a'), b = a.cloneNode(true); b.classList.replace('mxq-group-a', 'mxq-group-b'); b.setAttribute('aria-hidden', 'true'); track.appendChild(b);
    const setShift = () => track.style.setProperty('--mxq-shift', a.getBoundingClientRect().width + 'px');
    setShift(); addEventListener('resize', setShift); document.fonts && document.fonts.ready.then(setShift);
  }

  /* ---------- story letter reveal (ltrreveal) ---------- */
  const lr = document.querySelector('.ltrreveal');
  if (lr) {
    const text = lr.dataset.text; lr.textContent = ''; const letters = [];
    text.split(/(\s+)/).forEach(tok => {
      if (/^\s+$/.test(tok)) return lr.appendChild(document.createTextNode(' '));
      const w = document.createElement('span'); w.className = 'w';
      [...tok].forEach(c => { const s = document.createElement('span'); s.className = 'ch'; s.textContent = c; letters.push(s); w.appendChild(s); });
      lr.appendChild(w);
    });
    lr.setAttribute('aria-label', text);
    letters.forEach(s => { s.style.color = '#cfcac2'; });
    let shown = 0; // only recolor the letters that crossed since the last frame
    const upd = () => {
      const r = lr.getBoundingClientRect(), vh = innerHeight, startY = vh * .7, endY = startY - vh * .45;
      const filled = Math.floor(clamp((startY - r.top) / (startY - endY), 0, 1) * letters.length);
      for (let i = Math.min(filled, shown); i < Math.max(filled, shown); i++) letters[i].style.color = i < filled ? '#141414' : '#cfcac2';
      shown = filled;
    };
    addEventListener('scroll', onFrame(upd), { passive: true }); addEventListener('resize', upd); upd();
  }

  /* ---------- sticky cards ---------- */
  const cards = [...document.querySelectorAll('.sticky-cards .sticky-card')];
  const TOP_OFFSET = 100, SCALE_TO = .58, OPACITY_TO = .1, STICKY_BOOST = 2.2, lerp = (a, b, t) => a + (b - a) * t, easeOut = t => 1 - Math.pow(1 - t, 3);
  const covered = new WeakSet();
  let ticking = false;
  function stick() {
    ticking = false;
    const vh = innerHeight, startPos = vh / 2 + 40, endPos = TOP_OFFSET - vh;
    // read every rect first, then write: interleaving forced a layout per card per frame
    const rs = cards.map(el => el.getBoundingClientRect());
    cards.forEach((el, idx) => {
      if (idx === cards.length - 1) { el.style.transform = 'none'; el.style.setProperty('--dim', 0); return; }
      const r = rs[idx], t = clamp((r.top + r.height / 2 - startPos) / (endPos - startPos), 0, 1);
      const te = clamp(Math.pow(easeOut(t), 1 / STICKY_BOOST), 0, 1), tf = clamp((te - .4) / .6, 0, 1);
      el.style.transform = `scale(${lerp(1, SCALE_TO, te) * (1 - idx * .01)})`; el.style.setProperty('--dim', (1 - lerp(1, OPACITY_TO, tf)).toFixed(3)); // dim with an overlay: fading opacity let the card behind ghost through
      // a card mostly covered by the next one stops decoding its video
      const v = el.querySelector('video'), hide = te > .35;
      if (v && hide !== covered.has(v)) { if (hide) { covered.add(v); v.pause(); } else { covered.delete(v); if (v.src) v.play().catch(() => {}); } }
    });
  }
  if (!reduce) { addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(stick); } }, { passive: true }); addEventListener('resize', stick); stick(); }

  /* ---------- videos: load + play only while on screen ---------- */
  const io = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting }) => {
    if (isIntersecting) { if (!v.src) { v.src = v.dataset.src; } if (!covered.has(v)) v.play().catch(() => {}); } else v.pause();
  }), { rootMargin: '200px 0px' });
  document.querySelectorAll('video[data-src]').forEach(v => io.observe(v));

  /* ---------- form -> the DM ---------- */
  const form = document.querySelector('.cu-form'), note = document.getElementById('cu-note');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    let bad = null;
    form.querySelectorAll('[required]').forEach(f => { const ok = f.value.trim().length > 1; f.setAttribute('aria-invalid', String(!ok)); if (!ok && !bad) bad = f; });
    if (bad) { note.textContent = 'Fill in the fields marked *'; return bad.focus(); }
    const v = n => form.elements[n].value.trim();
    const msg = `Hi Diamond Talk, I want something custom.\n\nName: ${v('name')}\nIG: ${v('ig')}${v('budget') ? `\nBudget: ${v('budget')}` : ''}\n\nThe idea: ${v('idea')}`;
    let copied = false; try { await navigator.clipboard.writeText(msg); copied = true; } catch (err) {}
    window.open(window.DT_DM, '_blank', 'noopener');
    note.textContent = copied ? 'Your message is copied. Paste it in the DM that just opened.' : 'The DM is open. Send us your idea there.';
  });
})();

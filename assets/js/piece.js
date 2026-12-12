/* Piece page — collection-belooussoff.com fiche-motion.js + recit.js, same timings and eases.
   Lenis, nav and the Collection overlay come from bel.js. */
(() => {
  const lenis = window.__lenis;
  const to = y => lenis ? lenis.scrollTo(y) : scrollTo({ top: y, behavior: 'smooth' });

  /* hero film: 16:9 cut on landscape screens, the original 9:16 on portrait */
  const heroVid = document.querySelector('#f-hero video');
  const setHero = () => { const s = pickSrc(heroVid); if (heroVid.getAttribute('src') !== s) { heroVid.src = s; heroVid.play().catch(() => {}); } };
  setHero(); addEventListener('resize', setHero);

  /* hero arrow -> end of the hero */
  const hero = document.getElementById('f-hero');
  hero.querySelector('.f-down').addEventListener('click', () => to(hero.offsetTop + hero.offsetHeight));
  document.querySelectorAll('a[href="#f-acq"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); to(document.getElementById('f-acq').offsetTop); }));

  /* ---------- order form: writes the DM, copies it, opens Instagram ---------- */
  const form = document.querySelector('.acq-form');
  const note = document.getElementById('acq-note');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    let ok = true;
    form.querySelectorAll('[required]').forEach(f => { const bad = !f.value.trim(); f.closest('.field').classList.toggle('bad', bad); if (bad) ok = false; });
    if (!ok) { note.textContent = 'Fill in your name, who you are and your idea.'; return; }
    const v = n => (form.elements[n].value || '').trim();
    const msg = [`Hi Diamond Talk, I'm ${v('name')}${v('city') ? ' from ' + v('city') : ''}.`,
      `Piece: ${v('piece')}`, `I'm ${v('who').toLowerCase()}.`, v('budget') ? `Budget: ${v('budget')}` : '', `Idea: ${v('idea')}`,
      v('ig') ? `My IG: ${v('ig')}` : ''].filter(Boolean).join('\n');
    let copied = false;
    try { await navigator.clipboard.writeText(msg); copied = true; } catch (err) {}
    window.open(window.DT_DM, '_blank', 'noopener');
    note.innerHTML = copied ? 'Your message is copied. Paste it in the Instagram DM that just opened.'
      : `Copy this into the DM: <br>${msg.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\n/g, '<br>')}`;
  });

  /* ---------- story index: current chapter at full ink (recit.js) ---------- */
  const anchors = [...document.querySelectorAll('#f-recit .idx li > a[href^="#"]')]
    .map(a => ({ li: a.parentNode, a, blk: document.getElementById(a.getAttribute('href').slice(1)) })).filter(x => x.blk);
  let on = -1, waiting = false;
  const measure = () => {
    waiting = false;
    const line = innerHeight * .34; let n = 0;
    anchors.forEach((x, i) => { if (x.blk.getBoundingClientRect().top <= line) n = i; });
    if (n !== on) { if (on > -1) anchors[on].li.classList.remove('on'); anchors[n].li.classList.add('on'); on = n; }
  };
  if (anchors.length > 1) {
    anchors.forEach(x => x.a.addEventListener('click', e => { e.preventDefault(); to(x.blk.getBoundingClientRect().top + scrollY - innerHeight * .12); }));
    measure();
    addEventListener('scroll', () => { if (!waiting) { waiting = true; requestAnimationFrame(measure); } }, { passive: true });
  }

  if (!lenis) return; // reduced motion: everything is shown by CSS

  /* ---------- HERO entry ---------- */
  gsap.timeline({ defaults: { ease: 'power3.out' }, delay: .2 })
    .to('#f-hero .sur', { opacity: 1, duration: .5 })
    .to('#f-hero h1 .w > span', { y: 0, duration: .6, stagger: .04 }, '-=.2')
    .to('#f-hero .metas .m, #f-hero .f-down', { opacity: 1, duration: .6, stagger: .08 }, '-=.3');

  /* ---------- annotated photos: dezoom + leader line + caption ---------- */
  document.querySelectorAll('[data-photo]').forEach(sec => {
    const img = sec.querySelector('.frame img');
    const svg = sec.querySelector('.leader');
    const line = svg.querySelector('line');
    const tick = sec.querySelector('.tick');
    const annot = sec.querySelector('.annot');
    const dot = sec.querySelector('.annot .dot');
    const k = sec.querySelector('.annot .k');
    const v = sec.querySelector('.annot .v');
    const tgt = sec.dataset.target.split(',').map(Number);

    function place() {
      const r = sec.getBoundingClientRect();
      const x2 = tgt[0] / 100 * r.width, y2 = tgt[1] / 100 * r.height;
      const ar = annot.getBoundingClientRect();
      const right = x2 >= (ar.left + ar.width / 2 - r.left);
      const down = y2 >= (ar.top + ar.height / 2 - r.top);
      dot.style.left = right ? 'auto' : '0'; dot.style.right = right ? '0' : 'auto';
      dot.style.top = down ? 'auto' : '-12px'; dot.style.bottom = down ? '-12px' : 'auto';
      const dr = dot.getBoundingClientRect();
      const x1 = dr.left + dr.width / 2 - r.left, y1 = dr.top + dr.height / 2 - r.top;
      svg.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`);
      line.setAttribute('x1', x1); line.setAttribute('y1', y1); line.setAttribute('x2', x2); line.setAttribute('y2', y2);
      const len = Math.hypot(x2 - x1, y2 - y1);
      line.style.strokeDasharray = len;
      if (!line.dataset.shown) line.style.strokeDashoffset = len;
      tick.style.left = tgt[0] + '%'; tick.style.top = tgt[1] + '%';
    }
    place();
    addEventListener('resize', place);

    gsap.fromTo(img, { scale: 1.14 }, { scale: 1.1, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'top top', scrub: true } });
    gsap.fromTo(img, { yPercent: -3.5 }, { yPercent: 3.5, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: true } });

    const reveal = gsap.timeline({ paused: true, onStart() { line.dataset.shown = 1; } })
      .to([k, v], { opacity: 1, y: 0, duration: .55, stagger: .1, ease: 'power3.out' })
      .to(dot, { opacity: 1, duration: .2 }, '-=.2')
      .to(line, { strokeDashoffset: 0, duration: .8, ease: 'power2.inOut' }, '-=.1')
      .to(tick, { opacity: 1, duration: .3 }, '-=.15');
    ScrollTrigger.create({ trigger: sec, start: 'top 6%', onEnter: () => { place(); reveal.play(); }, onLeaveBack: () => reveal.reverse() });
  });

  /* ---------- mouse parallax on the photos (9px, inside the 1.1 scale) ---------- */
  const imgs = gsap.utils.toArray('[data-photo] .frame img');
  const setX = imgs.map(el => gsap.quickTo(el, 'x', { duration: .7, ease: 'power3' }));
  const setY = imgs.map(el => gsap.quickTo(el, 'y', { duration: .7, ease: 'power3' }));
  addEventListener('pointermove', e => {
    const nx = (e.clientX / innerWidth - .5) * 2, ny = (e.clientY / innerHeight - .5) * 2;
    for (let i = 0; i < imgs.length; i++) { setX[i](nx * 9); setY[i](ny * 9); }
  }, { passive: true });

  /* ---------- detail title, story lede + blocks ---------- */
  gsap.from('.spec-card', { y: 40, opacity: 0, duration: .8, stagger: .08, ease: 'power3.out', scrollTrigger: { trigger: '.specs', start: 'top 85%' } });
  gsap.from('.other-card', { y: 50, opacity: 0, duration: .8, stagger: .08, ease: 'power3.out', scrollTrigger: { trigger: '.others', start: 'top 75%' } });
  document.querySelectorAll('#f-recit .lede .mask > span').forEach(el => gsap.to(el, { y: 0, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: '#f-recit', start: 'top 62%' } }));
  document.querySelectorAll('#f-recit .intro, #f-recit .blk').forEach(b => gsap.from(b, { y: 50, opacity: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: b, start: 'top 82%' } }));

  /* ---------- outro: statement floats in, leaves, "send yours" + order ---------- */
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#f-outro', start: 'top top', end: 'bottom bottom', scrub: .5 } })
    .to('#f-outro .stage img', { yPercent: 12, duration: 10 }, 0)
    .fromTo('#f-outro .quest', { yPercent: 45, opacity: 0 }, { yPercent: 8, opacity: 1, duration: 2.5 }, 0)
    .to({}, { duration: 1.6 })
    .to('#f-outro .quest', { yPercent: -40, opacity: 0, duration: 1.8 })
    .fromTo('#f-outro .dossier', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1.4 }, '-=.6')
    .fromTo('#f-outro .acqrow', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1 }, '-=.4')
    .to({}, { duration: 1 });

  /* ---------- next piece ---------- */
  gsap.fromTo('#f-next .bg', { scale: 1.12 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '#f-next', start: 'top bottom', end: 'top top', scrub: true } });

  ScrollTrigger.refresh();
  addEventListener('load', () => ScrollTrigger.refresh());
})();

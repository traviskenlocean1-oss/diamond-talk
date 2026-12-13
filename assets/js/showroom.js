/* Showroom — collection-belooussoff.com home.js timelines (GSAP + ScrollTrigger), same durations/eases.
   No loader (site rule): the hero lockup plays on load. Lenis + nav + colmenu come from bel.js. */
(() => {
  // hero wall: load the reels that are on screen (just the centre one on a phone), fade in from the middle out
  const cols = [...document.querySelectorAll('#hero .wall__col')];
  const setHero = () => cols.forEach((c, i) => {
    if (getComputedStyle(c).display === 'none') return;
    const v = c.querySelector('video');
    if (!v.getAttribute('src')) { v.src = v.dataset.src; v.play().catch(() => {}); setTimeout(() => c.classList.add('on'), 150 + Math.abs(i - 2) * 220); }
  });
  setHero();
  addEventListener('resize', setHero);

  // a name never runs past the card: shrink the title until it fits beside yr/ex
  const fitTitles = () => document.querySelectorAll('.card .title').forEach(t => {
    t.style.fontSize = '';
    const room = innerWidth > 880 ? t.closest('.heading').clientWidth - 2 * (184 + innerWidth * .033) : t.clientWidth;
    // glyph widths don't scale perfectly linearly (rounding per inline-block letter), so re-check
    for (let i = 0, w; i < 4 && (w = Math.max(t.scrollWidth, t.getBoundingClientRect().width)) > room; i++)
      t.style.fontSize = (parseFloat(getComputedStyle(t).fontSize) * room / w * .985).toFixed(1) + 'px';
  });

  if (!window.__lenis) { fitTitles(); return; }
  const lenis = window.__lenis;
  document.querySelectorAll('a[href="#contact"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); lenis.scrollTo('#contact'); }));

  /* ---------- hero lockup: kicker, then letters ---------- */
  gsap.timeline({ delay: .35 })
    .to('#hero .kicker .mask > span', { y: 0, duration: .5, ease: 'power3.out' })
    .to('#hero h1 span', { y: 0, duration: .55, ease: 'power3.out', stagger: .035 }, '-=.3');

  /* ---------- pinned stage: quote rises, widens, turns dark, THE PIECES ---------- */
  gsap.set('#quote', { xPercent: -50, yPercent: 115 });
  gsap.timeline({
    scrollTrigger: { trigger: '#stage', start: 'top top', end: () => innerWidth <= 640 ? '+=210%' : '+=340%', pin: true, scrub: .6, refreshPriority: 3 },
    defaults: { ease: 'none' }
  })
    .to('#quote', { yPercent: 0, duration: 3, ease: 'power1.out' })
    .to('#quote .qlines .mask > span', { y: 0, duration: 1.2, stagger: .25, ease: 'power3.out' }, '-=1.6')
    .to('#quote', { width: '100vw', height: '100vh', duration: 2.4, ease: 'power1.inOut' })
    .to('#quote .qstats', { opacity: 1, duration: .8, ease: 'power2.out' }, '-=.8')
    .to('#quote .qbtn', { opacity: 1, duration: .6, ease: 'power2.out' }, '-=.4')
    .to({}, { duration: 1 })
    .to('#quote', { backgroundColor: '#ffffff', duration: 1.1 })
    .to(['#quote .qinner', '#quote .qstats', '#quote .qbtn'], { opacity: 0, duration: .7 }, '<')
    .to('#quote .jheading', { opacity: 1, duration: .8, ease: 'power2.out' }, '-=.35')
    .to({}, { duration: .5 });

  /* ---------- cards: entry parallax, name in random letter order, then the film takes the card ---------- */
  fitTitles();
  document.querySelectorAll('.card').forEach(card => {
    const title = card.querySelector('.title');
    title.setAttribute('aria-label', title.textContent);
    title.innerHTML = [...title.textContent].map(c => `<span aria-hidden="true">${c === ' ' ? '&nbsp;' : c}</span>`).join('');
    const letters = [...title.querySelectorAll('span')].sort(() => Math.random() - .5);

    gsap.fromTo(card.querySelector('.bg'), { yPercent: 10 }, {
      yPercent: 0, ease: 'none', scrollTrigger: { trigger: card, start: 'top bottom', end: 'top top', scrub: true }
    });
    gsap.to(card.querySelector('.heading'), { y: '9vh', ease: 'none', scrollTrigger: { trigger: card, start: 'top top', end: '+=90%', scrub: true } });

    const tl = gsap.timeline({ paused: true })
      .to(letters, { opacity: 1, duration: .3, stagger: { each: .028 }, ease: 'power1.out' })
      .to(card.querySelectorAll('.type, .yr, .ex'), { opacity: 1, duration: .4 }, '-=.2');
    ScrollTrigger.create({ trigger: card, start: 'top 12%', onEnter: () => tl.play(), onLeaveBack: () => tl.reverse() });

    const vid = card.querySelector('.carvid');
    let timer;
    const launch = () => {
      const s = pickSrc(vid);
      if (vid.getAttribute('src') !== s) vid.src = s;
      timer = setTimeout(() => { vid.play().catch(() => {}); vid.classList.add('on'); }, 1500);
    };
    const stop = () => { clearTimeout(timer); vid.classList.remove('on'); setTimeout(() => { try { vid.pause(); } catch (e) {} }, 1100); };
    ScrollTrigger.create({ trigger: card, start: 'top 30%', end: 'bottom 30%', onEnter: launch, onEnterBack: launch, onLeave: stop, onLeaveBack: stop });
  });

  ScrollTrigger.sort();
  ScrollTrigger.refresh();
  addEventListener('load', () => { fitTitles(); ScrollTrigger.refresh(); });
  document.fonts && document.fonts.ready.then(() => { fitTitles(); ScrollTrigger.refresh(); });
  window.__sr = { lenis };
})();

/* Showroom — collection-belooussoff.com home.js timelines (GSAP + ScrollTrigger), same durations/eases.
   No loader (site rule): the hero lockup plays on load. Lenis drives the scroll like the home page. */
(() => {
  // roll links in the shared nav/footer (same split as home.js)
  document.querySelectorAll('[data-roll]').forEach(a => {
    const txt = a.textContent.trim(); a.setAttribute('aria-label', txt); a.textContent = '';
    const words = document.createElement('span'); words.className = 'app-link__words'; words.setAttribute('aria-hidden', 'true');
    for (const k of [1, 2]) { const row = document.createElement('span'); row.className = `app-link__row app-link__row--${k}`; [...txt].forEach((ch, i) => { const s = document.createElement('span'); s.className = 'app-link__c'; s.style.setProperty('--i', i); s.textContent = ch; row.append(s); }); words.append(row); }
    a.append(words);
  });

  // a name never runs past the card: shrink the title until it fits beside yr/ex
  const fitTitles = () => document.querySelectorAll('.card .title').forEach(t => {
    t.style.fontSize = '';
    const room = t.closest('.heading').clientWidth - (innerWidth > 880 ? 2 * (184 + innerWidth * .033) : 24);
    const w = t.scrollWidth;
    if (w > room) t.style.fontSize = (parseFloat(getComputedStyle(t).fontSize) * room / w).toFixed(1) + 'px';
  });

  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !window.gsap) { fitTitles(); return; }
  gsap.registerPlugin(ScrollTrigger);

  const lenis = new Lenis({ lerp: .1, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  document.querySelectorAll('a[href="#contact"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); lenis.scrollTo('#contact'); }));

  /* ---------- hero lockup: kicker, then letters ---------- */
  gsap.timeline({ delay: .35 })
    .to('#hero .kicker .mask > span', { y: 0, duration: .5, ease: 'power3.out' })
    .to('#hero h1 span', { y: 0, duration: .55, ease: 'power3.out', stagger: .035 }, '-=.3');

  /* ---------- pinned stage: quote rises, widens, turns dark, THE PIECES ---------- */
  gsap.set('#quote', { xPercent: -50, yPercent: 115 });
  gsap.timeline({
    scrollTrigger: { trigger: '#stage', start: 'top top', end: '+=340%', pin: true, scrub: .6, refreshPriority: 3 },
    defaults: { ease: 'none' }
  })
    .to('#quote', { yPercent: 0, duration: 3, ease: 'power1.out' })
    .to('#quote .qlines .mask > span', { y: 0, duration: 1.2, stagger: .25, ease: 'power3.out' }, '-=1.6')
    .to('#quote', { width: '100vw', height: '100vh', duration: 2.4, ease: 'power1.inOut' })
    .to('#quote .qstats', { opacity: 1, duration: .8, ease: 'power2.out' }, '-=.8')
    .to('#quote .qbtn', { opacity: 1, duration: .6, ease: 'power2.out' }, '-=.4')
    .to({}, { duration: 1 })
    .to('#quote', { backgroundColor: '#000000', duration: 1.1 })
    .to(['#quote .qinner', '#quote .qstats', '#quote .qbtn'], { opacity: 0, duration: .7 }, '<')
    .to('#quote .jheading', { opacity: 1, duration: .8, ease: 'power2.out' }, '-=.35')
    .to({}, { duration: .5 });

  /* ---------- cards: entry parallax, name in random letter order, the reel over the sandwich ---------- */
  fitTitles();
  document.querySelectorAll('.card').forEach(card => {
    const title = card.querySelector('.title');
    title.setAttribute('aria-label', title.textContent);
    title.innerHTML = [...title.textContent].map(c => `<span aria-hidden="true">${c === ' ' ? '&nbsp;' : c}</span>`).join('');
    const letters = [...title.querySelectorAll('span')].sort(() => Math.random() - .5);

    gsap.fromTo(card.querySelectorAll('.bg, .fg'), { yPercent: 10 }, {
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
      if (!vid.src) vid.src = vid.dataset.src;
      timer = setTimeout(() => { vid.play().catch(() => {}); vid.classList.add('on'); }, 1500);
    };
    const stop = () => { clearTimeout(timer); vid.classList.remove('on'); setTimeout(() => { try { vid.pause(); } catch (e) {} }, 1100); };
    ScrollTrigger.create({ trigger: card, start: 'top 30%', end: 'bottom 30%', onEnter: launch, onEnterBack: launch, onLeave: stop, onLeaveBack: stop });
  });

  /* ---------- collection heading + tiles ---------- */
  gsap.to('#collection .chead .mask > span', { y: 0, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: '#collection', start: 'top 88%' } });
  gsap.from('#collection .tile', { y: 160, opacity: 0, duration: .9, ease: 'power3.out', stagger: .08, scrollTrigger: { trigger: '#collection', start: 'top 60%' } });

  const track = document.querySelector('#collection .track');
  const tiles = gsap.utils.toArray('#collection .tile');
  const dist = () => track.scrollWidth - innerWidth + 40;
  gsap.to(track, {
    x: () => -dist(), ease: 'none',
    scrollTrigger: {
      trigger: '#collection .cwrap', start: 'top top', end: () => '+=' + dist(),
      pin: '#collection', scrub: .5, invalidateOnRefresh: true, refreshPriority: 2,
      onUpdate() {
        const vw = innerWidth;
        tiles.forEach(t => {
          const r = t.getBoundingClientRect(), c = (r.left + r.width / 2 - vw / 2) / vw;
          gsap.set(t, { scale: 1 - Math.min(.09, Math.abs(c) * .16), transformOrigin: '50% 100%' });
          gsap.set(t.querySelector('img'), { x: c * -40 });
        });
      }
    }
  });

  ScrollTrigger.sort();
  ScrollTrigger.refresh();
  addEventListener('load', () => { fitTitles(); ScrollTrigger.refresh(); });
  document.fonts && document.fonts.ready.then(() => { fitTitles(); ScrollTrigger.refresh(); });
  window.__sr = { lenis };
})();

/* /family/ = richardmille.com/friends-and-partners. Column parallax from their .parallax-object
   transforms measured at 1512x696: columns 1 and 3 start at +72px and rise 0.0126px per px scrolled,
   column 2 starts at -30px and sinks 0.0059px per px. Cards with a reel play it on hover (phones: while
   the card sits in the middle of the screen), the way the showroom cards do. */
(() => {
  const onFrame = fn => { let q = false; return () => { if (!q) { q = true; requestAnimationFrame(() => { q = false; fn(); }); } }; }; // one update per frame, however many scroll events
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hero = document.querySelector('.hero__bg');
  if (hero) { hero.src = hero.dataset.src; hero.play().catch(() => {}); }

  // hero entry (their .hero__title / .hero__text fade up)
  if (window.gsap && !reduce) gsap.from(['.hero__title', '.hero__text', '.home-arrow'], { y: 40, opacity: 0, duration: 1.2, ease: 'power3.out', stagger: .12, delay: .2 });
  document.querySelector('.home-arrow')?.addEventListener('click', e => {
    e.preventDefault(); const t = document.getElementById('friends');
    window.__lenis ? window.__lenis.scrollTo(t, { offset: -40 }) : t.scrollIntoView({ behavior: 'smooth' });
  });

  // column parallax
  const cols = [...document.querySelectorAll('.friends__col')];
  const SPEED = [[73.5, -.0126], [-30.7, .0059], [73.5, -.0126]];
  const para = () => { if (innerWidth <= 991) return; const y = scrollY; cols.forEach((c, i) => { c.style.transform = `translate3d(0, ${(SPEED[i][0] + SPEED[i][1] * y).toFixed(2)}px, 0)`; }); };
  if (!reduce) { para(); addEventListener('scroll', onFrame(para), { passive: true }); addEventListener('resize', para); }

  // reels on the cards
  const start = b => { const v = b.querySelector('.friends__vid'); if (!v) return; if (!v.src) v.src = v.dataset.src; v.play().then(() => b.classList.add('is-playing')).catch(() => {}); };
  const stop = b => { const v = b.querySelector('.friends__vid'); if (!v) return; b.classList.remove('is-playing'); v.pause(); };
  const blocks = [...document.querySelectorAll('.friends__block')].filter(b => b.querySelector('.friends__vid'));
  if (matchMedia('(hover: hover)').matches) {
    blocks.forEach(b => { b.addEventListener('mouseenter', () => start(b)); b.addEventListener('mouseleave', () => stop(b)); });
  } else if (!reduce) {
    const io = new IntersectionObserver(es => es.forEach(({ target, isIntersecting }) => isIntersecting ? start(target) : stop(target)), { rootMargin: '-35% 0px -35% 0px' });
    blocks.forEach(b => io.observe(b));
  }
})();

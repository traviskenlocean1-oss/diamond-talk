/* Shared by the Belooussoff-based pages: nav roll links, Lenis, the Collection overlay
   (their colmenu.js, same open stagger) and the wide/tall video picker. */
(() => {
  document.querySelectorAll('[data-roll]').forEach(a => {
    const txt = a.textContent.trim(); a.setAttribute('aria-label', txt); a.textContent = '';
    const words = document.createElement('span'); words.className = 'app-link__words'; words.setAttribute('aria-hidden', 'true');
    for (const k of [1, 2]) { const row = document.createElement('span'); row.className = `app-link__row app-link__row--${k}`; [...txt].forEach((ch, i) => { const s = document.createElement('span'); s.className = 'app-link__c'; s.style.setProperty('--i', i); s.textContent = ch; row.append(s); }); words.append(row); }
    a.append(words);
  });

  // reels are 9:16; landscape screens get the 16:9 cut, portrait screens the original
  const wide = () => innerWidth / innerHeight > 1;
  window.pickSrc = v => (wide() ? v.dataset.wide : v.dataset.tall) || v.dataset.src;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lenis = null;
  if (!reduced && window.Lenis && window.gsap) {
    gsap.registerPlugin(ScrollTrigger);
    lenis = new Lenis({ lerp: .1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  window.__lenis = lenis;

  /* ---------- colmenu ---------- */
  const menu = document.getElementById('colmenu');
  const openBt = document.getElementById('btn-colmenu');
  const closeBt = document.getElementById('colmenu-close');
  if (!menu || !openBt || !closeBt) return;
  const cards = menu.querySelectorAll('.cm-card');
  function open() {
    menu.classList.add('open'); openBt.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden'; lenis && lenis.stop();
    const cars = menu.querySelector('.cm-cars'); if (cars) cars.scrollTop = 0;
    if (window.gsap && !reduced) {
      gsap.fromTo(menu, { opacity: 0 }, { opacity: 1, duration: .35, ease: 'power1.out' });
      gsap.fromTo([menu.querySelector('.cm-links'), ...cards], { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: .6, stagger: .05, ease: 'power3.out', clearProps: 'opacity,transform' });
    }
    closeBt.focus();
  }
  function close() {
    if (!menu.classList.contains('open')) return;
    menu.classList.remove('open'); openBt.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = ''; lenis && lenis.start(); openBt.focus();
  }
  openBt.addEventListener('click', open);
  closeBt.addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
})();

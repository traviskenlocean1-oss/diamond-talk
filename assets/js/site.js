/* Diamond Talk — showroom interactions. Specs come from Diamond Talk's own captions. */
(() => {
  // Set the showroom number here once Diamond Talk gives it. Empty = call buttons stay hidden.
  const PHONE = '';
  const DM = 'https://ig.me/m/diamondtalkonly';

  const PIECES = [
    { id: '04-cuban-1100', cat: 'chains', name: '1100 Gram Cuban', quote: 'Custom white lock set in emeralds.', specs: [['Weight', '1100 g +'], ['Metal', '14K rose gold'], ['Setting', 'Mosaic'], ['Lock', 'Custom white lock, emeralds']] },
    { id: '06-cuban-850-rose', cat: 'chains', name: '850 Gram Rose Cuban', quote: 'Every stone VS1, EF color.', specs: [['Weight', '850 g'], ['Metal', 'Rose gold'], ['Setting', 'Mosaic'], ['Clarity · color', 'VS1 · EF']] },
    { id: '05-cuban-850-bussdown', cat: 'chains', name: 'Full Bussdown Cuban', quote: 'With a custom Guwop lock.', specs: [['Weight', '850 g'], ['Finish', 'Full bussdown'], ['Lock', 'Custom Guwop lock']] },
    { id: '02-yak-did', cat: 'chains', name: '“Yak Did” Chains', quote: 'One of the first big artists to put us on.', specs: [['Worn by', 'Kodak Black'], ['Type', 'Custom chains + pendant']] },
    { id: '07-tennis', cat: 'chains', name: 'Tennis Chains', quote: '1 carat each stone.', specs: [['Stones', '1 ct each'], ['Clarity · color', 'VVS1 · E'], ['For', '@faybo1804']] },
    { id: '01-mlb-emerald', cat: 'pendants', name: 'MLB Emerald Piece', quote: 'There’s no competition.', specs: [['Stones', 'Emerald + marquise'], ['For', '@top_dripper'], ['Type', 'Custom pendant']] },
    { id: '12-mt5l-pendant', cat: 'pendants', name: 'MT5L × DT Pendant', quote: '4 inch, all fancy shapes.', specs: [['Size', '4 inch'], ['Build', '5D'], ['Setting', 'Mosaic bezel, fancy shapes']] },
    { id: '16-hearts-pairs', cat: 'pendants', name: 'Hearts & Pears 1/1', quote: 'One of one, for the hometeam.', specs: [['Edition', '1 / 1'], ['Stones', 'Hearts & pears']] },
    { id: '08-og-pave-bracelet', cat: 'bracelets', name: '“OG” Pave Bracelet', quote: 'Full VVS, EF color.', specs: [['Setting', 'Full pave'], ['Clarity · color', 'VVS · EF'], ['Lock', 'Custom lock']] },
    { id: '09-mosaic-bracelets', cat: 'bracelets', name: '250 Gram Mosaic Bracelets', quote: 'Invisible lock mechanism.', specs: [['Weight', '250 g each'], ['Setting', 'Full mosaic'], ['Lock', 'Invisible lock']] },
    { id: '10-sculpture-ring', cat: 'rings', name: 'Doughboyz Sculpture Ring', quote: '2 inch, 3D sculpted.', specs: [['Size', '2 inch'], ['Setting', 'Mosaic + emerald'], ['Metal', 'Rose gold, white gold']] },
    { id: '11-championship-ring', cat: 'rings', name: 'Championship Ring', quote: 'Go big or go home.', specs: [['Type', 'Custom championship ring'], ['Stones', 'Baguette + round']] },
    { id: '13-daydate-black', cat: 'watches', name: 'Day-Date 40 · Black Stick', quote: 'Yellow gold Presidential.', specs: [['Model', 'Rolex Day-Date 40mm'], ['Ref.', '228235'], ['Dial', 'Black stick']] },
    { id: '14-skydweller', cat: 'watches', name: 'Sky-Dweller · Blue Dial', quote: 'Rose gold on Jubilee.', specs: [['Model', 'Rolex Sky-Dweller'], ['Metal', 'Rose gold'], ['Band', 'Jubilee']] },
    { id: '15-rm011', cat: 'watches', name: 'RM 011 “Red Kite”', quote: 'Limited to 30 pieces.', specs: [['Model', 'Richard Mille RM 011 FM'], ['Edition', 'Limited, 30 pieces']] },
    { id: '03-lamar-gq', cat: 'pendants', name: 'Lamar Jackson × GQ', quote: 'Your name mentioned in rooms you can’t pay to walk in.', specs: [['Worn by', 'Lamar Jackson, NFL MVP'], ['Seen in', 'GQ']] },
  ];
  const FAMILY = ['03-lamar-gq', '02-yak-did', '01-mlb-emerald', '11-championship-ring', '04-cuban-1100', '10-sculpture-ring', '07-tennis', '13-daydate-black', '12-mt5l-pendant', '08-og-pave-bracelet', '15-rm011', '06-cuban-850-rose', '09-mosaic-bracelets', '14-skydweller', '16-hearts-pairs', '05-cuban-850-bussdown'];
  const LABEL = { '03-lamar-gq': 'Lamar Jackson', '02-yak-did': 'Kodak Black', '01-mlb-emerald': '@top_dripper', '07-tennis': '@faybo1804' };

  const $ = (s, r = document) => r.querySelector(s);
  // size the big wordmarks so they always fill the line exactly, never overflow
  const fit = () => document.querySelectorAll('[data-fit]').forEach(el => { el.style.fontSize = ''; const cs = getComputedStyle(el), w = el.parentElement.clientWidth - parseFloat(getComputedStyle(el.parentElement).paddingLeft) - parseFloat(getComputedStyle(el.parentElement).paddingRight); el.style.fontSize = (parseFloat(cs.fontSize) * w / el.scrollWidth * .985) + 'px'; });
  fit(); document.fonts && document.fonts.ready.then(fit); addEventListener('resize', fit);
  const poster = id => `/assets/img/posters/${id}.jpg`;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = matchMedia('(hover: none)').matches;

  // phone buttons appear only when a real number is set
  if (PHONE) document.querySelectorAll('[data-phone]').forEach(a => { a.href = 'tel:' + PHONE.replace(/[^+\d]/g, ''); a.hidden = false; });

  // ---------- showroom grid ----------
  const grid = $('#grid');
  grid.innerHTML = PIECES.map((p, i) => `
    <article class="card" data-cat="${p.cat}" data-i="${i}" tabindex="0" aria-label="${p.name.replace(/"/g, '')}">
      <div class="card-media"><img src="${poster(p.id)}" alt="${p.name.replace(/"/g, '')}, Diamond Talk" loading="lazy"><video muted loop playsinline preload="none" data-src="/assets/video/${p.id}-card.mp4"></video></div>
      <h3><span>${p.name}</span></h3><p class="mono">${p.specs[0][1]}</p>
    </article>`).join('');
  const cards = [...grid.children];
  const playCard = (c, on) => {
    const v = c.querySelector('video');
    if (on) { if (!v.src) v.src = v.dataset.src; v.play().then(() => c.classList.add('playing')).catch(() => {}); }
    else { v.pause(); c.classList.remove('playing'); }
  };
  if (touch) {
    const io = new IntersectionObserver(es => es.forEach(e => playCard(e.target, e.isIntersecting)), { threshold: .6 });
    cards.forEach(c => io.observe(c));
  } else cards.forEach(c => { c.addEventListener('mouseenter', () => playCard(c, true)); c.addEventListener('mouseleave', () => playCard(c, false)); });

  document.querySelectorAll('.tabs button').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('.tabs button').forEach(x => x.classList.toggle('on', x === b));
    const f = b.dataset.f;
    cards.forEach(c => c.classList.toggle('hide', f !== 'all' && c.dataset.cat !== f));
    if (window.gsap && !reduce) gsap.fromTo(cards.filter(c => !c.classList.contains('hide')), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .7, stagger: .04, ease: 'expo.out' });
    window.ScrollTrigger && ScrollTrigger.refresh();
  }));

  // ---------- piece panel ----------
  const panel = $('#panel'), pv = $('#pVideo'); let cur = 0, lenis;
  const open = i => {
    cur = (i + PIECES.length) % PIECES.length; const p = PIECES[cur];
    $('#p-idx').textContent = String(cur + 1).padStart(2, '0') + ' / ' + PIECES.length + ' · ' + p.cat;
    $('#p-name').textContent = p.name; $('#p-quote').textContent = p.quote;
    $('#p-specs').innerHTML = p.specs.map(([k, v]) => `<div><dt class="mono">${k}</dt><dd>${v}</dd></div>`).join('');
    pv.poster = poster(p.id); pv.src = `/assets/video/${p.id}.mp4`; pv.play().catch(() => {});
    $('#pNote').textContent = 'We copy the piece name. Paste it in the DM.';
    panel.classList.add('open'); lenis && lenis.stop(); document.body.style.overflow = 'hidden';
    if (window.gsap && !reduce) gsap.fromTo('.panel-info > *', { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: .8, stagger: .05, ease: 'expo.out' });
  };
  const close = () => { panel.classList.remove('open'); pv.pause(); lenis && lenis.start(); document.body.style.overflow = ''; };
  cards.forEach(c => { c.addEventListener('click', () => open(+c.dataset.i)); c.addEventListener('keydown', e => e.key === 'Enter' && open(+c.dataset.i)); });
  $('#pClose').onclick = close; $('#pPrev').onclick = () => open(cur - 1); $('#pNext').onclick = () => open(cur + 1);
  addEventListener('keydown', e => { if (!panel.classList.contains('open')) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') open(cur + 1); if (e.key === 'ArrowLeft') open(cur - 1); });
  $('#pAsk').addEventListener('click', () => {
    const t = `Hi Diamond Talk, I'm interested in the ${PIECES[cur].name.replace(/[“”]/g, '"')}.`;
    navigator.clipboard && navigator.clipboard.writeText(t).then(() => toast('Message copied. Paste it in the DM.')).catch(() => {});
  });
  const toast = msg => { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2600); };

  // ---------- family ring ----------
  const ring = $('#ring');
  ring.innerHTML = FAMILY.map(id => `<figure class="tile"><img src="${poster(id)}" alt="" loading="lazy">${LABEL[id] ? `<figcaption>${LABEL[id]}</figcaption>` : ''}</figure>`).join('');
  const tiles = [...ring.children];
  const lay = (spin, flat) => {
    const small = innerWidth < 900, N = tiles.length, tw = small ? 92 : 150, R = small ? 290 : 560;
    const cols = small ? 4 : 8, rows = Math.ceil(N / cols), sc = 1 - flat * (small ? .2 : .34);
    const gw = tw * (small ? .8 : .66), gh = gw * 16 / 9, gap = small ? 8 : 14;
    tiles.forEach((t, i) => {
      t.style.setProperty('--tw', tw + 'px');
      let a = (i / N) * 360 + spin; a = ((a + 180) % 360 + 360) % 360 - 180;
      const rx = R * Math.sin(a * Math.PI / 180), rz = R * Math.cos(a * Math.PI / 180) - R;
      const c = i % cols, r = Math.floor(i / cols);
      const gx = (c - (cols - 1) / 2) * (gw + gap), gy = (r - (rows - 1) / 2) * (gh + gap) + (small ? 20 : 30);
      const x = rx + (gx - rx) * flat, y = gy * flat, z = rz * (1 - flat), ry = a * (1 - flat);
      t.style.transform = `translate3d(${x}px,${y}px,${z}px) rotateY(${ry}deg) scale(${sc})`;
      t.style.opacity = flat > .02 ? 1 : (Math.cos(a * Math.PI / 180) > -.2 ? 1 : 0);
    });
  };
  lay(0, 0);

  // ---------- motion ----------
  if (!window.gsap || reduce) { lay(0, 1); document.querySelectorAll('.call').forEach(c => c.style.opacity = 1); return; }
  gsap.registerPlugin(ScrollTrigger);
  if (window.Lenis) {
    lenis = new Lenis({ lerp: .1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const el = document.querySelector(a.getAttribute('href')); if (el) { e.preventDefault(); lenis.scrollTo(el, { offset: 0 }); } }));
  }
  const nav = $('#nav'); ScrollTrigger.create({ start: 60, onUpdate: s => nav.classList.toggle('scrolled', s.scroll() > 60) });

  // hero: name rises, line + buttons follow, footage drifts
  gsap.from('.hero-name span', { yPercent: 110, duration: 1.4, stagger: .1, ease: 'expo.out', delay: .15 });
  gsap.from('.hero [data-reveal]', { y: 26, opacity: 0, duration: 1.2, stagger: .1, ease: 'expo.out', delay: .45 });
  gsap.from('.hero-video', { scale: 1.12, opacity: 0, duration: 2, stagger: .2, ease: 'expo.out' });
  gsap.to('.hero-name', { yPercent: 30, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  // showroom cards rise in
  ScrollTrigger.batch(cards, { start: 'top 90%', once: true, onEnter: b => gsap.fromTo(b, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: .06, ease: 'expo.out' }) });

  // one of none: pinned, scroll turns the chain, specs point in
  const ov = $('#oonVideo'), calls = gsap.utils.toArray('.call');
  const oonTl = gsap.timeline({ scrollTrigger: { trigger: '#one-of-none', start: 'top top', end: '+=220%', pin: true, scrub: .6,
    onUpdate: s => { if (ov.duration) ov.currentTime = Math.min(ov.duration - .05, s.progress * ov.duration); } } });
  oonTl.from('.oon-title', { opacity: 0, y: 40, duration: .3 });
  calls.forEach((c, i) => oonTl.to(c, { opacity: 1, duration: .12 }, .2 + i * .17).to(c.querySelector('i'), { scaleX: 1, duration: .15, ease: 'power2.out' }, '<'));
  oonTl.to({}, { duration: .2 });

  // family: ring turns, then settles into the wall
  const st = { spin: 0, flat: 0 };
  gsap.timeline({ scrollTrigger: { trigger: '#family', start: 'top top', end: '+=240%', pin: true, scrub: .8 }, onUpdate: () => lay(st.spin, st.flat) })
    .to(st, { spin: -200, duration: .62, ease: 'none' })
    .to(st, { flat: 1, spin: -250, duration: .38, ease: 'power2.inOut' });

  // footer wordmark rises
  gsap.from('.foot-word span', { yPercent: 100, duration: 1.3, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: '.foot-word', start: 'top 92%' } });
  addEventListener('load', () => ScrollTrigger.refresh());
})();

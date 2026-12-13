// Builds /custom/ (madetodisrupt.com home clone), /family/ (richardmille.com friends-and-partners
// clone) and /contact/ (80k.ch contact flow) from site-parts. Every photo and video on these
// pages is used nowhere else on the site (Travis 12-12: "do not reuse the same pictures").
//   node tools/build-pages.js
const fs = require('fs'), path = require('path');
const { ROOT, BASE, DM, esc, header, footer, head, scripts } = require('./site-parts');
const out = (rel, html) => { const f = path.join(ROOT, rel, 'index.html'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html); console.log(rel, html.length); };
const org = { '@type': 'JewelryStore', name: 'Diamond Talk', url: BASE + '/', address: { '@type': 'PostalAddress', addressLocality: 'Miami', addressRegion: 'FL', addressCountry: 'US' }, sameAs: ['https://www.instagram.com/diamondtalkonly/'] };
const btn = (words, cls = '') => `<span class="primary-btn ${cls}"><span class="text">${words.map(w => `<span>${w}</span>`).join('')}</span><span class="clone" aria-hidden="true">${words.map(w => `<span>${w}</span>`).join('')}</span></span>`;
const vid = (id, cls = '', card = false) => `<video class="${cls}" data-src="/assets/video/${id}${card ? '-card' : ''}.mp4" poster="/assets/img/reels/${id}.jpg" muted loop playsinline preload="none"></video>`;

/* ---------------------------------------------------------------- custom */
const steps = [
  ['c5-letters', 'THE<br>IDEA', 'Bring the sketch.', 'A name, a logo, a screenshot or a drawing on a napkin. Send it in the DMs and we take it from there.'],
  ['c3-eagle', 'THE<br>DESIGN', 'See it before it is built.', 'You get the design to look over first, so nothing gets made until it looks right to you.'],
  ['c8-blue-stone', 'THE<br>STONES', 'Pick what goes in.', 'Straight answers on stones, gold and weight, laid out against your budget.'],
  ['c4-skull', 'THE<br>BUILD', 'Built in Miami.', 'Your piece gets built, set and finished, and you get updates along the way.'],
  ['c1-grillz', 'THE<br>DROP', 'Yours, on lock.', 'Pick it up in Miami or have it delivered. A real person on the DM from start to finish.'],
];
const custom = `${head({ title: 'Custom Jewelry Made to Order | Diamond Talk Miami',
  desc: 'Custom chains, pendants, grillz and watches made to order in Miami. Send the idea in the DMs, see the design first, then we build it.',
  canon: '/custom/', img: '/assets/img/custom/h3.jpg', css: ['glass-btn.css', 'custom.css'],
  ld: { '@context': 'https://schema.org', '@graph': [org, { '@type': 'Service', name: 'Custom jewelry, made to order', provider: { '@type': 'JewelryStore', name: 'Diamond Talk' }, areaServed: 'Miami, FL' }] } })}
<body class="bel custom">
${header}
<main>
<section class="poc-tilt-section" id="pocTiltSection" aria-labelledby="cu-title">
  <div class="poc-orbit-wrap" id="pocOrbitWrap" aria-hidden="true"><canvas class="poc-orbit-canvas" id="pocOrbitCanvas"></canvas></div>
  <div class="poc-center">
    <h1 class="poc-title" id="cu-title">MADE TO<br>ORDER</h1>
    <p class="poc-desc">Custom chains, pendants, grillz and watches,<br>built from your idea in Miami.</p>
    <a href="#start" class="poc-cta">${btn(['START', 'YOURS'])}</a>
  </div>
  <div class="poc-tilt-stage"><div class="poc-tilt-layer" id="pocTiltLayer" aria-hidden="true"></div></div>
</section>

<section class="cu-work" aria-label="In the workshop">
  <div class="cu-word" id="cuWord"><p class="fr-title" aria-hidden="true"><span class="fr-title__fill">YOURS</span></p></div>
  <div class="cu-vid" id="cuVid">${vid('c2-workshop')}</div>
</section>

<section class="cu-mxq" aria-hidden="true">
  <div class="mxq-stage"><div class="mxq-band"><div class="mxq-track" id="mxqTrack"><div class="mxq-group mxq-group-a">${'<span class="mxq-item mxq-seed">From the DM to your neck</span>'.repeat(10)}</div></div></div></div>
</section>

<section class="cu-story" aria-labelledby="cu-story-h">
  <h2 class="cu-story__h" id="cu-story-h">The process</h2>
  <div class="cu-story__body">
    <p class="ltrreveal" data-text="Every piece starts as an idea in the DMs. We turn it into something you can wear.">Every piece starts as an idea in the DMs. We turn it into something you can wear.</p>
    <p class="cu-story__p">Send the idea: a sketch, a screenshot, a name. We talk stones, gold and budget straight, show you the design before anything gets built, and keep you posted until it is in your hands. One-of-one means nobody else walks in wearing the same thing.</p>
  </div>
</section>

<section class="sticky-cards" aria-label="How a custom piece gets made"><div class="sticky-cards__in">${steps.map(([id, h, sub, p], i) => `
  <article class="sticky-card"><div class="sticky-card__media">${vid(id, '', true)}</div>
    <div class="sticky-card__text"><span class="sticky-card__n">0${i + 1}</span><h3>${h}</h3><div class="sticky-card__sub"><p class="sticky-card__lead">${sub}</p><p class="sticky-card__p">${p}</p></div></div></article>`).join('')}
</div></section>

<section class="cu-ready" id="start" aria-labelledby="cu-ready-h">
  <h2 class="cu-ready__h" id="cu-ready-h">READY TO<br>WEAR THE<br>ONE OF ONE?</h2>
  <div class="cu-ready__row"><p>Send the idea and we will start building your next piece.</p><a href="${DM}" target="_blank" rel="noopener" aria-label="Open the Diamond Talk DMs">${btn(['LET’S', 'TALK'])}</a></div>
  <div class="cu-ready__form">
    <div class="cu-ready__img"><img src="/assets/img/custom/form.jpg" alt="Rose gold Rolex Day-Date on its green box" loading="lazy" width="900" height="960"></div>
    <form class="cu-form" novalidate>
      <p class="cu-form__req">Fields marked with an <span>*</span> are required</p>
      <label><span>Name <i>*</i></span><input name="name" autocomplete="name" required></label>
      <label><span>Instagram <i>*</i></span><input name="ig" placeholder="@" required></label>
      <label><span>Budget</span><input name="budget" placeholder="Rough number is fine"></label>
      <label><span>Your idea <i>*</i></span><textarea name="idea" rows="6" required></textarea></label>
      <button type="submit" class="cu-form__send">${btn(['WRITE', 'MY', 'DM'])}</button>
      <p class="cu-form__note" id="cu-note" role="status"></p>
    </form>
  </div>
</section>
</main>
<div class="f-pied">${footer}</div>
<script>window.DT_DM = ${JSON.stringify(DM)};</script>
${scripts('custom.js')}
</body>
</html>`;
out('custom', custom);

/* ---------------------------------------------------------------- family */
// names and lines come from each post's own caption; links go to that post
const FAM = [
  { n: 'Lamar Jackson', l: 'Custom pendant, on camera for GQ', img: 'lamar', href: '/showroom/lamar-gq/' },
  { n: 'Kodak Black', l: 'Showing the bracelet Lamar bought him', img: 'kodak', code: 'DZFu7LNxWo3' },
  { n: '@youtoocomfortable_', l: 'Day-Date 40 on his first watch', img: 'f5', v: 'f5', code: 'DgQW3mMhBtO' },
  { n: '@bobbydidit1st', l: 'All the way from Milwaukee', img: 'family-17', v: 'f7', code: 'DepPvoehOix' },
  { n: '@franchize_zb', l: 'Back again for the big boy trophy', img: 'family-16', v: 'f8', code: 'DeMiOpCR2Uw' },
  { n: '@chadalexanderbmg', l: 'Birthday championship ring', img: 'f6', v: 'f6', code: 'De2RMgeBCYA' },
  { n: '@trapkrich_zayy', l: 'Dinner and delivery', img: 'family-08', v: 'f9', code: 'Dd4OE6xhmuS' },
  { n: '@capitalbzz', l: 'Another day, another client', img: 'family-03', v: 'f10', code: 'DbMM58SpypC' },
  { n: '@jeandiamonds', l: 'Before and after', img: 'family-01', v: 'f11', code: 'DZYpDuBxZlT' },
  { n: '@gottiikidd_1804', l: 'Str8 water, no corners cut', img: 'family-06', code: 'Dc1uUlyBaTw' },
  { n: '@kwam.slv', l: 'The Diamond Talk experience', img: 'family-04', code: 'DbO5QMChNPf' },
  { n: '@scat_bin_6.4', l: 'Birthday, Black Mafia theme', img: 'family-24', v: 'f3', code: 'DgnxpqNBtAf' },
  { n: '@subtlesaint', l: 'Personal shopper, client purchase', img: 'family-26', v: 'f2', code: 'Dgs7DszhFz7' },
  { n: 'Art Basel 2026', l: 'Our first Art Basel event', img: 'family-20', v: 'f4', code: 'DgfvfWMB_5t' },
  { n: 'Art Blazin 2026', l: 'Hosted by Diamond Talk', img: 'family-29', code: 'Dgi7bMMpe0A' },
  { n: 'Scorpio celebration', l: 'When the city knows the brand', img: 'family-28', code: 'DRZ7KGXkVVm' },
  { n: 'The store', l: 'Official store, coming fall 2027', img: 'store', v: 'k3-store', code: 'DdrgO8OunXs' },
];
const famImg = f => /^family-/.test(f.img) ? `/assets/img/pick/${f.img}.jpg` : `/assets/img/family/${f.img}.jpg`;
const famCard = f => `<a class="friends__block" href="${f.href || `https://www.instagram.com/p/${f.code}/`}"${f.href ? '' : ' target="_blank" rel="noopener"'}>
      <span class="friends__mask"><img class="friends__img" src="${famImg(f)}" alt="${esc(f.n)}" loading="lazy">${f.v ? `<video class="friends__vid" data-src="/assets/video/${f.v}.mp4" muted loop playsinline preload="none"></video>` : ''}</span>
      <h2 class="friends__title">${esc(f.n)}</h2><p class="friends__line">${esc(f.l)}</p></a>`;
const cols = [[], [], []]; FAM.forEach((f, i) => cols[i % 3].push(f));
const family = `${head({ title: 'The Diamond Talk Family | Clients &amp; Friends, Miami',
  desc: 'Lamar Jackson, Kodak Black and the Diamond Talk family: the clients, friends and nights behind the Miami jeweler.',
  canon: '/family/', img: '/assets/img/family/lamar.jpg', css: ['glass-btn.css', 'family.css'],
  ld: { '@context': 'https://schema.org', '@graph': [org, { '@type': 'CollectionPage', name: 'The Diamond Talk family', url: BASE + '/family/' }] } })}
<body class="bel family">
${header}
<main class="friends">
<section class="hero" aria-labelledby="fam-title">
  <video class="hero__bg" data-src="/assets/video/k2-shop.mp4" poster="/assets/img/reels/k2-shop.jpg" muted loop playsinline></video>
  <div class="container"><div class="hero__container">
    <h1 class="hero__title" id="fam-title">The family</h1>
    <p class="hero__text">Meet the brand through the people who wear it. Diamond Talk’s family is loud, varied and one of one. Meet them.</p>
    <a class="home-arrow" href="#friends" aria-label="Scroll to the family"><svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="29.5" fill="none" stroke="currentColor" stroke-opacity=".3"/><path d="M25 27l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></a>
  </div></div>
</section>
<section class="container" id="friends" aria-label="The Diamond Talk family">
  <div class="friends__list">${cols.map((c, i) => `
    <div class="friends__col" data-col="${i}">${c.map(famCard).join('\n    ')}</div>`).join('')}
  </div>
</section>
<section class="fam-cta"><p class="t-mono">#DIAMONDTALKFAMILY</p><h2 class="fam-cta__h">Your name goes next.</h2><a class="fam-cta__a" href="/custom/">${btn(['START', 'YOURS'])}</a></section>
</main>
<div class="f-pied">${footer}</div>
${scripts('family.js')}
</body>
</html>`;
out('family', family);

/* ---------------------------------------------------------------- contact */
const contact = `${head({ title: 'Contact Diamond Talk | Miami Custom Jeweler, by Appointment',
  desc: 'DM Diamond Talk or book a visit to the Miami showroom. By appointment, a real person on the other end.',
  canon: '/contact/', img: '/assets/img/reels/k1-storefront.jpg', css: ['contact.css'],
  ld: { '@context': 'https://schema.org', '@graph': [org, { '@type': 'ContactPage', name: 'Contact Diamond Talk', url: BASE + '/contact/' }] } })}
<body class="bel contact">
${header}
<main class="ct-page">
  <video class="ct-bg" data-src="/assets/video/k1-storefront.mp4" poster="/assets/img/reels/k1-storefront.jpg" muted loop playsinline></video>
  <div class="ct-shade" aria-hidden="true"></div>
  <div class="ct-wrap">
    <div class="ct-side">
      <h1 class="ct-h">Talk to<br>Diamond Talk</h1>
      <dl class="ct-facts"><div><dt>Showroom</dt><dd>Miami, Florida</dd></div><div><dt>Visits</dt><dd>By appointment</dd></div><div><dt>Instagram</dt><dd><a href="https://www.instagram.com/diamondtalkonly/" target="_blank" rel="noopener">@diamondtalkonly</a></dd></div></dl>
    </div>
    <div id="contact-box" class="ct-boite" tabindex="-1" aria-labelledby="ct-titre">
      <div class="ct-haut"><button type="button" class="ct-icone ct-retour cache" aria-label="Back"></button><span class="ct-voiture">Diamond Talk · Miami</span><span class="ct-icone" aria-hidden="true"></span></div>
      <h2 id="ct-titre">Get in touch</h2><div class="ct-corps"></div>
    </div>
  </div>
</main>
<div class="f-pied">${footer}</div>
<script>window.DT_DM = ${JSON.stringify(DM)};</script>
${scripts('contact.js')}
</body>
</html>`;
out('contact', contact);

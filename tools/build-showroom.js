// node tools/build-showroom.js -> showroom/index.html
// Structure = collection-belooussoff.com home: full-screen hero (here a wall of five 9:16 reels shown at their
// own size, sharp and whole, instead of one reel blown up and cropped) + lockup, pinned quote panel,
// then one full-screen card per piece (photo, name, then the film takes the whole card) that opens
// the piece page. Piece data: tools/pieces-data.js.
const fs = require('fs'), path = require('path');
const { ROOT, BASE, DM, esc, roll, plus, header, footer, colmenu, head, scripts } = require('./site-parts');
const { CAT, PIECES } = require('./pieces-data');

const cards = PIECES.map((p, i) => `
    <article class="card" data-piece="${p.id}">
      <picture>
        <source media="(max-aspect-ratio: 1/1)" srcset="/assets/img/tall/${p.id}-${p.poster}.jpg">
        <img class="bg" src="/assets/img/wide/${p.id}-${p.poster}.jpg" alt="${esc(p.name)} by Diamond Talk, ${esc(p.type.toLowerCase())}" loading="${i < 2 ? 'eager' : 'lazy'}">
      </picture>
      <video class="carvid" data-wide="/assets/video/wide/${p.id}.mp4" data-tall="/assets/video/${p.id}.mp4" muted loop playsinline preload="none" aria-hidden="true"></video>
      <div class="heading">
        <span class="yr t-mono">${CAT[p.cat]}</span>
        <div class="block">
          <p class="type t-mono">${esc(p.type)}</p>
          <h3 class="title t-display">${esc(p.name)}</h3>
        </div>
        <span class="ex t-mono">${esc(p.ex)}</span>
      </div>
      <a class="hit" href="/showroom/${p.slug}/" aria-label="See the ${esc(p.name)}"></a>
      <a class="btn t-cta" href="/showroom/${p.slug}/" tabindex="-1">${roll('+ See the piece +')}</a>
    </article>`).join('');

const ld = { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Diamond Talk Showroom', url: BASE + '/showroom/',
  isPartOf: { '@type': 'JewelryStore', name: 'Diamond Talk', url: BASE + '/', address: { '@type': 'PostalAddress', addressLocality: 'Miami', addressRegion: 'FL', addressCountry: 'US' } },
  mainEntity: { '@type': 'ItemList', itemListElement: PIECES.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.name, url: `${BASE}/showroom/${p.slug}/` })) } };

const html = `${head({ title: 'Showroom | Diamond Talk Custom Cuban Links, Pendants &amp; Watches, Miami',
  desc: 'Inside the Diamond Talk showroom: custom Cuban links, emerald pendants, championship rings and iced Rolex and Richard Mille watches, built in Miami. DM to order.',
  canon: '/showroom/', img: '/assets/img/wide/11-championship-ring-c.jpg', ld, css: ['showroom.css'] })}
<body class="bel showroom">
${header}

<main class="sr">
  <div id="stage">
    <section id="hero" aria-label="Diamond Talk showroom">
      <div class="wall" aria-hidden="true">${['10-sculpture-ring', '06-cuban-850-rose', '12-mt5l-pendant', '14-skydweller', '01-mlb-emerald'].map((id, i) => `
        <div class="wall__col${i === 2 ? ' wall__col--c' : ''}"><video data-src="/assets/video/${id}.mp4" poster="/assets/img/pieces/${id}.jpg" muted loop playsinline></video></div>`).join('')}
      </div>
      <div class="lockup">
        <p class="kicker"><span class="mask"><span>Showroom</span></span></p>
        <h1 aria-label="Diamond Talk">${[...'DIAMOND TALK'].map(c => `<span>${c === ' ' ? '&nbsp;' : c}</span>`).join('')}</h1>
      </div>
    </section>

    <section id="quote" aria-label="Diamond Talk">
      <div class="qinner">
        <div class="qlines t-heading"><span class="mask"><span>“ Where diamonds</span></span><span class="mask"><span>speak louder</span></span><span class="mask"><span>than words ”</span></span></div>
        <div class="qsrc t-mono"><span>Diamond Talk</span><span>Miami, Florida</span></div>
      </div>
      <div class="qstats t-mono"><span class="st">Cuban links</span>${plus}<span class="st">Pendants &amp; rings</span>${plus}<span class="st">Iced watches</span></div>
      <a class="qbtn t-cta" href="${DM}" target="_blank" rel="noopener">${roll('DM to order')}</a>
      <div class="jheading" aria-hidden="true">
        <h2 class="t-heading">The pieces</h2>
        <p class="sub t-mono">Sixteen builds, straight off the Diamond Talk feed</p>
      </div>
    </section>
  </div>

  <h2 class="sr-only">The pieces</h2>
  <div id="cards">${cards}
  </div>

  <section id="contact" class="sr-cta" aria-labelledby="cta-title">
    <p class="t-mono sr-cta__kick">Custom orders and serious inquiries</p>
    <h2 id="cta-title" class="t-heading">See one you like?<br>Send it to us.</h2>
    <p class="t-mono sr-cta__sub">Screenshot a piece, send the idea, or tell us the budget. We reply on Instagram.</p>
    <a class="sr-cta__btn t-cta" href="${DM}" target="_blank" rel="noopener">${roll('+ DM to order +')}</a>
  </section>
</main>

${footer}
${colmenu}
${scripts('showroom.js')}
</body>
</html>
`;
fs.mkdirSync(path.join(ROOT, 'showroom'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'showroom', 'index.html'), html);
console.log('showroom/index.html', html.length, 'bytes,', PIECES.length, 'cards');

// node tools/build-showroom.js -> showroom/index.html
// Structure = collection-belooussoff.com home (hero video + lockup, pinned quote panel, sandwich cards, horizontal collection).
// Piece names/specs come from Diamond Talk's own captions (same data as the v1 site.js).
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const BASE = 'https://diamond-talk.traviskenlocean1.workers.dev';
const DM = 'https://ig.me/m/diamondtalkonly';

const CAT = { chains: 'Chains', pendants: 'Pendants', bracelets: 'Bracelets', rings: 'Rings', watches: 'Watches' };
const PIECES = [
  { id: '13-daydate-black', cat: 'watches', name: 'Day-Date 40', type: 'Yellow gold Presidential, black stick dial', ex: 'Ref. 228235' },
  { id: '01-mlb-emerald', cat: 'pendants', name: 'MLB Emerald Piece', type: 'Emerald and marquise, for @top_dripper', ex: 'Custom pendant' },
  { id: '06-cuban-850-rose', cat: 'chains', name: '850 Gram Rose Cuban', type: 'Every stone VS1, EF color', ex: 'Mosaic setting' },
  { id: '12-mt5l-pendant', cat: 'pendants', name: 'MT5L Pendant', type: '4 inch, all fancy shapes', ex: '5D build' },
  { id: '14-skydweller', cat: 'watches', name: 'Sky-Dweller', type: 'Rose gold on Jubilee, blue dial', ex: 'Rolex' },
  { id: '10-sculpture-ring', cat: 'rings', name: 'Sculpture Ring', type: '2 inch, 3D sculpted for Doughboyz', ex: 'Rose + white gold' },
  { id: '08-og-pave-bracelet', cat: 'bracelets', name: 'OG Pave Bracelet', type: 'Full VVS, EF color', ex: 'Custom lock' },
  { id: '03-lamar-gq', cat: 'pendants', name: 'Lamar Jackson x GQ', type: 'Worn by the NFL MVP, seen in GQ', ex: 'Custom pendant' },
  { id: '07-tennis', cat: 'chains', name: 'Tennis Chains', type: '1 carat each stone, VVS1 E', ex: 'For @faybo1804' },
  { id: '16-hearts-pairs', cat: 'pendants', name: 'Hearts & Pears', type: 'One of one, for the hometeam', ex: '1 / 1' },
  { id: '15-rm011', cat: 'watches', name: 'RM 011 Red Kite', type: 'Richard Mille, limited to 30 pieces', ex: 'Limited' },
  { id: '05-cuban-850-bussdown', cat: 'chains', name: 'Bussdown Cuban', type: 'With a custom Guwop lock', ex: '850 g' },
  { id: '09-mosaic-bracelets', cat: 'bracelets', name: 'Mosaic Bracelets', type: '250 grams each, invisible lock', ex: 'Full mosaic' },
  { id: '04-cuban-1100', cat: 'chains', name: '1100 Gram Cuban', type: 'Custom white lock set in emeralds', ex: '14K rose gold' },
  { id: '02-yak-did', cat: 'chains', name: 'Yak Did Chains', type: 'Worn by Kodak Black', ex: 'Chains + pendant' },
  { id: '11-championship-ring', cat: 'rings', name: 'Championship Ring', type: 'Go big or go home', ex: 'Baguette + round' },
];
const TILES = [
  ['chains-05', 'Cuban link', 'Chains'], ['pendants-06', 'Skull pendant', 'Pendants'], ['watches-02', 'Rolex Day-Date', 'Watches'],
  ['rings-04', 'Custom ring', 'Rings'], ['chains-01', 'Tennis chain', 'Chains'], ['pendants-07', 'Name pendant', 'Pendants'],
  ['watches-09', 'Audemars Piguet', 'Watches'], ['bracelets-03', 'Rose Cuban bracelet', 'Bracelets'], ['pendants-03', 'Number pendant', 'Pendants'],
  ['watches-05', 'Rolex Day-Date', 'Watches'], ['rings-01', 'Initial ring', 'Rings'], ['chains-07', 'Rose Cuban', 'Chains'],
  ['watches-19', 'Patek Philippe', 'Watches'], ['pendants-09', 'Triangle pendant', 'Pendants'], ['chains-13', 'Solid Cuban', 'Chains'],
  ['watches-21', 'Iced chronograph', 'Watches'],
];

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const plus = `<svg class="sep" viewBox="0 0 12 12" aria-hidden="true"><path d="M6.5 4.07A2.6 2.6 0 0 1 7.93 5.5H12v1H7.93A2.6 2.6 0 0 1 6.5 7.93V12h-1V7.93A2.6 2.6 0 0 1 4.07 6.5H0v-1h4.07A2.6 2.6 0 0 1 5.5 4.07V0h1z" fill="currentColor"/></svg>`;
const roll = t => `<span class="roll"><span class="rin"><span class="plusw">${t}</span><span class="plusw" aria-hidden="true">${t}</span></span></span>`;
const nav = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const header = nav.slice(nav.indexOf('<header class="app-nav">'), nav.indexOf('</header>') + 9).replace('href="#contact" class="app-link app-nav__link"', 'href="#contact" class="app-link app-nav__link"');
const footer = nav.slice(nav.indexOf('<footer class="app-footer">'), nav.indexOf('</footer>') + 9);

const cards = PIECES.map((p, i) => `
    <article class="card" data-piece="${p.id}">
      <img class="bg" src="/assets/img/pieces/${p.id}-amb.jpg" alt="" loading="lazy">
      <div class="heading">
        <span class="yr t-mono">${CAT[p.cat]}</span>
        <div class="block">
          <p class="type t-mono">${esc(p.type)}</p>
          <h3 class="title t-display">${esc(p.name)}</h3>
        </div>
        <span class="ex t-mono">${esc(p.ex)}</span>
      </div>
      <img class="fg" src="/assets/img/pieces/${p.id}.jpg" alt="${esc(p.name)} by Diamond Talk, ${esc(p.type.toLowerCase())}" loading="${i < 2 ? 'eager' : 'lazy'}">
      <video class="carvid" data-src="/assets/video/${p.id}.mp4" poster="/assets/img/pieces/${p.id}.jpg" muted loop playsinline preload="none" aria-hidden="true"></video>
      <a class="btn t-cta" href="${DM}" target="_blank" rel="noopener">${roll('+ DM about this piece +')}</a>
    </article>`).join('');

const tiles = TILES.map(([f, nm, meta], i) => `
          <figure class="tile">
            <div class="imgw"><img src="/assets/img/tiles/${f}.jpg" alt="${esc(nm)} by Diamond Talk" loading="lazy"></div>
            <figcaption class="cap"><span class="nm">${esc(nm)}</span><span class="meta t-mono"><span>${meta}</span><span>·</span><span>No. ${String(i + 1).padStart(2, '0')}</span></span></figcaption>
          </figure>`).join('');

const ld = { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Diamond Talk Showroom', url: BASE + '/showroom/',
  isPartOf: { '@type': 'JewelryStore', name: 'Diamond Talk', url: BASE + '/', address: { '@type': 'PostalAddress', addressLocality: 'Miami', addressRegion: 'FL', addressCountry: 'US' } },
  mainEntity: { '@type': 'ItemList', itemListElement: PIECES.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.name, image: `${BASE}/assets/img/pieces/${p.id}.jpg` })) } };

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Showroom | Diamond Talk Custom Cuban Links, Pendants &amp; Watches, Miami</title>
<meta name="description" content="Inside the Diamond Talk showroom: custom Cuban links, emerald pendants, championship rings and iced Rolex, Audemars Piguet and Richard Mille watches, built in Miami. DM to order.">
<link rel="canonical" href="${BASE}/showroom/">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#000000">
<meta property="og:type" content="website">
<meta property="og:title" content="The Diamond Talk Showroom">
<meta property="og:description" content="One-of-none custom jewelry and iced watches out of Miami, FL.">
<meta property="og:image" content="${BASE}/assets/img/pieces/11-championship-ring.jpg">
<meta property="og:url" content="${BASE}/showroom/">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/img/dt-mark.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&family=Geist+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/css/home.css">
<link rel="stylesheet" href="/assets/css/brand.css">
<link rel="stylesheet" href="/assets/css/showroom.css">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body class="showroom">
${header}

<main class="sr">
  <div id="stage">
    <section id="hero" aria-label="Diamond Talk showroom">
      <video src="/assets/video/11-championship-ring.mp4" poster="/assets/img/pieces/11-championship-ring.jpg" muted loop playsinline autoplay aria-hidden="true"></video>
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

  <section id="collection" aria-labelledby="collection-title">
    <div class="chead">
      <h2 id="collection-title" class="t-heading"><span class="mask"><span>In the case</span></span></h2>
      <p class="sub t-mono">Chains, pendants, rings and watches.
Ask about anything you see.</p>
    </div>
    <div class="cwrap">
      <div class="track">${tiles}
      </div>
    </div>
  </section>

  <section id="contact" class="sr-cta" aria-labelledby="cta-title">
    <p class="t-mono sr-cta__kick">Custom orders and serious inquiries</p>
    <h2 id="cta-title" class="t-heading">See one you like?<br>Send it to us.</h2>
    <p class="t-mono sr-cta__sub">Screenshot a piece, send the idea, or tell us the budget. We reply on Instagram.</p>
    <a class="sr-cta__btn t-cta" href="${DM}" target="_blank" rel="noopener">${roll('+ DM to order +')}</a>
  </section>
</main>

${footer}

<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js"></script>
<script src="/assets/js/showroom.js"></script>
</body>
</html>
`;
fs.mkdirSync(path.join(ROOT, 'showroom'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'showroom', 'index.html'), html);
console.log('showroom/index.html', html.length, 'bytes,', PIECES.length, 'cards,', TILES.length, 'tiles');

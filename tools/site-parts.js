// Shared pieces of the Belooussoff-based pages (showroom + piece pages):
// head, the site header (+ a Collection button like their header), their
// #colmenu overlay listing every piece, and the footer.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const BASE = 'https://diamond-talk.traviskenlocean1.workers.dev';
const DM = 'https://ig.me/m/diamondtalkonly';
const { PIECES } = require('./pieces-data');

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const roll = t => `<span class="roll"><span class="rin"><span class="plusw">${t}</span><span class="plusw" aria-hidden="true">${t}</span></span></span>`;
const plus = `<svg class="sep" viewBox="0 0 12 12" aria-hidden="true"><path d="M6.5 4.07A2.6 2.6 0 0 1 7.93 5.5H12v1H7.93A2.6 2.6 0 0 1 6.5 7.93V12h-1V7.93A2.6 2.6 0 0 1 4.07 6.5H0v-1h4.07A2.6 2.6 0 0 1 5.5 4.07V0h1z" fill="currentColor"/></svg>`;

const home = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const header = home.slice(home.indexOf('<header class="app-nav">'), home.indexOf('</header>') + 9)
  .replace('<div class="app-nav__right">', '<div class="app-nav__right">\n      <button type="button" class="app-link app-nav__col" id="btn-colmenu" aria-controls="colmenu" aria-expanded="false" data-roll>Collection</button>')
  .replace('href="#contact" class="app-link app-nav__link"', 'href="/#contact" class="app-link app-nav__link"');
const footer = home.slice(home.indexOf('<footer class="app-footer">'), home.indexOf('</footer>') + 9);

const colmenu = `
<div id="colmenu" role="dialog" aria-modal="true" aria-label="The collection">
  <div class="cm-top">
    <span class="t-mono cm-count">${PIECES.length} pieces</span>
    <a class="cm-logo" href="/" aria-label="Diamond Talk, home"><img src="/assets/img/dt-mark.svg" width="40" height="22" alt=""></a>
    <button class="close" id="colmenu-close" type="button" aria-label="Close the collection"><svg viewBox="0 0 15 15" aria-hidden="true"><path d="M1 1l13 13M14 1L1 14" stroke="currentColor" stroke-width="1.3"/></svg></button>
  </div>
  <div class="cm-col">
    <nav class="cm-links t-cta" aria-label="Site">
      <a class="cm-link" href="/showroom/">${plus}<span>The showroom</span>${plus}</a>
      <a class="cm-link" href="/custom/">${plus}<span>Custom</span>${plus}</a>
      <a class="cm-link" href="/family/">${plus}<span>Family</span>${plus}</a>
      <a class="cm-link" href="${DM}" target="_blank" rel="noopener">${plus}<span>DM to order</span>${plus}</a>
    </nav>
    <div class="cm-cars">${PIECES.map(p => `
      <a class="cm-card" href="/showroom/${p.slug}/"><img src="/assets/img/wide/${p.id}-${p.poster}.jpg" alt="" loading="lazy"><span class="cnm">${esc(p.name)}</span></a>`).join('')}
    </div>
  </div>
</div>`;

const head = ({ title, desc, canon, img, ld, css }) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${BASE}${canon}">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#000000">
<meta property="og:type" content="website">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${BASE}${img}">
<meta property="og:url" content="${BASE}${canon}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/img/dt-mark.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Krona+One&family=Inter:wght@400;500;600;700;800&family=Geist+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/css/home.css">
<link rel="stylesheet" href="/assets/css/brand.css">
<link rel="stylesheet" href="/assets/css/bel.css">
${css.map(c => `<link rel="stylesheet" href="/assets/css/${c}">`).join('\n')}
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>`;

const scripts = js => `
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js"></script>
<script src="/assets/js/bel.js"></script>
<script src="/assets/js/${js}"></script>`;

module.exports = { ROOT, BASE, DM, esc, roll, plus, header, footer, colmenu, head, scripts };

// Shared pieces of the Belooussoff-based pages (showroom + piece pages):
// head, the site header and the footer.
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
  ;
const footer = home.slice(home.indexOf('<footer class="app-footer">'), home.indexOf('</footer>') + 9);

const colmenu = ''; // the Collection overlay was removed 12-12 (Travis: take it off)

const head = ({ title, desc, canon, img, ld, css }) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${BASE}${canon}">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#ffffff">
<meta property="og:type" content="website">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${BASE}${img}">
<meta property="og:url" content="${BASE}${canon}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/img/dt-mark.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600&family=Archivo:wdth,wght@100..125,400..600&family=Bodoni+Moda:opsz,wght@6..96,400..600&family=Libre+Caslon+Display&family=Jost:wght@400;500&family=Inter:wght@600;700&display=swap" rel="stylesheet">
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

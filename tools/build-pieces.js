// node tools/build-pieces.js -> showroom/<slug>/index.html, one page per piece.
// Structure = collection-belooussoff.com car page (references/src/bel-mylord/rendered.html):
// #f-hero film + lockup bottom-left + metas -> three annotated full-screen photos (leader line)
// -> #f-gal "the detail" -> #f-recit story with chapter index -> #f-outro parallax statement
// -> #f-acq order form -> #f-next next piece. Sections stack (sticky) like theirs.
const fs = require('fs'), path = require('path');
const { ROOT, BASE, DM, esc, roll, header, footer, colmenu, head, scripts } = require('./site-parts');
const { CAT, PIECES, NOTE_LAYOUT } = require('./pieces-data');

const slugify = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// letters wrapped per word, so a long name wraps between words on a phone, never mid-word
const letters = s => s.split(' ').map(w => `<span class="w">${[...w].map(c => `<span>${esc(c)}</span>`).join('')}</span>`).join('<span class="sp"> </span>');

PIECES.forEach((p, n) => {
  const next = PIECES[(n + 1) % PIECES.length];
  const abc = ['a', 'b', 'c'];
  const notes = p.notes.map(([k, v], i) => { const L = NOTE_LAYOUT[i]; return `
	<section class="sec dark photo${L.style.startsWith('right') ? ' r' : ''}" data-photo data-target="${L.target}">
		<div class="frame"><picture><source media="(max-aspect-ratio: 1/1)" srcset="/assets/img/tall/${p.id}-${abc[i]}.jpg"><img src="/assets/img/wide/${p.id}-${abc[i]}.jpg" alt="${esc(p.name)}, ${esc(k.toLowerCase())}" loading="lazy"></picture></div>
		<svg class="leader" aria-hidden="true"><line x1="0" y1="0" x2="0" y2="0"/></svg>
		<span class="tick"></span>
		<div class="annot" style="${L.style}">
			<h2 class="k">${esc(k)}</h2>
			<p class="v">${esc(v)}</p>
			<span class="dot"${L.dot ? ` style="${L.dot}"` : ''}></span>
		</div>
	</section>`; }).join('');

  const chapters = p.chapters.map(([h]) => [h, slugify(h)]);
  const ld = { '@context': 'https://schema.org', '@type': 'Product', name: `${p.name} by Diamond Talk`, description: p.intro,
    image: [`${BASE}/assets/img/wide/${p.id}-a.jpg`, `${BASE}/assets/img/wide/${p.id}-b.jpg`, `${BASE}/assets/img/wide/${p.id}-c.jpg`],
    category: CAT[p.cat], brand: { '@type': 'Brand', name: 'Diamond Talk' }, url: `${BASE}/showroom/${p.slug}/`,
    isRelatedTo: { '@type': 'JewelryStore', name: 'Diamond Talk', address: { '@type': 'PostalAddress', addressLocality: 'Miami', addressRegion: 'FL', addressCountry: 'US' } } };

  const html = `${head({ title: `${esc(p.name)} | Diamond Talk Showroom, Miami`,
    desc: `${p.name} by Diamond Talk: ${p.type}. ${p.intro.split('. ')[0]}. Custom jewelry and watches out of Miami, DM to order.`,
    canon: `/showroom/${p.slug}/`, img: `/assets/img/wide/${p.id}-${p.poster}.jpg`, ld, css: ['piece.css'] })}
<body class="bel piece">
${header}

<main>
	<!-- 1. HERO -->
	<section class="sec" id="f-hero">
		<div class="ph"><video data-wide="/assets/video/wide/${p.id}.mp4" data-tall="/assets/video/${p.id}.mp4" poster="/assets/img/wide/${p.id}-${p.poster}.jpg" muted loop playsinline autoplay aria-label="${esc(p.name)} by Diamond Talk, in motion"></video></div>
		<div class="metas side t-mono"><span class="m">${esc(p.side[0])}</span><span class="m">${esc(p.side[1])}</span></div>
		<div class="lockup">
			<p class="sur t-mono">${esc(p.sur)}</p>
			<h1 class="t-display" aria-label="${esc(p.name)}">${letters(p.name)}</h1>
		</div>
		<div class="metas bot t-mono">
			<span class="m">${esc(p.bot[0])}</span>
			<a class="acq m t-cta" href="#f-acq">${roll('+ Order yours +')}</a>
			<span class="m">${esc(p.bot[1])}</span>
		</div>
		<button class="f-down" type="button" aria-label="Scroll to the piece"><svg viewBox="0 0 16 30" aria-hidden="true" focusable="false"><path d="M8 0v28M1 21l7 7 7-7"></path></svg></button>
	</section>
${notes}
	<!-- THE DETAIL -->
	<section class="sec light" id="f-gal">
		<h2 class="gtitle t-heading"><span class="mask"><span>The detail</span></span></h2>
		<div class="row">${p.gal.map((c, i) => `
			<figure><div class="imgw"><img src="/assets/img/detail/${p.id}-${i + 1}.jpg" alt="${esc(p.name)}, ${esc(c.toLowerCase())}" loading="lazy"></div><figcaption>${esc(c)}</figcaption></figure>`).join('')}
		</div>
	</section>
	<!-- STORY -->
	<section id="f-recit">
		<div class="wrap">
			<p class="lede t-heading"><span class="mask"><span>${esc(p.lede[0])}</span></span><span class="mask"><span>${esc(p.lede[1])}</span></span></p>
			<div class="intro"><div class="tx"><p>${esc(p.intro)}</p></div></div>
			<div class="corps">
				<nav class="idx" aria-label="Chapters">
					<ol>${chapters.map(([h, id]) => `
						<li><a href="#${id}">${esc(h)}</a></li>`).join('')}
					</ol>
				</nav>
				<div class="chapitres">${p.chapters.map(([h, ps], i) => `
					<div class="blk" id="${chapters[i][1]}">
						<h2 class="t-heading">${esc(h)}</h2>
						<div class="tx">${ps.map(t => `<p>${esc(t)}</p>`).join('')}</div>
					</div>`).join('')}
				</div>
			</div>
		</div>
	</section>
	<!-- OUTRO PARALLAX -->
	<section id="f-outro">
		<div class="stage">
			<picture><source media="(max-aspect-ratio: 1/1)" srcset="/assets/img/tall/${p.id}-${p.poster}.jpg"><img src="/assets/img/wide/${p.id}-${p.poster}.jpg" alt="${esc(p.name)} by Diamond Talk" loading="lazy"></picture>
			<div class="layers">
				<h2 class="quest t-heading">${esc(p.quest)} <em>${esc(p.questEm)}</em></h2>
				<h2 class="dossier t-heading">Every piece starts in the DMs. <em>Send yours.</em></h2>
				<div class="acqrow t-cta"><a href="#f-acq">${roll('+ Order yours +')}</a></div>
			</div>
		</div>
	</section>
	<!-- ORDER (their acquire form; it writes the DM for you) -->
	<section id="f-acq">
		<div class="acq">
			<div class="acq-left">
				<h2 class="t-heading">Order</h2>
				<p class="acq-lede">Pieces like this are built, not pulled off a shelf.</p>
				<p class="acq-copy t-mono">Fill this in and we write the DM for you. It copies to your clipboard and opens Diamond Talk on Instagram, so all you do is paste and send.</p>
			</div>
			<form class="acq-form" novalidate>
				<div class="f2">
					<div class="field"><label for="acq-name">Name</label><input id="acq-name" name="name" type="text" autocomplete="name" required></div>
					<div class="field"><label for="acq-ig">Instagram</label><input id="acq-ig" name="ig" type="text" autocomplete="off" placeholder="@"></div>
				</div>
				<div class="f2">
					<div class="field"><label for="acq-who">You are</label>
						<select id="acq-who" name="who" required><option value="" selected disabled hidden></option><option>Buying for myself</option><option>Buying a gift</option><option>An artist or a team</option><option>Something else</option></select></div>
					<div class="field"><label for="acq-city">City</label><input id="acq-city" name="city" type="text" autocomplete="address-level2"></div>
				</div>
				<div class="f2">
					<div class="field"><label for="acq-budget">Budget</label>
						<select id="acq-budget" name="budget"><option value="" selected disabled hidden></option><option>Under $5,000</option><option>$5,000 to $15,000</option><option>$15,000 to $50,000</option><option>$50,000 and up</option><option>Not sure yet</option></select></div>
					<div class="field"><label for="acq-piece">Piece</label>
						<select id="acq-piece" name="piece"><option>Something new</option>${PIECES.map(q => `<option${q.id === p.id ? ' selected' : ''}>${esc(q.name)}</option>`).join('')}</select></div>
				</div>
				<div class="field"><label for="acq-idea">Your idea</label><textarea id="acq-idea" name="idea" rows="1" required></textarea></div>
				<button type="submit" class="acq-submit t-cta">${roll('+ Write my DM +')}</button>
				<p class="acq-note t-mono" id="acq-note" aria-live="polite"></p>
			</form>
		</div>
	</section>
	<!-- NEXT PIECE -->
	<section class="sec" id="f-next">
		<a href="/showroom/${next.slug}/" aria-label="Next piece: ${esc(next.name)}">
			<picture><source media="(max-aspect-ratio: 1/1)" srcset="/assets/img/tall/${next.id}-${next.poster}.jpg"><img class="bg" src="/assets/img/wide/${next.id}-${next.poster}.jpg" alt="" loading="lazy"></picture>
			<div class="row">
				<span class="kick t-mono">Next piece</span>
				<h2 class="nm t-display">${esc(next.name)}</h2>
				<span class="yr t-mono">${CAT[next.cat]}</span>
			</div>
		</a>
	</section>
</main>
<div class="f-pied">${footer}</div>
${colmenu}
<script>window.DT_DM=${JSON.stringify(DM)}</script>
${scripts('piece.js')}
</body>
</html>
`;
  const dir = path.join(ROOT, 'showroom', p.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
});
console.log(PIECES.length, 'piece pages ->', PIECES.map(p => '/showroom/' + p.slug + '/').join(' '));

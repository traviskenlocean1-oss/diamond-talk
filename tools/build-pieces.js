// node tools/build-pieces.js -> showroom/<slug>/index.html, one page per piece.
// Structure = collection-belooussoff.com car page (references/src/bel-mylord/rendered.html):
// #f-hero film + lockup bottom-left + metas -> 80k.ch spec cards (references/src/80k-detail: specifications /
// equipment / history, here specs / details / ordering) -> one annotated full-screen photo (leader line) ->
// #f-recit story with chapter index -> #f-outro parallax statement -> #f-acq order form -> 80k "More exceptions"
// cards (other pieces, so the page is not the same pictures over and over) -> #f-next next piece.
const fs = require('fs'), path = require('path');
const { ROOT, BASE, DM, esc, roll, header, footer, colmenu, head, scripts } = require('./site-parts');
const { CAT, PIECES, NOTE_LAYOUT } = require('./pieces-data');

const slugify = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// letters wrapped per word, so a long name wraps between words on a phone, never mid-word
const letters = s => s.split(' ').map(w => `<span class="w">${[...w].map(c => `<span>${esc(c)}</span>`).join('')}</span>`).join('<span class="sp"> </span>');

PIECES.forEach((p, n) => {
  const next = PIECES[(n + 1) % PIECES.length];
  const abc = ['a', 'b', 'c'];
  // three different moments per page: hero = poster, annotated photo = rest[0], outro = rest[1]
  const rest = abc.filter(x => x !== p.poster), still = rest[0], outro = rest[1];
  const alt = q => abc.filter(x => x !== q.poster)[1]; // other-card frame, never the showroom card's poster
  const [k0, v0] = p.notes[0], L = NOTE_LAYOUT[0];
  const photo = `
	<section class="sec dark photo" data-photo data-target="${L.target}">
		<div class="frame"><picture><source media="(max-aspect-ratio: 1/1)" srcset="/assets/img/tall/${p.id}-${still}.jpg"><img src="/assets/img/wide/${p.id}-${still}.jpg" alt="${esc(p.name)}, ${esc(k0.toLowerCase())}" loading="lazy"></picture></div>
		<svg class="leader" aria-hidden="true"><line x1="0" y1="0" x2="0" y2="0"/></svg>
		<span class="tick"></span>
		<div class="annot" style="${L.style}">
			<h2 class="k">${esc(k0)}</h2>
			<p class="v">${esc(v0)}</p>
			<span class="dot"></span>
		</div>
	</section>`;
  const specRows = [['Category', CAT[p.cat]], ['Piece', p.sur], ['Build', p.bot[0]], ['Signature', p.bot[1]], ['Finish', p.ex], ['Made in', 'Miami, Florida']].filter(([, d], i, all) => all.findIndex(([, x]) => x === d) === i);
  const icon = d => `<svg class="spec-icon" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const specs = `
	<section class="specs" id="details" aria-label="The piece">
		<div class="spec-cards">
			<article class="spec-card"><span class="spec-num">01</span>${icon('<path d="M6 3h12l3 5-9 13L3 8z"/><path d="M3 8h18M9 3l3 5 3-5M12 8v13"/>')}
				<p class="spec-lead"><strong>Specifications.</strong> ${esc(p.type)}.</p>
				<dl>${specRows.map(([t, d]) => `<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl></article>
			<article class="spec-card"><span class="spec-num">02</span>${icon('<circle cx="11" cy="11" r="6.5"/><path d="m16 16 5 5"/>')}
				<p class="spec-lead"><strong>Up close.</strong> What to look at when it is in your hand.</p>
				<ul>${p.notes.map(([t, d]) => `<li><b>${esc(t)}.</b> ${esc(d.split('. ')[0].replace(/\.$/, ''))}.</li>`).join('')}</ul></article>
			<article class="spec-card"><span class="spec-num">03</span>${icon('<path d="M4 5h16v11H8l-4 4z"/>')}
				<p class="spec-lead"><strong>Ordering.</strong> Built to order in Miami.</p>
				<p class="spec-small">Price and timing depend on the stones, the gold and the size. DM @diamondtalkonly with this piece, your size and your budget, and you get a straight answer.</p>
				<a class="spec-btn t-cta" href="#f-acq">${roll('+ Order yours +')}</a></article>
		</div>
	</section>`;
  // 80k "More exceptions": same category first, then the best known pieces
  const more = [...PIECES.filter(q => q.cat === p.cat && q !== p), ...PIECES.filter(q => q.cat !== p.cat)].slice(0, 3);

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
${specs}
${photo}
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
			<picture><source media="(max-aspect-ratio: 1/1)" srcset="/assets/img/tall/${p.id}-${outro}.jpg"><img src="/assets/img/wide/${p.id}-${outro}.jpg" alt="${esc(p.name)} by Diamond Talk" loading="lazy"></picture>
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
	<!-- MORE PIECES (80k others-section) -->
	<section class="others" aria-labelledby="others-title">
		<div class="section-top t-mono"><span>More from the showroom</span><span>Diamond Talk · Miami</span></div>
		<div class="others-heading"><h2 id="others-title" class="t-heading">More pieces.</h2><a class="t-cta" href="/showroom/">${roll('+ The whole showroom +')}</a></div>
		<div class="other-grid">${more.map(q => `
			<article class="other-card">
				<div class="other-photo"><img src="/assets/img/wide/${q.id}-${alt(q)}.jpg" alt="${esc(q.name)} by Diamond Talk" loading="lazy"></div>
				<div class="other-body">
					<h3><a class="card-link" href="/showroom/${q.slug}/">${esc(q.name)}</a></h3>
					<p class="other-sub t-mono">${esc(q.type)}</p>
					<dl><div><dd>${CAT[q.cat]}</dd><dt>Category</dt></div><div><dd>${esc(q.bot[0])}</dd><dt>Build</dt></div><div><dd>${esc(q.ex)}</dd><dt>Finish</dt></div></dl>
					<span class="other-go t-cta">See the piece →</span>
				</div>
			</article>`).join('')}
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

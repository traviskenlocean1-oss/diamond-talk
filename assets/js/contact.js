/* /contact/ = 80k.ch contact.js: 1. two tiles (send a DM / book a visit), 2. a message already
   written, or a day + hour picker (6 days a screen, 4 screens, Sundays skipped), 3. done. Same box
   size at every step, soft fade between steps. Nothing is sent from the page: the message is
   copied and the Diamond Talk DM opens. */
(() => {
  const box = document.getElementById('contact-box'); if (!box) return;
  const bg = document.querySelector('.ct-bg'); if (bg) { bg.src = bg.dataset.src; bg.play().catch(() => {}); }
  const SVG = s => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">`;
  const I = {
    envoyer: '<path d="M21 3 10 14"/><path d="m21 3-7 18-4-8-8-4z"/>',
    agenda: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    retour: '<path d="m15 18-6-6 6-6"/>', suivant: '<path d="m9 18 6-6-6-6"/>',
  };
  const ico = (k, s = 22) => SVG(s) + I[k] + '</svg>';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const HEURES = [11, 12, 13, 14, 15, 16, 17, 18], PAR_PAGE = 6, PAGES = 4;
  const $ = s => box.querySelector(s);
  $('.ct-retour').innerHTML = ico('retour', 20);
  let st = {};

  const choix = opts => `<div class="ct-choix">${opts.map(([v, txt, k]) => `<button type="button" class="ct-tuile" data-v="${v}">${ico(k)}<span>${txt}</span></button>`).join('')}</div>`;
  function jours() { const out = [], d = new Date(); d.setHours(12, 0, 0, 0); while (out.length < PAR_PAGE * PAGES) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0) out.push(new Date(d)); } return out; }
  function pageJours(sens) {
    const fj = new Intl.DateTimeFormat('en', { weekday: 'short' }), fm = new Intl.DateTimeFormat('en', { month: 'long' });
    const liste = jours().slice(st.page * PAR_PAGE, (st.page + 1) * PAR_PAGE), b = $('.ct-jours');
    $('.ct-mois').textContent = [...new Set(liste.map(d => fm.format(d)))].join(' · ');
    b.innerHTML = liste.map(d => `<label class="ct-puce"><input type="radio" name="jour" value="${d.toISOString()}"${st.jour === d.toISOString() ? ' checked' : ''}><span><small>${esc(fj.format(d))}</small>${d.getDate()}</span></label>`).join('');
    $('.ct-prec').disabled = st.page === 0; $('.ct-suiv').disabled = st.page === PAGES - 1;
    if (sens) { b.classList.remove('ct-pas', 'ct-pas-g'); void b.offsetWidth; b.classList.add(sens > 0 ? 'ct-pas' : 'ct-pas-g'); }
  }
  const igField = `<label class="ct-champ"><span>Your Instagram</span><input name="ig" autocomplete="username" placeholder="@" autocapitalize="off"></label><p class="ct-erreur" hidden>Add your Instagram so we know who it is</p>`;

  function rendre(n) {
    st.etape = n; const corps = $('.ct-corps');
    $('.ct-retour').classList.toggle('cache', n !== 2);
    if (n === 1) {
      $('#ct-titre').textContent = 'Get in touch';
      corps.innerHTML = `<p class="ct-intro">Every piece starts in the DMs. Send the idea, or pick a time to come see the pieces in person. A real person answers.</p>`
        + choix([['dm', 'Send a DM', 'envoyer'], ['visit', 'Book a visit', 'agenda']]);
    } else if (n === 2 && st.par === 'visit') {
      $('#ct-titre').textContent = 'Pick a time';
      st.page = 0; st.jour = null; st.heure = null;
      const fh = new Intl.DateTimeFormat('en', { hour: 'numeric' }), h0 = new Date(); h0.setMinutes(0, 0, 0);
      corps.innerHTML = `<form class="ct-form" novalidate><fieldset class="ct-quand"><legend class="sr-only">Day</legend>`
        + `<label class="ct-puce ct-vite"><input type="radio" name="jour" value="vite"><span>As soon as possible</span></label>`
        + `<div class="ct-nav-jours"><span class="ct-mois"></span><button type="button" class="ct-icone ct-prec" aria-label="Earlier days">${ico('retour', 20)}</button><button type="button" class="ct-icone ct-suiv" aria-label="Later days">${ico('suivant', 20)}</button></div>`
        + `<div class="ct-puces ct-jours"></div></fieldset>`
        + `<fieldset class="ct-puces ct-heures" hidden><legend class="sr-only">Hour</legend>${HEURES.map(h => `<label class="ct-puce"><input type="radio" name="heure" value="${h}"><span>${esc(fh.format(h0.setHours(h)))}</span></label>`).join('')}</fieldset>`
        + `<div class="ct-fin" hidden>${igField}<button type="submit" class="ct-envoyer">Request the visit</button></div></form>`;
      pageJours();
    } else if (n === 2) {
      $('#ct-titre').textContent = 'Your message';
      corps.innerHTML = `<form class="ct-form" novalidate><label class="ct-champ"><span>Message</span><textarea name="msg" rows="7"></textarea></label>${igField}<button type="submit" class="ct-envoyer">Open the DM</button></form>`;
      $('textarea').value = 'Hi Diamond Talk,\n\nI want a custom piece. Here is the idea:\n\n';
    } else {
      $('#ct-titre').textContent = st.par === 'visit' ? 'Visit request ready' : 'Message ready';
      corps.innerHTML = `<p class="ct-done">${st.copied ? 'Your message is copied.\nPaste it in the Diamond Talk DM that just opened.' : 'The Diamond Talk DM just opened.\nSend us your message there.'}</p><button type="button" class="ct-envoyer ct-ok">Done</button>`;
    }
    [corps, $('#ct-titre')].forEach(el => { el.classList.remove('ct-fondu'); void el.offsetWidth; el.classList.add('ct-fondu'); });
  }

  box.addEventListener('click', e => {
    if (e.target.closest('.ct-ok')) return rendre(1);
    if (e.target.closest('.ct-retour')) return rendre(st.etape - 1);
    const fl = e.target.closest('.ct-prec, .ct-suiv');
    if (fl) { if (!fl.disabled) { const s = fl.classList.contains('ct-suiv') ? 1 : -1; st.page += s; pageJours(s); } return; }
    const t = e.target.closest('.ct-tuile'); if (!t) return;
    st.par = t.dataset.v; rendre(2);
  });
  const montrer = (el, oui) => { if (el.hidden !== !oui) { el.hidden = !oui; if (oui) el.scrollIntoView({ block: 'nearest' }); } };
  box.addEventListener('change', e => {
    const h = $('.ct-heures'), f = $('.ct-fin'); if (!h || !f) return;
    if (e.target.name === 'jour') {
      st.jour = e.target.value;
      if (st.jour === 'vite') { st.heure = null; h.querySelectorAll('input').forEach(i => { i.checked = false; }); }
      montrer(h, st.jour !== 'vite'); montrer(f, st.jour === 'vite' || st.heure !== null);
    }
    if (e.target.name === 'heure') { st.heure = e.target.value; montrer(f, true); }
  });
  box.addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target, ig = f.ig, err = f.querySelector('.ct-erreur'), ok = ig.value.replace(/^@/, '').trim().length >= 2;
    err.hidden = ok; ig.setAttribute('aria-invalid', String(!ok)); if (!ok) return ig.focus();
    const who = '@' + ig.value.trim().replace(/^@/, '');
    let msg;
    if (st.par === 'visit') {
      let when = 'as soon as possible';
      if (st.jour !== 'vite') { const d = new Date(st.jour); d.setHours(+st.heure, 0, 0, 0); when = new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric' }).format(d); }
      msg = `Hi Diamond Talk, I'd like to come see the pieces in person.\n\nWhen: ${when}\nIG: ${who}`;
    } else msg = `${f.msg.value.trim()}\n\nIG: ${who}`;
    st.copied = false; try { await navigator.clipboard.writeText(msg); st.copied = true; } catch (err2) {}
    window.open(window.DT_DM, '_blank', 'noopener');
    rendre(3);
  });
  rendre(1);
  if (window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches) gsap.from(['.ct-h', '.ct-facts', '.ct-boite'], { y: 40, opacity: 0, duration: 1.1, ease: 'power3.out', stagger: .12, delay: .15 });
})();

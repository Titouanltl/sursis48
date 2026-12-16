/* Page panier : panier → livraison → paiement → confirmation */
(function () {
  const D = window.S48, U = window.SITE, { $, q, esc, safe, getDb, uid, toast, store, CART, eur, saveBlob, STOCK } = U;
  const STEPS = ['panier', 'livraison', 'paiement', 'confirmation'];
  const P = id => D.SHOP.find(p => p.id === id);
  let promo = store.get('promo', null), last = null;

  const ship = () => (q('input[name=ship]').find(i => i.checked) || {}).value || 'pickup';
  const pay = () => (q('input[name=pay]').find(i => i.checked) || {}).value || 'carte';
  function totals() {
    const sub = CART.total(), disc = promo ? Math.round(sub * promo.r * 100) / 100 : 0;
    const sp = ship() === 'home' && sub - disc < D.SHIP.free && sub > 0 ? D.SHIP.home : 0;
    return { sub, disc, sp, tot: Math.max(0, Math.round((sub - disc + sp) * 100) / 100) };
  }

  /* ---------- navigation entre étapes ---------- */
  function step() {
    let s = location.hash.slice(1); if (!STEPS.includes(s)) s = 'panier';
    if (s === 'confirmation' && !last) s = 'panier';
    if ((s === 'livraison' || s === 'paiement') && !CART.count()) s = 'panier';
    if (s === 'paiement' && !livOk(true)) s = 'livraison';
    q('.co-step').forEach(el => { el.hidden = el.dataset.step !== s; });
    const k = STEPS.indexOf(s);
    q('#stepper li').forEach((li, i) => { li.classList.toggle('on', i === k); li.classList.toggle('done', i < k); li.setAttribute('aria-current', i === k ? 'step' : 'false'); });
    $('shopSum').hidden = s === 'confirmation'; $('coGrid').classList.toggle('solo', s === 'confirmation');
    $('sGo').hidden = s !== 'panier';
    if (s === 'paiement') recap();
    if (s === 'livraison') prefill();
    return s;
  }
  const go = s => { if (location.hash === '#' + s) step(); else location.hash = s; scrollTo({ top: 0, behavior: 'smooth' }); };

  /* ---------- étape 1 : lignes du panier ---------- */
  function lines() {
    const L = CART.lines(), n = CART.count();
    $('pCount').textContent = n ? `${n} article${n > 1 ? 's' : ''}` : '';
    $('pEmpty').hidden = !!L.length; $('pMore').hidden = false;
    $('pLines').innerHTML = L.map((l, i) => {
      const left = STOCK.left(l.p, l.v), over = l.q > left;
      return `<article class="pline card${over ? ' bad' : ''}">
        <a class="pl-img" href="boutique.html#p=${l.p.id}"><img src="${l.p.img}" alt="${esc(l.n)}"></a>
        <div class="pl-i"><a class="pl-n" href="boutique.html#p=${l.p.id}">${esc(l.n)}</a>
          <small class="mute">${l.v ? esc(l.p.vk || 'Taille') + ' : <b>' + esc(l.v) + '</b> · ' : ''}${eur(l.pu)} l’unité${l.p.pickup ? ' · retrait sur place' : ''}</small>
          ${over ? `<small class="warn-t">Il n’en reste que ${left} : réduis la quantité.</small>` : left < 10 ? `<small class="warn-t">Plus que ${left} en stock</small>` : '<small class="ok-t">En stock</small>'}
          <div class="pl-a"><div class="qty sm"><button type="button" data-pq="${i}" data-d="-1" aria-label="Retirer un ${esc(l.n)}">−</button><output>${l.q}</output><button type="button" data-pq="${i}" data-d="1" aria-label="Ajouter un ${esc(l.n)}">+</button></div><button type="button" class="pl-rm" data-rm="${i}">Supprimer</button></div>
        </div>
        <b class="pl-p">${eur(l.st)}</b></article>`;
    }).join('');
    const inC = new Set(L.map(l => l.sku)), up = D.SHOP.filter(p => !inC.has(p.id) && STOCK.leftAll(p) > 0).slice(0, 4);
    $('pUp').innerHTML = up.map(p => `<article class="up card"><img src="${p.img}" alt="" loading="lazy"><div><b>${esc(p.n)}</b><small class="mute">${eur(p.p)}</small></div>${Object.keys(p.st).length > 1 ? `<a class="btn ghost sm" href="boutique.html#p=${p.id}">Choisir</a>` : `<button type="button" class="btn sm" data-up="${p.id}">Ajouter</button>`}</article>`).join('');
  }

  /* ---------- récapitulatif ---------- */
  function sum() {
    const L = CART.lines(), t = totals();
    $('sLines').innerHTML = L.length ? L.map(l => `<div class="sum-r"><span>${l.q} × ${esc(l.n)}${l.v ? ' (' + esc(l.v) + ')' : ''}</span><b>${eur(l.st)}</b></div>`).join('') : '<p class="mute small">Aucun article.</p>';
    $('sSub').textContent = eur(t.sub); $('sDiscR').hidden = !t.disc; $('sDisc').textContent = '− ' + eur(t.disc);
    $('sShip').textContent = t.sp ? eur(t.sp) : (ship() === 'home' && t.sub ? 'Offerte' : 'Gratuite');
    $('sTot').textContent = eur(t.tot);
    const bad = L.some(l => l.q > STOCK.left(l.p, l.v));
    $('sGo').classList.toggle('off', !L.length || bad); $('sGo').setAttribute('aria-disabled', !L.length || bad);
    $('sPay').innerHTML = `Payer ${eur(t.tot)} <span class="ar">→</span>`;
    $('addr').hidden = ship() !== 'home';
    $('pickNote').hidden = !(ship() === 'home' && L.some(l => l.p.pickup));
    $('shipP').textContent = t.sub - t.disc >= D.SHIP.free ? 'offerte' : eur(D.SHIP.home);
    if (promo) { $('sPromo').value = promo.code; $('sPromoM').textContent = 'Code appliqué : ' + promo.t; $('sPromoM').className = 'small ok-t'; }
  }
  function applyPromo() {
    const c = $('sPromo').value.trim().toUpperCase(), m = $('sPromoM'), p = D.PROMOS[c];
    m.className = 'small warn-t';
    if (!c) { promo = null; m.textContent = ''; }
    else if (!p) { promo = null; m.textContent = 'Ce code n’existe pas.'; }
    else if (p.need === 'tix' && !U.T.all().length) { promo = null; m.textContent = 'Ce code est réservé aux détenteurs d’un Laissez-Passer.'; }
    else promo = { code: c, ...p };
    store.set('promo', promo); sum();
  }

  /* ---------- étape 2 : livraison ---------- */
  const draft = () => store.get('codraft', {});
  function prefill() {
    const u = U.ACC && U.ACC.user(), d = draft();
    $('coLogin').hidden = !!u;
    [['sNom', d.nom || (u && u.name)], ['sMail', d.email || (u && u.email)], ['sTel', d.tel], ['sAdr', d.adresse], ['sCp', d.cp], ['sVille', d.ville]].forEach(([id, v]) => { if (v && !$(id).value) $(id).value = v; });
    if (d.mode) { const r = q('input[name=ship]').find(i => i.value === d.mode); if (r) r.checked = true; }
    sum();
  }
  function saveDraft() { store.set('codraft', { nom: $('sNom').value.trim(), email: $('sMail').value.trim().toLowerCase(), tel: $('sTel').value.trim(), mode: ship(), adresse: $('sAdr').value.trim(), cp: $('sCp').value.trim(), ville: $('sVille').value.trim() }); }
  function livOk(silent) {
    const d = silent ? draft() : (saveDraft(), draft()), err = m => { if (!silent) { $('lErr').textContent = m; } return false; };
    if (!d.nom || d.nom.length < 2) return err('Indique ton prénom et ton nom.');
    if (!/^\S+@\S+\.\S+$/.test(d.email || '')) return err('Cet email n’a pas l’air valide : c’est là qu’arrive ta confirmation.');
    if (d.tel && !/^[+0-9 .()-]{6,20}$/.test(d.tel)) return err('Ce numéro de téléphone n’a pas l’air valide.');
    if (d.mode === 'home') {
      if (!d.adresse || d.adresse.length < 5) return err('Indique ton adresse de livraison.');
      if (!/^\d{5}$/.test(d.cp || '')) return err('Le code postal doit avoir 5 chiffres.');
      if (!d.ville || d.ville.length < 2) return err('Indique ta ville.');
    }
    if (!silent) $('lErr').textContent = '';
    return true;
  }

  /* ---------- étape 3 : paiement ---------- */
  function recap() {
    const d = draft();
    $('payRecap').innerHTML = `<div><small class="mute">Contact</small><b>${esc(d.nom)}</b><span>${esc(d.email)}${d.tel ? ' · ' + esc(d.tel) : ''}</span></div>
      <div><small class="mute">Livraison</small><b>${d.mode === 'home' ? 'À domicile, Colissimo' : 'Retrait sur place'}</b><span>${d.mode === 'home' ? esc(`${d.adresse}, ${d.cp} ${d.ville}`) : 'Comptoir Reliques, rez-de-chaussée'}</span></div>
      <a class="tlink" href="#livraison">Modifier</a>`;
  }
  async function payer(e) {
    e.preventDefault(); const err = $('pErr'); err.textContent = '';
    const L = CART.lines(); if (!L.length) return go('panier');
    if (!livOk(true)) return go('livraison');
    if (!$('sCgv').checked) { err.textContent = 'Accepte les conditions de vente pour commander.'; return; }
    for (const l of L) if (l.q > STOCK.left(l.p, l.v)) { err.textContent = `Stock insuffisant pour ${l.n}${l.v ? ' (' + l.v + ')' : ''} : il en reste ${STOCK.left(l.p, l.v)}.`; return; }
    const btn = $('sPay'); btn.disabled = true; btn.innerHTML = '<span class="spin" aria-hidden="true"></span> Paiement en cours…';
    await new Promise(r => setTimeout(r, 1200));
    const d = draft(), t = totals(), id = 'B48-' + uid().slice(0, 6).toUpperCase(), at = new Date().toISOString();
    const items = L.map(l => ({ sku: l.sku, n: l.n, v: l.v || '', q: l.q, p: l.pu }));
    const livraison = d.mode === 'home' ? { mode: 'home', adresse: d.adresse, cp: d.cp, ville: d.ville } : { mode: 'pickup' };
    const o = { id, client: { nom: d.nom, email: d.email, tel: d.tel || '' }, livraison, items, sousTotal: t.sub, remise: t.disc, promo: promo ? promo.code : '', port: t.sp, total: t.tot, statut: 'payée', paiement: (pay() === 'paypal' ? 'PayPal' : 'Carte') + ' (démonstration)', at };
    let saved = false;
    try {
      const db = await getDb();
      if (db) {
        await db.doc('boutique/' + id).set(o);
        await db.doc('ventes/' + id).set({ items: items.map(i => ({ sku: i.sku, v: i.v, q: i.q })), total: t.tot, at });
        await db.doc('suivi/' + id).set({ statut: 'payée', at });
        if ($('sNews').checked) await db.doc('newsletter/' + uid() + uid()).set({ email: d.email, consent: true, source: 'commande', at }).catch(() => { });
        saved = true;
      }
    } catch (ex) { console.warn(ex); }
    btn.disabled = false; sum();
    if (!saved) { err.textContent = 'La commande n’a pas pu être enregistrée. Vérifie ta connexion et réessaie.'; return; }
    const mine = store.get('orders', []); mine.push(o); store.set('orders', mine);
    CART.clear(); promo = null; store.set('promo', null); $('sPromo').value = ''; $('sPromoM').textContent = ''; $('sCgv').checked = false;
    last = o; confirm(o); go('confirmation');
  }

  /* ---------- étape 4 : confirmation ---------- */
  function confirm(o) {
    $('dLead').innerHTML = `Commande <b>${esc(o.id)}</b> · ${o.livraison.mode === 'home' ? 'livraison à domicile sous 3 à 5 jours' : 'à retirer au comptoir Reliques pendant le festival'}.`;
    $('odL').innerHTML = o.items.map(i => `<div class="sum-r"><span>${i.q} × ${esc(i.n)}${i.v ? ' (' + esc(i.v) + ')' : ''}</span><b>${eur(i.p * i.q)}</b></div>`).join('')
      + (o.remise ? `<div class="sum-r mute"><span>Remise ${esc(o.promo)}</span><span>− ${eur(o.remise)}</span></div>` : '')
      + `<div class="sum-r mute"><span>Livraison</span><span>${o.port ? eur(o.port) : 'Gratuite'}</span></div><div class="sum-t"><span>Total</span><b>${eur(o.total)}</b></div>`;
    U.drawQR($('odQr'), 'SURSIS48//BOUTIQUE//' + o.id, 220, '#0E0E0E', '#F2F0EB');
    $('dMail').textContent = `Un email de confirmation part à ${o.client.email}. Pense à regarder tes spams.`;
    $('odM').textContent = '';
    $('odDl').onclick = () => {
      const T = ['SURSIS // 48 — Reçu de commande (démonstration)', '', 'Commande : ' + o.id, 'Date : ' + new Date(o.at).toLocaleString('fr-FR'), 'Client : ' + o.client.nom + ' <' + o.client.email + '>', 'Livraison : ' + (o.livraison.mode === 'home' ? `${o.livraison.adresse}, ${o.livraison.cp} ${o.livraison.ville}` : 'retrait sur place, comptoir Reliques'), 'Paiement : ' + o.paiement, '',
        ...o.items.map(i => `${i.q} x ${i.n}${i.v ? ' (' + i.v + ')' : ''} : ${eur(i.p * i.q)}`), '', 'Sous-total : ' + eur(o.sousTotal), ...(o.remise ? ['Remise ' + o.promo + ' : -' + eur(o.remise)] : []), 'Livraison : ' + (o.port ? eur(o.port) : 'gratuite'), 'TOTAL TTC : ' + eur(o.total), '', 'Projet étudiant MyDigitalSchool Nantes : aucun paiement réel.'];
      saveBlob(new Blob([T.join('\n')], { type: 'text/plain;charset=utf-8' }), 'recu-' + o.id + '.txt', $('odM'), 'Reçu enregistré.');
    };
  }

  document.addEventListener('DOMContentLoaded', () => safe(() => {
    lines(); sum(); step();
    STOCK.on(() => { lines(); sum(); });
    CART.on(() => { lines(); sum(); });
    addEventListener('hashchange', step);
    $('pLines').addEventListener('click', e => {
      const b = e.target.closest('[data-pq]'), r = e.target.closest('[data-rm]');
      if (b) { const i = +b.dataset.pq, l = CART.all()[i]; if (!l) return; const p = P(l.sku), nq = l.q + +b.dataset.d; if (+b.dataset.d > 0 && nq > STOCK.left(p, l.v)) { toast('Plus de stock pour ce produit.'); return; } CART.set(i, nq); }
      if (r) { const l = CART.lines()[+r.dataset.rm]; CART.set(+r.dataset.rm, 0); if (l) toast(`${l.n} retiré du panier.`); }
    });
    $('pUp').addEventListener('click', e => { const b = e.target.closest('[data-up]'); if (!b) return; const p = P(b.dataset.up); CART.add(p.id, Object.keys(p.st)[0], 1); toast(p.n + ' ajouté au panier.'); });
    $('sGo').addEventListener('click', e => { if ($('sGo').classList.contains('off')) { e.preventDefault(); toast(CART.count() ? 'Corrige les quantités en rouge avant de continuer.' : 'Ton panier est vide.'); } });
    q('input[name=ship]').forEach(i => i.addEventListener('change', () => { saveDraft(); sum(); }));
    $('sPromoB').addEventListener('click', applyPromo); $('sPromo').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); applyPromo(); } });
    $('fLiv').addEventListener('input', () => { $('lErr').textContent = ''; });
    $('fLiv').addEventListener('submit', e => { e.preventDefault(); if (livOk(false)) go('paiement'); });
    $('fPay').addEventListener('submit', payer);
    if (window.S48AUTH) window.S48AUTH.on(prefill);
  }));
})();

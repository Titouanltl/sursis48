/* Suivi d'une commande boutique, ouvert depuis l'email (commande.html?id=…&k=…) ou depuis Mon compte */
(function () {
  const D = window.S48, U = window.SITE, { $, esc, safe, store, getDb, eur, toast } = U;
  const prm = new URLSearchParams(location.search), id = prm.get('id') || '', k = prm.get('k') || '';
  const LBL = { 'payée': 'Payée', 'préparée': 'En préparation', 'expédiée': 'Expédiée', 'retirée': 'Retirée', 'annulée': 'Annulée' };
  const ICO = {
    pay: '<path d="M3 7h18v10H3zM3 11h18M7 15h3"/>', box: '<path d="M3 8l9-4 9 4-9 4zM3 8v8l9 4 9-4V8M12 12v8"/>',
    truck: '<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-.1M17 19a2 2 0 1 0 0-.1"/>', home: '<path d="M4 11l8-7 8 7v9H4zM10 20v-6h4v6"/>',
    hand: '<path d="M8 13V6a1.5 1.5 0 0 1 3 0v6M11 12V4.5a1.5 1.5 0 0 1 3 0V12M14 12V6a1.5 1.5 0 0 1 3 0v8a6 6 0 0 1-6 6h-1a6 6 0 0 1-5-3l-2-4a1.5 1.5 0 0 1 2.5-1.5L8 15"/>'
  };
  const svg = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  let o = null, timer = 0;

  async function load() {
    const loc = store.get('orders', []).find(x => x.id === id && (!k || !x.jeton || x.jeton === k));
    let r = null;
    if (k) r = await U.rpc('commande_publique', { p_id: id, p_jeton: k });
    if (r && r.id) return { ...(loc || {}), ...r, client: { ...((loc || {}).client || {}), ...(r.client || {}) }, jeton: k };
    if (!loc) return null;
    const x = { ...loc };
    try { const db = await getDb(); if (db && !window.S48AUTH) { const s = await db.doc('suivi/' + id).get(); if (s.exists && s.data() && s.data().statut) x.statut = s.data().statut; } } catch (_) { }
    return x;
  }

  function steps(home, st) {
    const path = home ? [['payée', 'Payée', ICO.pay], ['préparée', 'En préparation', ICO.box], ['expédiée', 'Expédiée', ICO.truck], ['livrée', 'Livrée', ICO.home]]
      : [['payée', 'Payée', ICO.pay], ['préparée', 'Prête au comptoir', ICO.box], ['retirée', 'Retirée', ICO.hand]];
    const i = path.findIndex(p => p[0] === st);
    return path.map((p, n) => `<li class="${n < i ? 'done' : n === i ? 'now' : ''}"><span class="otl-i">${svg(p[2])}</span><b>${p[1]}</b>${n === i ? '<small>Étape actuelle</small>' : ''}</li>`).join('');
  }
  function msg(home, st, x) {
    const liv = new Date(new Date(x.maj || x.at).getTime() + 4 * 864e5).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
    return ({
      'payée': 'Paiement validé. L’équipe prépare ta commande sous 48 h. Tu peux encore l’annuler jusque-là.',
      'préparée': home ? 'On emballe tes articles : départ avec Colissimo très bientôt.' : 'Ta commande est prête : elle t’attend au comptoir Reliques du Hall pendant les 48 heures.',
      'expédiée': `Elle est partie avec Colissimo. Livraison estimée : ${liv}.`,
      'retirée': 'Commande retirée. Bon festival !',
      'annulée': 'Commande annulée. Le remboursement arrive sous 14 jours sur ton moyen de paiement.'
    })[st] || '';
  }

  function render() {
    const home = (o.livraison || {}).mode === 'home', st = o.statut || 'payée';
    $('odTitle').textContent = 'Commande ' + o.id;
    $('odSub').textContent = 'Passée le ' + new Date(o.at).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' }) + (o.client && o.client.nom ? ' · ' + o.client.nom : '');
    $('odBadge').className = 'badge big st-' + st; $('odBadge').textContent = LBL[st] || st;
    $('odSteps').innerHTML = st === 'annulée' ? '' : steps(home, st);
    $('odSteps').hidden = st === 'annulée';
    $('odMsg').textContent = msg(home, st, o); $('odMsg').className = 'otl-msg' + (st === 'annulée' ? ' warn' : '');
    $('odItems').innerHTML = (o.items || []).map(i => { const p = D.SHOP.find(x => x.id === i.sku); return `<div class="od-it">${p ? `<img src="${p.img}" alt="">` : '<span class="od-ph"></span>'}<div><b>${esc(i.n)}</b><small class="mute">${i.v ? 'Taille ' + esc(i.v) + ' · ' : ''}${i.q} × ${eur(i.p)}</small></div><b>${eur((+i.p || 0) * i.q)}</b></div>`; }).join('');
    $('odTot').innerHTML = `<div class="sum-r mute"><span>Sous-total</span><span>${eur(o.sousTotal)}</span></div>` + (+o.remise ? `<div class="sum-r mute"><span>Remise ${esc(o.promo || '')}</span><span>− ${eur(o.remise)}</span></div>` : '')
      + `<div class="sum-r mute"><span>Livraison</span><span>${+o.port ? eur(o.port) : 'Offerte'}</span></div><div class="sum-t"><span>Total TTC</span><b>${eur(o.total)}</b></div><p class="note">Paiement de démonstration : aucun débit réel.</p>`;
    const L = o.livraison || {};
    $('odShip').innerHTML = home ? `<h2 class="h3">Livraison à domicile</h2><p>${esc(L.adresse || '')}<br>${esc(L.cp || '')} ${esc(L.ville || '')}</p><p class="mute small">Colissimo, 3 à 5 jours ouvrés après l’expédition.</p>`
      : `<h2 class="h3">Retrait sur place</h2><p>Comptoir Reliques du Hall, pendant les 48 heures du festival.</p><p class="mute small">Gratuit. Présente le QR code ci-dessous.</p>`;
    $('odQrBox').hidden = home || st === 'annulée';
    if (!home) U.drawQR($('odQr2'), 'SURSIS48//BOUTIQUE//' + o.id, 190, '#0E0E0E', '#FFFFFF');
    $('odCancel').hidden = st !== 'payée';
  }

  async function cancel(b) {
    if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Confirmer l’annulation'; b.classList.add('danger'); return; }
    b.disabled = true; $('odErr').textContent = '';
    let r = null;
    if (window.S48AUTH && k) r = await U.rpc('annuler_commande', { p_id: id, p_jeton: k });
    else {
      try { const db = await getDb(); if (db) { const at = new Date().toISOString(); await db.doc('boutique/' + id).set({ ...o, statut: 'annulée', maj: at }); await db.doc('suivi/' + id).set({ statut: 'annulée', at }); await db.doc('ventes/' + id).delete(); r = 'annulée'; } } catch (e) { console.warn(e); }
    }
    b.disabled = false;
    if (r === 'annulée') { const a = store.get('orders', []).map(x => x.id === id ? { ...x, statut: 'annulée' } : x); store.set('orders', a); o.statut = 'annulée'; render(); toast('Commande annulée : un email de confirmation t’est envoyé.'); return; }
    $('odErr').textContent = r === 'trop_tard' ? 'Trop tard : ta commande est déjà en préparation. Écris-nous pour la modifier.' : 'Annulation impossible pour le moment. Réessaie ou écris-nous.';
    o = await load() || o; render();
  }

  document.addEventListener('DOMContentLoaded', () => safe(async () => {
    o = await load();
    $('odLoad').hidden = true;
    if (!o) { $('odNone').hidden = false; return; }
    $('odOk').hidden = false; render();
    document.title = 'Commande ' + o.id + ' — SURSIS // 48';
    $('odPrint').onclick = () => print();
    $('odCancel').onclick = e => cancel(e.currentTarget);
    if (location.hash === '#imprimer') setTimeout(() => print(), 600);
    timer = setInterval(async () => { if (document.hidden) return; const n = await load(); if (n && n.statut !== o.statut) { o = n; render(); toast('Ta commande a avancé : ' + (LBL[n.statut] || n.statut) + '.'); } }, 20000);
  }));
})();

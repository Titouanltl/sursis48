/* Mon compte : commandes et suivi, billets, programme, paramètres */
(function () {
  const D = window.S48, U = window.SITE, { $, q, esc, safe, getDb, toast, store, eur, saveBlob, openEl, T, P } = U;
  const AUTH = window.S48AUTH || null;
  const STEPS = ['payée', 'préparée', 'expédiée', 'retirée'];
  const LBL = { 'payée': 'Payée', 'préparée': 'En préparation', 'expédiée': 'Expédiée', 'retirée': 'Retirée', 'annulée': 'Annulée' };
  const track = {};
  let server = [], serverTix = [];
  const initials = n => String(n || '?').trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
  const norm = r => ({ id: r.id, client: r.client, livraison: r.livraison || {}, items: r.items || [], sousTotal: +r.sousTotal || 0, remise: +r.remise || 0, promo: r.promo || '', port: +r.port || 0, total: +r.total || 0, statut: r.statut, paiement: r.paiement || '', at: r.at });
  const orders = () => { const m = new Map(); store.get('orders', []).forEach(o => m.set(o.id, o)); server.forEach(r => m.set(r.id, norm(r))); return [...m.values()].sort((a, b) => String(b.at).localeCompare(String(a.at))); };
  const tix = () => { const m = new Map(); T.all().forEach(t => m.set(t.id, t)); serverTix.forEach(b => { if (!m.has(b.id)) m.set(b.id, { id: b.id, name: b.nom, items: b.items || [], total: +b.total, slot: b.slot, at: b.at }); }); return [...m.values()].sort((a, b) => String(b.at).localeCompare(String(a.at))); };

  function head() {
    const u = U.ACC.user();
    $('accOutBox').hidden = !!u; $('accHead').hidden = !u; $('parametres').hidden = !u; $('tParam').hidden = !u;
    if (u) { $('ahAv').textContent = initials(u.name); $('ahName').textContent = u.name; $('ahMail').textContent = u.email + (u.adm ? ' · équipe organisatrice' : ''); $('stNom').value = u.name; $('stNews').checked = !!u.news; }
    q('[data-online]').forEach(el => { el.hidden = !AUTH; });
  }
  function rOrders() {
    const a = orders(); $('nC').textContent = a.length;
    $('myOrders').innerHTML = a.length ? a.map(o => {
      const s = track[o.id] || o.statut, i = STEPS.indexOf(s), home = o.livraison.mode === 'home', path = ['payée', 'préparée', home ? 'expédiée' : 'retirée'];
      return `<article class="ord card"><div class="ord-h"><div><b>${esc(o.id)}</b><small class="mute">${new Date(o.at).toLocaleDateString('fr-FR')} · ${o.items.reduce((x, y) => x + (+y.q || 0), 0)} article(s) · ${eur(o.total)} · ${home ? 'livraison' : 'retrait sur place'}</small></div><span class="badge st-${esc(s)}">${LBL[s] || esc(s)}</span></div>
        <div class="ord-items">${o.items.map(it => { const p = D.SHOP.find(x => x.id === it.sku); return `<span>${p ? `<img src="${p.img}" alt="">` : ''}${it.q} × ${esc(it.n)}${it.v ? ' (' + esc(it.v) + ')' : ''}</span>`; }).join('')}</div>
        ${s === 'annulée' ? '<p class="warn-t small">Commande annulée : le remboursement arrive sous 14 jours.</p>' : `<ol class="track">${path.map(p => `<li class="${STEPS.indexOf(p) <= i ? 'on' : ''}">${LBL[p]}</li>`).join('')}</ol>`}
        <div class="row ord-a"><button type="button" class="btn ghost sm" data-show="${esc(o.id)}">Détails et QR code</button></div></article>`;
    }).join('') : '<div class="empty card"><p class="mute">Aucune commande pour l’instant.</p><a class="btn sm" href="boutique.html">Voir la boutique</a></div>';
  }
  function rTix() {
    const a = tix(); $('nB').textContent = a.length;
    $('myTix').innerHTML = a.length ? a.map(t => `<article class="ord card"><div class="ord-h"><div><b>${esc(t.id)}</b><small class="mute">${esc(t.name || '')} · ${(t.items || []).map(i => i.q + '× ' + esc(i.n)).join(', ')}${t.slot !== '' && t.slot != null ? ' · arrivée ' + D.dl(+t.slot) + ' ' + D.hm(+t.slot) : ''}</small></div><a class="btn ghost sm" href="billetterie.html#t=${encodeURIComponent(t.id)}">Afficher le QR</a></div></article>`).join('')
      : '<div class="empty card"><p class="mute">Aucun Laissez-Passer pour l’instant.</p><a class="btn sm" href="billetterie.html">Prendre mon billet</a></div>';
  }
  function rPlan() {
    const it = P.items(); $('nP').textContent = it.length;
    $('myPlan').innerHTML = it.length ? `<div class="card plan-l">${it.map(x => `<div class="pitem"><span class="h">${D.ds(x.a)} ${D.hm(x.a)}</span><div><b>${esc(x.t)}</b><br><small>${esc(x.s)}</small></div>${x.res ? '<span class="okb">Réservé</span>' : ''}</div>`).join('')}</div>`
      : '<div class="empty card"><p class="mute">Ton programme est vide.</p><div class="row"><a class="btn sm" href="programme.html">Ajouter des artistes</a><a class="btn ghost sm" href="experiences.html#ateliers">Réserver un atelier</a></div></div>';
  }
  function show(id) {
    const o = orders().find(x => x.id === id); if (!o) return;
    $('odT').textContent = 'Commande ' + o.id;
    $('odS').textContent = `${new Date(o.at).toLocaleString('fr-FR')} · ${o.livraison.mode === 'home' ? `livraison : ${o.livraison.adresse || ''}, ${o.livraison.cp || ''} ${o.livraison.ville || ''}` : 'retrait sur place au comptoir Reliques'}`;
    $('odL').innerHTML = o.items.map(i => `<div class="sum-r"><span>${i.q} × ${esc(i.n)}${i.v ? ' (' + esc(i.v) + ')' : ''}</span><b>${eur((+i.p || 0) * i.q)}</b></div>`).join('')
      + (o.remise ? `<div class="sum-r mute"><span>Remise ${esc(o.promo)}</span><span>− ${eur(o.remise)}</span></div>` : '')
      + `<div class="sum-r mute"><span>Livraison</span><span>${o.port ? eur(o.port) : 'Gratuite'}</span></div><div class="sum-t"><span>Total</span><b>${eur(o.total)}</b></div>`;
    U.drawQR($('odQr'), 'SURSIS48//BOUTIQUE//' + o.id, 220, '#0E0E0E', '#F2F0EB');
    $('odM').textContent = o.livraison.mode === 'home' ? '' : 'Montre ce QR code au comptoir Reliques pour retirer ta commande.';
    $('odDl').onclick = () => saveBlob(new Blob([['SURSIS // 48 — Reçu (démonstration)', 'Commande : ' + o.id, 'Date : ' + new Date(o.at).toLocaleString('fr-FR'), '', ...o.items.map(i => `${i.q} x ${i.n}${i.v ? ' (' + i.v + ')' : ''} : ${eur((+i.p || 0) * i.q)}`), '', 'TOTAL TTC : ' + eur(o.total)].join('\n')], { type: 'text/plain;charset=utf-8' }), 'recu-' + o.id + '.txt', $('odM'), 'Reçu enregistré.');
    openEl($('od'));
  }
  async function follow() {
    const db = await getDb(); if (!db) return;
    orders().forEach(o => db.doc('suivi/' + o.id).get().then(s => { const st = s.exists && s.data() && s.data().statut; if (st && track[o.id] !== st) { track[o.id] = st; rOrders(); } }).catch(() => { }));
  }
  async function pull() {
    if (!AUTH || !AUTH.user()) { server = []; serverTix = []; return; }
    [server, serverTix] = await Promise.all([AUTH.mine('commandes_boutique'), AUTH.mine('billets')]);
  }
  async function all() { head(); await pull(); rOrders(); rTix(); rPlan(); follow(); }
  function tabs() { const h = location.hash.slice(1).split('=')[0]; q('.acc-tabs a').forEach(a => a.classList.toggle('on', a.dataset.t === h)); }

  document.addEventListener('DOMContentLoaded', () => safe(() => {
    all().then(() => { const m = location.hash.match(/^#o=(.+)$/); if (m) { show(decodeURIComponent(m[1])); location.hash = 'commandes'; } });
    tabs(); addEventListener('hashchange', tabs);
    if (AUTH) AUTH.on(all);
    document.getElementById('accBody').addEventListener('submit', () => setTimeout(all, 1500));
    setInterval(() => { if (!document.hidden) follow(); }, 20000);
    $('myOrders').addEventListener('click', e => { const b = e.target.closest('[data-show]'); if (b) show(b.dataset.show); });
    $('fName').addEventListener('submit', async e => {
      e.preventDefault(); const n = $('stNom').value.trim(); if (n.length < 2) { $('stErr').textContent = 'Indique ton prénom et ton nom.'; return; }
      if (AUTH) await AUTH.setName(n); else { const a = store.get('acc', null); if (a) { a.name = n; store.set('acc', a); } }
      head(); toast('Nom enregistré.'); $('stErr').textContent = '';
    });
    $('stNews').addEventListener('change', async e => { if (AUTH) await AUTH.setAlert(e.target.checked); else { const a = store.get('acc', null); if (a) { a.news = e.target.checked; store.set('acc', a); } } toast(e.target.checked ? 'Alerte adresse activée.' : 'Alerte adresse désactivée.'); });
    $('fPw').addEventListener('submit', async e => {
      e.preventDefault(); const pw = $('stPw').value; if (pw.length < 8) { $('stErr').textContent = 'Le mot de passe doit faire au moins 8 caractères.'; return; }
      try { await AUTH.newPassword(pw); $('stPw').value = ''; $('stErr').textContent = ''; toast('Mot de passe changé.'); } catch (x) { $('stErr').textContent = x.message; }
    });
    $('stOut').addEventListener('click', async () => { if (AUTH) await AUTH.signOut(); else store.set('sess', null); toast('Déconnecté·e.'); all(); });
    $('stDel').addEventListener('click', async e => {
      const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Confirmer la suppression définitive'; return; }
      try { if (AUTH) await AUTH.deleteAccount(); else { store.set('acc', null); store.set('sess', null); } toast('Compte supprimé.'); all(); } catch (x) { $('stErr').textContent = x.message; }
    });
  }));
})();

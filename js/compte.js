/* Mon compte : accueil, billets, commandes, programme, réglages */
(function () {
  const D = window.S48, U = window.SITE, { $, q, esc, safe, getDb, toast, store, eur, saveBlob, T, P } = U;
  const AUTH = window.S48AUTH || null;
  const LBL = { 'payée': 'Payée', 'préparée': 'En préparation', 'expédiée': 'Expédiée', 'retirée': 'Retirée', 'annulée': 'Annulée' };
  const MSG = { 'payée': 'Paiement validé, préparation sous 48 h.', 'préparée': 'En préparation.', 'expédiée': 'Partie avec Colissimo.', 'retirée': 'Retirée au comptoir.', 'annulée': 'Annulée, remboursement sous 14 jours.' };
  const PANELS = ['accueil', 'billets', 'commandes', 'programme', 'reglages'];
  const track = {};
  let server = [], serverTix = [];

  /* ---------- données : cet appareil + compte en ligne ---------- */
  const norm = r => ({ id: r.id, jeton: r.jeton, client: r.client, livraison: r.livraison || {}, items: r.items || [], sousTotal: +r.sousTotal || 0, remise: +r.remise || 0, promo: r.promo || '', port: +r.port || 0, total: +r.total || 0, statut: r.statut, at: r.at });
  const orders = () => { const m = new Map(); store.get('orders', []).forEach(o => m.set(o.id, o)); server.forEach(r => m.set(r.id, { ...(m.get(r.id) || {}), ...norm(r) })); return [...m.values()].sort((a, b) => String(b.at).localeCompare(String(a.at))); };
  const tix = () => { const m = new Map(); T.all().forEach(t => m.set(t.id, t)); serverTix.forEach(b => m.set(b.id, { ...(m.get(b.id) || {}), id: b.id, k: b.jeton || (m.get(b.id) || {}).k, name: b.nom, items: b.items || [], total: +b.total, slot: b.slot ?? '', at: b.at })); return [...m.values()].sort((a, b) => String(b.at).localeCompare(String(a.at))); };
  const st = o => track[o.id] || o.statut || 'payée';
  const days = () => Math.max(0, Math.ceil((D.START - Date.now()) / 864e5));
  const empty = (t, p, links) => `<div class="me-empty"><b>${t}</b><p class="mute">${p}</p><div class="row">${links}</div></div>`;

  /* ---------- rendus ---------- */
  function orderCard(o, mini) {
    const s = st(o), home = o.livraison.mode === 'home', path = home ? ['payée', 'préparée', 'expédiée'] : ['payée', 'préparée', 'retirée'], i = path.indexOf(s);
    const n = o.items.reduce((x, y) => x + (+y.q || 0), 0), url = U.link('commande.html', o.id, o.jeton);
    const thumbs = o.items.slice(0, 4).map(it => { const p = D.SHOP.find(x => x.id === it.sku); return p ? `<img src="${p.img}" alt="${esc(it.n)}">` : ''; }).join('');
    return `<article class="card me-ord${mini ? ' mini' : ''}">
      <div class="mo-h"><div class="mo-th">${thumbs}</div><div class="mo-t"><b>${esc(o.id)}</b><small class="mute">${new Date(o.at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })} · ${n} article${n > 1 ? 's' : ''} · ${eur(o.total)}</small></div><span class="badge st-${esc(s)}">${LBL[s] || esc(s)}</span></div>
      ${s === 'annulée' ? '' : `<div class="mo-bar" role="img" aria-label="Avancement : ${LBL[s] || s}">${path.map((p, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</div>`}
      <div class="mo-f"><span class="mute small">${MSG[s] || ''} ${home ? '' : s === 'préparée' ? 'Prête au comptoir Reliques.' : ''}</span><a class="btn sm${mini ? ' ghost' : ''}" href="${url}">Suivre <span class="ar">→</span></a></div>
    </article>`;
  }
  function rNext(tk) {
    if (!tk.length) {
      $('meNext').innerHTML = `<div class="card me-cta"><div><p class="me-kick">Prochaine étape</p><h2>Prends ton Laissez-Passer</h2><p class="mute">Choisis ton pass et ton créneau d’arrivée. Ton billet arrive par email, en PDF, et se range ici.</p><a class="btn" href="billetterie.html">Voir les billets <span class="ar">→</span></a></div><div class="me-cta-p"><small>À partir de</small><b>${Math.min(...D.PASSES.map(p => p.p))} €</b></div></div>`;
      return;
    }
    const t = tk[0];
    $('meNext').innerHTML = `<div class="me-feat"><div class="me-feat-c">${U.passCard(t)}</div><div class="me-feat-t"><p class="me-kick">Ton billet</p><h2>${esc(U.slotTxt(t) ? 'Arrivée ' + U.slotTxt(t).toLowerCase() : 'Prêt pour le scan')}</h2><p class="mute">Présente ce QR code avec ta pièce d’identité au Poste de Contrôle. ${tk.length > 1 ? `Tu as ${tk.length} billets.` : ''}</p><div class="row"><button type="button" class="btn" data-qr="${esc(t.id)}">QR plein écran</button><a class="btn ghost" href="#billets">${tk.length > 1 ? 'Tous mes billets' : 'Détails'}</a></div></div></div>`;
    U.passFx($('meNext'), tk);
  }
  function rCheck(u, tk) {
    const it = P.items(), steps = [
      [true, 'Créer ton compte', '', ''],
      [tk.length > 0, 'Prendre ton Laissez-Passer', 'billetterie.html', 'Billetterie'],
      [tk.some(t => U.slotTxt(t)), 'Choisir ton créneau d’arrivée', 'billetterie.html', 'Choisir'],
      [it.length > 0, 'Composer ton programme', 'programme.html', 'Programme'],
      [!!(u && u.news), 'Activer l’alerte adresse', '#reglages', 'Activer']
    ], done = steps.filter(s => s[0]).length, pc = Math.round(done / steps.length * 100);
    $('meCheck').innerHTML = `<div class="mc-h"><div class="mc-ring" style="--p:${pc}"><b>${pc}%</b></div><div><p class="me-kick">Check-list</p><h2>${pc === 100 ? 'Tu es prêt·e pour le 18 juin' : 'Prêt·e pour le 18 juin ?'}</h2><p class="mute small">${done} étape${done > 1 ? 's' : ''} sur ${steps.length}</p></div></div>
      <ul class="mc-l">${steps.map(([ok, t, h, a]) => `<li class="${ok ? 'ok' : ''}"><span class="mc-d" aria-hidden="true"></span><span>${t}</span>${!ok && h ? `<a class="tlink" href="${h}">${a}</a>` : ''}</li>`).join('')}</ul>`;
  }
  function rMinis(od) {
    $('meLastOrder').innerHTML = od.length ? `<p class="me-kick">Dernière commande</p>${orderCard(od[0], true)}` : `<p class="me-kick">Boutique</p><b class="mm-t">Aucune commande</b><p class="mute small">Tee-shirts, affiches, reliques du bâtiment.</p><a class="tlink" href="boutique.html">Voir la boutique</a>`;
    const it = P.items().slice().sort((a, b) => a.a - b.a).slice(0, 3);
    $('meSoon').innerHTML = `<p class="me-kick">Dans ton programme</p>${it.length ? `<ul class="mm-l">${it.map(x => `<li><span>${D.ds(x.a)} ${D.hm(x.a)}</span><b>${esc(x.t)}</b></li>`).join('')}</ul><a class="tlink" href="#programme">Tout voir</a>` : '<b class="mm-t">Rien pour l’instant</b><p class="mute small">Ajoute des artistes pour composer tes 48 h.</p><a class="tlink" href="programme.html">Composer mon programme</a>'}`;
  }
  function rPasses(tk) {
    $('nB').textContent = tk.length || '';
    $('mePasses').innerHTML = tk.length ? tk.map(t => `<div class="me-pass">${U.passCard(t)}<div class="mp-a"><button type="button" class="pill" data-qr="${esc(t.id)}">QR plein écran</button><a class="pill" href="${U.link('billet.html', t.id, t.k)}">Ouvrir</a><button type="button" class="pill" data-cal="${esc(t.id)}">Agenda</button><button type="button" class="pill" data-dl="${esc(t.id)}">Télécharger</button></div></div>`).join('')
      : empty('Aucun Laissez-Passer', 'Ton billet apparaîtra ici dès ton achat, avec son QR code.', '<a class="btn sm" href="billetterie.html">Prendre mon billet</a>');
    U.passFx($('mePasses'), tk);
  }
  function rOrders(od) {
    $('nC').textContent = od.length || '';
    $('meOrders').innerHTML = od.length ? od.map(o => orderCard(o)).join('') : empty('Aucune commande', 'Tes achats de la boutique et leur suivi apparaîtront ici.', '<a class="btn sm" href="boutique.html">Voir la boutique</a>');
  }
  function rPlan() {
    const it = P.items().slice().sort((a, b) => a.a - b.a); $('nP').textContent = it.length || '';
    if (!it.length) { $('mePlan').innerHTML = empty('Ton programme est vide', 'Ajoute des artistes et réserve des ateliers : ils s’affichent ici, heure par heure.', '<a class="btn sm" href="programme.html">Ajouter des artistes</a><a class="btn ghost sm" href="experiences.html#ateliers">Réserver un atelier</a>'); return; }
    const by = {}; it.forEach(x => (by[D.dl(x.a)] = by[D.dl(x.a)] || []).push(x));
    $('mePlan').innerHTML = Object.entries(by).map(([d, a]) => `<div class="me-day"><h3>${d}</h3><ol class="me-tl">${a.map(x => `<li><time>${D.hm(x.a)}</time><div><b>${esc(x.t)}</b><small class="mute">${esc(x.s || '')}</small></div>${x.res ? '<span class="tag lm">Réservé</span>' : ''}</li>`).join('')}</ol></div>`).join('');
  }
  function rSet(u) {
    $('stNom').value = u.name; $('stMail').textContent = u.email; $('stNews').checked = !!u.news;
    $('stMailNote').textContent = AUTH ? 'Ton identifiant de connexion.' : 'Compte de démonstration enregistré sur cet appareil.';
    q('[data-online]').forEach(el => { el.hidden = !AUTH; });
  }
  function rDevice(tk, od) {
    const has = tk.length + od.length; $('meDevice').hidden = !has; if (!has) return;
    $('meDevList').innerHTML = tk.map(t => `<div class="card me-dev"><span class="badge">Billet</span><div><b>${esc(t.id)}</b><small class="mute">${esc(t.name)} · ${esc((t.items || []).map(i => i.q + '× ' + i.n).join(', '))}</small></div><a class="btn sm" href="${U.link('billet.html', t.id, t.k)}">Ouvrir</a></div>`).join('')
      + od.map(o => orderCard(o)).join('');
  }

  /* ---------- navigation par onglets ---------- */
  function panel() {
    let h = location.hash.slice(1).split('=')[0]; if (h === 'parametres') h = 'reglages';
    if (!PANELS.includes(h)) h = 'accueil';
    q('.me-p').forEach(p => { const on = p.dataset.p === h; if (on && p.hidden) { p.hidden = false; p.classList.remove('in'); void p.offsetWidth; p.classList.add('in'); } else if (!on) p.hidden = true; });
    q('.me-nav a[data-t]').forEach(a => { const on = a.dataset.t === h; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); if (on && matchMedia('(max-width:900px)').matches) a.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); });
  }

  function render() {
    const u = U.ACC.user(), tk = tix(), od = orders();
    $('meOut').hidden = !!u; $('meIn').hidden = !u;
    if (!u) { $('meDemo').innerHTML = U.passCard({ id: 'S48-7XQ2K', name: 'Ton nom ici', items: [{ q: 1, n: 'Laissez-Passer 48 h' }], total: 59, slot: 0 }); U.passFx($('meDemo'), [{ id: 'S48-7XQ2K', name: 'Ton nom ici' }]); rDevice(tk, od); return; }
    $('meDevice').hidden = true;
    $('meAv').textContent = U.initials(u.name); $('meHi').textContent = 'Salut ' + u.name.split(' ')[0];
    $('meMail').textContent = u.email + (u.adm ? ' · équipe organisatrice' : '');
    $('meAdm').hidden = !u.adm;
    const d = days(); $('meCd').innerHTML = d > 0 ? `<b>J-${d}</b><span>avant l’ouverture<br>18 juin · 18 h</span>` : '<b>C’est parti</b><span>48 h non-stop</span>';
    rNext(tk); rCheck(u, tk); rMinis(od); rPasses(tk); rOrders(od); rPlan(); rSet(u);
  }
  async function pull() {
    if (!AUTH || !AUTH.user()) { server = []; serverTix = []; return; }
    [server, serverTix] = await Promise.all([AUTH.mine('commandes_boutique'), AUTH.mine('billets')]);
  }
  async function follow() {
    if (AUTH) { for (const o of orders()) if (o.jeton) { const r = await U.rpc('commande_publique', { p_id: o.id, p_jeton: o.jeton }); if (r && r.statut && track[o.id] !== r.statut) { track[o.id] = r.statut; render(); } } return; }
    const db = await getDb(); if (!db) return;
    orders().forEach(o => db.doc('suivi/' + o.id).get().then(s => { const v = s.exists && s.data() && s.data().statut; if (v && track[o.id] !== v) { track[o.id] = v; render(); } }).catch(() => { }));
  }
  async function all() { render(); await pull(); render(); panel(); follow(); }

  document.addEventListener('DOMContentLoaded', () => safe(() => {
    const m = location.hash.match(/^#o=(.+)$/);
    if (m) { const o = store.get('orders', []).find(x => x.id === decodeURIComponent(m[1])); if (o) { location.replace(U.link('commande.html', o.id, o.jeton)); return; } }
    all(); addEventListener('hashchange', panel);
    if (AUTH) AUTH.on(() => { if (U.ACC.user()) U.closeAll(); all(); });
    document.getElementById('accBody').addEventListener('submit', () => setTimeout(() => { if (U.ACC.user()) U.closeAll(); all(); }, 1500));
    setInterval(() => { if (!document.hidden) follow(); }, 30000);
    document.addEventListener('click', e => {
      const qb = e.target.closest('[data-qr]'), qf = e.target.closest('[data-qrfull]'), cal = e.target.closest('[data-cal]'), dl = e.target.closest('[data-dl]');
      const find = id => tix().find(t => t.id === id);
      if (qb || qf) { const t = find((qb || qf).dataset.qr || (qf && qf.dataset.qrfull)); if (t) U.qrFull(t); return; }
      if (cal) { const t = find(cal.dataset.cal); if (t) saveBlob(U.ics(t), 'sursis48-' + t.id + '.ics', $('stErr'), ''), toast('Fichier agenda téléchargé : ouvre-le pour l’ajouter.'); return; }
      if (dl) { const t = find(dl.dataset.dl); if (!t) return; const cv = document.createElement('canvas'); U.drawTicket(cv, t).then(() => cv.toBlob(b => { saveBlob(b, 'laissez-passer-sursis48-' + t.id + '.png', $('stErr'), ''); toast('Billet téléchargé.'); }, 'image/png')); }
    });
    $('fName').addEventListener('submit', async e => {
      e.preventDefault(); const n = $('stNom').value.trim(); if (n.length < 2) { $('stErr').textContent = 'Indique ton prénom et ton nom.'; return; }
      if (AUTH) await AUTH.setName(n); else { const a = store.get('acc', null); if (a) { a.name = n; store.set('acc', a); } }
      $('stErr').textContent = ''; render(); toast('Nom enregistré.');
    });
    $('stNews').addEventListener('change', async e => { if (AUTH) await AUTH.setAlert(e.target.checked); else { const a = store.get('acc', null); if (a) { a.news = e.target.checked; store.set('acc', a); } } render(); toast(e.target.checked ? 'Alerte adresse activée.' : 'Alerte adresse désactivée.'); });
    $('fPw').addEventListener('submit', async e => {
      e.preventDefault(); const pw = $('stPw').value; if (pw.length < 8) { $('stErr').textContent = 'Le mot de passe doit faire au moins 8 caractères.'; return; }
      try { await AUTH.newPassword(pw); $('stPw').value = ''; $('stErr').textContent = ''; toast('Mot de passe changé.'); } catch (x) { $('stErr').textContent = x.message; }
    });
    $('stOut').addEventListener('click', async () => { if (AUTH) await AUTH.signOut(); else store.set('sess', null); toast('Déconnecté·e. À bientôt !'); location.hash = ''; all(); });
    $('stDel').addEventListener('click', async e => {
      const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Confirmer la suppression définitive'; return; }
      try { if (AUTH) await AUTH.deleteAccount(); else { store.set('acc', null); store.set('sess', null); } toast('Compte supprimé.'); location.hash = ''; all(); } catch (x) { $('stErr').textContent = x.message; }
    });
  }));
})();

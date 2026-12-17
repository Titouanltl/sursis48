/* Back-office SURSIS // 48 : tableau de bord en direct, boutique, stock, modération, messages */
(function () {
  const D = window.S48, U = window.SITE, { $, q, esc, getDb, saveBlob, safe, uid, toast, eur, openEl } = U;
  const COLS = ['commandes', 'resa', 'votes', 'newsletter', 'contacts', 'mur', 'boutique', 'ventes', 'stock', 'profils'];
  const NAMES = { commandes: 'Billets', resa: 'Réservations ateliers', votes: 'Votes battle', newsletter: 'Newsletter', contacts: 'Messages', mur: 'Tags du mur', boutique: 'Commandes boutique', ventes: 'Ventes (stock)', stock: 'Stock fixé', profils: 'Comptes' };
  const data = Object.fromEntries(COLS.map(c => [c, []]));
  const STAT = ['payée', 'préparée', 'expédiée', 'retirée', 'annulée'];
  const LBL = { 'payée': 'À préparer', 'préparée': 'Préparée', 'expédiée': 'Expédiée', 'retirée': 'Retirée', 'annulée': 'Annulée' };
  let db = null, sec = 'vue';
  const mask = e => { const [a, b] = String(e || '').split('@'); return b ? a.slice(0, 2) + '•••@' + b : '•••'; };
  const dt = iso => { const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }) + ' · ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }); };
  const ago = iso => { const m = Math.round((Date.now() - new Date(iso)) / 6e4); return m < 1 ? 'à l’instant' : m < 60 ? `il y a ${m} min` : m < 1440 ? `il y a ${Math.round(m / 60)} h` : `il y a ${Math.round(m / 1440)} j`; };
  const bar = (label, v, max, sub) => `<div class="db-r"><span>${esc(label)}</span><span class="db-g"><i style="--w:${max ? Math.min(100, v / max * 100).toFixed(1) : 0}%"></i></span><b>${sub ?? v}</b></div>`;
  const kpis = a => a.map(([n, v, s]) => `<div class="kpi card"><b>${esc(String(v))}</b><span>${n}</span>${s ? `<small>${s}</small>` : ''}</div>`).join('');
  /* sur mobile, chaque cellule affiche le titre de sa colonne (les en-têtes de tableau sont masqués) */
  const labelRows = () => document.querySelectorAll('.tr.th').forEach(th => { const hs = [...th.children].map(x => x.textContent.trim()); let r = th.nextElementSibling; while (r && r.classList.contains('tr') && !r.classList.contains('th')) { [...r.children].forEach((c, i) => { if (i && hs[i] && !c.dataset.l) c.dataset.l = hs[i]; }); r = r.nextElementSibling; } });
  let lblT = 0; new MutationObserver(() => { clearTimeout(lblT); lblT = setTimeout(labelRows, 30); }).observe(document.documentElement, { childList: true, subtree: true });
  const tbl = (cls, head, rows, empty) => `<div class="tr th ${cls}">${head.map(h => `<span>${h}</span>`).join('')}</div>` + (rows.length ? rows.join('') : `<div class="tr"><span class="mute">${empty}</span></div>`);
  const sortAt = a => a.slice().sort((x, y) => String(y.at || y.cree_le).localeCompare(String(x.at || x.cree_le)));
  const badge = s => `<span class="badge st-${esc(s)}">${LBL[s] || esc(s)}</span>`;
  const okB = () => data.boutique.filter(o => o.statut !== 'annulée');
  const sold = () => { const o = {}; data.ventes.forEach(v => (v.items || []).forEach(i => { const k = i.sku + '|' + (i.v || ''); o[k] = (o[k] || 0) + (+i.q || 0); })); return o; };
  const over = () => Object.fromEntries(data.stock.filter(s => s.st).map(s => [s._id, s.st]));
  function stockLines() { const s = sold(), ov = over(), L = []; D.SHOP.forEach(p => Object.keys(p.st).forEach(v => { const b = ov[p.id] && typeof ov[p.id][v] === 'number' ? ov[p.id][v] : p.st[v], sd = s[p.id + '|' + v] || 0; L.push({ p, v, b, sd, l: Math.max(0, b - sd) }); })); return L; }

  /* ---------- badges du menu ---------- */
  function badges() {
    const todo = data.boutique.filter(o => o.statut === 'payée').length, low = stockLines().filter(x => x.b > 0 && x.l < 10).length, msg = data.contacts.filter(m => !m.traite).length;
    [['bTodo', todo], ['bLow', low], ['bMsg', msg]].forEach(([id, n]) => { $(id).textContent = n || ''; $(id).hidden = !n; });
  }

  /* ---------- vue d'ensemble ---------- */
  function rVue() {
    const C = data.commandes, places = C.reduce((s, c) => s + (+c.places || 0), 0), caB = C.reduce((s, c) => s + (+c.total || 0), 0), caS = okB().reduce((s, o) => s + (+o.total || 0), 0);
    $('kpis').innerHTML = kpis([['Chiffre d’affaires total', eur(caB + caS), `billets ${eur(caB)} · boutique ${eur(caS)}`], ['Billets vendus', places, `${C.length} commandes`], ['Commandes boutique', okB().length, okB().length ? 'panier moyen ' + eur(caS / okB().length) : ''], ['Comptes créés', data.profils.length, db.mode === 'supabase' ? '' : 'visible en ligne'], ['Inscrits newsletter', data.newsletter.length], ['Messages à traiter', data.contacts.filter(m => !m.traite).length], ['Réservations ateliers', data.resa.length], ['Votes battle', data.votes.length]]);
    const todo = [], nb = data.boutique.filter(o => o.statut === 'payée').length, nm = data.contacts.filter(m => !m.traite).length, low = stockLines().filter(x => x.b > 0 && x.l < 10);
    const occ = {}; C.forEach(c => { if (typeof c.slot === 'number') occ[c.slot] = (occ[c.slot] || 0) + (+c.places || 0); });
    const full = D.ENTRIES.filter(h => (occ[h] || 0) >= D.ECAP * .8);
    if (nb) todo.push(`<li><a href="#boutique" data-go="boutique" data-f="payée"><b>${nb}</b> commande${nb > 1 ? 's' : ''} boutique à préparer</a></li>`);
    if (nm) todo.push(`<li><a href="#messages" data-go="messages"><b>${nm}</b> message${nm > 1 ? 's' : ''} à traiter</a></li>`);
    if (low.length) todo.push(`<li><a href="#stock" data-go="stock"><b>${low.length}</b> taille${low.length > 1 ? 's' : ''} presque épuisée${low.length > 1 ? 's' : ''} : ${low.slice(0, 3).map(x => esc(x.p.n + (x.v ? ' ' + x.v : ''))).join(', ')}${low.length > 3 ? '…' : ''}</a></li>`);
    if (full.length) todo.push(`<li><a href="#billets" data-go="billets"><b>${full.length}</b> créneau${full.length > 1 ? 'x' : ''} d’arrivée rempli${full.length > 1 ? 's' : ''} à plus de 80 %</a></li>`);
    $('todo').innerHTML = todo.join('') || '<li class="ok">Rien en attente, tout est à jour.</li>';
    const days = [...Array(14)].map((_, i) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - 13 + i); return d; });
    const k = d => d.toISOString().slice(0, 10), byB = {}, byS = {};
    C.forEach(c => { const x = k(new Date(new Date(c.at).setHours(0, 0, 0, 0))); byB[x] = (byB[x] || 0) + (+c.total || 0); });
    okB().forEach(o => { const x = k(new Date(new Date(o.at).setHours(0, 0, 0, 0))); byS[x] = (byS[x] || 0) + (+o.total || 0); });
    const mx = Math.max(1, ...days.map(d => (byB[k(d)] || 0) + (byS[k(d)] || 0)));
    $('chart').innerHTML = days.map(d => { const b = byB[k(d)] || 0, s = byS[k(d)] || 0; return `<div class="col" title="${d.toLocaleDateString('fr-FR')} : ${eur(b + s)}"><div class="stk"><i class="s2" style="height:${(s / mx * 100).toFixed(1)}%"></i><i class="s1" style="height:${(b / mx * 100).toFixed(1)}%"></i></div><small>${d.getDate()}</small></div>`; }).join('');
    const ev = [...C.map(c => ({ at: c.at, t: `🎟 ${esc(c.nom || 'Billet')} · ${(c.items || []).map(i => i.q + '× ' + esc(i.n)).join(', ')} · ${eur(c.total)}` })),
      ...data.boutique.map(o => ({ at: o.at, t: `🛍 ${esc(o.client ? o.client.nom : '')} · commande ${esc(o._id)} · ${eur(o.total)}` })),
      ...data.contacts.map(m => ({ at: m.at, t: `✉ ${esc(m.nom)} · ${esc(m.sujet || 'message')}` })),
      ...data.newsletter.map(n => ({ at: n.at, t: `📬 Nouvel inscrit newsletter (${esc(n.source || 'site')})` })),
      ...data.profils.map(p => ({ at: p.cree_le, t: `👤 Compte créé : ${esc(p.nom || p.email || '')}` }))].sort((a, b) => String(b.at).localeCompare(String(a.at))).slice(0, 10);
    $('feed').innerHTML = ev.length ? ev.map(e => `<div class="fd"><span>${e.t}</span><small class="mute">${ago(e.at)}</small></div>`).join('') : '<p class="mute">Pas encore d’activité.</p>';
  }

  /* ---------- billetterie ---------- */
  function rBillets() {
    const C = data.commandes, places = C.reduce((s, c) => s + (+c.places || 0), 0), cap = D.ECAP * D.ENTRIES.length;
    $('tk').innerHTML = kpis([['Billets vendus', places, `${Math.round(places / cap * 100)} % de la jauge totale`], ['Chiffre d’affaires', eur(C.reduce((s, c) => s + (+c.total || 0), 0))], ['Commandes', C.length], ['Billets par commande', C.length ? (places / C.length).toFixed(1).replace('.', ',') : '0']]);
    const occ = {}; C.forEach(c => { if (typeof c.slot === 'number') occ[c.slot] = (occ[c.slot] || 0) + (+c.places || 0); });
    $('slots').innerHTML = D.ENTRIES.map(h => bar(`${D.ds(h)} ${D.hm(h)}`, occ[h] || 0, D.ECAP, `${occ[h] || 0} / ${D.ECAP}`)).join('');
    const pr = {}; C.forEach(c => (c.items || []).forEach(i => { pr[i.n] = (pr[i.n] || 0) + (+i.q || 0); }));
    const all = [...D.PASSES, ...D.EXTRAS], pm = Math.max(1, ...all.map(p => pr[p.n] || 0));
    $('prods').innerHTML = all.map(p => bar(p.n, pr[p.n] || 0, pm, `${pr[p.n] || 0} · ${eur((pr[p.n] || 0) * p.p)}`)).join('');
    const s = $('tq').value.trim().toLowerCase();
    const rows = sortAt(C).filter(c => !s || [c._id, c.nom, c.email].join(' ').toLowerCase().includes(s)).slice(0, 80);
    $('tt').innerHTML = tbl('t5', ['Date', 'N° · nom', 'Contenu', 'Arrivée', 'Total'], rows.map(c => `<div class="tr t5"><span>${dt(c.at)}</span><span><b>${esc(c._id)}</b><br><small class="mute">${esc(c.nom || '—')} · ${esc(mask(c.email))}${c.demo ? ' · démo' : ''}</small></span><span>${esc((c.items || []).map(i => i.q + '× ' + i.n).join(', '))}</span><span>${typeof c.slot === 'number' ? D.ds(c.slot) + ' ' + D.hm(c.slot) : '—'}</span><span><b>${eur(c.total)}</b></span></div>`), 'Aucun billet vendu pour l’instant.');
  }

  /* ---------- boutique ---------- */
  function rBoutique() {
    const all = data.boutique, ok = okB(), ca = ok.reduce((s, o) => s + (+o.total || 0), 0), art = ok.reduce((s, o) => s + (o.items || []).reduce((x, i) => x + (+i.q || 0), 0), 0);
    $('bk').innerHTML = kpis([['Chiffre d’affaires', eur(ca)], ['Commandes', ok.length, `${all.length - ok.length} annulée(s)`], ['Panier moyen', ok.length ? eur(ca / ok.length) : '0 €'], ['Articles vendus', art], ['À préparer', all.filter(o => o.statut === 'payée').length], ['À expédier ou retirer', all.filter(o => o.statut === 'préparée').length], ['Retraits sur place', ok.filter(o => o.livraison && o.livraison.mode !== 'home').length], ['Livraisons', ok.filter(o => o.livraison && o.livraison.mode === 'home').length]]);
    const s = $('bq').value.trim().toLowerCase(), f = $('bf').value;
    const rows = sortAt(all).filter(o => (!f || o.statut === f) && (!s || [o._id, o.client && o.client.nom, o.client && o.client.email].join(' ').toLowerCase().includes(s))).slice(0, 80);
    $('bo').innerHTML = tbl('o6', ['N° · date', 'Client', 'Articles', 'Total', 'Statut', ''], rows.map(o => `<div class="tr o6"><span><b>${esc(o._id)}</b><br><small class="mute">${dt(o.at)}${o.demo ? ' · démo' : ''}</small></span><span>${esc(o.client ? o.client.nom : '')}<br><small class="mute">${o.livraison && o.livraison.mode === 'home' ? '📦 ' + esc(`${o.livraison.cp || ''} ${o.livraison.ville || ''}`) : '🏢 retrait sur place'}</small></span><span>${esc((o.items || []).map(i => i.q + '× ' + i.n + (i.v ? ' (' + i.v + ')' : '')).join(', '))}</span><span><b>${eur(+o.total || 0)}</b>${o.promo ? `<br><small class="mute">${esc(o.promo)}</small>` : ''}</span><span>${badge(o.statut)}</span><span><button type="button" class="btn ghost sm" data-od="${esc(o._id)}">Ouvrir</button></span></div>`), f || s ? 'Aucune commande ne correspond.' : 'Aucune commande boutique pour l’instant.');
  }
  function orderSheet(id) {
    const o = data.boutique.find(x => x._id === id); if (!o) return;
    const c = o.client || {}, l = o.livraison || {}, home = l.mode === 'home', next = o.statut === 'payée' ? 'préparée' : o.statut === 'préparée' ? (home ? 'expédiée' : 'retirée') : null;
    $('odmB').innerHTML = `<p class="eyebrow">Commande boutique</p><h3 id="odmT">${esc(o._id)} ${badge(o.statut)}</h3><p class="mute small">Passée le ${dt(o.at)}${o.maj ? ' · mise à jour ' + dt(o.maj) : ''} · paiement ${esc(o.paiement || 'démonstration')}</p>
      <div class="sheet"><div><small class="mute">Client</small><b>${esc(c.nom)}</b><a class="tlink" href="mailto:${esc(c.email)}?subject=${encodeURIComponent('Ta commande SURSIS // 48 ' + o._id)}">${esc(c.email)}</a>${c.tel ? `<span>${esc(c.tel)}</span>` : ''}</div>
      <div><small class="mute">Livraison</small><b>${home ? 'À domicile, Colissimo' : 'Retrait sur place'}</b><span>${home ? esc(`${l.adresse}, ${l.cp} ${l.ville}`) : 'Comptoir Reliques, Hall'}</span></div></div>
      <div class="sheet-l">${(o.items || []).map(i => `<div class="sum-r"><span>${i.q} × ${esc(i.n)}${i.v ? ' (' + esc(i.v) + ')' : ''}</span><b>${eur((+i.p || 0) * i.q)}</b></div>`).join('')}
      <div class="sum-r mute"><span>Sous-total</span><span>${eur(o.sousTotal)}</span></div>${+o.remise ? `<div class="sum-r mute"><span>Remise ${esc(o.promo)}</span><span>− ${eur(o.remise)}</span></div>` : ''}<div class="sum-r mute"><span>Livraison</span><span>${+o.port ? eur(o.port) : 'Gratuite'}</span></div><div class="sum-t"><span>Total</span><b>${eur(o.total)}</b></div></div>
      <p class="small"><b>Changer le statut</b> (le client reçoit un email)</p>
      <div class="st-btns">${STAT.map(s => `<button type="button" class="var${s === o.statut ? ' on' : ''}" data-set="${s}" data-id="${esc(o._id)}">${LBL[s]}</button>`).join('')}</div>
      ${next ? `<button type="button" class="btn" data-set="${next}" data-id="${esc(o._id)}">Passer à « ${LBL[next]} » <span class="ar">→</span></button>` : ''}`;
    openEl($('odm'));
  }
  async function setStatus(id, st) {
    const o = data.boutique.find(x => x._id === id); if (!o || !db || o.statut === st) return;
    const n = { ...o, statut: st, maj: new Date().toISOString() }; delete n._id;
    try {
      await db.doc('boutique/' + id).set(n);
      await db.doc('suivi/' + id).set({ statut: st, at: n.maj });
      if (st === 'annulée') await db.doc('ventes/' + id).delete();
      else if (o.statut === 'annulée') await db.doc('ventes/' + id).set({ items: (o.items || []).map(i => ({ sku: i.sku, v: i.v || '', q: i.q })), total: o.total, at: o.at });
      o.statut = st; toast(`${id} : ${LBL[st]}.`); if ($('odm').classList.contains('open')) orderSheet(id); render();
    } catch (e) { toast('Modification refusée par la base.'); }
  }

  /* ---------- stock ---------- */
  function rStock() {
    const L = stockLines();
    $('bs').innerHTML = tbl('s5', ['Produit', 'Vendus', 'Restants', 'Stock de départ', ''], L.map(x => `<div class="tr s5"><span><b>${esc(x.p.n)}</b>${x.v ? ' · ' + esc(x.v) : ''}</span><span>${x.sd}</span><span class="${x.l < 10 ? 'st-low' : ''}">${x.l}${x.l === 0 ? ' · épuisé' : x.l < 10 ? ' · bas' : ''}</span><span><input type="number" min="0" max="9999" value="${x.b}" data-sku="${x.p.id}" data-v="${esc(x.v)}" aria-label="Stock de départ ${esc(x.p.n)} ${esc(x.v)}"></span><span><button type="button" class="btn ghost sm" data-save="${x.p.id}">Valider</button></span></div>`), '');
  }
  async function saveStock(sku) {
    const st = {}; q(`#bs input[data-sku="${sku}"]`).forEach(i => { st[i.dataset.v] = Math.max(0, Math.min(9999, Math.round(+i.value || 0))); });
    try { await db.doc('stock/' + sku).set({ st, at: new Date().toISOString() }); toast('Stock mis à jour pour tous les visiteurs.'); } catch (_) { toast('Modification refusée par la base.'); }
  }

  /* ---------- expériences ---------- */
  function rXp() {
    const ac = {}; data.resa.forEach(r => { ac[r.act] = (ac[r.act] || 0) + 1; });
    $('acts').innerHTML = D.ACTS.map(a => { const cap = a.r.reduce((s, [x, y]) => s + (y - x) * 2 * a.cap, 0); return bar(a.n, ac[a.id] || 0, cap, `${ac[a.id] || 0} / ${cap}`); }).join('');
    const vt = {}; data.votes.forEach(v => { vt[v.crew] = (vt[v.crew] || 0) + 1; }); const tv = Math.max(1, data.votes.length);
    $('votes').innerHTML = D.CREWS.map(c => bar(c.n, vt[c.id] || 0, tv, `${vt[c.id] || 0} · ${Math.round((vt[c.id] || 0) / tv * 100)} %`)).join('') + `<p class="mute small">${data.votes.length} vote${data.votes.length > 1 ? 's' : ''} au total.</p>`;
    $('murA').innerHTML = sortAt(data.mur).slice(0, 60).map(t => `<div class="mtag"><span style="color:${/^#[0-9A-Fa-f]{6}$/.test(t.color || '') ? t.color : '#F2F0EB'}">${esc(t.name)}</span><small class="mute">${ago(t.at)}</small><button type="button" class="x" data-deltag="${esc(t._id)}" aria-label="Supprimer le tag ${esc(t.name)}">✕</button></div>`).join('') || '<p class="mute">Aucun tag sur le mur.</p>';
  }

  /* ---------- messages ---------- */
  function rMsgs() {
    const f = $('mf').value, a = sortAt(data.contacts).filter(m => f === 'todo' ? !m.traite : f === 'done' ? m.traite : true);
    $('msgs').innerHTML = a.map(m => `<article class="msg card${m.traite ? ' done' : ''}"><div class="msg-h"><div><b>${esc(m.nom)}</b> · <span class="mute">${esc(m.email)}</span><br><small class="mute">${dt(m.at)}${m.demo ? ' · démo' : ''}</small></div><span class="badge">${esc(m.sujet || 'Message')}</span></div><p>${esc(m.message)}</p>
      <div class="row"><a class="btn sm" href="mailto:${esc(m.email)}?subject=${encodeURIComponent('Re : ' + (m.sujet || 'ton message') + ' — SURSIS // 48')}">Répondre par email</a><button type="button" class="btn ghost sm" data-done="${esc(m._id)}">${m.traite ? 'Remettre à traiter' : 'Marquer comme traité'}</button></div></article>`).join('')
      || `<div class="empty card"><p class="mute">${f === 'todo' ? 'Aucun message à traiter.' : 'Aucun message.'}</p></div>`;
  }
  async function toggleDone(id) {
    const m = data.contacts.find(x => x._id === id); if (!m) return; const n = { ...m, traite: !m.traite }; delete n._id;
    try { await db.doc('contacts/' + id).set(n); m.traite = n.traite; render(); } catch (_) { toast('Modification refusée par la base.'); }
  }

  /* ---------- newsletter, comptes, données ---------- */
  function rNews() {
    const by = {}; data.newsletter.forEach(n => { by[n.source || 'site'] = (by[n.source || 'site'] || 0) + 1; });
    $('nk').innerHTML = kpis([['Inscrits', data.newsletter.length], ...Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([s, n]) => ['Depuis « ' + s + ' »', n])]);
    $('news').innerHTML = tbl('n3', ['Date', 'Email', 'Inscrit depuis'], sortAt(data.newsletter).slice(0, 100).map(n => `<div class="tr n3"><span>${dt(n.at)}</span><span>${esc(n.email)}${n.demo ? ' <small class="mute">démo</small>' : ''}</span><span>${esc(n.source || '')}</span></div>`), 'Aucun inscrit pour l’instant.');
  }
  function rAccs() {
    $('accs').innerHTML = db.mode !== 'supabase' ? '<div class="tr"><span class="mute">Les comptes visiteurs sont gérés par Supabase Auth : cette liste se remplit sur le site en ligne.</span></div>'
      : tbl('n4', ['Créé le', 'Nom', 'Email', 'Alerte adresse'], sortAt(data.profils).map(p => `<div class="tr n4"><span>${dt(p.cree_le)}</span><span><b>${esc(p.nom || '—')}</b></span><span>${esc(p.email || '')}</span><span>${p.alerte_adresse ? '✓ oui' : 'non'}</span></div>`), 'Aucun compte pour l’instant.');
  }
  function rData() { $('dbs').innerHTML = tbl('n3', ['Table', 'Lignes', 'Dont démo'], COLS.map(c => `<div class="tr n3"><span>${NAMES[c]}</span><span><b>${data[c].length}</b></span><span>${data[c].filter(x => x.demo).length}</span></div>`), ''); }

  const R = { vue: rVue, billets: rBillets, boutique: rBoutique, stock: rStock, experiences: rXp, messages: rMsgs, newsletter: rNews, comptes: rAccs, donnees: rData };
  function render() {
    const a = document.activeElement; badges();
    if (a && a.closest && a.closest('#bs') && a.matches('input')) return;
    safe(R[sec]);
  }
  function goSec(s) {
    if (!R[s]) s = 'vue'; sec = s;
    q('.bo-sec').forEach(x => { x.hidden = x.dataset.sec !== s; });
    q('.bo-nav a').forEach(a => a.classList.toggle('on', a.dataset.s === s));
    $('boSide').classList.remove('open'); $('boMenu').setAttribute('aria-expanded', 'false');
    render(); scrollTo({ top: 0 });
  }

  /* ---------- exports ---------- */
  function csv(kind) {
    let rows;
    if (kind === 'commandes') rows = [['numero', 'date', 'nom', 'email', 'contenu', 'places', 'creneau', 'total_eur'], ...sortAt(data.commandes).map(c => [c._id, c.at, c.nom, c.email, (c.items || []).map(i => i.q + 'x ' + i.n).join(' | '), c.places, typeof c.slot === 'number' ? D.dl(c.slot) + ' ' + D.hm(c.slot) : '', c.total])];
    else if (kind === 'boutique') rows = [['numero', 'date', 'nom', 'email', 'telephone', 'livraison', 'adresse', 'articles', 'sous_total', 'remise', 'port', 'total_eur', 'statut'], ...sortAt(data.boutique).map(o => [o._id, o.at, o.client && o.client.nom, o.client && o.client.email, o.client && o.client.tel, o.livraison && o.livraison.mode, o.livraison && o.livraison.mode === 'home' ? `${o.livraison.adresse}, ${o.livraison.cp} ${o.livraison.ville}` : '', (o.items || []).map(i => i.q + 'x ' + i.n + (i.v ? ' ' + i.v : '')).join(' | '), o.sousTotal, o.remise, o.port, o.total, o.statut])];
    else if (kind === 'contacts') rows = [['date', 'nom', 'email', 'sujet', 'message', 'traite'], ...sortAt(data.contacts).map(m => [m.at, m.nom, m.email, m.sujet, m.message, m.traite ? 'oui' : 'non'])];
    else rows = [['date', 'email', 'source'], ...sortAt(data.newsletter).map(n => [n.at, n.email, n.source])];
    const txt = rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(';')).join('\n');
    saveBlob(new Blob(['﻿' + txt], { type: 'text/csv' }), `sursis48-${kind}.csv`, $('live'), 'Export enregistré.');
  }

  /* ---------- données de démonstration ---------- */
  const pick = a => a[(Math.random() * a.length) | 0];
  const NOMS = ['Léa Martin', 'Hugo Bernard', 'Inès Petit', 'Noah Durand', 'Jade Leroy', 'Lucas Moreau', 'Chloé Simon', 'Nathan Laurent', 'Manon Michel', 'Enzo Garcia', 'Camille Roux', 'Théo Fournier', 'Sarah Girard', 'Louis Bonnet', 'Zoé Lambert'];
  const VILLES = [['44000', 'Nantes'], ['44600', 'Saint-Nazaire'], ['35000', 'Rennes'], ['49000', 'Angers'], ['75011', 'Paris'], ['85000', 'La Roche-sur-Yon']];
  const mail = n => n.split(' ')[0].toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '') + '.' + uid().slice(0, 3) + '@exemple.fr';
  async function seed() {
    const m = $('seedM'); m.textContent = 'Génération en cours…'; const now = Date.now(), agoD = d => new Date(now - Math.random() * d * 864e5).toISOString(), w = [];
    for (let i = 0; i < 26; i++) { const p = pick([D.PASSES[0], D.PASSES[0], D.PASSES[1], D.PASSES[2]]), qn = 1 + (Math.random() < .35), ex = Math.random() < .3 ? pick(D.EXTRAS) : null, n = pick(NOMS); w.push(['commandes/S48-D' + uid().slice(0, 4).toUpperCase(), { nom: n, email: mail(n), items: [{ n: p.n, q: qn }, ...(ex ? [{ n: ex.n, q: 1 }] : [])], total: p.p * qn + (ex ? ex.p : 0), slot: pick(D.ENTRIES), places: qn, at: agoD(13), demo: true }]); }
    for (let i = 0; i < 18; i++) { const a = pick(D.ACTS), r = pick(a.r); w.push(['resa/demo-' + uid(), { act: a.id, h: r[0], at: agoD(12), demo: true }]); }
    for (let i = 0; i < 34; i++) w.push(['votes/demo-' + uid(), { crew: pick(D.CREWS).id, at: agoD(10), demo: true }]);
    for (let i = 0; i < 12; i++) w.push(['mur/demo-' + uid(), { name: pick(['KAMI', 'NOX', 'RUST', 'LUNA', 'BETON', 'ZEF', 'ORA', 'VIBE', 'SKUL', 'MIRA']), color: pick(['#39FF14', '#8B53FE', '#F91A7F', '#F2F0EB']), at: agoD(8), demo: true }]);
    for (let i = 0; i < 22; i++) w.push(['newsletter/demo-' + uid(), { email: mail(pick(NOMS)), consent: true, source: pick(['index', 'commande', 'infos', 'billetterie']), at: agoD(13), demo: true }]);
    [['Accessibilité', 'Bonjour, est-ce que le rez-de-chaussée est accessible en fauteuil ?'], ['Billet', 'Je ne retrouve plus mon Laissez-Passer après avoir changé de téléphone.'], ['Bénévolat', 'On aimerait aider pendant les 48 h, comment s’inscrire ?'], ['Presse', 'Journaliste (fictif), est-il possible de visiter le lieu avant ?']].forEach(([s, msg]) => { const n = pick(NOMS); w.push(['contacts/demo-' + uid(), { nom: n, email: mail(n), sujet: s, message: msg, at: agoD(6), demo: true }]); });
    for (let i = 0; i < 16; i++) {
      const n = pick(NOMS), home = Math.random() < .45, [cp, ville] = pick(VILLES), items = [];
      for (let j = 0, k = 1 + (Math.random() < .5) + (Math.random() < .2); j < k; j++) { const p = pick(D.SHOP), v = pick(Object.keys(p.st)); if (!items.some(x => x.sku === p.id && x.v === v)) items.push({ sku: p.id, n: p.n, v, q: 1 + (Math.random() < .2), p: p.p }); }
      const sub = items.reduce((s, x) => s + x.p * x.q, 0), port = home && sub < D.SHIP.free ? D.SHIP.home : 0, id = 'B48-D' + uid().slice(0, 5).toUpperCase(), at = agoD(13);
      const st = pick(['payée', 'payée', 'préparée', home ? 'expédiée' : 'retirée']);
      w.push(['boutique/' + id, { client: { nom: n, email: mail(n), tel: '' }, livraison: home ? { mode: 'home', adresse: '12 rue de l’Exemple', cp, ville } : { mode: 'pickup' }, items, sousTotal: sub, remise: 0, promo: '', port, total: sub + port, statut: st, paiement: 'Carte (démonstration)', at, demo: true }]);
      w.push(['ventes/' + id, { items: items.map(x => ({ sku: x.sku, v: x.v, q: x.q })), total: sub + port, at, demo: true }]);
      w.push(['suivi/' + id, { statut: st, at, demo: true }]);
    }
    let ok = 0; for (const [p, v] of w) { try { await db.doc(p).set(v); ok++; } catch (e) { console.warn(p, e.message); } m.textContent = `Génération… ${ok}/${w.length}`; }
    m.textContent = ok === w.length ? `${ok} éléments de démonstration ajoutés.` : `${ok} sur ${w.length} ajoutés (le reste a été refusé par la base).`;
  }
  async function unseed() {
    const m = $('seedM'); let n = 0; m.textContent = 'Suppression…';
    for (const c of COLS) for (const d of data[c].slice()) if (d.demo) { try { await db.doc(c + '/' + d._id).delete(); if (c === 'boutique') await db.doc('suivi/' + d._id).delete(); n++; } catch (_) { } }
    m.textContent = n ? `${n} éléments de démonstration supprimés.` : 'Aucune donnée de démonstration à supprimer.';
  }

  /* ---------- démarrage ---------- */
  let started = false;
  function start() {
    if (started) return; started = true;
    $('boWho').textContent = db.who ? (db.who() || '') : 'mode démonstration';
    goSec(location.hash.slice(1));
    COLS.forEach(col => db.collection(col).onSnapshot(s => {
      data[col] = s.docs.map(d => Object.assign({}, d.data() || {}, { _id: d.id }));
      $('live').textContent = 'En direct · ' + new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      render();
    }, () => { $('live').textContent = 'Lecture de la base impossible : vérifie la connexion ou les droits.'; }));
  }
  const open = on => { $('gate').hidden = on; $('dash').hidden = !on; document.body.classList.toggle('bo-on', on); if (on) start(); };

  document.addEventListener('DOMContentLoaded', () => safe(async () => {
    db = await getDb(); $('gWait').hidden = true;
    if (!db) { $('ge').textContent = 'Aucune base disponible.'; return; }
    q('.adm-mode').forEach(el => { el.hidden = false; el.querySelector('span').textContent = db.label; });
    if (db.mode === 'supabase') {
      $('gl').hidden = false;
      if (db.who()) open(true);
      $('gl').addEventListener('submit', async e => { e.preventDefault(); $('ge').textContent = ''; const b = e.target.querySelector('button'); b.disabled = true; try { await db.login($('glE').value.trim(), $('glP').value); $('glP').value = ''; open(true); } catch (x) { $('ge').textContent = x.message; } b.disabled = false; });
      $('lock').addEventListener('click', async () => { await db.logout(); location.reload(); });
    } else {
      $('gf').hidden = false;
      open(!!sessionStorage.getItem('s48adm'));
      $('gf').addEventListener('submit', e => { e.preventDefault(); if ($('gc').value.trim() === '4848') { sessionStorage.setItem('s48adm', '1'); open(true); } else $('ge').textContent = 'Code incorrect.'; });
      $('lock').addEventListener('click', () => { sessionStorage.removeItem('s48adm'); open(false); });
    }
    addEventListener('hashchange', () => goSec(location.hash.slice(1)));
    $('boMenu').addEventListener('click', () => { const o = $('boSide').classList.toggle('open'); $('boMenu').setAttribute('aria-expanded', o); });
    document.addEventListener('click', e => {
      const t = e.target, g = t.closest('[data-go]'); if (g && g.dataset.f) { $('bf').value = g.dataset.f; }
      const c = t.closest('[data-csv]'); if (c) csv(c.dataset.csv);
      const s = t.closest('[data-save]'); if (s) saveStock(s.dataset.save);
      const od = t.closest('[data-od]'); if (od) orderSheet(od.dataset.od);
      const st = t.closest('[data-set]'); if (st) setStatus(st.dataset.id, st.dataset.set);
      const dn = t.closest('[data-done]'); if (dn) toggleDone(dn.dataset.done);
      const dl = t.closest('[data-deltag]'); if (dl) { if (!dl.dataset.sure) { dl.dataset.sure = 1; dl.textContent = 'Sûr ?'; return; } db.doc('mur/' + dl.dataset.deltag).delete().then(() => toast('Tag supprimé du mur.'), () => toast('Suppression refusée.')); }
    });
    $('bq').addEventListener('input', render); $('bf').addEventListener('change', render); $('tq').addEventListener('input', render); $('mf').addEventListener('change', render);
    $('seed').addEventListener('click', seed); $('unseed').addEventListener('click', unseed);
  }));
})();

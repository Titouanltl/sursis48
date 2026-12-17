/* Page d'un Laissez-Passer, ouverte depuis l'email (billet.html?id=…&k=…) ou depuis Mon compte */
(function () {
  const U = window.SITE, { $, esc, safe, saveBlob, T, toast } = U;
  const prm = new URLSearchParams(location.search), id = prm.get('id') || '', k = prm.get('k') || '';

  async function find() {
    if (!id) return null;
    const loc = T.all().find(x => x.id === id && (!k || !x.k || x.k === k));
    if (loc) return loc;
    if (k) {
      const r = await U.rpc('billet_public', { p_id: id, p_jeton: k });
      if (r && r.id) { const t = { id: r.id, k, name: r.nom, items: r.items || [], total: +r.total, slot: r.slot ?? '', at: r.at }; T.add(t); return t; }
    }
    return null;
  }

  document.addEventListener('DOMContentLoaded', () => safe(async () => {
    const t = await find();
    $('tkLoad').hidden = true;
    if (!t) { $('tkNone').hidden = false; return; }
    $('tkOk').hidden = false;
    document.title = 'Laissez-Passer ' + t.id + ' — SURSIS // 48';
    $('tkTitle').textContent = 'À très vite, ' + String(t.name || '').split(' ')[0];
    $('tkSub').textContent = 'Billet n° ' + t.id + (t.at ? ' · acheté le ' + new Date(t.at).toLocaleDateString('fr-FR') : '');
    $('tkCard').innerHTML = U.passCard(t, { big: true });
    U.passFx($('tkCard'), [t]);
    if (U.slotTxt(t)) $('tkSlot').innerHTML = `Ton créneau : <b>${esc(U.slotTxt(t))}</b>. Les entrées sont échelonnées : jamais plus de 650 personnes dans le bâtiment.`;
    const cal = () => saveBlob(U.ics(t), 'sursis48-' + t.id + '.ics', $('tkMsg'), 'Fichier agenda téléchargé : ouvre-le pour ajouter le festival à ton calendrier.');
    $('tkQr').onclick = () => U.qrFull(t);
    $('tkCard').addEventListener('click', e => { if (e.target.closest('[data-qrfull]')) U.qrFull(t); });
    $('tkDl').onclick = async () => { await U.drawTicket($('tkCv'), t); const b = await new Promise(r => $('tkCv').toBlob(r, 'image/png')); saveBlob(b, 'laissez-passer-sursis48-' + t.id + '.png', $('tkMsg'), 'Billet enregistré dans tes téléchargements.'); };
    $('tkCal').onclick = cal;
    if (location.hash === '#agenda') { $('tkCal').classList.add('hi'); cal(); toast('Ajout à l’agenda : ouvre le fichier téléchargé.'); }
  }));
})();

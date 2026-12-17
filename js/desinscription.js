/* Désinscription en un clic depuis l'email (desinscription.html?id=…&k=…) */
(function () {
  const U = window.SITE, { $, safe } = U;
  const prm = new URLSearchParams(location.search), id = prm.get('id') || '', k = prm.get('k') || '';
  document.addEventListener('DOMContentLoaded', () => safe(() => {
    $('unGo').addEventListener('click', async e => {
      const b = e.currentTarget; b.disabled = true; $('unErr').textContent = '';
      let ok = false;
      if (window.S48AUTH) ok = id && k ? await U.rpc('desinscription', { p_id: id, p_jeton: k }) === true : false;
      else { try { const db = await U.getDb(); if (db && id) { await db.doc('newsletter/' + id).delete(); ok = true; } } catch (_) { } }
      b.disabled = false;
      if (ok) { $('unAsk').hidden = true; $('unDone').hidden = false; }
      else $('unErr').textContent = 'Ce lien n’est plus valable : tu es sans doute déjà désinscrit·e. Sinon, écris-nous depuis la page Infos.';
    });
  }));
})();

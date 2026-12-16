/* Infos : section active dans le sommaire */
document.addEventListener('DOMContentLoaded', () => {
  const links = [...document.querySelectorAll('.info-nav a')];
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-40% 0px -55% 0px' });
  document.querySelectorAll('.blk').forEach(b => io.observe(b));
});
/* formulaire de contact : enregistré dans la base du site */
document.addEventListener('DOMContentLoaded', () => {
  const U = window.SITE, f = document.getElementById('cform'); if (!f) return;
  let sub = 'Billets';
  const S = document.getElementById('cfS');
  S.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; sub = b.dataset.s; S.querySelectorAll('[data-s]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  const M = document.getElementById('cfM'), C = document.getElementById('cfC');
  M.addEventListener('input', () => { C.textContent = M.value.length + ' / 1500'; });
  const u = U.ACC && U.ACC.user(); if (u) { document.getElementById('cfN').value = u.name; document.getElementById('cfE').value = u.email; }
  f.addEventListener('submit', async e => {
    e.preventDefault(); const err = document.getElementById('cfErr');
    const n = document.getElementById('cfN').value.trim(), em = document.getElementById('cfE').value.trim(), m = M.value.trim();
    if (!n || !/^\S+@\S+\.\S+$/.test(em) || m.length < 5) { err.textContent = 'Remplis ton nom, un email valide et ton message.'; return; }
    if (!document.getElementById('cfOk').checked) { err.textContent = 'Coche la case de consentement pour envoyer.'; return; }
    err.textContent = ''; const btn = f.querySelector('.btn'); btn.disabled = true;
    const db = await U.getDb(); let ok = false;
    if (db) { try { await db.doc('contacts/' + U.uid() + U.uid()).set({ nom: n, email: em, sujet: sub, message: m, at: new Date().toISOString() }); ok = true; } catch (_) { } }
    f.hidden = true; const d = document.getElementById('cdone'); d.hidden = false;
    document.getElementById('cdoneT').textContent = ok ? `Merci ${n.split(' ')[0]}, on te répond à ${em} sous 48 h ouvrées.` : 'Envoi en ligne indisponible ici : ton message n’a pas pu partir. Écris à contact@sursis48.fr.';
  });
});

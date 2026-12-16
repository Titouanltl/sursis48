/* Presse : téléchargements et copie du communiqué */
document.addEventListener('DOMContentLoaded', () => {
  const U = window.SITE, msg = document.getElementById('kitMsg');
  document.addEventListener('click', async e => {
    const k = e.target.closest('[data-dl]');
    if (k) { try { const r = await fetch(k.dataset.dl); const b = await r.blob(); U.saveBlob(b, k.dataset.n, msg, 'Visuel enregistré : ' + k.dataset.n); } catch (_) { msg.textContent = 'Téléchargement impossible ici : clic droit sur l’image pour l’enregistrer.'; } return; }
    const c = e.target.closest('[data-cp]'); if (!c) return;
    const el = document.getElementById('cpTxt').cloneNode(true); el.querySelectorAll('.row,.eyebrow').forEach(x => x.remove());
    const txt = 'SURSIS // 48 — Communiqué de presse, 16 décembre 2026\n\n' + [...el.querySelectorAll('h2,p')].map(p => p.textContent.trim()).join('\n\n') + '\n\nContact presse : presse@sursis48.fr';
    if (c.dataset.cp === 'copy') { try { await navigator.clipboard.writeText(txt); U.toast('Communiqué copié.'); } catch (_) { U.toast('Copie impossible ici.'); } }
    else U.saveBlob(new Blob([txt], { type: 'text/plain' }), 'communique-sursis48.txt', msg, 'Communiqué enregistré.');
  });
});

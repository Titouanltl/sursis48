/* Confidentialité : sommaire actif + effacement des données */
document.addEventListener('DOMContentLoaded', () => {
  const links = [...document.querySelectorAll('.info-nav a')];
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-40% 0px -55% 0px' });
  document.querySelectorAll('.blk').forEach(b => io.observe(b));
  const w = document.getElementById('wipe');
  w.addEventListener('click', () => {
    if (!w.dataset.sure) { w.dataset.sure = 1; w.textContent = 'Confirmer : tout effacer'; return; }
    try { Object.keys(localStorage).filter(k => k.startsWith('sursis48_')).forEach(k => localStorage.removeItem(k)); } catch (_) { }
    w.textContent = 'Données effacées'; w.disabled = true; window.SITE && SITE.toast('Toutes tes données ont été effacées de cet appareil.');
    setTimeout(() => location.reload(), 1200);
  });
});

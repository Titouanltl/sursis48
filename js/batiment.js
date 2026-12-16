/* page Le bâtiment : plan 3D + liste des zones */
document.addEventListener('DOMContentLoaded', () => {
  const root = document.querySelector('.p3');
  const api = window.initPlan3D ? window.initPlan3D(root, { start: S48.START }) : null;
  if (!api) root.classList.add('nogl');
  const LV = { cour: 'Extérieur', 0: 'Rez-de-chaussée', 1: '1er étage', 2: '2e étage', 3: '3e et 4e' };
  const CATS = { scene: 'Scènes', art: 'Art & ateliers', food: 'Bar & food', service: 'Services', secu: 'Sécurité' };
  const zones = api ? api.zones : [];
  const grid = document.getElementById('zgrid'), zf = document.getElementById('zf');
  let cur = 'all';

  function goTo(id) {
    if (!api) return;
    root.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => api.enter(id), 350);
  }
  function draw() {
    const order = ['cour', 0, 1, 2, 3];
    const list = zones.filter(z => cur === 'all' || z.cat === cur).sort((a, b) => order.indexOf(a.lv) - order.indexOf(b.lv));
    grid.innerHTML = list.map((z, i) => `
      <button type="button" class="zc card hov rise" data-cat="${z.cat}" data-id="${z.id}" style="transition-delay:${Math.min(i, 8) * .04}s">
        <span class="ph">${z.img ? `<img src="img/p/${z.img}.webp" alt="" loading="lazy">` : `<span class="zc-ico"></span>`}</span>
        <span class="zc-b"><span class="zc-m"><i></i>${CATS[z.cat]} · ${LV[z.lv]}</span><b>${z.n}</b><small>${z.h}</small></span>
        <span class="zc-go" aria-hidden="true">→</span>
      </button>`).join('');
    requestAnimationFrame(() => grid.querySelectorAll('.rise').forEach(el => el.classList.add('in')));
  }
  zf.innerHTML = [['all', 'Tout'], ...Object.entries(CATS)].map(([k, n]) => `<button type="button" class="chip" data-k="${k}" aria-pressed="${k === 'all'}">${k !== 'all' ? `<span class="dot" data-cat="${k}"></span>` : ''}${n}</button>`).join('');
  zf.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; cur = b.dataset.k; zf.querySelectorAll('[data-k]').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); });
  grid.addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b) goTo(b.dataset.id); });
  document.querySelectorAll('[data-zone]').forEach(b => b.addEventListener('click', () => goTo(b.dataset.zone)));
  draw();
  const qk = root.querySelector('.p3-quick');
  if (qk) qk.addEventListener('wheel', e => {
    if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
    const max = qk.scrollWidth - qk.clientWidth;
    if (max <= 0 || (e.deltaY < 0 && qk.scrollLeft <= 0) || (e.deltaY > 0 && qk.scrollLeft >= max - 1)) return;
    qk.scrollLeft += e.deltaY; e.preventDefault();
  }, { passive: false });
  const qw = root.querySelector('.p3-qw');
  if (qk && qw) {
    const l = qw.querySelector('.p3-qa.l'), r = qw.querySelector('.p3-qa.r');
    const upd = () => { const max = qk.scrollWidth - qk.clientWidth; l.hidden = qk.scrollLeft <= 2; r.hidden = qk.scrollLeft >= max - 2; };
    l.addEventListener('click', () => qk.scrollBy({ left: -qk.clientWidth * .7, behavior: 'smooth' }));
    r.addEventListener('click', () => qk.scrollBy({ left: qk.clientWidth * .7, behavior: 'smooth' }));
    qk.addEventListener('scroll', upd, { passive: true });
    new ResizeObserver(upd).observe(qk);
    new MutationObserver(upd).observe(qk, { childList: true });
    upd();
  }
});

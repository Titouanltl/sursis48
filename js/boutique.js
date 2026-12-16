/* Boutique : catalogue, fiche produit, ajout au panier (la commande se fait sur panier.html) */
(function () {
  const D = window.S48, U = window.SITE, { $, q, esc, safe, toast, openEl, closeAll, CART, eur, STOCK } = U;
  const P = id => D.SHOP.find(p => p.id === id);
  const keys = p => Object.keys(p.st);
  let cat = 'all', sort = 'pop', cur = null, curV = '', curQ = 1;
  const inCart = (sku, v) => CART.all().filter(l => l.sku === sku && l.v === v).reduce((s, l) => s + l.q, 0);
  const catName = c => (D.SHOP_CATS.find(x => x[0] === c) || [, ''])[1];

  function card(p) {
    const n = STOCK.leftAll(p), low = n > 0 && n < 25, multi = keys(p).length > 1;
    return `<article class="prod card hov" data-open="${p.id}">
      <div class="ph"><img src="${p.img}" alt="${esc(p.n)}" loading="lazy">${p.tag ? `<span class="tag">${esc(p.tag)}</span>` : ''}${n === 0 ? '<span class="tag out">Épuisé</span>' : ''}</div>
      <div class="prod-b"><small class="mute">${esc(catName(p.cat))}</small><h3 class="h3">${esc(p.n)}</h3>
      <div class="prod-r"><b class="price sm">${eur(p.p)}</b>${n === 0 ? '' : multi ? `<button type="button" class="btn ghost sm" data-open="${p.id}">Choisir</button>` : `<button type="button" class="btn sm" data-quick="${p.id}" aria-label="Ajouter ${esc(p.n)} au panier">Ajouter</button>`}</div>
      <p class="small ${low ? 'warn-t' : 'mute'}">${n === 0 ? 'Revient peut-être après la démolition.' : low ? `Plus que ${n} en stock` : 'En stock'}</p></div></article>`;
  }
  function grid() {
    let a = D.SHOP.filter(p => cat === 'all' || p.cat === cat);
    if (sort === 'asc') a = a.slice().sort((x, y) => x.p - y.p); else if (sort === 'desc') a = a.slice().sort((x, y) => y.p - x.p);
    $('grid').innerHTML = a.map(card).join('');
    $('gCount').textContent = `${a.length} produit${a.length > 1 ? 's' : ''}`;
  }

  /* ----- fiche produit ----- */
  function openP(id) {
    const p = P(id); if (!p) return; cur = p; curQ = 1;
    const ks = keys(p); curV = ks.length > 1 ? (ks.find(v => STOCK.left(p, v) > 0) || ks[0]) : ks[0];
    $('pmImg').src = p.img; $('pmImg').alt = p.n; $('pmCat').textContent = catName(p.cat); $('pmT').textContent = p.n; $('pmP').textContent = eur(p.p); $('pmD').textContent = p.d;
    $('pmF').innerHTML = p.f.map(f => `<li>${esc(f)}</li>`).join('') + (p.pickup ? '<li>Retrait sur place uniquement</li>' : '');
    $('pmG').hidden = p.vk !== 'Taille';
    pmUpd(); openEl($('pm'));
    history.replaceState(null, '', '#p=' + p.id);
  }
  function pmUpd() {
    const p = cur, ks = keys(p);
    $('pmV').innerHTML = ks.length > 1 ? `<p class="small"><b>${esc(p.vk)}</b> : ${esc(curV)}</p><div class="vars" role="radiogroup" aria-label="${esc(p.vk)}">${ks.map(v => { const n = STOCK.left(p, v); return `<button type="button" role="radio" class="var${v === curV ? ' on' : ''}" aria-checked="${v === curV}" data-v="${esc(v)}" ${n ? '' : 'disabled'}>${esc(v)}</button>`; }).join('')}</div>` : '';
    const n = STOCK.left(p, curV) - inCart(p.id, curV);
    curQ = Math.max(1, Math.min(curQ, Math.max(1, n)));
    $('pmQ').textContent = curQ;
    $('pmSt').textContent = n <= 0 ? (STOCK.left(p, curV) ? 'Tout le stock restant est déjà dans ton panier.' : 'Épuisé dans cette version.') : n < 15 ? `Plus que ${n} disponible${n > 1 ? 's' : ''}.` : 'En stock, expédié sous 48 h.';
    $('pmSt').className = 'small pm-st' + (n < 15 ? ' warn-t' : '');
    $('pmAdd').disabled = n <= 0;
  }
  function add(p, v, qn) {
    const n = STOCK.left(p, v) - inCart(p.id, v);
    if (n <= 0) { toast('Plus de stock disponible pour ce produit.'); return false; }
    CART.add(p.id, v, Math.min(qn, n));
    added(p, v);
    return true;
  }
  function added(p, v) {
    const b = $('addBar'); $('abImg').src = p.img; $('abT').textContent = `${p.n}${v ? ' (' + v + ')' : ''} ajouté au panier`;
    $('abN').textContent = `${CART.count()} article${CART.count() > 1 ? 's' : ''} · ${eur(CART.total())}`;
    b.classList.add('on'); clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('on'), 5000);
    const pill = $('openCart'); pill && pill.animate([{ transform: 'scale(1.15)' }, { transform: 'none' }], { duration: 320 });
  }

  document.addEventListener('DOMContentLoaded', () => safe(() => {
    /* ancien lien de suivi : redirige vers le compte */
    const m0 = location.hash.match(/^#o=(.+)$/); if (m0) { location.replace('compte.html#o=' + m0[1]); return; }
    $('cats').innerHTML = D.SHOP_CATS.map(([k, n]) => `<button type="button" role="tab" class="chip${k === cat ? ' on' : ''}" aria-selected="${k === cat}" data-cat="${k}">${n}</button>`).join('');
    grid();
    STOCK.on(() => { grid(); if (cur && $('pm').classList.contains('open')) pmUpd(); });
    $('cats').addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (!b) return; cat = b.dataset.cat; q('#cats .chip').forEach(c => { c.classList.toggle('on', c === b); c.setAttribute('aria-selected', c === b); }); grid(); });
    $('sort').addEventListener('change', e => { sort = e.target.value; grid(); });
    $('grid').addEventListener('click', e => {
      const qk = e.target.closest('[data-quick]'); if (qk) { e.stopPropagation(); const p = P(qk.dataset.quick); add(p, keys(p)[0], 1); return; }
      const o = e.target.closest('[data-open]'); if (o) openP(o.dataset.open);
    });
    $('grid').addEventListener('keydown', e => { const o = e.target.closest('[data-open]'); if (o && e.key === 'Enter' && o.tagName === 'ARTICLE') openP(o.dataset.open); });
    $('pmV').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b && !b.disabled) { curV = b.dataset.v; curQ = 1; pmUpd(); } });
    $('pmM').addEventListener('click', () => { curQ = Math.max(1, curQ - 1); pmUpd(); });
    $('pmPl').addEventListener('click', () => { curQ = Math.min(10, curQ + 1); pmUpd(); });
    $('pmAdd').addEventListener('click', () => { if (add(cur, curV, curQ)) { closeAll(); history.replaceState(null, '', location.pathname); } });
    $('abX').addEventListener('click', () => $('addBar').classList.remove('on'));
    CART.on(() => { if (cur && $('pm').classList.contains('open')) pmUpd(); });
    const hash = () => { const m = location.hash.match(/^#p=(.+)$/); if (m) openP(decodeURIComponent(m[1])); };
    setTimeout(hash, 300); addEventListener('hashchange', hash);
  }));
})();

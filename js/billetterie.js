/* Billetterie */
(function () {
  const D = window.S48, U = window.SITE, { $, q, esc, safe, getDb, uid, toast, saveBlob, openEl, T, clamp } = U;
  const ALL = [...D.PASSES, ...D.EXTRAS];
  const cart = Object.fromEntries(ALL.map(p => [p.id, 0]));
  let occ = {}, slot = D.ENTRIES[0];

  function showTicket(t) {
    $('coForm').hidden = true; $('coDone').hidden = false; $('tMsg').textContent = '';
    U.drawTicket($('ticket'), t);
    $('tDl').onclick = async () => { const blob = await new Promise(r => $('ticket').toBlob(r, 'image/png')); saveBlob(blob, 'laissez-passer-sursis48-' + t.id + '.png', $('tMsg'), 'Laissez-Passer enregistré.'); };
    $('tOpen').href = U.link('billet.html', t.id, t.k);
    $('tCal').onclick = () => saveBlob(U.ics(t), 'sursis48-' + t.id + '.ics', $('tMsg'), 'Ajouté : ouvre le fichier pour l’enregistrer dans ton agenda.');
    openEl($('co'));
  }

  document.addEventListener('DOMContentLoaded', () => safe(() => {
    const qty = (id, n) => `<div class="qty"><button type="button" data-q="-1" data-p="${id}" aria-label="Retirer un ${esc(n)}">−</button><output id="q_${id}">0</output><button type="button" data-q="1" data-p="${id}" aria-label="Ajouter un ${esc(n)}">+</button></div>`;
    $('passes').innerHTML = D.PASSES.map(p => `<div class="pass card" id="${p.id}" style="--c:${p.c}"><div class="pass-i"><div class="pass-n"><h3 class="h3">${esc(p.n)}</h3>${p.best ? '<span class="tag lm">Le plus choisi</span>' : ''}</div><ul>${p.f.map(f => `<li>${esc(f)}</li>`).join('')}</ul></div><div class="pass-r"><b class="price">${p.p} €</b>${qty(p.id, p.n)}</div></div>`).join('');
    $('exs').innerHTML = D.EXTRAS.map(p => `<div class="extra card hov"><div class="ph"><img src="${p.img}" alt="" loading="lazy"></div><div class="ex-b"><h3 class="h3">${esc(p.n)}</h3><p class="mute small">${esc(p.d)}</p><div class="row"><b class="price sm">${p.p} €</b>${qty(p.id, p.n)}</div></div></div>`).join('');
    const places = () => D.PASSES.reduce((s, p) => s + cart[p.id], 0);
    const drawS = () => {
      $('slotsT').innerHTML = D.ENTRIES.map(h => { const u = occ[h] || 0, left = Math.max(0, D.ECAP - u), full = left < Math.max(1, places()); return `<button type="button" role="radio" class="sl${slot === h ? ' on' : ''}" aria-checked="${slot === h}" data-s="${h}" ${full ? 'disabled' : ''}><b>${D.ds(h)} ${D.hm(h)}</b><span class="g"><i style="--w:${(u / D.ECAP * 100).toFixed(1)}%"></i></span><small>${full ? 'Complet' : left + ' places'}</small></button>`; }).join('');
    };
    const upd = () => {
      let t = 0; const lines = [];
      ALL.forEach(p => { $('q_' + p.id).textContent = cart[p.id]; t += cart[p.id] * p.p; if (cart[p.id]) lines.push(`<div class="sum-r"><span>${cart[p.id]} × ${esc(p.n)}</span><b>${cart[p.id] * p.p} €</b></div>`); });
      if (places()) lines.push(`<div class="sum-r mute"><span>Arrivée</span><span>${D.dl(slot)} ${D.hm(slot)}</span></div>`);
      $('sumL').innerHTML = lines.join('') || '<p class="mute small">Ajoute au moins un pass ou un extra.</p>';
      $('total').textContent = t + ' €'; $('checkout').disabled = t === 0; $('cart').classList.toggle('full', t > 0);
      q('.pass').forEach(el => el.classList.toggle('sel', cart[el.id] > 0));
      drawS();
    };
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-q]');
      if (b) { const id = b.dataset.p; cart[id] = clamp(cart[id] + +b.dataset.q, 0, 10); upd(); const o = $('q_' + id); o.animate([{ transform: 'scale(1.35)' }, { transform: 'none' }], { duration: 260 }); return; }
      const s = e.target.closest('[data-s]'); if (s && !s.disabled) { slot = +s.dataset.s; upd(); }
    });
    $('clear').addEventListener('click', () => { ALL.forEach(p => cart[p.id] = 0); upd(); });
    $('checkout').addEventListener('click', () => {
      $('coSum').textContent = ALL.filter(p => cart[p.id]).map(p => `${cart[p.id]} × ${p.n}`).join(' · ') + (places() ? ` · arrivée ${D.dl(slot)} ${D.hm(slot)}` : '') + ' — ' + $('total').textContent;
      const u = U.ACC && U.ACC.user(); if (u) { if (!$('cName').value) $('cName').value = u.name; if (!$('cMail').value) $('cMail').value = u.email; }
      $('coForm').hidden = false; $('coDone').hidden = true; openEl($('co'));
    });
    $('cf').addEventListener('submit', e => {
      e.preventDefault(); const id = 'S48-' + uid().slice(0, 5).toUpperCase(), pl = places(), sl = pl ? slot : '';
      const t = { id, k: U.newKey(), name: $('cName').value.trim(), items: ALL.filter(p => cart[p.id]).map(p => ({ n: p.n, q: cart[p.id] })), total: ALL.reduce((s, p) => s + cart[p.id] * p.p, 0), slot: sl, at: new Date().toISOString() };
      T.add(t);
      const mail = $('cMail').value.trim().toLowerCase();
      getDb().then(db => { if (db) db.doc('commandes/' + id).set({ nom: t.name, email: mail, items: t.items, total: t.total, slot: pl ? sl : null, places: pl, at: t.at, jeton: t.k }).catch(() => { }); });
      ALL.forEach(p => cart[p.id] = 0); upd(); e.target.reset(); showTicket(t); toast('Laissez-Passer créé : retrouve-le dans « Mes billets ».');
    });
    upd();
    getDb().then(db => { if (!db) return; db.collection('commandes').onSnapshot(s => { const o = {}; s.docs.forEach(d => { const v = d.data() || {}; if (typeof v.slot === 'number' && typeof v.places === 'number') o[v.slot] = (o[v.slot] || 0) + Math.max(0, Math.min(D.ECAP, v.places)); }); occ = o; drawS(); }, () => { }); });
    const fromHash = d => { const m = location.hash.match(/^#t=(.+)$/); if (m) { const t = T.all().find(x => x.id === decodeURIComponent(m[1])); if (t) location.replace(U.link('billet.html', t.id, t.k)); } };
    fromHash(500); addEventListener('hashchange', () => fromHash(0));
    const hp = location.hash.slice(1); if (D.PASSES.some(p => p.id === hp)) { cart[hp] = 1; upd(); }
  }));
})();

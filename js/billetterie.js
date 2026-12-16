/* Billetterie */
(function () {
  const D = window.S48, U = window.SITE, { $, q, esc, safe, getDb, uid, toast, saveBlob, openEl, T, clamp } = U;
  const ALL = [...D.PASSES, ...D.EXTRAS];
  const cart = Object.fromEntries(ALL.map(p => [p.id, 0]));
  let occ = {}, slot = D.ENTRIES[0];

  function drawTicket(t) {
    const cv = $('ticket'), c = cv.getContext('2d'), W = 1200, H = 560;
    const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#1d1033'); g.addColorStop(1, '#0E0E0E');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    const rg = c.createRadialGradient(240, 170, 10, 240, 170, 420); rg.addColorStop(0, 'rgba(139,83,254,.45)'); rg.addColorStop(1, 'rgba(139,83,254,0)'); c.fillStyle = rg; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(139,83,254,.6)'; c.lineWidth = 2; c.strokeRect(14, 14, W - 28, H - 28);
    c.setLineDash([10, 10]); c.strokeStyle = 'rgba(242,240,235,.25)'; c.beginPath(); c.moveTo(820, 50); c.lineTo(820, H - 50); c.stroke(); c.setLineDash([]);
    const lg = new Image(); lg.src = 'img/logo/logo-lime.webp';
    const fin = () => {
      c.drawImage(lg, 50, 60, 170, 170 * lg.naturalHeight / Math.max(1, lg.naturalWidth));
      c.fillStyle = '#A47BFF'; c.font = '600 22px Ins, sans-serif'; c.fillText('LAISSEZ-PASSER', 260, 96);
      c.fillStyle = '#F2F0EB'; c.font = '700 44px Unb, sans-serif'; c.fillText(t.name.slice(0, 22), 260, 150);
      c.fillStyle = '#A9A4B5'; c.font = '500 23px Ins, sans-serif'; const full = t.items.map(i => i.q + '× ' + i.n).join(' · '); let it = full; while (c.measureText(it).width > 520 && it.length > 4) it = it.slice(0, -2); if (it !== full) it = it.trim() + '…'; c.fillText(it, 260, 196);
      if (t.slot !== '' && t.slot != null) { c.fillStyle = '#39FF14'; c.font = '600 26px Ins, sans-serif'; c.fillText('Arrivée · ' + D.dl(+t.slot) + ' ' + D.hm(+t.slot), 260, 244); }
      c.fillStyle = '#A9A4B5'; c.font = '500 22px Ins, sans-serif'; c.fillText('SURSIS // 48 · ' + D.DATES + ' · Nantes', 50, H - 96); c.fillText('N° ' + t.id + ' · ' + t.total + ' € · démonstration', 50, H - 60);
      const q2 = document.createElement('canvas'); q2.width = q2.height = 300; U.drawQR(q2, 'SURSIS48//' + t.id + '//' + t.name, 270, '#0E0E0E', '#F2F0EB'); c.drawImage(q2, 1010 - 150, H / 2 - 150);
    };
    lg.complete ? fin() : lg.onload = fin;
  }
  function showTicket(t) {
    $('coForm').hidden = true; $('coDone').hidden = false; $('tMsg').textContent = '';
    document.fonts.load('700 44px Unb').then(() => drawTicket(t), () => drawTicket(t));
    $('tDl').onclick = async () => { const blob = await new Promise(r => $('ticket').toBlob(r, 'image/png')); saveBlob(blob, 'laissez-passer-sursis48-' + t.id + '.png', $('tMsg'), 'Laissez-Passer enregistré.'); };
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
      const t = { id, name: $('cName').value.trim(), items: ALL.filter(p => cart[p.id]).map(p => ({ n: p.n, q: cart[p.id] })), total: ALL.reduce((s, p) => s + cart[p.id] * p.p, 0), slot: sl, at: new Date().toISOString() };
      T.add(t);
      const mail = $('cMail').value.trim().toLowerCase();
      getDb().then(db => { if (db) db.doc('commandes/' + id).set({ nom: t.name, email: mail, items: t.items, total: t.total, slot: pl ? sl : null, places: pl, at: t.at }).catch(() => { }); });
      ALL.forEach(p => cart[p.id] = 0); upd(); e.target.reset(); showTicket(t); toast('Laissez-Passer créé : retrouve-le dans « Mes billets ».');
    });
    upd();
    getDb().then(db => { if (!db) return; db.collection('commandes').onSnapshot(s => { const o = {}; s.docs.forEach(d => { const v = d.data() || {}; if (typeof v.slot === 'number' && typeof v.places === 'number') o[v.slot] = (o[v.slot] || 0) + Math.max(0, Math.min(D.ECAP, v.places)); }); occ = o; drawS(); }, () => { }); });
    const fromHash = d => { const m = location.hash.match(/^#t=(.+)$/); if (m) { const t = T.all().find(x => x.id === decodeURIComponent(m[1])); if (t) setTimeout(() => showTicket(t), d); } };
    fromHash(500); addEventListener('hashchange', () => fromHash(0));
    const hp = location.hash.slice(1); if (D.PASSES.some(p => p.id === hp)) { cart[hp] = 1; upd(); }
  }));
})();

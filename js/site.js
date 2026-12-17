/* SURSIS // 48 — scripts communs à toutes les pages */
(function () {
  const D = window.S48;
  const $ = id => document.getElementById(id), q = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem('sursis48_' + k)) ?? d; } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem('sursis48_' + k, JSON.stringify(v)); } catch (_) { } }
  };
  let dbP = null, dlP = null;
  const getDb = () => dbP || (dbP = (window.S48DB ? window.S48DB.ready : Promise.resolve(null)).catch(() => null));
  const getDl = () => dlP || (dlP = (window.claude && window.claude.use ? window.claude.use('downloads') : Promise.resolve(null)).catch(() => null));
  const uid = () => Math.random().toString(36).slice(2, 10);
  let tt = 0;
  const toast = m => { const t = $('toast'); if (!t) return; t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2800); };
  const safe = f => { try { f(); } catch (e) { console.warn(e); } };
  async function saveBlob(blob, name, el, ok) {
    const d = await getDl();
    if (d) { try { await d.save({ filename: name, data: blob }); el.textContent = ok; } catch (e) { el.textContent = e && e.code === 'declined' ? 'Téléchargement annulé.' : 'Téléchargement impossible ici : fais un appui long sur l’image pour l’enregistrer.'; } }
    else { try { const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); el.textContent = ok; } catch (_) { el.textContent = 'Fais un clic droit ou un appui long pour l’enregistrer.'; } }
  }

  /* ----- tiroirs / fenêtres ----- */
  function openEl(el) { q('.drawer.open,.modal.open').forEach(x => x.classList.remove('open')); el.classList.add('open'); $('veil').classList.add('on'); const f = el.querySelector('.x,button,input'); f && setTimeout(() => f.focus({ preventScroll: true }), 320); }
  function closeAll() { q('.drawer.open,.modal.open').forEach(x => x.classList.remove('open')); $('veil').classList.remove('on'); }

  /* ----- programme perso (partagé entre pages) ----- */
  const plan = new Set(store.get('plan', []));
  let resas = store.get('resa', []);
  const listeners = [];
  const P = {
    has: id => plan.has(id),
    toggle(id) { plan.has(id) ? plan.delete(id) : plan.add(id); store.set('plan', [...plan]); P.emit(); return plan.has(id); },
    resas: () => resas,
    addResa(r) { resas.push(r); store.set('resa', resas); P.emit(); },
    rmResa(id) { resas = resas.filter(r => r.id !== id); store.set('resa', resas); P.emit(); getDb().then(db => { if (db) db.doc('resa/' + id).delete().catch(() => { }); }); },
    items() {
      const a = D.ARTISTS.filter(x => plan.has(x.id)).map(x => ({ k: x.id, t: x.n, s: D.FL[x.f].n + ' · ' + (x.t === 'art' ? x.tf : x.g), a: x.a, b: x.b, cont: x.cont, rm: 'a:' + x.id }));
      const r = resas.map(x => { const ac = D.ACTS.find(y => y.id === x.act); return ac && { k: 'r' + x.id, t: ac.n, s: ac.f + ' · réservé', a: x.h, b: x.h + .5, res: 1, rm: 'r:' + x.id }; }).filter(Boolean);
      return [...a, ...r].sort((x, y) => x.a - y.a);
    },
    clash(it, items) { return !it.cont && items.some(y => y !== it && !y.cont && y.a < it.b && it.a < y.b); },
    on(f) { listeners.push(f); },
    emit() { listeners.forEach(f => safe(f)); renderPlan(); }
  };
  function renderPlan() {
    const items = P.items(), n = $('planCount'), body = $('planBody');
    if (n) n.textContent = items.length;
    if (!body) return;
    if (!items.length) { body.innerHTML = '<p class="mute">Ajoute des artistes depuis le <a class="tlink" href="programme.html">programme</a> ou réserve un <a class="tlink" href="experiences.html">atelier</a> : tout apparaît ici, dans l’ordre.</p>'; return; }
    let h = '', day = '';
    items.forEach(x => {
      const cl = P.clash(x, items), d = D.dl(x.a);
      if (d !== day) { day = d; h += `<p class="dayh">${d}</p>`; }
      h += `<div class="pitem"><span class="h">${D.hm(x.a)}</span><div><b>${esc(x.t)}</b><br><small>${esc(x.s)} · jusqu’à ${D.hm(x.b)}</small><br>${x.res ? '<span class="okb">Réservé</span> ' : ''}${cl ? '<span class="warn">Chevauchement</span>' : ''}</div><button class="x" data-rm="${x.rm}" aria-label="Retirer">✕</button></div>`;
    });
    body.innerHTML = h;
  }

  /* ----- billets ----- */
  const T = { all: () => store.get('tix', []), add(t) { const a = T.all(); a.push(t); store.set('tix', a); } };
  function renderTix() {
    const b = $('tixBody'); if (!b) return; const tk = T.all(), od = store.get('orders', []);
    b.innerHTML = '';
    if (od.length) {
      const h = document.createElement('p'); h.className = 'dayh'; h.textContent = 'Commandes boutique'; b.append(h);
      od.slice().reverse().forEach(o => {
        const d = document.createElement('div'); d.className = 'pitem'; d.style.gridTemplateColumns = 'minmax(0,1fr) auto';
        const l = document.createElement('div'); const s1 = document.createElement('b'); s1.textContent = o.id + ' · ' + o.total.toFixed(2).replace('.', ',') + ' €';
        const s2 = document.createElement('small'); s2.textContent = o.items.map(i => i.q + '× ' + i.n + (i.v ? ' (' + i.v + ')' : '')).join(', ');
        l.append(s1, document.createElement('br'), s2);
        const bt = document.createElement('a'); bt.className = 'pill'; bt.textContent = 'Voir'; bt.href = link('commande.html', o.id, o.jeton);
        d.append(l, bt); b.append(d);
      });
      if (tk.length) { const h2 = document.createElement('p'); h2.className = 'dayh'; h2.textContent = 'Laissez-Passer'; b.append(h2); }
    }
    if (!tk.length) { if (!od.length) b.innerHTML = '<p class="mute">Aucun Laissez-Passer ni commande pour l’instant. <a class="tlink" href="billetterie.html">Billetterie</a> · <a class="tlink" href="boutique.html">Boutique</a></p>'; return; }
    tk.slice().reverse().forEach(t => {
      const d = document.createElement('div'); d.className = 'pitem'; d.style.gridTemplateColumns = 'minmax(0,1fr) auto';
      const l = document.createElement('div'); const s1 = document.createElement('b'); s1.textContent = t.id;
      const s2 = document.createElement('small'); s2.textContent = t.name + ' · ' + t.items.map(i => i.q + '× ' + i.n).join(', ');
      l.append(s1, document.createElement('br'), s2);
      const bt = document.createElement('a'); bt.className = 'pill'; bt.textContent = 'Afficher'; bt.href = link('billet.html', t.id, t.k);
      d.append(l, bt); b.append(d);
    });
  }

  /* ----- panier boutique (partagé entre pages) ----- */
  const eur = n => { n = Math.round((+n || 0) * 100) / 100; return n.toLocaleString('fr-FR', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + '\u00a0€'; };
  const CART = {
    all: () => store.get('cart', []).filter(l => D.SHOP && D.SHOP.some(p => p.id === l.sku)),
    save(a) { store.set('cart', a); renderCart(); listenersC.forEach(f => safe(f)); },
    add(sku, v, q = 1) { const a = CART.all(), l = a.find(x => x.sku === sku && x.v === v); if (l) l.q = Math.min(10, l.q + q); else a.push({ sku, v, q }); CART.save(a); },
    set(i, q) { const a = CART.all(); if (!a[i]) return; if (q <= 0) a.splice(i, 1); else a[i].q = Math.min(10, q); CART.save(a); },
    clear() { CART.save([]); },
    count: () => CART.all().reduce((s, l) => s + l.q, 0),
    lines: () => CART.all().map(l => { const p = D.SHOP.find(x => x.id === l.sku); return { ...l, p, n: p.n, pu: p.p, st: p.p * l.q }; }),
    total: () => CART.lines().reduce((s, l) => s + l.st, 0),
    on(f) { listenersC.push(f); }
  };
  const listenersC = [];
  function renderCart() {
    const n = CART.count(); q('[data-cartn]').forEach(e => { e.textContent = n; e.closest('.pill') && e.closest('.pill').classList.toggle('has', n > 0); });
    const b = $('cartBody'); if (!b) return; const L = CART.lines();
    if (!L.length) { b.innerHTML = '<p class="mute">Ton panier est vide. <a class="tlink" href="boutique.html">Voir la boutique</a></p>'; return; }
    b.innerHTML = L.map((l, i) => `<div class="cline"><img src="${l.p.img}" alt="" width="64" height="64"><div><b>${esc(l.n)}</b><small>${l.v ? esc(l.p.vk || 'Taille') + ' : ' + esc(l.v) + ' · ' : ''}${eur(l.pu)}</small><div class="qty sm"><button type="button" data-cq="${i}" data-d="-1" aria-label="Retirer un">−</button><output>${l.q}</output><button type="button" data-cq="${i}" data-d="1" aria-label="Ajouter un">+</button></div></div><b class="cl-p">${eur(l.st)}</b></div>`).join('')
      + `<div class="sum-t"><span>Sous-total</span><b>${eur(CART.total())}</b></div><a class="btn" href="panier.html">Voir mon panier et commander <span class="ar">→</span></a><p class="note">Livraison offerte dès 60 €, retrait gratuit sur place au festival.</p>`;
  }

  /* ----- stock boutique en direct : stock de départ (ou fixé par l’équipe) moins les ventes ----- */
  const STOCK = {
    sold: {}, over: {}, fns: [], started: false,
    base(p, v) { return (STOCK.over[p.id] && typeof STOCK.over[p.id][v] === 'number') ? STOCK.over[p.id][v] : (p.st[v] || 0); },
    left(p, v) { return Math.max(0, STOCK.base(p, v) - (STOCK.sold[p.id + '|' + v] || 0)); },
    leftAll(p) { return Object.keys(p.st).reduce((s, v) => s + STOCK.left(p, v), 0); },
    on(f) { STOCK.fns.push(f); if (!STOCK.started) { STOCK.started = true; STOCK.start(); } },
    emit() { STOCK.fns.forEach(f => safe(f)); },
    start() {
      getDb().then(db => {
        if (!db) return; const P_ = id => D.SHOP.find(p => p.id === id);
        db.collection('ventes').onSnapshot(s => { const o = {}; s.docs.forEach(d => { const v = d.data() || {}; (Array.isArray(v.items) ? v.items : []).forEach(i => { if (P_(i.sku)) { const k = i.sku + '|' + (i.v || ''); o[k] = (o[k] || 0) + Math.max(0, Math.min(50, +i.q || 0)); } }); }); STOCK.sold = o; STOCK.emit(); }, () => { });
        db.collection('stock').onSnapshot(s => { const o = {}; s.docs.forEach(d => { const v = d.data() || {}; if (P_(d.id) && v.st && typeof v.st === 'object') o[d.id] = v.st; }); STOCK.over = o; STOCK.emit(); }, () => { });
      });
    }
  };

  /* ----- QR ----- */
  function drawQR(cv, text, size, fg = '#141210', bg = '#fff') {
    const c = cv.getContext('2d'); c.fillStyle = bg; c.fillRect(0, 0, cv.width, cv.height);
    try { const qr = qrcode(0, 'M'); qr.addData(text); qr.make(); const n = qr.getModuleCount(), s = Math.floor(size / n), o = (cv.width - n * s) / 2; c.fillStyle = fg; for (let r = 0; r < n; r++)for (let k = 0; k < n; k++)if (qr.isDark(r, k)) c.fillRect(o + k * s, o + r * s, s, s); } catch (e) { }
  }

  /* ----- billets et commandes : lien personnel, dessin du billet, agenda ----- */
  const newKey = () => (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = crypto.getRandomValues(new Uint8Array(1))[0] & 15; return (c === 'x' ? r : (r & 3) | 8).toString(16); }));
  const link = (page, id, k) => page + '?id=' + encodeURIComponent(id) + (k ? '&k=' + encodeURIComponent(k) : '');
  const slotTxt = t => t && t.slot !== '' && t.slot != null ? D.dl(+t.slot) + ' ' + D.hm(+t.slot) : '';
  function drawTicket(cv, t) {
    const c = cv.getContext('2d'), W = cv.width = 1200, H = cv.height = 560;
    return new Promise(res => {
      const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#1d1033'); g.addColorStop(1, '#0E0E0E');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      const rg = c.createRadialGradient(240, 170, 10, 240, 170, 420); rg.addColorStop(0, 'rgba(139,83,254,.45)'); rg.addColorStop(1, 'rgba(139,83,254,0)'); c.fillStyle = rg; c.fillRect(0, 0, W, H);
      c.strokeStyle = 'rgba(139,83,254,.6)'; c.lineWidth = 2; c.strokeRect(14, 14, W - 28, H - 28);
      c.setLineDash([10, 10]); c.strokeStyle = 'rgba(242,240,235,.25)'; c.beginPath(); c.moveTo(820, 50); c.lineTo(820, H - 50); c.stroke(); c.setLineDash([]);
      const lg = new Image(); lg.src = 'img/logo/logo-lime.webp';
      const fin = () => {
        try { c.drawImage(lg, 50, 60, 170, 170 * lg.naturalHeight / Math.max(1, lg.naturalWidth)); } catch (_) { }
        c.fillStyle = '#A47BFF'; c.font = '600 22px Ins, sans-serif'; c.fillText('LAISSEZ-PASSER', 260, 96);
        c.fillStyle = '#F2F0EB'; c.font = '700 44px Unb, sans-serif'; c.fillText(String(t.name || '').slice(0, 22), 260, 150);
        c.fillStyle = '#A9A4B5'; c.font = '500 23px Ins, sans-serif'; const full = (t.items || []).map(i => i.q + '× ' + i.n).join(' · '); let it = full; while (c.measureText(it).width > 520 && it.length > 4) it = it.slice(0, -2); if (it !== full) it = it.trim() + '…'; c.fillText(it, 260, 196);
        if (slotTxt(t)) { c.fillStyle = '#39FF14'; c.font = '600 26px Ins, sans-serif'; c.fillText('Arrivée · ' + slotTxt(t), 260, 244); }
        c.fillStyle = '#A9A4B5'; c.font = '500 22px Ins, sans-serif'; c.fillText('SURSIS // 48 · ' + D.DATES + ' · Nantes', 50, H - 96); c.fillText('N° ' + t.id + ' · ' + t.total + ' € · démonstration', 50, H - 60);
        const q2 = document.createElement('canvas'); q2.width = q2.height = 300; drawQR(q2, 'SURSIS48//' + t.id + '//' + t.name, 270, '#0E0E0E', '#F2F0EB'); c.drawImage(q2, 1010 - 150, H / 2 - 150);
        res(cv);
      };
      const go = () => lg.complete && lg.naturalWidth ? fin() : (lg.onload = fin, lg.onerror = fin);
      (document.fonts ? document.fonts.load('700 44px Unb').then(go, go) : go());
    });
  }
  /* fichier agenda (.ics) : l'arrivée dans le créneau, sinon l'ouverture */
  function ics(t) {
    const h = slotTxt(t) ? +t.slot : 0, a = D.at(h), b = new Date(D.START + 48 * 36e5);
    const f = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SURSIS48//FR', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT', 'UID:' + t.id + '@sursis48', 'DTSTAMP:' + f(new Date()), 'DTSTART:' + f(a), 'DTEND:' + f(b),
      'SUMMARY:SURSIS // 48 · Laissez-Passer ' + t.id, 'LOCATION:Nantes (adresse envoyée par email avant l’ouverture)',
      'DESCRIPTION:Arrivée ' + (slotTxt(t) || 'à l’ouverture') + '. Pense à ton billet et à ta pièce d’identité.', 'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:SURSIS // 48 demain', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'];
    return new Blob([L.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  }
  /* carte « wallet » du Laissez-Passer (page billet + Mon compte) */
  const passItems = t => (t.items || []).map(i => i.q + ' × ' + i.n).join(' · ');
  function passCard(t, o = {}) {
    return `<article class="wpass${o.big ? ' big' : ''}" data-pass="${esc(t.id)}">
      <div class="wp-h"><img src="img/logo/logo-lime.webp" alt="" class="wp-logo"><span class="wp-ev"><b>SURSIS // 48</b><small>${esc(D.DATES)} · Nantes</small></span><span class="wp-ok">Valide</span></div>
      <div class="wp-b">
        <div class="wp-main"><small>Laissez-Passer</small><b class="wp-name">${esc(t.name || '')}</b>
          <dl class="wp-meta"><div><dt>Pass</dt><dd>${esc(passItems(t))}</dd></div><div><dt>Arrivée</dt><dd class="lm">${esc(slotTxt(t) || 'À l’ouverture')}</dd></div><div><dt>N°</dt><dd>${esc(t.id)}</dd></div></dl></div>
        <button type="button" class="wp-qr" data-qrfull="${esc(t.id)}" aria-label="Agrandir le QR code pour le scan"><canvas width="180" height="180"></canvas><span>Agrandir</span></button>
      </div>
      <div class="wp-cut" aria-hidden="true"></div>
      <div class="wp-f">Scanné au Poste de Contrôle avec ta pièce d’identité</div>
    </article>`;
  }
  function passFx(root, list) {
    q('.wpass', root).forEach(el => {
      const t = list.find(x => x.id === el.dataset.pass); if (t) drawQR(el.querySelector('canvas'), 'SURSIS48//' + t.id + '//' + t.name, 170, '#0E0E0E', '#FFFFFF');
      if (!fine || reduce || el.dataset.fx) return; el.dataset.fx = 1;
      el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; el.style.setProperty('--px', (x * 100).toFixed(1) + '%'); el.style.setProperty('--py', (y * 100).toFixed(1) + '%'); el.style.transform = `perspective(900px) rotateX(${((.5 - y) * 7).toFixed(2)}deg) rotateY(${((x - .5) * 9).toFixed(2)}deg)`; });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }
  /* QR en plein écran, fond blanc, pour le scan à l'entrée */
  function qrFull(t) {
    let o = $('qrFull');
    if (!o) { o = document.createElement('div'); o.id = 'qrFull'; o.className = 'qrfull'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'QR code du Laissez-Passer');
      o.innerHTML = '<button type="button" class="qrf-x" aria-label="Fermer">✕</button><div class="qrf-b"><p class="qrf-k">Laissez-Passer · SURSIS // 48</p><canvas width="560" height="560"></canvas><b class="qrf-n"></b><span class="qrf-i"></span><p class="qrf-tip">Monte la luminosité de ton écran et présente ce code au Poste de Contrôle.</p></div>';
      document.body.append(o); o.addEventListener('click', e => { if (e.target === o || e.target.closest('.qrf-x')) o.classList.remove('on'); });
      document.addEventListener('keydown', e => { if (e.key === 'Escape') o.classList.remove('on'); }); }
    drawQR(o.querySelector('canvas'), 'SURSIS48//' + t.id + '//' + t.name, 540, '#000000', '#FFFFFF');
    o.querySelector('.qrf-n').textContent = t.name; o.querySelector('.qrf-i').textContent = 'N° ' + t.id + (slotTxt(t) ? ' · arrivée ' + slotTxt(t) : '');
    o.classList.add('on'); setTimeout(() => o.querySelector('.qrf-x').focus(), 50);
  }
  async function rpc(name, args) { if (!AUTH) return null; try { return await AUTH.rpc(name, args); } catch (e) { console.warn(e); return null; } }

  /* ----- compte (démo : enregistré sur l'appareil, mot de passe haché) ----- */
  const AUTH = window.S48AUTH || null;
  const ACC = {
    online: !!AUTH,
    get: () => AUTH ? AUTH.user() : store.get('acc', null),
    on: () => AUTH ? !!AUTH.user() : (!!store.get('sess', null) && !!store.get('acc', null)),
    user: () => AUTH ? AUTH.user() : (ACC.on() ? store.get('acc', null) : null),
    async hash(pw, salt) {
      try { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + '::' + pw)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
      catch (_) { let h = 0; for (const c of salt + pw) h = (h * 31 + c.charCodeAt(0)) | 0; return 'x' + h; }
    }
  };
  const initials = n => n.trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
  function syncAccBtn() {
    const u = ACC.user(), av = $('accAv'), lb = $('accLbl'); if (!av) return;
    if (u) { av.textContent = initials(u.name); av.classList.add('on'); lb.textContent = u.name.split(' ')[0]; }
    else { av.innerHTML = '<svg viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="3.6"/><path d="M5 20c1.2-3.6 4-5.4 7-5.4s5.8 1.8 7 5.4"/></svg>'; av.classList.remove('on'); lb.textContent = 'Connexion'; }
  }
  let accTab = 'new', accMail = '';
  const NOTE = () => ACC.online ? 'Ton compte est enregistré en ligne de façon sécurisée (Supabase). Tu peux le supprimer à tout moment. <a class="tlink" href="confidentialite.html">En savoir plus</a>'
    : 'Démonstration : ton compte reste sur cet appareil, le mot de passe y est stocké haché. Tu peux le supprimer à tout moment. <a class="tlink" href="confidentialite.html">En savoir plus</a>';
  const pwField = (lbl, ac) => `<div class="field"><label for="aP">${lbl}</label><div class="pw"><input class="inp" id="aP" type="password" required minlength="8" autocomplete="${ac}"><button type="button" class="pw-t" aria-label="Afficher le mot de passe">Voir</button></div>${ac === 'new-password' ? '<span class="pw-m" data-s="0"><i></i><i></i><i></i><i></i></span>' : ''}</div>`;
  function renderAcc() {
    const b = $('accBody'); if (!b) return; const u = ACC.user(), has = ACC.get();
    if (u && accTab !== 'reset') {
      const tk = T.all().length, pl = P.items().length, rs = P.resas().length, vote = store.get('vote', null), crew = vote && D.CREWS.find(c => c.id === vote);
      $('accT').textContent = 'Mon compte';
      b.innerHTML = `<div class="acc-hi"><span class="av big on">${esc(initials(u.name))}</span><div><b>Salut ${esc(u.name.split(' ')[0])}</b><small>${esc(u.email)}</small></div></div>
        <div class="acc-grid">
          <a class="acc-tile" href="compte.html#commandes"><b>${tk + store.get('orders', []).length}</b><span>Billets et commandes</span></a>
          <button type="button" class="acc-tile" data-go="plan"><b>${pl}</b><span>Dans mon programme</span></button>
          <a class="acc-tile" href="experiences.html#ateliers"><b>${rs}</b><span>Réservation${rs > 1 ? 's' : ''}</span></a>
          <a class="acc-tile" href="experiences.html#battle"><b>${crew ? '✓' : '—'}</b><span>${crew ? 'Vote : ' + esc(crew.n) : 'Pas encore voté'}</span></a>
        </div>
        <a class="btn sm acc-adm" href="compte.html">Voir tout mon compte <span class="ar">→</span></a>
        ${u.adm ? '<a class="btn ghost sm acc-adm" href="admin.html">Ouvrir l’espace organisateur <span class="ar">→</span></a>' : ''}
        <div class="acc-box"><b>L’adresse du bâtiment</b><p class="mute small">${u.news ? 'Adresse à venir : elle t’arrivera par email dès qu’elle est annoncée.' : 'Adresse à venir : active l’alerte pour la recevoir dès qu’elle est annoncée.'}</p><label class="sw2"><input type="checkbox" id="accNews" ${u.news ? 'checked' : ''}><span></span>M’envoyer l’adresse par email</label></div>
        <div class="row acc-act"><button type="button" class="btn ghost sm" id="accOut">Se déconnecter</button><button type="button" class="acc-del" id="accDel">Supprimer mon compte</button></div>
        <p class="note">${NOTE()}</p>`;
      return;
    }
    const T_ = { new: 'Créer un compte', in: 'Connexion', forgot: 'Mot de passe oublié', sent: 'Vérifie tes emails', reset: 'Nouveau mot de passe' };
    $('accT').textContent = T_[accTab] || 'Mon compte';
    if (accTab === 'sent') {
      b.innerHTML = `<div class="acc-sent"><span class="si big" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 6h18v12H3z"/><path d="m3 7 9 6 9-6"/></svg></span><h4>Un email t’attend</h4><p class="mute">On vient d’envoyer un lien à <b>${esc(accMail)}</b>. Clique dessus pour ${accMail && b.dataset.why === 'forgot' ? 'choisir un nouveau mot de passe' : 'activer ton compte'}. Pense à regarder dans les spams.</p><button type="button" class="btn ghost sm" data-tab="in">Revenir à la connexion</button></div>`;
      return;
    }
    if (accTab === 'forgot' || accTab === 'reset') {
      b.innerHTML = `<form id="accF" novalidate>${accTab === 'forgot'
        ? `<p class="mute small">Indique ton email : on t’envoie un lien pour choisir un nouveau mot de passe.</p><div class="field"><label for="aE">Email</label><input class="inp" id="aE" type="email" required autocomplete="email" value="${esc(accMail)}"></div>`
        : `<p class="mute small">Choisis ton nouveau mot de passe.</p>${pwField('Nouveau mot de passe', 'new-password')}`}
        <p class="acc-err" id="aErr" role="alert"></p><button class="btn acc-sub">${accTab === 'forgot' ? 'Recevoir le lien' : 'Enregistrer'} <span class="ar">→</span></button></form>
        ${accTab === 'forgot' ? '<button type="button" class="acc-link" data-tab="in">← Retour à la connexion</button>' : ''}`;
      return;
    }
    b.innerHTML = `<div class="seg acc-seg" role="tablist"><button type="button" role="tab" data-tab="new" aria-selected="${accTab === 'new'}">Créer un compte</button><button type="button" role="tab" data-tab="in" aria-selected="${accTab === 'in'}">Se connecter</button></div>
      ${accTab === 'new' ? `<ul class="acc-perks"><li>Tes billets et ton QR code au même endroit</li><li>Tes commandes et leur suivi</li><li>L’adresse du lieu en avant-première</li></ul>` : ''}
      <form id="accF" novalidate>
        ${accTab === 'new' ? '<div class="field"><label for="aN">Prénom et nom</label><input class="inp" id="aN" required maxlength="40" autocomplete="name"></div>' : ''}
        <div class="field"><label for="aE">Email</label><input class="inp" id="aE" type="email" required autocomplete="email" value="${accTab === 'in' ? esc(accMail || (!ACC.online && has ? has.email : '')) : ''}"></div>
        ${pwField('Mot de passe', accTab === 'new' ? 'new-password' : 'current-password')}
        ${accTab === 'in' && ACC.online ? '<button type="button" class="acc-link" data-tab="forgot">Mot de passe oublié ?</button>' : ''}
        ${accTab === 'new' ? '<label class="chk"><input type="checkbox" id="aNews"><span></span>M’envoyer l’adresse dès qu’elle est annoncée</label><label class="chk"><input type="checkbox" id="aOk"><span></span>J’accepte la <a href="confidentialite.html">politique de confidentialité</a></label>' : ''}
        <p class="acc-err" id="aErr" role="alert"></p>
        <button class="btn acc-sub">${accTab === 'new' ? 'Créer mon compte' : 'Se connecter'} <span class="ar">→</span></button>
      </form>
      <p class="note">${NOTE()}${accTab === 'new' && ACC.online ? '<br>Un email de confirmation t’est envoyé à l’inscription.' : ''}</p>`;
  }
  function openAcc(tab) { if (tab) accTab = tab; renderAcc(); openEl($('accd')); }

  /* partage : feuille de partage du téléphone, sinon copie du lien */
  async function share(title, text, url) {
    const u = url || location.href;
    try { if (navigator.share) { await navigator.share({ title, text, url: u }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); toast('Lien copié, colle-le où tu veux.'); } catch (_) { toast('Copie impossible ici : ' + u); }
  }

  window.SITE = { $, q, esc, reduce, fine, clamp, store, getDb, getDl, uid, toast, safe, saveBlob, openEl, closeAll, P, T, renderTix, drawQR, ACC, openAcc, share, CART, renderCart, eur, STOCK, newKey, link, slotTxt, drawTicket, ics, rpc, passCard, passFx, qrFull, initials: n => String(n || '?').trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase() };

  /* =================== initialisation =================== */
  document.addEventListener('DOMContentLoaded', () => {
    document.documentElement.classList.add('js');
    const page = document.body.dataset.page;

    /* transitions de page */
    safe(() => {
      const cur = $('curtain');
      if (sessionStorage.getItem('s48nav') && !reduce) cur.classList.add('out');
      sessionStorage.removeItem('s48nav');
      document.addEventListener('click', e => {
        const a = e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
        const href = a.getAttribute('href'); if (!/^[a-z-]+\.html(#.*)?$/.test(href)) return;
        const tgt = href.split('#')[0], here = location.pathname.split('/').pop() || 'index.html';
        if (tgt === here) { if (href.includes('#')) { const el = document.getElementById(href.split('#')[1]); if (el) { e.preventDefault(); el.scrollIntoView({ behavior: 'smooth' }); } return; } e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }); return; }
        if (reduce) return;
        e.preventDefault(); sessionStorage.setItem('s48nav', '1');
        cur.classList.remove('out'); cur.classList.add('in'); setTimeout(() => { location.href = href; }, 380);
      });
      addEventListener('pageshow', e => { if (e.persisted) cur.classList.remove('in', 'out'); });
      q('.menu a').forEach(a => { if (a.getAttribute('href') === page + '.html') a.setAttribute('aria-current', 'page'); });
    });

    /* en-tête */
    safe(() => {
      const hd = $('hd'), bar = $('bar'); let last = 0;
      const onS = () => { if (document.documentElement.classList.contains('p3-lock')) return; const s = scrollY, h = document.documentElement.scrollHeight - innerHeight; bar.style.transform = `scaleX(${h > 0 ? s / h : 0})`; hd.classList.toggle('solid', s > 20); hd.classList.toggle('hide', s > 400 && s > last && !$('menu').classList.contains('open')); last = s; };
      addEventListener('scroll', onS, { passive: true }); onS();
      const bg = $('burger'), m = $('menu');
      bg.addEventListener('click', () => { const o = m.classList.toggle('open'); bg.setAttribute('aria-expanded', o); document.documentElement.classList.toggle('menu-lock', o); });
      m.addEventListener('click', e => { if (e.target.closest('a')) { m.classList.remove('open'); bg.setAttribute('aria-expanded', false); document.documentElement.classList.remove('menu-lock'); } });
    });

    /* lueur qui suit le pointeur sur les boutons */
    safe(() => {
      if (!fine) return;
      document.addEventListener('pointermove', e => { const b = e.target.closest('.btn'); if (!b) return; const r = b.getBoundingClientRect(); b.style.setProperty('--mx', (e.clientX - r.left) + 'px'); b.style.setProperty('--my', (e.clientY - r.top) + 'px'); }, { passive: true });
    });

    /* apparitions */
    safe(() => {
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .1, rootMargin: '0px 0px -5% 0px' });
      q('.rise').forEach(el => { if (el.dataset.d) el.style.transitionDelay = el.dataset.d + 's'; io.observe(el); });
    });

    /* parallaxe des bandeaux */
    safe(() => {
      if (reduce) return; const bgs = q('.phero .bg img,[data-par]'); if (!bgs.length) return;
      const f = () => { bgs.forEach(img => { const r = img.parentElement.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; const k = +(img.dataset.par || .2); img.style.transform = `translate3d(0,${(-r.top * k).toFixed(1)}px,0)`; }); };
      addEventListener('scroll', f, { passive: true }); f();
    });

    /* tiroirs communs */
    safe(() => {
      $('veil').addEventListener('click', closeAll);
      document.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeAll(); });
      addEventListener('keydown', e => { if (e.key !== 'Escape') return; closeAll(); const m = $('menu'); if (m && m.classList.contains('open')) { m.classList.remove('open'); const b = document.querySelector('.burger'); b && b.setAttribute('aria-expanded', false); document.documentElement.classList.remove('menu-lock'); } });
      $('openPlan').addEventListener('click', () => { renderPlan(); openEl($('plan')); });
      const ot = $('openTix'); ot && ot.addEventListener('click', () => { renderTix(); openEl($('tixd')); });
      const oc = $('openCart'); oc && oc.addEventListener('click', () => { renderCart(); openEl($('cartd')); });
      const cb = $('cartBody'); cb && cb.addEventListener('click', e => { const b = e.target.closest('[data-cq]'); if (!b) return; const i = +b.dataset.cq, l = CART.all()[i]; if (l) CART.set(i, l.q + +b.dataset.d); });
      addEventListener('storage', e => { if (e.key === 'sursis48_cart') renderCart(); });
      renderCart();
      $('planBody').addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (!b) return; const [k, id] = b.dataset.rm.split(':'); if (k === 'a') P.toggle(id); else P.rmResa(id); });
      renderPlan();
    });

    /* compte */
    safe(() => {
      syncAccBtn();
      if (AUTH) {
        AUTH.on(() => { syncAccBtn(); if ($('accd').classList.contains('open')) renderAcc(); });
        AUTH.fromLink().then(r => {
          if (!r) return;
          if (r.error) { accTab = 'in'; openAcc(); toast(r.error); return; }
          if (r.type === 'recovery') { accTab = 'reset'; openAcc(); toast('Choisis ton nouveau mot de passe.'); return; }
          accTab = 'new'; syncAccBtn(); if (document.body.dataset.page !== 'compte') openAcc(); const u = ACC.user(); toast(r.type === 'signup' ? `Email confirmé : bienvenue ${u ? u.name.split(' ')[0] : ''} !` : 'Tu es connecté·e.');
        }).catch(() => { });
      }
      $('openAcc').addEventListener('click', () => openAcc());
      document.addEventListener('click', e => { const a = e.target.closest('[data-acc]'); if (a) { e.preventDefault(); openAcc(a.dataset.acc || 'new'); } });
      const body = $('accBody');
      body.addEventListener('click', async e => {
        const t = e.target.closest('[data-tab]'); if (t) { const em = $('aE'); if (em && em.value) accMail = em.value.trim(); accTab = t.dataset.tab; renderAcc(); return; }
        const g = e.target.closest('[data-go]'); if (g) { if (g.dataset.go === 'tix') { renderTix(); openEl($('tixd')); } else { renderPlan(); openEl($('plan')); } return; }
        if (e.target.closest('.pw-t')) { const i = $('aP'), b = e.target.closest('.pw-t'); i.type = i.type === 'password' ? 'text' : 'password'; b.textContent = i.type === 'password' ? 'Voir' : 'Masquer'; return; }
        if (e.target.id === 'accOut') { if (AUTH) await AUTH.signOut(); else store.set('sess', null); accTab = 'in'; syncAccBtn(); renderAcc(); toast('Déconnecté·e. À bientôt.'); return; }
        if (e.target.id === 'accDel') {
          if (!e.target.dataset.sure) { e.target.dataset.sure = 1; e.target.textContent = 'Confirmer la suppression'; return; }
          if (AUTH) { try { await AUTH.deleteAccount(); } catch (x) { toast(x.message); return; } } else { store.set('acc', null); store.set('sess', null); }
          syncAccBtn(); accTab = 'new'; renderAcc(); toast(AUTH ? 'Compte supprimé définitivement.' : 'Compte supprimé de cet appareil.');
        }
      });
      body.addEventListener('change', async e => {
        if (e.target.id !== 'accNews') return; const on = e.target.checked;
        if (AUTH) await AUTH.setAlert(on); else { const u = ACC.get(); u.news = on; store.set('acc', u); }
        toast(on ? 'Alerte adresse activée.' : 'Alerte adresse désactivée.');
      });
      body.addEventListener('input', e => {
        if (e.target.id !== 'aP') return; const m = body.querySelector('.pw-m'); if (!m) return; const v = e.target.value;
        const sc = (v.length >= 8) + (/[A-Z]/.test(v) && /[a-z]/.test(v)) + /\d/.test(v) + /[^\w]/.test(v);
        m.dataset.s = v ? sc : 0;
      });
      body.addEventListener('submit', async e => {
        e.preventDefault(); const err = $('aErr'), btn = body.querySelector('.acc-sub'); err.textContent = '';
        const em = $('aE') ? $('aE').value.trim().toLowerCase() : '', pw = $('aP') ? $('aP').value : '';
        if ($('aE') && !/^\S+@\S+\.\S+$/.test(em)) { err.textContent = 'Cet email n’a pas l’air valide.'; return; }
        if ($('aP') && pw.length < 8) { err.textContent = 'Le mot de passe doit faire au moins 8 caractères.'; return; }
        if (accTab === 'new') { const name = $('aN').value.trim(); if (!name) { err.textContent = 'Indique ton prénom.'; return; } if (!$('aOk').checked) { err.textContent = 'Accepte la politique de confidentialité pour créer ton compte.'; return; } }
        btn.disabled = true; const lbl = btn.innerHTML; btn.innerHTML = '<span class="spin" aria-hidden="true"></span> Un instant…';
        try {
          if (AUTH) {
            if (accTab === 'new') {
              const name = $('aN').value.trim(), r = await AUTH.signUp(name, em, pw, $('aNews').checked);
              if (r.confirm) { accMail = em; body.dataset.why = 'new'; accTab = 'sent'; renderAcc(); return; }
              syncAccBtn(); renderAcc(); toast(`Bienvenue, ${name.split(' ')[0]} ! Ton compte est créé.`);
            } else if (accTab === 'in') { await AUTH.signIn(em, pw); syncAccBtn(); renderAcc(); const u = ACC.user(); toast(`Re-bonjour, ${u.name.split(' ')[0]} !`); }
            else if (accTab === 'forgot') { await AUTH.recover(em); accMail = em; body.dataset.why = 'forgot'; accTab = 'sent'; renderAcc(); }
            else if (accTab === 'reset') { await AUTH.newPassword(pw); accTab = 'in'; renderAcc(); toast('Mot de passe changé.'); }
          } else if (accTab === 'new') {
            const name = $('aN').value.trim(), salt = uid() + uid(), h = await ACC.hash(pw, salt);
            store.set('acc', { name, email: em, salt, h, news: $('aNews').checked, at: new Date().toISOString() }); store.set('sess', em);
            syncAccBtn(); renderAcc(); toast(`Bienvenue, ${name.split(' ')[0]} ! Ton compte est créé.`);
          } else {
            const a = ACC.get(); if (!a || a.email !== em) throw new Error('Aucun compte avec cet email sur cet appareil.');
            if (await ACC.hash(pw, a.salt) !== a.h) throw new Error('Mot de passe incorrect.');
            store.set('sess', em); syncAccBtn(); renderAcc(); toast(`Re-bonjour, ${a.name.split(' ')[0]} !`);
          }
        } catch (x) { const e2 = $('aErr'); if (e2) e2.textContent = x.message; }
        finally { const b2 = body.querySelector('.acc-sub'); if (b2) { b2.disabled = false; if (b2 === btn) b2.innerHTML = lbl; } }
      });
    });

    /* effets : texte glitch sur la nav */
    safe(() => {
      if (reduce) return;
      const CH = '!<>-_/[]{}=+*^?#48%&';
      q('.menu a').forEach(a => {
        const el = a.querySelector('.lbl'); if (!el) return; const orig = el.dataset.label; let raf = 0;
        a.addEventListener('pointerenter', () => {
          if (!el.style.minWidth) el.style.minWidth = el.offsetWidth + 'px';
          let f = 0; cancelAnimationFrame(raf); a.classList.add('glitch');
          const go = () => {
            el.textContent = [...orig].map((ch, i) => (ch === ' ' || i < f / 2) ? ch : CH[(Math.random() * CH.length) | 0]).join('');
            if (++f < orig.length * 2 + 2) raf = requestAnimationFrame(go); else { el.textContent = orig; a.classList.remove('glitch'); }
          };
          go();
        });
        a.addEventListener('pointerleave', () => { cancelAnimationFrame(raf); el.textContent = orig; a.classList.remove('glitch'); });
      });
    });

    /* pied de page : lettres qui montent */
    safe(() => {
      const g = document.querySelector('.giant'); if (!g) return;
      new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { g.classList.add('in'); o.disconnect(); } }, { threshold: .3 }).observe(g);
    });

    /* cookies (RGPD) */
    safe(() => {
      const ck = $('ck'); if (!ck) return;
      const show = (more) => { const c = store.get('consent', null); $('ckStats').checked = !!(c && c.stats); $('ckSocial').checked = !!(c && c.social); $('ckOpts').hidden = !more; $('ckMore').textContent = more ? 'Enregistrer mes choix' : 'Personnaliser'; ck.hidden = false; };
      const save = (stats, social) => { store.set('consent', { stats, social, at: new Date().toISOString() }); ck.hidden = true; toast('Tes choix sont enregistrés.'); };
      if (!store.get('consent', null)) setTimeout(() => show(false), 900);
      $('ckAll').addEventListener('click', () => save(true, true));
      $('ckNo').addEventListener('click', () => save(false, false));
      $('ckMore').addEventListener('click', () => { if ($('ckOpts').hidden) show(true); else save($('ckStats').checked, $('ckSocial').checked); });
      document.addEventListener('click', e => { if (e.target.closest('[data-cookies]')) show(true); });
    });

    /* effets : titres qui montent mot par mot */
    safe(() => {
      if (reduce) return;
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .3 });
      q('main h2.h2, main .h1').forEach(h => {
        if (h.closest('.p3')) return;
        let i = 0; const walk = n => [...n.childNodes].forEach(c => {
          if (c.nodeType === 3) { const f = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(w => { if (!w) return; if (/^\s+$/.test(w)) { f.append(w); return; } const o = document.createElement('span'); o.className = 'wd'; const s2 = document.createElement('span'); s2.textContent = w; s2.style.transitionDelay = (i++ * .045) + 's'; o.append(s2); f.append(o); }); c.replaceWith(f); }
          else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c);
        });
        walk(h); h.classList.add('split'); io.observe(h);
      });
    });

    /* bandeau d'annonce + bouton billets flottant */
    safe(() => {
      if (store.get('annc', 0)) document.documentElement.classList.add('annc-off');
      const x = $('anncX'); x && x.addEventListener('click', () => { document.documentElement.classList.add('annc-off'); store.set('annc', 1); });
      const fab = $('fab'); if (!fab) return;
      const f = () => fab.classList.toggle('on', scrollY > innerHeight * .8 && scrollY + innerHeight < document.documentElement.scrollHeight - 260);
      addEventListener('scroll', f, { passive: true }); f();
    });

    /* newsletter */
    safe(() => {
      q('form.news').forEach(f => f.addEventListener('submit', async e => {
        e.preventDefault(); const em = f.querySelector('input').value.trim().toLowerCase(); if (!em) return;
        store.set('news', em); f.reset();
        const db = await getDb(); let ok = false;
        if (db) { try { await db.doc('newsletter/' + uid()).set({ email: em, consent: true, source: page, at: new Date().toISOString() }); ok = true; } catch (_) { } }
        toast(ok ? 'Inscrit·e ! L’adresse du bâtiment t’arrivera en premier.' : 'Inscrit·e sur cet appareil (envoi en ligne indisponible ici).');
      }));
    });
  });
})();

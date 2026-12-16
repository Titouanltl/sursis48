/* Expériences */
(function () {
  const D = window.S48, U = window.SITE, { $, q, esc, reduce, clamp, safe, P, toast, getDb, uid, store, saveBlob, drawQR } = U;
  const eo = x => 1 - Math.pow(1 - clamp(x), 3);

  document.addEventListener('DOMContentLoaded', () => {
    /* ---- ateliers : créneaux en direct ---- */
    safe(() => {
      let counts = {}, live = false, cur = D.ACTS[0].id, busy = false;
      const box = $('acts'), sl = $('slots');
      box.innerHTML = D.ACTS.map((a, i) => `<button class="act" style="--c:${a.c}" aria-pressed="${i === 0}" data-act="${a.id}"><div class="ph"><img src="${a.img}" alt="" loading="lazy"></div><div class="m"><b>${esc(a.n)}</b><small>${esc(a.f)} · ${a.cap} pers. · 30 min</small></div></button>`).join('');
      const actOf = id => D.ACTS.find(a => a.id === id);
      const slotsOf = a => a.r.flatMap(([x, y]) => { const o = []; for (let h = x; h < y; h += .5) o.push(h); return o; });
      const draw = () => {
        const a = actOf(cur); $('actd').textContent = a.d; const by = {};
        slotsOf(a).forEach(h => { const k = D.dl(h) + ' ' + D.at(h).getDate(); (by[k] = by[k] || []).push(h); });
        sl.innerHTML = Object.entries(by).map(([d, hs]) => `<div class="sday"><h3>${esc(d)} juin</h3><div class="sgrid">${hs.map(h => {
          const used = counts[a.id + '@' + h] || 0, left = Math.max(0, a.cap - used), mine = P.resas().some(r => r.act === a.id && r.h === h);
          return `<button class="slot${mine ? ' mine' : ''}${left <= Math.ceil(a.cap / 4) ? ' low' : ''}" data-h="${h}" ${left === 0 && !mine ? 'disabled' : ''} aria-label="${D.hm(h)}, ${left} places restantes"><b>${D.hm(h)}</b><small>${mine ? 'Réservé ✓' : left === 0 ? 'Complet' : left + ' place' + (left > 1 ? 's' : '')}</small><span class="gauge" style="--g:${(left / a.cap * 100).toFixed(0)}%"></span></button>`;
        }).join('')}</div></div>`).join('');
      };
      box.addEventListener('click', e => { const b = e.target.closest('.act'); if (!b) return; cur = b.dataset.act; q('.act', box).forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); });
      sl.addEventListener('click', async e => {
        const b = e.target.closest('.slot'); if (!b || b.disabled || busy) return; const h = +b.dataset.h, a = actOf(cur);
        const mine = P.resas().find(r => r.act === a.id && r.h === h);
        if (mine) { P.rmResa(mine.id); toast('Réservation annulée'); draw(); return; }
        if ((counts[a.id + '@' + h] || 0) >= a.cap) { toast('Ce créneau vient d’être complet.'); return; }
        busy = true; const id = uid(); P.addResa({ id, act: a.id, h }); draw();
        let shared = false; const db = await getDb();
        if (db) { try { await db.doc('resa/' + id).set({ act: a.id, h, at: new Date().toISOString() }); shared = true; } catch (_) { } }
        busy = false;
        toast(`Réservé : ${a.n} · ${D.dl(h)} ${D.hm(h)}${shared ? '' : ' (sur cet appareil)'}. C’est dans ton programme.`);
      });
      P.on(draw); draw();
      const sy = $('sync');
      getDb().then(db => {
        if (!db) { sy.textContent = 'Places en direct indisponibles ici : affichage de démonstration.'; return; }
        const tm = setTimeout(() => { if (!live) sy.textContent = 'Places en direct pas encore joignables…'; }, 10000);
        db.collection('resa').onSnapshot(s => {
          const c = {}; s.docs.forEach(d => { const v = d.data() || {}; const k = String(v.act) + '@' + Number(v.h); c[k] = (c[k] || 0) + 1; }); counts = c;
          if (!s.metadata.fromCache) { live = true; clearTimeout(tm); sy.textContent = 'Places en direct'; sy.classList.add('ok'); } draw();
        }, () => { clearTimeout(tm); sy.textContent = 'Places en direct indisponibles : affichage de démonstration.'; });
      });
    });

    /* ---- battle ---- */
    safe(() => {
      const box = $('crews'); let me = store.get('vote', null), voter = store.get('voter', null), tally = {}, live = false;
      if (!voter) { voter = uid() + uid(); store.set('voter', voter); }
      box.innerHTML = D.CREWS.map((c, i) => `<div class="crew card" style="--c:${c.c}" data-crew="${c.id}"><div class="ph"><img src="${c.img}" alt="Mur peint par ${esc(c.n)}" loading="lazy"></div><div class="m"><h3 class="h3">${esc(c.n)}</h3><p class="mute">${esc(c.d)}</p><div class="pc"><span id="vn_${c.id}">0 vote</span><b id="vp_${c.id}">0 %</b></div><div class="bar3"><i id="vb_${c.id}"></i></div><button class="btn ghost" data-vote="${c.id}"><span>Voter</span></button></div></div>`).join('');
      const draw = () => {
        const tot = Object.values(tally).reduce((a, b) => a + b, 0);
        D.CREWS.forEach(c => { const n = tally[c.id] || 0, p = tot ? Math.round(n / tot * 100) : 0; $('vn_' + c.id).textContent = n + ' vote' + (n > 1 ? 's' : ''); $('vp_' + c.id).textContent = p + ' %'; $('vb_' + c.id).style.width = p + '%'; const el = box.querySelector(`[data-crew="${c.id}"]`); el.classList.toggle('voted', me === c.id); el.querySelector('.btn span').textContent = me === c.id ? 'Ton vote ✓' : 'Voter'; });
      };
      if (me) tally[me] = 1; draw();
      box.addEventListener('click', async e => {
        const b = e.target.closest('[data-vote]'); if (!b) return; const id = b.dataset.vote; if (me === id) return;
        const prev = me; me = id; store.set('vote', me);
        if (!live) { if (prev) tally[prev] = Math.max(0, (tally[prev] || 1) - 1); tally[id] = (tally[id] || 0) + 1; } draw();
        const db = await getDb();
        if (db) { try { await db.doc('votes/' + voter).set({ crew: id, at: new Date().toISOString() }); $('voteMsg').textContent = 'Vote enregistré. Résultats en direct pour tous.'; } catch (_) { $('voteMsg').textContent = 'Vote gardé sur cet appareil : le vote en ligne n’est pas disponible ici.'; } }
        else $('voteMsg').textContent = 'Vote gardé sur cet appareil : le vote en ligne n’est pas disponible ici.';
        if (!reduce) b.closest('.crew').animate([{ transform: 'scale(1.03)' }, { transform: 'none' }], { duration: 400 });
      });
      getDb().then(db => { if (!db) return; db.collection('votes').onSnapshot(s => { const t = {}, ok = new Set(D.CREWS.map(c => c.id)); s.docs.forEach(d => { const v = d.data() || {}; if (ok.has(v.crew)) t[v.crew] = (t[v.crew] || 0) + 1; }); if (!s.metadata.fromCache || s.docs.length) { tally = t; live = true; draw(); } }, () => { }); });
      
    });

    /* ---- générateur de tag ---- */
    safe(() => {
      const cv = $('tagcv'), ctx = cv.getContext('2d'), inp = $('tagIn'), sws = $('sws');
      const COLS = [[D.C.vio, 'violet'], [D.C.lime, 'lime'], [D.C.rose, 'rose']]; let col = COLS[0][0], seed = 1, t0 = performance.now();
      sws.innerHTML = COLS.map(([c, n], i) => `<button class="sw" style="background:${c}" aria-label="Couleur ${n}" aria-pressed="${i === 0}" data-c="${c}"></button>`).join('');
      const logo = new Image(); logo.src = 'img/logo/logo-900.webp';
      const wall = new Image(); wall.src = 'img/p/mur-signatures.webp';
      const R = (i, k) => { const x = Math.sin((i + seed * 13.7) * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
      function paint(now) {
        const p = reduce ? 1 : clamp((now - t0) / 1600), W = 1080, H = 1350, name = (inp.value.trim() || 'sursis').slice(0, 14);
        ctx.fillStyle = '#0E0E0E'; ctx.fillRect(0, 0, W, H);
        if (wall.complete && wall.naturalWidth) { ctx.globalAlpha = .22; ctx.filter = 'grayscale(1)'; ctx.drawImage(wall, -420, 0, H * 1.78, H); ctx.filter = 'none'; ctx.globalAlpha = 1; }
        const g = ctx.createRadialGradient(W / 2, H * .52, 20, W / 2, H * .52, W * .75); g.addColorStop(0, col + '55'); g.addColorStop(1, '#16141300'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 46); ctx.rect(0, H - 46, W, 46); ctx.clip(); for (let x = -80; x < W + 80; x += 56) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 28, 0); ctx.lineTo(x - 18, H); ctx.lineTo(x - 46, H); ctx.fill(); } ctx.restore();
        if (logo.complete && logo.naturalWidth) ctx.drawImage(logo, W / 2 - 160, 110, 320, 320 * 1544 / 1770);
        let fs = 300; ctx.font = `${fs}px Sedg, cursive`; while (ctx.measureText(name).width > W * .84 && fs > 80) { fs -= 8; ctx.font = `${fs}px Sedg, cursive`; }
        const tw = ctx.measureText(name).width, x0 = W / 2 - tw / 2, base = H * .64;
        ctx.save(); ctx.translate(W / 2, base); ctx.rotate(-.06); ctx.translate(-W / 2, -base);
        for (let i = 0; i < 140; i++) { const a = R(i, 1) * Math.PI * 2, d = Math.pow(R(i, 2), .6) * tw * .6; ctx.globalAlpha = .25 * R(i, 3) * eo(p * 1.5); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(W / 2 + Math.cos(a) * d, base - fs * .3 + Math.sin(a) * d * .45, 2 + R(i, 4) * 5, 0, 7); ctx.fill(); }
        ctx.globalAlpha = 1; ctx.lineJoin = 'round'; ctx.lineWidth = fs * .09; ctx.strokeStyle = '#0E0E0E'; ctx.strokeText(name, x0 + 8, base + 10);
        ctx.fillStyle = col; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, x0 + tw * eo(p * 1.4) + 20, H); ctx.clip(); ctx.fillText(name, x0, base); ctx.restore();
        const n = Math.max(3, Math.round(name.length * .7));
        for (let i = 0; i < n; i++) { const x = x0 + tw * (.06 + .88 * (i + R(i, 5) * .6) / n), len = fs * (.25 + R(i, 6) * .7) * eo((p - .3 - R(i, 7) * .3) * 1.6), w = fs * (.04 + R(i, 8) * .035); if (len <= 0) continue; ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x - w / 2, base - fs * .08, w, len + fs * .08, w / 2); ctx.fill(); ctx.beginPath(); ctx.arc(x, base + len, w * .85, 0, 7); ctx.fill(); }
        ctx.restore();
        ctx.textAlign = 'center'; ctx.fillStyle = '#F2F0EB'; ctx.font = '600 36px Ins, sans-serif'; ctx.fillText('était là, avant la poussière', W / 2, H - 150);
        ctx.fillStyle = col; ctx.font = '800 46px Unb, sans-serif'; ctx.fillText('#sursis48', W / 2, H - 92); ctx.textAlign = 'start';
        if (p < 1) requestAnimationFrame(paint);
      }
      const go = () => { t0 = performance.now(); requestAnimationFrame(paint); };
      inp.addEventListener('input', () => { seed = [...inp.value].reduce((a, c) => a + c.charCodeAt(0), 1); go(); });
      sws.addEventListener('click', e => { const b = e.target.closest('.sw'); if (!b) return; col = b.dataset.c; q('.sw', sws).forEach(x => x.setAttribute('aria-pressed', x === b)); go(); });
      $('tagRe').addEventListener('click', () => { seed = Math.random() * 999; go(); });
      logo.onload = go; wall.onload = go;
      Promise.all([document.fonts.load('300px Sedg'), document.fonts.load('800 46px Unb'), document.fonts.load('600 36px Ins')]).then(go, go);
      new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { go(); o.disconnect(); } }, { threshold: .3 }).observe(cv);
      $('tagDl').addEventListener('click', async () => { const blob = await new Promise(r => cv.toBlob(r, 'image/png')); saveBlob(blob, 'tag-sursis48-' + (inp.value.trim() || 'moi').replace(/[^\w-]+/g, '_') + '.png', $('tagMsg'), 'Ton tag est enregistré.'); });
    });

    /* ---- mur #sursis48 : tags publiés en direct ---- */
    safe(() => {
      const G = $('murG'), inp = $('tagIn'); let tags = [];
      const POSTS = [
        { img: 'img/p/etage-fosse.webp', u: '@lea.wav', t: 'La Fosse à 4 h du mat, je ne m’en remets pas #sursis48' },
        { img: 'img/p/tshirt-tague.webp', u: '@maxime_pochoir', t: 'Mon t-shirt de l’atelier pochoir, encore humide 🖤' },
        { img: 'img/p/photomaton.webp', u: '@les3filles', t: 'Avis de démolition : nous.' },
        { img: 'img/p/stickers-pilier.webp', u: '@nantes.nuit', t: '48 stickers à trouver, j’en ai 31. Qui a le 00 ?' }
      ];
      const ago = iso => { const m = Math.max(1, Math.round((Date.now() - new Date(iso)) / 60000)); return m < 60 ? `il y a ${m} min` : m < 1440 ? `il y a ${Math.round(m / 60)} h` : `il y a ${Math.round(m / 1440)} j`; };
      const draw = () => {
        const tiles = tags.slice(0, 18).map(t => `<div class="mt" style="--tc:${esc(t.color)}"><b>${esc(t.name)}</b><small>a signé · ${ago(t.at)}</small></div>`);
        const posts = POSTS.map(p => `<figure class="mp card"><img src="${p.img}" alt="" loading="lazy"><figcaption><b>${esc(p.u)}</b> ${esc(p.t)}</figcaption><span class="tag">Exemple</span></figure>`);
        const out = []; let k = 0; tiles.forEach((t, i) => { out.push(t); if (i % 4 === 2 && k < posts.length) out.push(posts[k++]); }); while (k < posts.length) out.push(posts[k++]);
        G.innerHTML = out.join('') || '';
      };
      draw();
      getDb().then(db => { if (!db) return; db.collection('mur').onSnapshot(s => { tags = s.docs.map(d => d.data() || {}).filter(v => typeof v.name === 'string' && /^#[0-9A-Fa-f]{6}$/.test(v.color || '')).sort((a, b) => String(b.at).localeCompare(String(a.at))); draw(); }, () => { }); });
      const curCol = () => { const b = document.querySelector('#sws [aria-pressed=true]'); return b ? b.dataset.c : D.C.vio; };
      $('tagPub').addEventListener('click', async () => {
        const name = (inp.value.trim() || '').replace(/[^\p{L}\p{N} _.-]/gu, '').slice(0, 14);
        if (name.length < 2) { $('tagMsg').textContent = 'Écris ton blaze (2 caractères minimum) avant de publier.'; inp.focus(); return; }
        const db = await getDb(); const t = { name, color: curCol(), at: new Date().toISOString() };
        if (db) { try { await db.doc('mur/' + uid() + uid()).set(t); $('tagMsg').textContent = 'Publié ! Ton tag est sur le mur, juste en dessous.'; $('mur').scrollIntoView({ behavior: 'smooth' }); return; } catch (_) { } }
        tags.unshift(t); draw(); $('tagMsg').textContent = 'Publié sur cet appareil (mur en ligne indisponible ici).';
      });
      $('tagSh').addEventListener('click', () => U.share('Mon tag pour SURSIS // 48', `J’ai signé le mur de SURSIS // 48 : ${inp.value.trim() || 'sursis'} #sursis48`, location.href.split('#')[0] + '#mur'));
      $('festSh').addEventListener('click', () => U.share('SURSIS // 48', '48 h de techno et de street art dans un bâtiment condamné, à Nantes. #sursis48', location.href.split('#')[0].replace('experiences.html', 'index.html')));
    });
  });
})();

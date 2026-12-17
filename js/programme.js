/* Programme */
(function () {
  const D = window.S48, U = window.SITE, { $, q, esc, safe, P, toast, openEl } = U;
  document.addEventListener('DOMContentLoaded', () => {
    /* cartes artistes */
    safe(() => {
      const card = a => `<article class="acard poster card hov${a.head ? ' hl' : ''}" style="--c:${a.c}" data-a="${a.id}" data-day="${D.dl(a.a)}">
        <button type="button" class="ab-open" data-open="${a.id}" aria-label="Voir ${esc(a.n)}"></button>
        <span class="ph"><img src="${a.img}" alt="Visuel ${esc(a.n)}" loading="lazy" width="720" height="900"></span>
        <span class="ab"><b>${esc(a.n)}</b><small>${esc(a.q)}</small><span class="when">${a.t === 'art' ? esc(a.mur) : `${D.dl(a.a)} · ${D.hm(a.a)} → ${D.hm(a.b)} · ${esc(D.FL[a.f].n)}`}</span></span>
        <button type="button" class="add" data-add="${a.id}" aria-pressed="${P.has(a.id)}" aria-label="Ajouter ${esc(a.n)} à mon programme"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="p" d="M12 5v14M5 12h14"/><path class="c" d="m5 12 5 5 9-10"/></svg></button>
      </article>`;
      const son = D.ARTISTS.filter(a => a.t === 'son').sort((x, y) => x.a - y.a), art = D.ARTISTS.filter(a => a.t === 'art');
      $('gSon').innerHTML = son.map(card).join(''); $('gArt').innerHTML = art.map(card).join('');
      $('nSon').textContent = son.length + ' sets de 2 h 24, du vendredi 18 h au dimanche 18 h';
      $('nArt').textContent = art.length + ' graffeurs, 48 h de peinture en direct';
      $('sDays').addEventListener('click', e => { const b = e.target.closest('[data-sd]'); if (!b) return; const d = b.dataset.sd; q('[data-sd]', $('sDays')).forEach(x => x.setAttribute('aria-pressed', x === b)); q('.acard', $('gSon')).forEach(c => { c.hidden = d !== 'all' && c.dataset.day !== d; }); $('gSon').classList.toggle('flt', d !== 'all'); });
      const sync = () => q('[data-add]').forEach(b => b.setAttribute('aria-pressed', P.has(b.dataset.add)));
      P.on(sync);
      let cur = null;
      const open = id => {
        const a = D.ARTISTS.find(x => x.id === id); if (!a) return; cur = a;
        $('amI').src = a.img; $('amI').alt = 'Visuel ' + a.n; $('amK').textContent = a.t === 'art' ? 'Street-art · ' + a.g : 'Line-up · ' + D.FL[a.f].n + (a.g !== 'DJ set' ? ' · ' + a.g : '');
        $('amT').textContent = a.n; $('amG').textContent = a.q; $('amB').textContent = a.bio;
        $('amW').innerHTML = a.t === 'art' ? `Mur : ${esc(a.mur)}<br>Temps fort : ${esc(a.tf)}` : `${D.dl(a.a)} ${D.hm(a.a)} → ${D.dl(a.b)} ${D.hm(a.b)}<br><span class="mute small">Billetterie par créneaux horaires : la jauge de la Fosse est limitée.</span>`;
        $('amAdd').textContent = P.has(a.id) ? 'Retirer de mon programme' : 'Ajouter à mon programme';
        openEl($('am')); history.replaceState(null, '', '#' + id);
      };
      document.addEventListener('click', e => {
        const ad = e.target.closest('[data-add]');
        if (ad) { const on = P.toggle(ad.dataset.add); toast(on ? 'Ajouté à ton programme' : 'Retiré de ton programme'); return; }
        const op = e.target.closest('[data-open]'); if (op) open(op.dataset.open);
      });
      $('amSh').addEventListener('click', () => { if (cur) U.share(cur.n + ' à SURSIS // 48', cur.t === 'art' ? `${cur.n} · ${cur.mur} #sursis48` : `${cur.n} · ${D.dl(cur.a)} ${D.hm(cur.a)} · ${D.FL[cur.f].n} #sursis48`, location.href.split('#')[0] + '#' + cur.id); });
      $('amAdd').addEventListener('click', () => { if (!cur) return; const on = P.toggle(cur.id); $('amAdd').textContent = on ? 'Retirer de mon programme' : 'Ajouter à mon programme'; toast(on ? 'Ajouté à ton programme' : 'Retiré de ton programme'); });
      const h = location.hash.slice(1); if (D.ARTISTS.some(a => a.id === h)) setTimeout(() => open(h), 300);
    });

    /* horaires */
    safe(() => {
      const DAYS = [['Vendredi', 0, 6], ['Samedi', 6, 30], ['Dimanche', 30, 48]];
      let day = 0, fl = 'all';
      $('days').innerHTML = DAYS.map((d, i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-d="${i}">${d[0]}</button>`).join('');
      $('flo').innerHTML = [['all', 'Tous les étages', ''], ...D.FLOORS.map(f => [f.id, f.n, f.c])].map(([id, n, c]) => `<button type="button" class="chip" data-f="${id}" aria-pressed="${id === 'all'}">${c ? `<span class="dot" style="--c:${c}"></span>` : ''}${n}</button>`).join('');
      const draw = () => {
        const [, a, b] = DAYS[day];
        const list = D.EV.filter(e => !e.base && e.a < b && e.b > a && (fl === 'all' || e.f === fl)).sort((x, y) => x.a - y.a);
        $('tt').innerHTML = list.map(e => `<li style="--c:${D.FL[e.f].c}"><span class="tt-h">${D.hm(e.a)}<small>→ ${D.hm(e.b)}</small></span><span class="tt-b"><b>${esc(e.t)}</b><small>${esc(e.k)}</small></span><span class="tt-f"><i></i>${esc(D.FL[e.f].n)}</span></li>`).join('') || '<li class="mute">Rien sur cet étage ce jour-là.</li>';
      };
      $('days').addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (!b) return; day = +b.dataset.d; q('[data-d]', $('days')).forEach(x => x.setAttribute('aria-selected', x === b)); draw(); });
      $('flo').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; fl = b.dataset.f; q('[data-f]', $('flo')).forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); });
      draw();
    });
  });
})();

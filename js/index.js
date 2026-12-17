/* Accueil */
(function () {
  const D = window.S48, U = window.SITE, { $, q, esc, reduce, fine, clamp, safe, P, toast } = U;
  const back = (x, s = 2) => { x = clamp(x); const c = s + 1; return 1 + c * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };

  document.addEventListener('DOMContentLoaded', () => {
    /* logo animé du héros */
    safe(() => {
      const box = $('stagebox'), stage = $('stage'), glow = $('hglow'), E = {};
      ['aile_g', 'aile_d', 'l1', 'l2', 'l3', 'l4', 'l5', 'l6'].forEach(k => E[k] = $(k));
      const t0 = performance.now() + 350; let mx = 0, my = 0, tx = 0, ty = 0;
      addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
      const fit = () => { stage.style.transform = `scale(${box.clientWidth / 1770})`; };
      new ResizeObserver(fit).observe(box); fit();
      const bg = $('heroBg');
      let vis = true; new IntersectionObserver(es => { vis = es[0].isIntersecting; }).observe(box);
      function frame(now) {
        requestAnimationFrame(frame); if (!vis) return;
        const t = reduce ? 9 : Math.max(0, (now - t0) / 1000);
        tx += (mx - tx) * .06; ty += (my - ty) * .06;
        for (let i = 1; i <= 6; i++) { const p = (t - .1 - (i - 1) * .1) / .7, y = (1 - back(p, 1.8)) * -300, idle = Math.sin(t * 2.4 + i) * 4 * clamp(t - 1.5); E['l' + i].style.opacity = clamp(p * 4); E['l' + i].style.transform = `translate(${(tx * 18).toFixed(1)}px,${(y + idle + ty * 14).toFixed(1)}px)`; }
        for (const s of ['aile_g', 'aile_d']) { const dir = s === 'aile_g' ? 1 : -1, p = (t - .7) / .9, k = back(p, 2.2), flap = Math.sin(Math.max(0, t - 1.8) * 2) * 3 * clamp(t - 1.8); E[s].style.opacity = clamp(p * 3); E[s].style.transform = `translate(${(tx * -40).toFixed(1)}px,${(ty * -30).toFixed(1)}px) rotate(${(dir * -38 * (1 - k) - dir * flap).toFixed(2)}deg) scale(${(.3 + .7 * k).toFixed(4)})`; }
        const pulse = .5 - .5 * Math.cos(Math.max(0, t - 1.8) * 1.8);
        glow.style.opacity = (clamp((t - .8) / 1) * (.55 + pulse * .25)).toFixed(3);
        glow.style.transform = `translate(${(tx * -25).toFixed(1)}px,${(ty * -20).toFixed(1)}px) scale(${(1 + pulse * .03).toFixed(4)})`;
        if (!reduce) bg.style.transform = `translate3d(${(tx * -22).toFixed(1)}px,${(ty * -14 + scrollY * .18).toFixed(1)}px,0) scale(1.04)`;
      }
      requestAnimationFrame(frame);
    });

    /* compte à rebours */
    safe(() => {
      const p = D.pad;
      const set = (id, v) => { const el = $(id); if (el.textContent !== v) { el.textContent = v; if (!reduce) { el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick'); } } };
      const f = () => { const d = Math.max(0, D.START - Date.now()) / 1000; set('cdD', p(Math.floor(d / 86400))); set('cdH', p(Math.floor(d % 86400 / 3600))); set('cdM', p(Math.floor(d % 3600 / 60))); set('cdS', p(Math.floor(d % 60))); };
      f(); setInterval(f, 1000);
    });

    /* têtes d'affiche */
    safe(() => {
      const box = $('heads'); if (!box) return;
      const list = D.ARTISTS.filter(a => a.head);
      box.innerHTML = list.map((a, i) => `<a class="acard poster card hov rise" style="--c:${a.c}" data-d="${(i % 4) * .06}" href="programme.html#${a.id}"><span class="ph"><img src="${a.img}" alt="Visuel ${esc(a.n)}" loading="lazy" width="720" height="900"></span><span class="ab"><span class="tag ${a.t === 'art' ? '' : 'lm'}">${a.t === 'art' ? 'Peint' : 'Joue'}</span><b>${esc(a.n)}</b><small>${esc(a.q)}</small></span></a>`).join('');
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .1 });
      q('.rise', box).forEach(el => { el.style.transitionDelay = el.dataset.d + 's'; io.observe(el); });
    });
    /* pass */
    safe(() => {
      const box = $('hpass'); if (!box) return;
      box.innerHTML = D.PASSES.map(p => `<a class="hp card" href="billetterie.html#${p.id}"><span class="hp-n">${esc(p.n)}</span><span class="hp-p">${p.p} €</span><span class="hp-f">${esc(p.f[0])}</span><span class="hp-go" aria-hidden="true">→</span></a>`).join('');
    });
  });
})();

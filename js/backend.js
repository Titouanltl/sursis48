/* SURSIS // 48 — couche de données et comptes
   Le site parle toujours à la même petite API (doc().set/get/delete, collection().get/onSnapshot).
   Trois moteurs derrière, choisis automatiquement :
   1. « claude »   : la base de l’artefact quand le site est ouvert dans Claude ;
   2. « supabase » : PostgreSQL + Auth du projet Supabase (js/config.js rempli) ;
   3. « local »    : le stockage du navigateur (démo hors ligne, une seule machine).
   Avec Supabase, window.S48AUTH gère aussi les comptes visiteurs (Supabase Auth). */
(function () {
  const CFG = window.S48_CONFIG || {};
  const snap = rows => ({ docs: rows.map(([id, v]) => ({ id, exists: true, data: () => v })) });
  const split = p => { const i = p.lastIndexOf('/'); return [p.slice(0, i), p.slice(i + 1)]; };
  const clone = v => JSON.parse(JSON.stringify(v));

  /* ---------- 3. base locale ---------- */
  function localDriver() {
    const K = 'sursis48_db';
    const read = () => { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch (_) { return {}; } };
    const write = o => { try { localStorage.setItem(K, JSON.stringify(o)); } catch (_) { } };
    const subs = {};
    const emit = col => { const rows = Object.entries(read()[col] || {}); (subs[col] || []).forEach(f => { try { f(snap(rows)); } catch (e) { console.warn(e); } }); };
    addEventListener('storage', e => { if (e.key === K) Object.keys(subs).forEach(emit); });
    return {
      mode: 'local', label: 'Base locale de ce navigateur (démo)',
      doc(path) {
        const [col, id] = split(path);
        return {
          async set(v) { const o = read(); (o[col] = o[col] || {})[id] = clone(v); write(o); emit(col); },
          async get() { const v = (read()[col] || {})[id]; return { id, exists: v !== undefined, data: () => v }; },
          async delete() { const o = read(); if (o[col]) delete o[col][id]; write(o); emit(col); }
        };
      },
      collection(col) {
        return {
          async get() { return snap(Object.entries(read()[col] || {})); },
          onSnapshot(cb) { (subs[col] = subs[col] || []).push(cb); setTimeout(() => emit(col), 0); return () => { subs[col] = subs[col].filter(f => f !== cb); }; }
        };
      }
    };
  }

  /* ---------- Supabase Auth (comptes visiteurs et équipe) ---------- */
  function supaAuth(url, key) {
    const K = 'sursis48_sb', S = {
      get() { try { return JSON.parse(localStorage.getItem(K)); } catch (_) { return null; } },
      set(v) { try { v ? localStorage.setItem(K, JSON.stringify(v)) : localStorage.removeItem(K); } catch (_) { } }
    };
    const back = () => location.origin + location.pathname.replace(/[^/]*$/, '') + 'compte.html';
    const listeners = [], emit = () => listeners.forEach(f => { try { f(); } catch (e) { console.warn(e); } });
    async function call(path, opt = {}, bearer) {
      const r = await fetch(url + path, { ...opt, headers: { apikey: key, 'Content-Type': 'application/json', ...(bearer ? { Authorization: 'Bearer ' + bearer } : {}), ...(opt.headers || {}) } });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { const e = new Error(j.error_description || j.msg || j.message || j.error || ('HTTP ' + r.status)); e.code = j.error_code || j.code || r.status; throw e; }
      return j;
    }
    const FR = m => {
      const s = String(m || '');
      if (/invalid login credentials/i.test(s)) return 'Email ou mot de passe incorrect.';
      if (/email not confirmed/i.test(s)) return 'Confirme d’abord ton email : clique sur le lien reçu dans ta boîte mail.';
      if (/already registered|already been registered|user_already_exists/i.test(s)) return 'Un compte existe déjà avec cet email. Connecte-toi.';
      if (/password should be at least|weak_password/i.test(s)) return 'Mot de passe trop faible : 8 caractères minimum, avec lettres et chiffres.';
      if (/rate limit|over_email_send_rate_limit|security purposes/i.test(s)) return 'Trop de demandes d’affilée : réessaie dans une minute.';
      if (/signups not allowed|signup_disabled/i.test(s)) return 'Les inscriptions sont fermées pour le moment.';
      if (/same_password|should be different/i.test(s)) return 'Choisis un mot de passe différent de l’ancien.';
      return 'Erreur : ' + s;
    };
    async function finish(j) {
      const s = { access_token: j.access_token, refresh_token: j.refresh_token, expires_at: Date.now() + (j.expires_in || 3600) * 1000 - 60000, user: j.user };
      S.set(s);
      s.adm = await call('/rest/v1/rpc/is_admin', { method: 'POST', body: '{}' }, s.access_token).catch(() => false) === true;
      const p = await call(`/rest/v1/profils?id=eq.${s.user.id}&select=nom,alerte_adresse`, {}, s.access_token).catch(() => []);
      s.prof = p[0] || null; S.set(s); emit(); return s;
    }
    let refreshing = null;
    async function token() {
      const s = S.get(); if (!s) return null;
      if (Date.now() < s.expires_at) return s.access_token;
      if (!refreshing) refreshing = call('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: JSON.stringify({ refresh_token: s.refresh_token }) })
        .then(j => { const n = { ...s, access_token: j.access_token, refresh_token: j.refresh_token, expires_at: Date.now() + (j.expires_in || 3600) * 1000 - 60000, user: j.user || s.user }; S.set(n); return n.access_token; })
        .catch(() => { S.set(null); emit(); return null; }).finally(() => { refreshing = null; });
      return refreshing;
    }
    const A = {
      url, key, token, FR,
      on: f => listeners.push(f),
      user() { const s = S.get(); if (!s || !s.user) return null; const m = s.user.user_metadata || {}; return { id: s.user.id, email: s.user.email, name: (s.prof && s.prof.nom) || m.nom || s.user.email.split('@')[0], news: !!(s.prof ? s.prof.alerte_adresse : m.alerte), adm: !!s.adm }; },
      isAdmin: () => !!(S.get() || {}).adm,
      async signUp(nom, email, pw, alerte) {
        const j = await call('/auth/v1/signup?redirect_to=' + encodeURIComponent(back()), { method: 'POST', body: JSON.stringify({ email, password: pw, data: { nom, alerte: !!alerte } }) }).catch(e => { throw new Error(FR(e.message)); });
        if (j.access_token) { await finish(j); return { confirm: false }; }
        const u = j.user || j; if (u && Array.isArray(u.identities) && !u.identities.length) throw new Error(FR('already registered'));
        return { confirm: true };
      },
      async signIn(email, pw) { const j = await call('/auth/v1/token?grant_type=password', { method: 'POST', body: JSON.stringify({ email, password: pw }) }).catch(e => { throw new Error(FR(e.message)); }); return finish(j); },
      async recover(email) { await call('/auth/v1/recover?redirect_to=' + encodeURIComponent(back()), { method: 'POST', body: JSON.stringify({ email }) }).catch(e => { throw new Error(FR(e.message)); }); },
      async newPassword(pw) { const t = await token(); if (!t) throw new Error('Le lien a expiré : redemande un email.'); await call('/auth/v1/user', { method: 'PUT', body: JSON.stringify({ password: pw }) }, t).catch(e => { throw new Error(FR(e.message)); }); },
      async setAlert(on) { const s = S.get(), t = await token(); if (!t) return; await call(`/rest/v1/profils?id=eq.${s.user.id}`, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ alerte_adresse: !!on }) }, t).catch(() => { }); s.prof = { ...(s.prof || {}), alerte_adresse: !!on }; S.set(s); emit(); },
      async setName(nom) { const s = S.get(), t = await token(); if (!t) return; await call(`/rest/v1/profils?id=eq.${s.user.id}`, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ nom }) }, t).catch(() => { }); s.prof = { ...(s.prof || {}), nom }; S.set(s); emit(); },
      async signOut() { const t = await token(); if (t) fetch(url + '/auth/v1/logout', { method: 'POST', headers: { apikey: key, Authorization: 'Bearer ' + t } }).catch(() => { }); S.set(null); emit(); },
      async deleteAccount() { const t = await token(); if (!t) throw new Error('Reconnecte-toi pour supprimer ton compte.'); await call('/rest/v1/rpc/supprimer_mon_compte', { method: 'POST', body: '{}' }, t); S.set(null); emit(); },
      /* fonctions publiques de la base (lien d'un billet, suivi de commande, désinscription) */
      async rpc(name, args) { const t = await token(); return call('/rest/v1/rpc/' + name, { method: 'POST', body: JSON.stringify(args || {}) }, t || key); },
      async mine(table) { const s = S.get(), t = await token(); if (!t) return []; return call(`/rest/v1/${table}?user_id=eq.${s.user.id}&select=*&order=at.desc`, {}, t).catch(() => []); },
      /* retour d’un lien reçu par email (#access_token=…&type=signup|recovery) */
      async fromLink() {
        const h = new URLSearchParams(location.hash.slice(1)); if (!h.get('access_token') && !h.get('error')) return null;
        history.replaceState(null, '', location.pathname + location.search);
        if (h.get('error')) return { error: /expired/i.test(h.get('error_description') || '') ? 'Ce lien a expiré : demande un nouvel email.' : 'Ce lien n’est plus valable.' };
        const at = h.get('access_token'), u = await call('/auth/v1/user', {}, at).catch(() => null);
        if (!u) return { error: 'Ce lien n’est plus valable.' };
        await finish({ access_token: at, refresh_token: h.get('refresh_token'), expires_in: +h.get('expires_in') || 3600, user: u });
        return { type: h.get('type') || 'signup' };
      }
    };
    return A;
  }

  /* ---------- 2. Supabase (API REST PostgREST, une table par collection) ---------- */
  const TBL = { commandes: 'billets', resa: 'reservations', votes: 'votes', mur: 'tags', newsletter: 'newsletter', contacts: 'messages', boutique: 'commandes_boutique', ventes: 'ventes_boutique', suivi: 'suivi_commandes', stock: 'stock_boutique', profils: 'profils' };
  const PUBLIC_VIEW = { commandes: 'creneaux' };
  const ORDER = { profils: 'cree_le' };
  function supaDriver(url, key, auth) {
    const enc = encodeURIComponent, subs = {}, timers = {};
    const tbl = col => TBL[col] || col;
    const readTbl = col => (!auth.isAdmin() && PUBLIC_VIEW[col]) || tbl(col);
    async function H(extra) { const t = await auth.token(); return Object.assign({ apikey: key, Authorization: 'Bearer ' + (t || key), 'Content-Type': 'application/json' }, extra || {}); }
    const ok = async r => { if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error(j.message || j.error_description || ('HTTP ' + r.status)); } return r; };
    const strip = r => { const o = { ...r }; delete o.id; return o; };
    async function rows(col) { const r = await ok(await fetch(`${url}/rest/v1/${readTbl(col)}?select=*&order=${ORDER[col] || 'at'}.asc&limit=10000`, { headers: await H() })); return (await r.json()).map(x => [x.id, strip(x)]); }
    async function refresh(col) {
      const l = subs[col]; if (!l || !l.length) return;
      try { const r = await rows(col); l.forEach(s => { try { s.cb(snap(r)); } catch (e) { console.warn(e); } }); } catch (e) { l.forEach(s => s.err && s.err(e)); }
    }
    auth.on(() => Object.keys(subs).forEach(refresh));
    return {
      mode: 'supabase', label: 'Supabase · PostgreSQL en ligne',
      doc(path) {
        const [col, id] = split(path), where = `id=eq.${enc(id)}`;
        return {
          /* insertion ; si la ligne existe déjà (409), mise à jour : les règles RLS décident */
          async set(v) {
            const body = { ...v }; delete body._id;
            let r = await fetch(`${url}/rest/v1/${tbl(col)}`, { method: 'POST', headers: await H({ Prefer: 'return=minimal' }), body: JSON.stringify({ ...body, id }) });
            if (r.status === 409) r = await fetch(`${url}/rest/v1/${tbl(col)}?${where}`, { method: 'PATCH', headers: await H({ Prefer: 'return=minimal' }), body: JSON.stringify(body) });
            await ok(r); refresh(col);
          },
          async get() { const r = await ok(await fetch(`${url}/rest/v1/${readTbl(col)}?${where}&select=*`, { headers: await H() })); const a = await r.json(); return { id, exists: !!a.length, data: () => a.length ? strip(a[0]) : undefined }; },
          async delete() { await ok(await fetch(`${url}/rest/v1/${tbl(col)}?${where}`, { method: 'DELETE', headers: await H({ Prefer: 'return=minimal' }) })); refresh(col); }
        };
      },
      collection(col) {
        return {
          async get() { return snap(await rows(col)); },
          onSnapshot(cb, err) {
            const s = { cb, err }; (subs[col] = subs[col] || []).push(s); refresh(col);
            if (!timers[col]) timers[col] = setInterval(() => { if (!document.hidden) refresh(col); }, 6000);
            return () => { subs[col] = (subs[col] || []).filter(x => x !== s); };
          }
        };
      },
      /* connexion de l’équipe : même compte Supabase, mais l’email doit être dans la table admins */
      async login(email, pw) {
        const s = await auth.signIn(email, pw);
        if (!s.adm) throw new Error('Ce compte n’est pas dans l’équipe organisatrice.');
        return email;
      },
      logout() { return auth.signOut(); },
      who() { const u = auth.user(); return u && u.adm ? u.email : null; }
    };
  }

  /* ---------- 1. base de l’artefact Claude ---------- */
  function claudeDriver(d) {
    return { mode: 'claude', label: 'Base de l’artefact Claude', doc: p => d.doc(p), collection: c => d.collection(c) };
  }

  const inClaude = !!(window.claude && typeof window.claude.use === 'function');
  const hasSupa = !!(CFG.supabaseUrl && CFG.supabaseKey);
  const AUTH = hasSupa && !inClaude ? supaAuth(CFG.supabaseUrl.replace(/\/+$/, ''), CFG.supabaseKey) : null;
  if (AUTH) window.S48AUTH = AUTH;

  const ready = (async () => {
    if (inClaude) { try { const d = await window.claude.use('db'); if (d) return claudeDriver(d); } catch (_) { } }
    if (AUTH) return supaDriver(CFG.supabaseUrl.replace(/\/+$/, ''), CFG.supabaseKey, AUTH);
    return localDriver();
  })();

  window.S48DB = { ready };
})();

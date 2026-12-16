// SURSIS // 48 — Edge Function « notifier »
// Appelée par la base à chaque nouvelle commande, billet, inscription ou message (voir schema.sql, partie 6).
// Elle relit la ligne en base (on ne fait jamais confiance à l'appel), envoie l'email avec Brevo,
// puis note l'envoi (notifie_le) pour ne jamais envoyer deux fois.
//
// Secrets à créer dans Supabase > Edge Functions > Secrets :
//   BREVO_API_KEY     clé API Brevo (Brevo > SMTP & API > Clés API)
//   EMAIL_EXPEDITEUR  adresse validée comme expéditeur dans Brevo (ex. ton Gmail)
//   EMAIL_EQUIPE      adresse qui reçoit les alertes de l'équipe
//   SITE_URL          adresse du site en ligne, ex. https://titouanltl.github.io/sursis48
// SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont fournis automatiquement par Supabase.

import { createClient } from 'npm:@supabase/supabase-js@2';

const env = (k: string, d = '') => Deno.env.get(k) ?? d;
const sb = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'));
const SITE = env('SITE_URL', 'https://titouanltl.github.io/sursis48').replace(/\/+$/, '');
const FROM = env('EMAIL_EXPEDITEUR');
const TEAM = env('EMAIL_EQUIPE', FROM);
const START = Date.parse('2027-06-18T18:00:00+02:00');

const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const eur = (n: unknown) => (Math.round((+n! || 0) * 100) / 100).toLocaleString('fr-FR', { minimumFractionDigits: (+n! % 1) ? 2 : 0, maximumFractionDigits: 2 }) + ' €';
const creneau = (h: unknown) => h === null || h === undefined || h === '' ? '' :
  new Date(START + Number(h) * 36e5).toLocaleString('fr-FR', { timeZone: 'Europe/Paris', weekday: 'long', hour: '2-digit', minute: '2-digit' });
const prenom = (n: unknown) => String(n ?? '').trim().split(/\s+/)[0] || '';
type Item = { n: string; q: number; v?: string; p?: number };

// ---------- gabarit d'email aux couleurs du festival ----------
function gabarit(titre: string, intro: string, corps: string, bouton?: { t: string; u: string }) {
  return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(titre)}</title></head>
<body style="margin:0;background:#0E0E0E;font-family:Helvetica,Arial,sans-serif;color:#F2F0EB">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0E0E0E"><tr><td align="center" style="padding:28px 14px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#151319;border:1px solid #2a2730;border-radius:16px">
<tr><td style="padding:26px 28px 10px"><img src="${SITE}/img/email-logo.png" width="120" alt="SURSIS // 48" style="display:block;border:0"></td></tr>
<tr><td style="padding:6px 28px 0"><p style="margin:0 0 8px;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#39FF14;font-weight:bold">SURSIS // 48</p>
<h1 style="margin:0 0 14px;font-size:24px;line-height:1.2;color:#F2F0EB">${esc(titre)}</h1>
<p style="margin:0 0 18px;font-size:15px;line-height:1.55;color:#C9C4D3">${intro}</p></td></tr>
<tr><td style="padding:0 28px">${corps}</td></tr>
${bouton ? `<tr><td style="padding:18px 28px 6px"><a href="${bouton.u}" style="display:inline-block;background:#8B53FE;color:#0E0E0E;font-weight:bold;text-decoration:none;padding:13px 22px;border-radius:10px">${esc(bouton.t)} →</a></td></tr>` : ''}
<tr><td style="padding:24px 28px 26px;font-size:12px;line-height:1.5;color:#8E8899">18 → 20 juin 2027 · Nantes · adresse à venir<br>Projet étudiant MyDigitalSchool Nantes : festival fictif, aucun paiement réel.<br><a href="${SITE}/confidentialite.html" style="color:#A47BFF">Confidentialité</a></td></tr>
</table></td></tr></table></body></html>`;
}
const lignes = (items: Item[], extra: [string, string][] = []) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;border-top:1px solid #2a2730">${
    items.map(i => `<tr><td style="padding:9px 0;border-bottom:1px solid #2a2730">${i.q} × ${esc(i.n)}${i.v ? ' (' + esc(i.v) + ')' : ''}</td><td align="right" style="padding:9px 0;border-bottom:1px solid #2a2730">${i.p !== undefined ? eur(i.p * i.q) : ''}</td></tr>`).join('')}${
    extra.map(([a, b], k) => `<tr><td style="padding:9px 0;${k === extra.length - 1 ? 'font-weight:bold;color:#F2F0EB' : 'color:#C9C4D3'}">${a}</td><td align="right" style="padding:9px 0;${k === extra.length - 1 ? 'font-weight:bold;font-size:17px;color:#39FF14' : 'color:#C9C4D3'}">${b}</td></tr>`).join('')}</table>`;

// ---------- envoi Brevo ----------
async function envoyer(to: string, nom: string, sujet: string, html: string, replyTo?: string) {
  const key = env('BREVO_API_KEY');
  if (!key || !FROM || !to) { console.log('email non envoyé (configuration ou destinataire manquant)', sujet); return false; }
  const r = await fetch(env('BREVO_URL', 'https://api.brevo.com/v3/smtp/email'), {
    method: 'POST',
    headers: { 'api-key': key, 'Content-Type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({ sender: { name: 'SURSIS // 48', email: FROM }, to: [{ email: to, name: nom || to }], subject: sujet, htmlContent: html, ...(replyTo ? { replyTo: { email: replyTo } } : {}) }),
  });
  if (!r.ok) console.error('Brevo', r.status, await r.text());
  return r.ok;
}
const noter = (table: string, id: string, champs: Record<string, unknown>) => sb.from(table).update(champs).eq('id', id);

// ---------- un traitement par table ----------
async function billets(id: string) {
  const { data: b } = await sb.from('billets').select('*').eq('id', id).maybeSingle();
  if (!b || b.demo || b.notifie_le || !b.email) return 'ignoré';
  const c = creneau(b.slot);
  const html = gabarit(`Ton Laissez-Passer est prêt, ${prenom(b.nom)}`,
    `Commande <b>${esc(b.id)}</b> au nom de <b>${esc(b.nom)}</b>. Garde-le sur ton téléphone : il sera scanné au Poste de Contrôle avec ta pièce d'identité.`,
    lignes(b.items ?? [], [...(c ? [['Créneau d\'arrivée', esc(c)] as [string, string]] : []), ['Total', eur(b.total)]]),
    { t: 'Afficher mon Laissez-Passer', u: `${SITE}/billetterie.html#t=${encodeURIComponent(b.id)}` });
  await envoyer(b.email, b.nom, `Ton Laissez-Passer SURSIS // 48 — ${b.id}`, html);
  await noter('billets', id, { notifie_le: new Date().toISOString() });
  return 'envoyé';
}

async function commande(id: string) {
  const { data: o } = await sb.from('commandes_boutique').select('*').eq('id', id).maybeSingle();
  if (!o || o.demo || o.notifie_le) return 'ignoré';
  const home = o.livraison?.mode === 'home';
  const extra: [string, string][] = [['Sous-total', eur(o.sousTotal)], ...(o.remise ? [[`Remise ${esc(o.promo)}`, '− ' + eur(o.remise)] as [string, string]] : []), ['Livraison', o.port ? eur(o.port) : 'Gratuite'], ['Total', eur(o.total)]];
  const ou = home ? `Livraison à : ${esc(o.livraison.adresse)}, ${esc(o.livraison.cp)} ${esc(o.livraison.ville)}. Tu recevras un email à l'expédition.`
    : 'Retrait sur place, au comptoir Reliques du Hall, pendant les 48 heures. Montre le QR code de ta commande.';
  await envoyer(o.client.email, o.client.nom, `Commande ${o.id} confirmée — SURSIS // 48`,
    gabarit(`Merci ${prenom(o.client.nom)}, c'est commandé`, `Commande <b>${esc(o.id)}</b>. ${ou}`, lignes(o.items ?? [], extra),
      { t: 'Suivre ma commande', u: `${SITE}/compte.html#o=${encodeURIComponent(o.id)}` }));
  await envoyer(TEAM, 'Équipe SURSIS', `Nouvelle commande boutique ${o.id} · ${eur(o.total)}`,
    gabarit('Nouvelle commande boutique', `${esc(o.client.nom)} (${esc(o.client.email)}) · ${home ? 'livraison ' + esc(o.livraison.cp) + ' ' + esc(o.livraison.ville) : 'retrait sur place'}.`, lignes(o.items ?? [], [['Total', eur(o.total)]]),
      { t: 'Ouvrir l\'espace organisateur', u: `${SITE}/admin.html` }), o.client.email);
  await noter('commandes_boutique', id, { notifie_le: new Date().toISOString(), statut_notifie: o.statut });
  return 'envoyé';
}

const STATUTS: Record<string, [string, string]> = {
  'préparée': ['Ta commande est en préparation', 'On emballe tes articles avec soin.'],
  'expédiée': ['Ta commande est partie', 'Elle est entre les mains de Colissimo : compte 3 à 5 jours.'],
  'retirée': ['Commande retirée, bon festival', 'Merci d\'être passé·e au comptoir Reliques. Profite des 48 heures.'],
  'annulée': ['Ta commande est annulée', 'Elle a été annulée et tu seras remboursé·e sous 14 jours. Une question ? Réponds à cet email.'],
};
async function suivi(id: string) {
  const { data: s } = await sb.from('suivi_commandes').select('*').eq('id', id).maybeSingle();
  const { data: o } = await sb.from('commandes_boutique').select('*').eq('id', id).maybeSingle();
  if (!s || !o || o.demo || !STATUTS[s.statut] || o.statut_notifie === s.statut) return 'ignoré';
  const [t, p] = STATUTS[s.statut];
  await envoyer(o.client.email, o.client.nom, `${t} — commande ${o.id}`,
    gabarit(t, `${p}<br>Commande <b>${esc(o.id)}</b>.`, lignes(o.items ?? [], [['Total', eur(o.total)]]),
      { t: 'Suivre ma commande', u: `${SITE}/compte.html#o=${encodeURIComponent(o.id)}` }));
  await noter('commandes_boutique', id, { statut_notifie: s.statut });
  return 'envoyé';
}

async function newsletter(id: string) {
  const { data: n } = await sb.from('newsletter').select('*').eq('id', id).maybeSingle();
  if (!n || n.demo || n.notifie_le) return 'ignoré';
  await envoyer(n.email, '', 'Bienvenue dans le chantier — SURSIS // 48',
    gabarit('Tu es sur la liste', 'L\'adresse du bâtiment est encore secrète. Tu la recevras ici, en premier, dès qu\'elle est annoncée. En attendant : le programme, le plan 3D du bâtiment et la boutique.',
      '<p style="margin:0;font-size:14px;color:#C9C4D3">48 heures de techno et d\'art urbain dans un immeuble condamné, du vendredi 18 juin 18 h au dimanche 20 juin 18 h. Lundi, il est démoli.</p>',
      { t: 'Voir le programme', u: `${SITE}/programme.html` }));
  await noter('newsletter', id, { notifie_le: new Date().toISOString() });
  return 'envoyé';
}

async function message(id: string) {
  const { data: m } = await sb.from('messages').select('*').eq('id', id).maybeSingle();
  if (!m || m.demo || m.notifie_le) return 'ignoré';
  await envoyer(m.email, m.nom, 'On a bien reçu ton message — SURSIS // 48',
    gabarit(`Merci ${prenom(m.nom)}`, 'Ton message est arrivé. L\'équipe te répond sous 48 heures, directement à cette adresse.',
      `<p style="margin:0;padding:14px 16px;border-left:3px solid #8B53FE;background:#1E1B24;font-size:14px;line-height:1.5;color:#C9C4D3"><b>${esc(m.sujet)}</b><br>${esc(m.message).replace(/\n/g, '<br>')}</p>`));
  await envoyer(TEAM, 'Équipe SURSIS', `Nouveau message : ${m.sujet} — ${m.nom}`,
    gabarit('Nouveau message du site', `De <b>${esc(m.nom)}</b> (${esc(m.email)}). Réponds directement à cet email pour lui écrire.`,
      `<p style="margin:0;padding:14px 16px;border-left:3px solid #39FF14;background:#1E1B24;font-size:14px;line-height:1.5;color:#C9C4D3"><b>${esc(m.sujet)}</b><br>${esc(m.message).replace(/\n/g, '<br>')}</p>`,
      { t: 'Ouvrir l\'espace organisateur', u: `${SITE}/admin.html` }), m.email);
  await noter('messages', id, { notifie_le: new Date().toISOString() });
  return 'envoyé';
}

const ROUTES: Record<string, (id: string) => Promise<string>> = { billets, commandes_boutique: commande, suivi_commandes: suivi, newsletter, messages: message };

Deno.serve(async req => {
  try {
    const { table, id } = await req.json();
    const f = ROUTES[table];
    if (!f || typeof id !== 'string' || id.length > 40) return new Response('requête invalide', { status: 400 });
    return Response.json({ table, id, resultat: await f(id) });
  } catch (e) {
    console.error(e);
    return new Response('erreur', { status: 500 });
  }
});

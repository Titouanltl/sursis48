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
import { pdfBillet, pdfRecu, b64 } from './pdf.ts';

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
// Liens personnels : identifiant + jeton secret, ils marchent sur n'importe quel appareil, sans compte.
const lien = (page: string, id: string, k: string) => `${SITE}/${page}?id=${encodeURIComponent(id)}&k=${encodeURIComponent(k)}`;
type Bouton = { t: string; u: string };
type PJ = { name: string; content: string };

// ---------- gabarit d'email aux couleurs du festival ----------
function gabarit(titre: string, intro: string, corps: string, bouton?: Bouton, opts: { second?: Bouton; note?: string; pied?: string } = {}) {
  return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(titre)}</title></head>
<body style="margin:0;background:#0E0E0E;font-family:Helvetica,Arial,sans-serif;color:#F2F0EB">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0E0E0E"><tr><td align="center" style="padding:28px 14px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#151319;border:1px solid #2a2730;border-radius:16px">
<tr><td style="padding:26px 28px 10px"><img src="${SITE}/img/email-logo.png" width="120" alt="SURSIS // 48" style="display:block;border:0"></td></tr>
<tr><td style="padding:6px 28px 0"><p style="margin:0 0 8px;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#39FF14;font-weight:bold">SURSIS // 48</p>
<h1 style="margin:0 0 14px;font-size:24px;line-height:1.2;color:#F2F0EB">${esc(titre)}</h1>
<p style="margin:0 0 18px;font-size:15px;line-height:1.55;color:#C9C4D3">${intro}</p></td></tr>
<tr><td style="padding:0 28px">${corps}</td></tr>
${bouton ? `<tr><td style="padding:18px 28px 6px"><a href="${esc(bouton.u)}" style="display:inline-block;background:#8B53FE;color:#0E0E0E;font-weight:bold;text-decoration:none;padding:13px 22px;border-radius:10px">${esc(bouton.t)} →</a>${opts.second ? `<a href="${esc(opts.second.u)}" style="display:inline-block;margin:10px 0 0 14px;color:#A47BFF;font-size:14px;font-weight:bold;text-decoration:underline">${esc(opts.second.t)}</a>` : ''}</td></tr>` : ''}
${opts.note ? `<tr><td style="padding:12px 28px 0;font-size:13px;line-height:1.5;color:#8E8899">${opts.note}</td></tr>` : ''}
<tr><td style="padding:24px 28px 26px;font-size:12px;line-height:1.5;color:#8E8899">18 → 20 juin 2027 · Nantes · adresse à venir<br>Projet étudiant MyDigitalSchool Nantes : festival fictif, aucun paiement réel.<br><a href="${SITE}/index.html" style="color:#A47BFF">Le site</a> · <a href="${SITE}/compte.html" style="color:#A47BFF">Mon compte</a> · <a href="${SITE}/infos.html#faq" style="color:#A47BFF">FAQ</a> · <a href="${SITE}/confidentialite.html" style="color:#A47BFF">Confidentialité</a>${opts.pied ? '<br>' + opts.pied : ''}</td></tr>
</table></td></tr></table></body></html>`;
}
const lignes = (items: Item[], extra: [string, string][] = []) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;border-top:1px solid #2a2730">${
    items.map(i => `<tr><td style="padding:9px 0;border-bottom:1px solid #2a2730">${i.q} × ${esc(i.n)}${i.v ? ' (' + esc(i.v) + ')' : ''}</td><td align="right" style="padding:9px 0;border-bottom:1px solid #2a2730">${i.p !== undefined ? eur(i.p * i.q) : ''}</td></tr>`).join('')}${
    extra.map(([a, b], k) => `<tr><td style="padding:9px 0;${k === extra.length - 1 ? 'font-weight:bold;color:#F2F0EB' : 'color:#C9C4D3'}">${a}</td><td align="right" style="padding:9px 0;${k === extra.length - 1 ? 'font-weight:bold;font-size:17px;color:#39FF14' : 'color:#C9C4D3'}">${b}</td></tr>`).join('')}</table>`;

// ---------- envoi Brevo ----------
async function envoyer(to: string, nom: string, sujet: string, html: string, replyTo?: string, extra: { pj?: PJ[]; desinscrire?: string } = {}) {
  const key = env('BREVO_API_KEY');
  if (!key || !FROM || !to) { console.log('email non envoyé (configuration ou destinataire manquant)', sujet); return false; }
  const r = await fetch(env('BREVO_URL', 'https://api.brevo.com/v3/smtp/email'), {
    method: 'POST',
    headers: { 'api-key': key, 'Content-Type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({ sender: { name: 'SURSIS // 48', email: FROM }, to: [{ email: to, name: nom || to }], subject: sujet, htmlContent: html, ...(replyTo ? { replyTo: { email: replyTo } } : {}),
      ...(extra.pj?.length ? { attachment: extra.pj } : {}),
      ...(extra.desinscrire ? { headers: { 'List-Unsubscribe': `<${extra.desinscrire}>` } } : {}) }),
  });
  if (!r.ok) console.error('Brevo', r.status, await r.text());
  return r.ok;
}
const noter = (table: string, id: string, champs: Record<string, unknown>) => sb.from(table).update(champs).eq('id', id);

// ---------- un traitement par table ----------
async function billets(id: string) {
  const { data: b } = await sb.from('billets').select('*').eq('id', id).maybeSingle();
  if (!b || b.demo || b.notifie_le || !b.email) return 'ignoré';
  const c = creneau(b.slot), u = lien('billet.html', b.id, b.jeton);
  const html = gabarit(`Ton Laissez-Passer est prêt, ${prenom(b.nom)}`,
    `Commande <b>${esc(b.id)}</b> au nom de <b>${esc(b.nom)}</b>. Ton billet est <b>en pièce jointe (PDF)</b> : garde-le sur ton téléphone, il sera scanné au Poste de Contrôle avec ta pièce d'identité.`,
    lignes(b.items ?? [], [...(c ? [['Créneau d\'arrivée', esc(c)] as [string, string]] : []), ['Total', eur(b.total)]]),
    { t: 'Afficher mon Laissez-Passer', u }, { second: { t: 'Ajouter à mon agenda', u: u + '#agenda' }, note: 'Ce lien est personnel : il ouvre ton billet sur n\'importe quel appareil, même sans compte.' });
  let pj: PJ[] = [];
  try { pj = [{ name: `laissez-passer-${b.id}.pdf`, content: b64(await pdfBillet(SITE, { id: b.id, nom: b.nom, items: b.items ?? [], total: +b.total, creneau: c, lien: u })) }]; } catch (e) { console.error('PDF billet', e); }
  await envoyer(b.email, b.nom, `Ton Laissez-Passer SURSIS // 48 — ${b.id}`, html, undefined, { pj });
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
  const u = lien('commande.html', o.id, o.jeton);
  let pj: PJ[] = [];
  try { pj = [{ name: `recu-${o.id}.pdf`, content: b64(await pdfRecu(SITE, { ...o, sousTotal: +o.sousTotal, remise: +o.remise, port: +o.port, total: +o.total, lien: u })) }]; } catch (e) { console.error('PDF reçu', e); }
  await envoyer(o.client.email, o.client.nom, `Commande ${o.id} confirmée — SURSIS // 48`,
    gabarit(`Merci ${prenom(o.client.nom)}, c'est commandé`, `Commande <b>${esc(o.id)}</b>. ${ou}`, lignes(o.items ?? [], extra),
      { t: 'Suivre ma commande', u }, { note: `Ton reçu est en pièce jointe (PDF). Tu peux annuler en ligne tant que la commande n'est pas en préparation.` }), undefined, { pj });
  await envoyer(TEAM, 'Équipe SURSIS', `Nouvelle commande boutique ${o.id} · ${eur(o.total)}`,
    gabarit('Nouvelle commande boutique', `${esc(o.client.nom)} (${esc(o.client.email)}) · ${home ? 'livraison ' + esc(o.livraison.cp) + ' ' + esc(o.livraison.ville) : 'retrait sur place'}.`, lignes(o.items ?? [], [['Total', eur(o.total)]]),
      { t: 'Traiter la commande', u: `${SITE}/admin.html#boutique` }), o.client.email);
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
      { t: 'Suivre ma commande', u: lien('commande.html', o.id, o.jeton) }));
  await noter('commandes_boutique', id, { statut_notifie: s.statut });
  return 'envoyé';
}

async function newsletter(id: string) {
  const { data: n } = await sb.from('newsletter').select('*').eq('id', id).maybeSingle();
  if (!n || n.demo || n.notifie_le) return 'ignoré';
  await envoyer(n.email, '', 'Bienvenue dans le chantier — SURSIS // 48',
    gabarit('Tu es sur la liste', 'L\'adresse du bâtiment est encore secrète. Tu la recevras ici, en premier, dès qu\'elle est annoncée. En attendant : le programme, le plan 3D du bâtiment et la boutique.',
      '<p style="margin:0;font-size:14px;color:#C9C4D3">48 heures de techno et d\'art urbain dans un immeuble condamné, du vendredi 18 juin 18 h au dimanche 20 juin 18 h. Lundi, il est démoli.</p>',
      { t: 'Voir le programme', u: `${SITE}/programme.html` },
      { second: { t: 'Explorer le bâtiment en 3D', u: `${SITE}/batiment.html` }, pied: `Tu ne veux plus de nos emails ? <a href="${esc(lien('desinscription.html', n.id, n.jeton))}" style="color:#A47BFF">Se désinscrire en un clic</a>` }),
    undefined, { desinscrire: lien('desinscription.html', n.id, n.jeton) });
  await noter('newsletter', id, { notifie_le: new Date().toISOString() });
  return 'envoyé';
}

async function message(id: string) {
  const { data: m } = await sb.from('messages').select('*').eq('id', id).maybeSingle();
  if (!m || m.demo || m.notifie_le) return 'ignoré';
  await envoyer(m.email, m.nom, 'On a bien reçu ton message — SURSIS // 48',
    gabarit(`Merci ${prenom(m.nom)}`, 'Ton message est arrivé. L\'équipe te répond sous 48 heures, directement à cette adresse.',
      `<p style="margin:0;padding:14px 16px;border-left:3px solid #8B53FE;background:#1E1B24;font-size:14px;line-height:1.5;color:#C9C4D3"><b>${esc(m.sujet)}</b><br>${esc(m.message).replace(/\n/g, '<br>')}</p>`,
      { t: 'Lire la FAQ en attendant', u: `${SITE}/infos.html#faq` }));
  await envoyer(TEAM, 'Équipe SURSIS', `Nouveau message : ${m.sujet} — ${m.nom}`,
    gabarit('Nouveau message du site', `De <b>${esc(m.nom)}</b> (${esc(m.email)}). Réponds directement à cet email pour lui écrire.`,
      `<p style="margin:0;padding:14px 16px;border-left:3px solid #39FF14;background:#1E1B24;font-size:14px;line-height:1.5;color:#C9C4D3"><b>${esc(m.sujet)}</b><br>${esc(m.message).replace(/\n/g, '<br>')}</p>`,
      { t: 'Voir les messages', u: `${SITE}/admin.html#messages` }), m.email);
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

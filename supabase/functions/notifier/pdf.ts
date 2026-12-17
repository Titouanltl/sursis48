// SURSIS // 48 — PDF joints aux emails : le Laissez-Passer et le reçu de commande.
// pdf-lib dessine la page, qrcode calcule la matrice du QR code (dessinée en carrés vectoriels, nette à l'impression).
import { PDFDocument, PDFFont, PDFPage, StandardFonts, rgb, RGB } from 'npm:pdf-lib@1.17.1';
import QRCode from 'npm:qrcode@1.5.4';

const NOIR = rgb(0.055, 0.055, 0.055), NUIT = rgb(0.082, 0.075, 0.098), ENCRE = rgb(0.949, 0.941, 0.922);
const VIOLET = rgb(0.545, 0.325, 0.996), VIOLET2 = rgb(0.643, 0.482, 1), LIME = rgb(0.224, 1, 0.078);
const GRIS = rgb(0.663, 0.643, 0.71), GRIS_F = rgb(0.38, 0.36, 0.42), LIGNE = rgb(0.86, 0.85, 0.88), BLANC = rgb(1, 1, 1);

// Les polices standard du PDF ne connaissent que l'alphabet WinAnsi : on remplace le reste.
const WIN = new Set('€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ'.split(''));
export const pdfTxt = (s: unknown) => String(s ?? '')
  .replace(/[\u202F\u2009\u2007\u00A0]/g, ' ').replace(/→/g, '->').replace(/←/g, '<-').replace(/[≈]/g, '~')
  .split('').map(c => (c.charCodeAt(0) < 256 || WIN.has(c)) ? c : '?').join('');

let logoBytes: Uint8Array | null | undefined;
async function logo(site: string) {
  if (logoBytes !== undefined) return logoBytes;
  try { const r = await fetch(`${site}/img/email-logo.png`); logoBytes = r.ok ? new Uint8Array(await r.arrayBuffer()) : null; } catch (_) { logoBytes = null; }
  return logoBytes;
}

type Ctx = { page: PDFPage; f: PDFFont; b: PDFFont };
function txt(c: Ctx, s: unknown, x: number, y: number, size: number, color: RGB = NOIR, bold = false, maxW?: number) {
  const font = bold ? c.b : c.f; let t = pdfTxt(s);
  if (maxW) { while (t.length > 3 && font.widthOfTextAtSize(t, size) > maxW) t = t.slice(0, -2); if (t !== pdfTxt(s)) t = t.trimEnd() + '…'; }
  c.page.drawText(t, { x, y, size, font, color });
  return font.widthOfTextAtSize(t, size);
}
function wrap(c: Ctx, s: string, x: number, y: number, size: number, maxW: number, color: RGB, lh = 1.45) {
  const words = pdfTxt(s).split(/\s+/); let line = '', yy = y;
  for (const w of words) {
    const t = line ? line + ' ' + w : w;
    if (c.f.widthOfTextAtSize(t, size) > maxW && line) { c.page.drawText(line, { x, y: yy, size, font: c.f, color }); yy -= size * lh; line = w; } else line = t;
  }
  if (line) { c.page.drawText(line, { x, y: yy, size, font: c.f, color }); yy -= size * lh; }
  return yy;
}
const arrondi = (x: number, y: number, w: number, h: number, r: number) =>
  `M ${x + r} ${y} H ${x + w - r} Q ${x + w} ${y} ${x + w} ${y + r} V ${y + h - r} Q ${x + w} ${y + h} ${x + w - r} ${y + h} H ${x + r} Q ${x} ${y + h} ${x} ${y + h - r} V ${y + r} Q ${x} ${y} ${x + r} ${y} Z`;
// drawSvgPath part du coin haut-gauche (axe y vers le bas) : on place le rectangle avec son coin haut-gauche.
function boite(page: PDFPage, x: number, yHaut: number, w: number, h: number, r: number, color: RGB, border?: RGB) {
  page.drawSvgPath(arrondi(0, 0, w, h, r), { x, y: yHaut, color, ...(border ? { borderColor: border, borderWidth: 1 } : {}) });
}
function qr(page: PDFPage, data: string, x: number, y: number, size: number) {
  const m = QRCode.create(data, { errorCorrectionLevel: 'M' }).modules, n = m.size, q = 2, cell = size / (n + q * 2);
  page.drawRectangle({ x, y, width: size, height: size, color: BLANC });
  for (let r = 0; r < n; r++) for (let col = 0; col < n; col++)
    if (m.get(r, col)) page.drawRectangle({ x: x + (col + q) * cell, y: y + size - (r + q + 1) * cell, width: cell + 0.15, height: cell + 0.15, color: NOIR });
}
async function base(site: string) {
  const doc = await PDFDocument.create();
  doc.setAuthor('SURSIS // 48'); doc.setCreator('SURSIS // 48'); doc.setProducer('SURSIS // 48');
  const page = doc.addPage([595.28, 841.89]);
  const c: Ctx = { page, f: await doc.embedFont(StandardFonts.Helvetica), b: await doc.embedFont(StandardFonts.HelveticaBold) };
  const lb = await logo(site); const img = lb ? await doc.embedPng(lb).catch(() => null) : null;
  return { doc, c, img };
}
const pied = (c: Ctx, ref: string) => {
  c.page.drawLine({ start: { x: 40, y: 58 }, end: { x: 555, y: 58 }, thickness: 0.6, color: LIGNE });
  txt(c, 'SURSIS // 48 · 18 -> 20 juin 2027 · Nantes · projet étudiant MyDigitalSchool Nantes, festival fictif, aucun paiement réel.', 40, 42, 8, GRIS_F);
  txt(c, ref, 555 - c.f.widthOfTextAtSize(pdfTxt(ref), 8), 28, 8, GRIS_F);
};

export type BilletPDF = { id: string; nom: string; items: { n: string; q: number }[]; total: number; creneau: string; lien: string };
export async function pdfBillet(site: string, t: BilletPDF) {
  const { doc, c, img } = await base(site), p = c.page;
  doc.setTitle(`Laissez-Passer ${t.id}`);
  // --- le billet (bandeau sombre) ---
  const X = 40, W = 515, H = 300, TOP = 801;
  boite(p, X, TOP, W, H, 18, NUIT);
  p.drawRectangle({ x: X, y: TOP - H, width: 6, height: H, color: VIOLET });
  if (img) { const s = 96 / img.width; p.drawImage(img, { x: X + 28, y: TOP - 40 - img.height * s, width: 96, height: img.height * s }); }
  txt(c, 'LAISSEZ-PASSER', X + 150, TOP - 52, 11, VIOLET2, true);
  txt(c, t.nom, X + 150, TOP - 86, 26, ENCRE, true, 200);
  let y = TOP - 112;
  for (const i of t.items.slice(0, 4)) { txt(c, `${i.q} × ${i.n}`, X + 150, y, 11.5, GRIS, false, 200); y -= 17; }
  if (t.creneau) { txt(c, 'ARRIVÉE', X + 150, y - 10, 8.5, GRIS, true); txt(c, t.creneau, X + 150, y - 27, 15, LIME, true, 210); }
  txt(c, '18 -> 20 JUIN 2027 · NANTES', X + 28, TOP - H + 50, 10, ENCRE, true);
  txt(c, 'Adresse du bâtiment envoyée par email avant l\'ouverture', X + 28, TOP - H + 33, 9, GRIS);
  // séparateur pointillé + talon avec le QR
  for (let yy = TOP - 22; yy > TOP - H + 18; yy -= 12) p.drawLine({ start: { x: X + 370, y: yy }, end: { x: X + 370, y: yy - 6 }, thickness: 1.2, color: GRIS_F });
  qr(p, `SURSIS48//${t.id}//${t.nom}`, X + 388, TOP - 190, 112);
  txt(c, 'N° ' + t.id, X + 388, TOP - 214, 11, ENCRE, true);
  txt(c, `${t.total.toLocaleString('fr-FR')} € · démonstration`, X + 388, TOP - 230, 8.5, GRIS);
  txt(c, 'Scanné au Poste de Contrôle', X + 388, TOP - 262, 8.5, GRIS);
  // --- infos sous le billet ---
  y = TOP - H - 44;
  txt(c, 'Avant de venir', 40, y, 16, NOIR, true); y -= 26;
  const regles: [string, string][] = [
    ['Ce billet + une pièce d\'identité', 'Montre ce PDF sur ton téléphone ou imprimé, avec une pièce d\'identité au même nom. Accès réservé aux 18 ans et plus.'],
    ['Ton créneau d\'arrivée', 'Présente-toi dans ton créneau : les entrées sont échelonnées pour ne jamais dépasser 650 personnes dans le bâtiment.'],
    ['Le bracelet', 'Au premier passage, ton billet est échangé contre un bracelet nominatif. Sorties et retours libres avec le bracelet.'],
    ['L\'adresse', 'Le lieu reste secret jusqu\'à l\'annonce : tu la reçois par email, en premier, sur cette adresse.'],
  ];
  for (const [h, d] of regles) {
    p.drawCircle({ x: 46, y: y + 4, size: 3.2, color: VIOLET });
    txt(c, h, 58, y, 11, NOIR, true); y = wrap(c, d, 58, y - 15, 10, 490, GRIS_F) - 8;
  }
  boite(p, 40, y - 4, 515, 58, 10, rgb(0.965, 0.957, 0.98));
  txt(c, 'Ton billet en ligne', 56, y - 26, 10.5, NOIR, true);
  txt(c, t.lien.replace(/^https?:\/\//, ''), 56, y - 43, 8.5, VIOLET, false, 480);
  pied(c, 'Laissez-Passer ' + t.id);
  return await doc.save();
}

export type RecuPDF = { id: string; at: string; client: { nom: string; email: string }; livraison: { mode: string; adresse?: string; cp?: string; ville?: string };
  items: { n: string; q: number; v?: string; p?: number }[]; sousTotal: number; remise: number; promo?: string; port: number; total: number; paiement?: string; lien: string };
export async function pdfRecu(site: string, o: RecuPDF) {
  const { doc, c, img } = await base(site), p = c.page, eur = (n: number) => (Math.round(n * 100) / 100).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
  doc.setTitle(`Reçu de commande ${o.id}`);
  boite(p, 40, 801, 515, 96, 16, NUIT);
  if (img) { const s = 70 / img.width; p.drawImage(img, { x: 62, y: 801 - 48 - img.height * s / 2, width: 70, height: img.height * s }); }
  txt(c, 'REÇU DE COMMANDE', 160, 768, 10, VIOLET2, true);
  txt(c, o.id, 160, 742, 22, ENCRE, true);
  const date = new Date(o.at).toLocaleString('fr-FR', { timeZone: 'Europe/Paris', dateStyle: 'long', timeStyle: 'short' });
  txt(c, date, 160, 724, 9.5, GRIS);
  let y = 670;
  const col = (t: string, v: string[], x: number) => { txt(c, t, x, y, 8.5, GRIS_F, true); v.forEach((l, k) => txt(c, l, x, y - 16 - k * 14, 10.5, NOIR, k === 0, 230)); };
  col('CLIENT', [o.client.nom, o.client.email], 40);
  col(o.livraison.mode === 'home' ? 'LIVRAISON À DOMICILE' : 'RETRAIT SUR PLACE',
    o.livraison.mode === 'home' ? [o.livraison.adresse || '', `${o.livraison.cp || ''} ${o.livraison.ville || ''}`, 'Colissimo, 3 à 5 jours ouvrés'] : ['Comptoir Reliques du Hall', 'Pendant les 48 heures du festival', 'Montre le QR code ci-dessous'], 310);
  y = 590;
  p.drawRectangle({ x: 40, y: y - 8, width: 515, height: 24, color: rgb(0.965, 0.957, 0.98) });
  txt(c, 'ARTICLE', 52, y, 8.5, GRIS_F, true); txt(c, 'QTÉ', 360, y, 8.5, GRIS_F, true); txt(c, 'PRIX', 410, y, 8.5, GRIS_F, true); txt(c, 'TOTAL', 505, y, 8.5, GRIS_F, true);
  y -= 32;
  for (const i of o.items) {
    txt(c, i.n + (i.v ? ` (${i.v})` : ''), 52, y, 10.5, NOIR, false, 290); txt(c, String(i.q), 365, y, 10.5);
    txt(c, eur(i.p ?? 0), 410, y, 10.5); const tot = eur((i.p ?? 0) * i.q); txt(c, tot, 543 - c.f.widthOfTextAtSize(pdfTxt(tot), 10.5), y, 10.5);
    p.drawLine({ start: { x: 40, y: y - 10 }, end: { x: 555, y: y - 10 }, thickness: 0.5, color: LIGNE }); y -= 28;
  }
  const ligne = (a: string, b: string, gras = false, size = 10.5) => { txt(c, a, 330, y, size, gras ? NOIR : GRIS_F, gras); txt(c, b, 543 - (gras ? c.b : c.f).widthOfTextAtSize(pdfTxt(b), size), y, size, NOIR, gras); y -= size + 9; };
  y -= 4;
  ligne('Sous-total', eur(o.sousTotal));
  if (o.remise) ligne(`Remise ${o.promo || ''}`.trim(), '- ' + eur(o.remise));
  ligne('Livraison', o.port ? eur(o.port) : 'Offerte');
  p.drawLine({ start: { x: 330, y: y + 6 }, end: { x: 555, y: y + 6 }, thickness: 0.8, color: NOIR }); y -= 14;
  ligne('Total TTC', eur(o.total), true, 14);
  ligne('dont TVA 20 %', eur(o.total - o.total / 1.2));
  ligne('Paiement', 'Démonstration, aucun débit');
  if (o.livraison.mode !== 'home') {
    qr(p, 'SURSIS48//BOUTIQUE//' + o.id, 40, y - 120, 110);
    txt(c, 'QR DE RETRAIT', 160, y - 30, 8.5, GRIS_F, true);
    wrap(c, 'Montre ce code au comptoir Reliques du Hall pendant le festival : ta commande t\'attend emballée.', 160, y - 46, 10, 220, GRIS_F);
  }
  boite(p, 40, 150, 515, 58, 10, rgb(0.965, 0.957, 0.98));
  txt(c, 'Suivre ma commande en ligne', 56, 128, 10.5, NOIR, true);
  txt(c, o.lien.replace(/^https?:\/\//, ''), 56, 111, 8.5, VIOLET, false, 480);
  pied(c, 'Reçu ' + o.id);
  return await doc.save();
}

export function b64(u: Uint8Array) {
  let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000));
  return btoa(s);
}

# SURSIS // 48

**48 heures de techno et d’art urbain dans un immeuble de bureaux condamné à Nantes, juste avant sa démolition.**
Du vendredi 18 juin 2027 à 18 h au dimanche 20 juin à 18 h. Le lundi, le bâtiment est démoli.

Projet de partiels B2 S1, Bachelor Création Numérique, MyDigitalSchool Nantes.
Mathéo Brousseau (direction artistique, stratégie, réseaux sociaux) et Titouan Letilly (développement web, acquisition).
Festival fictif : aucun paiement réel n’est effectué sur ce site.

**Site en ligne : https://titouanltl.github.io/sursis48/**

---

## Ce que fait le site

| Côté visiteur | Côté équipe (back-office caché : lien « Espace organisateur » en bas de page) |
|---|---|
| Programme des artistes, filtres, programme personnel | Vue d’ensemble en direct : chiffre d’affaires, ventes des 14 derniers jours, liste « À faire » |
| Plan 3D interactif du bâtiment (Three.js) | Billetterie : remplissage des créneaux, ventes par pass, liste des commandes |
| Billetterie : pass, créneau d’arrivée limité, Laissez-Passer avec QR code | Boutique : commandes, fiche commande, statuts (le client est prévenu par email) |
| Boutique : 11 produits, tailles, stock en direct | Stock : ventes, stock restant, alerte stock bas, stock modifiable |
| Panier complet : panier → livraison → paiement (simulé) → confirmation | Expériences : réservations, résultats de la battle, modération du mur |
| Mon compte : accueil avec billet « wallet », compte à rebours et check-list, billets (QR plein écran, agenda, téléchargement), suivi des commandes, programme, réglages | Messages : réponse par email, marqués « traités » |
| Ateliers à réserver, vote de la battle, mur de tags en direct | Newsletter et comptes inscrits, exports CSV, données de démonstration |
| Pages ouvertes depuis les emails : billet (`billet.html`), suivi et annulation de commande (`commande.html`), désinscription en un clic |
| Contact, newsletter, espace presse, RGPD, cookies, accessibilité | Connexion réservée aux emails de la table `admins` |

## Emails automatiques

| Quand | Qui reçoit | Envoyé par |
|---|---|---|
| Création de compte, mot de passe oublié | Le visiteur | Supabase Auth (SMTP Brevo) |
| Achat d’un billet | L’acheteur : Laissez-Passer en PDF joint + lien vers son billet | Edge Function `notifier` + Brevo |
| Commande boutique | Le client (reçu PDF joint + lien de suivi) et l’équipe | Edge Function `notifier` + Brevo |
| Changement de statut d’une commande | Le client | Edge Function `notifier` + Brevo |
| Inscription newsletter | L’inscrit (avec lien de désinscription en un clic) | Edge Function `notifier` + Brevo |
| Message de contact | L’expéditeur (accusé) + l’équipe | Edge Function `notifier` + Brevo |

## Technologies

- **Front** : HTML, CSS et JavaScript sans framework, pages générées par `src/build.py` (en-tête, menu et pied de page communs). Plan 3D en Three.js, compilé avec esbuild.
- **Back** : [Supabase](https://supabase.com) : base PostgreSQL (12 tables), API REST générée, Supabase Auth pour les comptes, sécurité par lignes (Row Level Security), Edge Function en TypeScript (Deno) pour les emails, extension `pg_net` pour la déclencher depuis la base.
- **Emails** : [Brevo](https://www.brevo.com) (API transactionnelle et SMTP).
- **Hébergement** : GitHub Pages (front) et Supabase, région Paris (back).

## Sécurité des données

- La clé Supabase présente dans `js/config.js` est la clé publique « anon » : elle est faite pour être dans le navigateur. Ce sont les règles RLS (`supabase/schema.sql`) qui protègent les données.
- Un visiteur peut créer une commande, mais ne peut lire que **ses** commandes. Les messages et la newsletter ne sont lisibles que par l’équipe.
- Les créneaux de la billetterie sont affichés via une vue publique qui ne contient aucune donnée personnelle.
- L’Edge Function relit toujours la ligne en base avant d’envoyer un email et note l’envoi : impossible d’envoyer deux fois ou un faux email.
- Chaque billet, commande et inscription a un jeton secret (UUID). Les liens des emails contiennent ce jeton : ils ouvrent le billet ou le suivi sur n’importe quel appareil, sans exposer le reste de la base (fonctions `billet_public`, `commande_publique`, `annuler_commande`, `desinscription`).
- Les mots de passe sont gérés par Supabase Auth (hachés, jamais visibles, même par l’équipe).

## Structure

```
index.html … compte.html   pages générées (ne pas modifier à la main)
src/                       contenu des pages + build.py
css/                       site.css (commun), pages.css (pages), plan3d.css
js/
  config.js                URL et clé publique Supabase
  backend.js               couche de données (Supabase / base locale de démo) et comptes
  data.js                  programme, artistes, ateliers, pass, catalogue et stocks
  site.js                  en-tête, panier, compte, cookies, effets communs
  panier.js, compte.js, boutique.js, billetterie.js, admin.js …   une feuille par page
supabase/
  schema.sql               tables, sécurité RLS, déclencheurs d’emails
  functions/notifier/      Edge Function d’envoi des emails
  emails/                  modèles des emails de compte (Supabase Auth)
img/, fonts/               visuels et polices (Unbounded, Instrument Sans)
```

## Lancer en local

```bash
python3 -m http.server 8000     # puis ouvrir http://localhost:8000
python3 src/build.py            # après une modification dans src/
```
Sans `js/config.js` rempli, le site garde ses données dans le navigateur (mode démo, code organisateur 4848).
